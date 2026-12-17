import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceValue, effectiveValue, normalizeStyle, styleCss, withDevice, type BlockStyle } from "../src/index.js";

const css = (s: unknown) => styleCss(normalizeStyle(s) as BlockStyle, "c");
/** Phần CSS của từng khổ (gốc / tablet / mobile). */
function split(c: string) {
  const t = /@media \(max-width:\d+px\)\{\.c\.c\{([^}]*)\}\}/g; const parts = [...c.matchAll(t)].map((m) => m[1]);
  const base = c.replace(/@media[^{]*\{[^}]*\{[^}]*\}\}/g, "");
  return { base, tablet: parts[0] ?? "", mobile: parts[1] ?? "" };
}
const dm = (a: unknown, b: unknown, c: unknown) => ({ base: a, tablet: b, mobile: c });

test("fix20: kiểu chữ theo 3 khổ", () => {
  const r = split(css({ fontWeight: dm("400", "600", "800"), fontStyle: dm("normal", "italic", "normal"), textDecoration: dm("none", "underline", "line-through"), textTransform: dm("none", "uppercase", "lowercase"), fontFamily: dm("body", "heading", "mono") }));
  assert.match(r.base, /font-weight:400/); assert.match(r.tablet, /font-weight:600/); assert.match(r.mobile, /font-weight:800/);
  assert.match(r.tablet, /font-style:italic/); assert.match(r.mobile, /text-decoration:line-through/); assert.match(r.tablet, /text-transform:uppercase/);
  assert.match(r.mobile, /font-family:var\(--ecx-font-family-mono/);
});
test("fix20: màu, nền, chuyển màu, bóng theo khổ", () => {
  const r = split(css({ color: { text: dm("#111111", "#222222", "#333333"), background: dm("#aaaaaa", "#bbbbbb", "#cccccc") }, gradient: dm("brand", "linear-gradient(90deg, #ff0000, #0000ff)", "brand"), shadow: dm("sm", "lg", "none"), link: { color: dm("#010101", "#020202", "#030303") } }));
  assert.match(r.base, /color:#111111/); assert.match(r.tablet, /color:#222222/); assert.match(r.mobile, /color:#333333/);
  assert.match(r.base, /background:#aaaaaa/); assert.match(r.tablet, /background-color:#bbbbbb/); assert.match(r.mobile, /background-color:#cccccc/);
  assert.match(r.tablet, /background-image:linear-gradient/); assert.match(r.base, /box-shadow:var\(--ecx-shadow-sm/); assert.match(r.tablet, /shadow-lg/); assert.match(r.mobile, /box-shadow:none/);
  assert.match(css({ link: { color: dm("#010101", "#020202", "#030303") } }), /@media \(max-width:\d+px\)\{\.c\.c a\{color:#020202\}\}/);
});
test("fix20: viền và bo góc từng góc theo khổ", () => {
  const r = split(css({ border: { width: dm("1px", "2px", "3px"), style: dm("solid", "dashed", "dotted"), color: dm("#111111", "#222222", "#333333") }, radius: dm("4px", { topLeft: "10px" }, "50%") }));
  assert.match(r.base, /border:1px solid #111111/); assert.match(r.base, /border-radius:4px/);
  assert.match(r.tablet, /border-width:2px/); assert.match(r.tablet, /border-style:dashed/); assert.match(r.tablet, /border-color:#222222/); assert.match(r.tablet, /border-top-left-radius:10px/);
  assert.match(r.mobile, /border-width:3px/); assert.match(r.mobile, /border-radius:50%/);
});
test("fix20: hover theo khổ", () => {
  const c = css({ hover: { color: { text: dm("#111111", "#222222", "#333333") }, shadow: dm("sm", undefined, "lg"), lift: dm(true, false, undefined) } });
  assert.match(c, /\.c\.c:hover\{color:#111111[^}]*box-shadow:[^}]*translateY/);
  assert.match(c, /max-width:\d+px\)\{\.c\.c:hover\{color:#222222[^}]*transform:none/);
  assert.match(c, /\.c\.c:hover\{color:#333333[^}]*shadow-lg/);
});
test("fix20: giá trị đơn cũ vẫn đọc được như khổ gốc, CSS không đổi", () => {
  const n = normalizeStyle({ fontWeight: 700, color: { text: "#123456" }, radius: "8px", border: { width: "2px", style: "dashed" }, shadow: "md", hover: { lift: true } })!;
  assert.equal(n.fontWeight, "700"); assert.equal(n.radius, "8px"); assert.equal(deviceValue(n.color!.text, "base"), "#123456"); assert.equal(deviceValue(n.color!.text, "tablet"), undefined);
  assert.equal(effectiveValue(n.shadow, "mobile"), "md"); assert.equal(n.hover!.lift, true);
  assert.match(css(n), /^\.c\.c\{font-weight:700;color:#123456;border:2px dashed currentColor;border-radius:8px;box-shadow:var\(--ecx-shadow-md/);
  assert.deepEqual(normalizeStyle({ fontWeight: { base: "700" } }), { fontWeight: "700" });
});
test("fix20: withDevice chỉ đổi đúng khổ", () => {
  let v = withDevice<string>("700", "tablet", "400");
  assert.deepEqual(v, { base: "700", tablet: "400" });
  v = withDevice(v, "mobile", "900"); v = withDevice(v, "tablet", undefined);
  assert.deepEqual(v, { base: "700", mobile: "900" });
  assert.equal(withDevice(withDevice<string>("a", "tablet", "b"), "tablet", null), "a");
});

import { CORE_CONTROLS, controlsCss } from "../src/index.js";
test("fix20: ô Kiểu dáng lõi (màu / hover / bo góc / bóng) theo khổ, CSS đúng ở 3 bề rộng", () => {
  const spec = CORE_CONTROLS.flatMap((c) => Object.entries(c.attributes));
  for (const n of ["buttonHoverColor", "buttonRadius", "buttonShadow", "imageHoverEffect", "iconColor"]) assert.equal(spec.find(([k]) => k === n)?.[1].responsive, true, n);
  assert.notEqual(spec.find(([k]) => k === "columnsDirection")?.[1].responsive, undefined);
  const r = controlsCss(CORE_CONTROLS, "button", { buttonRadius: { base: "2px", tablet: "10px", mobile: "20px" }, buttonColor: "#112233" });
  assert.ok(r); assert.match(r.css, /--ecx-button-radius: 2px/); assert.match(r.css, /1024px\)\{[^}]*--ecx-button-radius: 10px/); assert.match(r.css, /640px\)\{[^}]*--ecx-button-radius: 20px/);
  assert.match(r.css, /--ecx-btn-color: #112233/);
});
