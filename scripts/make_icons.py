"""앱 아이콘을 만듭니다 (아이콘 그림을 바꿀 때만 실행, Pillow 필요).

    py scripts/make_icons.py

원본: 저장소 맨 위의 `가락시장 경매 앱 아이콘.png` (1254x1254, 회색 바탕 위 흰 판에 채소 그림)
흰 판 안쪽을 잘라 내 아래 파일들을 docs/icons/ 에 만듭니다.
  icon-192.png, icon-512.png   모서리가 둥근 아이콘 (바깥은 투명) - 크롬 설치, 탭 아이콘
  icon-maskable-512.png        안드로이드 홈 화면용 (꽉 찬 바탕, 그림은 가운데 안전 영역 안)
  apple-touch-icon.png         아이폰 홈 화면용 180x180 (꽉 찬 바탕, 아이폰이 모서리를 깎음)
  favicon.ico, favicon-32.png  브라우저 탭용 작은 아이콘
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "가락시장 경매 앱 아이콘.png"
OUT = ROOT / "docs" / "icons"

# 원본에서 흰 판 안쪽(가장자리 입체 테두리 제외) 정사각형. 채소 그림이 모두 들어갑니다.
CROP = (192, 188, 1064, 1060)  # 872x872
BG = (245, 242, 241)  # 흰 판 바탕색 (원본에서 잰 값)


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
    """흰 판 바탕색으로 꽉 찬 정사각형. 잘라 낸 그림 모서리는 바탕색으로 부드럽게 이어 붙입니다."""
    art = src.crop(CROP)
    s = art.width
    base = Image.new("RGB", (s, s), BG)
    base.paste(art, (0, 0), rounded_mask(s, 0.22, 0.03))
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
    mask_icon = Image.new("RGB", (n, n), BG)
    off = (n - inner) // 2
    mask_icon.paste(square.resize((inner, inner), Image.LANCZOS), (off, off), rounded_mask(inner, 0.22, 0.04))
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
