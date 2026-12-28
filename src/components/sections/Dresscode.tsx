import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { DRESSCODE } from "@/lib/content";

/**
 * Dresscode — bảng màu đặt thẳng trên tấm rèm trắng trong vòm lễ đường. Chỉ có
 * đĩa màu; tên màu giữ trong `aria-label` cho trình đọc màn hình.
 */
export function Dresscode() {
  return (
    <Pane id="dresscode" art="como-arch">
      <Reveal className="section-head">
        <p className="eyebrow">Cùng nhau đồng điệu</p>
        <h2 className="display-2">Trang phục</h2>
        <Divider />
      </Reveal>

      <Reveal delay={1} className="dress-note">
        <p className="body-text text-balance">{DRESSCODE.note}</p>
        <p className="quote text-balance">{DRESSCODE.avoid}</p>
      </Reveal>

      <Reveal delay={2}>
        <ul className="swatch-grid" aria-label="Bảng màu trang phục">
          {DRESSCODE.palette.map((c) => (
            <li key={c.name} className="swatch" aria-label={c.name}>
              <span className="swatch-dot" style={{ backgroundColor: c.hex }} />
            </li>
          ))}
        </ul>
      </Reveal>
    </Pane>
  );
}
