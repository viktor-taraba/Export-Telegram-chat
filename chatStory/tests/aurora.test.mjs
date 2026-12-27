import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Північне сяйво"); return v; };
const d = iso => Date.parse(iso) / 86400000;
const m = (when, author = "A") => { const [day, time] = when.split(" "), [h, min] = time.split(":"); return { id: 1, day: d(day), seconds: h * 3600 + min * 60, author, type: "text", duration: 0, text: "" }; };
const ends = (list, year = 2026) => [...S.evenings(list, year, S.bounds(list))].map(([day, e]) => [S.yearOf(day) + "-" + new Date(day * 864e5).toISOString().slice(5, 10), e.late / 60, e.count]);
/** Білі цятки: номер дня в році та година від 21:00. */
const tips = (v, size = 365) => [...v.all("path.tips")[0].getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)h0/g)]
    .map(t => [Math.floor((t[1] - 58) / 732 * size), +((386 - t[2]) / 40).toFixed(1)]);

test("сяйво: ніч до 05:00 належить попередньому вечору, 20:59 і 05:00 не рахуються", () => {
    assert.deepEqual(ends([m("2026-03-01 20:59"), m("2026-03-02 21:00"), m("2026-03-03 22:30"), m("2026-03-04 00:15"), m("2026-03-05 04:59"), m("2026-03-06 05:00")]),
        [["2026-03-02", 0, 1], ["2026-03-03", 195, 2], ["2026-03-04", 479, 1]]);
});
test("сяйво: новорічна ніч належить 31 грудня, ніч перед першим днем даних не береться", () => {
    const list = [m("2025-12-31 01:00"), m("2025-12-31 22:00"), m("2026-01-01 02:00"), m("2026-01-01 23:00"), m("2026-01-02 12:00")];
    assert.deepEqual(ends(list, 2025), [["2025-12-31", 300, 2]]);
    assert.deepEqual(ends(list, 2026), [["2026-01-01", 120, 1]]);
});
test("сяйво: цятка на висоті останнього повідомлення, тихий вечір без цятки", () => {
    const v = open([row("2026-01-01 21:00", "A"), row("2026-01-02 12:00", "B"), row("2026-01-04 00:00", "A"), row("2026-01-05 03:00", "B"), row("2026-01-06 12:00", "B")]);
    assert.deepEqual(tips(v), [[0, 0.1], [2, 3], [3, 6]]);
    assert.deepEqual(v.tip(v.all("rect.column")[1]), ["Вечір 2 січ 2026", "Після 21:00 повідомлень немає"]);
    assert.deepEqual(v.tip(v.all("rect.column")[2]), ["Вечір 3 січ 2026", "Останнє повідомлення: 00:00, уже після опівночі", "Останнім писав(ла): A", "Повідомлень після 21:00: 1"]);
    assert.ok(v.tip(v.all("rect.column")[5]).includes("Останній день даних, вечір може бути неповним"));
    assert.deepEqual(v.tip(v.all("rect.column")[6]), ["7 січ 2026", "Поза даними"]);
    assert.ok(v.texts().includes("Найпізніший вечір: 4 січня, до 03:00"));
    assert.ok(v.texts().includes("Вечорів із повідомленнями: 3, з них після опівночі: 2. Зазвичай до 00:00"));
});
test("сяйво: фіолетове лише після півночі, довгий тихий час без світла", () => {
    const boxes = (v, selector) => v.all(selector).flatMap(p => [...p.getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)h/g)].map(b => b.slice(1).map(Number)));
    const v = open([row("2026-01-10 23:59", "A"), row("2026-06-10 23:00", "B"), row("2026-06-11 04:00", "A"), row("2026-12-01 12:00", "A")]);
    const violet = boxes(v, "path.glow.late"), green = boxes(v, "path.glow:not(.late)"), x = n => 58 + 732 * n / 365;
    assert.ok(violet.length && violet.every(([left, low, high]) => low <= 266 && high < low && left > x(154) && left < x(166)));      // 266 — опівніч
    assert.ok(green.every(([, low, high]) => low <= 386 && high >= 265.9 && high < low));
    assert.ok(!green.some(([left]) => left > x(20) && left < x(150)));       // з лютого до травня вечорів не було
});
test("сяйво: немає вечорів, одна людина, третя людина, високосний рік", () => {
    const none = open([row("2026-01-01 10:00", "A"), row("2026-01-02 20:00", "B")]);
    assert.ok(none.texts().includes("Після 21:00 за 2026 рік повідомлень немає"));
    assert.equal(none.all("path.glow").length, 0);
    assert.doesNotMatch(none.element.innerHTML, /NaN|undefined|Infinity/);
    const third = open([row("2024-02-29 22:00", "A"), row("2024-02-29 22:01", "A"), row("2024-02-29 22:02", "B"), row("2024-02-29 22:03", "B"), row("2024-02-29 22:30", "C"), row("2024-12-31 23:00", "A")]);
    assert.equal(third.all("rect.column").length, 366);
    assert.deepEqual(tips(third, 366).map(t => t[0]), [59, 365]);
    assert.ok(third.tip(third.all("rect.column")[59]).includes("Останнім писав(ла): C"));
});
