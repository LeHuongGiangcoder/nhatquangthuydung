import Image from "next/image";
import { Cross } from "@/components/Cross";
import { Divider } from "@/components/Divider";
import { Pane } from "@/components/Pane";
import { Reveal } from "@/components/Reveal";
import { AGENDA } from "@/lib/content";
import { ART } from "@/lib/layers";

/**
 * Đường lượn mềm chạy suốt dọc chương trình, đi qua tâm từng mốc giờ. Mỗi
 * đoạn giữa hai mốc là một cung Bézier phình sang một bên, bên kế tiếp phình
 * ngược lại; tay nắm hai phía mỗi mốc thẳng hàng nên đường liền mượt không gãy.
 * Toạ độ theo lưới 100 × (100·số mốc): mỗi mốc chiếm đúng một hàng cao 100.
 */
function trackPath(rows: number) {
  const bulge = (i: number) => (i % 2 === 0 ? 60 : 40);
  let d = `M50 0 C 50 12, ${100 - bulge(0)} 17, 50 50`;
  for (let i = 0; i < rows - 1; i++) {
    const y = 50 + i * 100;
    d += ` C ${bulge(i)} ${y + 33}, ${bulge(i)} ${y + 67}, 50 ${y + 100}`;
  }
  const last = 50 + (rows - 1) * 100;
  d += ` C ${100 - bulge(rows - 2)} ${last + 33}, 50 ${last + 38}, 50 ${last + 50}`;
  return d;
}

/** Chương trình — đứng trong vòm loggia, chữ trên khoảng trời nhìn ra hồ. */
export function Agenda() {
  return (
    <Pane id="agenda" art="como-loggia" className="pane--ink">
      <Reveal className="section-head">
        <p className="eyebrow">Trình tự buổi tiệc</p>
        <h2 className="display-2">Chương trình</h2>
        <Divider />
      </Reveal>

      {/* Mốc giờ so le trái / phải, minh hoạ nằm phía đối diện; đường lượn
          đi qua dấu ✛ ở cột giữa của từng hàng. */}
      <div className="agenda-track">
        <svg
          className="agenda-path"
          viewBox={`0 0 100 ${AGENDA.length * 100}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d={trackPath(AGENDA.length)} />
        </svg>

        <ol className="agenda-rows">
          {AGENDA.map((item, i) => (
            <Reveal
              key={item.title}
              as="li"
              delay={Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}
              className={`agenda-row ${i % 2 ? "agenda-row--right" : "agenda-row--left"}`}
            >
              <div className="agenda-event">
                <p className="date-text--xs">{item.time}</p>
                <h3 className="agenda-title">{item.title}</h3>
                <p className="body-text body-text--sm">{item.desc}</p>
              </div>

              <span className="agenda-node" aria-hidden>
                <Cross size="0.95rem" />
              </span>

              <Image
                src={ART[item.art].src}
                alt=""
                aria-hidden
                width={ART[item.art].w}
                height={ART[item.art].h}
                sizes="7rem"
                className="agenda-art"
              />
            </Reveal>
          ))}
        </ol>
      </div>
    </Pane>
  );
}
