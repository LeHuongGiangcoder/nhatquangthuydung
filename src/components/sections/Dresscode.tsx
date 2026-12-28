import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { DRESSCODE } from "@/lib/content";

/**
 * Dresscode — sáu gam màu trung tính đặt thẳng trên tấm rèm trắng trong vòm lễ
 * đường, tên màu nằm ngay dưới mỗi đĩa.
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
        {DRESSCODE.avoid ? <p className="quote text-balance">{DRESSCODE.avoid}</p> : null}
      </Reveal>

      <Reveal delay={2}>
        <ul className="swatch-grid" aria-label="Bảng màu trang phục">
          {DRESSCODE.palette.map((c) => (
            <li key={c.name} className="swatch">
              <span className="swatch-dot" style={{ backgroundColor: c.hex }} />
              <span className="swatch-name">{c.name}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Pane>
  );
}
