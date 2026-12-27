import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row, dom } = harness;

/** Скільки місця Power BI дав під малюнок; jsdom сам нічого не вимірює. */
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.classList.contains("body") ? place[i] : 0; } }));
const two = n => String(n).padStart(2, "0"), rows = [];
for (let i = 0; i < 3000; i++) rows.push(row(`${2025 + i % 2}-${two(1 + i % 12)}-${two(1 + i % 28)} ${two(i % 24)}:${two(i % 60)}`,
    i % 3 ? "Оля" : "Тарас", i % 9 ? "text" : "voice_message", "так", i % 9 ? null : 5 + i % 70));
const FULL = ["Зоряне небо", "Річка розмови", "Рік до року", "Північне сяйво", "Гори в тумані", "Озеро", "Метеорний дощ"], WIDE = [...FULL, "Салют року"];
const box = v => v.all(".body > svg")[0].getAttribute("viewBox").split(" ").map(Number);
const xs = v => v.all(".body > svg text").map(n => +n.getAttribute("x"));

test("ширина: малюнок має пропорції місця, тож порожніх боків немає", () => {
    for (place of [[1380, 520], [1900, 800], [2400, 500], [1000, 575]]) for (const name of WIDE) {
        const v = create(); v.update(rows); v.click(name);
        const [, , w, h] = box(v);
        assert.ok(Math.abs(w / h - place[0] / place[1]) < 0.002, `${name} ${place}: ${w} × ${h}`);
        xs(v).forEach(x => assert.ok(x > 0 && x < w, `${name}: підпис на ${x}`));
        assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
    }
});
test("ширина: сам графік доходить до країв, а не лише тло", () => {
    place = [1380, 520];
    for (const name of FULL) {
        const v = create(); v.update(rows); v.click(name);
        const areas = v.all(".body > svg rect.column, .body > svg rect.sheet").map(r => [+r.getAttribute("x"), +r.getAttribute("x") + +r.getAttribute("width")]);
        assert.ok(Math.min(...areas.map(a => a[0])) <= 112 && Math.max(...areas.map(a => a[1])) >= box(v)[2] - 61, name);
    }
});
test("ширина: на вузькому місці полотно не вужче за 800, без розмірів теж", () => {
    for (place of [[740, 560], [500, 900], [0, 0]]) for (const name of WIDE) {
        const v = create(); v.update(rows); v.click(name);
        assert.equal(box(v)[2], 800);
    }
});
test("ширина: зміна розміру перемальовує широкий екран, той самий розмір — ні", () => {
    place = [1380, 520];
    const v = create(); v.update(rows); v.click("Озеро");
    const before = v.all(".body > svg")[0];
    v.update(rows, { type: 4 });
    assert.equal(v.all(".body > svg")[0], before);
    place = [1900, 520]; v.update(rows, { type: 4 });
    assert.notEqual(v.all(".body > svg")[0], before);
    assert.ok(box(v)[2] > 1700);
    v.click("Книга");
    const book = v.all(".body > svg")[0];
    place = [900, 520]; v.update(rows, { type: 4 });
    assert.equal(v.all(".body > svg")[0], book);
});
test("ширина: салют ширший, ніж був, залпи в межах екрана", () => {
    place = [1380, 520];
    const v = create(); v.update(rows); v.click("Салют року");
    const cx = v.all("circle.column").map(c => +c.getAttribute("cx")), w = box(v)[2];
    assert.equal(cx.length, 12);
    assert.ok((Math.max(...cx) - Math.min(...cx)) / w > 0.7);
    cx.forEach(x => assert.ok(x > 80 && x < w - 80));
});
