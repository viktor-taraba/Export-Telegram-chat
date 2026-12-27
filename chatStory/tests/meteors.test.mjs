import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row, dom } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Метеорний дощ"); return v; };
const voice = (when, author, seconds, type = "voice_message") => row(when, author, type, "", seconds);
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
/** Голови метеорів: [дні від початку року, години від 05:00]. */
const heads = (v, size = 365) => v.all("path.heads").flatMap(p => [...p.getAttribute("d").matchAll(/M([\d.-]+) ([\d.-]+)h0/g)])
    .map(h => [+((h[1] - 58) / 722 * size).toFixed(1), +((h[2] - 76) / 316 * 24).toFixed(1)]).sort((a, b) => a[0] - b[0]);
/** Довжина хвоста: від голови (перший відрізок) до кінця останнього. */
const tails = (v, kind) => {
    const parts = v.all("path.trail." + kind).map(p => [...p.getAttribute("d").matchAll(/M([\d.-]+) ([\d.-]+)L([\d.-]+) ([\d.-]+)/g)].map(q => q.slice(1).map(Number)));
    const end = parts[0], start = parts[parts.length - 1];
    return start.map((s, i) => Math.hypot(end[i][2] - s[0], end[i][3] - s[1]));
};
const point = (v, x, y) => {
    const sheet = v.all("rect.sheet")[0];
    sheet.getBoundingClientRect = () => ({ left: 58, top: 76, width: 722, height: 316 });
    sheet.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: x, clientY: y }));
    return [...v.visual.tooltip.childNodes].map(n => n.textContent);
};

test("метеори: один на голосове, ніч після півночі внизу, інші типи не рахуються", () => {
    const v = open([voice("2026-01-01 05:00", "A", 10), voice("2026-01-11 17:00", "B", 10), voice("2026-01-21 00:00", "A", 20), voice("2026-01-31 04:59", "B", 10),
        voice("2026-02-01 10:00", "A", 50, "video_message"), voice("2026-02-02 10:00", "A", null), row("2026-02-03 10:00", "B")]);
    assert.deepEqual(heads(v), [[0.2, 0], [10.7, 12], [20, 19], [30.2, 24]]);
    assert.ok(v.texts().includes("Голосових: 4, разом 50 с") && v.texts().includes("A 2, B 2"));
    clean(v);
});
test("метеори: хвіст росте як корінь із тривалості, найдовше золоте й підписане", () => {
    const v = open([voice("2026-03-01 12:00", "A", 100), voice("2026-04-01 12:00", "A", 25), voice("2026-08-08 21:00", "B", 400), voice("2026-09-01 12:00", "B", 1)]);
    const [record] = tails(v, "longest"), [first, second] = tails(v, "by0"), [tiny] = tails(v, "by1");
    assert.ok(Math.abs(record / first - 2) < 0.02 && Math.abs(record / second - 4) < 0.05);
    assert.ok(tiny > 7 && tiny < 9);                         // найкоротші не зникають
    assert.ok(v.texts("text.longest").includes("6 хв 40 с, 8 серпня"));
    assert.equal(v.all("path.trail.longest").length, 6);
});
test("метеори: підказка бере найближчий метеор, а в порожньому місці — день", () => {
    const v = open([voice("2026-01-01 12:00", "A", 30), voice("2026-07-02 17:00", "B", 64), voice("2026-07-02 17:30", "A", 30), row("2026-12-30 10:00", "A")]);
    const x = 58 + 722 * (182 + 17 / 24) / 365, y = 76 + 158;
    assert.deepEqual(point(v, x, y), ["B", "2 лип 2026, 17:00", "Тривалість: 1 хв 4 с"]);
    assert.deepEqual(point(v, x + 0.86 * 60, y - 0.5 * 60), ["B", "2 лип 2026, 17:00", "Тривалість: 1 хв 4 с"]);      // хвіст теж спрацьовує
    assert.deepEqual(point(v, x, 385), ["2 лип 2026", "Голосових за день: 2, разом 1 хв 34 с"]);
    assert.deepEqual(point(v, 58 + 722 * 90.5 / 365, 385), ["1 кві 2026", "Голосових немає"]);
    assert.deepEqual(point(v, 779.9, 385), ["31 гру 2026", "Поза даними"]);
});
test("метеори: тисячі голосових — небагато вузлів і дрібніші метеори", () => {
    const rows = Array.from({ length: 4000 }, (_, i) => voice(`2026-${String(1 + i % 12).padStart(2, "0")}-${String(1 + i % 28).padStart(2, "0")} ${String(i % 24).padStart(2, "0")}:10`, i % 3 ? "A" : "B", 5 + i % 90));
    const v = open(rows), few = open(rows.slice(0, 50));
    assert.equal(heads(v).length, 4000);
    assert.ok(v.all("svg *").length < 100);
    assert.ok(tails(v, "longest")[0] < 0.5 * tails(few, "longest")[0]);
    clean(v);
});
test("метеори: рік без голосових, третя людина, один автор, високосний рік", () => {
    const none = open([row("2026-01-01 10:00", "A"), voice("2025-05-01 10:00", "B", 5)]);
    assert.ok(none.texts().includes("Голосових за 2026 рік немає, небо спокійне"));
    assert.equal(none.all("path.trail").length, 0);
    assert.deepEqual(point(none, 58.5, 385), ["1 січ 2026", "Голосових немає"]);
    clean(none);
    const third = open([voice("2024-02-29 05:00", "A", 9), voice("2024-02-29 06:00", "A", 5), voice("2024-03-01 05:00", "B", 5), voice("2024-03-01 06:00", "B", 5), voice("2024-12-31 05:00", "C", 5)]);
    assert.deepEqual(heads(third, 366).map(h => Math.floor(h[0])), [59, 59, 60, 60, 365]);
    assert.ok(third.texts().includes("A 2, B 2, інші 1"));
    assert.ok(third.all(".legend b").some(b => b.textContent === "інші"));
    const one = open([voice("2026-05-05 10:00", "A", 7)]);
    assert.ok(one.texts().includes("Голосових: 1, разом 7 с") && one.texts("text.longest").includes("7 с, 5 травня"));
    clean(one);
});
