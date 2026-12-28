import { Pinyon_Script, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";

/**
 * Tên, tiêu đề và ngày tháng — Playfair Display: nét đậm nhạt rõ, đủ dấu tiếng
 * Việt. Thay cho TAN Mon Cheri / TAN Pearl vì hai font đó khó đọc.
 */
export const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: "variable",
  variable: "--font-display",
  display: "swap",
});

/**
 * Tên cô dâu chú rể và tiêu đề các phần — Pinyon Script: nét copperplate
 * mảnh, chữ hoa uốn lượn, đủ dấu tiếng Việt. Ngày giờ, địa điểm vẫn dùng
 * Playfair vì chữ số viết tay khó đọc.
 */
export const pinyon = Pinyon_Script({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

/** Body — Alegreya */
export const alegreya = localFont({
  src: [
    {
      path: "../../public/font/Alegreya/static/Alegreya-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/font/Alegreya/static/Alegreya-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../public/font/Alegreya/static/Alegreya-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/font/Alegreya/static/Alegreya-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-body",
  display: "swap",
});
