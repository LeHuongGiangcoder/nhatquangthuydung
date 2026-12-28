import { Divider } from "@/components/Divider";
import { Ornament, Pane } from "@/components/Pane";
import { PaperSlip } from "@/components/PaperSlip";
import { COUPLE, PARTIES, type Party } from "@/lib/content";

/**
 * Thời gian & Địa điểm — biệt thự bên hồ. Du thuyền chở cô dâu chú rể trôi
 * ngang mặt nước, thông tin nằm trên tấm giấy phía dưới.
 *
 * Mặc định tiệc chính để route xem thử từng section vẫn gọi được không tham số.
 */
export function TimeVenue({ party = PARTIES.main }: { party?: Party } = {}) {
  return (
    <Pane
      id="time-venue"
      art="como-lake"
      ornaments={
        <div className="tv-boat" aria-hidden>
          <Ornament id="como-boat" cls="tv-boat-art" />
        </div>
      }
    >
      <PaperSlip>
        <div className="section-head">
          <p className="eyebrow">Thời gian &amp; Địa điểm</p>
          <h2 className="display-2">Ngày chung đôi</h2>
          <Divider />
        </div>

        <div className="tv-block">
          <p className="tv-date">{party.dateShort}</p>
          <p className="tv-sub">
            {party.weekday} · {party.time}
          </p>
          <p className="tv-lunar">({COUPLE.lunar})</p>
        </div>

        <span className="tv-rule" aria-hidden />

        <div className="tv-block">
          <p className="tv-venue">{party.venue}</p>
          <p className="tv-sub">{party.hall}</p>
          <p className="tv-sub">{party.address}</p>
          <a
            className="btn btn--primary btn--sm tv-map"
            href={party.mapUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Xem bản đồ
          </a>
        </div>
      </PaperSlip>
    </Pane>
  );
}
