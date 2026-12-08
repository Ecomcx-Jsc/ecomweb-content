/**
 * Ảnh nền responsive: từ danh sách cỡ THỰC của ảnh (`url 300w, url 768w, …`) sinh các mốc `@media` theo độ rộng màn hình.
 * Không biết trước tên hay số cỡ: thêm / bớt cỡ trong thư viện thì danh sách đổi theo, mốc tự đổi theo. Ảnh gốc luôn là cỡ lớn nhất nên không bao giờ trống.
 */
export type BgCandidate = { url: string; w: number };
export type BgImageSet = { base: string; rules: { query: string; url: string }[] };

const MAX_CANDIDATES = 16;

export function parseImageSet(set: string | undefined): BgCandidate[] {
  if (!set) return [];
  const seen = new Set<number>();
  return set.split(",").map((p) => p.trim().split(/\s+/)).map(([url, w]) => ({ url: url ?? "", w: parseInt(w ?? "", 10) }))
    .filter((c) => c.url && Number.isFinite(c.w) && c.w > 0 && !seen.has(c.w) && !!seen.add(c.w))
    .sort((a, b) => a.w - b.w).slice(-MAX_CANDIDATES);
}

/**
 * Cỡ i phục vụ màn hình rộng trong (w[i-1], w[i]]: mobile-first, từ `min-width: w[i-1]+1`. Màn 2x cần ảnh rộng gấp đôi nên mốc dịch một nửa.
 * `fallback` = ảnh gốc: nếu danh sách không chứa nó thì thêm làm cỡ lớn nhất. Không có danh sách → chỉ một url.
 */
export function bgImageSet(set: string | undefined, fallback: string): BgImageSet {
  const c = parseImageSet(set);
  if (c.length === 0) return { base: fallback, rules: [] };
  if (!c.some((x) => x.url === fallback)) c.push({ url: fallback, w: Number.MAX_SAFE_INTEGER });
  const rules: BgImageSet["rules"] = [];
  for (let i = 1; i < c.length; i++) rules.push({ query: `(min-width:${c[i - 1].w + 1}px)`, url: c[i].url });
  for (let i = 1; i < c.length; i++) rules.push({ query: `(min-width:${Math.floor(c[i - 1].w / 2) + 1}px) and (min-resolution:2dppx)`, url: c[i].url });
  return { base: c[0].url, rules };
}
