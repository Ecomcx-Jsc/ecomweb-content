import assert from "node:assert/strict";
import { test } from "node:test";
import { collectStyles, normalizeContent, normalizeStyle, styleClass, styleCss, tableRowCss } from "../src/index.js";

test("style: dạng gọn thành theo khổ, thứ tự khoá cố định, giá trị lạ bị bỏ", () => {
  assert.deepEqual(normalizeStyle({
    hide: ["mobile", "desktop", "tv"], color: { background: "#fff7ed", text: "primary" },
    padding: "lg", margin: { base: { top: "xl", bottom: "0", left: "1e9px" }, mobile: { top: "md" } },
    fontSize: { base: "2xl", mobile: "18px", tablet: "calc(1px)" }, lineHeight: "1.456", fontWeight: 700,
    textAlign: { mobile: "center", base: "middle" }, radius: "8px", border: { style: "groove", width: "2px" }, width: "100%",
  }), {
    padding: { base: "lg" }, margin: { base: { top: "xl", bottom: "0" }, mobile: { top: "md" } }, width: { base: "100%" },
    fontSize: { base: "2xl", mobile: "18px" }, lineHeight: { base: 1.46 }, fontWeight: "700", textAlign: { mobile: "center" },
    color: { text: "primary", background: "#fff7ed" }, border: { width: "2px" }, radius: "8px", hide: ["desktop", "mobile"],
  });
});

test("style: chặn chèn CSS", () => {
  for (const bad of ["red;}body{display:none", "url(https://x)", "expression(alert(1))", "10", "1px 2px", "var(--x)", "#ff;", "rgb(1,2,3);x"]) {
    assert.equal(normalizeStyle({ padding: bad, color: { text: bad }, fontSize: bad, radius: bad }), undefined, bad);
  }
});

test("style: CSS theo khổ màn hình, preset thành biến, ẩn theo khổ", () => {
  const style = normalizeStyle({ padding: { base: "lg", mobile: { top: "sm", bottom: "sm" } }, fontSize: { base: "2xl", tablet: "20px" }, color: { text: "primary", background: "#000" }, hide: ["tablet"] })!;
  const cls = styleClass(style);
  assert.match(cls, /^ecx-s-[0-9a-z]+$/);
  assert.equal(styleCss(style, "x"),
    ".x.x{padding:var(--ecx-spacing-lg);font-size:var(--ecx-font-size-2xl);color:var(--ecx-color-primary, primary);background:#000;--ecx-band-line:var(--ecx-color-primary, primary);--ecx-band-btn:initial;--ecx-band-btn-fg:initial}" +
    "@media (max-width:1024px){.x.x{font-size:20px}}" +
    "@media (max-width:640px){.x.x{padding-top:var(--ecx-spacing-sm);padding-bottom:var(--ecx-spacing-sm)}}" +
    "@media (min-width:641px) and (max-width:1024px){.x.x{display:none!important}}");
});

test("style: cùng kiểu dáng → cùng class, gom CSS một lần", () => {
  const a = normalizeStyle({ padding: "md" })!, b = normalizeStyle({ padding: { base: "md" } })!;
  assert.equal(styleClass(a), styleClass(b));
  assert.equal(collectStyles([a, b]).match(/\{padding/g)?.length, 1);
});

test("style: nằm trong attrs của mọi khối (lõi + plugin), không hợp lệ thì bỏ hẳn", () => {
  const { doc } = normalizeContent({ type: "doc", content: [
    { type: "paragraph", attrs: { style: { padding: "lg" } } },
    { type: "demo/hero", attrs: { title: "x", style: { margin: "auto" } } },
    { type: "heading", attrs: { level: 2, style: { padding: "url(x)" } } },
  ] });
  const c = doc.blocks[0].data.content;
  assert.deepEqual(c[0].attrs, { style: { padding: { base: "lg" } } });
  assert.deepEqual(c[1].attrs, { title: "x", style: { margin: { base: "auto" } } });
  assert.deepEqual(c[2].attrs, { level: 2 });
});

test("style 1.8: kiểu chữ đầy đủ (phông preset, nghiêng, giãn chữ, trang trí, viết hoa, cao tối thiểu)", () => {
  const s = normalizeStyle({ fontFamily: "heading", fontStyle: "italic", letterSpacing: { base: "0.05em", mobile: "1px" }, textDecoration: "underline",
    textTransform: "uppercase", minHeight: "60vh", fontFamily2: "x" })!;
  assert.deepEqual(s, { minHeight: { base: "60vh" }, fontFamily: "heading", letterSpacing: { base: "0.05em", mobile: "1px" }, fontStyle: "italic", textDecoration: "underline", textTransform: "uppercase" });
  assert.equal(styleCss(s, "x"), ".x.x{min-height:60vh;letter-spacing:0.05em;font-family:var(--ecx-font-family-heading, inherit);font-style:italic;text-decoration:underline;text-transform:uppercase}@media (max-width:640px){.x.x{letter-spacing:1px}}");
  assert.equal(normalizeStyle({ fontFamily: "Arial;}", textTransform: "shout", fontStyle: "oblique" }), undefined);
});

test("style: viền từng cạnh, bo từng góc (1.26)", () => {
  const style = normalizeStyle({
    border: { width: { top: "2px", left: "1e9px", bottom: "1px 2px" }, style: "dashed" },
    radius: { topLeft: "8px", bottomRight: "lg", topRight: "x;}" },
  })!;
  assert.deepEqual(style, { border: { width: { top: "2px" }, style: "dashed" }, radius: { topLeft: "8px", bottomRight: "lg" } });
  assert.equal(styleCss(style, "x"),
    ".x.x{border:1px dashed currentColor;border-width:2px 0 0 0;border-radius:8px 0 var(--ecx-spacing-lg) 0}");
  assert.equal(normalizeStyle({ border: { width: { top: "red;}" } }, radius: {} }), undefined);
});

test("style: chữ chuyển màu, màu liên kết + khi rê (1.26)", () => {
  const style = normalizeStyle({ textGradient: "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)", link: { color: "primary", hover: "#ff0000", x: "1" } })!;
  assert.deepEqual(style, { textGradient: "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)", link: { color: "primary", hover: "#ff0000" } });
  assert.equal(styleCss(style, "x"),
    ".x.x{background:linear-gradient(90deg, #ff0000 0%, #0000ff 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}" +
    ".x.x a{color:var(--ecx-color-primary, primary)}.x.x a:hover{color:#ff0000}");
  assert.equal(normalizeStyle({ textGradient: "url(x)", link: { color: "red;}" } }), undefined);
});

test("style: place + zIndex không ép position:relative đè lên absolute", () => {
  const abs = styleCss(normalizeStyle({ place: { type: "absolute", top: { base: "0px" }, left: { base: "0px" } }, zIndex: 3 })!, "c");
  assert.match(abs, /position:absolute/);
  assert.doesNotMatch(abs.split("}")[0], /position:relative/); // luật của chính khối (luật `:has` cho khối cha vẫn là relative)
  assert.match(abs, /z-index:3/);
  // không có place: zIndex vẫn cần position:relative để có hiệu lực
  assert.match(styleCss(normalizeStyle({ zIndex: 3 })!, "c"), /position:relative/);
});

test("style: hàng bảng — padding chuyển xuống các ô (trên/dưới mọi ô, trái ô đầu, phải ô cuối)", () => {
  const s = normalizeStyle({ padding: { base: { top: "23px", right: "10px", bottom: "23px", left: "8px" }, mobile: "4px" } })!;
  assert.ok(!styleCss(s, "r").includes("td"), "khối thường không sinh CSS cho ô");
  const css = tableRowCss(s, "r");
  assert.ok(css.includes(".r>:is(td,th){padding-top:23px;padding-bottom:23px}"), css);
  assert.ok(css.includes(".r>:is(td,th):where(:first-child){padding-left:8px}"), css);
  assert.ok(css.includes(".r>:is(td,th):where(:last-child){padding-right:10px}"), css);
  assert.match(css, /@media \(max-width:640px\)\{\.r>:is\(td,th\)\{padding-top:4px;padding-bottom:4px\}/);
});

test("style: nền hex mà không khai chữ → tự đặt màu chữ đọc được; có khai chữ hoặc nền không phải hex → giữ nguyên", () => {
  const css = (color: object) => JSON.stringify(styleCss({ color } as never));
  assert.match(css({ background: "#f3f4f6" }), /color:#0f1e29/);
  assert.match(css({ background: "#1d4ed8" }), /color:#fff/);
  assert.match(css({ background: "#333" }), /color:#fff/);
  assert.doesNotMatch(css({ background: "#f3f4f6", text: "primary" }), /#0f1e29/);
  assert.doesNotMatch(css({ background: "primary" }), /color:#(fff|0f1e29)/);
});
