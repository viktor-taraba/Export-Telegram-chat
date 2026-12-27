import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

let id = 0;
const say = (when, author = "A") => {
    const [d, t] = when.split(" ");
    return { id: ++id, day: S.toDay(d), seconds: S.toSeconds(t), author, type: "text", duration: 0, text: "" };
};
const d = S.toDay, pad = n => String(n).padStart(2, "0");
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Мандрівка роком"); return v; };
/** Підписані події: "число | підпис". */
const events = v => {
    const captions = v.all("text.event").map(e => e.nextSibling.textContent);
    return v.texts("text.event").map((t, i) => `${t.replace(/\s/g, " ")} | ${captions[i]}`);
};
const month = (v, k) => v.tip(v.all("rect.column")[k]);

test("мандрівка: круглі числа", () => {
    assert.deepEqual([1, 2, 4, 5, 99, 100, 199, 499, 8576, 10000, 49999].map(S.roundBelow), [1, 2, 2, 5, 50, 100, 100, 200, 5000, 10000, 20000]);
});
test("мандрівка: рекорд, серія, тиша й діалог", () => {
    const rows = [
        say("2026-01-05 10:00", "A"), say("2026-01-06 10:00", "B"), say("2026-01-07 10:00", "A"),                            // серія 3 дні
        say("2026-02-01 08:00", "A"), say("2026-02-01 08:04", "B"), say("2026-02-01 08:08", "A"), say("2026-02-01 20:00", "B"), // рекорд і діалог
        say("2026-02-02 09:00", "A")];
    const j = S.journey(rows, 2026);
    assert.deepEqual([j.first, j.last, j.total, j.active, j.round], [rows[0], rows[7], 8, 5, null]);
    assert.deepEqual(j.record, { day: d("2026-02-01"), count: 4 });
    assert.deepEqual(j.streak, { from: d("2026-01-05"), to: d("2026-01-07"), size: 3 });
    assert.deepEqual([j.silence.from, j.silence.to, j.silence.seconds], [rows[2], rows[3], 25 * 86400 - 7200]);
    assert.deepEqual([j.dialog.start, j.dialog.seconds], [rows[3], 480]);
    assert.equal(S.journey(rows, 2025), null);
    assert.equal(S.journey(rows, 2026, 60).dialog, null);      // коротша пауза з налаштувань розриває діалог
});
test("мандрівка: тиша через Новий рік належить року, у якому почалася", () => {
    const rows = [say("2025-12-20 10:00"), say("2026-01-10 10:00"), say("2026-01-12 10:00"), say("2027-02-01 10:00")];
    assert.equal(S.journey(rows, 2025).silence.seconds, 21 * 86400);
    assert.equal(S.journey(rows, 2026).silence.seconds, 385 * 86400);
    assert.equal(S.journey(rows, 2027).silence, null);         // після останнього повідомлення нічого не відомо
});
test("мандрівка: за рівної кількості рекордом є раніший день, а серія не переходить межу року", () => {
    const rows = ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02", "2026-03-01"].map(x => say(x + " 10:00"));
    const j = S.journey(rows, 2026);
    assert.deepEqual([j.record.day, j.streak.size, j.streak.from], [d("2026-01-01"), 2, d("2026-01-01")]);
});
test("мандрівка: події стоять у своїх місяцях, решта зупинок порожні", () => {
    const rows = [];
    for (let k = 0; k < 60; k++) rows.push(row(`2026-03-10 ${pad(Math.floor(k / 60) + 9)}:${pad(k % 60)}`, k % 2 ? "A" : "B"));
    for (let k = 0; k < 50; k++) rows.push(row(`2026-06-${pad(1 + k % 25)} 12:${pad(k)}`, "A"));
    rows.push(row("2026-01-02 07:05", "B"), row("2026-11-30 23:00", "A"));
    const v = open(rows);
    assert.deepEqual(v.all("circle.stop").map(c => c.getAttribute("class")).map(c => c.replace("stop", "").trim()),
        ["on", "", "on", "", "", "on", "", "", "", "", "on", "off"]);
    assert.deepEqual(events(v), ["2 січ, 07:05 | перше повідомлення", "60 | рекорд за день", "59 хв 0 с | найдовший діалог",
        "25 днів | без перерви", "158 днів | найдовша тиша", "112 | усього до 30 лис"]);
    // шостий місяць має три події: дві підписано, третя в підказці
    assert.ok(v.texts().includes("+1"));
    assert.ok(month(v, 5).some(t => t.startsWith("100-те повідомлення року: ")));
    assert.deepEqual(month(v, 0), ["Січень 2026", "Повідомлень: 1", "Перше повідомлення року: 2 січ 2026, 07:05", "Написано: B"]);
    assert.deepEqual(month(v, 1), ["Лютий 2026", "Повідомлень: 0"]);
    assert.deepEqual(month(v, 11), ["Грудень 2026", "Поза даними"]);
});
test("мандрівка: повний рік, одне повідомлення, один день", () => {
    const whole = open([row("2026-01-01 00:02", "A"), row("2026-12-31 23:59", "B")]);
    assert.equal(events(whole).at(-1), "2 | повідомлення за рік");
    assert.ok(!whole.texts().some(t => t.includes("поза даними")));
    assert.deepEqual(events(open([row("2026-05-05 05:05", "A")])), ["5 тра, 05:05 | перше повідомлення"]);
    const day = open([row("2026-05-05 05:05", "A"), row("2026-05-05 06:05", "B")]);
    assert.deepEqual(events(day), ["5 тра, 05:05 | перше повідомлення", "2 | усього до 5 тра"]);
});
test("мандрівка: вибраний рік, чужий автор і пауза діалогу з налаштувань", () => {
    const rows = ["2025-02-01 10:00", "2025-02-01 10:08", "2025-02-01 10:16"].map((t, i) => row(t, i % 2 ? "A" : "B"));
    rows.push(row("2026-01-01 10:00", "A"), row("2026-01-01 10:01", "B"), row("2026-02-02 10:00", "A"), row("2026-02-02 11:00", "B"), row("2026-03-03 10:00", "C"));
    const v = create();
    v.update(rows, { settings: { liveGap: 10 } });
    v.click("Мандрівка роком"); v.click("2025");
    assert.ok(events(v).includes("16 хв 0 с | найдовший діалог"));
    v.update(rows, { settings: { liveGap: 5 } });
    assert.ok(!events(v).some(e => e.includes("діалог")));
    const other = open([row("2026-01-01 10:00", "C"), row("2026-01-02 10:00", "A"), row("2026-01-02 10:01", "A"), row("2026-01-03 10:00", "B"), row("2026-01-04 10:00", "B")]);
    assert.ok(month(other, 0).includes("Написано: хтось інший"));
});
test("мандрівка: підписи не виходять за малюнок і не лягають на сусідні зупинки", () => {
    // найтісніше: по дві події в кожному ряду
    const v = open([row("2026-01-01 10:00", "A"), row("2026-01-01 10:02", "B"), row("2026-01-01 10:04", "A"), row("2026-01-31 10:00", "B")]);
    const stops = v.all("circle.stop").map(c => +c.getAttribute("cy"));
    const first = v.all("text.event").map(t => +t.nextSibling.getAttribute("y"));
    assert.equal(first.length, 2);
    assert.ok(Math.max(...first) + 4 < stops[4] - 24);
    assert.ok(stops[8] + 24 + 37 + 39 + 4 < 482 - 13);
    assert.equal(new Set(v.all("circle.stop").map(c => c.getAttribute("cx") + c.getAttribute("cy"))).size, 12);
});
