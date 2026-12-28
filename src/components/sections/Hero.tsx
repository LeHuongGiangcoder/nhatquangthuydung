"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Amp } from "@/components/Cross";
import { Backdrop, Ornament } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { SwanIntro } from "@/components/SwanIntro";
import { ART } from "@/lib/layers";
import { COUPLE, HERO, MONOGRAM } from "@/lib/content";

type HeroProps = {
  /** Tên khách lấy từ link riêng; bỏ trống thì dùng lời chào chung. */
  guestName?: string;
};

/* ───────────────────────────────────────────────────────────────────────────
   HERO — LÂU ĐÀI, RÈM VÀ ĐÈN CHÙM

   Màn chào là đôi thiên nga (SwanIntro): bấm "Mở thiệp", hai chú bơi lại
   thành trái tim và hero hiện ra qua lỗ trái tim đó.

   Nền là lát đầu của tranh Como. Trên khoảng trời treo giàn hoa rủ, hai tấm
   rèm khép sát và đèn chùm; toạ độ của chúng nằm trong globals.css (.sc-*),
   tính bằng --u nên luôn khớp với tranh ở mọi bề ngang.
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * Đàn bồ câu bay ngang lúc hero vừa hiện. Mỗi con là HAI tấm chồng lên nhau —
 * cánh giương (dove-2) và cánh cụp (dove-3) — thay nhau hiện bằng
 * `steps(1)`, nên cánh đập thật chứ không phải một tấm ảnh trượt ngang.
 */
const FLOCK = [
  { cls: "sc-bird--1", style: { width: "15%", left: "-22%", top: "46%" } },
  { cls: "sc-bird--2", style: { width: "11%", left: "-30%", top: "33%" } },
  { cls: "sc-bird--3", style: { width: "18%", left: "-16%", top: "58%" } },
  { cls: "sc-bird--4", style: { width: "9%", left: "-38%", top: "25%" } },
  { cls: "sc-bird--5", style: { width: "13%", left: "-26%", top: "68%" } },
];
// Mặc định `{}` để Hero vẫn gọi được không tham số — route /preview/[id] gom
// các section vào một map `() => ReactNode`, thiếu nó là build TS đứt.
export function Hero({ guestName }: HeroProps = {}) {
  const [playing, setPlaying] = useState(false);
  /**
   * Hero dựng lên (vườn, rèm, đèn, chữ) chỉ khi màn chào thiên nga mở ra.
   * Trước đó mọi animation của hero bị dừng ở khung đầu (.sc--idle) — nếu cho
   * chạy luôn thì nó diễn xong khuất sau màn chào, khách không thấy gì.
   */
  const [live, setLive] = useState(false);
  const reveal = useCallback(() => setLive(true), []);
  const audioRef = useRef<HTMLAudioElement>(null);

  const play = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    // Bọc kỹ: trong WebKit của iOS có phiên bản play() trả về undefined thay
    // vì Promise, `.catch` gắn vào undefined là ném TypeError. Máy chặn tự phát
    // thì thôi, nút nhạc vẫn ở đó cho khách tự bật.
    try {
      const played = el.play();
      if (played && typeof played.then === "function") {
        played.then(
          () => setPlaying(true),
          () => setPlaying(false),
        );
      } else {
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
    }
  }, []);

  /**
   * Không còn nút "Mở thiệp" để làm cú bấm khởi động nhạc, nên nhạc bắt đầu ở
   * lần chạm / gõ phím ĐẦU TIÊN của khách trên trang. Trình duyệt chỉ cho phát
   * khi lệnh play() nằm trong chính handler của một cử chỉ người dùng, nên
   * phải nghe sự kiện thật chứ không hẹn giờ. Chạy đúng một lần: khách đã tự
   * tắt thì không bật lại.
   */
  useEffect(() => {
    const events = ["pointerup", "touchend", "keydown"] as const;
    const start = (event: Event) => {
      events.forEach((e) => window.removeEventListener(e, start));
      // Chạm đầu tiên rơi đúng vào nút nhạc thì để nút tự lo: pointerup chạy
      // trước click, bật ở đây thì click của nút sẽ tắt ngay lại.
      if (event.target instanceof Element && event.target.closest(".sc-mute")) return;
      play();
    };
    events.forEach((e) => window.addEventListener(e, start, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, start));
  }, [play]);

  return (
    <section id="hero" className={`pane sc${live ? "" : " sc--idle"}`}>
      <SwanIntro onReveal={reveal} />
      {/* preload="none": file nhạc 4MB mà tải ngay lúc vào trang thì trên mạng
          di động nó giành băng thông với bundle JS. Chỉ nạp khi thật sự phát. */}
      <audio
        ref={audioRef}
        src="/golden-hour.mp4"
        loop
        preload="none"
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <Backdrop id="como-chateau" eager />
      <Ornament id="como-dove-left" cls="sc-dove sc-dove--a" />
      <Ornament id="como-dove-right" cls="sc-dove sc-dove--b" />
      <Ornament id="garden-couple" cls="sc-couple" />

      {/* Hoa đứng trước rèm trong DOM nên nằm DƯỚI rèm; quầng nến sau đèn. */}
      <Ornament id="hero-wisteria" cls="sc-wisteria" />
      <Ornament id="arch-curtain-left" cls="sc-curtain sc-curtain--l" />
      <Ornament id="arch-curtain-right" cls="sc-curtain sc-curtain--r" />
      <span className="sc-glow" aria-hidden />
      <Ornament id="arch-chandelier" cls="sc-chandelier" />

      {/* Đàn bồ câu bay ngang màn hình ngay khi hero hiện */}
      <div className="sc-flock" aria-hidden>
        {FLOCK.map((bird) => (
          <span key={bird.cls} className={`sc-bird ${bird.cls}`} style={bird.style}>
            <Image
              src={ART["dove-2"].src}
              alt=""
              width={ART["dove-2"].w}
              height={ART["dove-2"].h}
              sizes="(max-width: 640px) 18vw, 115px"
              className="sc-bird-up"
            />
            <Image
              src={ART["dove-3"].src}
              alt=""
              width={ART["dove-3"].w}
              height={ART["dove-3"].h}
              sizes="(max-width: 640px) 18vw, 115px"
              className="sc-bird-down"
            />
          </span>
        ))}
      </div>

      {/* Nút bật/tắt nhạc — nhỏ, nép góc. */}
      <button
        type="button"
        className="sc-mute"
        aria-pressed={!playing}
        onClick={() => {
          const el = audioRef.current;
          if (!el) return;
          if (el.paused) play();
          else el.pause();
        }}
      >
        <span className="sr-only">{playing ? "Tắt nhạc" : "Bật nhạc"}</span>
        <span aria-hidden>{playing ? "♪" : "♪̸"}</span>
      </button>

      {/* ── Thiệp ── */}
      <div className="sc-card">
        {/* Mọi kích thước của khối chữ này tính bằng --u (xem globals.css),
            không dùng thang rem chung của site: cảnh vườn co theo khung mà
            chữ giữ nguyên px thì trên máy thấp như SE chữ tràn xuống đè lên
            lâu đài. */}
        <Reveal className="w-full" when={live}>
          <Image
            src={MONOGRAM.src}
            alt="Monogram Nhật Quang & Thùy Dung"
            width={MONOGRAM.w}
            height={MONOGRAM.h}
            loading="eager"
            sizes="(max-width: 640px) 13vw, 80px"
            className="sc-card-mono mx-auto block h-auto"
          />
        </Reveal>

        <Reveal delay={1} className="sc-row sc-row--guest" when={live}>
          <p className="guest-line">
            {HERO.greeting}, {guestName?.trim() || HERO.guest}
          </p>
        </Reveal>

        <Reveal delay={2} className="sc-row sc-row--invite" when={live}>
          <p className="invite-line">{HERO.invite}</p>
        </Reveal>

        <Reveal delay={3} className="sc-row sc-row--name" when={live}>
          <h1 className="display-1 display-1--shine">{COUPLE.groom}</h1>
        </Reveal>

        <Reveal delay={3} className="sc-row sc-row--amp" when={live}>
          <Amp />
        </Reveal>

        <Reveal delay={3} when={live}>
          <p className="display-1 display-1--shine display-1--shine-late">{COUPLE.bride}</p>
        </Reveal>

        <Reveal delay={4} className="sc-row sc-row--date" when={live}>
          <p className="date-text date-text--hero">{COUPLE.dateDisplay}</p>
        </Reveal>

        <Reveal delay={5} className="sc-row sc-row--city" when={live}>
          <p className="eyebrow">{COUPLE.city}</p>
        </Reveal>
      </div>
    </section>
  );
}
