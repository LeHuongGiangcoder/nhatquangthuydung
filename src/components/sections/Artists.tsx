import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { AGENDA, MUSIC } from "@/lib/content";
import { keepTogether } from "@/lib/keepTogether";

/** Đêm nhạc — chữ đặt trên lối đi giữa vườn, để trống phần còn lại của cảnh. */
export function Artists() {
  // Mốc cuối của chương trình là đêm nhạc. Đọc lúc render: khung xem trước
  // của trang chỉnh sửa thay danh sách tại chỗ.
  const party = AGENDA[AGENDA.length - 1];
  return (
    <Pane id="artists" art="como-garden">
      <Reveal className="section-head">
        <p className="eyebrow">{MUSIC.eyebrow}</p>
        <h2 className="display-2">{MUSIC.title}</h2>
        <Divider />
      </Reveal>

      <Reveal delay={1} className="artist-intro">
        <p className="music-time">
          <span>{party.time}</span>
          <span aria-hidden>·</span>
          <span>{party.title}</span>
        </p>
        <p className="body-text text-balance">{keepTogether(MUSIC.body)}</p>
      </Reveal>
    </Pane>
  );
}
