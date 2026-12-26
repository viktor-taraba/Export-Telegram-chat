/**
 * Геометрія пухнастої ялинки у полі 360 × 400. Форма дерева стала, а рядів іграшок стільки,
 * щоб вони рівномірно вкрили гілки: рік із 365 днів має 28 рядів, кілька днів — один або два.
 */
export const TREE = { width: 360, height: 400, mid: 180, tiers: 7, starY: 32 };
const { mid, tiers } = TREE;
const TOP = 50.6, SPAN = 292;                // висота, на якій висять іграшки
const FULL_ROWS = 28, FULL_DAYS = 365;

const n1 = (v: number): number => Math.round(v * 10) / 10;
export interface Tier { top: number; bottom: number; half: number; }
/** Ярус t (0 — верхній): верхівка, рівень кінців гілок і півширина. */
export const tier = (t: number): Tier => {
    const bottom = 96 + t * 41;
    return { bottom, top: t ? bottom - 58 - t * 4 : 34, half: 40 + t * 16.5 };
};

/** Півширина дерева на висоті y: найширший з ярусів, які там видно. */
export function halfWidth(y: number): number {
    let best = 0;
    for (let t = 0; t < tiers; t++) {
        const { top, bottom, half } = tier(t);
        if (y < top || y > bottom + 2) continue;
        // бічний край ярусу — крива Безьє від верхівки до кінця гілки; шукаємо її точку на висоті y
        let u = 0;
        while (u < 1 && (1 - u) ** 2 * top + 2 * u * (1 - u) * (bottom - 26) + u * u * (bottom - 4) < y) u += 0.02;
        best = Math.max(best, 2 * u * (1 - u) * half * 0.35 + u * u * half);
    }
    return best;
}

export interface Place { x: number; y: number; }
/** Місця для count іграшок у порядку днів: ряд за рядом згори вниз, у ряду зліва направо. */
export function places(count: number): Place[] {
    if (count < 1) return [];
    const rows = Math.max(1, Math.round(FULL_ROWS * Math.sqrt(count / FULL_DAYS))), gap = SPAN / rows, margin = 6 * baubleScale(count) / 0.8;
    const ys = Array.from({ length: rows }, (_, r) => TOP + (r + 0.5) * gap);
    const widths = ys.map(y => Math.max(3, halfWidth(y) - margin));
    const sum = widths.reduce((a, b) => a + b, 0);
    const result: Place[] = [];
    let passed = 0;
    ys.forEach((y, r) => {
        passed += widths[r];
        // у кожному ряду стільки іграшок, яка його частка від загальної ширини, але не менше однієї
        const end = r === rows - 1 ? count : Math.min(count, Math.max(result.length + 1, Math.round(count * passed / sum)));
        const inRow = end - result.length;
        for (let k = 0; k < inRow; k++) {
            const side = inRow > 1 ? k / (inRow - 1) * 2 - 1 : 0;       // -1 лівий край, 1 правий
            result.push({ x: n1(mid + side * widths[r]), y: n1(y + 5 * (1 - side * side) - 2) });
        }
    });
    return result;
}
/** Наскільки більшими малювати іграшки, коли днів мало. */
export const baubleScale = (count: number): number => 0.8 * Math.min(1.8, Math.max(1, Math.sqrt(FULL_DAYS / Math.max(1, count))));

/** Контури одного ярусу: гілка з хвилястим краєм, голки та сніг на кінцях гілок. */
export function branch(t: number): { body: string; needles: string; snow: string } {
    const { top, bottom, half } = tier(t), lobes = 4 + t, step = 2 * half / lobes;
    let body = `M${mid} ${top}Q${n1(mid + half * 0.35)} ${n1(bottom - 26)} ${n1(mid + half)} ${bottom - 4}`, snow = "", needles = "";
    for (let i = 0; i < lobes; i++) {
        const x = mid + half - step * i, next = x - step, middle = (x + next) / 2;
        const inner = 1 - Math.abs(middle - mid) / half;                  // 0 на краю, 1 посередині
        const end = bottom - 4 + 11 * (1 - Math.abs(next - mid) / half);
        body += `Q${n1(middle + step * 0.12)} ${n1(bottom + 9 + 13 * inner)} ${n1(next)} ${n1(end)}`;
        snow += `M${n1(x - step * 0.22)} ${n1(bottom + 3 + 10 * inner)}Q${n1(middle)} ${n1(bottom + 6 + 12 * inner)} ${n1(next + step * 0.22)} ${n1(bottom + 3 + 10 * inner)}`;
    }
    body += `Q${n1(mid - half * 0.35)} ${n1(bottom - 26)} ${mid} ${top}Z`;
    for (let i = 0; i < lobes * 3; i++) {
        const k = (i + 0.5) / (lobes * 3) * 2 - 1, y = bottom + 1 + 9 * (1 - Math.abs(k));
        needles += `M${n1(mid + k * half * 0.45)} ${n1(bottom - 30 + 6 * Math.abs(k))}Q${n1(mid + k * half * 0.7)} ${n1(bottom - 14)} ${n1(mid + k * half * 0.9)} ${n1(y)}`;
    }
    return { body, needles, snow };
}

/** П'ятикутна зірка з центром (x, y). */
export function star(x: number, y: number, radius: number): string {
    return "M" + Array.from({ length: 10 }, (_, i) => {
        const angle = i * Math.PI / 5, r = i % 2 ? radius * 0.45 : radius;
        return `${n1(x + r * Math.sin(angle))} ${n1(y - r * Math.cos(angle))}`;
    }).join("L") + "Z";
}
