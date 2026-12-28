/**
 * Toàn bộ nội dung của thiệp — sửa ở đây là đổi cả site.
 *
 * Component import qua `@/lib/content`, tsconfig trỏ đường đó vào ./live.ts:
 * nội dung này cộng phần cặp đôi tự sửa ở edit.gloweb.site. Chỗ nào cặp đôi
 * được sửa thì khai trong ./editable.ts. File chỉ chứa dữ liệu (scripts nạp
 * thẳng nó), import thì chỉ `import type`.
 */

/**
 * Domain thật của thiệp. Dùng cho thẻ xem trước khi chia sẻ (Open Graph) —
 * Facebook / Zalo / iMessage đòi đường dẫn tuyệt đối, đường dẫn tương đối là
 * ảnh không hiện.
 */
export const SITE_URL = "https://nhatquangthuydung.gloweb.site";

export const COUPLE = {
  groom: "Nhật Quang",
  bride: "Thùy Dung",
  dateDisplay: "17.04.2027",
  dateFull: "Thứ Bảy, ngày 17 tháng 04 năm 2027",
  lunar: "Nhằm ngày 11 tháng 03 năm Đinh Mùi",
  city: "TP. Hồ Chí Minh",
};

/** Monogram QD (bản nền trong, cắt sát từ monogram.png) — dùng ở intro, hero và thank you. */
export const MONOGRAM = { src: "/monogram-clear.png", w: 555, h: 566 };

/** Màn chào đôi thiên nga. */
export const INTRO = {
  eyebrow: "Chào mừng đến đám cưới của",
};

/** Dòng chào ở hero. `guest` là tên mặc định khi thiệp mở không kèm link riêng. */
export const HERO = {
  greeting: "Kính gửi",
  guest: "Quý khách",
  invite: "Chúng tôi trân trọng kính mời quý khách đến chung vui trong ngày cưới",
};

/**
 * Buổi tiệc của đám cưới. Chỉ còn tiệc chính — `PARTIES` vẫn là một `Record`
 * để thêm lại một buổi nữa chỉ là thêm một khoá.
 */
export type PartyId = "main";

export type Party = {
  id: PartyId;
  /** Nhãn ngắn của buổi tiệc, dùng ở tiêu đề phụ và tiêu đề trang */
  tab: string;
  event: string;
  weekday: string;
  dateShort: string;
  time: string;
  /**
   * Mốc giờ đầy đủ kèm múi giờ Việt Nam — lịch nhỏ và dòng tháng/năm ở phần
   * Thời gian tính từ đây. Đổi `time` hay ngày cưới thì nhớ sửa cả dòng này.
   */
  startsAt: string;
  hall: string;
  venue: string;
  address: string;
  city: string;
  mapUrl: string;
};

export const PARTIES: Record<PartyId, Party> = {
  main: {
    id: "main",
    tab: "Tiệc chính",
    event: "Lễ thành hôn",
    weekday: "Thứ Bảy",
    dateShort: "17 . 04 . 2027",
    time: "17:30",
    startsAt: "2027-04-17T17:30:00+07:00",
    hall: "Sảnh Grand Skylar · Tầng 5",
    venue: "Thiskyhall Sala",
    address: "10 Mai Chí Thọ, P. An Khánh, TP.HCM",
    city: "TP. Hồ Chí Minh",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Thiskyhall+Sala+10+Mai+Chi+Tho+An+Khanh",
  },
};

/** Chương trình buổi tiệc. */
export const AGENDA = [
  { time: "17:30", title: "Welcome Guest", desc: "Đón khách" },
  { time: "18:30", title: "Toasting Ceremony", desc: "Nghi lễ" },
  { time: "19:00", title: "Dinner", desc: "Khai tiệc" },
  { time: "20:00", title: "Party", desc: "Đêm nhạc" },
];

/** Đêm nhạc. Giờ và tên mốc lấy từ mục cuối của AGENDA. */
export const MUSIC = {
  eyebrow: "Đêm nhạc",
  title: "Giai điệu hạnh phúc",
  body: "Chúng tôi trân trọng mời quý khách cùng hòa mình vào không gian âm nhạc đầy cảm xúc, để mỗi giai điệu góp thêm một sắc màu cho ngày hạnh phúc của chúng tôi.",
};

export const DRESSCODE = {
  note: "Kính mong quý khách lựa chọn trang phục theo gam màu trung tính để cùng chúng tôi hoàn thiện khung hình ngày trọng đại. Dưới đây là các gam màu tham khảo.",
  avoid: "Xin phép hạn chế gam màu trắng tinh và đen tuyền.",
  palette: [
    { name: "Sand Beige", hex: "#D8C3A5" },
    { name: "Champagne", hex: "#C8AD8A" },
    { name: "Warm Taupe", hex: "#B5A18B" },
    { name: "Mushroom", hex: "#A58F7A" },
    { name: "Sage Green", hex: "#A6A88F" },
    { name: "Muted Olive", hex: "#777B68" },
  ],
};

/** Lời kết. */
export const THANKS = {
  title: "Cảm ơn quý khách",
  body: "Sự hiện diện của quý khách là món quà ý nghĩa nhất với chúng tôi. Cảm ơn vì đã đồng hành và chúc phúc cho chặng đường phía trước.",
};
