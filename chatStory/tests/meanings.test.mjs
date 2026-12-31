import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, ROLES, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
let id = 0;
/** Повідомлення типу type від author з реакціями [емодзі, хто]; час реакції цьому екрану не потрібен. */
const message = (author, type, reactions = [], day = DAY) => ({ id: ++id, day, seconds: id % 86400, author, type, duration: 0, text: "", reactions: reactions.map(([emoji, who]) => ({ emoji, author: who, at: NaN })) });
const many = (n, author, type, emoji, who) => Array.from({ length: n }, () => message(author, type, [[emoji, who]]));
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));

test("мова реакцій: перевищення — частка типу серед реакцій емодзі проти частки серед усіх", () => {
    // 30 🔥 на фото, 30 ❤️ на текст, 30 ❤️ на фото: фото — половина всіх реакцій, але все 🔥
    const list = [...many(30, "A", "photo", "🔥", "B"), ...many(30, "A", "text", "❤️", "B"), ...many(30, "B", "photo", "❤️", "A")];
    const found = S.meanings(list, ["A", "B"], 2026);
    assert.deepEqual(found.map(m => [m.emoji, m.count]), [["❤️", 60], ["🔥", 30]]);
    const fire = found[1];
    assert.equal(fire.best.type, "photo");
    assert.ok(Math.abs(fire.best.times - 1.5) < 1e-9);          // 100% проти 60/90
    assert.deepEqual(fire.byWho, [0, 30]);
    assert.equal(found[0].best.type, "text");          // 50% проти 30/90
    assert.ok(Math.abs(found[0].best.times - 1.5) < 1e-9);
});

test("мова реакцій: пороги, свої реакції й рік", () => {
    assert.equal(S.FEW_MEANING, 20);
    assert.deepEqual(S.meanings(many(19, "A", "photo", "👍", "B"), ["A", "B"], 2026), []);
    const own = [...many(25, "A", "photo", "👍", "A"), ...many(25, "A", "photo", "👍", "C"), ...Array.from({ length: 25 }, () => message("A", "photo", [["👍", "B"]], DAY - 1))];
    assert.deepEqual(S.meanings(own, ["A", "B"], 2026), []);
    // на все однаково — без тлумачення; тип із менш ніж 8 реакцій не вибирають
    const even = [...many(20, "A", "photo", "👍", "B"), ...many(20, "A", "text", "👍", "B"), ...many(5, "A", "sticker", "😂", "B"), ...many(15, "A", "text", "😂", "B"), ...many(15, "A", "photo", "😂", "B")];
    const found = S.meanings(even, ["A", "B"], 2026), thumb = found.find(m => m.emoji === "👍"), laugh = found.find(m => m.emoji === "😂");
    assert.equal(thumb.best, null);
    assert.notEqual(laugh.best && laugh.best.type, "sticker");
});

const when = k => new Date(Date.UTC(2026, 2, 1) + k * 3600e3).toISOString().slice(0, 19).replace("T", " ");
const cell = (emoji, who, k) => JSON.stringify([[emoji, who, when(k).slice(0, 10), when(k).slice(11)]]);
const chat = () => Array.from({ length: 200 }, (_, k) => {
    const author = k % 2 ? "Тарас" : "Оля", other = k % 2 ? "Оля" : "Тарас", type = k % 5 === 0 ? "photo" : k % 7 === 0 ? "sticker" : "text";
    return row(when(k), author, type, "текст", null, k % 2 && k % 3 ? "" : cell(type === "photo" ? "🔥" : type === "sticker" ? "😂" : k % 4 ? "❤" : "paid", other, k + 1));
});

test("мова реакцій: екран без поля підказує, з полем малює картки", () => {
    let v = create(); v.update(chat().map(r => r.slice(0, 7))); v.click("Мова реакцій");
    assert.match(v.element.textContent, /reactions \(необов'язково\)/);
    for (const size of [[700, 500], [1600, 520]]) {
        place = size;
        v = create({ roles: [...ROLES, "reactions"] }); v.update(chat()); v.click("Мова реакцій");
        assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
        const texts = v.texts().join("\n");
        assert.match(texts, /^Мова реакцій: .+ означає «/);
        assert.match(texts, /«фото»/);
        assert.ok(v.texts("text.rx-emoji").includes("⭐"));          // платна реакція
        assert.match(v.tip(v.all("rect.readout")[0].parentNode).join("\n"), /у \d+,\d раза від звичайного/);
    }
    place = [0, 0];
});
