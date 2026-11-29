"""인증키가 오기 전까지 쓸 '예시' 시세 자료를 만듭니다.

실제 시세와 같은 모양(docs/data/crops/*.json)으로 저장하므로, 나중에
fetch_prices.py가 실제 자료로 덮어쓰면 앱은 고칠 것 없이 그대로 동작합니다.
meta.json에 "sample": true 가 들어가서 앱 맨 위에 '예시 자료' 띠가 나옵니다.

    py scripts/make_sample_data.py
"""
from __future__ import annotations

import datetime as dt
import random

from common import LUNAR_FEASTS, build_holidays, load_config, today_kst, write_crop, write_json, DATA

# 작물별 예시 기준값 (기본 상자·등급 기준 가격). 시안과 같은 값입니다.
BASE = {
    "dd":   dict(wk=[19400, 17600, 17100, 18600, 16900, None, 19100],
                 mon=[None, None, 22000, 15000, 9000, 7000, None, None, None, None, None, None],
                 yr=[13800, 14600, 15100, 15900, 16400]),
    "asp":  dict(wk=[13400, 12100, 11300, 12600, 11000, None, 12900],
                 mon=[None, 19000, 17500, 13000, 9500, 8800, 10500, 12000, 13500, 14000, 15500, None],
                 yr=[11800, 12300, 12900, 13600, 14200]),
    "gc":   dict(wk=[318000, 309000, 305000, 314000, 302000, None, 316000],
                 mon=[300000, 305000, 312000, 320000, 330000, 338000, 342000, 325000, 268000, 276000, 290000, 296000],
                 yr=[268000, 301000, 285000, 296000, 312000]),
    "gg":   dict(wk=[24900, 24700, 24600, 24800, 24500, None, None],
                 mon=[23800, 23600, 23500, 23700, 23900, 24100, 24300, 24600, 24900, 25600, 26400, 25200],
                 yr=[21500, 23800, 23100, 24200, 24800]),
    "rice": dict(wk=[54900, 54800, 54800, 54900, 54700, None, None],
                 mon=[53500, 53800, 54200, 54900, 55600, 56400, 57800, 58600, 57200, 52400, 52800, 53200],
                 yr=[49800, 47200, 51500, 53900, 54800]),
}


def main() -> None:
    cfg = load_config()
    grades = cfg["grades"]
    end = today_kst()
    start = dt.date(2022, 1, 1)
    hol = build_holidays(LUNAR_FEASTS, range(2022, end.year + 1))
    closed = set(hol["closed"])
    fests = [dt.date.fromisoformat(f["d"]) for f in hol["fest"]]
    rng = random.Random(20261129)

    def fest_factor(d: dt.date) -> float:
        f = 1.0
        for F in fests:
            k = (F - d).days
            if 2 <= k <= 10:
                f *= 1 + 0.2 * max(0.0, 1 - abs(k - 3) / 8)
            elif -7 <= k <= -2:
                f *= 0.9
        return f

    for crop in cfg["crops"]:
        b = BASE[crop["id"]]
        wk_vals = [v for v in b["wk"] if v]
        wk_mean = sum(wk_vals) / len(wk_vals)
        yr_mean = sum(b["yr"]) / len(b["yr"])
        ym_noise = {}
        recs = []
        d = start
        while d <= end:
            w = d.weekday()
            m = d.month - 1
            if b["wk"][w] is not None and d.isoformat() not in closed and b["mon"][m] is not None:
                off = (d.day - 15) / 30
                nb = b["mon"][(m + (1 if off >= 0 else -1)) % 12]
                base = b["mon"][m] if nb is None else b["mon"][m] + (nb - b["mon"][m]) * abs(off)
                yi = min(d.year - 2022, len(b["yr"]) - 1)
                key = (d.year, m)
                if key not in ym_noise:
                    ym_noise[key] = 1 + (rng.random() - 0.5) * 0.12
                v = base * (b["yr"][yi] / yr_mean) * ym_noise[key] * (1 + (rng.random() - 0.5) * 0.05) \
                    * (b["wk"][w] / wk_mean) * fest_factor(d)
                per_kg_base = v / crop["default_kg"]
                g0 = grades[crop["default_grade"]]
                recs.append({
                    "d": d.isoformat(),
                    "p": {g: round(per_kg_base * r / g0, 1) for g, r in grades.items()},
                    "v": rng.randint(200, 2400),
                })
            d += dt.timedelta(days=1)
        write_crop(crop["id"], recs)
        print(f"{crop['name']}: {len(recs)}일")

    write_json(DATA / "holidays.json", hol)
    write_json(DATA / "meta.json", {
        "sample": True,
        "fetched_at": end.isoformat(),
        "data_end": end.isoformat(),
        "note": "예시 자료입니다. 인증키를 넣고 fetch_prices.py가 돌면 실제 시세로 바뀝니다.",
    })


if __name__ == "__main__":
    main()
