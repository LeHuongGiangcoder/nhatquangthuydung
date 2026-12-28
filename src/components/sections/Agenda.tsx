import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { PaperSlip } from "@/components/PaperSlip";
import { AGENDA } from "@/lib/content";

/** Chương trình — tấm giấy treo giữa vòm loggia: cột giờ bên trái, việc bên phải. */
export function Agenda() {
  return (
    <Pane id="agenda" art="como-loggia">
      <PaperSlip>
        <div className="section-head">
          <p className="eyebrow">Trình tự buổi tiệc</p>
          <h2 className="display-2">Chương trình</h2>
          <Divider />
        </div>

        <ol className="agenda-list">
          {AGENDA.map((item) => (
            <li key={item.title} className="agenda-item">
              <p className="agenda-time">{item.time}</p>
              <div>
                <h3 className="agenda-title">{item.title}</h3>
                <p className="body-text">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </PaperSlip>
    </Pane>
  );
}
