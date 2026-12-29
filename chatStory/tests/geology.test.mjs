import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const AB = ["Оля", "Тарас"], D0 = Date.UTC(2024, 0, 1) / 864e5;
const times = (n, make) => Array.from({ length: n }, (_, k) => make(k));
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
/** Дні from..to: per повідомлень на день, type і text за номером. */
const span = (from, to, per, { type = () => "text", text = () => "привіт, як справи", hour = 12 } = {}) => times(to - from, d => times(per, k => {
    const day = D0 + from + d, kind = type(d * per + k);
    return { id: (from + d) * 1000 + k, day, seconds: hour * 3600 + k * 90, author: AB[k % 2], type: kind, duration: kind === "voice_message" ? 20 : 0, text: kind === "text" ? text(d * per + k) : "" };
})).flat();
const toRows = list => list.map(m => { const d = new Date((m.day * 86400 + m.seconds) * 1000).toISOString(); return row(`${d.slice(0, 10)} ${d.slice(11, 19)}`, m.author, m.type, m.text, m.duration || null); });
const find = list => S.geology(list, AB, S.bounds(list));
const open = list => { const v = create(); v.update(toRows(list)); v.click("Геологія чату"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const story = [...span(0, 366, 8), ...span(366, 731, 8, { type: k => k % 2 ? "text" : "voice_message", text: k => k % 5 ? "добре" : "їдемо 🚲" }), ...span(731, 1090, 30, { hour: 23 })];

test("геологія: межі там, де змінилися звички", () => {
    const eras = find(story);
    assert.deepEqual(eras.map(e => [e.from - D0, e.to - D0]), [[0, 365], [366, 730], [731, 1089]]);
    assert.equal(eras.reduce((s, e) => s + e.counts.reduce((a, b) => a + b), 0), story.length);
    const voice = eras[1].tags.find(t => t.mark === "voice");
    assert.ok(voice.high && Math.abs(voice.value - 0.5) < 0.01 && voice.rest === 0);
    assert.ok(eras[2].tags.some(t => t.mark === "night" && t.high && t.value === 1 && t.rest === 0));
    eras.forEach(e => e.tags.forEach(t => assert.ok(t.high ? t.value > t.rest : t.value < t.rest)));
});
test("геологія: скам'янілість — емодзі, якого в інші часи майже немає", () => {
    const eras = find(story);
    assert.deepEqual(eras[1].fossils.map(f => f.emoji), ["🚲"]);
    assert.ok(eras[1].fossils[0].count > 100 && eras[1].fossils[0].rest === 0);
    assert.deepEqual([eras[0].fossils, eras[2].fossils], [[], []]);
});
test("геологія: сталий чат — одна епоха, випадковість меж не робить", () => {
    assert.equal(find(span(0, 800, 6)).length, 1);
    let seed = 11, extra = 0; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = () => { let u = 0; for (let i = 0; i < 6; i++) u += R(); return (u - 3) / 0.71; };
    for (let i = 0; i < 60; i++) extra += S.segments(times(60, () => times(8, N))).length - 1;
    assert.ok(extra <= 6, "зайвих меж " + extra);          // на 60 випадкових чатів
});
test("геологія: стрибок однієї риси помітно, а поступові дрібні коливання ні", () => {
    let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = () => { let u = 0; for (let i = 0; i < 6; i++) u += R(); return (u - 3) / 0.71; };
    const parts = S.segments(times(48, i => times(8, k => N() + (k === 2 && i >= 20 ? 6 : 0))));
    assert.deepEqual(parts, [[0, 20], [20, 48]]);
});
test("геологія: відрізки покривають усе, не коротші за три місяці, їх не більше ніж вісім", () => {
    let seed = 3; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const n of [6, 7, 23, 60, 130]) {
        const parts = S.segments(times(n, k => times(8, j => 9 * ((k / 5 | 0) * (j + 3) % 4) + R())));
        assert.equal(parts[0][0], 0); assert.equal(parts.at(-1)[1], n);
        parts.forEach(([a, b], i) => assert.ok(b - a >= 3 && (!i || parts[i - 1][1] === a)));
        assert.ok(parts.length <= 8 && (n < 20 || parts.length > 1));
    }
});
test("геологія: менше ніж пів року — не рахуємо, коротким крайнім місяцям епоха не потрібна", () => {
    assert.equal(find(span(0, 120, 5)), null);
    assert.ok(open(span(0, 60, 2)).element.textContent.includes("щонайменше 6 місяців"));
    const eras = find([...span(26, 400, 5), ...span(400, 431, 5)]);
    assert.equal(eras[0].from, D0 + 26);
    assert.equal(eras.at(-1).to, D0 + 430);
});
test("геологія: екран, підказки, без вибору року", () => {
    const v = open(story);
    assert.equal(v.all(".years").length, 0);
    assert.ok(v.texts().some(t => /^У чаті 3 епохи, зараз \S+зой$/.test(t)), v.texts().join("|"));
    const names = v.all("text.era").map(n => n.firstChild.textContent);
    assert.equal(new Set(names).size, 3);
    assert.ok(names.includes("Голосозой"), names.join());
    const tip = v.tip(v.all("path.column")[1]);
    assert.equal(tip[1], "1 січ 2025 – 31 гру 2025");
    assert.ok(tip.some(t => t.startsWith("50% голосових, в інші часи 0,0%")), tip.join("|"));
    assert.ok(tip.some(t => /^🚲 \d+ раз\S*, в інші епохи 0$/.test(t)), tip.join("|"));
    clean(v);
});
test("геологія: одна епоха, тихий рік посередині, один автор", () => {
    const calm = open(span(0, 500, 4));
    assert.ok(calm.texts().includes("Одна епоха: звички чату не змінювалися"));
    clean(calm);
    const hole = open([...span(0, 300, 9), ...span(700, 1000, 9)]);
    assert.ok(hole.texts().some(t => t.includes("Тихозой")), hole.texts().join("|"));
    hole.all("path.column").forEach(p => hole.tip(p)); clean(hole);
    clean(open(story.map(m => ({ ...m, author: "Оля" }))));
});
test("геологія: шари не перетинаються й підписи в межах полотна", () => {
    for (place of [[800, 520], [1400, 520], [2600, 520]]) {
        const v = open(story), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 520, t.textContent));
        v.all("path.column").forEach(p => {
            const [low, up] = p.getAttribute("d").slice(1, -1).split("L").map(s => s.split(" ").map(Number)).reduce((acc, q, i, all) => { acc[i < all.length / 2 ? 0 : 1].push(q); return acc; }, [[], []]);
            up.reverse().forEach(([x, y], i) => { assert.equal(x, low[i][0]); assert.ok(low[i][1] - y > 15); });
        });
        clean(v);
    }
    place = [0, 0];
});
