import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const two = n => String(n).padStart(2, "0");
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const m = (text, author = "A", day = 20454, forwarded = false) => ({ id: 1, day, seconds: 43200, author, type: "text", duration: 0, text, forwarded });
/** words(місяць, хто, k) — текст k-го повідомлення; по messages(місяць) повідомлень щомісяця від кожного. */
const year = (words, messages = () => 40) => {
    const rows = [];
    for (let mo = 0; mo < 12; mo++) ["Оля", "Тарас"].forEach((who, w) => { for (let k = 0; k < messages(mo, w); k++) rows.push(row(`2026-${two(mo + 1)}-${two(1 + k % 27)} ${10 + w}:${two(k % 60)}`, who, "text", words(mo, w, k))); });
    return rows;
};
/** Оля щоразу пише нове слово з імовірністю fresh[0], Тарас — fresh[1]; по 10 слів у повідомленні. */
const rich = (fresh = [0.5, 0.3]) => { const seen = [0, 0]; return (mo, w, k) => Array.from({ length: 10 }, (_, j) => (mo * 997 + k * 31 + j * 7) % 100 < 100 * fresh[w] ? `нове${"абвгдежзик"[w]}${seen[w]++}`.replace(/\d/g, d => "лмнопрстуф"[d]) : ["кава", "так", "да", "добре", "вечір"][j % 5]).join(" "); };
const open = rows => { const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Кельнський собор"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("собор: словоформи обома мовами, без посилань і цифр", () => {
    assert.deepEqual(S.lexemes("Каву? Так, ДА! м’ята п'ять 25 https://ex.com/ok 😂 по-моєму"), ["каву", "так", "да", "м'ята", "п'ять", "по-моєму"]);
    assert.deepEqual(S.lexemes("Hello світ, привет"), ["hello", "світ", "привет"]);
});
test("собор: нові слова за місяцями, без пересланого й чужих", () => {
    const list = [m("кава кава так"), m("Кава чай", "A", 20490), m("щось чуже", "C"), m("переслане слово", "A", 20454, true), m("да нет", "B")];
    const { towers, equal } = S.cathedral(list, ["A", "B"]);
    assert.equal(towers[0].size, 3); assert.equal(towers[0].written, 5);
    assert.deepEqual(towers[0].added.slice(0, 3), [2, 1, 0]);
    assert.equal(towers[1].size, 2);
    assert.equal(equal, 0);          // менше тисячі слів — не порівнюємо
    assert.deepEqual(towers[0].curve.at(-1), [5, 3]);
});
test("собор: порівняння на однаковому обсязі", () => {
    const list = []; for (let k = 0; k < 1500; k++) list.push(m(`слово${"абвгд"[k % 5]}`, "A")); for (let k = 0; k < 2600; k++) list.push(m(k < 1000 ? `w${"abcdefghij"[k % 10]}` : "а", "B"));
    const { towers, equal } = S.cathedral(list, ["A", "B"]);
    assert.equal(equal, 1000);
    assert.deepEqual(towers.map(t => t.atEqual), [5, 10]);
    assert.deepEqual(towers.map(t => t.size), [5, 11]);
    assert.equal(S.cathedral(list.filter(x => x.author === "A"), ["A"]).equal, 0);
});
test("собор: заголовок, підписи, кран і підказки", () => {
    const v = open(year(rich())), t = v.texts();
    assert.ok(t.some(s => /^Багатший словник: Оля, \+\d+% на тому самому обсязі$/.test(s)), t.slice(0, 6).join("|"));
    assert.ok(t.some(s => /^Різних слів за рік: Оля [\d\s ]+ із [\d\s ]+, Тарас [\d\s ]+ із [\d\s ]+ написаних\. У грудні нових ще [\d\s ]+ і [\d\s ]+$/.test(s)), t.find(s => s.startsWith("Різних")));
    assert.ok(t.some(s => /^на перших [\d\s ]+ слів кожного$/.test(s)));
    assert.equal(v.all("path.dom-crane").length, 1);
    assert.equal(v.all("path.dom-curve").length, 2);
    const storeys = v.all("rect.column");
    assert.equal(storeys.length, 26);          // 12 поверхів і шпиль у кожного
    assert.deepEqual(v.tip(storeys[0]).slice(0, 2).map(s => s.replace(/\d[\d\s ]*/g, "N")), ["Січень: Оля", "Нових слів: N"]);
    assert.equal(v.tip(storeys[12])[0], "Оля");
    clean(v);
});
test("собор: однакові словники, мало слів, один автор, без тексту", () => {
    const same = open(year(rich([0.4, 0.4])));
    assert.ok(same.texts().some(s => s.startsWith("Словники майже однакові:")), same.texts().slice(0, 6).join("|"));
    const few = open(year(() => "кава так", () => 3));
    assert.ok(few.texts().includes("Різних слів за рік: 2 і 2"));
    assert.ok(few.texts().some(s => /У грудні нових ще 0 і 0\. Для чесного порівняння потрібно щонайменше 1\s000 слів у кожного$/.test(s)), few.texts().join("|"));
    const one = open(year(rich(), (mo, w) => w ? 0 : 20));
    assert.ok(one.texts().some(s => /^Словник за рік: [\d\s ]+ сл(ово|ова|ів)$/.test(s)));
    assert.ok(open([row("2026-03-01 12:00", "Оля", "sticker", ""), row("2026-03-02 12:00", "Тарас", "photo", "")]).element.textContent.includes("немає текстових повідомлень"));
    [same, few, one].forEach(clean);
});
test("собор: підписи в межах полотна за будь-якої ширини", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        const v = open(year(rich())), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") >= 0 && +t.getAttribute("x") < w && +t.getAttribute("y") > 0 && +t.getAttribute("y") < 500, t.textContent));
    }
    place = [0, 0];
});
