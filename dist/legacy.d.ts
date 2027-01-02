/**
 * Đổi 10 khối cũ sang khối thay thế (nội dung bản 1), trước khi chuẩn hoá.
 * ContentLegacy.cs làm y hệt, so bằng fixture legacy-v3.json.
 */
type Raw = Record<string, unknown>;
/** Nâng cây thô bản 1 → bản 2. Đầu vào là `{ version, blocks }` chưa chuẩn hoá; trả bản mới (không sửa đầu vào). */
export declare function upgradeLegacyContent(raw: Raw): Raw;
/** Loại khối cũ đã bỏ ở định dạng 2 (báo cáo của công cụ chuyển đổi dùng). */
export declare const LEGACY_TYPES: readonly ["horizontalRule", "youtube", "mediaText", "callout", "pullquote", "preformatted", "taskList", "taskItem", "rating", "footnotes", "pageBreak"];
export {};
