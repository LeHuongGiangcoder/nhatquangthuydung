"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Amp } from "@/components/Cross";
import { Reveal } from "@/components/Reveal";
import { ART, type ArtId } from "@/lib/layers";
import { COUPLE, HERO, MONOGRAM } from "@/lib/content";

type HeroProps = {
  /** Tên khách lấy từ link riêng; bỏ trống thì dùng lời chào chung. */
  guestName?: string;
};

type Layer = {
  id: ArtId;
  /** Class riêng của lớp — nhịp vào sân khấu và cách rời khung lúc mở thiệp. */
  cls?: string;
  style: React.CSSProperties;
};

/* ───────────────────────────────────────────────────────────────────────────
   HERO — KHÔNG CÒN MÀN CHÀO

   Trước đây khách phải bấm "Mở thiệp" để camera đi xuyên qua khung cổng. Giờ
   thiệp mở thẳng vào hero: khu vườn lâu đài, rèm vén hai bên và đèn chùm treo
   giữa khoảng trời phía trên khối chữ. Rèm và đèn là phần còn lại của khung
   cổng cũ, giữ lại để hero có một "sân khấu" thay vì chỉ một tấm tranh.

   Mọi toạ độ tính theo .sc-stage — khung tỉ lệ cố định 375x812 — chứ không
   theo viewport. Neo theo viewport thì trên màn rộng cột phình ngang còn
   khoảng cách dọc co lại, cả bố cục vỡ tỉ lệ.
   ─────────────────────────────────────────────────────────────────────────── */

/** Khu vườn — nằm thấp trong khung, chừa khoảng trời phía trên cho khối chữ. */
const GARDEN: Layer[] = [
  // Hàng cây xa kéo CAO hơn cả nóc lâu đài: nó là lớp lấp những nêm giấy trắng
  // còn hở giữa mái nhà và nền trời. Gốc cây khuất sau lâu đài nên kéo cao
  // thoải mái.
  { id: "garden-trees-far", cls: "sc-g1", style: { width: "130%", left: "-15%", bottom: "38.5%" } },
  { id: "garden-chateau", cls: "sc-g2", style: { width: "100%", left: "0", bottom: "35.5%" } },
  // Sân vườn phải bắc từ chân lâu đài xuống, và mép trên của nó phải CHỒNG LÊN
  // mép dưới lâu đài: ảnh lâu đài gốc kết thúc bằng một đường cắt thẳng, hụt
  // vài chục pixel là lộ ngay vạch cắt đó. Lớp sân vườn lại có 16.5% chiều cao
  // trên cùng trong suốt, nên phải to hơn tưởng khá nhiều mới với tới.
  { id: "garden-parterre", cls: "sc-g3", style: { width: "190%", left: "-45%", bottom: "15%" } },
];

/**
 * Rèm — treo hai bên khoảng trời phía trên lâu đài.
 *
 * Rèm vắt từ góc trên xuống rồi buông dọc mép màn hình. Phần buông thẳng của
 * ảnh rèm chỉ chiếm 10–45% bề ngang ảnh, nên đẩy ảnh ra ngoài mép một quãng
 * thì vải chỉ còn ló một dải ở rìa, không lấn vào cột chữ của thiệp.
 */
const HANGINGS: Layer[] = [
  {
    id: "arch-curtain-left",
    cls: "sc-curtain sc-curtain--l",
    style: { width: "62%", left: "-19%", top: "1%" },
  },
  {
    id: "arch-curtain-right",
    cls: "sc-curtain sc-curtain--r",
    style: { width: "62%", right: "-19%", top: "1%" },
  },
];

/**
 * Đèn chùm — treo giữa, ngay trên monogram. Đo theo SÂN KHẤU chứ không theo
 * nhóm viền: nhóm viền rộng theo màn hình, trên máy bàn đèn sẽ phình to đè
 * lên tên cô dâu chú rể.
 */
const LAMP: Layer[] = [
  { id: "arch-chandelier", cls: "sc-chandelier", style: { width: "22%", left: "39%", top: "3.5%" } },
];

/**
 * Vòm hoa đỉnh — hai góc hoa trên cùng của hero, đè lên chỗ rèm móc vào thanh
 * treo nên không lộ cái núm treo rèm cụt lủn ở mép màn hình.
 */
const CANOPY: Layer[] = [
  { id: "arch-flowers-top-left", cls: "sc-bloom sc-bloom--tl", style: { width: "46%", left: "-8%", top: "-1%" } },
  { id: "arch-flowers-top-right", cls: "sc-bloom sc-bloom--tr", style: { width: "46%", right: "-8%", top: "-1%" } },
];

/**
 * Tiền cảnh — bụi hoa nở dần theo cuộn ở mép dưới hero.
 *
 * Thân cây nằm ở mép PHẢI của ảnh (79–93% bề ngang), nên muốn gốc cây đứng sát
 * mép trái thì phải lùi cả lớp sang trái gần hết bề ngang của nó.
 */
const FRONT: Layer[] = [
  // bottom âm — bụi hoa LẤN hẳn sang section kế tiếp. Làm được việc này là
  // nhờ .sc giờ cho tràn theo chiều dọc (overflow-y: visible); trước đó mép
  // section xén đứt nên phải để bottom: 0, và bụi hoa kết thúc bằng một
  // đường ngang thẳng băng. Lấn sang thì không còn chỗ nào để thấy đường
  // cắt nữa.
  { id: "garden-bloom-left", cls: "sc-fg sc-fg--l", style: { width: "70%", left: "-30%", bottom: "-7%" } },
  { id: "garden-bloom-right", cls: "sc-fg sc-fg--r", style: { width: "70%", right: "-30%", bottom: "-7%" } },
  // Hai bụi thấp khép kín RÃNH giữa ở sát đáy. Thiếu chúng thì mép dưới
  // section cắt ngang một dải cỏ phẳng — đúng cái vạch thẳng làm hỏng cảnh.
  // Nằm thấp hơn hẳn chỗ cặp đôi đứng nên không che mất hai người.
  { id: "garden-bloom-right", cls: "sc-fg sc-fg--cl", style: { width: "58%", left: "-2%", bottom: "-5%" } },
  { id: "garden-bloom-left", cls: "sc-fg sc-fg--cr", style: { width: "58%", right: "-2%", bottom: "-5%" } },
];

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
/**
 * Bồ câu lượn ngang tầm mái lâu đài — nền trời của thiệp là giấy kem, bồ câu
 * trắng thả lên đó thì chìm mất, phải có mái ngói xanh sẫm phía sau mới nổi.
 */
const DOVES: Layer[] = [
  { id: "dove-3", cls: "sc-dove sc-dove--a", style: { width: "12%", left: "6%", top: "39.5%" } },
  { id: "dove-4", cls: "sc-dove sc-dove--b", style: { width: "15%", left: "62%", top: "38.5%" } },
  { id: "dove-2", cls: "sc-dove sc-dove--c", style: { width: "10%", left: "40%", top: "34.5%" } },
];

function Layers({ layers, alt }: { layers: Layer[]; alt?: Record<string, string> }) {
  return (
    <>
      {layers.map((layer) => {
        const label = alt?.[layer.id];
        return (
          <Image
            key={layer.cls ?? layer.id}
            src={ART[layer.id].src}
            alt={label ?? ""}
            aria-hidden={label ? undefined : true}
            width={ART[layer.id].w}
            height={ART[layer.id].h}
            loading="eager"
            sizes="(max-width: 640px) 100vw, 640px"
            className={`sc-layer ${layer.cls ?? ""}`}
            style={layer.style}
          />
        );
      })}
    </>
  );
}

// Mặc định `{}` để Hero vẫn gọi được không tham số — route /preview/[id] gom
// các section vào một map `() => ReactNode`, thiếu nó là build TS đứt.
export function Hero({ guestName }: HeroProps = {}) {
  const [playing, setPlaying] = useState(false);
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
    <section id="hero" className="sc">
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
      <div className="sc-camera">
        <div className="sc-stage">
          <div className="sc-garden">
            <Layers
              layers={GARDEN}
              alt={{ "garden-chateau": "Khu vườn lâu đài của tiệc cưới" }}
            />
            <Layers layers={DOVES} />
          </div>

          {/* Rèm và vòm hoa nằm trong một nhóm RỘNG BẰNG CỘT TRANG, không bằng
              sân khấu. Sân khấu có tỉ lệ cố định 375x812 nên trên máy có tỉ lệ
              rộng hơn thế, nó hẹp hơn màn hình và hở ra hai dải giấy ở rìa.
              Rèm và hai vòm hoa là phần viền nên bám theo mép để bịt kín chỗ
              hở đó. */}
          <div className="sc-frame">
            <Layers layers={HANGINGS} />
            <Layers layers={CANOPY} />
          </div>

          <div className="sc-lamp">
            {/* Quầng sáng ấm của nến — nằm SAU đèn, nhấp nháy rất khẽ */}
            <span className="sc-glow" aria-hidden />
            <Layers layers={LAMP} />
          </div>
        </div>
      </div>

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

      {/* Tiền cảnh neo theo ĐÁY SECTION chứ không theo khung camera. Section
          cao hơn màn hình một quãng để cảnh vườn còn chỗ kết thúc đàng hoàng
          — bãi cỏ, đài phun nước rồi mới tới bụi hoa tràn qua mép dưới. */}
      <div className="sc-front-band" aria-hidden>
        <Layers layers={FRONT} />
        <Image
          src={ART["garden-couple"].src}
          alt=""
          aria-hidden
          width={ART["garden-couple"].w}
          height={ART["garden-couple"].h}
          sizes="(max-width: 640px) 12vw, 78px"
          className="sc-layer sc-couple"
        />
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
        <Reveal className="w-full">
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

        <Reveal delay={1} className="sc-row sc-row--guest">
          <p className="guest-line">
            {HERO.greeting}, {guestName?.trim() || HERO.guest}
          </p>
        </Reveal>

        <Reveal delay={2} className="sc-row sc-row--invite">
          <p className="invite-line">{HERO.invite}</p>
        </Reveal>

        <Reveal delay={3} className="sc-row sc-row--name">
          <h1 className="display-1 display-1--shine">{COUPLE.groom}</h1>
        </Reveal>

        <Reveal delay={3} className="sc-row sc-row--amp">
          <Amp />
        </Reveal>

        <Reveal delay={3}>
          <p className="display-1 display-1--shine display-1--shine-late">{COUPLE.bride}</p>
        </Reveal>

        <Reveal delay={4} className="sc-row sc-row--date">
          <p className="date-text date-text--hero">{COUPLE.dateDisplay}</p>
        </Reveal>

        <Reveal delay={5} className="sc-row sc-row--city">
          <p className="eyebrow">{COUPLE.city}</p>
        </Reveal>
      </div>
    </section>
  );
}
