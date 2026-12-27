import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row } = harness;

const pad = n => String(n).padStart(2, "0");
const many = (month, n, author, from = 1, year = 2026) =>
    Array.from({ length: n }, (_, i) => row(`${year}-${pad(month)}-${pad(from)} ${pad(8 + Math.floor(i / 60))}:${pad(i % 60)}`, author));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Зимові гори"); return v; };
/** Вершини хребта: висота над землею для кожного місяця. */
const heights = (v, selector) => {
    const points = [...v.all(selector)[0].getAttribute("d").matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map(m => [+m[1], +m[2]]);
    return Array.from({ length: 12 }, (_, k) => +(404 - points[1 + 2 * k][1]).toFixed(1));
};
const flags = v => v.all("path.flag").map(p => p.getAttribute("fill"));
const tip = (v, k) => v.tip(v.all("rect.column")[k]).map(t => t.replace(/\s/g, " "));
const plain = v => v.texts().map(t => t.replace(/\s/g, " "));

test("гори: висота пропорційна кількості, обидва роки в одному масштабі", () => {
    const v = open([...many(1, 100, "A", 1, 2025), ...many(3, 200, "B", 1, 2025), ...many(1, 50, "A"), ...many(3, 150, "B"), ...many(12, 1, "A", 31)]);
    assert.deepEqual(heights(v, "path.ridge-back"), [126, 0, 252, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    assert.deepEqual(heights(v, "path.ridge-line"), heights(v, "path.ridge-back"));
    assert.deepEqual(heights(v, "path.ridge"), [63, 0, 189, 0, 0, 0, 0, 0, 0, 0, 0, 5]);      // одне повідомлення лишається видимим
    assert.deepEqual(v.texts("text.summit"), ["50", "150", "1"]);
});
test("гори: прапорець того, хто писав більше, порівну золотий, лише інші сірий", () => {
    const v = open([...many(1, 3, "A"), ...many(1, 2, "B", 2), ...many(2, 2, "A"), ...many(2, 3, "B", 2), ...many(3, 2, "A"), ...many(3, 2, "B", 2), ...many(4, 1, "C")]);
    assert.deepEqual(flags(v), ["#d9605a", "#3f8fe0", "#c9a24a", "#aab8cc"]);
    assert.ok(v.texts(".legend b").includes("порівну"));
    assert.deepEqual(tip(v, 3), ["Квітень 2026", "Повідомлень: 1", "A: 0 (0%)", "B: 0 (0%)", "Інші: 1 (100%)", "Неповний місяць, днів із даними: 1 з 30"]);
});
test("гори: порівнюються лише повні місяці обох років", () => {
    const rows = [...many(12, 1, "B", 1, 2024), ...many(1, 10, "A", 1, 2025), ...many(2, 10, "A", 1, 2025), ...many(3, 10, "A", 1, 2025),
        ...many(1, 15, "A"), ...many(2, 5, "B"), ...many(3, 99, "B", 10)];
    const v = open(rows);
    assert.ok(plain(v).includes("Вище, ніж торік: 1 з 2 повних місяців"));
    assert.deepEqual(tip(v, 0).slice(-1), ["Січень 2025: 10 (+50%)"]);
    assert.deepEqual(tip(v, 1).slice(-1), ["Лютий 2025: 10 (−50%)"]);
    assert.deepEqual(tip(v, 2).slice(-1), ["Березень 2025: 10"]);       // березень 2026 неповний, тож без відсотка
    assert.deepEqual(tip(v, 5), ["Червень 2026", "Поза даними", "Червень 2025: 0"]);
    assert.ok(plain(v).includes("Дані не за весь місяць: бер. Сірі назви — місяці поза даними."));
});
test("гори: перший рік чату, один автор, рік лише з неповними місяцями", () => {
    const first = open(many(5, 3, "A"));
    assert.equal(first.all("path.ridge-back, path.ridge-line").length, 0);
    assert.ok(plain(first).includes("За 2025 рік повідомлень немає, тому гір позаду немає"));
    assert.ok(!plain(first).some(t => /пунктир|хто писав більше/.test(t)));
    const short = open([...many(12, 3, "A", 20, 2025), ...many(1, 3, "B", 5)]);
    assert.ok(plain(short).includes("Повних місяців, які є в обох роках, ще немає"));
    assert.equal(short.all("path.ridge-back").length, 1);
    assert.equal(open([...many(12, 3, "A", 20, 2025), ...many(1, 3, "B", 5)], "2025").all("path.ridge-back").length, 0);
});
test("гори: однаково високі вершини", () => {
    assert.ok(plain(open([...many(2, 4, "A"), ...many(7, 4, "B")])).includes("Найвищі вершини: лютий, липень, 4 повідомлення"));
    assert.ok(plain(open(Array.from({ length: 12 }, (_, k) => many(k + 1, 2, "A")).flat())).includes("Найвищих вершин: 12, у кожній 2 повідомлення"));
});
test("гори: число над найвищою вершиною не торкається заголовка й місяця", () => {
    const v = open(Array.from({ length: 12 }, (_, k) => many(k + 1, 200, "A")).flat());
    const numbers = v.all("text.summit").map(t => +t.getAttribute("y"));
    assert.equal(numbers.length, 12);
    assert.ok(Math.min(...numbers) - 13 > 44 + 20 && Math.min(...numbers) - 13 > 54);
});
