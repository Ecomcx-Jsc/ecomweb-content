import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeContent } from "../src/normalize.js";

const doc = (attrs: Record<string, unknown>) => ({ version: 1, blocks: [{ id: "main", type: "richtext", data: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Xin chào", marks: [{ type: "textStyle", attrs }] }] }] } }] });
const mark = (r: ReturnType<typeof normalizeContent>) => (r.doc.blocks[0].data as any).content[0].content[0].marks[0];

test("textStyle: màu, cỡ chữ và kiểu chữ hợp lệ được giữ", () => {
  const m = mark(normalizeContent(doc({ color: "#f26251", size: "large", transform: "uppercase" })));
  assert.deepEqual(m.attrs, { color: "#f26251", size: "large", transform: "uppercase" });
});

test("textStyle: cỡ chữ và kiểu chữ ngoài danh sách bị bỏ, màu vẫn giữ", () => {
  const m = mark(normalizeContent(doc({ color: "#111111", size: "100px", transform: "url(x)" })));
  assert.equal(m.attrs.color, "#111111");
  assert.equal(m.attrs.size, undefined);
  assert.equal(m.attrs.transform, undefined);
});
