import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author, type = "text") => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type, duration: 0, text: "" });
/** Розмова з літер: A і B — автори, gap секунд між повідомленнями. */
const talk = (start, letters, gap) => [...letters].map((a, i) => message(start + i * gap, a));
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const when = seconds => new Date(Date.UTC(2026, 0, 1) + seconds * 1000).toISOString().slice(0, 19).replace("T", " ");
const EVEN = "ABABABABABAB", ALONE = "AAAAAAAAAAAB";
/** n розмов: день за днем чотири різні танці. */
const party = n => Array.from({ length: n }, (_, k) => talk(k * 86400 + 36000, k % 4 < 2 ? EVEN : ALONE, k % 2 ? 120 : 10)).flat()
    .map(m => row(when((m.day - DAY) * 86400 + m.seconds), m.author === "A" ? "Оля" : "Тарас"));
const open = rows => { const v = create(); v.update(rows); v.click("Бал розмов"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("бал: темп, чергування й межі за медіанами всього чату", () => {
    const list = [talk(0, EVEN, 10), talk(86400, EVEN, 120), talk(2 * 86400, ALONE, 10), talk(3 * 86400, ALONE, 120)].flat(), r = S.dances(list, ["A", "B"], 2026);
    assert.deepEqual(r.list.map(d => d.kind), [0, 1, 2, 3]);
    assert.deepEqual(r.list.map(d => d.pace), [6, 0.5, 6, 0.5]);
    assert.ok(Math.abs(r.list[2].step - 1 / 11) < 1e-9 && r.list[0].step === 1);
    assert.equal(r.pace, 3.25);
    assert.deepEqual(S.partOf(r.list), [0.25, 0.25, 0.25, 0.25]);
    assert.deepEqual(S.partOf([]), [0, 0, 0, 0]);
});
test("бал: короткі й односторонні розмови не рахуються, пауза 30 хв розриває", () => {
    assert.equal(S.dances(talk(0, "ABABABABA", 10), ["A", "B"]).list.length, 0);
    assert.equal(S.dances(talk(0, "AAAAAAAAAAAA", 10), ["A", "B"]).list.length, 0);
    assert.equal(S.dances([...talk(0, "ABABAB", 10), ...talk(50 + 1801, "ABABAB", 10)], ["A", "B"]).list.length, 0);
    assert.equal(S.dances([...talk(0, "ABABAB", 10), ...talk(50 + 1800, "ABABAB", 10)], ["A", "B"]).list.length, 1);
    assert.equal(S.dances(talk(0, "ABCABABABABC", 10), ["A", "B"]).list[0].count, 10);          // третьої людини немає
});
test("бал: альбом — одне повідомлення, миттєва розмова не дає нескінченного темпу", () => {
    const album = Array.from({ length: 8 }, () => message(200, "A", "photo"));
    assert.equal(S.dances([...talk(0, "ABABABABA", 20), ...album, message(230, "B")], ["A", "B"]).list[0].count, 11);
    assert.equal(S.dances(talk(0, EVEN, 0), ["A", "B"]).list[0].pace, 22);
});
test("бал: рік розмови — за її початком, а межі спільні для всіх років", () => {
    const list = [...talk(0, EVEN, 10), ...talk(365 * 86400 - 60, EVEN, 60), ...talk(400 * 86400, ALONE, 60)];
    const [a, b] = [2026, 2027].map(y => S.dances(list, ["A", "B"], y));
    assert.deepEqual([a.list.length, b.list.length], [2, 1]);
    assert.equal(a.pace, b.pace); assert.equal(a.step, b.step);
});
test("бал: програма — танець, частка якого найбільше вища за звичну", () => {
    const dance = (month, kind) => ({ day: Date.UTC(2026, month, 5) / 864e5, seconds: 0, count: 10, time: 60, pace: 1, step: 1, kind });
    const list = [...Array(20).fill(0).map(() => dance(0, 0)), ...Array(12).fill(0).map(() => dance(1, 0)), ...Array(4).fill(0).map(() => dance(1, 3)), ...Array(7).fill(0).map(() => dance(2, 1))];
    const p = S.programme(list);
    assert.deepEqual(p.slice(0, 4).map(m => m.kind), [0, 3, -1, -1]);          // у лютому найбільше рилу, але вирізняється бесіда; у березні 7 розмов
    assert.equal(p[1].share, 0.25); assert.equal(p[2].count, 7);
});
test("бал: екран, підказки", () => {
    const v = open(party(120)), text = v.texts();
    assert.ok(text.some(t => t.startsWith("Найчастіший танець року — ")) && text.includes("Одна свічка — одна розмова, за рік їх 120"), text.join("|"));
    assert.ok(text.includes("швидко й по черзі, 25%"));
    const rows = v.all(".body svg > g"); assert.equal(rows.length, 12);
    assert.match(v.tip(rows[0]).join("|"), /^Січень: розмов 31\|(Рил|Менует|Соло за фортепіано|Бесіда біля стіни): \d+%, а за рік 25%$/);
    assert.deepEqual(v.tip(rows[11]), ["Грудень: розмов 0", "Замало розмов: потрібно від 8"]);
    assert.ok(v.tip(v.all(".sheet")[0]).length >= 2);
    const candles = v.all("path.candle").reduce((sum, p) => sum + p.getAttribute("d").match(/M/g).length, 0); assert.equal(candles, 120);
    clean(v);
});
test("бал: замало розмов, жодної, один автор", () => {
    const few = open(party(5)); assert.ok(few.texts().includes("Розмов: 5, для висновку замало")); clean(few);
    assert.ok(open([row("2026-01-01 10:00", "Оля"), row("2026-01-01 10:01", "Тарас")]).element.textContent.includes("немає розмов від 10"));
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
});
test("бал: усе в межах полотна", () => {
    for (place of [[800, 520], [1400, 520], [2600, 520], [500, 900]]) {
        const v = open(party(120)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
