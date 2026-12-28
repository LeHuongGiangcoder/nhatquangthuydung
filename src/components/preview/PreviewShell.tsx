"use client";

import { useEffect, useState } from "react";

import { Hero } from "@/components/sections/Hero";
import { Agenda } from "@/components/sections/Agenda";
import { Artists } from "@/components/sections/Artists";
import { Dresscode } from "@/components/sections/Dresscode";
import { Party } from "@/components/sections/Party";
import { Rsvp } from "@/components/sections/Rsvp";
import { ThankYou } from "@/components/sections/ThankYou";
import { TimeVenue } from "@/components/sections/TimeVenue";
import { applyContent } from "@/content/apply.mjs";
import { editable } from "@/content/editable";
import * as content from "@/lib/content";
import { EDIT_ORIGIN } from "@/lib/edit-origin";
import { checkPatch, resolvePatch } from "@/lib/edit/resolve.mjs";

type Draft = {
  type: "glow:draft";
  patch: Record<string, unknown>;
  /** id của section đang sửa; bỏ trống thì hiện cả thiệp. */
  focus?: string;
};

/** Các section theo id — trùng với `section` trong content/editable.ts. */
const SECTIONS: Record<string, () => React.ReactNode> = {
  hero: () => <Hero preview />,
  "time-venue": () => <TimeVenue />,
  agenda: () => <Agenda />,
  artists: () => <Artists />,
  dresscode: () => <Dresscode />,
  rsvp: () => <Rsvp />,
  "thank-you": () => <ThankYou />,
};

/**
 * Nội dung gốc trong client.ts, đã gỡ phần cặp đôi từng xuất bản: bản nháp luôn
 * tính từ đây, nên hoàn tác là về đúng chữ gốc.
 */
const base = structuredClone({ ...content }) as Record<string, unknown>;
applyContent(base, content.original);
/** Giá trị gốc của những chỗ đã đắp trong phiên này. */
const originals: Record<string, unknown> = { ...content.original };

/**
 * Khung xem trước của edit.gloweb.site, chạy trong iframe của trang chỉnh sửa.
 *
 * Trang chỉnh sửa gửi bản nháp qua postMessage; ở đây đắp nó lên chính các
 * object nội dung rồi render lại. Component đọc thẳng các object đó nên chữ đổi
 * ngay, không mất vị trí cuộn. Đang sửa phần nào thì chỉ hiện phần đó.
 */
export function PreviewShell() {
  const [focus, setFocus] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [, rerender] = useState(0);

  useEffect(() => {
    const onMessage = (event: MessageEvent<Draft>) => {
      if (event.origin !== EDIT_ORIGIN || event.data?.type !== "glow:draft") return;
      const { patch, focus: next } = event.data;

      // Ô đang gõ dở có thể chưa hợp lệ: bỏ qua riêng ô đó, phần còn lại vẫn hiện
      const valid = Object.fromEntries(
        Object.entries(patch).filter(([path, value]) => checkPatch(editable, base, { [path]: value }).length === 0),
      );
      const problems = checkPatch(editable, base, patch);
      const values = resolvePatch(editable, base, valid);
      // Chỗ vừa được hoàn tác cũng phải trả về chữ gốc
      Object.assign(originals, { ...applyContent(content, { ...originals, ...values }), ...originals });

      setFocus(next && next in SECTIONS ? next : null);
      setReady(true);
      rerender((n) => n + 1);
      requestAnimationFrame(() =>
        event.source?.postMessage({ type: "glow:applied", problems }, { targetOrigin: event.origin }),
      );
    };

    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "glow:ready" }, EDIT_ORIGIN);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!ready) return null;
  const Only = focus ? SECTIONS[focus] : null;
  return (
    <main key={focus ?? "all"}>
      {/* Đang sửa một phần thì hiện hết ngay, không bắt chờ hiệu ứng cuộn */}
      {Only ? <style>{`.reveal{opacity:1 !important;transform:none !important;translate:none !important;filter:none !important}`}</style> : null}
      {Only ? (
        <Only />
      ) : (
        <>
          <Hero preview />
          <Party />
          <ThankYou />
        </>
      )}
    </main>
  );
}
