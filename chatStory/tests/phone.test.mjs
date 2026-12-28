import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (day, seconds, author, text = "", extra = {}) => ({ id: day * 1e5 + seconds, day: DAY + day, seconds, author, type: "text", duration: 0, text, ...extra });
/** Розмова з n повідомлень по черзі; у першого автора довжина тексту a, у другого b. */
const chat = (day, a, b, n = 10) => Array.from({ length: n }, (_, i) => message(day, 36000 + 60 * i, i % 2 ? "B" : "A", "я".repeat(i % 2 ? b : a)));
const who = list => S.tales(list, ["A", "B"], 2026).list.map(t => t.who);
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const rowsOf = (count, a, b, day0 = 1) => { const rows = []; for (let k = 0; k < count; k++) for (let i = 0; i < 10; i++) {
    const d = new Date(Date.UTC(2026, 0, day0 + k)).toISOString().slice(0, 10); rows.push(row(`${d} 10:0${i}`, i % 2 ? "Тарас" : "Оля", "text", "я".repeat(i % 2 ? b : a))); } return rows; };
const open = rows => { const v = create(); v.update(rows); v.click("Телефон"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("телефон: розповідає той, у кого щонайменше дві третини сказаного", () => {
    assert.deepEqual(who(chat(1, 20, 10)), [0]);
    assert.deepEqual(who(chat(1, 19, 10)), [2]);
    assert.deepEqual(who(chat(1, 10, 20)), [1]);
    assert.deepEqual(who(chat(1, 0, 0)), [2]);
});
test("телефон: голосові рахуються за тривалістю, посилання й переслане — ні", () => {
    const voice = chat(1, 10, 10); voice[1] = message(1, 36060, "B", "", { type: "voice_message", duration: 60 });
    assert.deepEqual(who(voice), [1]);
    const link = chat(1, 10, 10); link[0].text += " https://example.com/" + "a".repeat(500); assert.deepEqual(who(link), [2]);
    const quote = chat(1, 10, 10); quote[0] = { ...quote[0], text: "я".repeat(900), forwarded: true }; assert.deepEqual(who(quote), [2]);
});
test("телефон: розмова — від 10 повідомлень, пауза до 30 хв, пишуть обоє, рік за початком", () => {
    assert.equal(who(chat(1, 9, 9, 9)).length, 0);
    const split = chat(1, 9, 9).map((m, i) => i > 4 ? { ...m, seconds: m.seconds + 1801 - 60 } : m);
    assert.equal(who(split).length, 0);
    assert.equal(who(chat(1, 9, 9).map(m => ({ ...m, author: "A" }))).length, 0);
    const night = Array.from({ length: 10 }, (_, i) => message(i < 5 ? -1 : 0, i < 5 ? 86000 + i : i, i % 2 ? "B" : "A", "так"));
    assert.equal(who(night).length, 0);
    assert.equal(S.tales(night, ["A", "B"], 2025).list.length, 1);
});
test("телефон: найдовша розповідь іде, доки не відповіли", () => {
    const list = [message(1, 100, "A", "я".repeat(150)), message(1, 160, "A", "я".repeat(150)), message(1, 200, "B", "я".repeat(200)), message(1, 260, "A", "я".repeat(100))];
    const { longest } = S.tales(list, ["A", "B"], 2026);
    assert.deepEqual([longest.who, longest.count, Math.round(longest.said), longest.seconds], [0, 2, 20, 100]);
    assert.equal(S.tales(chat(1, 0, 0), ["A", "B"], 2026).longest, null);
});
test("телефон: переможця названо, лише коли різниця не випадкова", () => {
    assert.deepEqual([S.ahead(60, 40), S.ahead(59, 41), S.ahead(40, 60), S.ahead(0, 0), S.ahead(3, 0), S.ahead(4, 0)], [0, -1, 1, -1, -1, 0]);
    assert.ok(open(rowsOf(8, 30, 5)).texts().includes("Частіше розповідає Оля, частіше слухає Тарас"));
    assert.ok(open([...rowsOf(5, 30, 5), ...rowsOf(5, 5, 30, 40)]).texts().includes("Розповідаєте й слухаєте однаково часто"));
});
test("телефон: смуги, витки й підказки сходяться з розмовами", () => {
    const v = open([...rowsOf(8, 30, 5), ...rowsOf(3, 5, 30, 40), ...rowsOf(2, 9, 9, 60)]), hits = v.all("rect.hit").map(h => v.tip(h));
    assert.deepEqual(hits.map(l => l[1]), ["8 розмов з 13 (62%)", "3 розмови з 13 (23%)", "2 розмови з 13 (15%)"]);
    const weeks = v.all("rect.column").map(c => v.tip(c)), told = weeks.filter(l => /^Розмов: /.test(l[1]));
    assert.equal(told.reduce((sum, l) => sum + +l[1].slice(8), 0), 13);
    assert.equal(v.all(".coil").length, told.length);
    assert.equal(weeks.length, 53);
    assert.deepEqual(weeks.at(-1), ["28–31 грудня", "Поза даними"]);
    assert.ok(v.all(".story")[0].classList.contains("plum"));
    assert.equal(v.all(".legend i")[0].style.background, "rgb(255, 134, 176)");
    clean(v);
});
test("телефон: підписи в межах полотна, довгі імена, один автор, рік без розмов", () => {
    for (place of [[1380, 520], [2400, 500], [740, 560], [0, 0]]) {
        const v = open(rowsOf(12, 30, 5)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
    const long = rowsOf(3, 30, 5); long.forEach(r => { r[3] = r[3].repeat(12); }); clean(open(long));
    assert.equal(open([row("2026-01-05 10:00", "A")]).texts(".empty")[0], "Для цього екрана потрібні двоє авторів.");
    assert.equal(open([row("2026-01-05 10:00", "A"), row("2026-01-05 10:01", "B")]).texts(".empty")[0], "За цей рік немає розмов хоча б із 10 повідомлень.");
});
