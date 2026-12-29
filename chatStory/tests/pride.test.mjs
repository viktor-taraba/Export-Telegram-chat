import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5, H = 3600;
const message = (at, author) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type: "text", duration: 0, text: "" });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const when = seconds => new Date(Date.UTC(2026, 0, 1) + seconds * 1000).toISOString().slice(0, 19).replace("T", " ");
const open = rows => { const v = create(); v.update(rows); v.click("Гордість і упередження"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
const hold = (hours, broke = true) => ({ hours, broke });
/** Щодня: Оля пише о 10:00 і знову через a годин, Тарас о 20:00 і знову через b годин. */
const days = (n, a, b) => Array.from({ length: n }, (_, d) => [[10, "Оля"], [10 + a, "Оля"], [20, "Тарас"], [20 + b, "Тарас"]].map(([h, who]) => row(when(d * 86400 + h * H), who))).flat();

test("гордість: крива враховує мовчання, які перервав співрозмовник", () => {
    // 2 год: озвалася; 3 год: відповіли; 4 год: озвалася — лишається (1 − 1/3) · (1 − 1/1)
    const curve = S.survival([hold(4), hold(2), hold(3, false)]);
    assert.deepEqual(curve.map(p => p[0]), [1, 2, 4]); near(curve[1][1], 2 / 3); near(curve[2][1], 0);
    near(S.lasting(curve, 1.9), 1); near(S.lasting(curve, 2), 2 / 3); near(S.lasting(curve, 3.5), 2 / 3); near(S.lasting(curve, 9), 0);
    // однакова мить: хто мовчав і кого перервали, обоє ще серед тих, що тривають
    near(S.survival([hold(2), hold(2, false), hold(5)])[1][1], 2 / 3);
    assert.deepEqual(S.survival([]), [[1, 1]]);
});
test("гордість: чиє мовчання і якого року", () => {
    const last = 365 * 86400 - H, list = [message(0, "A"), message(H, "A"), message(3 * H + 1, "A"), message(3 * H + 5, "C"), message(9 * H, "B"), message(last, "B"), message(last + 5 * H, "B")];
    const [a, b] = S.restraint(list, ["A", "B"], 2026);
    assert.deepEqual(a.holds.map(h => h.broke), [true, false]);          // рівно година — ще не мовчання; третя людина не заважає
    near(a.holds[0].hours, 2 + 1 / H);
    assert.equal(b.holds.length, 2);                                     // мовчання через Новий рік належить старому
    assert.equal(S.restraint(list, ["A", "B"], 2027)[1].holds.length, 0);
});
test("гордість: половина мовчань і чи справді хтось мовчить довше", () => {
    const [a] = S.restraint([0, 2, 5, 9, 14].map(h => message(h * H, "A")), ["A", "B"], 2026);
    assert.equal(a.half, 3);                                             // мовчання 2, 3, 4, 5 год
    assert.ok(isNaN(S.restraint([message(0, "A"), message(5 * H, "B")], ["A", "B"])[0].half));
    const long = Array.from({ length: 40 }, (_, i) => hold(8 + i % 5)), short = Array.from({ length: 40 }, (_, i) => hold(2 + i % 5));
    assert.ok(S.prouder(long, short) > 1.96 && S.prouder(short, long) < -1.96);
    assert.ok(Math.abs(S.prouder(long, long)) < 1e-9);
    assert.equal(S.prouder([], []), 0);
    // без перерваних мовчань збігається з уже перевіреним логранговим тестом «Осцилографа»
    const x = [2, 3, 3, 7, 9], y = [2, 4, 5, 5, 6]; near(S.prouder(x.map(h => hold(h)), y.map(h => hold(h))), S.logrank(x, y));
});
test("упередження: день від 05:00, перша година, третини, останній день не береться", () => {
    const at = (d, h, n) => Array.from({ length: n }, (_, i) => message(d * 86400 + h * H + i, "A"));
    const list = [...at(0, 9, 1), ...at(0, 10, 10), ...at(1, 9, 5), ...at(1, 12, 20), ...at(2, 9, 9), ...at(2, 12, 30), ...at(3, 4, 2), ...at(3, 9, 1)];
    const r = S.impressions(list, 2026);
    assert.deepEqual(r.days.map(d => [d.first, d.rest]), [[1, 10], [5, 20], [9, 32]]);          // рівно за годину — вже решта; 04:00 належить попередньому дню
    assert.deepEqual(r.flow, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); assert.equal(r.right, 1); near(r.chance, 1 / 3);
    const same = S.impressions([0, 1, 2, 3].flatMap(d => at(d, 9, 2)), 2026);
    assert.deepEqual(same.days.map(d => [d.hint, d.fact, d.wrong]), Array(3).fill([1, 1, 0]));   // однакові дні — усі звичайні
    assert.equal(same.chance, 1);
    assert.deepEqual(S.impressions([], 2026).days, []);
});
test("упередження: рік дня, навіть якщо він закінчується вже в наступному", () => {
    const list = [message(364 * 86400 + 23 * H, "A"), message(365 * 86400 + 2 * H, "A"), message(365 * 86400 + 9 * H, "A"), message(367 * 86400, "A")];
    assert.deepEqual(S.impressions(list, 2026).days.map(d => [d.first, d.rest]), [[1, 1]]);
    assert.equal(S.impressions(list, 2027).days.length, 1);
});
test("гордість і упередження: екран, підказки", () => {
    const v = open(days(60, 2, 5)), text = v.texts();
    assert.ok(text.some(t => t.startsWith("Довше мовчить Тарас, перше враження вгадує ")), text.join("|"));
    assert.ok(text.includes("2 год") || text.includes("2 год 0 хв"), text.join("|"));
    const oslo = v.all(".body svg > g").find(g => g.textContent.includes("Оля"));
    assert.deepEqual(v.tip(oslo), ["Оля: мовчань без відповіді 120", "Людина озвалася знову: 60", "Раніше відповіли їй: 60"]);
    assert.match(v.tip(v.all(".sheet")[0]).join("|"), /^Минуло .*, відповіді нема\|Оля: мовчить далі у \d+% випадків\|Тарас: мовчить далі у \d+% випадків$/);
    assert.deepEqual(v.tip(v.all(".silk-ribbon")[0]), ["Днів: 59", "Перша година: звичайна", "Решта дня: звичайна"]);
    clean(v);
});
test("гордість і упередження: замало даних, один автор", () => {
    const few = open(days(3, 2, 5));
    assert.ok(few.texts().includes("замало даних") && few.texts().includes("Замало днів: потрібно від 30, є 2") && few.texts().includes("Гордість і упередження"));
    clean(few);
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
});
test("гордість і упередження: підписи в межах полотна", () => {
    for (place of [[800, 520], [1400, 520], [2600, 520], [500, 900]]) {
        const v = open(days(60, 2, 5)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
