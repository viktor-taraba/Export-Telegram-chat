import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const two = n => String(n).padStart(2, "0");
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const m = (text, type = "text", author = "A", day = 20454, forwarded = false) => ({ id: 1, day, seconds: 43200, author, type, duration: 0, text, forwarded });
/** Щомісяця: foam(місяць, хто) коротких відповідей і beer(місяць, хто) змістовних, по черзі Оля й Тарас. */
const year = (foam, beer = () => 20) => {
    const rows = [];
    for (let mo = 0; mo < 12; mo++) ["Оля", "Тарас"].forEach((who, w) => {
        for (let k = 0; k < foam(mo, w); k++) rows.push(row(`2026-${two(mo + 1)}-${two(1 + k % 27)} 10:${two(k % 60)}`, who, "text", k % 2 ? "ок" : "ахаха"));
        for (let k = 0; k < beer(mo, w); k++) rows.push(row(`2026-${two(mo + 1)}-${two(1 + k % 27)} 12:${two(k % 60)}`, who, "text", "давай зустрінемося біля кав'ярні"));
    });
    return rows;
};
const open = rows => { const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Маскрюг"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("маскрюг: що піна, а що пиво, однаково обома мовами", () => {
    for (const t of ["ок", "ага", "да нет", "так, добре", "😂😂", "!!!", "ахахах", "ХАХА ХАХА", "лол", "https://example.com ок", "Ладно."]) assert.ok(S.foamy(m(t)), t);
    for (const t of ["що робиш?", "а ти?", "я вже вдома, все добре", "купила хліб і молоко", "що?", "давай завтра о сьомій"]) assert.ok(!S.foamy(m(t)), t);
    assert.ok(S.foamy(m("", "sticker")) && S.foamy(m("", "animation")));
    for (const type of ["voice_message", "photo", "video_message", "file"]) assert.ok(!S.foamy(m("", type)), type);
});
test("маскрюг: лише двоє головних, без пересланого; найчастіша піна", () => {
    const list = [m("ок"), m("ок"), m("", "sticker"), m("а що далі буде"), m("ок", "text", "A", 20454, true), m("ок", "text", "C"), m("ага", "text", "B"), m("ну як ти там", "text", "B", 20500)];
    const got = S.mugs(list, ["A", "B"]);
    assert.deepEqual(got.by, [{ foam: 3, total: 4 }, { foam: 1, total: 2 }]);
    assert.deepEqual(got.year, { foam: 4, total: 6 });
    assert.deepEqual(got.tops[0], ["ок", "стікери"]);
    assert.equal(got.months[0].total, 5); assert.equal(got.months[1].total, 1);
});
test("маскрюг: різниця часток напевно чи ні", () => {
    assert.ok(S.differs({ foam: 300, total: 1000 }, { foam: 200, total: 1000 }));
    assert.ok(!S.differs({ foam: 31, total: 100 }, { foam: 29, total: 100 }));
    assert.ok(!S.differs({ foam: 0, total: 0 }, { foam: 5, total: 10 }));
});
test("маскрюг: заголовок, риска й «недолиті» місяці", () => {
    const v = open(year((mo, w) => w ? 5 : mo === 7 ? 30 : 15)), t = v.texts();
    assert.ok(t.includes("Найбільше піни: Оля, 45% повідомлень"), t.slice(0, 4).join("|"));
    assert.ok(t.includes("Найповніший кухоль — січень (67% пива), найбільше піни — серпень"), t.find(s => s.startsWith("Найповніший")));
    assert.ok(t.includes("Риска — 65% пива, як за весь рік. Червоне — «недолитий» місяць"));
    assert.equal(v.all("text.undersized").length, 1);
    assert.equal(v.all("path.schank.short").length, 1);
    const spots = v.all("rect.column");
    assert.equal(spots.length, 14);
    assert.deepEqual(v.tip(spots[0]).slice(0, 4), ["Оля", "Пиво: 240 повідомлень (55%)", "Піна: 195 повідомлень (45%)", "Найчастіша піна: ахаха, ок"]);
    assert.deepEqual(v.tip(spots[9]), ["Серпень", "Пива: 53%, піни: 47%", "Повідомлень: 75", "Нижче риски: «недолитий»"]);
    clean(v);
});
test("маскрюг: порівну, один автор, мало даних", () => {
    const even = open(year(() => 10));
    assert.ok(even.texts().includes("Піни у вас майже порівну: 33% і 33%"));
    const one = open(year((mo, w) => w ? 0 : 10, (mo, w) => w ? 0 : 20));
    assert.ok(one.texts().includes("Піна в повідомленнях: 33%"));
    assert.ok(open([row("2026-03-01 12:00", "Оля"), row("2026-03-02 12:00", "Тарас")]).element.textContent.includes("замало повідомлень, щоб наливати"));
    const part = open(year((mo, w) => mo < 6 ? 10 : 0, mo => mo < 6 ? 20 : 0));
    assert.ok(part.texts().includes("—"));
    [even, one, part].forEach(clean);
});
test("маскрюг: підписи в межах полотна за будь-якої ширини", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        const v = open(year((mo, w) => 5 + (mo * 3 + w) % 7)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") >= 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 500, t.textContent));
    }
    place = [0, 0];
});
