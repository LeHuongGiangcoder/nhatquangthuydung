import Image from "next/image";
import { Divider } from "@/components/Divider";
import { Ornament, Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { ART } from "@/lib/layers";

/** Vị trí các đốm lấp lánh quanh hộp nhạc, tính theo khung .ty-box. */
const SPARKS = [
  { top: "4%", left: "2%", size: "0.8rem", delay: "0s" },
  { top: "-4%", left: "52%", size: "0.56rem", delay: "0.6s" },
  { top: "16%", left: "88%", size: "0.7rem", delay: "1.4s" },
  { top: "44%", left: "96%", size: "0.5rem", delay: "2.3s" },
  { top: "58%", left: "-4%", size: "0.62rem", delay: "3.2s" },
];

/** Cảm ơn — cặp đôi xoay cùng đĩa than trên hộp nhạc, hoàng hôn trên hồ khép lại bức tranh. */
export function ThankYou() {
  return (
    <Pane
      id="thank-you"
      art="como-sunset"
      ornaments={<Ornament id="como-ribbon" cls="ty-ribbon" />}
    >
      <Reveal className="section-head">
        <p className="eyebrow">Thay lời kết</p>
        <h2 className="display-2">Cảm ơn bạn</h2>
        <Divider />
      </Reveal>

      <Reveal delay={1} className="ty-box">
        <Image
          src={ART["music-box-base"].src}
          alt="Cô dâu chú rể khiêu vũ trên chiếc hộp nhạc"
          width={ART["music-box-base"].w}
          height={ART["music-box-base"].h}
          sizes="320px"
          className="ty-box-art"
        />
        {/* Khung ngoài bóp dẹt theo phối cảnh, ảnh bên trong mới xoay tròn */}
        <span className="ty-record" aria-hidden>
          <Image
            src={ART["music-box-record"].src}
            alt=""
            width={ART["music-box-record"].w}
            height={ART["music-box-record"].h}
            sizes="200px"
          />
        </span>
        <span className="ty-dancers" aria-hidden>
          <Image
            src={ART["music-box-couple"].src}
            alt=""
            width={ART["music-box-couple"].w}
            height={ART["music-box-couple"].h}
            sizes="160px"
          />
        </span>
        {SPARKS.map((s) => (
          <span
            key={s.delay}
            className="ty-spark"
            aria-hidden
            style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </Reveal>

      <Reveal delay={2}>
        <p className="body-text center text-balance">
          Sự hiện diện của bạn là món quà ý nghĩa nhất với chúng mình. Cảm ơn
          vì đã đồng hành và chúc phúc cho chặng đường phía trước.
        </p>
      </Reveal>
    </Pane>
  );
}
