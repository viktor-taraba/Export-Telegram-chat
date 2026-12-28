import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../src/germany.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const voice = (when, author, seconds, type = "voice_message") => row(when, author, type, "", seconds);
const open = rows => { const v = create(); v.update(rows); v.click("Дорога Німеччиною"); return v; };
const flat = list => list.map(t => t.replace(/\s/g, " "));
const HOUR = 3600;

test("дорога: відстані між містами й довжина кола", () => {
    const near = (a, b, km) => assert.ok(Math.abs(G.distance(G.CITIES.find(c => c.name === a), G.CITIES.find(c => c.name === b)) - km) < 6, `${a} — ${b}`);
    near("Гамбург", "Берлін", 255); near("Нюрнберг", "Мюнхен", 150); near("Кельн", "Дортмунд", 73);
    assert.equal(G.CITIES.length, 12);
    assert.equal(Math.round(G.LAP), 1861);
    assert.ok(Math.abs(G.LEGS.reduce((a, b) => a + b, 0) - G.LAP) < 1e-9);
});
test("дорога: де людина після скількох кілометрів", () => {
    assert.deepEqual(G.whereabouts(0), { laps: 0, leg: 0, part: 0 });
    const half = G.whereabouts(G.LEGS[0] + G.LEGS[1] / 2);
    assert.ok(half.laps === 0 && half.leg === 1 && Math.abs(half.part - 0.5) < 1e-9);
    const third = G.whereabouts(2 * G.LAP + G.LEGS[0] + 1);
    assert.deepEqual([third.laps, third.leg], [2, 1]);
    const end = G.whereabouts(G.LAP - 1e-7);
    assert.ok(end.laps === 0 && end.leg === 11 && end.part > 0.999 && end.part <= 1);
});
test("дорога: міста стоять на карті, траса проходить через них", () => {
    G.CITIES.forEach((c, i) => {
        assert.ok(c.at[0] > 0 && c.at[0] < G.WIDTH && c.at[1] > 0 && c.at[1] < 1000, c.name);
        assert.deepEqual(G.bend(i, 0), c.at);
        G.bend(i, 1).forEach((n, k) => assert.ok(Math.abs(n - G.CITIES[(i + 1) % 12].at[k]) < 1e-9));
    });
});
test("дорога: година голосових — 130 км, лише голосові, лише вибраний рік", () => {
    const v = open([voice("2026-02-01 10:00", "A", 10 * HOUR), voice("2026-02-02 10:00", "B", 20 * HOUR), voice("2026-07-02 10:00", "B", 2 * HOUR),
        voice("2026-07-03 10:00", "B", 9 * HOUR, "video_message"), voice("2025-07-03 10:00", "A", 50 * HOUR)]);
    assert.equal(flat(v.texts("text.label"))[0], "Поки ви говорили, можна було проїхати 4 160 км");
    assert.equal(v.texts("text.note")[0], "Це 2,2 кола Німеччиною");
    assert.deepEqual(flat(v.texts("text.board-text")), ["Голосовими Німеччиною, 2026", "A", "10 год 0 хв", "1 300 км", "B", "22 год 0 хв", "2 860 км", "Разом", "32 год 0 хв", "4 160 км"]);
    assert.deepEqual(flat(v.texts("text.haul-text")), ["3 900", "260"]);
    const months = v.all("rect.column");
    assert.equal(months.length, 12);
    assert.deepEqual(flat(v.tip(months[1])), ["Лютий 2026", "A: 1 300 км, 10 год 0 хв", "B: 2 600 км, 20 год 0 хв", "Разом: 3 900 км"]);
    assert.deepEqual(v.tip(months[3]), ["Квітень 2026", "Голосових немає"]);
    assert.deepEqual(v.tip(months[11]), ["Грудень 2026", "Поза даними"]);
    assert.match(v.texts("text.where")[0], /^A: коло 1, .+ — .+\. B: коло 2, .+ — .+$/);
});
test("дорога: ціле число кіл має правильну форму слова", () => {
    const lap = G.LAP / G.CRUISE * HOUR;
    for (const [n, text] of [[1, "Це 1 коло Німеччиною"], [3, "Це 3 кола Німеччиною"], [5, "Це 5 кіл Німеччиною"], [0.5, "Це 50% кола Німеччиною"]])
        assert.equal(open([voice("2026-02-01 10:00", "A", Math.ceil(lap * n) + 1)]).texts("text.note")[0], text);
});
test("дорога: немає голосових, один автор, третя людина", () => {
    assert.match(open([row("2026-01-01 10:00", "A")]).texts(".empty")[0], /голосових немає/);
    const alone = open([voice("2026-01-01 10:00", "A", HOUR)]);
    assert.ok(!alone.texts("text.board-text").includes("Разом"));
    const talk = ["A", "A", "B", "B"].map((a, i) => row(`2026-01-01 10:0${i}`, a));
    const third = open([...talk, voice("2026-01-02 10:00", "C", HOUR), voice("2026-01-02 10:00", "A", HOUR)]);
    assert.deepEqual(third.texts("text.board-text").filter(t => /^[^\d]+$/.test(t)), ["A", "B", "Інші", "Разом"]);
    assert.equal(third.texts("text.where")[0].includes("B:"), false);
    for (const v of [alone, third]) assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
