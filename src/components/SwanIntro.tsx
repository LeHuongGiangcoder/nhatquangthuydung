"use client";

import { useEffect, useRef, useState } from "react";
import { Amp } from "@/components/Cross";
import { COUPLE } from "@/lib/content";
import { ART_H, ART_W, HEART, mountSwanRiver, type SwanRiver } from "@/lib/swanRiver";

/* ───────────────────────────────────────────────────────────────────────────
   INTRO — ĐÔI THIÊN NGA

   Màn chào phủ kín trang: dòng sông, lâu đài, hai chú thiên nga dập dềnh ở hai
   phía. Khách bấm "Mở thiệp" → chữ tan đi, hai chú bơi về phía nhau → đúng
   khoảnh khắc đầu chạm đầu thành trái tim, một lỗ hình trái tim mở ra từ
   chính khoảng trống giữa hai chiếc cổ và lớn dần tới khi nuốt trọn màn hình,
   để lộ hero phía dưới. Người xem đi XUYÊN QUA trái tim để vào thiệp.

   Tranh giữ nguyên tỉ lệ 9:16 (contain), không crop: crop theo màn dọc là
   mất đuôi chú thiên nga bên trái ở tư thế xuất phát và mất luôn mép giấy
   xé của bức tranh.
   ─────────────────────────────────────────────────────────────────────────── */

/** Giây từ lúc bấm tới lúc hai chú chạm đầu. */
const SWIM_S = 5.5;
/** Dừng lại ngắm trái tim một nhịp trước khi mở. */
const HOLD_MS = 450;
/** Thời lượng lỗ trái tim nở ra. Khớp với .si--reveal trong globals.css. */
const REVEAL_MS = 1700;

type Phase = "idle" | "swim" | "reveal";

export function SwanIntro({ onReveal }: { onReveal: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SwanRiver | null>(null);
  const timers = useRef<number[]>([]);
  // Giữ bản mới nhất của callback mà không phải dựng lại cảnh khi Hero render lại.
  const onRevealRef = useRef(onReveal);
  useEffect(() => {
    onRevealRef.current = onReveal;
  }, [onReveal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Mở lại trang giữa chừng thì trình duyệt khôi phục vị trí cuộn cũ — màn
    // chào xong lại rơi vào giữa trang. Luôn bắt đầu từ đầu thiệp.
    window.scrollTo(0, 0);
    document.body.classList.add("intro-locked");

    const pending = timers.current;
    const reveal = () => {
      const root = rootRef.current;
      const art = artRef.current;
      if (root && art) {
        // Toạ độ thật của trái tim trên màn hình — lỗ mở ra đúng chỗ đó.
        const r = art.getBoundingClientRect();
        root.style.setProperty("--hx", `${r.left + (r.width * HEART.x) / ART_W}px`);
        root.style.setProperty("--hy", `${r.top + (r.height * HEART.y) / ART_H}px`);
      }
      setPhase("reveal");
      // Hero bắt đầu dựng NGAY khi lỗ trái tim mở, để khách nhìn qua trái tim
      // thấy khu vườn, rèm và đèn đang hiện lên chứ không phải một cảnh đã xong.
      onRevealRef.current();
      pending.push(
        window.setTimeout(() => {
          document.body.classList.remove("intro-locked");
          setGone(true);
        }, REVEAL_MS),
      );
    };

    const scene = mountSwanRiver(canvas, {
      duration: SWIM_S,
      onHeart: () => pending.push(window.setTimeout(reveal, HOLD_MS)),
    });
    sceneRef.current = scene;
    scene.ready.catch(() => {
      /* Ảnh không tải được — nền CSS của canvas vẫn là bức tranh, nút vẫn
         dùng được; bấm thì vào thẳng thiệp (xem open()). */
    });

    return () => {
      pending.forEach(window.clearTimeout);
      document.body.classList.remove("intro-locked");
      scene.destroy();
      sceneRef.current = null;
    };
  }, []);

  const open = () => {
    if (phase !== "idle") return;
    setPhase("swim");
    const scene = sceneRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene?.ready
      .then(() => {
        if (reduce) scene.finish();
        else scene.swim();
      })
      .catch(() => {
        // Không có cảnh để bơi: bỏ qua, mở thiệp luôn.
        onRevealRef.current();
        document.body.classList.remove("intro-locked");
        setGone(true);
      });
  };

  if (gone) return null;

  return (
    <div ref={rootRef} className={`si si--${phase}`} role="dialog" aria-label="Thiệp mời">
      <div ref={artRef} className="si-art">
        <canvas
          ref={canvasRef}
          width={ART_W}
          height={ART_H}
          className="si-canvas"
          role="img"
          aria-label="Đôi thiên nga trắng trên sông bơi về phía nhau, chạm đầu thành hình trái tim."
        />

        <div className="si-copy">
          <p className="eyebrow si-eyebrow">Chào mừng đến đám cưới của</p>
          <p className="display-1 si-name">{COUPLE.groom}</p>
          <Amp />
          <p className="display-1 si-name">{COUPLE.bride}</p>
          <button type="button" className="si-btn" onClick={open} disabled={phase !== "idle"}>
            Mở thiệp
          </button>
        </div>
      </div>
    </div>
  );
}
