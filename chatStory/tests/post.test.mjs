import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type: "text", duration: 0, text: "" });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const when = seconds => new Date(Date.UTC(2026, 0, 1) + seconds * 1000).toISOString().slice(0, 19).replace("T", " ");
/** n листів по черзі, рівномірно впродовж 360 днів. */
const chat = n => Array.from({ length: n }, (_, k) => row(when(Math.floor(k * 360 * 86400 / n)), k % 2 ? "Тарас" : "Оля"));
const open = rows => { const v = create(); v.update(rows); v.click("Поштою 1813 року"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("пошта: лист — повідомлення поспіль, доки не відповість друга людина", () => {
    const list = [[0, "A"], [5, "A"], [9, "C"], [10, "A"], [20, "B"], [90000, "B"], [90001, "A"]].map(([t, a]) => message(t, a));
    assert.deepEqual(S.posted(list, ["A", "B"], 2026).map(l => [l.who, l.count, l.seconds]), [[0, 3, 0], [1, 2, 20], [0, 1, 3601]]);
});
test("пошта: лист належить року свого першого повідомлення", () => {
    const end = 365 * 86400, list = [message(end - 5, "A"), message(end + 5, "A"), message(end + 9, "B")];
    assert.deepEqual([2026, 2027].map(y => S.posted(list, ["A", "B"], y).map(l => l.count)), [[2], [1]]);
});
test("пошта: дати від дня, коли вийшов роман", () => {
    const iso = day => new Date(day * 864e5).toISOString().slice(0, 10);
    assert.equal(iso(S.POST_START), "1813-01-28");
    assert.equal(iso(S.delivered(1)), "1813-01-30");
    assert.equal(iso(S.delivered(183)), "1814-01-29");
    assert.equal(new Set(S.MILESTONES.map(m => m.day)).size, S.MILESTONES.length);
    assert.ok(S.MILESTONES.every(m => m.day >= S.POST_START && m.lines.every(l => l.length <= 14)));
});
test("пошта: заголовок, події до останнього листа, підказка", () => {
    const v = open(chat(18262)), text = v.texts();          // 18 262 × 2 дні = 100 років
    assert.ok(text.includes("Поштою 1813 року ця розмова тривала б 100 років"), text.join("|"));
    assert.ok(text.some(t => /^18\s262 листи, останній надійшов би \d+ січня 1913 року$/.test(t)), text.join("|"));
    const years = text.filter(t => /^(18|19|20)\d\d$/.test(t)).map(Number);
    assert.ok(years.includes(1813) && years.includes(1840) && years.every(y => y <= 1913), years.join());
    assert.match(v.tip(v.all(".post-road.reach")[0]).join("|"), /^Лист .* з 18\s262\|(Оля|Тарас): .*\|Поштою надійшов би .* 1[89]\d\d\|У листі 1 повідомлення$/);
    clean(v);
});
test("пошта: короткий рік, дуже довгий рік, немає листування", () => {
    const short = open(chat(4)); assert.ok(short.texts().includes("Поштою 1813 року ця розмова тривала б 8 днів")); clean(short);
    const long = open(chat(40000)); assert.ok(long.texts().includes("Поштою 1813 року ця розмова тривала б 219 років") && long.texts().includes("Telegram")); clean(long);
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
    assert.ok(open([row("2025-01-01 10:00", "Тарас"), row("2026-01-01 10:00", "Оля")]).element.textContent.includes("немає листування"));
});
test("пошта: підписи подій не налазять одне на одного й лишаються на мапі", () => {
    for (place of [[800, 520], [1400, 520], [2600, 520], [500, 900]]) for (const n of [900, 9000, 18262, 40000]) {
        const v = open(chat(n)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 20 && +t.getAttribute("x") < w - 20, t.textContent));
        const signs = v.all(".milestone").map(c => [+c.getAttribute("cx"), +c.getAttribute("cy")]);
        signs.forEach(([x, y], i) => signs.slice(i + 1).forEach(([x2, y2]) => assert.ok(Math.abs(y - y2) > 60 || Math.abs(x - x2) >= 111, `${n} ${x} ${x2}`)));
        clean(v);
    }
    place = [0, 0];
});
