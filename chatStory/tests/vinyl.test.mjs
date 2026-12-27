import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const voice = (when, author, seconds, type = "voice_message") => row(when, author, type, "", seconds);
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Платівка голосових"); return v; };
/** Промені автора: від і до якої відстані від центра та кут у днях від 1 січня. */
const rays = (v, color, size = 365) => v.all("path.sound").filter(p => p.getAttribute("stroke") === color).flatMap(p =>
    [...p.getAttribute("d").matchAll(/M([\d.-]+) ([\d.-]+)L([\d.-]+) ([\d.-]+)/g)].map(m => {
        const [x1, y1, x2, y2] = m.slice(1).map((n, i) => n - 235);
        const turn = (Math.atan2(x2, -y2) / 2 / Math.PI + 1) % 1;
        return { from: Math.round(Math.hypot(x1, y1)), to: Math.round(Math.hypot(x2, y2)), day: Math.floor(turn * size) };
    }));
const RED = "#d9605a", BLUE = "#3f8fe0";

test("платівка: сума за днями, лише голосові з тривалістю", () => {
    const m = (day, author, duration, type = "voice_message") => ({ id: 1, day, seconds: 0, author, type, duration, text: "" });
    const days = S.voiceDays([m(5, "A", 30), m(5, "A", 40), m(5, "B", 10), m(5, "C", 5), m(6, "A", 0), m(6, "B", 60, "video_message"), m(7, "B", 1)], ["A", "B"]);
    assert.deepEqual([...days.entries()], [
        [5, { seconds: [70, 10, 5], counts: [2, 1, 1], total: 85 }], [7, { seconds: [0, 1, 0], counts: [0, 1, 0], total: 1 }]]);
});
test("платівка: перший автор назовні, другий усередину, масштаб спільний, день на своєму місці", () => {
    const v = open([voice("2026-01-01 10:00", "A", 400), voice("2026-04-11 10:00", "B", 100), voice("2026-12-31 10:00", "A", 1)]);
    assert.deepEqual(rays(v, RED), [{ from: 126, to: 187, day: 0 }, { from: 126, to: 129, day: 364 }]);
    assert.deepEqual(rays(v, BLUE), [{ from: 123, to: 92, day: 100 }]);       // учетверо менше: удвічі коротший промінь
    assert.equal(v.all("path.track.off").length, 0);
});
test("платівка: числа праворуч і рекордний день", () => {
    const v = open([voice("2026-03-01 10:00", "A", 3600), voice("2026-08-08 10:00", "A", 1000), voice("2026-08-08 11:00", "B", 2720), voice("2026-08-09 11:00", "B", 40), row("2026-09-01 10:00", "A")]);
    assert.deepEqual(v.texts("text.big"), ["2 год 2 хв", "1 год 2 хв"]);
    assert.ok(v.texts().includes("8 серпня, рекордний день"));             // найдовший день разом, хоч у жодного окремо він не рекордний
    assert.ok(v.texts().includes("голосових за 2026 рік, 4 шт."));
    assert.ok(v.texts().includes("A, назовні: 1 год 16 хв") && v.texts().includes("B, усередину: 46 хв 0 с"));
    const days = v.all("line.hit");
    assert.equal(days.length, 365);
    assert.deepEqual(v.tip(days[219]), ["8 сер 2026", "A: 16 хв 40 с, 1 шт.", "B: 45 хв 20 с, 1 шт."]);
    assert.deepEqual(v.tip(days[220]), ["9 сер 2026", "A: немає", "B: 40 с, 1 шт."]);
    assert.deepEqual(v.tip(days[221]), ["10 сер 2026", "Голосових немає"]);
    assert.deepEqual(v.tip(days[0]), ["1 січ 2026", "Поза даними"]);
    assert.equal(v.all("path.track.off").length, 2);
});
test("платівка: немає голосових, один автор, третя людина, інший рік", () => {
    const none = open([row("2026-01-01 10:00", "A"), voice("2026-01-02 10:00", "B", 9, "video_message"), voice("2025-05-05 10:00", "A", 9)]);
    assert.deepEqual(none.texts(".empty"), ["За цей рік голосових немає."]);
    none.click("2025");
    assert.equal(rays(none, RED).length, 1);
    const one = open([voice("2026-01-01 10:00", "A", 10), voice("2026-01-02 10:00", "A", 10)]);
    assert.ok(rays(one, RED).length === 2 && rays(one, RED).every(r => r.from >= 69 && r.from <= 70 && r.to > 180 && r.to < 190));
    assert.ok(one.texts().includes("A: 20 с"));
    const talk = [row("2026-01-01 10:00", "A"), row("2026-01-01 10:01", "A"), row("2026-01-01 10:02", "B"), row("2026-01-01 10:03", "B")];
    const third = open([...talk, voice("2026-01-02 10:00", "C", 30)]);
    assert.equal(third.all("path.sound").length, 0);
    assert.ok(third.texts().includes("Інші, не на платівці: 30 с"));
    assert.deepEqual(third.tip(third.all("line.hit")[1]), ["2 січ 2026", "A: немає", "B: немає", "Інші: 30 с, 1 шт."]);
});
test("платівка: високосний рік має 366 днів", () => {
    const v = open([voice("2024-02-29 10:00", "A", 10), voice("2024-12-31 10:00", "B", 10)]);
    assert.equal(v.all("line.hit").length, 366);
    assert.deepEqual(rays(v, RED, 366).map(r => r.day), [59]);
    assert.deepEqual(rays(v, BLUE, 366).map(r => r.day), [365]);
});
