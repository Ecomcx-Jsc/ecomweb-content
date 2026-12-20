import { CORE_MARKS, CORE_NODES } from "./schema.js";
const translatable = (r) => r === "text" || r === "label";
function fromValue(spec, value, path, out) {
    if (value === null || value === undefined)
        return;
    if (typeof value === "string") {
        if (translatable(spec.role) && value.trim() !== "")
            out.push({ path, role: spec.role, value });
        return;
    }
    if (Array.isArray(value)) {
        value.forEach((v, i) => {
            if (typeof v === "string") {
                if (translatable(spec.itemRole) && v.trim() !== "")
                    out.push({ path: `${path}.${i}`, role: spec.itemRole, value: v });
            }
            else
                fromValue(spec, v, `${path}.${i}`, out);
        });
        return;
    }
    if (typeof value === "object" && spec.fields)
        for (const [k, f] of Object.entries(spec.fields))
            fromValue(f, value[k], `${path}.${k}`, out);
}
function fromAttrs(specs, attrs, path, out) {
    if (!specs || !attrs || typeof attrs !== "object")
        return;
    for (const [k, spec] of Object.entries(specs))
        fromValue(spec, attrs[k], `${path}.${k}`, out);
}
function walk(node, path, o, out) {
    if (!node || typeof node !== "object")
        return;
    if (node.type === "text") {
        if (typeof node.text === "string" && node.text.trim() !== "")
            out.push({ path: `${path}.text`, role: "text", value: node.text });
        (node.marks ?? []).forEach((m, i) => fromAttrs((o.marks?.[m?.type] ?? CORE_MARKS[m?.type])?.attrs, m?.attrs, `${path}.marks.${i}.attrs`, out));
        return;
    }
    fromAttrs((o.nodes?.[node.type] ?? CORE_NODES[node.type])?.attrs, node.attrs, `${path}.attrs`, out);
    (node.content ?? []).forEach((c, i) => walk(c, `${path}.content.${i}`, o, out));
}
/**
 * Mọi chuỗi cần dịch của một tài liệu (ContentDoc hoặc một nút richtext): chữ trong nút, thuộc tính role text/label (alt, nút, tiêu đề phụ…),
 * đi vào khối con và mảng / object lồng nhau (ảnh của gallery, mục của iconList…). url / media / code / config / secret không bao giờ có trong kết quả.
 */
export function textPaths(doc, options = {}) {
    const out = [];
    const d = doc;
    if (d && Array.isArray(d.blocks)) {
        d.blocks.forEach((b, i) => {
            const base = `blocks.${i}.data`;
            if (b?.type === "richtext")
                walk(b.data, base, options, out);
            else if (b && options.blocks?.[b.type])
                fromAttrs(options.blocks[b.type], b.data, base, out);
        });
    }
    else
        walk(d, "", options, out);
    return out.map((p) => ({ ...p, path: p.path.replace(/^\./, "") }));
}
/** Thuộc tính chuỗi / url (không enum) chưa khai role — kiểm kê "chưa khai"; rỗng = đạt. Dạng `node.attr`. */
export function undeclaredRoles(nodes = CORE_NODES, marks = CORE_MARKS) {
    const bad = [];
    const check = (prefix, spec, name) => {
        if (spec.type === "json") {
            if (!spec.role && !spec.fields && !spec.itemRole)
                bad.push(name);
            for (const [k, f] of Object.entries(spec.fields ?? {}))
                check(prefix, f, `${name}.${k}`);
        }
        else if ((spec.type === "string" || spec.type === "url") && !spec.enum && !spec.role)
            bad.push(name);
    };
    for (const [group, specs] of [["", nodes], ["mark:", marks]])
        for (const [n, node] of Object.entries(specs))
            for (const [a, spec] of Object.entries(node.attrs ?? {}))
                check(group, spec, `${group}${n}.${a}`);
    return bad;
}
