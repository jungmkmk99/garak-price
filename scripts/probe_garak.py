"""가락시장(aT 전국 공영도매시장 정산정보) 실제 응답 확인용.

GitHub Actions에서 인증키(DATA_GO_KR_KEY)로 몇 날짜를 받아 보고,
우리 작물(땅두릅·아스파라거스·건고추, 참고로 쌀·고춧가루) 행만 골라
scripts/probe/garak_probe.json 에 저장합니다. 인증키는 파일에 남기지 않습니다.

    python probe_garak.py 2026-11-27 2026-04-14
"""
from __future__ import annotations

import datetime as dt
import json
import os
import sys
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCES = json.loads((HERE / "sources.json").read_text(encoding="utf-8"))
OUT = HERE / "probe" / "garak_probe.json"
WORDS = ["두릅", "아스파라거스", "고추", "쌀", "미곡", "벼"]
MAX_PAGES = 40


def get(params: dict, key: str) -> tuple[int, str]:
    q = urllib.parse.urlencode({"serviceKey": key, **params}, safe="[]:")
    req = urllib.request.Request(SOURCES["garak"]["url"] + "?" + q, headers={"User-Agent": "garak-price-app/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", errors="replace")
    except Exception as e:
        return -1, repr(e)


def rows_of(obj) -> list[dict]:
    try:
        it = obj["response"]["body"]["items"]["item"]
    except Exception:
        return []
    return it if isinstance(it, list) else [it] if isinstance(it, dict) else []


def probe(date: str, key: str) -> dict:
    res: dict = {"date": date, "pages": 0, "rows": 0}
    hits: list[dict] = []
    names: dict[str, int] = {}
    page = 1
    while page <= MAX_PAGES:
        code, text = get({
            "pageNo": page, "numOfRows": 1000, "returnType": "json",
            "cond[trd_clcln_ymd::EQ]": date, "cond[whsl_mrkt_cd::EQ]": SOURCES["garak"]["market_code"],
        }, key)
        try:
            obj = json.loads(text)
        except Exception:
            res["error"] = {"http": code, "text": text.replace(key, "<KEY>")[:800]}
            break
        if page == 1:
            res["http"] = code
            res["header"] = (obj.get("response") or {}).get("header") or obj
            res["totalCount"] = ((obj.get("response") or {}).get("body") or {}).get("totalCount")
            got = rows_of(obj)
            if got:
                res["fields"] = sorted(got[0].keys())
                res["first_row"] = got[0]
        got = rows_of(obj)
        res["pages"] = page
        res["rows"] += len(got)
        for r in got:
            nm = " / ".join(str(r.get(k, "")) for k in ("gds_lclsf_nm", "gds_mclsf_nm", "gds_sclsf_nm"))
            if any(w in nm for w in WORDS):
                names[nm] = names.get(nm, 0) + 1
                full = ("땅두릅" in nm) or ("아스파라거스" in nm)  # 우리 작물은 모든 행을 남김
                if full or sum(1 for h in hits if h["_nm"] == nm) < 6:
                    hits.append({"_nm": nm, **r})
        if len(got) < 1000:
            break
        page += 1
    res["our_item_names"] = dict(sorted(names.items()))
    res["our_rows_sample"] = hits
    return res


def main() -> int:
    key = os.environ.get("DATA_GO_KR_KEY", "").strip()
    if not key:
        print("DATA_GO_KR_KEY가 없습니다.")
        return 1
    dates = [a for a in sys.argv[1:] if a.strip()]
    if not dates:
        t = dt.datetime.utcnow() + dt.timedelta(hours=9)
        d = t.date() - dt.timedelta(days=1)
        while d.weekday() == 6:
            d -= dt.timedelta(days=1)
        dates = [d.isoformat(), "2026-04-14", "2026-10-20"]
    out = {"url": SOURCES["garak"]["url"], "run_at_utc": dt.datetime.utcnow().isoformat(timespec="seconds"),
           "results": [probe(d, key) for d in dates]}
    OUT.parent.mkdir(exist_ok=True)
    text = json.dumps(out, ensure_ascii=False, indent=1)
    assert key not in text
    OUT.write_text(text, encoding="utf-8")
    for r in out["results"]:
        print(r["date"], "행", r["rows"], "| 응답", r.get("header"), "| 오류", r.get("error"))
        for nm, n in r["our_item_names"].items():
            print("   ", nm, n)
    return 0


if __name__ == "__main__":
    sys.exit(main())
