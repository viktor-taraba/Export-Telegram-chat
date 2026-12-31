import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const first = (y, m = 1, d = 1) => Date.UTC(y, m - 1, d) / 864e5, two = n => String(n).padStart(2, "0");
let id = 0;
const message = (day, seconds, author = "Оля") => ({ id: ++id, day, seconds, author, type: "text", duration: 0, text: "привіт" });
/** Щодня per повідомлень, а в дні extra(day) — більше. */
const chat = (from, to, per, extra = () => 0) => {
    const list = [];
    for (let day = from; day <= to; day++) for (let k = 0; k < per + extra(day); k++) list.push(message(day, 36000 + k * 30, k % 2 ? "Тарас" : "Оля"));
    return list;
};
const on = (day, m, d) => { const x = new Date(day * 864e5); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));

test("спіраль: менше року даних — нічого", () => {
    assert.equal(S.spiral(chat(first(2026), first(2026, 12, 1), 4), [first(2026), first(2026, 12, 1)]), null);
});
test("спіраль: день, який щороку жвавіший, — традиція, сусідній день із нею не повторюється", () => {
    const known = [first(2022, 3, 1), first(2026, 6, 30)];
    const list = chat(...known, 5, day => on(day, 8, 8) ? 20 : on(day, 8, 9) ? 10 : on(day, 4, 1) && day < first(2024) ? 30 : 0);
    const found = S.spiral(list, known);
    assert.equal(found.counts.length, known[1] - known[0] + 1);
    assert.equal(found.rites.length, 1);
    const [rite] = found.rites;
    assert.deepEqual([rite.month, rite.date, rite.hot, rite.years.length], [7, 8, 4, 4]);
    assert.ok(Math.abs(rite.lift - 5) < 0.01, String(rite.lift));
    assert.deepEqual(rite.years.map(y => [y.count, y.usual]), [[25, 5], [25, 5], [25, 5], [25, 5]]);
});
test("спіраль: свято двох років із п'яти чи день без 10 повідомлень — не традиція", () => {
    const known = [first(2021), first(2025, 12, 31)];
    assert.deepEqual(S.spiral(chat(...known, 5, day => on(day, 3, 8) && day < first(2023) ? 40 : 0), known).rites, []);
    assert.deepEqual(S.spiral(chat(...known, 1, day => on(day, 3, 8) ? 7 : 0), known).rites, []);
});
test("спіраль: найжвавіший і найтихіший місяць за роками", () => {
    const known = [first(2023), first(2025, 12, 31)], month = day => new Date(day * 864e5).getUTCMonth();
    const found = S.spiral(chat(...known, 3, day => month(day) === 10 ? 4 : month(day) === 6 ? -2 : 0), known);
    assert.deepEqual(found.busiest, { month: 10, years: 3, of: 3 });
    assert.deepEqual(found.quietest, { month: 6, years: 3, of: 3 });
});

const rows = () => {
    const list = [];
    for (let y = 2023; y <= 2026; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
        const many = m === 8 && d === 8 ? 24 : 4;
        for (let k = 0; k < many; k++) list.push(row(`${y}-${two(m)}-${two(d)} 12:${two(k)}`, k % 2 ? "Тарас" : "Оля"));
    }
    return list;
};
test("спіраль: екран без кнопок року, з традицією, підказками й поясненням", () => {
    place = [1400, 600];
    const v = create(); v.update(rows()); v.click("Спіраль років");
    assert.equal(v.all(".years").length, 0);
    assert.ok(v.element.textContent.includes("Повідомлень за всі роки:"));
    const texts = v.texts();
    assert.ok(texts.includes("Щороку 8 серпня чат у 6,0 раза жвавіший, ніж зазвичай"), texts.slice(0, 4).join(" | "));
    assert.ok(texts.includes("8 серпня") && texts.includes("4 роки із 4"));
    ["2024", "2025", "2026", "сер", "січ"].forEach(t => assert.ok(texts.includes(t), t));
    assert.ok(v.all("path.spiral-day").length >= 2);
    const bars = v.all("rect.column").map(node => v.tip(node)).filter(t => t[0].startsWith("8 сер"));
    assert.deepEqual(bars[0], ["8 сер 2023", "Повідомлень: 24", "Звичайно в цю пору: 4 на день"]);
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
test("спіраль: курсор на витку показує день, а замало даних — пояснення", () => {
    place = [1000, 600];
    const v = create(); v.update(rows()); v.click("Спіраль років");
    const tip = v.tip(v.all("circle.column")[0]);
    assert.match(tip[0], /^\d+ [а-яі]+ 20\d\d$|^Поза даними$/);
    const few = create(); few.update(rows().slice(-400)); few.click("Спіраль років");
    assert.ok(few.element.textContent.includes("Для спіралі потрібно щонайменше рік чату."));
});
