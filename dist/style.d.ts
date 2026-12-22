/**
 * Kiểu dáng của khối (`attrs.style`, mọi khối): khoảng cách, cỡ chữ, màu, viền, ẩn theo khổ màn hình.
 * Giá trị theo khổ: `{ base, tablet, mobile }` (tablet ≤ 1024px, mobile ≤ 640px). Giá trị là preset của theme
 * (`lg`, `primary` → biến CSS `--ecx-spacing-lg`, `--ecx-color-primary`) hoặc giá trị CSS đã kiểm (độ dài, màu).
 * Chỉ nhận giá trị trong danh sách → không chèn được CSS tuỳ ý. Máy chủ chạy cùng quy tắc (ContentFormat.cs).
 */
export declare const BREAKPOINTS: {
    readonly tablet: 1024;
    readonly mobile: 640;
};
export declare const DEVICES: readonly ["base", "tablet", "mobile"];
export type Device = (typeof DEVICES)[number];
export interface TextShadow {
    x: number;
    y: number;
    blur: number;
    color: string;
}
export type Responsive<T> = Partial<Record<Device, T>>;
/** fix20: giá trị một khổ (dạng cũ — hiểu là khổ gốc) hoặc theo khổ `{ base, tablet, mobile }`. */
export type Dev<T> = T | Responsive<T>;
export type Box = string | Partial<Record<"top" | "right" | "bottom" | "left", string>>;
/** Bo góc: một giá trị cho cả 4 góc, hoặc từng góc (1.26). */
export type Corners = string | Partial<Record<"topLeft" | "topRight" | "bottomRight" | "bottomLeft", string>>;
export interface BlockStyle {
    padding?: Responsive<Box>;
    margin?: Responsive<Box>;
    gap?: Responsive<string>;
    width?: Responsive<string>;
    maxWidth?: Responsive<string>;
    minHeight?: Responsive<string>;
    fontFamily?: Dev<string>;
    fontSize?: Responsive<string>;
    lineHeight?: Responsive<number>;
    letterSpacing?: Responsive<string>;
    fontWeight?: Dev<string>;
    fontStyle?: Dev<string>;
    textDecoration?: Dev<string>;
    textTransform?: Dev<string>;
    textAlign?: Responsive<string>;
    /** 1.29: bóng chữ tự chỉnh (px, màu) và chữ xếp dọc. Theo khổ (như cỡ chữ); dạng cũ `{x,y,blur,color}` = khổ gốc. */
    textShadow?: Responsive<TextShadow>;
    writingMode?: "vertical";
    /** 1.31: làm mờ phần nền phía sau khối (kính mờ), px 0–40. */
    backdropBlur?: string;
    color?: {
        text?: Dev<string>;
        background?: Dev<string>;
    };
    /** `width`: một giá trị hoặc từng cạnh (1.26). */
    border?: {
        width?: Dev<Box>;
        style?: Dev<string>;
        color?: Dev<string>;
    };
    radius?: Dev<Corners>;
    hide?: Array<"desktop" | "tablet" | "mobile">;
    /** Bố cục khối chứa (1.15): xếp ngang/dọc (flex) hoặc lưới — khối con xếp theo đây. */
    layout?: BlockLayout;
    /** Nền chuyển màu (1.15): preset của theme (`brand` → --ecx-gradient-brand) hoặc linear/radial-gradient đã kiểm. */
    gradient?: Dev<string>;
    /** Chữ chuyển màu (1.26): như `gradient`, tô lên nét chữ. */
    textGradient?: Dev<string>;
    /** Màu liên kết bên trong khối và khi rê (1.26). */
    link?: {
        color?: Dev<string>;
        hover?: Dev<string>;
    };
    /** Đổ bóng (1.15): preset (`sm` `md` `lg` `xl` có sẵn, theme thêm) hoặc `none`. */
    shadow?: Dev<string>;
    /** Tỉ lệ khung (1.15). */
    aspectRatio?: string;
    /** Ghim khi cuộn (1.15): `{ type: "sticky", top }`. */
    position?: {
        type: "sticky";
        top?: string;
    };
    /** 1.31: định vị tuỳ ý — relative / absolute / fixed với khoảng lệch trên / phải / dưới / trái theo khổ. Absolute: khối cha tự thành `position:relative`. */
    place?: {
        type: "relative" | "absolute" | "fixed";
        top?: Responsive<string>;
        right?: Responsive<string>;
        bottom?: Responsive<string>;
        left?: Responsive<string>;
    };
    /** 1.31: biến đổi — xoay (độ), phóng, nghiêng (độ), dịch (độ dài), điểm gốc; theo khổ (khổ nhỏ kế thừa khổ lớn). */
    transform?: {
        rotate?: Responsive<number>;
        scale?: Responsive<number>;
        skewX?: Responsive<number>;
        skewY?: Responsive<number>;
        x?: Responsive<string>;
        y?: Responsive<string>;
        origin?: string;
    };
    /** Khi rê chuột (1.15): màu chữ / nền / viền, bóng, nhấc lên. */
    hover?: {
        color?: {
            text?: Dev<string>;
            background?: Dev<string>;
        };
        border?: {
            color?: Dev<string>;
        };
        shadow?: Dev<string>;
        lift?: Dev<boolean>;
    };
    /** Chuyển động (1.16): hiệu ứng khi cuộn tới (`in`) và khi rê chuột (`hover`). */
    motion?: BlockMotion;
    /** Ảnh nền (1.22): ảnh theo khổ màn hình, cách phủ, điểm lấy nét, lặp, cố định khi cuộn, lớp phủ màu. */
    background?: BlockBackground;
    /** Cấu trúc (1.27): lớp xếp chồng (`z-index`, -1…9999), hệ số giãn trong hàng flex (0…10), thứ tự trong khối cha theo khổ (-10…10 — vd đảo cột trên điện thoại). */
    zIndex?: number;
    grow?: number;
    order?: Responsive<number>;
    /** 1.30: lịch hiển thị — website chỉ vẽ khối khi `now` nằm trong [from, until) (ISO UTC). Trình soạn vẫn thấy khối để sửa. */
    schedule?: {
        from?: string;
        until?: string;
    };
    /** Ai thấy khối: chỉ khách (chưa đăng nhập) hoặc chỉ thành viên đã đăng nhập; bỏ trống = mọi người. Chỉ ẩn trên trình duyệt. */
    audience?: "guest" | "user";
    /** 1.30: CSS riêng của khối (viết với `selector`, lọc an toàn khi sinh CSS) — xem custom-css.ts. */
    customCss?: string;
    /** Thuộc tính CSS bị theme ép (`!important`, `#id`…): kiểu của khối (cả các phần) ở đúng thuộc tính này được sinh mạnh hơn theme. */
    force?: string[];
    /** 1.29: đường chia trên / dưới khối (hình tự vẽ, tô màu của khối kế bên). */
    divider?: {
        top?: BlockDivider;
        bottom?: BlockDivider;
    };
}
/** Thuộc tính được phép ép; chuyển động (`transform`, `animation`) không có ở đây vì !important sẽ tắt hiệu ứng. */
export declare const FORCE_PROPS: string[];
/** Bản mạnh hơn mọi quy tắc theme của CSS đã sinh cho class `cls`, chỉ gồm các thuộc tính trong `props`; giữ media và :hover. */
export declare function forceCss(css: string, cls: string, props: readonly string[] | undefined): string;
export declare const DIVIDER_SHAPES: readonly ["wave", "curve", "tilt", "triangle", "zigzag", "arrow", "stairs", "ripple", "mountains"];
export interface BlockDivider {
    shape: (typeof DIVIDER_SHAPES)[number];
    color: string; /** px, 10–300 (mặc định 80) */
    height?: number; /** lật ngang */
    flip?: true;
}
/**
 * Ảnh nền của khối (1.22). Ảnh: đường dẫn trong site (`/uploads/…`) hoặc https, theo khổ (điện thoại dùng ảnh khác được).
 * Nền chuyển màu (`gradient`) nếu có được phủ lên trên ảnh. `overlay`: màu phủ giữa ảnh và nội dung (độ mờ 0–100, mặc định 50).
 */
export interface BlockBackground {
    /** 1.29: màu nền riêng theo khổ (tablet / điện thoại); màu của máy tính vẫn ở `style.color.background`. */
    color?: Responsive<string>;
    image?: Responsive<string>;
    /** Cỡ thực của ảnh nền máy tính (`url 300w, url 768w, …`, ghi lúc chọn ảnh từ thư viện) → sinh mốc @media chọn file vừa đủ màn hình. */
    imageSet?: string;
    size?: Responsive<"cover" | "contain" | "auto">;
    /** Điểm lấy nét "x% y%" (0–100). */
    position?: Responsive<string>;
    repeat?: true;
    fixed?: true;
    /** 1.31: video nền (mp4 / webm / ogg; đường dẫn trong site hoặc https) — tự phát, tắt tiếng, lặp, nằm dưới nội dung. */
    video?: string;
    overlay?: string;
    overlayOpacity?: number;
    /** 1.28: lớp phủ chuyển màu / ảnh (xếp trên màu phủ) và kiểu hoà trộn với nền (mix-blend-mode). */
    overlayGradient?: string;
    overlayImage?: string;
    overlayBlend?: string;
    /** 1.32: hiệu ứng riêng cho ẢNH nền (độ mờ 0–100, làm mờ px, hoà trộn với màu nền) — vẽ bằng lớp ::before dưới nội dung. */
    imageOpacity?: number;
    imageBlur?: number;
    imageBlend?: string;
}
export declare const OVERLAY_BLENDS: readonly ["multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "difference", "exclusion", "hue", "saturation", "color", "luminosity"];
/**
 * Chuyển động của khối (1.16). `in` là mã hiệu ứng: hiệu ứng lõi (`MOTION_IN`) hoặc của plugin (CSS `@keyframes ecx-in-<mã>`);
 * mã lạ vẫn được giữ — khối hiện bình thường nếu website không có keyframes đó. `stagger`: hiệu ứng áp cho từng khối con, lần lượt.
 */
export interface BlockMotion {
    in?: string;
    duration?: "fast" | "normal" | "slow";
    /** Thời gian chạy tuỳ chỉnh (ms), 100–5000; có thì thay cho `duration`. */
    durationMs?: number;
    /** Độ trễ (ms), 0–3000. */
    delay?: number;
    /** Chạy lại mỗi lần cuộn tới (mặc định: một lần). */
    repeat?: true;
    stagger?: true;
    /** Khoảng cách giữa hai khối con liên tiếp khi `stagger` (ms), 10–1000; mặc định 80. */
    staggerStep?: number;
    hover?: (typeof MOTION_HOVER)[number];
    ease?: (typeof MOTION_EASE)[number];
    /** Chuyển động lặp liên tục (nổi, đập, xoay, lắc). */
    loop?: (typeof MOTION_LOOP)[number];
    /** Thị sai khi cuộn (trình duyệt hỗ trợ scroll-driven animation; còn lại đứng yên). */
    parallax?: (typeof MOTION_PARALLAX)[number];
}
/** Bố cục của khối chứa. Không có `type` = luồng thường (khối con xếp dọc như văn bản). */
export interface BlockLayout {
    type: "flex" | "grid";
    /** flex: hàng ngang (row) hoặc xếp dọc (column). */
    direction?: Responsive<"row" | "column" | "row-reverse" | "column-reverse">;
    justify?: Responsive<"start" | "center" | "end" | "between" | "around" | "evenly">;
    align?: Responsive<"start" | "center" | "end" | "stretch">;
    /** flex: cho xuống dòng khi hết chỗ (mặc định có). */
    wrap?: boolean;
    /** grid: số cột (1–12) theo khổ. */
    columns?: Responsive<number>;
    /** grid: không đặt số cột → tự chia cột, mỗi cột tối thiểu bằng này. */
    minColumnWidth?: string;
}
/** Hiệu ứng khi cuộn tới có sẵn ở lõi (keyframes `ecx-in-<mã>` trong style.css). Plugin thêm mã khác. */
export declare const MOTION_IN: readonly ["fade", "slide-up", "slide-down", "slide-left", "slide-right", "zoom-in", "zoom-out", "blur-in", "flip-x", "flip-y", "rotate-in", "bounce-in", "reveal-up", "reveal-left"];
/** 1.31: nhịp chạy (easing) của hiệu ứng vào, hiệu ứng lặp liên tục và thị sai (parallax) khi cuộn. */
export declare const MOTION_EASE: readonly ["smooth", "snappy", "bounce", "linear"];
export declare const MOTION_LOOP: readonly ["float", "pulse", "spin", "swing"];
export declare const MOTION_PARALLAX: readonly ["slow", "fast", "reverse"];
/** Hiệu ứng khi rê chuột có sẵn ở lõi. */
export declare const MOTION_HOVER: readonly ["lift", "grow", "brighten", "glow", "rotate", "tilt", "gray", "shrink"];
/** Gradient: preset hoặc linear/radial-gradient(hướng?, 2–6 điểm màu hex/rgb/hsl kèm %) — dạng chuẩn hoá khoảng trắng. */
export declare function normalizeGradient(v: unknown): string | undefined;
/** Video nền của khối (từ style.background.video đã chuẩn hoá); không có → null. */
export declare function blockBgVideo(style: unknown): string | null;
export declare const PLACE_TYPES: readonly ["relative", "absolute", "fixed"];
export declare const TRANSFORM_ORIGINS: readonly ["top left", "top", "top right", "left", "center", "right", "bottom left", "bottom", "bottom right"];
export declare const DIVIDER_PATHS: Record<BlockDivider["shape"], string>;
/** Giá trị theo khổ `{base,tablet,mobile}` (khác các đối tượng khác: cạnh, góc, nhóm…). */
export declare const isDeviceMap: (v: unknown) => v is Responsive<unknown>;
/** Giá trị RIÊNG của một khổ (không kế thừa); giá trị đơn = khổ gốc. */
export declare function deviceValue<T>(v: Dev<T> | undefined, d: Device): T | undefined;
/** Giá trị hiệu lực của một khổ: điện thoại kế thừa máy tính bảng kế thừa máy tính. */
export declare function effectiveValue<T>(v: Dev<T> | undefined, d: Device): T | undefined;
/** Ghi (hoặc xoá, khi x rỗng) giá trị của một khổ; còn mỗi khổ gốc thì trả lại giá trị đơn (dạng gọn). */
export declare function withDevice<T>(v: Dev<T> | undefined, d: Device, x: T | undefined | null): Dev<T> | undefined;
/** Chuẩn hoá `attrs.style`: giữ đúng thứ tự khoá, bỏ giá trị không hợp lệ. Rỗng → undefined. */
export declare function normalizeStyle(v: unknown): BlockStyle | undefined;
/** Độ dài / preset khoảng cách hợp lệ → giá trị CSS (preset thành biến); không hợp lệ → undefined. Dùng cho thuộc tính khối như chiều cao khoảng trống. */
export declare function spacingValue(v: unknown): string | undefined;
/** Màu hợp lệ (hex/rgb/hsl hoặc preset) → giá trị CSS; không hợp lệ → undefined. */
export declare function colorCss(v: unknown): string | undefined;
/**
 * CSS chuyển động của một khối (chỉ cho class riêng của khối — Global Styles không dùng, vì trạng thái ẩn cần class `ecx-in` + `is-in`).
 * Hiệu ứng cuộn: trạng thái ẩn chỉ áp khi `html.ecx-js` (script observer đã chạy) VÀ phần tử có class `ecx-in` → không có JS
 * hoặc renderer cũ không gắn class thì nội dung vẫn hiện;
 * `is-in` do script đặt khi khối vào màn hình. `animation-fill-mode: backwards` để sau khi chạy xong khối trả về trạng thái tự nhiên.
 */
export declare function motionCss(style: BlockStyle, cls: string): string;
/** Class thêm vào phần tử của khối để script observer tìm thấy (`ecx-in`, `ecx-in-repeat`); không có hiệu ứng cuộn → "". */
export declare function motionClasses(style: BlockStyle | null | undefined): string;
/** Tên class ổn định theo nội dung style (cùng kiểu dáng → cùng class). */
export declare function styleClass(style: BlockStyle): string;
/** CSS của một kiểu dáng: `.cls.cls{…}` + media query cho tablet / mobile + ẩn theo khổ + :hover. Rỗng → "". */
export declare function styleCss(style: BlockStyle, cls?: string): string;
/**
 * CSS của một kiểu dáng cho bộ chọn bất kỳ (danh sách cách nhau dấu phẩy) — dùng cho kiểu của từng khối và Global Styles
 * (kiểu mặc định theo loại khối / phần tử). Bộ chọn do mã gọi đưa vào, không lấy từ dữ liệu người dùng.
 */
export declare function ruleCss(selector: string, style: BlockStyle, strongHover?: boolean): string;
/**
 * Hàng bảng (<tr>): CSS bỏ qua padding của hàng → chuyển xuống các ô (trên/dưới mọi ô, trái ô đầu, phải ô cuối).
 * Chỉ gọi cho khối tableRow (trình soạn + website), cạnh styleCss. Độ ưu tiên (0,1,1) — thấp hơn kiểu riêng của ô (.c.c),
 * nên padding riêng của ô luôn thắng bất kể thứ tự CSS; cao hơn CSS bảng kiểu `table td` của theme.
 */
export declare function tableRowCss(style: BlockStyle, cls?: string): string;
/** Gom CSS cho cả một cây nội dung: trả về css (mỗi class một lần) — website và trình soạn dùng chung. */
export declare function collectStyles(styles: Iterable<BlockStyle>): string;
/** Biến thể kiểu (`blockStyle`): tên preset → class `ecx-is-<tên>`. */
export declare function normalizeBlockStyleName(v: unknown): string | undefined;
/** Neo (`anchor`) → id của phần tử. */
export declare function normalizeAnchor(v: unknown): string | undefined;
/** Class CSS riêng (`className`): tối đa 5 class hợp lệ, cách nhau bởi dấu cách. */
export declare function normalizeClassName(v: unknown): string | undefined;
/** Biến thể có sẵn của lõi (CSS trong style.css); theme thêm bằng theme.json › blockStyles. */
export declare const CORE_BLOCK_STYLES: Record<string, string[]>;
export interface StylePresets {
    colors?: Record<string, string>;
    fontSizes?: Record<string, string>;
    spacing?: Record<string, string>;
    fonts?: Record<string, string>;
    /** 1.15: nền chuyển màu (linear/radial-gradient đã kiểm) → --ecx-gradient-*. */
    gradients?: Record<string, string>;
    /** 1.15: đổ bóng (tối đa 3 lớp "x y blur spread? màu") → --ecx-shadow-*. */
    shadows?: Record<string, string>;
    /** 1.15 Global Styles: kiểu mặc định theo loại khối (paragraph, heading, button, group…). */
    blocks?: Record<string, BlockStyle>;
    /** 1.15 Global Styles: kiểu mặc định theo phần tử (link, button, heading, h1–h6, caption). */
    elements?: Record<string, BlockStyle>;
    /** 1.20: bề rộng cột chữ và khối "rộng" → --ecx-content-width / --ecx-wide-width (khối align wide/full dùng). */
    layout?: {
        contentWidth?: string;
        wideWidth?: string;
    };
}
/** Bộ chọn của khối lõi trên website (markup của renderer) — Global Styles theo loại khối. */
export declare const BLOCK_SELECTORS: Record<string, string>;
/** Bộ chọn của phần tử — Global Styles theo phần tử. */
export declare const ELEMENT_SELECTORS: Record<string, string>;
/** Chuẩn hoá preset: tên preset hợp lệ, giá trị đã kiểm (màu hex/rgb/hsl, độ dài hoặc clamp(), danh sách phông không có ; { }). */
export declare function normalizePresets(v: unknown): StylePresets;
/** Gộp preset theo thứ tự (sau đè trước): theme → bản sửa của quản trị viên. */
export declare function mergePresets(...list: unknown[]): StylePresets;
/** Biến CSS của preset: `--ecx-color-*`, `--ecx-font-size-*`, `--ecx-spacing-*`, `--ecx-font-family-*`. */
export declare function presetCss(presets: unknown, selector?: string): string;
/** Khối có đang trong lịch hiển thị không (không đặt lịch → luôn hiện). Hết hạn = `until` đã qua; chưa tới = `from` chưa tới. */
export declare function scheduleVisible(style: BlockStyle | undefined, now?: number): boolean;
