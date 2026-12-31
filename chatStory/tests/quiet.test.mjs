import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row } = harness;

const AB = ["Оля", "Тарас"];
let id = 0;
const message = (day, author, type = "text", seconds = 43200) => ({ id: ++id, day, seconds, author, type, duration: type === "voice_message" ? 9 : 0, text: type === "text" ? "привіт" : "" });
// Оля пише щодня, крім 5-го (у той день мовчать обоє), Тарас — 2, 3, 4 і 9-го. Голосові: Тарас 3-го, Оля 8-го
const chat = () => [
    ...[1, 2, 3, 4, 6, 7, 8, 9, 10].map(d => message(d, "Оля")), ...[2, 4, 9].map(d => message(d, "Тарас", "text", 50000)),
    message(3, "Тарас", "voice_message", 60000), message(8, "Оля", "voice_message", 70000), message(8, "Оля", "voice_message", 30000)
];
const short = r => [r.from, r.to, r.days, r.span, r.messages, r.first, r.open];

test("без голосових: серії днів листування, де не було голосових, разом і для кожного", () => {
    const [both, ola, taras] = S.silences(chat(), AB);
    assert.deepEqual([both.who, ola.who, taras.who], [-1, 0, 1]);
    // 5-те мовчали: серія 4–7 має 3 дні листування з 4 календарних
    assert.deepEqual(both.runs.map(short), [[4, 7, 3, 4, 4, false, false], [1, 2, 2, 2, 3, true, false], [9, 10, 2, 2, 3, false, true]]);
    assert.deepEqual(both.runs[0].counts, [3, 1]);
    assert.deepEqual([both.runs[0].ended.author, both.runs[0].ended.seconds], ["Оля", 30000], "перериває перше голосове того дня");
    assert.deepEqual([both.active, both.voiced], [9, 2]);
    // голосове Тараса 3-го не перериває серію Олі
    assert.deepEqual(ola.runs.map(short), [[1, 7, 6, 7, 6, true, false], [9, 10, 2, 2, 2, false, true]]);
    assert.deepEqual(taras.runs.map(short), [[4, 9, 2, 6, 2, false, true], [2, 2, 1, 1, 1, true, false]]);
    assert.equal(taras.runs[0].ended, null);
});

test("без голосових: щодня з голосовими — серій немає; без жодного голосового — одна серія", () => {
    const daily = [1, 2, 3].flatMap(d => [message(d, "Оля", "voice_message"), message(d, "Тарас")]);
    const [both, ola, taras] = S.silences(daily, AB);
    assert.deepEqual([both.runs.length, ola.runs.length, taras.voiced], [0, 0, 0]);
    assert.deepEqual(taras.runs.map(short), [[1, 3, 3, 3, 3, true, true]]);
    assert.equal(S.silences(daily, ["Оля"]).length, 1, "з одним автором — лише його смужка");
});

test("без голосових: голосові через день — найдовша серія в один день", () => {
    const half = Array.from({ length: 100 }, (_, d) => message(d + 1, "Оля", d % 2 ? "voice_message" : "text"));
    const [, ola] = S.silences(half, AB);
    assert.equal(ola.runs[0].days, 1);
    assert.equal(ola.runs.length, 50);
});

test("без голосових: екран у групі SQL, без кнопок року, з рекордами в заголовку й підказках", () => {
    const rows = [];
    const add = (d, who, type = "text", h = 12) => rows.push(row(`${d} ${h}:00`, who, type, type === "text" ? "привіт" : "", type === "voice_message" ? 12 : null));
    for (let day = 1; day <= 28; day++) { const d = `2025-02-${String(day).padStart(2, "0")}`; add(d, "Оля"); add(d, "Тарас", "text", 13); if (day % 7 === 0 && day < 28) add(d, "Тарас", "voice_message", 20); }
    for (let day = 1; day <= 10; day++) { const d = `2026-01-${String(day).padStart(2, "0")}`; add(d, "Оля"); add(d, "Тарас", day === 10 ? "voice_message" : "text", 14); }
    const v = create();
    v.update(rows);
    v.click("Без голосових");
    assert.equal(v.texts(".groups button.on")[0], "SQL");
    assert.equal(v.year(), undefined, "рік не вибирають: рекорди за весь чат");
    const texts = v.texts();
    // разом: 22–28 лютого й 1–9 січня поспіль, бо дні між ними без листування не рахуються
    assert.equal(texts[0], "Найдовше без голосових: разом 16 днів, Оля — жодного голосового, Тарас — 16 днів");
    assert.ok(texts.includes("22.02.25–09.01.26"), "період через Новий рік — тим самим ДД.ММ.РР");
    const dates = texts.filter(t => /^\d\d\.\d\d/.test(t) || /лют|січ/.test(t) && !/:/.test(t));
    assert.ok(dates.length >= 3 && dates.every(t => /^\d\d\.\d\d\.\d\d(–\d\d\.\d\d\.\d\d)?$/.test(t)), `усі дати в одному форматі: ${dates}`);
    assert.ok(!texts.some(t => /навмання/.test(t)), "без «навмання було б»");
    assert.ok(texts.includes("25") && texts.includes("26") && !texts.includes("2026"), "роки на смужках двома цифрами");
    assert.ok(texts.some(t => t.startsWith("WITH d AS")));
    const tip = v.tip(v.all("rect.column")[0]);
    assert.equal(tip[0], "Разом: 16 днів листування без голосових");
    assert.ok(tip.includes("22 лют 2025 – 9 січ 2026, календарних днів: 322"));
    assert.ok(tip.includes("Повідомлень: 32 (Оля 16, Тарас 16)"));
    assert.ok(tip.includes("Перервало голосове: Тарас, 10 січня 2026 о 14:00"));
    assert.ok(!texts.some(t => /NaN|undefined/.test(t)));
});

test("без голосових: без жодного голосового в чаті — пояснення замість екрана", () => {
    const v = create();
    v.update([row("2026-03-01 10:00", "Оля"), row("2026-03-02 10:00", "Тарас")]);
    v.click("Без голосових");
    assert.match(v.texts(".empty")[0], /жодного голосового/);
});
