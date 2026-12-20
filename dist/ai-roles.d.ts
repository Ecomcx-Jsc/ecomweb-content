import { type AttrSpec, type NodeSpec } from "./schema.js";
/** Một chuỗi cần dịch trong tài liệu: đường dẫn (vd `blocks.0.data.content.1.attrs.title`), vai trò (text | label | media-alt = text) và giá trị. */
export interface TextPath {
    path: string;
    role: "text" | "label";
    value: string;
}
export interface TextPathOptions {
    /** Mô tả khối của plugin (thuộc tính → AttrSpec) trong richtext, thêm vào khối lõi. */
    nodes?: Record<string, NodeSpec>;
    marks?: Record<string, NodeSpec>;
    /** Khối cấp cao nhất của plugin (`block.type` → thuộc tính của `data`). */
    blocks?: Record<string, Record<string, AttrSpec>>;
}
/**
 * Mọi chuỗi cần dịch của một tài liệu (ContentDoc hoặc một nút richtext): chữ trong nút, thuộc tính role text/label (alt, nút, tiêu đề phụ…),
 * đi vào khối con và mảng / object lồng nhau (ảnh của gallery, mục của iconList…). url / media / code / config / secret không bao giờ có trong kết quả.
 */
export declare function textPaths(doc: unknown, options?: TextPathOptions): TextPath[];
/** Thuộc tính chuỗi / url (không enum) chưa khai role — kiểm kê "chưa khai"; rỗng = đạt. Dạng `node.attr`. */
export declare function undeclaredRoles(nodes?: Record<string, NodeSpec>, marks?: Record<string, NodeSpec>): string[];
