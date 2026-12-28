"""Dựng các hình của lượt "piano - du thuyền - hộp nhạc" từ PNG gốc nền trong.

    python3 scripts/build-music-box.py <thư mục chứa 3 file PNG gốc>

Hộp nhạc được tách thành ba lớp để xoay được:
  music-box-base    chiếc hộp, đã vẽ lại phần bị cặp đôi che
  music-box-record  đĩa than nhìn thẳng từ trên xuống (CSS bóp dẹt rồi xoay)
  music-box-couple  cặp đôi khiêu vũ
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

SRC, OUT = sys.argv[1].rstrip("/") + "/", "public/como/"
rng = np.random.default_rng(7)


def load(name):
    a = np.array(Image.open(SRC + name + ".png").convert("RGBA")).astype(float)
    # Bỏ các vệt gần trong suốt rơi rớt quanh hình
    lab, n = nd.label(a[..., 3] > 24)
    size = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = nd.binary_dilation(np.isin(lab, 1 + np.flatnonzero(size > 400)), iterations=3)
    a[..., 3] *= keep
    return a


def save(a, name, box, width):
    i = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).crop(box)
    i = i.resize((width, round(i.height * width / i.width)), Image.LANCZOS)
    i.save(f"{OUT}{name}.webp", quality=86, method=6)
    print(name, i.size)


def bbox(a):
    ys, xs = np.where(a[..., 3] > 24)
    return (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3)


p = load("groom-piano"); save(p, "piano", bbox(p), 560)
b = load("couple-boat"); save(b, "boat", bbox(b), 1000)

m = load("music-box-watercolor")
H, W = m.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(float)

# ── Cặp đôi ──
POLY = [(457,376),(464,362),(474,352),(473,330),(480,314),(497,300),(515,292),(535,290),(555,300),
 (556,288),(545,287),(533,277),(533,267),(548,262),(560,249),(575,240),(600,235),(613,243),(622,244),(634,252),
 (641,268),(644,301),(652,308),(668,318),(690,337),(704,352),(712,374),(712,400),(707,425),(702,455),(702,475),
 (710,495),(719,518),(731,535),(732,550),(728,561),(706,568),(703,590),(696,625),(694,668),(696,690),(701,715),
 (704,760),(707,785),(708,812),(706,832),(695,840),(672,848),(658,852),(640,858),(600,867),(560,868),(530,866),
 (500,862),(470,856),(450,852),(430,851),(408,846),(385,836),(368,829),(351,831),(349,826),(362,812),(352,800),
 (355,788),(375,772),(383,767),(400,740),(382,718),(381,712),(400,687),(430,657),(458,631),(469,605),(500,565),
 (530,529),(541,509),(537,505),(531,495),(527,484),(524,474),(533,467),(529,455),(521,438),(518,420),(523,405),
 (529,394),(520,402),(500,406),(480,402),(470,398),(460,389)]
k = 4
pm = Image.new("L", (W * k, H * k), 0)
ImageDraw.Draw(pm).polygon([(x * k, y * k) for x, y in POLY], fill=255)
mask = np.array(pm.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))).astype(float) / 255
couple = m.copy()
couple[..., 3] *= mask

# ── Chiếc hộp: vẽ lại phần khuất sau cặp đôi ──
hole = nd.gaussian_filter(nd.binary_dilation(mask > 0.02, iterations=4).astype(float), 1.5)
xl, xr, slope = 392, 712, -25 / 310
def strip(x0, x1, xref):
    acc = 0
    for x in range(x0, x1):
        ys = np.clip(np.arange(H) + slope * (x - xref), 0, H - 1)
        acc = acc + np.stack([np.interp(ys, np.arange(H), m[:, x, c]) for c in range(3)], -1)
    return acc / (x1 - x0)
L, R = strip(352, 378, xl), strip(712, 722, xr)
t = np.clip((xx - xl) / (xr - xl), 0, 1)
t = (t * t * (3 - 2 * t))[..., None]
def lookup(tab, xref):
    ys = np.clip(yy - slope * (xx - xref), 0, H - 1)
    return np.stack([np.interp(ys, np.arange(H), tab[:, c]) for c in range(3)], -1)
fill = lookup(L, xl) * (1 - t) + lookup(R, xr) * t
cream = np.median(m[300:420, 420:450, :3].reshape(-1, 3), 0)
w = np.clip((yy - 612) / 26, 0, 1)[..., None]
fill = cream * (1 - w) + fill * w
fill += nd.gaussian_filter(rng.normal(0, 1, (H, W)), 1.0)[..., None] * 3
base = m.copy()
base[..., :3] = m[..., :3] * (1 - hole[..., None]) + fill * hole[..., None]

# ── Đĩa than ──
CX, CY, RX, RY = 570, 836, 334, 119
# lòng khay dưới đĩa: màu xám nhạt, chỉ lộ ra ở răng cưa mép đĩa
disc = ((xx - CX) / (RX - 3)) ** 2 + ((yy - CY) / (RY - 3)) ** 2
soft = np.clip((1 - disc) * 30, 0, 1)[..., None]
base[..., :3] = base[..., :3] * (1 - soft) + np.array([96, 92, 98]) * soft

N = 900
v, u = (np.mgrid[0:N, 0:N] - (N - 1) / 2) / (N / 2)
r, th = np.hypot(u, v), np.arctan2(v, u)          # th > 0 là nửa dưới (gần mắt)
def sample(angle):
    sx, sy = CX + r * np.cos(angle) * RX, CY + r * np.sin(angle) * RY
    return np.stack([nd.map_coordinates(m[..., c], [sy, sx], order=1, mode="nearest") for c in range(3)], -1)
# Nửa trên bị cặp đôi che: lấy nửa dưới xoay 180°, hoà nhau ở hai đầu.
near, far = sample(th), sample(th + np.pi)
mix = np.clip(np.sin(th) / 0.36 + 0.5, 0, 1)[..., None]
rec = near * mix + far * (1 - mix)
rough = nd.gaussian_filter(rng.normal(0, 1, (N, N)), 1.2) * 4
LAB = 0.55
# Vành trong của nửa dưới có thể dính váy: dưới bán kính này thì vẽ nhãn đĩa.
wash = nd.gaussian_filter(rng.normal(0, 1, (N, N)), 26); wash /= np.abs(wash).max()
label = np.array([253, 246, 238.0]) * np.ones((N, N, 3))
peach = np.array([245, 218, 196.0]); blue = np.array([178, 200, 215.0])
a = np.clip((wash - 0.05) * 9, 0, 1)[..., None] * 0.75; label = label * (1 - a) + peach * a
# Vòng lá xanh quanh nhãn: có hoạ tiết thì mắt mới thấy đĩa đang quay
lay = Image.new("L", (N, N), 0); d = ImageDraw.Draw(lay)
for i in range(16):
    A = i * 2 * np.pi / 16
    for off, rr in ((0.07, 0.475), (-0.07, 0.405)):
        cx, cy = N / 2 + np.cos(A + off) * rr * N / 2, N / 2 + np.sin(A + off) * rr * N / 2
        tang = A + np.pi / 2 + (0.6 if off > 0 else -0.6) * -1
        pts = []
        for q in np.linspace(0, 2 * np.pi, 24):
            ex, ey = 17 * np.cos(q), 7 * np.sin(q) * (1 + 0.3 * np.cos(q))
            pts.append((cx + ex * np.cos(tang) - ey * np.sin(tang), cy + ex * np.sin(tang) + ey * np.cos(tang)))
        d.polygon(pts, fill=230)
lf = np.array(lay.filter(ImageFilter.GaussianBlur(1))).astype(float)[..., None] / 255
label = label * (1 - lf) + (blue + wash[..., None] * 40) * lf
ring = np.exp(-(((r - 0.44) * N / 2) / 1.5) ** 2)[..., None] * 0.8
label = label * (1 - ring) + (blue - 20) * ring
e = np.clip((LAB - r) * N / 2 / 1.5, 0, 1)[..., None]
rec = rec * (1 - e) + label * e
ink = np.exp(-(((r - LAB) * N / 2 + rough * 0.4) / 2.6) ** 2)[..., None]
rec = rec * (1 - ink) + np.array([52, 48, 54]) * ink
alpha = np.clip((0.985 - r) * N / 2 + rough * 0.3, 0, 1) * 255
rec = np.dstack([rec, alpha])
save(rec, "music-box-record", (0, 0, N, N), 640)

box = bbox(m)
save(base, "music-box-base", box, 900)
cb = (340, 226, 740, 876)
save(couple, "music-box-couple", cb, 480)
bw, bh = box[2] - box[0], box[3] - box[1]
pc = lambda v, o, s: f"{(v - o) / s * 100:.2f}%"
print("record: left", pc(CX - RX, box[0], bw), "top", pc(CY - RX, box[1], bh), "width", f"{2*RX/bw*100:.2f}%", "scaleY", round(RY / RX, 4))
print("couple: left", pc(cb[0], box[0], bw), "top", pc(cb[1], box[1], bh), "width", f"{(cb[2]-cb[0])/bw*100:.2f}%", "axis", f"{(560-cb[0])/(cb[2]-cb[0])*100:.1f}%")
