import assert from "node:assert/strict";
import { test } from "node:test";
import { CORE_NODES, ICON_NAMES, WIDGET_BLOCKS, formatCounter, mapEmbedUrl, widgetMarkup, type WidgetEl } from "../src/index.js";

const find = (el: WidgetEl | string | null, cls: string): WidgetEl | undefined => {
  if (!el || typeof el === "string") return undefined;
  if (el.className?.split(" ").includes(cls)) return el;
  for (const c of el.children ?? []) { const f = find(c, cls); if (f) return f; }
  return undefined;
};
const texts = (el: WidgetEl | string | undefined): string => (!el ? "" : typeof el === "string" ? el : (el.children ?? []).map(texts).join(""));

test("widget: mỗi khối có schema và icon dùng chung một mẫu giá trị (tên hoặc svg:…)", () => {
  for (const t of WIDGET_BLOCKS) assert.ok(CORE_NODES[t], t);
  assert.equal(CORE_NODES.iconBox.attrs!.icon.pattern, CORE_NODES.icon.attrs!.name.pattern);
  assert.ok(ICON_NAMES.includes("check"));
});

test("formatCounter: nhóm nghìn và dấu thập phân", () => {
  assert.equal(formatCounter(12500, 0, "none"), "12500");
  assert.equal(formatCounter(12500, 0, ","), "12,500");
  assert.equal(formatCounter(1234567.5, 1, "."), "1.234.567,5");
  assert.equal(formatCounter(9876, 0, "space"), "9 876");
  assert.equal(formatCounter(-1500, 0, ","), "-1,500");
});

test("counter: HTML có sẵn số cuối (không JS vẫn đúng), dữ liệu đếm trên phần tử số", () => {
  const el = widgetMarkup("counter", { start: 0, end: 98.6, prefix: "~", suffix: "%", separator: ",", title: "Hài lòng" });
  const v = find(el, "ecx-counter-value")!;
  assert.equal(v.client, "counter");
  assert.equal(texts(v), "98.6");
  assert.equal(v.props!["data-decimals"], 1);
  assert.equal(texts(find(el, "ecx-counter-number")), "~98.6%");
});

test("progressBar: role progressbar, giá trị kẹp 0–100, có ecx-in cho hiệu ứng cuộn", () => {
  const el = widgetMarkup("progressBar", { label: "Thiết kế", value: 140 })!;
  assert.match(el.className!, /\becx-in\b/);
  const track = find(el, "ecx-progress-track")!;
  assert.equal(track.props!.role, "progressbar");
  assert.equal(track.props!["aria-valuenow"], 100);
  assert.equal(track.props!["aria-label"], "Thiết kế");
  assert.equal(find(el, "ecx-progress-bar")!.style!.width, "100%");
});

test("URL không an toàn bị bỏ; chữ rỗng không vẽ (trừ khi đang soạn)", () => {
  const box = widgetMarkup("iconBox", { title: "A", href: "javascript:alert(1)" })!;
  assert.ok(!JSON.stringify(box).includes("javascript"));
  assert.equal(find(box, "ecx-icon-box-text"), undefined);
  assert.ok(find(widgetMarkup("iconBox", { title: "A" }, true), "ecx-icon-box-text"));
  const img = widgetMarkup("imageBox", { src: "javascript:x", title: "B" })!;
  assert.equal(find(img, "ecx-image-box-media"), undefined);
  assert.equal(find(widgetMarkup("imageBox", {}, true), "ecx-image-box-media")!.slot, "media");
  const list = widgetMarkup("iconList", { items: [{ text: "x", href: "javascript:x" }, { text: "" }, { text: "y", href: "/a" }] })!;
  assert.equal(list.children!.length, 2);
  assert.equal(JSON.stringify(list).includes("javascript"), false);
  assert.equal(widgetMarkup("iconList", { items: [] }), null);
});

test("map: URL Google Maps cố định, địa chỉ mã hoá trong q; zoom / cao kẹp; rỗng thì không vẽ (trừ khi đang soạn)", () => {
  const el = widgetMarkup("map", { address: "Hà Nội & <b>x</b>\n\"q\"", zoom: 99, height: 5, mapType: "satellite" })!;
  const f = el.children![0] as any;
  const u = new URL(f.props.src);
  assert.equal(u.origin + u.pathname, "https://www.google.com/maps");
  assert.equal(u.searchParams.get("z"), "20");
  assert.equal(u.searchParams.get("t"), "k");
  assert.equal(u.searchParams.get("output"), "embed");
  assert.ok(!/[<>"\n]/.test(f.props.src) && u.searchParams.get("q")!.includes("Hà Nội & <b>x</b>"), f.props.src);
  assert.equal(f.style.height, "150px");
  assert.equal(widgetMarkup("map", { address: "   " }), null);
  assert.equal((widgetMarkup("map", {}, true)!.children![0] as any).field, "address");
});

test("đếm ngược 1.29: mốc theo giờ tường của múi giờ; mốc có độ lệch / múi giờ lạ không đổi; đổi qua lại", async () => {
  const { countdownTarget, wallInZone } = await import("../src/index.js");
  assert.equal(countdownTarget({ target: "2026-12-01T09:00", timezone: "Asia/Ho_Chi_Minh" }), Date.UTC(2026, 11, 1, 2, 0));
  assert.equal(countdownTarget({ target: "2026-12-01T09:00", timezone: "America/New_York" }), Date.UTC(2026, 11, 1, 14, 0));
  assert.equal(countdownTarget({ target: "2026-07-01T09:00", timezone: "America/New_York" }), Date.UTC(2026, 6, 1, 13, 0)); // giờ mùa hè
  assert.equal(countdownTarget({ target: "2026-12-01T09:00:00Z", timezone: "Asia/Tokyo" }), Date.UTC(2026, 11, 1, 9, 0));
  assert.equal(countdownTarget({ target: "2026-12-01T09:00", timezone: "Mars/Olympus" }), Date.parse("2026-12-01T09:00"));
  assert.equal(wallInZone(Date.UTC(2026, 11, 1, 2, 0), "Asia/Ho_Chi_Minh"), "2026-12-01T09:00");
  assert.ok(Number.isNaN(countdownTarget({ target: "không phải ngày" })));
});

test("bản đồ: địa chỉ có emoji bị cắt giữa cặp ký tự thay thế không làm ném URIError (website sập 500)", () => {
  const address = "a".repeat(199) + "😀 và tiếp"; // cắt 200 ký tự rơi giữa cặp surrogate
  assert.doesNotThrow(() => mapEmbedUrl({ address }));
  const url = mapEmbedUrl({ address })!;
  assert.match(url, /^https:\/\/www\.google\.com\/maps\?q=a+%EF%BF%BD&z=14/);
  assert.equal(mapEmbedUrl({ address: "Hà Nội 😀" }), "https://www.google.com/maps?q=H%C3%A0%20N%E1%BB%99i%20%F0%9F%98%80&z=14&t=m&output=embed");
});

test("every icon is drawn inside its 24×24 frame", async () => {
  const { ICON_PATHS } = await import("../src/index.js");
  for (const [name, d] of Object.entries(ICON_PATHS as Record<string, string>)) {
    // Ghép nhiều nét vào một chuỗi: nét sau phải mở bằng "M" tuyệt đối trong khung ("m" sẽ tính từ nét trước, "M32" là lỗi cộng chữ)
    assert.doesNotMatch(d.slice(1), /m/, name);
    for (const m of d.matchAll(/M\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/g)) assert.ok(+m[1] >= 0 && +m[1] <= 24 && +m[2] >= 0 && +m[2] <= 24, `${name}: ${m[0]}`);
  }
});
