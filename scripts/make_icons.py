"""앱 아이콘을 만듭니다 (아이콘 그림을 바꿀 때만 실행, Pillow 필요).

    py scripts/make_icons.py

원본: 저장소 맨 위의 `가락 아이콘.png` (1408x768, 연회색 바탕 가운데 파란 둥근 네모에 지붕·꺾은선·'가락' 글자)
파란 네모를 찾아 정사각형으로 잘라 내고, 둥근 모서리 밖은 파란색으로 채워 아래 파일들을 docs/icons/ 에 만듭니다.
  icon-192.png, icon-512.png   모서리가 둥근 아이콘 (바깥은 투명) - 크롬 설치, 탭 아이콘
  icon-maskable-512.png        안드로이드 홈 화면용 (꽉 찬 바탕, 그림은 가운데 안전 영역 안)
  apple-touch-icon.png         아이폰 홈 화면용 180x180 (꽉 찬 바탕, 아이폰이 모서리를 깎음)
  favicon.ico, favicon-32.png  브라우저 탭용 작은 아이콘
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "가락 아이콘.png"
OUT = ROOT / "docs" / "icons"


def blue_box(im: Image.Image) -> tuple[int, int, int, int]:
    """원본에서 파란 네모의 범위를 찾아 가운데 정사각형으로 돌려줍니다."""
    px, (w, h) = im.load(), im.size
    xs, ys = [], []
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if b > 110 and b - r > 50:
                xs.append(x)
                ys.append(y)
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    side = min(x1 - x0, y1 - y0) - 8  # 가장자리 흐린 줄을 피하려고 조금 안쪽
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    return (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)


def corner_fill(art: Image.Image, size: int) -> Image.Image:
    """원본 파란 바탕의 네 귀퉁이 색을 재어 그 사이를 부드럽게 이은 바탕 (원본과 색이 맞아 경계가 안 보임)."""
    w = art.width
    def at(fx: float, fy: float) -> tuple[int, int, int]:
        box = art.crop((int(w * fx) - 6, int(w * fy) - 6, int(w * fx) + 6, int(w * fy) + 6)).resize((1, 1), Image.BOX)
        return box.getpixel((0, 0))
    q = Image.new("RGB", (2, 2))
    for (x, y), (fx, fy) in zip(((0, 0), (1, 0), (0, 1), (1, 1)), ((.08, .3), (.92, .3), (.08, .92), (.92, .92))):
        q.putpixel((x, y), at(fx, fy))
    return q.resize((size, size), Image.BILINEAR)


def rounded_mask(size: int, radius_ratio: float, feather: float = 0.0) -> Image.Image:
    scale = 4  # 크게 그려 줄이면 모서리가 매끄럽습니다
    big = size * scale
    m = Image.new("L", (big, big), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, big - 1, big - 1], radius=big * radius_ratio, fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    if feather:
        m = m.filter(ImageFilter.GaussianBlur(size * feather))
    return m


def full_bleed(src: Image.Image) -> Image.Image:
    """파란 바탕으로 꽉 찬 정사각형. 원본의 둥근 모서리 밖(회색)은 파란색으로 채웁니다."""
    art = src.crop(blue_box(src))
    s = art.width
    base = corner_fill(art, s)
    base.paste(art, (0, 0), rounded_mask(s, 0.26, 0.012))  # 원본 모서리보다 조금 더 둥글게 → 회색 테두리가 안 섞임
    return base


def main() -> None:
    src = Image.open(SRC).convert("RGB")
    OUT.mkdir(parents=True, exist_ok=True)
    square = full_bleed(src)

    # 둥근 모서리 아이콘 (바깥 투명)
    def rounded(size: int) -> Image.Image:
        im = square.resize((size, size), Image.LANCZOS).convert("RGBA")
        im.putalpha(ImageChops.multiply(im.getchannel("A"), rounded_mask(size, 0.2)))
        return im

    rounded(192).save(OUT / "icon-192.png", optimize=True)
    rounded(512).save(OUT / "icon-512.png", optimize=True)

    # 안드로이드 maskable: 그림을 80%로 줄여 가운데 안전 영역에 둡니다
    n = 512
    inner = int(n * 0.80)
    mask_icon = corner_fill(square, n)
    off = (n - inner) // 2
    mask_icon.paste(square.resize((inner, inner), Image.LANCZOS), (off, off), rounded_mask(inner, 0.3, 0.06))  # 가장자리를 흐려 바탕에 스며들게
    mask_icon.save(OUT / "icon-maskable-512.png", optimize=True)

    # 아이폰: 꽉 찬 불투명 정사각형
    square.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png", optimize=True)

    # 브라우저 탭
    fav = rounded(256)
    fav.resize((32, 32), Image.LANCZOS).save(OUT / "favicon-32.png", optimize=True)
    fav.save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    print("아이콘을 만들었습니다:", OUT)


if __name__ == "__main__":
    main()
