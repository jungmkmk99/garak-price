"""KAMIS periodProductList 실제 응답 확인용 (인증키·아이디는 파일에 남기지 않음).

기간을 바꿔 가며 쌀 도매 값을 받아 보고, 기간마다 행 수·첫날·마지막날·오류 문구를
scripts/probe/kamis_probe.json 에 저장합니다.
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
OUT = HERE / "probe" / "kamis_probe.json"

WINDOWS = [
    ("2022-01-01", "2022-12-31"), ("2022-01-01", "2022-03-31"), ("2023-06-01", "2023-06-30"),
    ("2024-12-31", "2025-12-30"), ("2025-12-31", "2026-11-30"), ("2025-06-01", "2025-06-30"),
]


def call(code: dict, s: str, e: str, key: str, uid: str) -> dict:
    cfg = SOURCES["kamis"]
    params = {
        "action": "periodProductList", "p_productclscode": code["productclscode"],
        "p_startday": s, "p_endday": e,
        "p_itemcategorycode": code["itemcategorycode"], "p_itemcode": code["itemcode"],
        "p_kindcode": code["kindcode"], "p_productrankcode": code["ranks"][0], "p_countrycode": cfg["country"],
        "p_convert_kg_yn": "Y", "p_cert_key": key, "p_cert_id": uid, "p_returntype": "json",
    }
    url = cfg["url"] + "?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "garak-price-app/1.0"}), timeout=60) as r:
            text = r.read().decode("utf-8", errors="replace")
    except Exception as ex:
        return {"error": repr(ex)}
    text = text.replace(key, "<KEY>").replace(uid, "<ID>")
    res: dict = {"bytes": len(text)}
    try:
        obj = json.loads(text)
    except Exception:
        res["not_json"] = text[:600]
        return res
    rows = []

    def walk(o):
        if isinstance(o, dict):
            if "regday" in o and "price" in o:
                rows.append(o)
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(obj)
    res["rows"] = len(rows)
    res["top_keys"] = list(obj.keys()) if isinstance(obj, dict) else type(obj).__name__
    if not rows:
        res["head"] = text[:600]
    else:
        res["first"] = rows[0]
        res["last"] = rows[-1]
        res["counties"] = sorted({str(r.get("countyname")) for r in rows})
        res["years"] = sorted({str(r.get("yyyy")) for r in rows})
        res["on_1127"] = [r for r in rows if str(r.get("regday")) == "11/27" and str(r.get("yyyy")) == "2026"]
    return res


def daily(cls: str, cat: str, day: str, key: str, uid: str, country: str | None = None) -> dict:
    """일자별 부류별 가격(dailyPriceByCategoryList): 그날 하루치 표. 지난 날짜도 되는지 확인."""
    cfg = SOURCES["kamis"]
    params = {"action": "dailyPriceByCategoryList", "p_product_cls_code": cls, "p_item_category_code": cat,
              "p_country_code": cfg["country"] if country is None else country, "p_regday": day, "p_convert_kg_yn": "Y",
              "p_cert_key": key, "p_cert_id": uid, "p_returntype": "json"}
    url = cfg["url"] + "?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "garak-price-app/1.0"}), timeout=60) as r:
            text = r.read().decode("utf-8", errors="replace")
    except Exception as ex:
        return {"error": repr(ex)}
    text = text.replace(key, "<KEY>").replace(uid, "<ID>")
    try:
        obj = json.loads(text)
    except Exception:
        return {"not_json": text[:600]}
    items = []

    def walk(o):
        if isinstance(o, dict):
            if "item_name" in o or "itemname" in o:
                items.append(o)
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(obj)
    want = ("쌀", "건고추", "고춧가루")
    hit = [i for i in items if any(w in str(i.get("item_name", i.get("itemname", ""))) for w in want)]
    return {"items": len(items), "hits": hit[:8], "head": text[:400] if not items else None,
            "condition": (obj.get("data") or {}).get("condition") if isinstance(obj.get("data"), dict) else obj.get("condition")}


def main() -> int:
    key, uid = os.environ.get("KAMIS_KEY", "").strip(), os.environ.get("KAMIS_ID", "").strip()
    if not (key and uid):
        print("KAMIS_KEY / KAMIS_ID가 없습니다.")
        return 1
    # 고춧가루 값이 기간 조회(최근 1년)와 하루치 조회(그 전)에서 다르게 나옴 → 지역별로 비교
    out = {"run_at_utc": dt.datetime.utcnow().isoformat(timespec="seconds"), "results": [], "daily": []}
    for crop_id in ("gg", "rice", "gc"):
        code = SOURCES["kamis"]["crops"][crop_id]
        r = {"crop": crop_id, "start": "2026-11-20", "end": "2026-11-28", **call(code, "2026-11-20", "2026-11-28", key, uid)}
        out["results"].append(r)
        print(crop_id, r.get("counties"), r.get("on_1127"))
    for cls, cat in (("01", "200"), ("02", "100"), ("02", "200")):
        for country in ("1101", ""):
            r = {"cls": cls, "cat": cat, "country": country, "day": "2026-11-27",
                 **daily(cls, cat, "2026-11-27", key, uid, country)}
            out["daily"].append(r)
            print("daily", cls, cat, repr(country), [(h.get("item_name"), h.get("kind_name"), h.get("rank"), h.get("dpr1")) for h in r.get("hits", [])])
    text = json.dumps(out, ensure_ascii=False, indent=1)
    assert key not in text and (len(uid) < 3 or uid not in text)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
