import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const AB = ["Оля", "Тарас"], first = (y, m = 1, d = 1) => Date.UTC(y, m - 1, d) / 864e5, two = n => String(n).padStart(2, "0");
let id = 0;
const message = (day, seconds, author) => ({ id: ++id, day, seconds, author, type: "text", duration: 0, text: "привіт" });
/** Щодня talks(day) розмов о 9:00, 13:00, 17:00…, кожна з size повідомлень по черзі через gap секунд. */
const chat = (from, to, talks, size, gap) => {
    const list = [];
    for (let day = from; day <= to; day++) for (let t = 0; t < talks(day); t++) for (let k = 0; k < size; k++) list.push(message(day, 32400 + t * 14400 + k * gap, AB[k % 2]));
    return list;
};
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));

test("часто чи довго: розмови на день, тривалість і кількість повідомлень по кварталах і роках", () => {
    const known = [first(2025), first(2026, 12, 31)];
    const list = [...chat(known[0], first(2025, 12, 31), () => 1, 11, 120), ...chat(first(2026), known[1], () => 3, 5, 60)];
    const found = S.talkPace(list, AB, known);
    assert.equal(found.quarters.length, 8);
    assert.deepEqual(found.years.map(y => [y.year, y.talks, y.days, y.minutes, y.size]), [[2025, 365, 365, 20, 11], [2026, 1095, 365, 4, 5]]);
    assert.deepEqual([found.quarters[0].quarter, found.quarters[0].days, found.quarters[0].perDay], [0, 90, 1]);
    assert.equal(found.quarters[7].perDay, 3);
});
test("часто чи довго: пауза понад 30 хвилин ділить розмову, а монолог — не розмова", () => {
    const known = [first(2025), first(2025, 12, 31)];
    const split = chat(...known, () => 1, 4, 1900), alone = chat(...known, () => 1, 3, 60).map(m => ({ ...m, author: "Оля" }));
    assert.equal(S.talkPace(split, AB, known), null);
    assert.equal(S.talkPace(alone, AB, known), null);
    assert.equal(S.talkPace(chat(...known, () => 1, 4, 60), ["Оля"], known), null);
});
test("часто чи довго: квартал із малою кількістю днів чи розмов не рахується", () => {
    const known = [first(2025, 3, 10), first(2026, 6, 30)];
    const found = S.talkPace(chat(...known, day => day < first(2025, 10, 1) ? 1 : day < first(2026) ? 0 : 2, 4, 60), AB, known);
    assert.deepEqual(found.quarters.map(q => [q.year, q.quarter]), [[2025, 1], [2025, 2], [2026, 0], [2026, 1]]);
    assert.deepEqual(found.years.map(y => y.year), [2025, 2026]);
});

const rows = () => {
    const list = [];
    for (let y = 2024; y <= 2026; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
        const talks = y === 2024 ? 1 : 3, size = y === 2024 ? 12 : 4;
        for (let t = 0; t < talks; t++) for (let k = 0; k < size; k++) list.push(row(`${y}-${two(m)}-${two(d)} ${two(9 + 4 * t)}:${two(2 * k)}`, AB[k % 2]));
    }
    return list;
};
test("часто чи довго: екран без кнопок року, заголовок порівнює роки, у цятках і таблиці підказки", () => {
    place = [1400, 600];
    const v = create(); v.update(rows()); v.click("Часто чи довго");
    assert.equal(v.all(".years").length, 0);
    const texts = v.texts();
    assert.ok(texts.includes("Розмов стало у 3,0 раза більше, а кожна у 3,7 раза коротша, ніж у 2024-му"), texts.slice(0, 3).join(" | "));
    ["По роках", "2024", "2025", "2026", "22 хв", "6,0 хв", "12", "4", "зараз"].forEach(t => assert.ok(texts.includes(t), t));
    assert.equal(v.all("circle.pace-dot").length, 12);
    assert.deepEqual(v.tip(v.all("circle.pace-dot")[0]), ["Січень – березень 2024", "Розмов: 84, на день 0,92", "Звичайна триває 22 хв", "Повідомлень у звичайній: 12"]);
    const years = v.all("rect.column").map(node => v.tip(node)).filter(t => /рік$/.test(t[0]));
    assert.deepEqual(years.map(t => t[0]), ["2024 рік", "2025 рік", "2026 рік"]);
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
test("часто чи довго: замало кварталів — пояснення", () => {
    place = [1000, 600];
    const v = create(); v.update(rows().slice(-500)); v.click("Часто чи довго");
    assert.ok(v.element.textContent.includes("Потрібно щонайменше чотири квартали, у кожному 20 розмов, де писали обоє."));
});
