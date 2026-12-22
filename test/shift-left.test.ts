import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeStyle, styleCss } from "../src/style.js";
import { controlsCss } from "../src/controls.js";
import { CORE_CONTROLS } from "../src/core-controls.js";

test("viền đôi được giữ và sinh CSS", () => {
  assert.equal(normalizeStyle({ border: { style: "double", width: "4px" } })?.border?.style, "double");
  assert.match(styleCss(normalizeStyle({ border: { style: "double", width: "4px" } })!), /border:4px double/);
});

test("bảng bo góc: tách ô, mỗi đường một viền, bốn ô góc bo theo bảng; không đặt thì không đổi gì", () => {
  const css = controlsCss(CORE_CONTROLS, "table", { tableBorderWidth: "2px", tableRadius: "12px" })!.css;
  assert.match(css, /border-collapse: separate/);
  for (const corner of ["start-start", "start-end", "end-start", "end-end"]) assert.match(css, new RegExp(`border-${corner}-radius: 12px`));
  // phần gỡ đường viền trùng đứng SAU độ dày viền để thắng
  assert.ok(css.indexOf("border-width: 2px") < css.indexOf("border-inline-start-width: calc(12px * 0)"), css);
  assert.doesNotMatch(controlsCss(CORE_CONTROLS, "table", { tableBorderWidth: "2px" })!.css, /border-collapse/);
});
