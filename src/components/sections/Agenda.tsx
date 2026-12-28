import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { AGENDA } from "@/lib/content";

/**
 * Chương trình — chữ nằm thẳng trên khoảng trời trong vòm loggia, không có
 * khung để giữ trọn khung cảnh. Sau chữ chỉ là một lớp mây mỏng (CSS).
 */
export function Agenda() {
  return (
    <Pane id="agenda" art="como-loggia">
      <Reveal className="section-head">
        <p className="eyebrow">Trình tự buổi tiệc</p>
        <h2 className="display-2">Chương trình</h2>
        <Divider />
      </Reveal>

      <ol className="agenda-list">
        {AGENDA.map((item, i) => (
          <Reveal
            key={item.title}
            as="li"
            delay={(i + 1) as 1 | 2 | 3 | 4}
            className="agenda-item"
          >
            <p className="agenda-time">{item.time}</p>
            <div className="agenda-event">
              <h3 className="agenda-title">{item.title}</h3>
              <p className="body-text">{item.desc}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Pane>
  );
}
