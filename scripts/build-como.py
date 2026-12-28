"""Dựng nền và hình rời từ bộ Como-Floral.

    python3 scripts/build-como.py <thư mục Como-Floral>

Màu được làm đậm trên CẢ dải tranh cùng một công thức, trước khi cắt lát: cắt
rồi mới chỉnh từng lát thì chỗ nối lộ ra ngay. Muốn đậm / nhạt hơn thì đổi
DENSITY và SATURATION.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

DENSITY = 1.55     # số mũ trên độ sáng: >1 là đậm hơn, giấy trắng gần như giữ nguyên
SATURATION = 1.28
SKY = 660          # trời nối thêm phía trên lâu đài cho rèm và chữ của hero
BLEED = 24         # mỗi lát gối lên lát sau từng này để không hở đường nối
OUT = "public/floral/"   # thư mục riêng: trùng tên với bộ cũ thì cache ảnh vẫn trả tranh cũ


def grade(rgb, density=DENSITY, sat=SATURATION):
    x = np.asarray(rgb, dtype=np.float32) / 255
    lum = (x @ np.array([0.299, 0.587, 0.114], dtype=np.float32))[..., None]
    # Mốc trắng là màu giấy, để nền giấy không bị xỉn theo
    base = np.clip(lum / 0.975, 1e-4, None)
    target = np.where(base < 1, base ** density, base) * 0.975
    y = target + (x - lum) * (target / np.clip(lum, 1e-4, None)) * sat
    return Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype("uint8"))


def patch(img, box, dy, feather=22):
    """Che một góc bằng mảng trời ngay bên dưới (dời lên dy px), viền tan mềm."""
    x0, y0, x1, y1 = box
    src = img.crop((x0, y0 + dy, x1, y1 + dy))
    m = Image.new("L", (x1 - x0 + 200, y1 - y0 + 200), 0)
    # Chỉ làm mềm cạnh nằm trong tranh, cạnh trùng mép tranh giữ nguyên
    l = 0 if x0 == 0 else 100 + feather * 2
    r = m.width if x1 == img.width else m.width - 100 - feather * 2
    m.paste(255, (l, 0, r, m.height - 100 - feather * 2))
    m = m.filter(ImageFilter.GaussianBlur(feather)).crop((100, 100, 100 + x1 - x0, 100 + y1 - y0))
    img.paste(src, (x0, y0), m)


if __name__ == "__main__":
    src = sys.argv[1].rstrip("/") + "/"
    strip = grade(Image.open(src + "background/Como-Floral-Base.webp").convert("RGB"))
    W, H = strip.size

    # Hero: xoá hai cành lá ở góc (lòi ra cạnh rèm) rồi soi gương trời lên trên
    hero = strip.crop((0, 0, W, 1920 + BLEED))
    patch(hero, (0, 0, 250, 260), 270)
    patch(hero, (820, 0, W, 230), 240)
    top = hero.crop((0, 0, W, SKY)).transpose(Image.FLIP_TOP_BOTTOM)
    tall = Image.new("RGB", (W, SKY + hero.height))
    tall.paste(top, (0, 0)); tall.paste(hero, (0, SKY))
    tall.save(OUT + "01-chateau.webp", quality=84, method=6)

    for i, name in enumerate(["02-lake", "03-loggia", "04-garden", "05-arch", "06-paper", "07-sunset"], 1):
        strip.crop((0, i * 1920, W, min(H, (i + 1) * 1920 + BLEED))).save(
            f"{OUT}{name}.webp", quality=84, method=6)

    # Hoa rủ và bàn tiệc cũng được vẽ lại trong bộ này: cùng công thức màu, nhẹ tay hơn
    for name, w in (("trailing-flowers", 1200), ("reception-table", 1060)):
        e = Image.open(f"{src}elements/{name}.png").convert("RGBA")
        g = grade(e.convert("RGB"), 1.3, 1.15); g.putalpha(e.getchannel("A"))
        g = g.resize((w, round(e.height * w / e.width)), Image.LANCZOS)
        g.save(f"{OUT}{name}.webp", quality=84, method=6)
        print(name, g.size)
