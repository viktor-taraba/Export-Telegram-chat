import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author, type = "text", duration = 0, extra = {}) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type, duration, text: "", ...extra });
const voice = (at, author, duration) => message(at, author, "voice_message", duration);
const got = (list, hours = 6, year = 2026) => S.heard(list, ["A", "B"], hours, year).map(h => [h.who, h.wait, h.level]);
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const two = n => String(n).padStart(2, "0"), when = (k, seconds) => new Date(Date.UTC(2026, 0, 1) + (k % 300) * 864e5 + (36000 + 7200 * Math.floor(k / 300) + seconds) * 1000).toISOString().slice(0, 19).replace("T", " ");
/** n голосових по 60 с від author, відповідь другого через wait секунд; пари розділено добою. */
const pairs = (n, author, wait, from = 0) => Array.from({ length: n }, (_, k) => [row(when(from + k, 0), author, "voice_message", "", 60), row(when(from + k, wait), author === "Оля" ? "Тарас" : "Оля")]).flat();
const open = rows => { const v = create(); v.update(rows); v.click("Недослухані голосові"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("недослухані: межа — рівно половина тривалості, бо найбільша швидкість 2×", () => {
    assert.equal(S.TOP_SPEED, 2);
    assert.deepEqual([29, 30, 59, 60].map(wait => got([voice(0, "A", 60), message(wait, "B")])[0]), [[1, 29, 0], [1, 30, 1], [1, 59, 1], [1, 60, 2]]);
});
test("недослухані: лише голосове, після якого одразу пише другий", () => {
    assert.deepEqual(got([voice(0, "A", 60), message(5, "A"), message(10, "B")]), []);
    assert.deepEqual(got([voice(0, "A", 60), voice(20, "A", 10), message(24, "B")]), [[1, 4, 0]]);          // рахується останнє з кількох
    assert.deepEqual(got([voice(0, "A", 60), message(5, "C"), message(10, "B")]), [[1, 10, 0]]);           // третя людина не заважає
    assert.deepEqual(got([voice(0, "A", 0), message(10, "B"), message(20, "A", "video_message", 30), message(22, "B")]), []);
});
test("недослухані: голосову відповідь спершу записують", () => {
    assert.deepEqual(got([voice(0, "A", 60), voice(80, "B", 60)]), [[1, 20, 0]]);
    assert.deepEqual(got([voice(0, "A", 60), message(80, "B", "video_message", 15)]), [[1, 65, 2]]);
    assert.deepEqual(got([voice(0, "A", 60), voice(80, "B", 90)]), []);          // запис почався ще до голосового
    assert.deepEqual(got([voice(0, "A", 60), message(80, "B", "voice_message", 60, { forwarded: true })]), [[1, 80, 2]]);
    assert.deepEqual(got([voice(0, "A", 60), message(80, "B", "video_file", 60)]), [[1, 80, 2]]);
});
test("недослухані: пауза й рік голосового", () => {
    const last = 365 * 86400 - 10;
    assert.equal(got([voice(0, "A", 60), message(3600, "B")], 1).length, 1);
    assert.equal(got([voice(0, "A", 60), message(3601, "B")], 1).length, 0);
    assert.deepEqual(got([voice(last, "A", 60), message(last + 20, "B")]), [[1, 20, 0]]);
    assert.deepEqual(got([voice(last, "A", 60), message(last + 20, "B")], 6, 2027), []);
});
test("недослухані: заголовок, картки, підказки", () => {
    const v = open([...pairs(30, "Тарас", 20), ...pairs(70, "Тарас", 90, 30), ...pairs(25, "Оля", 45, 100)]);
    assert.ok(v.texts().includes("Не дослухано голосових: Оля 30%, Тарас 0%"), v.texts().join("|"));
    const cards = v.all(".body svg > g").filter(g => g.querySelector(".readout"));
    assert.deepEqual(v.tip(cards[0]), ["Оля: голосових із відповіддю 100", "Не дослухано: 30", "Лише прискоривши: 0", "Часу вистачало: 70"]);
    assert.deepEqual(v.tip(cards[1]).slice(1), ["Не дослухано: 0", "Лише прискоривши: 25", "Часу вистачало: 0"]);
    const count = s => v.all("path." + s).reduce((sum, p) => sum + (p.getAttribute("d").match(/M/g) || []).length, 0);
    assert.equal(count("level0"), 30); assert.equal(count("level1"), 25); assert.equal(count("level2"), 70);
    clean(v);
});
test("недослухані: цятка не переходить на інший бік межі", () => {
    const rows = []; for (let k = 0; k < 600; k++) { const long = 2 + k % 40, wait = Math.floor(long / 2) + k % 3 - 1; rows.push(row(when(k, 0), "Оля", "voice_message", "", long), row(when(k, Math.max(0, wait)), "Тарас")); }
    place = [1400, 500];
    const v = open(rows), slope = v.all("path.pace.top")[0].getAttribute("d").match(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/).slice(1).map(Number);
    const line = x => slope[1] + (slope[3] - slope[1]) * (x - slope[0]) / (slope[2] - slope[0]);
    const dots = s => v.all("path." + s).flatMap(p => [...p.getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)h0/g)].map(m => [+m[1], +m[2]]));
    dots("level0").filter(([x]) => x > slope[0]).forEach(([x, y]) => assert.ok(y > line(x) - 0.2, `${x} ${y} ${line(x)}`));
    [...dots("level1"), ...dots("level2")].forEach(([x, y]) => assert.ok(y < line(x) + 0.2, `${x} ${y} ${line(x)}`));
    place = [0, 0];
});
test("недослухані: замало даних, один автор, рік без голосових, довгі голосові", () => {
    const few = open(pairs(5, "Оля", 10));
    assert.ok(few.texts().includes("Чи дослуховують голосові") && few.texts().includes("?"));
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
    assert.ok(open([row("2026-01-01 10:00", "Оля"), row("2026-01-01 10:01", "Тарас")]).element.textContent.includes("немає голосових"));
    const long = open([row("2026-01-01 10:00", "Оля", "voice_message", "", 9000), row("2026-01-01 13:00", "Тарас"), ...pairs(30, "Оля", 0, 5)]);
    clean(few); clean(long);
    assert.ok(long.texts().some(t => t.includes("пізніших за годину: 1")));
});
test("недослухані: підписи в межах полотна", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        const v = open([...pairs(40, "Оля", 10), ...pairs(40, "Тарас", 45, 60)]), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
