import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { AI_ROLES, CORE_MARKS, CORE_NODES, textPaths, undeclaredRoles } from "../src/index.js";

const dir = fileURLToPath(new URL("../../fixtures/", import.meta.url));
const fixtures = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));

test("mọi thuộc tính chuỗi / url không enum của mọi khối và dấu đều khai role", () => {
  assert.deepEqual(undeclaredRoles(), []);
  for (const specs of [CORE_NODES, CORE_MARKS])
    for (const n of Object.values(specs)) for (const a of Object.values(n.attrs ?? {})) if (a.role) assert.ok(AI_ROLES.includes(a.role));
});

test("role khai đúng cho các thuộc tính tiêu biểu", () => {
  const r = (n: string, a: string) => CORE_NODES[n].attrs![a].role;
  assert.equal(r("image", "alt"), "text");
  assert.equal(r("image", "src"), "media");
  assert.equal(r("button", "text"), "label");
  assert.equal(r("button", "href"), "url");
  assert.equal(r("customHtml", "html"), "code");
  assert.equal(r("form", "notifyEmail"), "secret");
  assert.equal(r("group", "tagName"), "config");
});

test("textPaths: khối con, mảng / object lồng nhau; không có url / config / code", () => {
  const doc = { version: 1, blocks: [{ type: "richtext", data: { type: "doc", content: [
    { type: "group", attrs: { href: "/x", moreText: "Xem thêm", background: "#fff" }, content: [
      { type: "heading", attrs: { level: 2, tocTitle: "Mục", href: "/h" }, content: [{ type: "text", text: "Tiêu đề", marks: [{ type: "link", attrs: { href: "/y" } }] }] },
      { type: "gallery", attrs: { caption: "Cap", images: [{ src: "/a.jpg", alt: "Ảnh 1", caption: "C1", href: "/z" }] } },
      { type: "formField", attrs: { name: "ten", label: "Tên", options: ["Báo giá", "Khác"] } },
      { type: "customHtml", attrs: { html: "<b>x</b>" } },
      { type: "form", attrs: { notifyEmail: "a@b.c", submitText: "Gửi" } },
    ] }] } }, { type: "html", data: { html: "<p>x</p>" } }] };
  const got = textPaths(doc);
  assert.deepEqual(got.map((p) => p.value).sort(), ["Báo giá", "C1", "Cap", "Gửi", "Khác", "Mục", "Tiêu đề", "Tên", "Xem thêm", "Ảnh 1"].sort());
  assert.ok(got.every((p) => p.role === "text" || p.role === "label"));
  assert.ok(got.some((p) => p.path === "blocks.0.data.content.0.content.1.attrs.images.0.alt"));
});

// Thuộc tính chuỗi trong fixture mà schema không khai thì không phải chữ người xem (style, anchor, className…)
const UNIVERSAL = new Set(["style", "anchor", "className", "customCss", "bind", "lock", "id", "hideOn", "motion", "visibility", "animation", "bg", "device", "responsive"]);
// Thuộc tính kiểu dáng do controls.ts khai (màu, bo góc, khoảng cách…) — không bao giờ là chữ người xem
const STYLE_ATTR = /^(quoteAlign|list(Divider|Marker|MarkerColor)|button(Bg|HoverBg|Radius)|columns(Gap|RowGap)|templateLock|textShadow|icon|blockStyle|image(Filter|HoverEffect|HoverFilter|Mask|Radius))$/;
test("fixture: mọi chuỗi trong thuộc tính của khối đã khai thuộc role text/label được textPaths trả, url/config không lọt", () => {
  const stray = new Set<string>();
  const seenText: string[] = [];
  const visit = (n: any, collect: string[]) => {
    if (!n || typeof n !== "object") return;
    if (n.type === "text" && typeof n.text === "string") collect.push(n.text);
    const spec = CORE_NODES[n.type]?.attrs;
    for (const [k, v] of Object.entries(n.attrs ?? {})) {
      if (spec?.[k]) {
        const s = spec[k];
        if ((s.role === "text" || s.role === "label") && typeof v === "string") collect.push(v);
      } else if (typeof v === "string" && CORE_NODES[n.type] && !UNIVERSAL.has(k) && !STYLE_ATTR.test(k)) stray.add(`${n.type}.${k}`);
    }
    (n.content ?? []).forEach((c: unknown) => visit(c, collect));
  };
  let total = 0;
  for (const f of fixtures) {
    const doc = f.expected;
    if (!doc?.blocks) continue;
    const expected: string[] = [];
    for (const b of doc.blocks) if (b.type === "richtext") visit(b.data, expected);
    const got = textPaths(doc).map((p) => p.value);
    for (const e of expected) if (e.trim()) assert.ok(got.includes(e), `${f.name}: sót "${e}"`);
    const urls = new Set<string>();
    const collectUrls = (n: any) => { if (!n || typeof n !== "object") return; for (const [k, v] of Object.entries(n.attrs ?? {})) { const s = CORE_NODES[n.type]?.attrs?.[k]; if (s && typeof v === "string" && ["url", "media", "code", "config", "secret"].includes(s.role!)) urls.add(v); } (n.content ?? []).forEach(collectUrls); };
    for (const b of doc.blocks) if (b.type === "richtext") collectUrls(b.data);
    const textVals = new Set(expected);
    for (const g of textPaths(doc)) if (urls.has(g.value) && !textVals.has(g.value)) assert.fail(`${f.name}: ${g.path} là url/config nhưng bị đưa vào`);
    total += got.length;
  }
  assert.ok(total > 50);
  assert.deepEqual([...stray].sort(), [], "thuộc tính chuỗi trong fixture mà schema chưa mô tả");
});
