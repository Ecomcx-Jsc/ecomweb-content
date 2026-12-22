/**
 * CSS riêng của khối (tab Nâng cao): người dùng viết quy tắc với từ khoá `selector` (= chính khối), ví dụ
 *   selector { box-shadow: 0 4px 12px #0002 }   selector:hover { opacity: .8 }   selector img { border-radius: 8px }
 * hoặc chỉ các khai báo trần (`color: red; margin: 0`). Mỗi quy tắc bị buộc nằm trong khối (bộ chọn phải bắt đầu bằng `selector`),
 * chỉ nhận @media và @keyframes (tên gắn theo khối, cùng bộ lọc khai báo); khai báo / giá trị nguy hiểm bị bỏ từng cái một
 * (không bỏ cả đoạn) và được báo lại cho người soạn. Có animation thì tự thêm phần tắt cho người đặt "giảm chuyển động".
 * Mục tiêu bảo mật: tác giả quyền thấp không dùng CSS riêng để: tải tài nguyên ngoài lạ (@import, url() lạ), chạy mã (expression,
 * javascript:, behavior, -moz-binding), thoát khỏi thẻ <style> (`<`), phủ kín trang (position: fixed) hoặc tác động ngoài khối.
 */
export const CUSTOM_CSS_MAX = 4000;
const BAD_PROP = /^(behavior|-moz-binding|-ms-behavior|-webkit-binding)$/i;
const BAD_VALUE = /expression\s*\(|javascript\s*:|vbscript\s*:|data\s*:\s*text|-moz-binding|behavior\s*:|@import|<|\\|\{|\}/i;
const SAFE_URL = /^\s*(?:["']?)(?:\/(?!\/)[^"')\s]*|https:\/\/[^"')\s]+|data:image\/(?:png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+)(?:["']?)\s*$/i;
/** Tách theo ký tự ngoài ngoặc đơn / nháy (để `url(data:…;base64,…)` không bị cắt ở dấu `;`). */
function splitTop(s, sep) {
    const out = [];
    let depth = 0, quote = "", cur = "";
    for (const ch of s) {
        if (quote) {
            cur += ch;
            if (ch === quote)
                quote = "";
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            cur += ch;
            continue;
        }
        if (ch === "(")
            depth++;
        else if (ch === ")")
            depth = Math.max(0, depth - 1);
        if (ch === sep && depth === 0) {
            out.push(cur);
            cur = "";
        }
        else
            cur += ch;
    }
    out.push(cur);
    return out;
}
function cleanDecls(body, drop) {
    const out = [];
    for (const raw of splitTop(body, ";")) {
        const d = raw.trim();
        if (!d)
            continue;
        const i = d.indexOf(":");
        if (i < 1) {
            drop("khai báo thiếu dấu hai chấm");
            continue;
        }
        const prop = d.slice(0, i).trim(), value = d.slice(i + 1).trim();
        if (!/^-{0,2}[a-z][a-z0-9-]*$/i.test(prop) || BAD_PROP.test(prop)) {
            drop(`thuộc tính không được phép: ${prop.slice(0, 30)}`);
            continue;
        }
        if (!value || value.length > 500 || BAD_VALUE.test(value)) {
            drop(`giá trị không an toàn ở "${prop}"`);
            continue;
        }
        // mọi url(...) phải là địa chỉ trong site, https hoặc ảnh nhúng — không nhận http:, //host, javascript:
        const urls = [...value.matchAll(/url\(\s*([^)]*)\)/gi)];
        if (/url\s*\(/i.test(value) && (urls.length === 0 || urls.some((m) => !SAFE_URL.test(m[1])))) {
            drop(`địa chỉ url() không an toàn ở "${prop}"`);
            continue;
        }
        if (/^position$/i.test(prop) && /fixed/i.test(value)) {
            drop("position: fixed không được dùng (phủ kín trang)");
            continue;
        }
        out.push(`${prop}:${value}`);
    }
    return out;
}
const KEYFRAMES = /@(?:-webkit-)?keyframes\s+([a-zA-Z_][\w-]{0,40})(?=\s*\{)/g;
const STEP = /^(from|to|(?:100|\d{1,2})(?:\.\d+)?%)$/i;
const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
} return h.toString(36); };
/** Vị trí ngay sau dấu } khớp với { ở `open` (hết chuỗi nếu thiếu). */
const closeOf = (src, open) => { let depth = 1, j = open + 1; while (j < src.length && depth) {
    depth += src[j] === "{" ? 1 : src[j] === "}" ? -1 : 0;
    j++;
} return j; };
/** Mỗi cặp `đầu { thân }` cùng cấp. */
function pairs(src) {
    const out = [];
    let k = 0;
    while (k < src.length && out.length < 100) {
        const o = src.indexOf("{", k);
        if (o < 0)
            break;
        const c = closeOf(src, o);
        out.push([src.slice(k, o).trim(), src.slice(o + 1, c - 1)]);
        k = c;
    }
    return out;
}
/** Lọc và gắn phạm vi. `scope` là bộ chọn của khối do mã gọi đưa vào (vd `.ecx-s-abc.ecx-s-abc`). */
export function scopeCustomCss(raw, scope) {
    const dropped = new Set();
    const drop = (w) => dropped.add(w);
    if (typeof raw !== "string" || !raw.trim())
        return { css: "", dropped: [] };
    let src = raw.slice(0, CUSTOM_CSS_MAX).replace(/\/\*[\s\S]*?\*\//g, "").trim();
    if (src.includes("<")) {
        drop("ký tự < không được dùng");
        return { css: "", dropped: [...dropped] };
    }
    // khai báo trần (không có ngoặc nhọn) → bọc vào selector { … }
    if (!src.includes("{"))
        src = `selector{${src}}`;
    let css = "";
    // Tên @keyframes của khối được đổi theo phạm vi để hai khối không ghi đè nhau
    const names = new Map([...src.matchAll(KEYFRAMES)].map((m) => [m[1], `${m[1]}-${hash(scope)}`]));
    const rename = (decl) => (/^(-webkit-)?animation(-name)?:/i.test(decl) && names.size
        ? decl.slice(0, decl.indexOf(":") + 1) + decl.slice(decl.indexOf(":") + 1).split(/([\s,]+)/).map((t) => names.get(t) ?? t).join("") : decl);
    const still = new Set(); // bộ chọn có animation → tắt khi người dùng đặt giảm chuyển động
    const keyframes = (name, body) => {
        const steps = pairs(body).map(([head, decls]) => {
            const list = head.split(",").map((s) => s.trim());
            if (!list.every((s) => STEP.test(s)) || decls.includes("{")) {
                drop("bước của @keyframes chỉ nhận from, to hoặc %");
                return "";
            }
            const ok = cleanDecls(decls, drop);
            return ok.length ? `${list.join(",")}{${ok.join(";")}}` : "";
        }).join("");
        return steps ? `@keyframes ${name}{${steps}}` : "";
    };
    const rule = (selectors, body) => {
        const list = splitTop(selectors, ",").map((s) => s.trim()).filter(Boolean);
        const ok = [];
        for (const s of list) {
            if (!/^selector(?![\w-])/.test(s)) {
                drop("bộ chọn phải bắt đầu bằng selector (chỉ tác động trong khối)");
                continue;
            }
            if (/[{};@\\]|\/\*/.test(s) || s.length > 200) {
                drop("bộ chọn chứa ký tự không được dùng");
                continue;
            }
            ok.push(scope + s.slice("selector".length));
        }
        const decls = cleanDecls(body, drop).map(rename);
        if (decls.some((d) => /^(-webkit-)?animation(-name)?:(?!\s*none)/i.test(d)))
            for (const s of ok)
                still.add(s);
        return ok.length && decls.length ? `${ok.join(",")}{${decls.join(";")}}` : "";
    };
    // đọc tuần tự: [@media (…) {] bộ chọn { khai báo } … [}]
    let i = 0, guard = 0;
    while (i < src.length && guard++ < 400) {
        const open = src.indexOf("{", i);
        if (open < 0)
            break;
        const head = src.slice(i, open).trim();
        if (head.startsWith("@")) {
            const j = closeOf(src, open), inner = src.slice(open + 1, j - 1);
            i = j;
            const kf = /^@(?:-webkit-)?keyframes\s+([a-zA-Z_][\w-]{0,40})$/.exec(head);
            if (kf) {
                css += keyframes(names.get(kf[1]) ?? kf[1], inner);
                continue;
            }
            if (!/^@media\s+[\w\s:(),.\-<>=\d/]+$/i.test(head)) {
                drop(`chỉ nhận @media và @keyframes (đã bỏ ${head.slice(0, 20)})`);
                continue;
            }
            const innerCss = pairs(inner).map(([sel, body]) => rule(sel, body)).join("");
            if (innerCss)
                css += `${head}{${innerCss}}`;
            continue;
        }
        const close = src.indexOf("}", open);
        if (close < 0) {
            drop("thiếu dấu }");
            break;
        }
        css += rule(head, src.slice(open + 1, close));
        i = close + 1;
    }
    if (still.size)
        css += `@media (prefers-reduced-motion:reduce){${[...still].join(",")}{animation:none}}`;
    return { css, dropped: [...dropped] };
}
/** Chuỗi hợp lệ để lưu: cắt dài, bỏ khoảng trắng thừa; rỗng → undefined. (Việc lọc nguy hiểm làm lúc sinh CSS và báo ở trình soạn.) */
export function normalizeCustomCss(v) {
    if (typeof v !== "string")
        return undefined;
    const t = v.replace(/\r/g, "").trim().slice(0, CUSTOM_CSS_MAX);
    return t ? t : undefined;
}
