import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row } = harness;

const pad = n => String(n).padStart(2, "0");
const day = d => new Date(Date.UTC(2026, 0, 1) + d * 864e5).toISOString().slice(0, 10);
/** По n повідомлень на день, година — з функції. */
const write = (author, days, n, hour) => Array.from({ length: days * n }, (_, k) => row(`${day(Math.floor(k / n))} ${pad(hour(k))}:${pad(k * 7 % 60)}`, author));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Дві галактики"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const stars = v => v.all("path.star").reduce((sum, p) => sum + (p.getAttribute("d").match(/h0/g) || []).length, 0);
const near = (a, b, e = 0.5) => assert.ok(Math.abs(a - b) < e, `${a} ≈ ${b}`);

test("передбачуваність: одна година 100, усі порівну 0, дві порівну 1 − ln 2 / ln 24", () => {
    const at = pairs => { const h = new Array(24).fill(0); pairs.forEach(([k, n]) => h[k] = n); return h; };
    assert.equal(S.predictability(at([[8, 500]])), 100);
    assert.equal(S.predictability(new Array(24).fill(10)), 0);
    near(S.predictability(at([[8, 50000], [21, 50000]])), 100 * (1 - Math.log(2) / Math.log(24)), 0.01);
    assert.ok(isNaN(S.predictability(at([]))));
});
test("передбачуваність: мала кількість повідомлень не робить людину передбачуваною", () => {
    let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let sum = 0;
    for (let i = 0; i < 200; i++) { const h = new Array(24).fill(0); for (let k = 0; k < 100; k++) h[Math.floor(24 * R())]++; sum += S.predictability(h); }
    assert.ok(sum / 200 < 1.2);      // без поправки було б близько 4
});
test("галактики: відсотки, кого вгадати легше, найчастіша година", () => {
    const v = open([...write("A", 60, 5, k => [21, 21, 21, 8, 21][k % 5]), ...write("B", 60, 5, k => k * 5 % 24)]), texts = v.texts();
    assert.ok(texts.includes("Легше вгадати, коли напише A"));
    assert.ok(texts.includes("84%") && texts.includes("0%"));
    assert.ok(texts.includes("Найчастіше 21:00–22:00, 80% повідомлень"));
    assert.equal(stars(v), 600);
    clean(v);
});
test("галактики: випадкова різниця звичкою не вважається", () => {
    let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, evening = () => R() < 0.6 ? 18 + Math.floor(5 * R()) : 8 + Math.floor(9 * R());
    const rows = [...write("A", 60, 4, evening), ...write("B", 60, 4, evening)];
    assert.ok(open(rows).texts().includes("Вгадати, коли ви напишете, однаково легко"));
});
test("галактики: зірка стоїть на своїй годині й у своєму дні", () => {
    const rows = [row("2026-01-01 00:00", "A"), row("2026-12-31 18:00", "A"), row("2026-07-02 06:00", "A"), row("2026-07-02 12:00", "A")], v = open(rows);
    const dots = v.all("path.star").flatMap(p => [...p.getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)h0/g)].map(m => [m[1] - 400, m[2] - 236]));
    const [midnight, morning, noon, evening] = dots.sort((a, b) => ((Math.atan2(a[0], -a[1]) + 7) % 6.2832) - ((Math.atan2(b[0], -b[1]) + 7) % 6.2832));
    near(midnight[0], 0); near(midnight[1], -44);
    near(morning[0], 95, 1); near(morning[1], 0);
    near(noon[1], 95, 1);
    near(evening[0], -146); near(evening[1], 0);
});
test("галактики: замало повідомлень або днів — без відсотка, з поясненням", () => {
    const v = open([...write("A", 60, 5, () => 20), ...write("B", 30, 1, () => 9)]);
    assert.ok(v.texts().includes("?") && v.texts().includes("Замало: повідомлень 30, треба 100"));
    assert.ok(!v.texts().some(t => t.startsWith("Легше")));
    const short = open([...write("A", 5, 60, () => 20), ...write("B", 5, 60, k => k % 24)]);
    assert.ok(short.texts().includes("Замало даних, щоб судити про звички") && short.texts().includes("Замало: днів 5, треба 14"));
    clean(v); clean(short);
});
test("галактики: великий чат малює частину зірок і каже про це, а рахує всіх", () => {
    const v = open([...write("A", 300, 50, k => k % 2 ? 9 : 21), ...write("B", 300, 5, k => k % 24)]);
    assert.equal(stars(v), 5000 + 1500);
    assert.ok(v.texts().some(t => t.includes("Показано не всі зірки, відсоток — за всіма.")));
    assert.ok(v.texts().includes("78%"));
    const sector = v.all("path.column")[21];
    assert.deepEqual(v.tip(sector), ["A, 21:00–22:00", `Повідомлень: ${(7500).toLocaleString("uk-UA")} (50,0%)`]);
    assert.ok(v.all("svg *").length < 200);
});
test("галактики: один автор — одна галактика, третю людину згадано, рік без одного з авторів", () => {
    const one = open(write("A", 60, 5, () => 20));
    assert.equal(one.all("path.column").length, 24);
    assert.ok(one.texts().includes("100%"));
    const three = open([...write("A", 60, 5, () => 20), ...write("B", 60, 4, k => k % 24), ...write("C", 9, 1, () => 3)]);
    assert.ok(three.texts().some(t => t.endsWith("Без інших людей: 9.")));
    const half = open([...write("A", 60, 5, () => 20), row("2025-05-05 10:00", "B")], "2026");
    assert.ok(half.texts().includes("Цього року повідомлень немає"));
    clean(one); clean(three); clean(half);
});
