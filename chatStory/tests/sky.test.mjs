import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Зоряне небо"); return v; };
/** Усі зірки: [x, y, колір]. */
const stars = v => v.all("path.stars").flatMap(p =>
    [...p.getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)h0/g)].map(m => [+m[1], +m[2], p.getAttribute("stroke")]));
/** Підказка стовпчика дня n (від 0) о годині hour. */
const tipAt = (v, n, hour) => {
    const column = v.all("rect.column")[n];
    column.getBoundingClientRect = () => ({ top: 5 - (hour + 0.5) * 10, height: 240 });      // harness ставить курсор у y = 5
    return v.tip(column);
};

test("небо: лічильник за день і годину, решта людей окремо", () => {
    const say = (day, seconds, author) => ({ id: 1, day, seconds, author, type: "text", duration: 0, text: "" });
    const cells = S.hourCells([say(10, 0, "A"), say(10, 3599, "B"), say(10, 3600, "A"), say(10, 86399, "C")], ["A", "B"]);
    assert.deepEqual([...cells], [[240, [1, 1, 0]], [241, [1, 0, 0]], [263, [0, 0, 1]]]);
});
test("небо: кожне повідомлення є зіркою на своєму місці", () => {
    const v = open([row("2026-01-01 00:00", "A"), row("2026-07-02 12:00", "B"), row("2026-12-31 23:59:59", "A")]);
    const [first, middle, last] = stars(v).sort((a, b) => a[0] - b[0]);
    assert.ok(first[0] >= 58 && first[0] < 61 && first[1] === 14);
    assert.ok(Math.abs(middle[0] - 424) < 3 && middle[1] === 206);
    assert.ok(last[0] > 787 && last[0] <= 790 && last[1] === 398);
    assert.deepEqual([first, middle, last].map(s => s[2]), ["#d9605a", "#3f8fe0", "#d9605a"]);
});
test("небо: підказка за годину, порожню годину й день поза даними", () => {
    const v = open([row("2026-01-02 22:10", "A"), row("2026-01-02 22:50", "A"), row("2026-01-02 22:59", "B"), row("2026-01-05 10:00", "B")]);
    assert.deepEqual(tipAt(v, 1, 22), ["2 січ 2026, 22:00–22:59", "A: 2", "B: 1"]);
    assert.deepEqual(tipAt(v, 1, 21), ["2 січ 2026, 21:00–21:59", "Повідомлень немає"]);
    assert.deepEqual(tipAt(v, 0, 22), ["1 січ 2026", "Поза даними"]);
    assert.equal(v.all("rect.outside").length, 2);
});
test("небо: третя людина має свій колір і назву в легенді", () => {
    const two = [row("2026-01-02 10:00", "A"), row("2026-01-02 10:01", "A"), row("2026-01-02 10:02", "B"), row("2026-01-02 10:03", "B")];
    assert.ok(!open(two).texts(".legend b").includes("інші"));
    const v = open([...two, row("2026-01-02 10:04", "C")]);
    assert.ok(v.texts(".legend b").includes("інші"));
    assert.equal(stars(v).filter(s => s[2] === "#aab8cc").length, 1);
    assert.deepEqual(tipAt(v, 1, 10), ["2 січ 2026, 10:00–10:59", "A: 2", "B: 2", "Інші: 1"]);
});
test("небо: високосний рік, і те саме небо після перебудови", () => {
    const v = open([row("2024-01-01 10:00", "A"), row("2024-12-31 10:00", "B"), row("2026-01-01 10:00", "B")], "2024");
    assert.equal(v.all("rect.column").length, 366);
    const before = JSON.stringify(stars(v));
    v.click("Зоряне небо");
    assert.equal(JSON.stringify(stars(v)), before);
});
test("небо: 40 тисяч повідомлень за рік не створюють тисяч вузлів", () => {
    const rows = [], two = n => String(n).padStart(2, "0");
    for (let i = 0; i < 40000; i++) rows.push(row(`2026-${two(1 + i % 12)}-${two(1 + i % 28)} ${two(i % 24)}:${two(i % 60)}`, i % 3 ? "A" : "B"));
    const v = open(rows);
    assert.equal(stars(v).length, 40000);
    assert.ok(v.all("svg *").length < 600);
});
