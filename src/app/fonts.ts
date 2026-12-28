import { Playfair_Display } from "next/font/google";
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
