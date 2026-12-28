import { EDIT_ORIGIN } from "@/lib/edit-origin";

export const dynamic = "force-dynamic";

/** thiep.gloweb.site/edit → trang chỉnh sửa chung, nó tự tìm ra thiệp theo địa chỉ. */
export function GET(req: Request) {
  const site = new URL(req.url).origin;
  return Response.redirect(`${EDIT_ORIGIN}/go?site=${encodeURIComponent(site)}`, 307);
}
