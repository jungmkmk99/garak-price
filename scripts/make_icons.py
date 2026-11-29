"""바탕화면 아이콘을 만듭니다 (한 번만 실행, Pillow 필요).

    py scripts/make_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "docs" / "icons"
NAVY = (43, 76, 155)
GREEN = (29, 122, 46)


def draw(size: int, pad_ratio: float) -> Image.Image:
    s = size
    img = Image.new("RGB", (s, s), (255, 255, 255))
    d = ImageDraw.Draw(img)
    p = s * pad_ratio
    # 남색 바탕 판
    d.rounded_rectangle([p, p, s - p, s - p], radius=(s - 2 * p) * 0.18, fill=NAVY)
    inner = s - 2 * p
    # 오르는 꺾은선 (흰색)
    pts = [(0.18, 0.70), (0.38, 0.54), (0.55, 0.62), (0.78, 0.40)]
    xy = [(p + inner * x, p + inner * y) for x, y in pts]
    d.line(xy, fill=(255, 255, 255), width=max(4, int(inner * 0.07)), joint="curve")
    r = inner * 0.06
    for x, y in xy:
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255))
    # 새싹 (초록)
    cx, cy = p + inner * 0.78, p + inner * 0.40
    lr = inner * 0.07
    d.line([(cx, cy), (cx, cy - lr * 2.2)], fill=(126, 200, 80), width=max(3, int(inner * 0.03)))
    d.ellipse([cx - lr * 2.1, cy - lr * 3.3, cx - lr * 0.1, cy - lr * 2.1], fill=(126, 200, 80))
    d.ellipse([cx + lr * 0.1, cy - lr * 3.7, cx + lr * 2.1, cy - lr * 2.5], fill=(126, 200, 80))
    # 아래 받침 막대 (초록)
    d.rectangle([p + inner * 0.14, p + inner * 0.80, p + inner * 0.86, p + inner * 0.86], fill=GREEN)
    return img


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    draw(192, 0.04).save(OUT / "icon-192.png")
    draw(512, 0.04).save(OUT / "icon-512.png")
    draw(512, 0.14).save(OUT / "icon-maskable-512.png")
    draw(180, 0.0).save(OUT / "apple-touch-icon.png")
    print("아이콘을 만들었습니다:", OUT)


if __name__ == "__main__":
    main()
