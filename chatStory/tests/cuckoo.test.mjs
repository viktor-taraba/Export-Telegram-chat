import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const two = n => String(n).padStart(2, "0"), at = m => `${two(Math.floor(m / 60))}:${two(m % 60)}`;
/** Один рядок на ранок: хвилини від півночі, січень 2026. */
const days = (author, minutes) => minutes.map((m, i) => row(`2026-01-${two(i + 1)} ${at(m)}`, author));
const open = rows => { const v = create(); v.update(rows); v.click("Годинник із зозулею"); return v; };
const heads = v => [v.texts("text.label")[0], v.texts("text.note")[0]];
const STEADY = [480, 485, 475, 490, 470, 480, 485, 475, 490, 470, 480], LOOSE = STEADY.map((m, i) => 540 + (i % 2 ? -1 : 1) * i * 10);

test("зозуля: перше повідомлення між 05:00 і 12:00, медіана й медіана відхилень", () => {
    const m = (day, seconds, author = "A") => ({ id: 1, day, seconds, author, type: "text", duration: 0, text: "" });
    const [a, b] = S.mornings([m(1, 17999), m(1, 18000), m(1, 30000), m(2, 28800), m(2, 29000, "B"), m(3, 25200), m(4, 43199), m(5, 43200), m(6, 30000, "C")], ["A", "B"]);
    assert.deepEqual([...a.at.entries()], [[1, 18000], [2, 28800], [3, 25200], [4, 43199]]);
    assert.equal(a.usual, 27000);
    assert.equal(a.spread, (1800 + 9000) / 2);
    assert.deepEqual([b.usual, b.spread, b.at.size], [29000, 0, 1]);
    assert.ok(isNaN(S.mornings([], ["A"])[0].usual));
});
test("зозуля: пунктуальніший той, у кого менший розкид", () => {
    const v = open([...days("A", LOOSE), ...days("B", STEADY)]);
    assert.deepEqual(heads(v), ["Німецька пунктуальність: B, ±5 хв", "A: ±50 хв від свого звичного часу"]);
    assert.deepEqual(v.texts("text.swing"), ["±50 хв", "±5 хв"]);
    assert.ok(v.texts().includes("зазвичай о 08:00"));
    const links = v.all("path.links").map(p => p.getAttribute("d").split("M").length);
    assert.ok(links[0] > 2 * links[1], "ланцюг росте разом із розкидом");
    const [clock, first, second] = v.all("rect.hit").map(node => v.tip(node));
    assert.deepEqual(clock[2], "B: 08:00, ±5 хв, 11 ранків");
    assert.equal(first[0], "A");
    assert.deepEqual(second, ["B", "У половині ранків відхилення не більше за 5 хв", "Найраніше: 07:50, 5 січня", "Найпізніше: 08:10, 4 січня"]);
});
test("зозуля: різниця до трьох хвилин — нічия", () => {
    const v = open([...days("A", STEADY), ...days("B", STEADY.map((m, i) => 600 + (m - 480) + (m > 480 ? 1 : m < 480 ? -1 : 0)))]);
    assert.deepEqual(heads(v), ["Німецька пунктуальність: нічия", "A: ±5 хв, B: ±6 хв від свого звичного часу"]);
    assert.equal(v.all("path.pointer").length, 2);
});
test("зозуля: стовпчики охоплюють усі ранки й мають спільну шкалу", () => {
    const v = open([...days("A", [300, ...STEADY.slice(1), 719]), ...days("B", STEADY)]), tips = v.all("rect.column").map(node => v.tip(node));
    assert.equal(tips.length, 48);
    const sum = name => tips.map(t => t[1]).filter(t => t.startsWith(name)).reduce((n, t) => n + parseInt(t.slice(3)), 0);
    assert.deepEqual([sum("A"), sum("B")], [12, 11]);
    assert.ok(v.texts().includes("−4 год") && v.texts().includes("+4 год"));
    assert.deepEqual(tips[11][0], "До 20 хв раніше, ніж зазвичай");
    assert.deepEqual(tips[13][0], "На 20 хв – 40 хв пізніше, ніж зазвичай");
    v.all("rect.morning").forEach(r => assert.ok(+r.getAttribute("height") > 0 && +r.getAttribute("height") <= 80));
});
test("зозуля: замало ранків, один автор, третя людина, кожен рік окремо", () => {
    assert.match(open(days("A", STEADY.slice(0, 9))).texts(".empty")[0], /щонайменше 10 днів/);
    const half = open([...days("A", STEADY), ...days("B", STEADY.slice(0, 6))]);
    assert.deepEqual(heads(half), ["Німецька пунктуальність: A, ±5 хв", "B: замало ранків: 6 із 10 потрібних"]);
    assert.deepEqual(half.texts("text.swing"), ["±5 хв", "?"]);
    assert.equal(half.all("rect.column").length, 24);
    const alone = open(days("A", STEADY));
    assert.deepEqual(heads(alone), ["Німецька пунктуальність: A, ±5 хв", "Стільки від свого звичного часу, 11 ранків"]);
    assert.equal(alone.all("text.swing").length, 1);
    const third = open([...days("A", STEADY), ...days("B", LOOSE), ...days("A", STEADY), ...days("B", LOOSE), row("2026-02-01 08:00", "C"), row("2025-03-01 08:00", "A"), row("2025-03-01 09:00", "B")]);
    assert.equal(third.all("text.swing").length, 2);
    third.click("2025");
    assert.match(third.texts(".empty")[0], /Замало ранків/);
    for (const v of [half, alone, third]) assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
test("зозуля: однаковий час щоранку не ламає шкалу", () => {
    const v = open([...days("A", Array(12).fill(480)), ...days("B", Array(12).fill(480))]);
    assert.deepEqual(heads(v), ["Німецька пунктуальність: нічия", "A: ±0 хв, B: ±0 хв від свого звичного часу"]);
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
