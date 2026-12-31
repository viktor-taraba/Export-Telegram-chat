import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, ROLES, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5, START = DAY * 86400;
let id = 0;
/** Повідомлення через at секунд від 1 січня 2026 з реакцією [емодзі, хто, через скільки секунд після повідомлення або null]. */
const message = (at, author, reaction) => ({ id: ++id, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type: "text", duration: 0, text: "",
    reactions: reaction ? [{ emoji: reaction[0], author: reaction[1], at: reaction[2] === null ? NaN : START + at + reaction[2] }] : [] });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));

test("секундомір: затримки, медіана, перша хвилина й реакції з минулого", () => {
    const list = [message(0, "A", ["❤️", "B", 10]), message(100, "A", ["❤️", "B", 60]), message(200, "A", ["❤️", "B", 61]), message(300, "A", ["👍", "B", 8 * 86400]),
        message(400, "B", ["😂", "A", -5]), message(500, "B", ["😂", "A", null]), message(600, "A", ["👍", "A", 1])];
    const s = S.reactionSpeed(list, ["A", "B"], 2026);
    assert.deepEqual(s.delays, [[1], [10, 60, 61, 8 * 86400]]);          // від'ємна затримка — 1 с; без часу й свої — не рахуються
    assert.deepEqual(s.medians, [1, 60.5]);
    assert.deepEqual(s.minute, [1, 0.5]);
    assert.deepEqual(s.late, [0, 1]);
    assert.equal(s.record.delay, 8 * 86400);
    assert.equal(s.record.given.emoji, "👍");
    assert.deepEqual(s.fastest, []);          // менше 20 реакцій одним емодзі
    assert.equal(S.reactionSpeed([message(0, "A")], ["A"], 2026), null);
});

test("секундомір: найшвидші емодзі за медіаною, рекорд лише від тижня", () => {
    const list = [...Array.from({ length: 20 }, (_, k) => message(k * 1000, "A", ["🔥", "B", 30])), ...Array.from({ length: 20 }, (_, k) => message(50000 + k * 1000, "B", ["❤️", "A", 5]))];
    const s = S.reactionSpeed(list, ["A", "B"], 2026);
    assert.deepEqual(s.fastest.map(f => [f.emoji, f.median, f.count]), [["❤️", 5, 20], ["🔥", 30, 20]]);
    assert.equal(s.record, null);
});

const when = s => new Date(Date.UTC(2026, 2, 1) + s * 1000).toISOString().slice(0, 19).replace("T", " ");
const cell = (emoji, who, s) => JSON.stringify([[emoji, who, when(s).slice(0, 10), when(s).slice(11)]]);
const chat = () => Array.from({ length: 160 }, (_, k) => {
    const at = k * 5000, author = k % 2 ? "Тарас" : "Оля", other = k % 2 ? "Оля" : "Тарас";
    return row(when(at), author, "text", "текст", null, k % 3 ? "" : cell(k % 2 ? "🔥" : "❤", other, at + (k === 3 ? 20 * 86400 : k % 2 ? 20 : 900)));
});

test("секундомір: екран без поля підказує, з полем малює смуги й рекорд", () => {
    let v = create(); v.update(chat().map(r => r.slice(0, 7))); v.click("Секундомір реакцій");
    assert.match(v.element.textContent, /reactions \(необов'язково\)/);
    for (const size of [[700, 500], [1600, 520]]) {
        place = size;
        v = create({ roles: [...ROLES, "reactions"] }); v.update(chat()); v.click("Секундомір реакцій");
        assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
        const texts = v.texts().join("\n");
        assert.match(texts, /^Оля реагує у \d+,\d раза швидше: за 20 с проти 15 хв/m);
        assert.match(texts, /Найдовша дорога: Оля — реакція на текст від .+ через 20 днів/);
        assert.match(texts, /реакції з минулого/);
        assert.equal(v.all("path.rx-ridge").length, 2);
        assert.match(v.tip(v.all("path.rx-ridge")[0]).join("\n"), /Половина — за/);
    }
    place = [0, 0];
});
