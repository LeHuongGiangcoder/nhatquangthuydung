import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { COUPLE, PARTIES, type Party } from "@/lib/content";

/**
 * Thời gian & Địa điểm — biệt thự bên hồ. Chữ nằm thẳng trên mặt nước, dưới
 * bóng phản chiếu của ngôi nhà.
 *
 * Mặc định tiệc chính để route xem thử từng section vẫn gọi được không tham số.
 */
export function TimeVenue({ party = PARTIES.main }: { party?: Party } = {}) {
  return (
    <Pane id="time-venue" art="como-lake" className="pane--ink">
      <Reveal className="section-head">
        <p className="eyebrow">Thời gian &amp; Địa điểm</p>
        <h2 className="display-2">Ngày chung đôi</h2>
        <Divider />
      </Reveal>

      <Reveal delay={1} className="tv-block">
        <p className="tv-label">The day</p>
        <p className="tv-date">{party.dateShort}</p>
        <p className="tv-sub">
          {party.weekday} · {party.time}
        </p>
        <p className="tv-lunar">({COUPLE.lunar})</p>
      </Reveal>

      <span className="tv-rule" aria-hidden />

      <Reveal delay={2} className="tv-block">
        <p className="tv-label">The place</p>
        <p className="tv-venue">{party.venue}</p>
        <p className="tv-sub">{party.hall}</p>
        <p className="tv-sub">{party.address}</p>
        <a
          className="btn btn--primary tv-map"
          href={party.mapUrl}
          target="_blank"
          rel="noreferrer noopener"
        >
          Xem bản đồ
        </a>
      </Reveal>
    </Pane>
  );
}
