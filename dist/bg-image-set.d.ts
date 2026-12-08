/**
 * Ảnh nền responsive: từ danh sách cỡ THỰC của ảnh (`url 300w, url 768w, …`) sinh các mốc `@media` theo độ rộng màn hình.
 * Không biết trước tên hay số cỡ: thêm / bớt cỡ trong thư viện thì danh sách đổi theo, mốc tự đổi theo. Ảnh gốc luôn là cỡ lớn nhất nên không bao giờ trống.
 */
export type BgCandidate = {
    url: string;
    w: number;
};
export type BgImageSet = {
    base: string;
    rules: {
        query: string;
        url: string;
    }[];
};
export declare function parseImageSet(set: string | undefined): BgCandidate[];
/**
 * Cỡ i phục vụ màn hình rộng trong (w[i-1], w[i]]: mobile-first, từ `min-width: w[i-1]+1`. Màn 2x cần ảnh rộng gấp đôi nên mốc dịch một nửa.
 * `fallback` = ảnh gốc: nếu danh sách không chứa nó thì thêm làm cỡ lớn nhất. Không có danh sách → chỉ một url.
 */
export declare function bgImageSet(set: string | undefined, fallback: string): BgImageSet;
