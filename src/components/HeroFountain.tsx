"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { draw, H, W } from "@/lib/vendor/como-fountain";

/* ───────────────────────────────────────────────────────────────────────────
   ĐÀI PHUN NƯỚC TRƯỚC LÂU ĐÀI

   Tranh hero (01-chateau-v4) là tranh lâu đài của bộ Como đã tắt vòi, phóng
   ×1.1467 và dịch xuống 854px, rồi phần vườn từ hàng 2210 trở xuống giãn dọc
   ×(534/394) để vườn hoa hồng thấp hơn. Khung nước của bộ asset (760×620 đơn vị
   tranh gốc) vì thế phải đặt thành HAI lát: phần trên hàng 2210 phóng đều, phần
   dưới giãn thêm đúng như tranh, nên chân tia nước và gợn sóng nằm khớp mặt hồ.

   Khi mép hồ đi vào màn hình, nước phun cao một lần như chào khách rồi về nhịp
   nhẹ. Ra ngoài màn hình hoặc tab ẩn thì dừng; khách bật giảm chuyển động thì
   chỉ vẽ một khung phun nhẹ đứng yên.
   ─────────────────────────────────────────────────────────────────────────── */

const ART_W = 1080;
const SCALE = 1.14674; // đơn vị tranh gốc → px tranh hero
const KIT_X = 91; // góc trái trên của khung nước trên tranh gốc
const KIT_Y = 725;
const OFF_X = -2.32;
const OFF_Y = 854.11;
const SEAM = 2210; // hàng bắt đầu giãn
const STRETCH = 534 / 394;

/** Hàng của tranh hero ứng với hàng `y` (tính từ đỉnh khung nước). */
const artY = (y: number) => {
  const flat = (KIT_Y + y) * SCALE + OFF_Y;
  return flat <= SEAM ? flat : SEAM + (flat - SEAM) * STRETCH;
};
const TOP = artY(0);
const SPLIT = (SEAM - OFF_Y) / SCALE - KIT_Y; // hàng của khung nước nằm đúng đường giãn
const UPPER = SEAM - TOP; // chiều cao lát trên trên tranh hero
const BOX_H = artY(H) - TOP;
const BOX_W = W * SCALE;
/** Điểm kích hoạt: mép hồ phía người xem (gốc tia nước + 50 đơn vị). */
const RIM = artY(534) - TOP;

const px = (n: number) => `calc(var(--page-w) * ${(n / ART_W).toFixed(5)})`;

const BOOST = 1;
const IDLE_T = 6;

export function HeroFountain({ ready }: { ready: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rimRef = useRef<HTMLSpanElement>(null);
  // Màn chào thiên nga còn phủ hero thì chưa chào; đọc trong effect qua ref.
  const readyRef = useRef(ready);
  const checkRef = useRef<() => void>(undefined);

  useEffect(() => {
    readyRef.current = ready;
    checkRef.current?.();
  }, [ready]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const rim = rimRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !rim || !ctx) return;

    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d");
    if (!octx) return;

    // Khung hiển thị: cùng tỉ lệ với ô trên tranh, đủ nét cho màn 3x.
    canvas.width = Math.round(W * 1.2);
    canvas.height = Math.round((W * 1.2 * BOX_H) / BOX_W);
    const cut = (canvas.height * UPPER) / BOX_H;

    const paint = (t: number) => {
      draw(octx, t, BOOST);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(off, 0, 0, W, SPLIT, 0, 0, canvas.width, cut);
      ctx.drawImage(off, 0, SPLIT, W, H - SPLIT, 0, cut, canvas.width, canvas.height - cut);
    };

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let t = IDLE_T;
    let played = false;
    let onScreen = false;
    let rimIn = false;
    let prev = 0;
    let id = 0;

    const frame = (now: number) => {
      id = 0;
      if (!onScreen || document.hidden || media.matches) return;
      // 30 khung/giây là đủ mượt cho nước, đỡ pin trên điện thoại.
      if (!prev || now - prev >= 1000 / 30 - 1) {
        if (prev) t += Math.min(0.09, (now - prev) / 1000);
        prev = now;
        paint(t);
      }
      id = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(id);
      id = 0;
      prev = 0;
      if (media.matches) paint(IDLE_T);
      else if (onScreen && !document.hidden) id = requestAnimationFrame(frame);
    };
    const check = () => {
      if (rimIn && readyRef.current && !played && !media.matches) {
        played = true;
        t = 0;
      }
      sync();
    };
    checkRef.current = check;

    paint(IDLE_T);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === rim) rimIn = e.isIntersecting;
          else onScreen = e.isIntersecting;
        }
        check();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(rim);
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", check);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", check);
      checkRef.current = undefined;
    };
  }, []);

  return (
    <div
      className="sc-fountain"
      aria-hidden
      style={
        {
          left: px(KIT_X * SCALE + OFF_X),
          top: px(TOP),
          width: px(BOX_W),
          height: px(BOX_H),
        } as CSSProperties
      }
    >
      <canvas ref={canvasRef} />
      <span ref={rimRef} className="sc-fountain-rim" style={{ top: px(RIM) }} />
    </div>
  );
}
