import type { Metadata } from "next";

import { PreviewShell } from "@/components/preview/PreviewShell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Khung xem trước, chỉ chạy bên trong trang chỉnh sửa edit.gloweb.site. */
export default function PreviewPage() {
  return <PreviewShell />;
}
