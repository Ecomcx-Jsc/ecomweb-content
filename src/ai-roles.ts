import { CORE_MARKS, CORE_NODES, type AiRole, type AttrSpec, type NodeSpec } from "./schema.js";

/** Một chuỗi cần dịch trong tài liệu: đường dẫn (vd `blocks.0.data.content.1.attrs.title`), vai trò (text | label | media-alt = text) và giá trị. */
export interface TextPath { path: string; role: "text" | "label"; value: string }

export interface TextPathOptions {
  /** Mô tả khối của plugin (thuộc tính → AttrSpec) trong richtext, thêm vào khối lõi. */
  nodes?: Record<string, NodeSpec>;
  marks?: Record<string, NodeSpec>;
  /** Khối cấp cao nhất của plugin (`block.type` → thuộc tính của `data`). */
  blocks?: Record<string, Record<string, AttrSpec>>;
}

const translatable = (r: AiRole | undefined): r is "text" | "label" => r === "text" || r === "label";

function fromValue(spec: AttrSpec, value: unknown, path: string, out: TextPath[]): void {
  if (value === null || value === undefined) return;
  if (typeof value === "string") {
    if (translatable(spec.role) && value.trim() !== "") out.push({ path, role: spec.role, value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      if (typeof v === "string") { if (translatable(spec.itemRole) && v.trim() !== "") out.push({ path: `${path}.${i}`, role: spec.itemRole, value: v }); }
      else fromValue(spec, v, `${path}.${i}`, out);
    });
    return;
  }
  if (typeof value === "object" && spec.fields)
    for (const [k, f] of Object.entries(spec.fields)) fromValue(f, (value as Record<string, unknown>)[k], `${path}.${k}`, out);
}

function fromAttrs(specs: Record<string, AttrSpec> | undefined, attrs: unknown, path: string, out: TextPath[]): void {
  if (!specs || !attrs || typeof attrs !== "object") return;
  for (const [k, spec] of Object.entries(specs)) fromValue(spec, (attrs as Record<string, unknown>)[k], `${path}.${k}`, out);
}

function walk(node: any, path: string, o: TextPathOptions, out: TextPath[]): void {
  if (!node || typeof node !== "object") return;
  if (node.type === "text") {
    if (typeof node.text === "string" && node.text.trim() !== "") out.push({ path: `${path}.text`, role: "text", value: node.text });
    (node.marks ?? []).forEach((m: any, i: number) => fromAttrs((o.marks?.[m?.type] ?? CORE_MARKS[m?.type])?.attrs, m?.attrs, `${path}.marks.${i}.attrs`, out));
    return;
  }
  fromAttrs((o.nodes?.[node.type] ?? CORE_NODES[node.type])?.attrs, node.attrs, `${path}.attrs`, out);
  (node.content ?? []).forEach((c: unknown, i: number) => walk(c, `${path}.content.${i}`, o, out));
}

/**
 * Mọi chuỗi cần dịch của một tài liệu (ContentDoc hoặc một nút richtext): chữ trong nút, thuộc tính role text/label (alt, nút, tiêu đề phụ…),
 * đi vào khối con và mảng / object lồng nhau (ảnh của gallery, mục của iconList…). url / media / code / config / secret không bao giờ có trong kết quả.
 */
export function textPaths(doc: unknown, options: TextPathOptions = {}): TextPath[] {
  const out: TextPath[] = [];
  const d = doc as any;
  if (d && Array.isArray(d.blocks)) {
    d.blocks.forEach((b: any, i: number) => {
      const base = `blocks.${i}.data`;
      if (b?.type === "richtext") walk(b.data, base, options, out);
      else if (b && options.blocks?.[b.type]) fromAttrs(options.blocks[b.type], b.data, base, out);
    });
  } else walk(d, "", options, out);
  return out.map((p) => ({ ...p, path: p.path.replace(/^\./, "") }));
}

/** Thuộc tính chuỗi / url (không enum) chưa khai role — kiểm kê "chưa khai"; rỗng = đạt. Dạng `node.attr`. */
export function undeclaredRoles(nodes: Record<string, NodeSpec> = CORE_NODES, marks: Record<string, NodeSpec> = CORE_MARKS): string[] {
  const bad: string[] = [];
  const check = (prefix: string, spec: AttrSpec, name: string) => {
    if (spec.type === "json") { if (!spec.role && !spec.fields && !spec.itemRole) bad.push(name); for (const [k, f] of Object.entries(spec.fields ?? {})) check(prefix, f, `${name}.${k}`); }
    else if ((spec.type === "string" || spec.type === "url") && !spec.enum && !spec.role) bad.push(name);
  };
  for (const [group, specs] of [["", nodes], ["mark:", marks]] as const)
    for (const [n, node] of Object.entries(specs)) for (const [a, spec] of Object.entries(node.attrs ?? {})) check(group, spec, `${group}${n}.${a}`);
  return bad;
}
