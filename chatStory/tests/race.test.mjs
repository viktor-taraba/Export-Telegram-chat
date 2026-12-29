import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author, text = "привіт", type = "text", extra = {}) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type, duration: 0, text, ...extra });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return ["body", "snowwrap"].includes(this.className) ? place[i] : 0; } }));
const when = at => new Date(Date.UTC(2026, 0, 1) + at * 1000).toISOString().slice(0, 19).replace("T", " ");
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const inside = v => { const w = +v.all(".body svg")[0].getAttribute("viewBox").split(" ")[2]; v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent)); clean(v); };
const SIZES = [[800, 500], [1400, 500], [2600, 500], [500, 900]];

const open = rows => { const v = create(); v.update(rows); v.click("Одночасний запис"); return v; };
const got = (list, year = 2026) => { const r = S.races(list, ["A", "B"], year); return [r.total, r.counts, r.turns, r.chains.map(c => c.length)]; };
const text = n => "а".repeat(n);

test("одночасно: межа — чи встиг би набрати після чужого, із запасом у секунду", () => {
    assert.equal(S.TYPING, 6);
    // пауза 2 с + 1 с запасу = 18 символів
    assert.deepEqual(got([message(0, "A", "що"), message(2, "B", text(18))]), [0, [0, 0], 1, []]);
    assert.deepEqual(got([message(0, "A", "що"), message(2, "B", text(19))]), [1, [0, 1], 1, [2]]);
    assert.deepEqual(got([message(0, "A", "що"), message(61, "B", text(900))]), [0, [0, 0], 1, []]);          // понад хвилину вже не одночасно
});
test("одночасно: лише набрані тексти двох авторів", () => {
    const long = text(60);
    assert.equal(got([message(0, "A"), message(1, "A", long)])[0], 0);
    assert.equal(got([message(0, "A"), message(1, "B", "https://example.com/" + long)])[0], 0);
    assert.equal(got([message(0, "A"), message(1, "B", long, "text", { forwarded: true })])[0], 0);
    assert.equal(got([message(0, "A", "", "voice_message"), message(1, "B", long)])[0], 0);
    assert.equal(got([message(0, "A"), message(1, "B", long, "photo")])[0], 0);
    assert.equal(got([message(0, "A"), message(1, "C", long), message(1, "B", long)])[0], 1);          // третя людина не заважає
});
test("одночасно: ланцюжок, найдовший перший, рік другого повідомлення", () => {
    const long = text(60), last = 365 * 86400 - 1;
    assert.deepEqual(got([message(0, "A"), message(1, "B", long), message(500, "A"), message(501, "B", long), message(503, "A", long), message(504, "B", long)]), [4, [1, 3], 5, [4, 2]]);
    assert.deepEqual(got([message(last, "A"), message(last + 2, "B", long)]), [0, [0, 0], 0, []]);
    assert.deepEqual(got([message(last, "A"), message(last + 2, "B", long)], 2027), [1, [0, 1], 1, [2]]);
});
test("одночасно: малюнок ланцюжка, картки, підказки", () => {
    const long = text(40), rows = [];
    for (let k = 0; k < 80; k++) rows.push(row(when(k * 4000), "Оля"), row(when(k * 4000 + (k % 4 ? 90 : 1)), "Тарас", "text", long));
    rows.push(...Array.from({ length: 15 }, (_, i) => row(when(400000 + i * 2), i % 2 ? "Тарас" : "Оля", "text", `${i}: ${long}`)));
    const v = open(rows);
    assert.ok(v.texts().includes("Друкували одночасно: 34 рази"), v.texts().join("|"));
    assert.ok(v.texts().some(t => t.startsWith("Найдовше навперехрест: 15 повідомлень, 5 січня")));
    assert.equal(v.all("text.race-text").length, 12 + 2);
    assert.ok(v.texts().some(t => t.includes("Показано перші 12")));
    const boxes = v.all(".body svg > g").filter(g => g.querySelector(".race-text"));
    assert.deepEqual(v.tip(boxes[1])[1], `1: ${long}`);
    const ys = boxes.map(g => +g.querySelector("rect").getAttribute("y"));
    ys.forEach((y, i) => { assert.ok(i === 0 || y > ys[i - 1]); assert.ok(i < 2 || y - ys[i - 2] >= 30, "повідомлення одного автора не лежать одне на одному"); assert.ok(y + 28 < 465); });
    clean(v);
});
test("одночасно: порожньо, один автор, довгі тексти, підписи в межах полотна", () => {
    assert.ok(open([row("2026-01-01 10:00", "Оля"), row("2026-01-01 10:01", "Тарас")]).element.textContent.includes("жодного разу"));
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
    for (place of SIZES) inside(open([row("2026-01-01 23:59:59", "Дуже-Довге-Ім'я Олександра"), row("2026-01-02 00:00:01", "Тарас", "text", "дуже довге повідомлення ".repeat(40)), row("2026-01-02 00:00:50", "Дуже-Довге-Ім'я Олександра", "text", "ще довше повідомлення ".repeat(40))]));
    place = [0, 0];
});
