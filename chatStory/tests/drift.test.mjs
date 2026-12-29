import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const AB = ["Оля", "Тарас"], D0 = Date.UTC(2023, 0, 1) / 864e5;
const times = (n, make) => Array.from({ length: n }, (_, k) => make(k));
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const NAME = "Хто на кого став схожий", LANG = { uk: "абвгґдеєжзиіїйк ", ru: "абвгдеёжзийклмн " };
const words = (n, set = LANG.uk) => times(n, k => k % 7 === 6 && k < n - 1 ? " " : set[k % 15]).join("");
/** Звички: len — знаків у тексті, voice, media, smile — кожне котре повідомлення (0 — жодне), burst — поспіль, wait — секунд до відповіді. */
const SHORT = { len: 12, voice: 4, media: 5, smile: 3, burst: 4, wait: 20 }, LONG = { len: 120, voice: 0, media: 0, smile: 0, burst: 1, wait: 600 };
const blend = (a, b, x) => ({ len: Math.round(a.len ** (1 - x) * b.len ** x), voice: a.voice, media: a.media, smile: a.smile, burst: Math.round(a.burst + (b.burst - a.burst) * x), wait: a.wait ** (1 - x) * b.wait ** x });
/** style(хто, частка часу 0..1) -> звички */
const chat = (days, style, set) => {
    const list = []; let id = 0; const n = [0, 0];
    for (let d = 0; d < days; d++) {
        let t = 36000;
        for (let turn = 0; turn < 6; turn++) {
            const who = turn % 2, h = style(who, d / days);
            t += Math.round(h.wait * (0.8 + 0.4 * (d * 7 % 11) / 10));
            for (let k = 0; k < h.burst; k++, t += 5) {
                const c = ++n[who], type = h.voice && c % h.voice === 0 ? "voice_message" : h.media && c % h.media === 0 ? "sticker" : "text";
                list.push({ id: ++id, day: D0 + d, seconds: t, author: AB[who], type, duration: type === "voice_message" ? 9 : 0, text: type === "text" ? words(h.len, set?.[who]) + (h.smile && c % h.smile === 0 ? " 🙂" : "") : "" });
            }
        }
    }
    return list;
};
const find = list => S.drift(list, AB, S.bounds(list));
const toRows = list => list.map(m => { const d = new Date((m.day * 86400 + m.seconds) * 1000).toISOString(); return row(`${d.slice(0, 10)} ${d.slice(11, 19)}`, m.author, m.type, m.text, m.duration || null); });
const open = list => { const v = create(); v.update(toRows(list)); v.click(NAME); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const still = chat(1095, who => who ? LONG : SHORT), nearer = chat(1095, (who, x) => who ? (x < 0.6 ? LONG : SHORT) : SHORT);

test("схожість: ніхто не змінився — кожен на своєму місці", () => {
    const d = find(still);
    assert.equal(d.quarters.length, 12);
    assert.ok(d.apart);
    d.quarters.forEach(q => { assert.ok(Math.abs(q.place[0]) < 0.05, String(q.place)); assert.ok(Math.abs(q.place[1] - 1) < 0.05); });
});
test("схожість: другий перейняв звички першого, перший лишився собою", () => {
    const d = find(nearer);
    assert.ok(Math.abs(d.now[0]) < 0.05 && Math.abs(d.now[1]) < 0.12, String(d.now));
    assert.ok(d.after[1][0] < 20 && d.before[1][0] === 120);
    assert.equal(d.before[1][1], 0); assert.ok(Math.abs(d.after[1][1] - 0.25) < 0.05);
    assert.equal(d.before[0][4], 4);
    const half = find(chat(1095, (who, x) => who ? blend(LONG, SHORT, x < 0.6 ? 0 : 0.5) : SHORT)).now[1];
    assert.ok(half > 0.2 && half < 0.95, String(half));
});
test("схожість: мова повідомлень не впливає", () => {
    const same = find(nearer), mixed = find(chat(1095, (who, x) => who ? (x < 0.6 ? LONG : SHORT) : SHORT, [LANG.uk, LANG.ru]));
    assert.deepEqual(mixed, same);
});
test("схожість: якщо чат змінився в обох однаково, відстань та сама", () => {
    const d = find(chat(1095, (who, x) => { const h = who ? LONG : SHORT; return x < 0.6 ? h : { ...h, len: h.len / 2, wait: h.wait / 2 }; }));
    assert.ok(Math.abs(d.now[1] - d.now[0] - 1) < 0.12, String(d.now));
});
test("схожість: однакові на початку — шкали немає, замало даних — екран пояснює", () => {
    assert.equal(find(chat(1095, () => SHORT)).apart, false);
    assert.equal(find(still.slice(0, 1500)), null);
    assert.equal(S.drift(still, ["Оля"], S.bounds(still)), null);
    assert.ok(open(still.slice(0, 1500)).element.textContent.includes("щонайменше чотири квартали"));
    assert.ok(open(still.map(m => ({ ...m, author: "Оля" }))).element.textContent.includes("один автор"));
    const v = open(chat(1095, () => SHORT));
    assert.ok(v.texts().includes("На початку ви писали майже однаково"));
    assert.equal(v.all("path.veil").length, 0);
    assert.equal(v.all("rect.column").length, 6);
    assert.match(v.tip(v.all("rect.column")[0])[2], /^Оля: на початку 12 зн\., тепер 12 зн\.$/);
    clean(v);
});
test("схожість: заголовок, звички, підказка, без вибору року", () => {
    const v = open(nearer);
    assert.equal(v.all(".years").length, 0);
    assert.ok(v.texts().some(t => /^Тарас (уже на \d+% пише як Оля|тепер пише так, як колись Оля)$/.test(t)), v.texts().join("|"));
    assert.deepEqual(v.texts("text.habit").filter(t => t === "ближче").length, 6);
    assert.ok(v.texts("text.note").includes("120 зн."));
    const tip = v.tip(v.all("rect.column")[0]);
    assert.equal(tip[0], "Січень – березень 2023");
    assert.match(tip[1], /^Оля: \d+% шляху до іншого$|^Оля: на \d+% далі/);
    assert.ok(open(still).texts().includes("Ви пишете так само по-різному, як і на початку"));
    const wider = open(chat(1095, (who, x) => who ? (x < 0.6 ? { ...LONG, len: 40, wait: 120 } : LONG) : SHORT));
    assert.ok(wider.texts().includes("Тепер ви пишете ще різніше, ніж на початку"), wider.texts().slice(0, 9).join("|"));
    clean(v); clean(wider);
});
test("схожість: лінії й підписи в межах полотна, кольори міняються разом з авторами", () => {
    for (place of [[800, 520], [1400, 520], [2600, 520]]) for (const list of [nearer, still]) {
        const v = open(list), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 520, t.textContent));
        v.all("path.crest").forEach(p => [...p.getAttribute("d").matchAll(/([\d.-]+) ([\d.-]+)/g)].forEach(([, x, y]) => assert.ok(+x >= 0 && +x < w - 262 && +y > 74 && +y < 452, `${x} ${y}`)));
        clean(v);
    }
    place = [0, 0];
    const v = create(); v.update(toRows(nearer), { settings: { swap: true } }); v.click(NAME);
    assert.ok(v.texts().some(t => t.startsWith("Тарас ")));
    clean(v);
});
test("схожість: довгий тихий рік посередині не ламає лінію", () => {
    const v = open([...nearer.filter(m => m.day < D0 + 370), ...nearer.filter(m => m.day > D0 + 730)]);
    assert.ok(v.all("path.crest").length >= 6);
    clean(v);
});
