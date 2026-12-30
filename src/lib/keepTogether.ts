/**
 * Những cụm từ tiếng Việt đọc thành một ý: ngắt giữa chừng ("quý / khách",
 * "trọng / đại") trông vụng. Thay khoảng trắng trong cụm bằng khoảng trắng
 * không ngắt dòng (U+00A0). Chạy lúc render nên chữ khách sửa trong trang
 * chỉnh sửa cũng được giữ.
 */
const PHRASES = [
  "quý khách",
  "chúng tôi",
  "cảm xúc",
  "sắc màu",
  "gam màu",
  "trọng đại",
  "hạnh phúc",
  "trang phục",
  "cô dâu",
  "chú rể",
  "ngày cưới",
];

const PATTERN = new RegExp(
  `(^|[^\\p{L}])(${PHRASES.map((p) => p.replace(" ", "\\s+")).join("|")})(?=$|[^\\p{L}])`,
  "giu",
);

export function keepTogether(text: string): string {
  return text.replace(PATTERN, (_, lead: string, phrase: string) =>
    lead + phrase.replace(/\s+/g, "\u00A0"),
  );
}
