import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const css = readFileSync("style.css", "utf8");

test("lời chứng thực (figure) không bị coi là slide ảnh: nút chuyển nằm dưới, không đè chữ", () => {
  assert.ok(!css.includes(":is(.ecx-cover, figure, img"));
  assert.ok(css.includes("figure:not(.ecx-testimonial)"));
});

test("đồng hồ đếm ngược ở điện thoại hẹp nằm một hàng", () => {
  assert.match(css, /@media \(max-width: 480px\) \{[^}]*countdown-parts[^}]*flex-wrap: nowrap/);
});
