"""서울시농수산식품공사 '품목별등급별가격(도매시장법인거래)' 응답 확인용.

아이디·비밀번호는 GitHub Secrets(GARAK_ID, GARAK_PW)에서만 읽고, 결과 파일에는 남기지 않습니다.
공식 시황 값과 비교하기 좋은 날짜들에 대해 땅두릅·아스파라거스 행을 받아
scripts/probe/garak_official_probe.json 에 저장합니다.
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "probe" / "garak_official_probe.json"
BASE = "http://www.garak.co.kr/homepage/publicdata/"

# 공식 시황 값을 알고 있는 날(3/5, 3/11 땅두릅), 앱 값과 비교했던 날, 최근 거래가 끊긴 날, 과거 깊이 확인용
DATES = ["2022-04-12", "2023-04-11", "2025-04-15", "2026-03-05", "2026-03-11", "2026-04-14",
         "2026-11-10", "2026-11-18", "2026-11-27"]
ITEMS = ["두릅", "땅두릅", "아스파라거스"]


def prev_day(d: dt.date) -> dt.date:
    p = d - dt.timedelta(days=1)
    return p - dt.timedelta(days=1) if p.weekday() == 6 else p


def call(kind: str, dataid: str, d: dt.date, item: str, uid: str, pw: str, enc: str = "utf-8") -> dict:
    q = [("id", uid), ("passwd", pw), ("dataid", dataid), ("pagesize", "100"), ("pageidx", "1"),
         ("portal.templet", "false"), ("s_date", d.strftime("%Y%m%d")), ("s_date_p", prev_day(d).strftime("%Y%m%d")),
         ("s_date_p7", (d - dt.timedelta(days=7)).strftime("%Y%m%d")), ("p_pos_gubun", "1"), ("s_pum_nm", "2")]
    qs = "&".join(k + "=" + urllib.parse.quote(v, safe="") for k, v in q)
    qs += "&s_pummok=" + urllib.parse.quote(item, encoding=enc)   # 안내문과 달리 utf-8이어야 자료가 나옴(euc-kr은 "데이터가 없습니다")
    url = BASE + ("dataJsonOpen.do" if kind == "json" else "dataXmlOpen.do") + "?" + qs
    res: dict = {"kind": kind, "dataid": dataid, "date": d.isoformat(), "item": item, "enc": enc}
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "garak-price-app/1.0"}), timeout=60) as r:
            raw = r.read()
            res["http"] = r.status
            res["content_type"] = r.headers.get("Content-Type")
    except Exception as ex:
        res["error"] = re.sub(re.escape(pw), "<PW>", repr(ex)).replace("id=" + uid, "id=<ID>")
        return res
    text = None
    for enc in ("utf-8", "euc-kr", "cp949"):
        try:
            text = raw.decode(enc); res["encoding"] = enc; break
        except UnicodeDecodeError:
            continue
    text = (text or raw.decode("utf-8", errors="replace")).replace(pw, "<PW>")
    res["bytes"] = len(raw)
    res["head"] = text[:1500]
    rows = []
    if kind == "json":
        try:
            obj = json.loads(text)

            def walk(o):
                if isinstance(o, dict):
                    if any(k.upper() == "AV_P" for k in o):
                        rows.append(o)
                    for v in o.values():
                        walk(v)
                elif isinstance(o, list):
                    for v in o:
                        walk(v)
            walk(obj)
        except Exception as ex:
            res["json_error"] = repr(ex)
    else:
        for m in re.finditer(r"<list>(.*?)</list>", text, re.S):
            rows.append({t: v.strip() for t, v in re.findall(r"<(\w+)>([^<]*)</\1>", m.group(1))})
    res["rows"] = rows
    return res


def main() -> int:
    uid, pw = os.environ.get("GARAK_ID", "").strip(), os.environ.get("GARAK_PW", "").strip()
    if not (uid and pw):
        print("GARAK_ID / GARAK_PW 가 없습니다.")
        return 1
    dates = [dt.date.fromisoformat(s) for s in (sys.argv[1:] or DATES)]
    out = {"run_at_utc": dt.datetime.utcnow().isoformat(timespec="seconds"), "results": []}
    if os.environ.get("MATRIX"):   # 요청 모양 찾기: 안내문 예시(고구마)부터 인코딩·dataid 조합
        for d in (dt.date(2023, 8, 22), dt.date(2026, 11, 27)):
            for item in ("고구마", "두릅", "아스파라거스"):
                for enc in ("euc-kr", "utf-8"):
                    for kind, did in (("json", "data36"), ("xml", "data68")):
                        r = call(kind, did, d, item, uid, pw, enc)
                        out["results"].append(r)
                        print(d, item, enc, kind, did, r.get("error"), len(r.get("rows", [])), (r.get("head") or "")[-120:].replace(chr(10), " ") if not r.get("rows") else r["rows"][:2])
                        time.sleep(0.4)
        dates = []
    # 1) 응답 모양 확인: json(data36)·xml(data68) 한 번씩
    for kind, did in (("json", "data36"), ("xml", "data68"), ("json", "data68")):
        r = call(kind, did, dt.date(2026, 3, 11), "두릅", uid, pw)
        out["results"].append(r); print(kind, did, r.get("http"), r.get("error"), len(r.get("rows", [])))
        time.sleep(0.5)
    # 2) 날짜·품목별 (json data36)
    for d in dates:
        for item in ITEMS:
            r = call("json", "data36", d, item, uid, pw)
            r.pop("head", None) if r.get("rows") else None
            out["results"].append(r)
            print(d, item, r.get("http"), r.get("error"), [(x.get("PUM_NM"), x.get("G_NAME"), x.get("U_NAME"), x.get("AV_P")) for x in r.get("rows", [])][:6])
            time.sleep(0.5)
    text = json.dumps(out, ensure_ascii=False, indent=1)
    assert pw not in text and ("id=" + uid) not in text   # 아이디는 숫자라 가격과 겹칠 수 있어 주소 형태만 확인
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
