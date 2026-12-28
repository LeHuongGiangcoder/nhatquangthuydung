import type { Editable } from "@/lib/edit/types";

/**
 * NHỮNG CHỖ CẶP ĐÔI ĐƯỢC TỰ SỬA ở edit.gloweb.site — kiểu ở lib/edit/types.ts.
 *
 * Không khai ở đây là cặp đôi không chạm tới được. Cố ý khoá: tranh, màu, bảng
 * màu trang phục, nhạc, và form RSVP (cột trong Sheet đi theo các trường của form).
 *
 * `max` đo theo bố cục của thiệp này: chữ nằm trong khoảng trời của từng bức
 * tranh, dài hơn là chạm hoa lá hoặc lâu đài. Đổi `max` thì mở thử bản dài nhất
 * ở cỡ 320px.
 */
export const editable: Editable = {
  groups: [
    {
      label: "Cô dâu chú rể",
      section: "hero",
      fields: [
        { kind: "text", path: "COUPLE.groom", label: "Tên chú rể", max: 16 },
        { kind: "text", path: "COUPLE.bride", label: "Tên cô dâu", max: 16 },
        { kind: "text", path: "INTRO.eyebrow", label: "Dòng chào ở màn mở thiệp", max: 32 },
        { kind: "text", path: "HERO.invite", label: "Lời mời", max: 80 },
      ],
    },
    {
      label: "Ngày giờ & địa điểm",
      section: "time-venue",
      fields: [
        { kind: "datetime", path: "PARTIES.main.startsAt", label: "Giờ đón khách" },
        { kind: "text", path: "COUPLE.lunar", label: "Ngày âm lịch", max: 44 },
        { kind: "text", path: "PARTIES.main.venue", label: "Tên nhà hàng", max: 24 },
        { kind: "text", path: "PARTIES.main.hall", label: "Sảnh, tầng", max: 40 },
        { kind: "text", path: "PARTIES.main.address", label: "Địa chỉ", max: 60 },
        { kind: "link", path: "PARTIES.main.mapUrl", label: "Link Google Maps" },
      ],
    },
    {
      label: "Chương trình",
      section: "agenda",
      fields: [
        {
          kind: "list",
          path: "AGENDA",
          label: "Các mốc",
          min: 3,
          max: 4,
          item: [
            { kind: "text", path: "time", label: "Giờ", max: 5 },
            { kind: "text", path: "title", label: "Tên mốc", max: 20 },
            { kind: "text", path: "desc", label: "Dòng phụ", max: 20 },
          ],
        },
      ],
    },
    {
      label: "Đêm nhạc",
      section: "artists",
      fields: [
        { kind: "text", path: "MUSIC.eyebrow", label: "Dòng nhỏ phía trên", max: 24 },
        { kind: "text", path: "MUSIC.title", label: "Tiêu đề", max: 22 },
        { kind: "text", path: "MUSIC.body", label: "Lời mời", max: 220 },
      ],
    },
    {
      label: "Trang phục",
      section: "dresscode",
      fields: [
        { kind: "text", path: "DRESSCODE.note", label: "Lời nhắn", max: 200 },
        { kind: "text", path: "DRESSCODE.avoid", label: "Màu nên tránh", max: 70, optional: true },
      ],
    },
    {
      label: "Lời cảm ơn",
      section: "thank-you",
      fields: [
        { kind: "text", path: "THANKS.title", label: "Tiêu đề", max: 20 },
        { kind: "text", path: "THANKS.body", label: "Lời cảm ơn", max: 160 },
      ],
    },
  ],
  derived: {
    "COUPLE.dateDisplay": "{PARTIES.main.startsAt|DD.MM.YYYY}",
    "COUPLE.dateFull":
      "{PARTIES.main.startsAt|weekday}, ngày {PARTIES.main.startsAt|DD} tháng {PARTIES.main.startsAt|MM} năm {PARTIES.main.startsAt|YYYY}",
    "PARTIES.main.dateShort": "{PARTIES.main.startsAt|DD . MM . YYYY}",
    "PARTIES.main.weekday": "{PARTIES.main.startsAt|weekday}",
    "PARTIES.main.time": "{PARTIES.main.startsAt|HH:mm}",
  },
};
