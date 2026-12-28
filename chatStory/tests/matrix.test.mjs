import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author, type = "text") => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: at % 86400, author, type, duration: 0, text: "" });
const TYPES = { t: "text", v: "voice_message", s: "sticker", p: "photo", g: "animation", c: "video_message" };
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
/** Пари «A пише, B відповідає»: "tv" — на текст голосовим; пари розділено добою, щоб A не «відповідав» на B. */
const pairs = list => list.flatMap((p, k) => { const d = new Date(Date.UTC(2026, 0, 1) + (k % 300) * 864e5).toISOString().slice(0, 10), h = String(2 + 8 * Math.floor(k / 300)).padStart(2, "0"); return [row(`${d} ${h}:00`, "A", TYPES[p[0]], "", 5), row(`${d} ${h}:05`, "B", TYPES[p[1]], "", 5)]; });
const times = (n, p) => new Array(n).fill(p);
const open = rows => { const v = create(); v.update(rows); v.click("LED-матриця"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const lamp = (v, who, i, j) => v.all("g.lamp")[who * 36 + i * 6 + j];

test("відповіді: останнє повідомлення одного й перше у відповідь другого, у межах паузи й року", () => {
    const list = [message(0, "A"), message(10, "A", "voice_message"), message(20, "C"), message(30, "B", "sticker"), message(40, "B"), message(50, "A", "video_message"),
        message(50 + 6 * 3600, "B", "photo"), message(51 + 12 * 3600, "A")];
    const got = S.answers(list, ["A", "B"], 6, 2026).map(g => g.map(l => l.map(a => a.count)));
    const at = (who, i, j) => got[who][i][j];
    assert.equal(at(1, 1, 2), 1);        // на голосове стікер
    assert.equal(at(0, 0, 5), 1);        // на текст кружечок, він серед «інше»
    assert.equal(at(1, 5, 3), 1);        // рівно 6 годин ще відповідь
    assert.equal(got.flat(2).reduce((a, b) => a + b, 0), 3);
    assert.equal(S.answers(list, ["A", "B"], 6, 2025).flat(2).reduce((s, a) => s + a.count, 0), 0);
});
test("відповіді: частки рядка дають 1, золоте — вдвічі частіше й не випадково", () => {
    const grid = (rows) => { const v = open(rows); return S.answers(v.visual.messages, ["A", "B"], 1, 2026)[1]; };
    const line = grid(pairs([...times(200, "tt"), ...times(10, "tv"), ...times(20, "vv"), ...times(20, "vt")]));
    assert.ok(Math.abs(line[1].reduce((s, a) => s + a.share, 0) - 1) < 1e-9);
    assert.ok(line[1][1].often && !line[1][0].often && !line[0][1].often);
    assert.ok(Math.abs(line[1][1].usual - 30 / 250) < 1e-9);
    // той самий надлишок, але на кількох випадках — ще не закономірність
    assert.ok(!grid(pairs([...times(200, "tt"), ...times(10, "tv"), ...times(4, "vv"), ...times(16, "vt")]))[1][1].often);
});
test("відповіді: на випадкових даних золотих майже немає", () => {
    let seed = 3; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, kind = () => ["text", "text", "text", "text", "text", "voice_message", "sticker", "photo", "animation", "file"][Math.floor(10 * R())];
    let gold = 0; for (let i = 0; i < 30; i++) { const list = Array.from({ length: 1500 }, (_, k) => message(k * 60, k % 2 ? "B" : "A", kind())); gold += S.answers(list, ["A", "B"], 6).flat(2).filter(a => a.often).length; }
    assert.ok(gold <= 3, String(gold));
});
test("матриця: заголовок, відсотки, замало відповідей, підказка", () => {
    const back = Array.from({ length: 30 }, (_, k) => { const d = new Date(Date.UTC(2026, 10, 1) + k * 864e5).toISOString().slice(0, 10), h = "15"; return [row(`${d} ${h}:00`, "B", "voice_message", "", 5), row(`${d} ${h}:01`, "A", k % 3 ? "text" : "voice_message", "", 5)]; }).flat();
    const v = open([...pairs([...times(100, "tt"), ...times(15, "vv"), ...times(10, "vt"), ...times(5, "st")]), ...back]);
    assert.ok(v.texts().includes("На голосове B відповідає голосовим у 60% випадків, A у 33%"));
    assert.equal(lamp(v, 1, 1, 1).querySelector(".percent").textContent, "60");
    assert.equal(lamp(v, 1, 2, 0).querySelector(".percent").textContent, "");
    assert.deepEqual(v.tip(lamp(v, 1, 1, 1)), ["Прийшло: голосове, відповідь: голосове", "B: 15 з 25 (60,0%)", "Серед усіх відповідей: 11,5%"]);
    assert.equal(v.tip(lamp(v, 1, 2, 0))[1], "B: 5 з 5, замало для відсотка");
    clean(v);
});
test("матриця: без голосових загальний заголовок, один автор, рік без відповідей", () => {
    assert.ok(open(pairs(times(30, "tt"))).texts().includes("Чим ви відповідаєте одне одному"));
    assert.ok(open([row("2026-01-01 10:00", "A")]).element.textContent.includes("потрібні двоє авторів"));
    assert.ok(open([row("2026-01-01 10:00", "A"), row("2026-01-05 10:00", "B")]).element.textContent.includes("відповідей немає"));
});
test("матриця: рядки й стовпці не замикаються, усе в межах полотна", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500]]) {
        const v = open(pairs(times(30, "tt"))), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        const tracks = v.all("path.copper:not(.below)").map(p => [...p.getAttribute("d").matchAll(/l12 -23H([\d.]+)/g)]);
        assert.deepEqual(tracks.map(t => t.length), [6, 6]);
        const pads = v.all("circle.tin").map(c => [+c.getAttribute("cx"), +c.getAttribute("cy")]), rows = new Set(pads.filter((_, k) => k % 2 === 0).map(p => p[1]));
        // контакт катода не лежить на доріжці рядка, а доріжка стовпця не проходить крізь корпус сусіднього світлодіода
        pads.filter((_, k) => k % 2).forEach(([, y]) => rows.forEach(r => assert.ok(Math.abs(r - y) > 8)));
        const step = pads[2][0] - pads[0][0], drop = pads[1][0] - pads[0][0];
        assert.ok(step - 15 > drop + 2.25 && drop > 15 + 2.25, `${step} ${drop}`);
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
