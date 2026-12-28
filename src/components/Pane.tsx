import Image from "next/image";
import type { ReactNode } from "react";
import { ART, type ArtId } from "@/lib/layers";

/** Lớp trang trí đặt trên tranh; toạ độ nằm trong globals.css theo `cls`. */
export function Ornament({ id, cls }: { id: ArtId; cls: string }) {
  return (
    <Image
      src={ART[id].src}
      alt=""
      aria-hidden
      width={ART[id].w}
      height={ART[id].h}
      sizes="(max-width: 480px) 100vw, 480px"
      className={`pane-ornament ${cls}`}
    />
  );
}

/** Lát tranh nền của một section. */
export function Backdrop({ id, eager }: { id: ArtId; eager?: boolean }) {
  return (
    <Image
      src={ART[id].src}
      alt=""
      aria-hidden
      width={ART[id].w}
      height={ART[id].h}
      loading={eager ? "eager" : "lazy"}
      sizes="(max-width: 480px) 100vw, 480px"
      className="pane-bg"
    />
  );
}

/**
 * Một section = một khung 9:16 của tranh Como (xem mục 3b trong globals.css).
 * Chiều cao theo bề ngang chứ không theo màn hình: ép 100vh là tranh bị cắt và
 * hai lát kế nhau không còn khớp.
 */
export function Pane({
  id,
  art,
  className = "",
  ornaments,
  children,
}: {
  id: string;
  art: ArtId;
  className?: string;
  ornaments?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`pane pane--${id} ${className}`}>
      <Backdrop id={art} />
      {ornaments}
      <div className="pane-body">{children}</div>
    </section>
  );
}
