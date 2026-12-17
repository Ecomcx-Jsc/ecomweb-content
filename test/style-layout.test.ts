import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeGradient, normalizePresets, normalizeStyle, presetCss, ruleCss, styleCss } from "../src/index.js";

// 1.15: bố cục (flex / grid), nền chuyển màu, bóng, tỉ lệ, ghim, hover, Global Styles theo khối / phần tử.

test("bố cục flex: hướng / căn theo khổ, xuống dòng; giá trị lạ bị bỏ", () => {
  const s = normalizeStyle({ layout: { type: "flex", direction: { base: "row", mobile: "column" }, justify: "between", align: "center", wrap: false, columns: 3, x: 1 } });
  assert.deepEqual(s, { layout: { type: "flex", direction: { base: "row", mobile: "column" }, justify: { base: "between" }, align: { base: "center" }, wrap: false } });
  const css = styleCss(s!, "x");
  assert.match(css, /\.x\.x\{display:flex;flex-wrap:nowrap;gap:var\(--ecx-block-gap, 1rem\);flex-direction:row;justify-content:space-between;align-items:center\}/);
  assert.match(css, /@media \(max-width:640px\)\{\.x\.x\{flex-direction:column\}\}/);
  assert.match(css, /\.x\.x > \*\{margin-block:0\}/);
  assert.equal(normalizeStyle({ layout: { type: "table" } }), undefined);
  assert.equal(normalizeStyle({ layout: "flex" }), undefined);
});

test("bố cục lưới: số cột 1–12 theo khổ, tự chia cột theo độ rộng tối thiểu", () => {
  assert.deepEqual(normalizeStyle({ layout: { type: "grid", columns: { base: 3, tablet: "2", mobile: 13 } } }), { layout: { type: "grid", columns: { base: 3, tablet: 2 } } });
  const css = styleCss(normalizeStyle({ layout: { type: "grid", columns: { base: 4, mobile: 1 } }, gap: "lg" })!, "g");
  assert.match(css, /display:grid/);
  assert.match(css, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /@media \(max-width:640px\)\{\.g\.g\{grid-template-columns:repeat\(1,minmax\(0,1fr\)\)\}\}/);
  assert.doesNotMatch(css, /--ecx-block-gap/);
  const auto = styleCss(normalizeStyle({ layout: { type: "grid", minColumnWidth: "15rem" } })!, "a");
  assert.match(auto, /repeat\(auto-fill,minmax\(min\(15rem,100%\),1fr\)\)/);
});

test("nền chuyển màu: linear / radial với 2–6 điểm màu đã kiểm; chèn CSS bị chặn", () => {
  assert.equal(normalizeGradient("linear-gradient(135deg,#1a597b 0%,  rgb(242, 98, 81) 100%)"), "linear-gradient(135deg, #1a597b 0%, rgb(242, 98, 81) 100%)");
  assert.equal(normalizeGradient("radial-gradient(circle, #fff, #000)"), "radial-gradient(circle, #fff, #000)");
  assert.equal(normalizeGradient("brand"), "brand");
  for (const bad of [
    "linear-gradient(90deg, #fff)", "linear-gradient(90deg, red, blue)", "url(javascript:alert(1))", "linear-gradient(90deg, #fff, #000); color: red",
    "linear-gradient(90deg, #fff, #000)) ; background:url(x)", "expression(alert(1))", "linear-gradient(90deg, #fff, url(x))", `linear-gradient(${"#fff, ".repeat(7)}#000)`,
  ]) assert.equal(normalizeGradient(bad), undefined, bad);
  assert.match(styleCss(normalizeStyle({ gradient: "brand" })!, "b"), /background:var\(--ecx-gradient-brand\)/);
});

test("bóng (preset / none), tỉ lệ khung, ghim khi cuộn", () => {
  const s = normalizeStyle({ shadow: "md", aspectRatio: "16/9", position: { type: "sticky", top: "md" } });
  assert.deepEqual(s, { shadow: "md", aspectRatio: "16/9", position: { type: "sticky", top: "md" } });
  const css = styleCss(s!, "s");
  assert.match(css, /box-shadow:var\(--ecx-shadow-md, 0 4px 12px rgb\(0 0 0 \/ \.1\)\)/);
  assert.match(css, /aspect-ratio:16\/9/);
  assert.match(css, /position:sticky;top:var\(--ecx-spacing-md\);z-index:10/);
  assert.equal(normalizeStyle({ shadow: "0 0 5px red", aspectRatio: "7/3", position: { type: "fixed" } }), undefined);
  assert.match(styleCss(normalizeStyle({ shadow: "none" })!, "n"), /box-shadow:none/);
});

test("hover: màu, viền, bóng, nhấc lên → :hover + chuyển động", () => {
  const s = normalizeStyle({ hover: { color: { text: "#fff", background: "primary" }, border: { color: "accent" }, shadow: "lg", lift: true, bad: 1 } });
  assert.deepEqual(s, { hover: { color: { text: "#fff", background: "primary" }, border: { color: "accent" }, shadow: "lg", lift: true } });
  const css = styleCss(s!, "h");
  assert.match(css, /\.h\.h\{transition:/);
  assert.match(css, /\.h\.h:hover\{color:#fff!important;background:var\(--ecx-color-primary, primary\)!important;border-color:var\(--ecx-color-accent, accent\)!important;box-shadow:var\(--ecx-shadow-lg[^}]*\);transform:translateY\(-2px\)\}/);
  assert.equal(normalizeStyle({ hover: { color: { text: "red;}" } } }), undefined);
});

test("Global Styles: preset gradient / bóng; kiểu theo khối và phần tử, độ ưu tiên thấp (:where)", () => {
  const p = normalizePresets({
    gradients: { brand: "linear-gradient(90deg, #1a597b, #f26251)", bad: "url(x)" },
    shadows: { soft: "0 2px 8px rgb(0 0 0 / .1), 0 1px 2px #0003", bad: "0 0 red; x" },
    blocks: { paragraph: { fontSize: "lg" }, button: { radius: "999px", hover: { lift: true } }, unknownBlock: { radius: "1px" } },
    elements: { link: { color: { text: "primary" }, hover: { color: { text: "accent" } } }, h2: { fontWeight: 800 }, footer: { radius: "1px" } },
  });
  assert.deepEqual(p.gradients, { brand: "linear-gradient(90deg, #1a597b, #f26251)" });
  assert.deepEqual(p.shadows, { soft: "0 2px 8px rgb(0 0 0 / .1), 0 1px 2px #0003" });
  assert.deepEqual(Object.keys(p.blocks!), ["paragraph", "button"]);
  assert.deepEqual(Object.keys(p.elements!), ["link", "h2"]);
  const css = presetCss(p);
  assert.match(css, /--ecx-gradient-brand:linear-gradient\(90deg, #1a597b, #f26251\)/);
  assert.match(css, /--ecx-shadow-soft:0 2px 8px/);
  assert.match(css, /:where\(\.ecx-content\) p:where\(:not\(\.ecx-doc-title\)\)\{font-size:var\(--ecx-font-size-lg\)\}/);
  assert.match(css, /:where\(\.ecx-content\) a:where\(:not\(\.ecx-doc-title\)\):hover\{color:var\(--ecx-color-accent, accent\)\}/);
  assert.match(css, /:where\(\.ecx-content\) \.ecx-button:where\(:not\(\.ecx-doc-title\)\):hover\{transform:translateY\(-2px\)\}/);
  assert.match(css, /:where\(\.ecx-content\) h2:where\(:not\(\.ecx-doc-title\)\)\{font-weight:800\}/);
  assert.match(ruleCss("a, b", { hover: { lift: true } }), /a:hover,b:hover\{/);
});

test("ảnh nền (1.22): ảnh theo khổ, chuyển màu phủ trên ảnh, mặc định cover / giữa / không lặp, lớp phủ ::before", () => {
  const style = normalizeStyle({
    gradient: "linear-gradient(180deg, #00000000, #000000cc)",
    background: { image: { base: "/uploads/a.jpg", mobile: "/uploads/a-m.jpg" }, position: { mobile: "50% 0%" }, fixed: true, overlay: "#000", overlayOpacity: 40 },
  })!;
  const css = styleCss(style, "x");
  assert.match(css, /\.x\.x\{[^}]*background-image:linear-gradient\(180deg, #00000000, #000000cc\),url\("\/uploads\/a\.jpg"\)/);
  assert.match(css, /background-size:cover;background-position:50% 50%;background-repeat:no-repeat;background-attachment:fixed/);
  assert.match(css, /isolation:isolate;position:relative/);
  assert.match(css, /@media \(max-width:1024px\)\{\.x\.x\{background-attachment:scroll\}\}/);
  assert.match(css, /@media \(max-width:640px\)\{\.x\.x\{background-image:[^}]*url\("\/uploads\/a-m\.jpg"\);background-position:50% 0%\}\}/);
  assert.match(css, /\.x\.x::before\{content:"";position:absolute;inset:0;background:#000;opacity:0\.4;pointer-events:none;z-index:-1;border-radius:inherit\}/);
  // Ghim khi cuộn đã là phần tử định vị → không đổi sang relative
  assert.doesNotMatch(styleCss(normalizeStyle({ position: { type: "sticky" }, background: { overlay: "#000" } })!, "y"), /position:relative/);
});

test("cấu trúc (1.27): z-index, hệ số giãn, thứ tự theo khổ; ghim khi cuộn dùng z-index đã đặt", () => {
  const s = normalizeStyle({ zIndex: 5, grow: 1, order: { base: 2, mobile: -1 } })!;
  assert.equal(styleCss(s, "x"), ".x.x{order:2;position:relative;z-index:5;flex-grow:1}@media (max-width:640px){.x.x{order:-1}}");
  assert.match(styleCss(normalizeStyle({ zIndex: 50, position: { type: "sticky" } })!, "x"), /position:sticky;top:0;z-index:50/);
  assert.equal(normalizeStyle({ zIndex: 100000, grow: -1, order: 99 }), undefined);
});

test("lớp phủ nền 1.28: chuyển màu + hoà trộn; ảnh + màu website 50%; blend lạ và ảnh nguy hiểm bị bỏ", () => {
  const rule = (st: unknown) => styleCss(normalizeStyle(st)!, "x").split("}").filter((r) => r.includes("::before")).join("}");
  const a = rule({ background: { overlayGradient: "linear-gradient(180deg, #0f1e29 0%, #1a597b 100%)", overlayBlend: "multiply", overlayOpacity: 60 } });
  assert.match(a, /background-image:linear-gradient\(180deg, #0f1e29 0%, #1a597b 100%\);mix-blend-mode:multiply;opacity:0\.6;/);
  const b = rule({ background: { overlay: "primary/50", overlayImage: "/uploads/p.png" } });
  assert.ok(b.includes("background-color:color-mix(in srgb, var(--ecx-color-primary, primary) 50%, transparent)") && b.includes('background-image:url("/uploads/p.png")') && b.includes("background-size:cover"), b);
  const bad = normalizeStyle({ background: { overlayImage: "javascript:alert(1)", overlayBlend: "burn", overlayOpacity: 40 } });
  assert.equal(bad, undefined);
  const noBlend = normalizeStyle({ background: { overlay: "#000", overlayBlend: "burn" } });
  assert.equal(noBlend?.background?.overlayBlend, undefined);
});

test("màu nền theo khổ 1.29: tablet / điện thoại có màu riêng trong media query; màu lạ bị bỏ", () => {
  const st = normalizeStyle({ color: { background: "primary" }, background: { color: { tablet: "#0f1e29", mobile: "primary/40", base: "url(x)" } } })!;
  assert.deepEqual(st.background?.color, { tablet: "#0f1e29", mobile: "primary/40" });
  const css = styleCss(st, "x");
  assert.match(css, /@media[^{]*\{[^}]*background-color:#0f1e29/);
  assert.match(css, /background-color:color-mix\(in srgb, var\(--ecx-color-primary, primary\) 40%, transparent\)/);
  assert.equal(normalizeStyle({ background: { color: { tablet: "javascript:1" } } }), undefined);
});

test("đường chia 1.29: một ::after, mặt nạ theo hình, đường trên lật dọc; hình lạ / thiếu màu / cao quá bị bỏ", () => {
  const st = normalizeStyle({ divider: { top: { shape: "wave", color: "primary", height: 120, flip: true }, bottom: { shape: "tilt", color: "white", height: 80 } } })!;
  assert.deepEqual(st.divider, { top: { shape: "wave", color: "primary", height: 120, flip: true }, bottom: { shape: "tilt", color: "white" } });
  const css = styleCss(st, "x");
  const after = css.split("}").find((r) => r.includes("::after"))!;
  assert.match(after, /background-position:top,bottom/);
  assert.match(after, /background-size:100% 120px,100% 80px/);
  assert.ok(after.includes("matrix(-1 0 0 -1 1200 100)") && after.includes("matrix(1 0 0 1 0 0)"), after);
  assert.match(css, /isolation:isolate/);
  assert.match(after, /z-index:-1/);
  assert.equal(normalizeStyle({ divider: { top: { shape: "star", color: "primary" }, bottom: { shape: "curve" } } }), undefined);
  assert.equal(normalizeStyle({ divider: { bottom: { shape: "curve", color: "primary", height: 500 } } })?.divider?.bottom?.height, undefined);
});

test("bóng chữ tự chỉnh + chữ dọc 1.29: ra CSS text-shadow / writing-mode; số ngoài khoảng, thiếu màu, chế độ lạ bị bỏ", () => {
  const st = normalizeStyle({ textShadow: { x: 2, y: 4, blur: 8, color: "black/40" }, writingMode: "vertical" })!;
  const css = styleCss(st, "x");
  assert.match(css, /text-shadow:2px 4px 8px color-mix\(in srgb, var\(--ecx-color-black, black\) 40%, transparent\)/);
  assert.match(css, /writing-mode:vertical-rl;text-orientation:mixed/);
  assert.equal(normalizeStyle({ textShadow: { x: 99, y: 4, blur: 8, color: "black" }, writingMode: "sideways" }), undefined);
  assert.equal(normalizeStyle({ textShadow: { x: 1, y: 1, blur: 1 } }), undefined);
});

test("bóng chữ theo khổ: tablet / mobile có @media riêng, không ghi đè khổ gốc; dạng cũ = khổ gốc", () => {
  const st = normalizeStyle({ textShadow: { base: { x: 1, y: 1, blur: 2, color: "black" }, tablet: { x: 4, y: 4, blur: 8, color: "black" } } })!;
  assert.deepEqual(Object.keys(st.textShadow!), ["base", "tablet"]);
  const css = styleCss(st, "x");
  assert.match(css, /^\.x\.x\{text-shadow:1px 1px 2px [^}]*\}/);
  assert.match(css, /@media \(max-width:1024px\)\{\.x\.x\{text-shadow:4px 4px 8px /);
  assert.doesNotMatch(css, /@media \(max-width:640px\)/);
  const legacy = normalizeStyle({ textShadow: { x: 2, y: 4, blur: 8, color: "black" } })!;
  assert.deepEqual(Object.keys(legacy.textShadow!), ["base"]);
  assert.equal(normalizeStyle({ textShadow: { tablet: { x: 99, y: 4, blur: 8, color: "black" } } }), undefined);
});
