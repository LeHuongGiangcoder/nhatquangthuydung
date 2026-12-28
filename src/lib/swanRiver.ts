/* ───────────────────────────────────────────────────────────────────────────
   ĐÔI THIÊN NGA TRÊN SÔNG — Canvas 2D, không thư viện ngoài.

   Chuyển từ bộ Swan-River (swan-river.js) sang module TS cho intro. Khác bản
   gốc ở MỘT chỗ: bản gốc chỉ có một đồng hồ, nên trước khi bấm play thì cả
   mặt nước lẫn hai chú thiên nga đứng im. Ở đây có HAI đồng hồ:
     - `t`  — thời gian sống: sóng, bóng nước, nhịp nhấp nhô. Luôn chạy.
     - `p`  — tiến trình bơi 0 → 1. Chỉ chạy sau khi gọi swim().
   Nhờ vậy lúc chờ khách bấm "Mở thiệp", hai chú vẫn dập dềnh tại chỗ đầu,
   cảnh không chết cứng như một tấm ảnh.

   Mọi toạ độ tính trên khung vẽ 1080 × 1920 của bộ gốc.

   Ảnh thiên nga trong /public/swan đã thu nhỏ còn một nửa (768 × 512) cho nhẹ
   — prepare() vẽ nó giãn về đúng kích thước gốc 1536 × 1024 nên toạ độ không
   đổi. Ảnh đằng nào cũng bị thu về 810 × 512 ngay sau bước đó, nên không mất
   chi tiết nào nhìn thấy được.
   ─────────────────────────────────────────────────────────────────────────── */

export const ART_W = 1080;
export const ART_H = 1920;

/** Tâm hình trái tim (khoảng trống giữa hai cổ) trên khung vẽ gốc. */
export const HEART = { x: 540, y: 1312 };

const { sin, cos } = Math;
/** Phần quãng đường gốc đã bơi sẵn lúc mở trang: hai chú đứng gần nhau hơn. */
const START = 0.4;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

type Ctx = CanvasRenderingContext2D;

type Bird = {
  image: HTMLCanvasElement;
  reflection: HTMLCanvasElement;
  anchor: number;
  line: number;
  dir: 1 | -1;
};

function load(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Không tải được ${url}`));
    img.src = url;
  });
}

function tile(w: number, h: number): Ctx {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}

/**
 * Hai chiếc cổ vẽ rời nhau, phải nắn cho khớp ở trán và ngực. Dựng sẵn một
 * lần cho mỗi chú; lúc chạy cả con di chuyển như một khối.
 */
function prepare(img: HTMLImageElement, left: boolean): Bird {
  const g = tile(1620, 1024);
  const slope = left ? 0.084 : -0.05;
  const nose = left ? 1472 : 58;
  const shift = (left ? 1530 : 90) - nose - slope * 277;
  g.setTransform(1, 0, slope, 1, shift, 0);
  g.drawImage(img, 0, 0, 1536, 1024);
  const small = tile(810, 512);
  small.imageSmoothingQuality = "high";
  small.drawImage(g.canvas, 0, 0, 810, 512);
  const reflection = tile(810, 512);
  reflection.drawImage(small.canvas, 0, 0);
  reflection.globalCompositeOperation = "source-atop";
  reflection.fillStyle = "rgba(87,112,103,.45)";
  reflection.fillRect(0, 0, 810, 512);
  return {
    image: small.canvas,
    reflection: reflection.canvas,
    anchor: left ? 765 : 45,
    line: left ? 474 : 476,
    dir: left ? 1 : -1,
  };
}

function pose(b: Bird, p: number, t: number) {
  const L = b.dir === 1;
  // Hai chú xuất phát đã gần nhau (START của quãng đường gốc), nên bơi ngắn.
  const u = START + (1 - START) * ease(clamp((p - (L ? 0 : 0.033)) / (L ? 1 : 0.967)));
  const remaining = 1 - u;
  const sweep = sin(u * Math.PI);
  const x = mix(L ? 326 : 776, 540, u) + sweep * (L ? -8 : -12);
  const y =
    mix(L ? 1495 : 1356, 1478, u) +
    sweep * (L ? 16 : -6) +
    1.55 * sin(1.54 * t) +
    remaining * 1.7 * sin(1.93 * t + (L ? 0 : 2.2));
  const s = mix(L ? 0.398 : 0.345, L ? 0.491 : 0.484, u);
  return { x, y, s };
}

function arc(
  g: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  start: number,
  end: number,
  width: number,
  color: string,
  opacity: number,
) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, start, end);
  g.strokeStyle = color;
  g.globalAlpha = opacity;
  g.lineWidth = width;
  g.stroke();
}

function paintBird(g: Ctx, b: Bird, p: number, t: number, surface = false) {
  const { x, y, s } = pose(b, p, t);
  const d = b.dir;
  const base = x - b.anchor * s;
  const top = y - b.line * s;
  const width = 810 * s;
  const height = 512 * s;
  const cx = x - d * 318 * s;
  const phase = d === 1 ? 0 : 2.15;
  g.save();
  g.lineCap = "round";
  if (surface) {
    // Bóng ngược đứt đoạn: mỗi dải khúc xạ lệch đi một chút.
    const h = b.line * s * 0.77;
    for (let j = 0; j < h; ) {
      const step = 1.8 + 1.1 * (1 + sin(j * 23 + phase));
      const k = j / h;
      const dx = (1.4 + k * 6) * (sin(j * 0.32 - 2 * t) + 0.56 * sin(0.73 * j + t + phase));
      const src = b.line - j / (s * 0.77) + k * 9 * sin(0.26 * j - 2 * t);
      g.globalAlpha = (0.37 - 0.22 * k) * (0.7 + 0.29 * sin(j * 0.7 - 1.7 * t));
      g.drawImage(
        b.reflection,
        0,
        Math.max(0, src - step / (s * 0.77)),
        810,
        step / (s * 0.77),
        base + dx,
        y + j,
        width,
        step + 0.45,
      );
      j += step;
    }
    // Bóng đổ mềm dưới lớp lông.
    g.save();
    g.translate(cx, y + 1);
    g.scale(364 * s, 28 * s);
    const shadow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "rgba(67,77,58,.42)");
    shadow.addColorStop(0.73, "rgba(85,92,75,.22)");
    shadow.addColorStop(1, "rgba(81,104,98,0)");
    g.globalAlpha = 1;
    g.fillStyle = shadow;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    // Vệt sóng đồng tâm kéo theo sau, lúc bắt màu trời lúc bắt màu nước.
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.258 + i / 3 + 0.12 * phase) % 1;
      const a = sin(Math.PI * v);
      const rx = s * (356 + 117 * v);
      const ry = s * (21 + 60 * v);
      const x0 = cx - d * s * (23 + 46 * v);
      const y0 = y - 3 + 4 * v;
      const start = d === 1 ? 0.72 : 3.88;
      for (let q = 0; q < 4; q++) {
        const angle = start + q * 1.56 + 0.16 * sin(q + t * 0.6);
        arc(g, x0, y0, rx, ry, angle, angle + 1.03 + 0.34 * cos(q + phase), 1.6, "#839787", a * 0.2);
        arc(g, x0, y0 + 1.9, rx, ry, angle + 0.1, angle + 0.83 + 0.24 * cos(q + phase), 2.6, "#fffdf5", a * 0.58);
      }
    }
    g.restore();
    return;
  }
  g.globalAlpha = 1;
  g.drawImage(b.image, base, top, width, height);
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10;
    const a = (t * 0.36 + u * 3.73 + phase) % 1;
    const xx = cx + ((u - 0.5) * 610 - d * 34 * a + 12 * sin(i * 14.5)) * s;
    const yy = y + 2 + 14 * a + 3 * sin(i * 17 + t);
    arc(g, xx, yy, s * (13 + 31 * (1 + cos(i * 46))), 0.4, 0, Math.PI, 1.55, "#fffdf4", 0.83 * sin(a * Math.PI));
  }
  g.restore();
}

export type SwanRiver = {
  ready: Promise<void>;
  /** Bắt đầu cho hai chú bơi về phía nhau. */
  swim: () => void;
  /** Nhảy thẳng tới dáng trái tim (giảm chuyển động). */
  finish: () => void;
  destroy: () => void;
};

type Options = {
  /** Số giây từ lúc swim() tới lúc chạm đầu thành trái tim. */
  duration?: number;
  base?: string;
  /** Gọi đúng một lần, ngay khoảnh khắc hai chú chạm đầu. */
  onHeart?: () => void;
};

export function mountSwanRiver(canvas: HTMLCanvasElement, opts: Options = {}): SwanRiver {
  const { duration = 6, base = "/swan/", onHeart } = opts;
  // destroy() thu canvas về 1×1 để trả bộ nhớ; mount lại (React dev chạy
  // effect hai lần) thì phải trả nó về kích thước thật.
  canvas.width = ART_W;
  canvas.height = ART_H;
  // Lấy context MUỘN, khi ảnh đã tải xong: canvas `alpha: false` tô đen
  // ngay khi tạo context, nên tạo sớm là khách thấy một tấm đen che mất bức
  // tranh nền (CSS) trong lúc chờ ảnh.
  let ctx: Ctx | null = null;

  // Làm mờ hiệu ứng nước ở chỗ bụi hồng tiền cảnh chạm mặt sông.
  const layer = tile(ART_W, 470);
  const edge = layer.createLinearGradient(0, 0, ART_W, 0);
  for (const [at, alpha] of [
    [0, 0],
    [0.16, 1],
    [0.65, 1],
    [0.81, 0.12],
    [0.93, 0],
    [1, 0],
  ]) {
    edge.addColorStop(at, `rgba(0,0,0,${alpha})`);
  }

  let bg: HTMLImageElement | null = null;
  let birds: [Bird, Bird] | null = null;
  let t = 0;
  let p = 0;
  let swimming = false;
  let hearted = false;
  let raf = 0;
  let last = 0;
  let disposed = false;

  function draw() {
    if (!birds || !bg || !ctx) return;
    ctx.setTransform(canvas.width / ART_W, 0, 0, canvas.height / ART_H, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(bg, 0, 0, ART_W, ART_H);
    layer.clearRect(0, 0, ART_W, 470);
    layer.save();
    layer.translate(0, -1250);
    paintBird(layer, birds[1], p, t, true);
    paintBird(layer, birds[0], p, t, true);
    layer.restore();
    layer.save();
    layer.globalCompositeOperation = "destination-in";
    layer.fillStyle = edge;
    layer.fillRect(0, 0, ART_W, 470);
    layer.restore();
    ctx.drawImage(layer.canvas, 0, 1250);
    paintBird(ctx, birds[1], p, t);
    paintBird(ctx, birds[0], p, t);
  }

  function frame(now: number) {
    if (disposed) return;
    // Chặn bước nhảy khi tab bị ẩn rồi quay lại: không thì hai chú "dịch
    // chuyển tức thời" tới trái tim.
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    if (swimming) p = clamp(p + dt / duration);
    draw();
    if (swimming && p >= 1 && !hearted) {
      hearted = true;
      onHeart?.();
    }
    raf = requestAnimationFrame(frame);
  }

  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      last = 0;
    } else if (birds && !disposed) {
      raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", visibility);

  const ready = Promise.all(
    ["river-floral", "swan-left", "swan-right"].map((n) => load(`${base}${n}.webp`)),
  ).then(([river, left, right]) => {
    if (disposed) return;
    bg = river;
    birds = [prepare(left, true), prepare(right, false)];
    ctx = canvas.getContext("2d", { alpha: false });
    draw();
    raf = requestAnimationFrame(frame);
  });

  return {
    ready,
    swim() {
      swimming = true;
    },
    finish() {
      swimming = true;
      p = 1;
      draw();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", visibility);
      bg = null;
      birds = null;
      // Trả bộ nhớ của khung vẽ 1080×1920 ngay, không đợi GC — iPhone cũ
      // hay tự tải lại trang khi giữ nhiều canvas lớn.
      canvas.width = canvas.height = 1;
    },
  };
}
