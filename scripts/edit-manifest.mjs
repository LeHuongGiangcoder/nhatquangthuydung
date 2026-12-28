#!/usr/bin/env node
/**
 * Ghi public/glow-edit.json cho trang chỉnh sửa (edit.gloweb.site) đọc:
 *   editable  bản khai trong content/editable.ts
 *   content   nội dung GỐC của client.ts (chưa đắp phần khách sửa) — trang chỉnh
 *             sửa tính bản nháp, kiểm tra hợp lệ và hoàn tác từ đây
 *   version   băm của hai thứ trên, đổi là trang chỉnh sửa biết site vừa đổi khung
 *
 * Mọi thứ trong file này vốn đã nằm trong JS của site, nên công khai không lộ gì thêm.
 * `design` nặng nhất và trang chỉnh sửa không dùng, nên chỉ giữ những ô có khai trong
 * editable (ảnh nền) — thiếu thì khách đổi ảnh nền sẽ không xuất bản được.
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

import { readPath } from "../src/lib/edit/resolve.mjs";
import { loadContent, loadEditable } from "./lib/load-content.mjs";

const [all, editable] = await Promise.all([loadContent(), loadEditable()]);
const { design, original: _, ...content } = all; // eslint-disable-line @typescript-eslint/no-unused-vars
for (const { path } of editable.groups.flatMap((group) => group.fields)) {
  const [root, ...keys] = path.split(".");
  if (root !== "design") continue;
  const last = keys.pop();
  let node = (content.design ??= {});
  for (const key of keys) node = node[key] ??= {};
  node[last] = readPath(design, [...keys, last].join("."));
}
const body = { schema: 1, editable, content };
const missing = editable.groups.flatMap((g) => g.fields).filter((f) => readPath(content, f.path) === undefined);
if (missing.length) {
  console.error(`[edit] thiếu trong glow-edit.json: ${missing.map((f) => f.path).join(", ")}`);
  process.exit(1);
}
const version = createHash("sha256").update(JSON.stringify(body)).digest("hex").slice(0, 12);
writeFileSync(new URL("../public/glow-edit.json", import.meta.url), JSON.stringify({ ...body, version }) + "\n");
console.log(`[edit] public/glow-edit.json (${version})`);
