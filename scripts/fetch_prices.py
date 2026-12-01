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
import concurrent.futures as cf
import datetime as dt
import json
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request

from common import DATA, LUNAR_FEASTS, ROOT, build_holidays, load_config, parse, read_crop, today_kst, write_crop, write_json

SOURCES = json.loads((ROOT / "scripts" / "sources.json").read_text(encoding="utf-8"))
STATE = DATA / "_state.json"
calls = 0
_lock = threading.Lock()
T0 = time.monotonic()


def log(*a) -> None:
    print(*a, flush=True)


def http_json(url: str, params: dict, tries: int = 3):
    global calls
    q = urllib.parse.urlencode(params, safe="[]:")
    full = url + ("&" if "?" in url else "?") + q
    last = None
    for i in range(tries):
        try:
            with _lock:
                calls += 1
            req = urllib.request.Request(full, headers={"User-Agent": "garak-price-app/1.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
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
        if r.get("s"):
            by[d]["s"] = r["s"]  # 가락시장: "o" 공식 시황 값, "a" 공식이 갱신 안 돼 실제 거래로 계산한 값
    write_crop(crop_id, list(by.values()))
    status[crop_id] = "real"
    return len(new)


# ── KAMIS (쌀, 고춧가루, 건고추) ──────────────────────────────────────────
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
            # 날짜 → (우선순위, 가격). '평균' 행이 서울(p_countrycode) 여러 시장·가게의 평균이고, 하루치 조회 값과 같음.
            # '서울' 행은 시장·가게 하나씩이라(고춧가루는 경동시장 등 9곳) 평균이 없을 때만 씀. (2026-11-30 확인)
            pick: dict[str, tuple[int, float]] = {}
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
                pr = 0 if "평균" in county else 1 if "서울" in county else 2
                if d not in pick or pr < pick[d][0]:
                    pick[d] = (pr, p)
            for d, (_, p) in pick.items():
                out.setdefault(d, {"p": {}, "v": 1})["p"][grade] = round(p, 1)
        s = e + dt.timedelta(days=1)
    log(f"  KAMIS {crop_id}: {len(out)}일")
    return out


def kamis_day(d: dt.date, key: str, uid: str) -> dict[str, dict]:
    """지난 날짜 하루치 (dailyPriceByCategoryList). 기간 조회는 최근 1년만 주므로 그 앞은 이것으로 받습니다.
    부류(쌀=도매 식량, 건고추=도매 특용, 고춧가루=소매 특용)마다 요청 1번. dpr1이 그날 1kg 가격입니다."""
    cfg = SOURCES["kamis"]
    crops = cfg["crops"]
    out: dict[str, dict] = {}
    for cls, cat in sorted({(c["productclscode"], c["itemcategorycode"]) for c in crops.values()}):
        obj = http_json(cfg["url"], {
            "action": "dailyPriceByCategoryList", "p_product_cls_code": cls, "p_item_category_code": cat,
            "p_country_code": cfg["country"], "p_regday": d.isoformat(), "p_convert_kg_yn": "Y",
            "p_cert_key": key, "p_cert_id": uid, "p_returntype": "json",
        }, tries=4)
        for r in find_rows(obj, ("item_code", "dpr1")):
            if f"({d.month:02d}/{d.day:02d})" not in str(r.get("day1", "")):
                continue  # 그날 값이 아니면 버림
            for crop_id, c in crops.items():
                if (c["productclscode"], c["itemcategorycode"]) != (cls, cat):
                    continue
                if str(r.get("item_code")) != c["itemcode"] or str(r.get("kind_code")) != c["kindcode"]:
                    continue
                rank = str(r.get("rank_code"))
                p = num(r.get("dpr1"))
                if rank in c["ranks"] and p and p > 0:
                    out.setdefault(crop_id, {"p": {}, "v": 1})["p"][cfg["rank_to_grade"].get(rank, "상")] = round(p, 1)
    return out


# ── 가락시장 (땅두릅, 아스파라거스) ────────────────────────────────
def garak_rows(date: dt.date, key: str, crop: dict) -> list[dict]:
    """하루치 가락시장 행 중 한 작물(대·중분류 코드)만 받습니다. 하루 작물당 요청 1번."""
    cfg = SOURCES["garak"]
    rows, page = [], 1
    while True:
        obj = http_json(cfg["url"], {
            "serviceKey": key, "pageNo": page, "numOfRows": cfg["rows_per_page"], "returnType": "json",
            "cond[trd_clcln_ymd::EQ]": date.isoformat(), "cond[whsl_mrkt_cd::EQ]": cfg["market_code"],
            "cond[gds_lclsf_cd::EQ]": crop["lclsf"], "cond[gds_mclsf_cd::EQ]": crop["mclsf"],
        })
        head = (obj.get("response") or {}).get("header") or {}
        if str(head.get("resultCode", "0")) not in ("0", "00"):
            raise RuntimeError(f"가락시장 응답 오류: {head}")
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


GARAK_METHOD = 4  # 4: 3과 같고 값 출처 표시(s)까지 저장 / 2: 정산 자료로 상·중·하 계산 (2026-11-30) / 3: 값은 가락시장 공식 시황 API, 갱신 안 된 날만 계산값 (2026-12-01). 바뀌면 지난 시세를 모두 다시 받음


def official_day(d: dt.date, crop_id: str, uid: str, pw: str) -> dict | None:
    """가락시장 공식 시황(품목별등급별가격) 하루치 → {"p": {상,중,하 kg당}, "fresh": 그날 새로 갱신됐는지}.
    거래 없는 날에도 전날 값을 그대로 보내는데, 그때는 모든 등급의 전일대비(FLUC)가 0이라 fresh=False."""
    cfg = SOURCES["garak_official"]
    crop = cfg["crops"].get(crop_id)
    if not crop:
        return None
    prev = d - dt.timedelta(days=1)
    if prev.weekday() == 6:
        prev -= dt.timedelta(days=1)
    q = [("id", uid), ("passwd", pw), ("dataid", cfg["dataid"]), ("pagesize", "100"), ("pageidx", "1"),
         ("portal.templet", "false"), ("s_date", d.strftime("%Y%m%d")), ("s_date_p", prev.strftime("%Y%m%d")),
         ("s_date_p7", (d - dt.timedelta(days=7)).strftime("%Y%m%d")), ("p_pos_gubun", "1"), ("s_pum_nm", "2"),
         ("s_pummok", crop["query"])]
    url = cfg["url"] + "?" + "&".join(k + "=" + urllib.parse.quote(v, safe="") for k, v in q)
    last = None
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "garak-price-app/1.0"}), timeout=60) as r:
                text = r.read().decode("utf-8", errors="replace")
            break
        except Exception as e:
            last = e
            time.sleep(2 * (i + 1))
    else:
        raise RuntimeError(f"공식 시황 {d} {crop_id}: {type(last).__name__}")  # 주소(비밀번호 포함)는 남기지 않음
    if "LIST_COUNT: 0" in text or "데이터가 없습니다" in text:
        return None
    body = text[text.find("{"): text.rfind("}") + 1]
    try:
        obj = json.loads(body)
    except Exception:
        raise RuntimeError(f"공식 시황 {d} {crop_id}: 응답을 읽지 못함")
    rows = find_rows(obj, ("AV_P",)) if isinstance(obj, (dict, list)) else []
    p, fresh = {}, False
    for r in rows:
        if crop["name"] not in str(r.get("PUM_NM", "")):
            continue
        m = re.match(r"\s*([\d.]+)\s*kg", str(r.get("U_NAME", "")))
        if not m or abs(float(m.group(1)) - crop["unit_kg"]) > 1e-6:
            continue
        g = cfg["grade_map"].get(str(r.get("G_NAME", "")).strip())
        av = num(r.get("AV_P"))
        if not g or not av:
            continue
        p[g] = round(av / crop["unit_kg"], 1)
        if (num(r.get("FLUC")) or 0) != 0:
            fresh = True
    return {"p": p, "fresh": fresh} if p else None


def garak_day(crop: dict, rows: list[dict]) -> dict | None:
    """한 작물의 하루치 행 → 상·중·하 kg당 가격과 총 거래량(kg). 가락시장 공식 시황 방식에 맞춤.

    공식 시황의 상·중·하는 경매 등급 이름이 아니라 그날 기준 포장(땅두릅 2kg, 아스파라거스 1kg 등)
    상자들을 값 순서로 줄 세워 나눈 값입니다. 법인마다 등급 이름이 제각각이라(하 > 특인 날도 있음)
    등급 이름은 쓰지 않습니다. 상자 수로 가중해 비싼 쪽 20% = 상, 가운데 60% = 중, 싼 쪽 20% = 하.
    2026-03-28·04-20·04-25 공식 값과 견줘 평균 5% 안쪽으로 맞음. 상자 값 = 총 금액 / 상자 수."""
    cfg, f = SOURCES["garak"], SOURCES["garak"]["fields"]
    std = float(crop.get("std_kg", 1))
    lots, other, vol = [], [], 0.0  # (상자 값, 상자 수)
    for r in rows:
        name = str(r.get(f["item"], ""))
        if crop.get("sclsf_names") and name not in crop["sclsf_names"]:
            continue
        if any(x in name or x in str(r.get("plor_nm", "")) for x in crop.get("exclude", [])):
            continue
        uname = str(r.get(f["unit_name"], "")).strip().lower()
        if uname not in ("kg", "g"):
            continue  # 개·단 같은 단위는 kg로 바꿀 수 없어서 뺌
        div = 1000 if uname == "g" else 1
        kg = (num(r.get(f["total_kg"])) or 0) / div
        unit = (num(r.get(f["unit_qty"])) or 0) / div
        total = num(r.get(f["total_price"]))
        if not (total and total > 0 and kg > 0 and unit > 0):
            continue
        vol += kg
        per_std = total / kg * std  # 기준 포장 하나 값
        (lots if abs(unit - std) < 1e-6 else other).append((per_std, kg / std))
    use = lots or other  # 기준 포장 거래가 없는 날만 다른 포장을 kg로 환산해 씀
    if not use or sum(w for _, w in use) < cfg.get("min_boxes", 1):
        return None
    bands = cfg.get("bands", [0.2, 0.6, 0.2])
    use.sort(key=lambda t: -t[0])
    W = sum(w for _, w in use)
    edges = [W * bands[0], W * (bands[0] + bands[1]), W]
    sums, wts = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
    acc, k = 0.0, 0
    for v, w in use:
        while w > 1e-9:
            while k < 2 and acc >= edges[k] - 1e-9:
                k += 1
            take = min(w, edges[k] - acc) if k < 2 else w
            sums[k] += v * take
            wts[k] += take
            acc += take
            w -= take
    p = {g: round(sums[i] / wts[i] / std, 1) for i, g in enumerate(("상", "중", "하")) if wts[i] > 0}
    return {"p": p, "v": round(vol)} if p else None


def probe_garak(date: dt.date, key: str) -> None:
    for crop_id, crop in SOURCES["garak"]["crops"].items():
        rows = garak_rows(date, key, crop)
        log(f"{date} {crop_id}: 행 {len(rows)} → {garak_day(crop, rows)}")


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


def write_meta(cfg: dict, status: dict, today: dt.date) -> None:
    ends = [r["d"] for c in cfg["crops"] for r in read_crop(c["id"])[-1:]]
    all_real = all(status.get(c["id"]) == "real" for c in cfg["crops"])
    write_json(DATA / "meta.json", {
        "sample": not all_real,
        "crop_status": {c["id"]: status.get(c["id"], "sample") for c in cfg["crops"]},
        "fetched_at": today.isoformat(),
        "data_end": max([e for e in ends if e <= today.isoformat()] or [today.isoformat()]),
    })


KAMIS_HIST_FROM = "2022-01-01"


def kamis_history(state, status, cfg, closed, today, key, uid, a, problems) -> None:
    """KAMIS 지난 시세(2022년~기간 조회가 주는 첫날 전날)를 하루씩 받습니다. 여러 번 나눠 실행돼도 이어서 받고,
    다 받으면 kamis_hist_finished를 남겨 다시 하지 않습니다."""
    ids = list(SOURCES["kamis"]["crops"])
    if "kamis_hist_to" not in state:
        firsts = [read_crop(c)[0]["d"] for c in ids if status.get(c) == "real" and read_crop(c)]
        if len(firsts) < len(ids):
            return  # 최근 1년치를 먼저 받은 뒤에
        state["kamis_hist_to"] = (parse(min(firsts)) - dt.timedelta(days=1)).isoformat()
    done = set(state.setdefault("kamis_done", []))
    todo = [d for d in date_range(parse(KAMIS_HIST_FROM), parse(state["kamis_hist_to"]))
            if d.weekday() < 5 and d.isoformat() not in closed and d.isoformat() not in done]
    log(f"KAMIS 지난 시세: 받을 날 {len(todo)}일")
    n_cls = len({(c["productclscode"], c["itemcategorycode"]) for c in SOURCES["kamis"]["crops"].values()})
    CHUNK = 40
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        for i in range(0, len(todo), CHUNK):
            part = todo[i:i + CHUNK]
            if calls + len(part) * n_cls > a.max_calls or time.monotonic() - T0 > a.max_minutes * 60:
                log(f"  요청 한도나 실행 시간에 닿아 멈춥니다. 다음 실행 때 {part[0]}부터 이어 받습니다.")
                return
            new: dict[str, dict[str, dict]] = {}
            fails = state.setdefault("kamis_fail", {})
            n_failed = 0
            for d, fut in [(d, pool.submit(kamis_day, d, key, uid)) for d in part]:
                k = d.isoformat()
                try:
                    out = fut.result()
                except Exception as e:  # KAMIS가 가끔 연결을 끊음 → 다음 실행 때 다시. 세 번 실패한 날은 건너뜀
                    n_failed += 1
                    fails[k] = fails.get(k, 0) + 1
                    if fails[k] >= 3:
                        done.add(k)
                    log(f"  {k} 받지 못함 ({fails[k]}번째): {e}")
                    continue
                for crop_id, rec in out.items():
                    new.setdefault(crop_id, {})[k] = rec
                done.add(k)
                fails.pop(k, None)
            for crop_id, recs in new.items():
                merge(crop_id, recs, status)
            state["kamis_done"] = sorted(done)
            write_json(STATE, state)
            write_meta(cfg, status, today)
            log(f"  KAMIS {part[-1]}까지 저장 · 요청 {calls}번 · {(time.monotonic() - T0) / 60:.1f}분")
            if n_failed > len(part) // 2:
                problems.append(f"KAMIS 지난 시세: {part[0]}~{part[-1]} 중 {n_failed}일 받지 못함")
                log("  실패가 많아 여기서 멈춥니다. 다음 실행 때 이어 받습니다.")
                return
    if any(d.isoformat() not in done for d in todo):
        return  # 실패해서 다음에 다시 받을 날이 남음
    state["kamis_hist_finished"] = True
    state.pop("kamis_done", None)
    state.pop("kamis_fail", None)
    log("KAMIS 지난 시세를 모두 받았습니다.")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--backfill", help="이 날짜부터 받기 (예: 2022-01-01)")
    ap.add_argument("--probe-garak", help="가락시장 응답 모양 확인할 날짜")
    ap.add_argument("--max-calls", type=int, default=5000, help="한 번 실행에 보낼 최대 요청 수 (일일 한도 보호)")
    ap.add_argument("--max-minutes", type=float, default=70, help="이 시간이 지나면 저장하고 멈춤 (GitHub 제한 90분 안에서)")
    ap.add_argument("--workers", type=int, default=4, help="동시에 보낼 요청 수")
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
    if a.backfill:
        try:
            parse(a.backfill.strip())
        except Exception:
            log(f"'{a.backfill}'은(는) 날짜 하나가 아닙니다. 예: 2022-01-01 처럼 날짜 하나만 적거나, 칸을 비워 두세요. 아무것도 바꾸지 않았습니다.")
            return 1
        a.backfill = a.backfill.strip()
    state = load_state()
    if a.backfill:
        state["backfill_from"] = a.backfill
    if state.get("garak_method") != GARAK_METHOD:
        # 계산 방법이 바뀜 → 가락시장 지난 시세를 처음부터 다시 받아 같은 방법으로 맞춤 (토요일도 이때 채워짐)
        state["garak_done"] = []
        state["backfill_from"] = min(state.get("backfill_from") or "2022-01-01", "2022-01-01")
        state["garak_method"] = GARAK_METHOD
        for cid in SOURCES["garak"]["crops"]:
            write_crop(cid, [])  # 예전 방법(특 등급) 값과 섞이지 않게 비우고 새로 채움
    # 지난 시세를 다 받기 전에는 매일 실행도 처음 날짜부터 (이미 받은 날은 건너뜀)
    start = min(today - dt.timedelta(days=14), parse(state["backfill_from"])) if state.get("backfill_from") else today - dt.timedelta(days=14)
    status = state.setdefault("crop_status", {})
    cfg = load_config()
    hol = build_holidays(LUNAR_FEASTS, range(2022, today.year + 1))
    closed = set(hol["closed"])
    problems = []

    if kkey and kid:
        # 2026-11-30: 고춧가루가 서울 가게 한 곳 값으로 들어가 있던 것을 평균으로 바로잡으려고 최근 1년치를 한 번 다시 받음
        kstart = start if state.get("kamis_avg_fixed") else min(start, today - dt.timedelta(days=370))
        kok = True
        for crop_id, code in SOURCES["kamis"]["crops"].items():
            try:
                merge(crop_id, kamis_crop(crop_id, code, kstart, today, kkey, kid), status)
            except Exception as e:
                kok = False
                problems.append(f"KAMIS {crop_id}: {e}")
        if kok:
            state["kamis_avg_fixed"] = True

    if dkey:
        if not SOURCES["garak"]["verified"]:
            log("가락시장 연결 설정이 아직 확인되지 않아 건너뜁니다. --probe-garak 으로 필드 이름을 맞춘 뒤 verified를 true로 바꾸세요.")
        else:
            done = set(state.setdefault("garak_done", []))
            recent = {(today - dt.timedelta(days=i)).isoformat() for i in range(15)}
            todo = [d for d in date_range(start, today)
                    if d.weekday() != 6 and d.isoformat() not in closed and (d.isoformat() not in done or d.isoformat() in recent)]
            todo.reverse()  # 최근 날짜부터: 중간에 멈춰도 앱에 요즘 시세가 먼저 보이게
            crops = SOURCES["garak"]["crops"]
            log(f"가락시장: 받을 날 {len(todo)}일")

            gid, gpw = os.environ.get("GARAK_ID", "").strip(), os.environ.get("GARAK_PW", "").strip()
            if not (gid and gpw):
                log("GARAK_ID / GARAK_PW가 없어 공식 시황 없이 정산 자료 계산값만 씁니다.")

            def one_day(d: dt.date):
                """거래 유무·거래량은 정산 자료(data.go.kr), 값은 공식 시황. 공식이 그날 갱신되지 않았으면 정산 자료 계산값(s="a")."""
                out, ok = {}, True
                for crop_id, crop in crops.items():
                    rec = garak_day(crop, garak_rows(d, dkey, crop))
                    if not rec:
                        continue  # 그날 국산 거래 없음
                    rec["s"] = "a"
                    if gid and gpw:
                        try:
                            off = official_day(d, crop_id, gid, gpw)
                        except Exception as e:
                            problems.append(str(e))
                            ok = False  # 이번엔 계산값으로 두고, 이 날은 다음 실행 때 다시 받음
                            off = None
                        if off and off["fresh"]:
                            rec["p"], rec["s"] = off["p"], "o"
                    out[crop_id] = rec
                return d.isoformat(), out, ok

            finished = True
            CHUNK = 40  # 40일마다 저장 → 중간에 멈춰도 받은 만큼은 남음
            with cf.ThreadPoolExecutor(max_workers=a.workers) as pool:
                for i in range(0, len(todo), CHUNK):
                    part = todo[i:i + CHUNK]
                    if calls + len(part) * len(crops) > a.max_calls:
                        log(f"요청 한도({a.max_calls})에 닿아 멈춥니다. 다음 실행 때 {part[0]}부터 이어 받습니다.")
                        finished = False
                        break
                    if time.monotonic() - T0 > a.max_minutes * 60:
                        log(f"실행 시간 {a.max_minutes}분이 지나 멈춥니다. 다음 실행 때 {part[0]}부터 이어 받습니다.")
                        finished = False
                        break
                    new: dict[str, dict[str, dict]] = {}
                    failed = False
                    for fut in [pool.submit(one_day, d) for d in part]:
                        try:
                            k, out, ok = fut.result()
                        except Exception as e:
                            problems.append(f"가락시장: {e}")
                            failed = True
                            continue
                        for crop_id, rec in out.items():
                            new.setdefault(crop_id, {})[k] = rec
                        if ok:
                            done.add(k)
                    for crop_id in crops:
                        if crop_id in new:
                            merge(crop_id, new[crop_id], status)
                    state["garak_done"] = sorted(done)
                    write_json(STATE, state)
                    write_meta(cfg, status, today)
                    mins = (time.monotonic() - T0) / 60
                    log(f"  {part[-1]}까지 저장 · 요청 {calls}번 · {mins:.1f}분")
                    if failed:
                        log("  요청이 실패해서 여기서 멈춥니다. 다음 실행 때 이어 받습니다.")
                        finished = False
                        break

            if finished and not any(k for k in problems if k.startswith(("가락시장", "공식 시황"))):
                state.pop("backfill_from", None)  # 지난 시세를 모두 받음

    if kkey and kid and not state.get("kamis_hist_finished"):
        kamis_history(state, status, cfg, closed, today, kkey, kid, a, problems)

    update_holidays(dkey, today.year + 1)
    write_meta(cfg, status, today)
    write_json(STATE, state)
    log(f"요청 {calls}번 · 상태: {status}")
    if problems:
        log("문제:\n  " + "\n  ".join(problems))
        return 1  # 실패로 끝내면 GitHub가 저장소 주인에게 메일로 알려 줍니다
    return 0


if __name__ == "__main__":
    sys.exit(main())
