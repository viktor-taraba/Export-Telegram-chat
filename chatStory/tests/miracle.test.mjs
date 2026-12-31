import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const two = n => String(n).padStart(2, "0"), last = m => new Date(Date.UTC(2026, m + 1, 0)).getUTCDate();
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
/** Щодня perDay(місяць) повідомлень: Оля й Тарас по черзі. */
const year = (perDay, from = 0, to = 11, who = k => k % 2 ? "Тарас" : "Оля") => {
    const rows = [];
    for (let m = from; m <= to; m++) for (let d = 1; d <= last(m); d++) for (let k = 0; k < perDay(m); k++)
        rows.push(row(`2026-${two(m + 1)}-${two(d)} ${10 + k % 12}:${two(k % 60)}`, who(k)));
    return rows;
};
const open = rows => { const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Економічне диво"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const message = (day, author = "A") => ({ id: day, day, seconds: 43200, author, type: "text", duration: 0, text: "" });
const START = Date.UTC(2026, 0, 1) / 864e5;

test("економічне диво: повідомлень за день, а не за місяць", () => {
    const list = []; for (let d = 0; d < 59; d++) for (let k = 0; k < 4; k++) list.push(message(START + d, k % 2 ? "B" : "A"));
    const e = S.economy(list, ["A", "B"], 2026, [START, START + 58]);
    assert.deepEqual(e.rates.slice(0, 3), [4, 4, null]);          // лютий коротший, але на день стільки ж
    assert.deepEqual(e.growth.slice(0, 3), [null, 0, null]);
    assert.deepEqual(e.byAuthor.map(a => a[1]), [2, 2]);
    assert.equal(e.base, 0);
});
test("економічне диво: рецесії, найдовше зростання й середній темп", () => {
    const rates = [10, 9, 8, 9, 10, 11, 12, 11, 12, 13, 14, 15], list = [];
    rates.forEach((n, m) => { for (let d = 1; d <= last(m); d++) for (let k = 0; k < n; k++) list.push(message(Date.UTC(2026, m, d) / 864e5)); });
    const e = S.economy(list, ["A"], 2026, [START, Date.UTC(2026, 11, 31) / 864e5]);
    assert.deepEqual(e.recessions, [[1, 2]]);
    assert.deepEqual(e.boom, [8, 11]);          // дві серії по чотири місяці: показуємо пізнішу
    assert.ok(Math.abs(e.monthly - 100 * (Math.pow(1.5, 1 / 11) - 1)) < 1e-9);
});
test("економічне диво: неповні місяці й місяці поза даними", () => {
    const list = [message(START + 40), message(START + 41)];
    for (let d = 59; d < 120; d++) list.push(message(START + d));
    const e = S.economy(list, ["A"], 2026, [START + 40, START + 119]);
    assert.equal(e.rates[0], null);
    assert.equal(e.rates[1], 2 / 19);          // відомо 19 днів лютого
    assert.equal(e.base, 1);
    assert.equal(S.economy(list, ["A"], 2026, [START + 55, START + 119]).rates[1], null);          // лише 4 дні — замало
});
test("економічне диво: заголовок, підписи й підказки", () => {
    const v = open(year(m => [6, 5, 4, 5, 6, 7, 8, 7, 8, 9, 10, 12][m]));
    const t = v.texts();
    assert.ok(t.includes("Wirtschaftswunder: вересень – грудень, 4 місяці зростання"), t.slice(-5).join("|"));
    assert.ok(t.some(s => /^Індекс грудня 200 \(січень = 100\), у середньому \+6,5% за місяць\. Рецесій: 1$/.test(s)), t.find(s => s.startsWith("Індекс грудня")));
    assert.ok(t.includes("рецесія") && t.includes("диво: 4 місяці зростання поспіль") && t.includes("200"));
    assert.ok(t.includes("+25") && t.includes("+20") && t.includes("−16,7"));
    const months = v.all("rect.column");
    assert.equal(months.length, 12);
    assert.deepEqual(v.tip(months[1]), ["Лютий", "Повідомлень за день: 5,0", "Оля: 3,0", "Тарас: 2,0", "До попереднього місяця: −16,7%", "Індекс: 83"]);
    assert.equal(v.all("path.index-own").length, 2);
    clean(v);
});
test("економічне диво: без зростання, замало даних, один автор", () => {
    const flat = open(year(() => 4, 0, 5));
    assert.ok(flat.texts().includes("Економічного дива поки не було"));
    assert.ok(flat.texts().some(s => s.endsWith("Рецесій не було")));
    assert.ok(open(year(() => 3, 2, 2)).element.textContent.includes("потрібно хоча б два місяці даних"));
    const one = open(year(m => m + 1, 0, 11, () => "Оля"));
    assert.equal(one.all("path.index-own").length, 0);
    assert.ok(one.texts().includes("Wirtschaftswunder: лютий – грудень, 11 місяців зростання"));
    const tip = one.tip(one.all("rect.column")[11]);
    assert.equal(tip[0], "Грудень");
    [flat, one].forEach(clean);
});
test("економічне диво: підписи в межах полотна за будь-якої ширини", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        const v = open(year(m => 3 + (m * 7) % 5)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") >= 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 500, t.textContent));
    }
    place = [0, 0];
});
