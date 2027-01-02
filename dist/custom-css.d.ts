/**
 * CSS riêng của khối, từ khoá `selector` là chính khối. Mỗi quy tắc bị buộc trong khối; khai báo nguy hiểm
 * (@import, url lạ, position: fixed, mã chạy) bị bỏ từng cái và báo lại.
 */
export declare const CUSTOM_CSS_MAX = 4000;
export interface CustomCssResult {
    /** CSS đã lọc, bộ chọn đã thay `selector` bằng `scope`. Rỗng nếu không còn gì dùng được. */
    css: string;
    /** Lý do từng phần bị bỏ (cho người soạn) — mỗi lý do một lần. */
    dropped: string[];
}
/** Lọc và gắn phạm vi. `scope` là bộ chọn của khối do mã gọi đưa vào (vd `.ecx-s-abc.ecx-s-abc`). */
export declare function scopeCustomCss(raw: unknown, scope: string): CustomCssResult;
/** Chuỗi hợp lệ để lưu: cắt dài, bỏ khoảng trắng thừa; rỗng → undefined. (Việc lọc nguy hiểm làm lúc sinh CSS và báo ở trình soạn.) */
export declare function normalizeCustomCss(v: unknown): string | undefined;
