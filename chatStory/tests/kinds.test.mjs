import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (day, seconds, type = "text", author = "A") => ({ id: day * 1e5 + seconds, day: DAY + day, seconds, author, type, duration: 0, text: "" });
const times = (n, make) => Array.from({ length: n }, (_, k) => make(k));
const of = (list, type) => S.glows(list).list.find(g => g.type === type);
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const two = n => String(n).padStart(2, "0"), at = (k, h, m = 0) => `2026-${two(1 + k % 12)}-${two(1 + k % 28)} ${two(h)}:${two(m)}`;
/** Текст рівномірно всю добу, а count повідомлень виду type о годині hour. */
const chat = (...kinds) => [...times(2400, k => row(at(k, k % 24, k % 60), k % 2 ? "Оля" : "Тарас")), ...kinds.flatMap(([type, hour, count]) => times(count, k => row(at(k, hour, k % 7), "Оля", type, "", 5)))];
const open = rows => { const v = create(); v.update(rows); v.click("Сяйво типів"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("сяйво типів: частка поруч із годиною ділиться на частку за рік", () => {
    const list = [...times(960, k => message(k, (k % 96) * 900)), ...times(96, k => message(k, 12 * 3600, "sticker"))], g = of(list, "sticker");
    // опівдні: 40 текстів (10 у чверть годині, вага трикутна, разом 4) і всі 96 стікерів
    assert.ok(Math.abs(g.lift[48] - 96 / 136 / (96 / 1056)) < 1e-9, String(g.lift[48]));
    assert.equal(g.peak, 48);
    assert.equal(g.lift[0], 0);
    assert.ok(Math.abs(g.lift[45] - 24 / (24 + 40) / (96 / 1056)) < 1e-9);
});
test("сяйво типів: людна година сама нічого не підсвічує", () => {
    const list = times(4000, k => message(k, k % 4 ? 20 * 3600 + k % 900 : (k % 96) * 900, k % 11 ? "text" : "sticker")), g = of(list, "sticker");
    assert.ok(Math.abs(g.lift[80] - 1) < 0.25, String(g.lift[80]));
    assert.equal(g.peak, -1);
});
test("сяйво типів: через північ без розриву, малолюдні години порожні", () => {
    const list = [...times(200, k => message(k, 86400 - 60)), ...times(200, k => message(k, 60)), ...times(60, k => message(k, 30, "animation"))], g = of(list, "animation");
    assert.ok(g.lift[1] > 0 && g.lift[95] > 0 && Math.abs(g.lift[1] - g.lift[95]) < 1e-9);
    assert.equal(g.lift[48], null);
});
test("сяйво типів: альбом фото — одне повідомлення, вид до 30 повідомлень не показано", () => {
    const list = [...times(960, k => message(k, (k % 96) * 900)), ...times(400, () => message(5, 36000, "photo")), ...times(29, k => message(k, 36000, "file"))];
    assert.equal(of(list, "photo").total, 1);
    assert.ok(of(list, "file").lift.every(v => v === null));
    assert.equal(of([...list, message(40, 36000, "file")], "file").total, 30);
    assert.ok(of([...list, message(40, 36000, "file")], "file").lift[40] > 1);
});
test("сяйво типів: на випадкових даних вершин майже немає", () => {
    let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let peaks = 0; for (let i = 0; i < 40; i++) peaks += S.glows(times(3000, k => { const u = R(); return message(k % 365, Math.floor(86400 * R()), u < 0.7 ? "text" : S.GLOWS[Math.floor(6 * R())]); })).list.filter(g => g.peak >= 0).length;
    assert.ok(peaks <= 12, String(peaks));          // з 240 кривих
});
test("сяйво типів: порядок за годиною від 05:00, заголовок, підказка", () => {
    const v = open(chat(["sticker", 23, 120], ["voice_message", 8, 200], ["photo", 13, 90], ["file", 11, 12]));
    assert.deepEqual(v.texts("text.part"), ["Голосові", "Фото", "Стікери"]);
    assert.ok(v.texts().some(t => /^Найпомітніші: голосові о 08:\d\d, .*стікери о 23:\d\d$/.test(t)), v.texts().join("|"));
    assert.ok(v.texts().some(t => t.includes("Замало даних: файли (12)")));
    const tip = v.tip(v.all("rect.column")[12]);
    assert.equal(tip[0], "Близько 08:00");
    assert.match(tip[1], /^Голосові: ×\d+,\d, \d+,\d% повідомлень цієї пори$/);
    clean(v);
});
test("сяйво типів: криві не перетинаються й не виходять угору", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500]]) {
        const v = open(chat(["sticker", 23, 300], ["voice_message", 8, 400], ["photo", 13, 200], ["animation", 21, 150], ["video_message", 20, 90], ["file", 11, 80])), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        const areas = v.all("path.slope").map(p => new Map([...p.getAttribute("d").split("V")[0].matchAll(/([\d.]+) ([\d.]+)/g)].map(m => [m[1], +m[2]])));
        assert.equal(areas.length, 6);
        areas.slice(1).forEach((own, i) => own.forEach((y, x) => assert.ok(!areas[i].has(x) || y > areas[i].get(x), `${i} ${x}`)));
        areas[0].forEach(y => assert.ok(y >= 76));
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 500, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
test("сяйво типів: самих текстів замало, рівномірний вид без вершини", () => {
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("замало"));
    const v = open([...times(2400, k => row(at(k, k % 24, k % 60), "Оля")), ...times(240, k => row(at(k, k % 24, 30), "Оля", "sticker", ""))]);
    assert.ok(v.texts().includes("Усі види трапляються рівномірно впродовж доби"));
    assert.equal(v.all("circle.summit").length, 0);
    clean(v);
});
