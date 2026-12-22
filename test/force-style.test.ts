import assert from "node:assert/strict";
import { test } from "node:test";
import { CORE_CONTROLS, controlsCss, normalizeStyle, styleCss } from "../src/index.js";

test("force: only the named properties get a stronger copy, per device and on hover", () => {
  const style = normalizeStyle({ color: { text: "#aa0000" }, fontSize: { base: "20px", mobile: "14px" }, padding: "8px", hover: { color: { text: "#00aa00" } }, force: ["color", "font-size", "transform", "x{}"] })!;
  assert.deepEqual(style.force, ["color", "font-size"]);
  const css = styleCss(style, "s"), strong = ".s.s:not(#_):not(#_)";
  assert.ok(css.includes(`${strong}{color:#aa0000!important;font-size:20px!important}`) || css.includes(`${strong}{font-size:20px!important;color:#aa0000!important}`), css);
  assert.match(css, /@media \(max-width:\d+px\)\{\.s\.s:not\(#_\):not\(#_\)\{font-size:14px!important\}\}/);
  assert.ok(css.includes(`${strong}:hover{color:#00aa00!important}`), css);
  assert.doesNotMatch(css, /padding:8px!important/);
});

test("force: absent leaves CSS untouched; parts of the block are forced too", () => {
  const plain = { color: { text: "#aa0000" } };
  assert.equal(styleCss(normalizeStyle(plain)!, "s"), ".s.s{color:#aa0000}");
  const parts = { image: { style: { radius: "9px" } } };
  const list = CORE_CONTROLS;
  const normal = controlsCss(list, "image", { parts })!, forced = controlsCss(list, "image", { parts, style: { force: ["border-radius"] } })!;
  assert.doesNotMatch(normal.css, /!important/);
  assert.match(forced.css, /:not\(#_\):not\(#_\)[^{]*\{border-radius:9px!important\}/);
  assert.notEqual(normal.cls, forced.cls);
});
