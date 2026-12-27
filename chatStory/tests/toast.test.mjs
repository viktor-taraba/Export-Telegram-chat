import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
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

// ---------- 1.38: чим наливати ----------
const line = (author, text, duration = null, ...extra) => row(`2026-05-0${author === "A" ? 1 : 2} 10:00`, author, duration ? "voice_message" : "text", text, duration, ...extra);
const [COUNT, VOICE, BOTH] = ["За кількістю повідомлень", "За тривалістю голосових", "Текст і голос разом"];
test("тост: за тривалістю голосових лідер може бути інший, ніж за кількістю", () => {
    const v = open([...many("2026-05-01", 30, "A"), line("A", "", 60), line("B", "", 240)]);
    assert.deepEqual(v.texts("text.score"), ["31", "1"]);
    v.click(VOICE);
    assert.deepEqual(v.texts("text.score"), ["1 хв 0 с", "4 хв 0 с"]);
    assert.deepEqual(depths(v), [52, 208]);
    assert.ok(v.texts().includes("20% часу голосових") && v.texts().includes("Разом 5 хв 0 с голосових. Будьмо!"));
    assert.deepEqual(v.tip(v.all("g path.column")[0]), ["A", "Голосовими: 1 хв 0 с (20%)", "На 3 хв 0 с менше, ніж B"]);
    v.click("Озеро"); v.click("Тост року");
    assert.deepEqual(v.texts(".controls button.on"), [VOICE]);         // вибір лишається
    v.click(COUNT);
    assert.deepEqual(v.texts("text.score"), ["31", "1"]);
});
test("тост: текст і голос разом у спільній одиниці — часі", () => {
    const v = open([line("A", "а".repeat(900)), line("A", "", 30), line("B", "б".repeat(450))]);
    v.click(BOTH);
    assert.deepEqual(v.texts("text.score"), ["1 хв 30 с", "30 с"]);
    assert.ok(Math.abs(depths(v)[1] / 208 - 1 / 3) < 0.002);
    assert.deepEqual(v.tip(v.all("g path.column")[0]), ["A", "Разом: 1 хв 30 с (75%)", "Текст уголос: 1 хв 0 с", "Голосові: 30 с"]);
    assert.ok(v.texts().some(t => /900 символів за хвилину/.test(t)));
});
test("тост: переслане й посилання не вважаються сказаним, решта людей окремо", () => {
    const m = (author, text, extra = {}) => ({ id: 1, day: 1, seconds: 0, author, type: "text", duration: 0, text, ...extra });
    const [a, b, rest] = S.talk([m("A", "а".repeat(90)), m("A", "б".repeat(900), { forwarded: true }), m("B", "https://a.example/" + "x".repeat(99)),
        m("C", "", { type: "voice_message", duration: 7 }), m("C", "", { type: "video_message", duration: 50 })], ["A", "B"]);
    assert.deepEqual([a, b, rest], [{ count: 2, text: 6, voice: 0 }, { count: 1, text: 0, voice: 0 }, { count: 2, text: 0, voice: 7 }]);
});
test("тост: рік без голосових має порожні келихи й пояснення", () => {
    const v = open([...many("2026-05-01", 3, "A"), ...many("2026-05-02", 2, "B")]);
    v.click(VOICE);
    assert.equal(depths(v).length, 0);
    assert.ok(v.texts().includes("Голосових за цей рік немає"));
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
