import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, ROLES, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5, START = DAY * 86400;
/** Повідомлення через at секунд від 1 січня 2026; reactions — [емодзі, хто, через скільки секунд від 1 січня або null]. */
const message = (at, author, type = "text", reactions = []) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: at % 86400, author, type, duration: 0, text: "",
    reactions: reactions.map(([emoji, who, when]) => ({ emoji, author: who, at: when === null ? NaN : START + when })) });
const quiet = list => { const w = S.wordless(list, ["A", "B"], 6, 2026); return [w.counts, w.silent]; };
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("реакції: клітинка зі скрипта читається, зіпсована дає порожньо", () => {
    const list = S.readReactions('[["❤","Оля","2026-03-01","21:15:03"],["paid","","",""],["custom","Тарас","2026-03-01","21:16:00"]]');
    assert.equal(list.length, 3);
    assert.deepEqual([list[0].emoji, list[0].author, list[0].at], ["❤️", "Оля", Date.UTC(2026, 2, 1) / 1000 + 21 * 3600 + 15 * 60 + 3]);
    assert.ok(isNaN(list[1].at));
    assert.equal(list[2].emoji, "custom");
    ["", null, undefined, "не json", "{}", "[1,2]"].forEach(cell => assert.deepEqual(S.readReactions(cell), []));
});

test("замість слів: реакція без слів лише тоді, коли той, хто відреагував, мовчить 30 хв", () => {
    assert.equal(S.WORDLESS, 1800);
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "B", 10]])]), [[0, 1], [0, 1]]);                       // більше нічого не писав
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "B", 10]]), message(1811, "B")]), [[0, 1], [0, 1]]);
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "B", 10]]), message(1810, "B")]), [[0, 1], [0, 0]]);    // рівно 30 хв — ще слова
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "B", 600]]), message(300, "B")]), [[0, 1], [0, 0]]);    // написав ще до реакції
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "B", 10]]), message(60, "A"), message(120, "C")]), [[0, 1], [0, 1]]);    // пишуть інші — не важить
});

test("замість слів: свої реакції, чужі люди й реакції без часу не рахуються", () => {
    assert.deepEqual(quiet([message(0, "A", "text", [["❤️", "A", 10], ["❤️", "C", 10], ["❤️", "B", null]])]), [[0, 0], [0, 0]]);
    assert.deepEqual(quiet([message(0, "B", "photo", [["🔥", "A", 10]])]), [[1, 0], [1, 0]]);
});

test("замість слів: за типами, рік повідомлення і розмови, що закінчуються реакцією", () => {
    const list = [message(0, "A"), message(60, "B"), message(120, "A", "photo", [["🔥", "B", 130]]),          // розмова 1: кінчається реакцією B
        message(20 * 3600, "B"), message(20 * 3600 + 60, "A"), message(20 * 3600 + 90, "B", "text", [["👍", "A", 20 * 3600 + 100]]), message(20 * 3600 + 200, "A"),        // розмова 2: після реакції слова
        message(-86400, "A", "photo", [["🔥", "B", 10]])];          // повідомлення 2025 року, реакція вже 2026-го: не цей рік
    const w = S.wordless([...list].sort((a, b) => a.day * 86400 + a.seconds - b.day * 86400 - b.seconds), ["A", "B"], 6, 2026);
    assert.deepEqual([w.counts, w.silent, w.endings, w.talks], [[1, 1], [0, 1], [0, 1], 2]);
    const photo = w.types.find(t => t.type === "photo");
    assert.deepEqual([photo.counts, photo.silent], [[0, 1], [0, 1]]);
    assert.equal(S.wordless([message(0, "A")], ["A"], 6, 2026), null);
});

const when = s => new Date(Date.UTC(2026, 2, 1) + s * 1000).toISOString().slice(0, 19).replace("T", " ");
const cell = (emoji, who, s) => JSON.stringify([[emoji, who, when(s).slice(0, 10), when(s).slice(11)]]);
/** Дві людини по черзі; кожне третє повідомлення дістає реакцію. Оля реагує й мовчить, Тарас реагує й відповідає словами. */
const chat = () => Array.from({ length: 120 }, (_, k) => {
    const at = k * 7200, author = k % 2 ? "Тарас" : "Оля", other = k % 2 ? "Оля" : "Тарас";
    return row(when(at), author, k % 4 === 1 ? "photo" : "text", "текст", null, k % 3 ? "" : cell(k % 2 ? "🔥" : "👍", other, at + (k % 2 ? 30 : 7300)));
});

test("замість слів: екран без поля reactions підказує, яке поле додати", () => {
    const v = create(); v.update(chat().map(r => r.slice(0, 7))); v.click("Реакція замість слів");
    assert.match(v.element.textContent, /reactions \(необов'язково\)/);
    assert.match(v.element.textContent, /tg_to_powerbi\.py/);
});

test("замість слів: екран на вузькому й широкому місці", () => {
    for (const size of [[700, 500], [1600, 520]]) {
        place = size;
        const v = create({ roles: [...ROLES, "reactions"] }); v.update(chat()); v.click("Реакція замість слів");
        clean(v);
        const texts = v.texts().join("\n");
        assert.match(texts, /частіше відповідає лише реакцією/);
        assert.match(texts, /Тарас реагує/);
        assert.match(texts, /На що відповідають лише реакцією/);
        assert.ok(v.all("rect.mark").length >= 2);
        const tip = v.tip(v.all("rect.mark")[0]);
        assert.match(tip.join("\n"), /Лише реакція, без слів/);
    }
    place = [0, 0];
});
