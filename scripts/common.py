"""시세 자료를 만들고 저장할 때 함께 쓰는 도구 (표준 라이브러리만 사용)."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "docs" / "data"
CROPS_DIR = DATA / "crops"
KST = dt.timezone(dt.timedelta(hours=9))

# 설날·추석은 음력이라 해마다 날짜가 다릅니다. 2026년까지는 표로 두고,
# 그 뒤로는 fetch_prices.py가 공공데이터포털 '특일 정보'에서 받아 holidays.json에 더합니다.
LUNAR_FEASTS = {
    "설날": ["2022-02-01", "2023-01-22", "2024-02-10", "2025-01-29", "2026-02-17"],
    "추석": ["2022-09-10", "2023-09-29", "2024-09-17", "2025-10-06", "2026-09-25"],
}


def load_config() -> dict:
    return json.loads((DATA / "config.json").read_text(encoding="utf-8"))


def today_kst() -> dt.date:
    return dt.datetime.now(KST).date()


def parse(d: str) -> dt.date:
    return dt.date.fromisoformat(d)


def build_holidays(feasts: dict[str, list[str]], years: range) -> dict:
    """시세에 영향을 주는 날만 담습니다: 설날·추석(연휴 3일 시장 쉼), 정월대보름(설 + 14일), 신정(시장 쉼)."""
    events: dict[str, list[str]] = {}
    closed: set[str] = set()
    fest = []
    for name, days in feasts.items():
        for s in sorted(set(days)):
            d = parse(s)
            events.setdefault(s, []).append(f"{name} · 시장 쉼, 앞 1~2주 대목")
            fest.append({"d": s, "n": name})
            for off in (-1, 0, 1):
                closed.add((d + dt.timedelta(days=off)).isoformat())
            if name == "설날":
                b = (d + dt.timedelta(days=14)).isoformat()
                events.setdefault(b, []).append("정월대보름 · 나물·오곡 수요")
    for y in years:
        k = f"{y}-01-01"
        events.setdefault(k, []).append("신정 · 시장 쉼")
        closed.add(k)
    return {
        "events": dict(sorted(events.items())),
        "closed": sorted(closed),
        "fest": sorted(fest, key=lambda f: f["d"]),
    }


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def write_crop(crop_id: str, records: list[dict]) -> None:
    """records: [{"d": "YYYY-MM-DD", "p": {"특": 원/kg, ...}, "v": 거래량kg}] — 날짜순으로 저장."""
    records = sorted(records, key=lambda r: r["d"])
    write_json(CROPS_DIR / f"{crop_id}.json", {"id": crop_id, "unit": "원/kg", "records": records})


def read_crop(crop_id: str) -> list[dict]:
    p = CROPS_DIR / f"{crop_id}.json"
    if not p.exists():
        return []
    return json.loads(p.read_text(encoding="utf-8")).get("records", [])
