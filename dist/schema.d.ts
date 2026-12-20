/**
 * Mô tả thuộc tính của khối / định dạng chữ — dùng cho khối lõi dưới đây và cho khối của plugin (defineBlock).
 * Giá trị sai kiểu được ép về đúng kiểu nếu được (số dạng chuỗi → số), không ép được thì bỏ (= giá trị mặc định).
 * `null` và "không có" là một: thuộc tính null không được lưu.
 */
export type AttrType = "string" | "number" | "integer" | "boolean" | "url" | "json";
/** Vai trò của dữ liệu với AI (plan 64 · 1a; khớp AiRole của SDK C#). text/label: dịch · url: giữ (link nội bộ đổi theo bản dịch) · media: giữ file, dịch alt · code/config: giữ · secret: không bao giờ đưa AI. */
export type AiRole = "text" | "label" | "url" | "media" | "code" | "config" | "secret";
export declare const AI_ROLES: readonly AiRole[];
export interface AttrSpec {
    type: AttrType;
    /** Vai trò với AI. Bắt buộc với chuỗi / url không có `enum` (test duyệt toàn schema); enum / số / luận lý tự là config. */
    role?: AiRole;
    /** Thuộc tính json là mảng / object các object: mô tả từng trường của phần tử (đi vào từng phần tử khi tìm chuỗi cần dịch). */
    fields?: Record<string, AttrSpec>;
    /** Thuộc tính json là mảng chuỗi: vai trò của mỗi phần tử. */
    itemRole?: AiRole;
    /** Giá trị khi không có — trình soạn và website dùng chung. */
    default?: unknown;
    /** Chỉ nhận các giá trị này. */
    enum?: readonly unknown[];
    /** Chuỗi: phải khớp biểu thức chính quy này (cú pháp dùng chung với .NET). */
    pattern?: string;
    /** Số: kẹp trong [min, max]. */
    min?: number;
    max?: number;
}
export interface NodeSpec {
    attrs?: Record<string, AttrSpec>;
}
/** Thẻ HTML cho khối chứa (Nhóm, Bộ cột, Cột) — 1.27. */
export declare const CONTAINER_TAGS: string[];
/** 1.26: giá trị autocomplete cho ô của form lõi (khớp ContentFormat.cs). */
export declare const FORM_AUTOCOMPLETE: string[];
/** Loại ô của khối formField (form cơ bản của lõi). consent = ô đồng ý (bắt buộc tick khi required). */
export declare const FORM_FIELD_KINDS: readonly ["text", "email", "tel", "textarea", "select", "radio", "checkbox", "consent", "number", "date"];
export declare const CORE_NODES: Record<string, NodeSpec>;
/** Tên ô của form: chữ thường, số, gạch dưới — khoá trong bài gửi. */
export declare const FORM_FIELD_NAME: RegExp;
/** Khối động: nội dung lấy theo ngữ cảnh lúc hiển thị (website, trang, bài trong vòng lặp). */
export declare const DYNAMIC_NODES: readonly ["siteTitle", "siteLogo", "siteTagline", "navigation", "search", "languageSwitcher", "copyright", "postTitle", "postContent", "postExcerpt", "featuredImage", "postDate", "postAuthor", "postTerms", "comments", "readMore", "commentsCount", "avatar", "queryTotal", "termList", "pageList", "archives", "loginout", "queryTitle", "termDescription", "breadcrumbs", "postNavigation", "query", "postTemplate", "pagination", "queryEmpty", "queryFilter", "templatePart", "syncedPattern"];
/** Cỡ chữ của đoạn bôi đen (textStyle.size): tên → cỡ tương đối so với chữ xung quanh, nên theo giao diện và co theo màn hình. */
export declare const TEXT_SIZES: {
    readonly small: "0.85em";
    readonly large: "1.25em";
    readonly xlarge: "1.6em";
    readonly huge: "2.2em";
};
/** Kiểu chữ của đoạn bôi đen (textStyle.transform): IN HOA, chữ thường, Viết Hoa Đầu Từ. */
export declare const TEXT_TRANSFORMS: readonly ["uppercase", "lowercase", "capitalize"];
export declare const CORE_MARKS: Record<string, NodeSpec>;
/** Ép giá trị theo mô tả. Trả về undefined = bỏ thuộc tính (dùng mặc định). */
export declare function coerceAttr(spec: AttrSpec, value: unknown): unknown;
/** Chuẩn hoá bộ thuộc tính: ép kiểu thuộc tính có mô tả, giữ nguyên thuộc tính khác, bỏ null. Rỗng → undefined. */
export declare function normalizeAttrs(attrs: unknown, spec?: Record<string, AttrSpec>): Record<string, unknown> | undefined;
/** 1.20: khối có `align: "wide" | "full"` (ảnh có sẵn từ trước, cùng class). Trình soạn hiện nút "Độ rộng" cho các khối này. */
export declare const WIDE_BLOCKS: readonly string[];
