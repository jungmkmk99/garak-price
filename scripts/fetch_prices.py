"""실제 시세를 받아 docs/data에 저장합니다. 매일 아침 GitHub Actions가 실행합니다.

필요한 인증키 (환경변수, GitHub에서는 Settings → Secrets):
    DATA_GO_KR_KEY  공공데이터포털 인증키 (가락시장 정산정보, 특일 정보)
    KAMIS_KEY       KAMIS 인증키 (p_cert_key)
    KAMIS_ID        KAMIS 신청 아이디 (p_cert_id)

사용법:
    py scripts/fetch_prices.py                         # 최근 14일 받기 (매일 자동 실행)
    py scripts/fetch_prices.py --backfill 2022-01-01   # 처음 한 번: 2022년부터 모두 받기 (여러 번 나눠 실행돼도 이어서 받음)
    py scripts/fetch_prices.py --probe-garak 2026-11-27  # 가락시장 응답 모양 확인 (필드 이름 맞출 때)

표준 라이브러리만 씁니다.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import statistics
import sys
import time
import urllib.parse
import urllib.request

from common import DATA, LUNAR_FEASTS, ROOT, build_holidays, load_config, parse, read_crop, today_kst, write_crop, write_json

SOURCES = json.loads((ROOT / "scripts" / "sources.json").read_text(encoding="utf-8"))
STATE = DATA / "_state.json"
calls = 0


def log(*a) -> None:
    print(*a, flush=True)


def http_json(url: str, params: dict, tries: int = 3):
    global calls
    q = urllib.parse.urlencode(params, safe="[]:")
    full = url + ("&" if "?" in url else "?") + q
    last = None
    for i in range(tries):
        try:
            calls += 1
            req = urllib.request.Request(full, headers={"User-Agent": "garak-price-app/1.0"})
            with urllib.request.urlopen(req, timeout=40) as r:
                raw = r.read().decode("utf-8", errors="replace")
            return json.loads(raw)
        except Exception as e:  # 네트워크 오류·일시 장애는 잠시 쉬었다 다시
            last = e
            time.sleep(2 * (i + 1))
    raise RuntimeError(f"요청 실패: {url} ({last})")


def find_rows(obj, must: tuple[str, ...]) -> list[dict]:
    """응답 안에서 must 키를 가진 dict 목록을 찾아 돌려줍니다 (응답 구조가 조금 달라도 동작하게)."""
    found: list[dict] = []

    def walk(o):
        if isinstance(o, list):
            if o and all(isinstance(x, dict) for x in o) and all(k in o[0] for k in must):
                found.extend(o)
                return
            for x in o:
                walk(x)
        elif isinstance(o, dict):
            if all(k in o for k in must):
                found.append(o)
                return
            for v in o.values():
                walk(v)

    walk(obj)
    return found


def num(s) -> float | None:
    if s is None:
        return None
    try:
        return float(str(s).replace(",", "").strip())
    except ValueError:
        return None


def date_range(a: dt.date, b: dt.date):
    d = a
    while d <= b:
        yield d
        d += dt.timedelta(days=1)


def load_state() -> dict:
    if STATE.exists():
        return json.loads(STATE.read_text(encoding="utf-8"))
    return {"garak_done": [], "crop_status": {}}


def merge(crop_id: str, new: dict[str, dict], status: dict) -> int:
    """new: {날짜: {"p": {...}, "v": n}}. 예시 자료였으면 버리고 실제 자료로 새로 시작."""
    old = [] if status.get(crop_id) != "real" else read_crop(crop_id)
    by = {r["d"]: r for r in old}
    for d, r in new.items():
        by[d] = {"d": d, "p": r["p"], "v": r.get("v", 1)}
    write_crop(crop_id, list(by.values()))
    status[crop_id] = "real"
    return len(new)


# ── KAMIS (쌀, 고춧가루) ──────────────────────────────────────────
def kamis_crop(crop_id: str, code: dict, start: dt.date, end: dt.date, key: str, uid: str) -> dict[str, dict]:
    cfg = SOURCES["kamis"]
    out: dict[str, dict] = {}
    s = start
    while s <= end:  # KAMIS는 한 번에 1년까지
        e = min(end, s + dt.timedelta(days=364))
        for rank in code["ranks"]:
            obj = http_json(cfg["url"], {
                "action": "periodProductList", "p_productclscode": code["productclscode"],
                "p_startday": s.isoformat(), "p_endday": e.isoformat(),
                "p_itemcategorycode": code["itemcategorycode"], "p_itemcode": code["itemcode"],
                "p_kindcode": code["kindcode"], "p_productrankcode": rank, "p_countrycode": cfg["country"],
                "p_convert_kg_yn": "Y", "p_cert_key": key, "p_cert_id": uid, "p_returntype": "json",
            })
            rows = find_rows(obj, ("regday", "price"))
            grade = cfg["rank_to_grade"].get(rank, "상")
            pick: dict[str, tuple[int, float]] = {}  # 날짜 → (우선순위, 가격): 서울 > 평균 > 그 밖
            for r in rows:
                county = str(r.get("countyname", ""))
                if "평년" in county:
                    continue
                p = num(r.get("price"))
                y, rd = str(r.get("yyyy", "")), str(r.get("regday", ""))
                if p is None or p <= 0 or not y.isdigit() or "/" not in rd:
                    continue
                mm, dd = rd.split("/")[:2]
                d = f"{y}-{int(mm):02d}-{int(dd):02d}"
                pr = 0 if "서울" in county else 1 if "평균" in county else 2
                if d not in pick or pr < pick[d][0]:
                    pick[d] = (pr, p)
            for d, (_, p) in pick.items():
                out.setdefault(d, {"p": {}, "v": 1})["p"][grade] = round(p, 1)
        s = e + dt.timedelta(days=1)
    log(f"  KAMIS {crop_id}: {len(out)}일")
    return out


# ── 가락시장 (땅두릅, 아스파라거스, 건고추) ─────────────────────────
def garak_rows(date: dt.date, key: str) -> list[dict]:
    cfg = SOURCES["garak"]
    rows, page = [], 1
    while True:
        obj = http_json(cfg["url"], {
            "serviceKey": key, "pageNo": page, "numOfRows": cfg["rows_per_page"], "returnType": "json",
            "cond[trd_clcln_ymd::EQ]": date.isoformat(), "cond[whsl_mrkt_cd::EQ]": cfg["market_code"],
        })
        got = _largest_list(obj)
        rows.extend(got)
        if len(got) < cfg["rows_per_page"]:
            return rows
        page += 1


def _largest_list(obj) -> list[dict]:
    best: list[dict] = []

    def walk(o):
        nonlocal best
        if isinstance(o, list):
            if o and all(isinstance(x, dict) for x in o) and len(o) > len(best):
                best = o
            for x in o:
                walk(x)
        elif isinstance(o, dict):
            for v in o.values():
                walk(v)

    walk(obj)
    return best


def garak_day(rows: list[dict]) -> dict[str, dict]:
    """하루치 행을 작물별로 모아 kg당 가격(등급별, 거래량 가중)과 거래량을 냅니다. 너무 적은 거래·튀는 값은 뺍니다."""
    cfg, f = SOURCES["garak"], SOURCES["garak"]["fields"]
    res: dict[str, dict] = {}
    for crop_id, c in cfg["crops"].items():
        items = []
        for r in rows:
            name = " ".join(str(r.get(k, "")) for k in f["item_name"])
            if not any(m in name for m in c["match"]):
                continue
            if crop_id == "dd" and "땅두릅" not in name:
                continue
            unit = num(r.get(f["unit_kg"]))
            uname = str(r.get(f["unit_name"], "kg")).lower()
            if unit and uname.startswith("g") and not uname.startswith("kg"):
                unit = unit / 1000
            qty = num(r.get(f["quantity"])) or 0
            price = num(r.get(f["avg_price"]))
            if (price is None or price <= 0) and qty and num(r.get(f["total_price"])):
                price = num(r.get(f["total_price"])) / qty
            if not unit or unit <= 0 or not price or price <= 0 or qty < cfg["min_quantity"]:
                continue
            g = cfg["grade_map"].get(str(r.get(f["grade"], "")).strip(), None)
            if not g:
                continue
            items.append((g, price / unit, qty * unit))
        if not items:
            continue
        p, vol = {}, 0.0
        for g in {i[0] for i in items}:
            gs = [i for i in items if i[0] == g]
            med = statistics.median(i[1] for i in gs)
            keep = [i for i in gs if abs(i[1] - med) <= med * cfg["outlier_ratio"]]
            w = sum(i[2] for i in keep)
            if w:
                p[g] = round(sum(i[1] * i[2] for i in keep) / w, 1)
                vol += w
        if p:
            res[crop_id] = {"p": p, "v": round(vol)}
    return res


def probe_garak(date: dt.date, key: str) -> None:
    rows = garak_rows(date, key)
    log(f"{date} 가락시장 행 수: {len(rows)}")
    if rows:
        log("필드 이름:", sorted(rows[0].keys()))
        hits = [r for r in rows if any(m in json.dumps(r, ensure_ascii=False) for c in SOURCES["garak"]["crops"].values() for m in c["match"])]
        for r in (hits or rows)[:8]:
            log(json.dumps(r, ensure_ascii=False))


# ── 명절 (2027년부터는 특일 정보에서) ──────────────────────────────
def update_holidays(key: str | None, upto: int) -> None:
    feasts = {k: list(v) for k, v in LUNAR_FEASTS.items()}
    known_upto = max(parse(d).year for v in feasts.values() for d in v)
    if key and upto > known_upto:
        for y in range(known_upto + 1, upto + 1):
            try:
                obj = http_json(SOURCES["holidays"]["url"], {"serviceKey": key, "solYear": y, "numOfRows": 100, "_type": "json"})
                rows = find_rows(obj, ("locdate", "dateName"))
                for name in ("설날", "추석"):
                    ds = sorted(str(r["locdate"]) for r in rows if str(r.get("dateName", "")).strip() == name)
                    if ds:
                        mid = ds[len(ds) // 2]  # 연휴 3일 중 가운데가 당일
                        feasts[name].append(f"{mid[:4]}-{mid[4:6]}-{mid[6:8]}")
            except Exception as e:
                log(f"  명절 정보를 받지 못했습니다 ({y}년): {e}")
    write_json(DATA / "holidays.json", build_holidays(feasts, range(2022, upto + 1)))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--backfill", help="이 날짜부터 받기 (예: 2022-01-01)")
    ap.add_argument("--probe-garak", help="가락시장 응답 모양 확인할 날짜")
    ap.add_argument("--max-calls", type=int, default=900, help="한 번 실행에 보낼 최대 요청 수 (일일 한도 보호)")
    a = ap.parse_args()

    dkey, kkey, kid = os.environ.get("DATA_GO_KR_KEY"), os.environ.get("KAMIS_KEY"), os.environ.get("KAMIS_ID")
    if a.probe_garak:
        if not dkey:
            log("DATA_GO_KR_KEY가 없습니다.")
            return 1
        probe_garak(parse(a.probe_garak), dkey)
        return 0
    if not (dkey or (kkey and kid)):
        log("인증키가 아직 없어서 예시 자료를 그대로 둡니다.")
        return 0

    today = today_kst()
    start = parse(a.backfill) if a.backfill else today - dt.timedelta(days=14)
    state = load_state()
    status = state.setdefault("crop_status", {})
    cfg = load_config()
    hol = build_holidays(LUNAR_FEASTS, range(2022, today.year + 1))
    closed = set(hol["closed"])
    problems = []

    if kkey and kid:
        for crop_id, code in SOURCES["kamis"]["crops"].items():
            try:
                merge(crop_id, kamis_crop(crop_id, code, start, today, kkey, kid), status)
            except Exception as e:
                problems.append(f"KAMIS {crop_id}: {e}")

    if dkey:
        if not SOURCES["garak"]["verified"]:
            log("가락시장 연결 설정이 아직 확인되지 않아 건너뜁니다. --probe-garak 으로 필드 이름을 맞춘 뒤 verified를 true로 바꾸세요.")
        else:
            done = set(state.setdefault("garak_done", []))
            new: dict[str, dict[str, dict]] = {}
            recent = {(today - dt.timedelta(days=i)).isoformat() for i in range(15)}
            for d in date_range(start, today):
                k = d.isoformat()
                if d.weekday() == 5 or k in closed or (k in done and k not in recent):
                    continue
                if calls >= a.max_calls:
                    log(f"요청 한도({a.max_calls})에 닿아 여기서 멈춥니다. 다음 실행 때 {k}부터 이어 받습니다.")
                    break
                try:
                    for crop_id, rec in garak_day(garak_rows(d, dkey)).items():
                        new.setdefault(crop_id, {})[k] = rec
                    done.add(k)
                except Exception as e:
                    problems.append(f"가락시장 {k}: {e}")
                    break
            for crop_id in SOURCES["garak"]["crops"]:
                if crop_id in new or status.get(crop_id) == "real":
                    merge(crop_id, new.get(crop_id, {}), status)
            state["garak_done"] = sorted(done)

    update_holidays(dkey, today.year + 1)
    ends = [r["d"] for c in cfg["crops"] for r in read_crop(c["id"])[-1:]]
    all_real = all(status.get(c["id"]) == "real" for c in cfg["crops"])
    write_json(DATA / "meta.json", {
        "sample": not all_real,
        "crop_status": {c["id"]: status.get(c["id"], "sample") for c in cfg["crops"]},
        "fetched_at": today.isoformat(),
        "data_end": max([e for e in ends if e <= today.isoformat()] or [today.isoformat()]),
    })
    write_json(STATE, state)
    log(f"요청 {calls}번 · 상태: {status}")
    if problems:
        log("문제:\n  " + "\n  ".join(problems))
        return 1  # 실패로 끝내면 GitHub가 저장소 주인에게 메일로 알려 줍니다
    return 0


if __name__ == "__main__":
    sys.exit(main())
