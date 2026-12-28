import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (day, seconds, author) => ({ id: day * 1e5 + seconds, day: DAY + day, seconds, author, type: "text", duration: 0, text: "" });
const talk = (day, at = 36000) => [message(day, at, "A"), message(day, at + 60, "B"), message(day, at + 120, "A")];
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Паяння"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
/** Жива розмова: три повідомлення двох авторів поспіль. */
const live = (day, time = "10:0") => [0, 1, 2].map(k => row(`${day} ${time}${k}`, k % 2 ? "B" : "A"));

test("контакти: жива розмова, холодна пайка, тиша — лише в межах даних", () => {
    const list = S.joints([...talk(1), message(2, 100, "A"), message(2, 90 * 60, "B"), ...talk(4)], 2026, [DAY + 1, DAY + 4]);
    assert.deepEqual(list.map(j => [j.day - DAY, j.count, j.live]), [[1, 3, true], [2, 2, false], [3, 0, false], [4, 3, true]]);
});
test("контакти: перемичка — розмова через північ, пауза до 30 хв, двоє авторів", () => {
    const night = (gap, b = "B") => S.joints([message(0, 86400 - 60, "A"), message(1, gap - 60, b), message(1, gap, "A")], 2026, [DAY, DAY + 1]).map(j => j.bridge);
    assert.deepEqual(night(1800), [true, false]);
    assert.deepEqual(night(1801), [false, false]);
    assert.deepEqual(night(600, "A"), [false, false]);
});
test("контакти: новорічна ніч з'єднує роки, перемичка належить 31 грудня", () => {
    const list = [message(-1, 86300, "A"), message(-1, 86350, "B"), message(0, 30, "A")];
    assert.deepEqual(S.joints(list, 2025, [DAY - 1, DAY]).map(j => [j.count, j.live, j.bridge]), [[2, true, true]]);
    assert.deepEqual(S.joints(list, 2026, [DAY - 1, DAY]).map(j => [j.count, j.live, j.bridge]), [[1, true, false]]);
});
test("паяння: підсумок, легенда, підказки", () => {
    const v = open([...live("2026-03-01"), ...live("2026-03-02", "23:5"), row("2026-03-02 23:59", "B"), row("2026-03-03 00:10", "A"), row("2026-03-05 12:00", "A")]), texts = v.texts();
    assert.ok(texts.includes("Надійний контакт: 2 з 5 днів"));
    ["жива розмова: 2", "не розговорилися: 2", "через північ: 1", "тиша: 1"].forEach(t => assert.ok(texts.includes(t), t));
    const tips = v.all("rect.column"), at = (m, d) => v.tip(tips[(Date.UTC(2026, m, d) - Date.UTC(2026, 0, 1)) / 864e5]);
    assert.equal(tips.length, 365);
    assert.deepEqual(at(2, 2), ["2 бер 2026", "Повідомлень: 4", "A: 2", "B: 2", "Надійний контакт: була жива розмова", "Перемичка: говорили через північ"]);
    assert.equal(at(2, 3).at(-1), "Холодна пайка: живої розмови не було");
    assert.deepEqual(at(2, 4), ["4 бер 2026", "Порожній отвір: тиша"]);
    assert.deepEqual(at(5, 1), ["1 чер 2026", "Поза даними"]);
    clean(v);
});
test("паяння: паяльник стоїть біля останнього дня незакінченого року, а в повному році його немає", () => {
    const rows = [...live("2025-12-30"), ...live("2026-02-10")];
    assert.equal(open(rows, "2026").all(".iron").length, 1);
    assert.equal(open(rows, "2025").all(".iron").length, 0);
    const [, x, y] = open(rows, "2026").all(".iron")[0].getAttribute("transform").match(/translate\(([\d.]+) ([\d.]+)\)/).map(Number);
    assert.ok(Math.abs(x - 4 - (92 + 9 * (800 - 42 - 92) / 30)) < 0.2 && Math.abs(y - 4 - (126 + 27.6)) < 0.2);
});
test("паяння: кожен день має одне місце на платі, високосний рік, перемичка на межі місяців", () => {
    for (place of [[800, 500], [2600, 500]]) {
        const rows = [...live("2024-01-01"), ...live("2024-01-31", "23:5"), row("2024-02-01 00:05", "B"), ...live("2024-12-31")];
        const v = open(rows, "2024"), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2], cells = v.all("rect.column");
        assert.equal(new Set(cells.map(c => c.getAttribute("x") + "," + c.getAttribute("y"))).size, 366);
        cells.forEach(c => assert.ok(+c.getAttribute("x") > 0 && +c.getAttribute("x") + +c.getAttribute("width") < w));
        assert.equal(v.all("path.solder-bridge").length, 2 + 1);          // два обрізки на краях рядків і знак у легенді
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
