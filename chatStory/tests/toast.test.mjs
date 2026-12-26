import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row } = harness;

const many = (when, n, author) => Array.from({ length: n }, (_, i) => row(`${when} ${String(i % 24).padStart(2, "0")}:15`, author));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Тост року"); return v; };
const plain = text => text.replace(/\s/g, " ");
/** Висота вина від дна (226) за контуром. */
const depths = v => v.all("path.wine").map(p => 226 - Math.min(...[...p.getAttribute("d").matchAll(/[ML]-?[\d.]+ ([\d.]+)/g)].map(m => +m[1])));

test("тост: рівень пропорційний від нуля, близький рахунок виглядає близьким", () => {
    const [a, b] = depths(open([...many("2026-05-01", 100, "A"), ...many("2026-05-02", 95, "B")]));
    assert.equal(a, 208);
    assert.ok(Math.abs(b / a - 0.95) < 0.001);
    const [c, d] = depths(open([...many("2026-05-01", 25, "A"), ...many("2026-05-02", 100, "B")]));
    assert.ok(Math.abs(c / d - 0.25) < 0.001);
});
test("тост: числа, частки, разом і підказка", () => {
    const v = open([...many("2026-05-01", 30, "A"), ...many("2026-05-02", 10, "B")]);
    assert.deepEqual(v.texts("text.score"), ["30", "10"]);
    assert.ok(v.texts().includes("75% повідомлень") && v.texts().includes("Разом 40 повідомлень. Будьмо!"));
    const tips = v.all("g path.column").map(p => v.tip(p));
    assert.deepEqual(tips, [["A", "Повідомлень: 30 (75%)"], ["B", "Повідомлень: 10 (25%)", "На 20 менше, ніж A"]]);
});
test("тост: порівну", () => {
    const v = open([...many("2026-05-01", 7, "A"), ...many("2026-05-02", 7, "B")]);
    assert.deepEqual(depths(v), [208, 208]);
    assert.deepEqual(v.tip(v.all("g path.column")[1]), ["B", "Повідомлень: 7 (50%)"]);
});
test("тост: дуже різний рахунок і нуль за рік", () => {
    const v = open([...many("2026-05-01", 9000, "A"), ...many("2026-05-02", 1, "B")]);
    assert.deepEqual(depths(v), [208, 3]);          // одне повідомлення ще видно
    assert.deepEqual(v.texts("text.score").map(plain), ["9 000", "1"]);
    const silent = open([...many("2025-05-01", 5, "A"), ...many("2025-05-02", 5, "B"), ...many("2026-05-01", 2, "A")], "2026");
    assert.deepEqual(depths(silent), [208]);        // другий келих порожній
    assert.deepEqual(silent.texts("text.score"), ["2", "0"]);
});
test("тост: один автор має один келих без цокання", () => {
    const v = open(many("2026-05-01", 3, "A"));
    assert.equal(v.all("path.wine").length, 1);
    assert.equal(v.all("path.clink").length, 0);
    assert.ok(v.texts().includes("У чаті лише один автор, тому келих повний."));
    assert.ok(v.texts().includes("Разом 3 повідомлення. Будьмо!"));
});
test("тост: решта людей входить у «Разом»", () => {
    const v = open([...many("2026-05-01", 5, "A"), ...many("2026-05-02", 4, "B"), ...many("2026-05-03", 1, "C")]);
    assert.ok(v.texts().includes("Разом 10 повідомлень, з них 1 від інших. Будьмо!"));
    assert.ok(v.texts().includes("50% повідомлень") && v.texts().includes("40% повідомлень"));
    const strangers = open([...many("2025-05-01", 5, "A"), ...many("2025-05-02", 4, "B"), ...many("2026-05-03", 1, "C")], "2026");
    assert.equal(strangers.all("path.wine").length, 0);
    assert.doesNotMatch(strangers.element.innerHTML, /NaN|undefined|Infinity/);
});
test("тост: довге ім'я вкорочено на малюнку, повне в підказці", () => {
    const long = "Дуже Довге Вигадане Ім'я", v = open([...many("2026-05-01", 2, long), ...many("2026-05-02", 1, "B")]);
    assert.ok(!v.texts().includes(long) && v.texts().some(t => t.endsWith("…") && [...t].length === 16));
    assert.ok(v.all("g path.column").some(p => v.tip(p)[0] === long));
});
