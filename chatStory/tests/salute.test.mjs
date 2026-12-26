import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const day = text => S.toDay(text);
const say = (when, author) => ({ id: 1, day: day(when), seconds: 0, author, type: "text", duration: 0, text: "" });
const many = (when, n, author) => Array.from({ length: n }, (_, i) => row(`${when} 10:${String(i % 60).padStart(2, "0")}`, author));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Салют року"); return v; };
/** Залпи: місце, радіус найдовшого променя, кількість променів за кольорами. */
const bursts = v => v.all("circle.core").map(c => {
    const cx = +c.getAttribute("cx"), cy = +c.getAttribute("cy"), rays = {};
    let r = 0;
    v.all("path.sparks").forEach(p => [...p.getAttribute("d").matchAll(/M([\d.-]+) ([\d.-]+)h0/g)].forEach(m => {
        const far = Math.hypot(m[1] - cx, m[2] - cy);
        if (far > 60) return;
        r = Math.max(r, far);
        rays[p.getAttribute("stroke")] = (rays[p.getAttribute("stroke")] || 0) + 1;
    }));
    return { cx, cy, r, rays };
});

test("салют: місяці, межі даних і решта людей", () => {
    const list = S.months([say("2024-02-10", "A"), say("2024-02-29", "B"), say("2024-04-01", "C")], ["A", "B"], 2024, [day("2024-02-10"), day("2024-04-01")]);
    assert.deepEqual(list.slice(0, 5).map(m => [m.size, m.known, m.total, m.counts]), [
        [31, 0, 0, [0, 0, 0]], [29, 20, 2, [1, 1, 0]], [31, 31, 0, [0, 0, 0]], [30, 1, 1, [0, 0, 1]], [31, 0, 0, [0, 0, 0]]]);
});
test("салют: промені діляться за часткою, меншість не зникає", () => {
    assert.deepEqual(S.split([50, 50, 0], 26), [13, 13, 0]);
    assert.deepEqual(S.split([999, 1, 1], 20), [18, 1, 1]);
    assert.deepEqual(S.split([0, 0, 0], 20), [0, 0, 0]);
    assert.deepEqual(S.split([0, 3, 0], 11), [0, 11, 0]);
    for (let a = 0; a < 40; a++) for (let b = 1; b < 40; b += 3) for (let c = 0; c < 9; c += 4) {
        const parts = S.split([a, b, c], 17);
        assert.equal(parts.reduce((x, y) => x + y), 17);
        parts.forEach((p, i) => assert.equal(p > 0, [a, b, c][i] > 0));
    }
});
test("салют: площа залпу пропорційна кількості повідомлень", () => {
    const list = bursts(open([...many("2026-01-05", 40, "A"), ...many("2026-03-05", 10, "B"), ...many("2026-12-31", 1, "B")]));
    assert.equal(list.length, 3);
    assert.ok(Math.abs(list[0].r - 54) < 0.2 && Math.abs(list[1].r - 27) < 0.2);
    assert.deepEqual(list.map(b => Object.keys(b.rays)), [["#d9605a"], ["#3f8fe0"], ["#3f8fe0"]]);
});
test("салют: тихий місяць і місяць поза даними не мають залпу", () => {
    const v = open([...many("2026-02-10", 3, "A"), ...many("2026-04-20", 1, "B")]);
    assert.equal(v.all("circle.core").length, 2);
    assert.equal(v.texts("text.silent").filter(t => t === "без").length, 1);
    assert.equal(v.texts("text.silent").filter(t => t === "поза").length, 9);
    const tips = v.all("circle.column").map(c => v.tip(c));
    assert.deepEqual(tips[0], ["Січень 2026", "Поза даними"]);
    assert.deepEqual(tips[1], ["Лютий 2026", "Повідомлень: 3", "A: 3 (100%)", "B: 0 (0%)", "Неповний місяць, днів із даними: 19 з 28"]);
    assert.deepEqual(tips[2], ["Березень 2026", "Повідомлень: 0"]);
    assert.ok(v.texts().includes("Дані не за весь місяць: лют, кві."));
    assert.ok(v.texts().includes("Найгучніший місяць: лютий, 3 повідомлення"));
});
test("салют: третя людина має свій колір, рядок у підказці й назву в легенді", () => {
    const v = open([...many("2026-05-01", 4, "A"), ...many("2026-05-02", 4, "B"), ...many("2026-05-03", 2, "C")]);
    assert.ok(v.texts(".legend b").includes("інші"));
    assert.deepEqual(bursts(v)[0].rays, { "#d9605a": 11, "#3f8fe0": 10, "#aab8cc": 5 });
    assert.ok(v.tip(v.all("circle.column")[4]).includes("Інші: 2 (20%)"));
});
test("салют: однаково гучні місяці", () => {
    assert.ok(open([...many("2026-05-01", 1, "A"), ...many("2026-07-01", 1, "B")]).texts().includes("Найгучніші місяці: травень, липень, 1 повідомлення"));
    const all = Array.from({ length: 12 }, (_, m) => many(`2026-${String(m + 1).padStart(2, "0")}-01`, 5, "A")).flat();
    assert.ok(open(all).texts().includes("Найгучніших місяців: 12, у кожному 5 повідомлень"));
});
test("салют: залпи не торкаються підписів, один одного й міста", () => {
    const all = Array.from({ length: 12 }, (_, m) => many(`2026-${String(m + 1).padStart(2, "0")}-01`, 5, m % 2 ? "A" : "B")).flat();
    const v = open(all), list = bursts(v), reach = 54 + 3.5;
    const labels = v.all("text.note").filter(t => t.querySelector(".count")).map(t => [+t.getAttribute("x"), +t.getAttribute("y")]);
    const roof = Math.min(...[...v.all("path.walls")[0].getAttribute("d").matchAll(/V([\d.]+)h/g)].map(m => +m[1]));
    assert.equal(labels.length, 12);
    labels.forEach(([, y]) => assert.ok(y + 4 < roof));
    list.forEach((b, i) => {
        assert.ok(b.cy - reach > 28 && b.cx - reach > 0 && b.cx + reach < 800);
        list.slice(i + 1).forEach(o => assert.ok(Math.hypot(b.cx - o.cx, b.cy - o.cy) > 2 * reach));
        labels.forEach(([x, y]) => {        // підпис — прямокутник 90 × 16 над лінією тексту
            const dx = Math.max(0, Math.abs(b.cx - x) - 45), dy = b.cy < y - 13 ? y - 13 - b.cy : Math.max(0, b.cy - y - 4);
            assert.ok(Math.hypot(dx, dy) > reach, `${i}: ${x} ${y}`);
        });
    });
});
