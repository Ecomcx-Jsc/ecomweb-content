import assert from "node:assert/strict";
import { test } from "node:test";
import { bgImageSet, normalizeStyle, styleCss } from "../src/index.js";

const SIX = "/u/a-300.jpg 300w, /u/a-768.jpg 768w, /u/a-1024.jpg 1024w, /u/a-1536.jpg 1536w, /u/a-2048.jpg 2048w";

test("mốc theo cỡ thực: ảnh nhỏ nhất cho nền, cỡ lớn dần theo min-width, ảnh gốc cuối cùng", () => {
  const r = bgImageSet(`${SIX}, /u/a.jpg 3000w`, "/u/a.jpg");
  assert.equal(r.base, "/u/a-300.jpg");
  assert.deepEqual(r.rules.slice(0, 2).map((x) => [x.query, x.url]), [["(min-width:301px)", "/u/a-768.jpg"], ["(min-width:769px)", "/u/a-1024.jpg"]]);
  assert.equal(r.rules.filter((x) => !x.query.includes("2dppx")).at(-1)?.url, "/u/a.jpg");
});

test("thêm một cỡ mới vào thư viện: tự có thêm một mốc, không để trống", () => {
  const before = bgImageSet(SIX, "/u/a.jpg");
  const after = bgImageSet(`${SIX}, /u/a-1280.jpg 1280w`, "/u/a.jpg");
  assert.equal(after.rules.length, before.rules.length + 2); // +1 mốc thường, +1 mốc 2x
  assert.ok(after.rules.some((x) => x.url === "/u/a-1280.jpg"));
  assert.equal(after.base, before.base);
});

test("không có cỡ (SVG, GIF, ảnh ngoài, ảnh nhỏ hơn cỡ nhỏ nhất): chỉ một url, không mốc", () => {
  assert.deepEqual(bgImageSet(undefined, "/u/a.svg"), { base: "/u/a.svg", rules: [] });
  assert.deepEqual(bgImageSet("", "/u/a.jpg"), { base: "/u/a.jpg", rules: [] });
  assert.deepEqual(bgImageSet("rác, x 0w, y abc", "/u/a.jpg"), { base: "/u/a.jpg", rules: [] });
});

test("ảnh gốc không nằm trong danh sách vẫn được thêm làm cỡ lớn nhất", () => {
  const r = bgImageSet("/u/a-300.jpg 300w", "/u/a.jpg");
  assert.equal(r.base, "/u/a-300.jpg");
  assert.equal(r.rules[0].url, "/u/a.jpg");
});

test("styleCss: quy tắc nền + @media min-width; ảnh riêng cho điện thoại vẫn thắng (đứng sau)", () => {
  const s = normalizeStyle({ background: { image: { base: "/u/a.jpg", mobile: "/u/m.jpg" }, imageSet: `${SIX}, /u/a.jpg 3000w` } })!;
  assert.ok(s.background?.imageSet);
  const css = styleCss(s, "X");
  assert.match(css, /\.X\.X\{[^}]*background-image:url\("\/u\/a-300\.jpg"\)/);
  assert.match(css, /@media \(min-width:301px\)\{\.X\.X\{background-image:url\("\/u\/a-768\.jpg"\)\}\}/);
  assert.ok(css.indexOf("min-width:301px") < css.indexOf("/u/m.jpg"));
});

test("imageSet bị bỏ khi không có ảnh nền; url lạ trong danh sách bị lọc", () => {
  assert.equal(normalizeStyle({ background: { imageSet: SIX } })?.background, undefined);
  const s = normalizeStyle({ background: { image: { base: "/u/a.jpg" }, imageSet: "javascript:alert(1) 300w, /u/a-768.jpg 768w" } })!;
  assert.equal(s.background?.imageSet, "/u/a-768.jpg 768w");
});

test("website chạy http (mạng nội bộ, cài thẳng trên máy) vẫn giữ ảnh nền", () => {
  const image = (base: string) => normalizeStyle({ background: { image: { base } } } as never)?.background?.image;
  assert.deepEqual(image("http://192.168.1.5/uploads/a.webp"), { base: "http://192.168.1.5/uploads/a.webp" });
  for (const bad of ["//evil.test/a.png", "javascript:alert(1)", "ftp://a/b.png"]) assert.equal(image(bad), undefined, bad);
});
