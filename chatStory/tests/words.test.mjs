import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import harness from "./harness.cjs";
const { create, row, dom } = harness;

let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.classList.contains("body") ? place[i] : 0; } }));
const rows = Array.from({ length: 200 }, (_, i) => row(`2026-0${1 + i % 9}-10 10:${10 + i % 50}`, i % 2 ? "Оля" : "Тарас", "text", "доброго ранку"));
const open = size => { place = size; const v = create(); v.update(rows); v.click("Книга"); return v; };
/** Прямокутник слова з урахуванням нахилу; ширина літери та сама, що в коді. */
const box = node => {
    const font = parseFloat(node.style.fontSize), text = node.querySelector("b").textContent, w = text.length * 0.68 * font, h = 1.4 * font;
    const turn = Math.abs(parseFloat(node.style.transform.slice(7))) * Math.PI / 180, x = parseFloat(node.style.left), y = parseFloat(node.style.top);
    const dx = (w * Math.cos(turn) + h * Math.sin(turn) - w) / 2, dy = (w * Math.sin(turn) + h * Math.cos(turn) - h) / 2;
    return { text, font, x0: x - dx, x1: x + w + dx, y0: y - dy, y1: y + h + dy };
};
const SIZES = [[1380, 520], [1260, 500], [1900, 800], [2400, 500], [1000, 480], [740, 560], [740, 900], [380, 700], [560, 900]];

test("слова: не заходять на книгу та пояснення й лишаються в межах екрана", () => {
    for (const [w, h] of SIZES) {
        const boxes = open([w, h]).all(".word").map(box), z = Math.min(w / 800, h / 470), left = (w - 800 * z) / 2, top = (h - 470 * z) / 2;
        assert.ok(boxes.length >= 6, `${w} × ${h}: слів ${boxes.length}`);
        for (const b of boxes) {
            const where = `${w} × ${h}, ${b.text}: ${JSON.stringify(b)}`;
            assert.ok(b.x0 >= 0 && b.x1 <= w && b.y0 >= 0 && b.y1 <= h, "за краєм, " + where);
            assert.ok(b.x1 < left + 40 * z || b.x0 > left + 760 * z || b.y1 < top + 30 * z || b.y0 > top + 466 * z, "на книзі, " + where);
            assert.ok(b.font >= 14 && b.font <= 44, where);
        }
    }
});
test("слова: ті, що стоять водночас, не накладаються, і жодне не повторюється", () => {
    for (const size of SIZES) {
        const boxes = open(size).all(".word").map(box);
        assert.equal(new Set(boxes.map(b => b.text)).size, boxes.length);
        const v = open(size), nodes = v.all(".word"), from = nodes.map(n => parseFloat(n.style.getPropertyValue("--from")));
        nodes.forEach((a, i) => nodes.slice(0, i).forEach((b, j) => {
            const gap = Math.abs(from[i] - from[j]) % 36, apart = Math.min(gap, 36 - gap);
            if (apart >= 36 * 0.32) return;                    // перше розтануло раніше, ніж друге почалося
            const [p, q] = [box(a), box(b)];
            assert.ok(p.x1 <= q.x0 || q.x1 <= p.x0 || p.y1 <= q.y0 || q.y1 <= p.y0, `${size}: ${p.text} і ${q.text}`);
        }));
    }
});
test("слова: де місця немає або розмір невідомий, їх немає", () => {
    for (const size of [[800, 470], [420, 250], [0, 0]]) assert.equal(open(size).all(".word").length, 0, String(size));
});
test("слова: після зміни розміру стають на нові місця, а книга не перемальовується", () => {
    const v = open([1380, 520]), book = v.all(".body > svg")[0], first = v.all(".word")[0], spots = () => v.all(".word").map(n => n.style.left).join();
    const before = spots();
    v.update(rows, { type: 4 });
    assert.equal(v.all(".word")[0], first);                     // той самий розмір: анімація не починається спочатку
    place = [740, 900]; v.update(rows, { type: 4 });
    assert.notEqual(spots(), before);
    assert.equal(v.all(".body > svg")[0], book);
});
test("слова: лише на «Книзі», під малюнком, без реакції на курсор; без руху стоять нерухомо", () => {
    const v = open([1380, 520]);
    assert.ok(v.all(".body.desk > .words").length === 1);
    v.click("Годинник");
    assert.equal(v.all(".words").length, 0);
    v.update(rows, { type: 4 });
    const less = fs.readFileSync(new URL("../style/visual.less", import.meta.url), "utf8");
    assert.match(less, /\.desk \{ position: relative; z-index: 0; \}\s*\.words \{[^}]*z-index: -1;[^}]*pointer-events: none/);
    assert.match(less, /prefers-reduced-motion: reduce\) \{ \.word b \{ animation: none/);
});
