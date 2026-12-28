import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";

/**
 * Tấm giấy đỡ chữ khi nền tranh quá nhiều chi tiết: bốn góc cong lõm, nét chỉ
 * vàng chạy quanh. Hình giấy là border-image chín mảnh nên góc không bao giờ
 * bị méo dù nội dung dài ngắn thế nào.
 */
export function PaperSlip({ className = "", children }: { className?: string; children: ReactNode }) {
  return <Reveal className={`paper-slip ${className}`}>{children}</Reveal>;
}
