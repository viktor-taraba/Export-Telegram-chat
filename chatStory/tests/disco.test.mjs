import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const at = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
const message = (day, hour) => ({ id: day * 100 + hour, day, seconds: hour * 3600, author: "A", type: "text", duration: 0, text: "" });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Диско-куля"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("диско: тижні з понеділка вкривають увесь рік без пропусків, у кожному році", () => {
    for (let y = 2018; y <= 2032; y++) {
        const list = S.danceWeeks([], y, [at(y, 1, 1), at(y, 12, 31)]);
        assert.equal(list[0].from, at(y, 1, 1)); assert.equal(list.at(-1).to, at(y, 12, 31));
        list.slice(1).forEach((w, i) => { assert.equal(w.from, list[i].to + 1); assert.equal(new Date(w.from * 864e5).getUTCDay(), 1); });
        for (let day = at(y, 1, 1); day <= at(y, 12, 31); day++) {           // день потрапляє саме у свій тиждень
            const own = S.danceWeeks([message(day, 7)], y, [day, day]).find(w => w.total);
            assert.ok(day >= own.from && day <= own.to && own.hours[7] === 1);
            if (day % 5) day += 3;
        }
    }
});
test("диско: дні тижня в межах даних", () => {
    const list = S.danceWeeks([], 2026, [at(2026, 1, 7), at(2026, 1, 20)]);
    assert.deepEqual(list.slice(0, 5).map(w => w.days), [0, 5, 7, 2, 0]);
});
test("диско: вечірка року, година пік і підказки", () => {
    const rows = []; for (let d = 2; d <= 28; d++) for (let k = 0; k < (d >= 16 && d <= 22 ? 5 : 2); k++) rows.push(row(`2026-02-${String(d).padStart(2, 0)} ${k ? 21 : 9}:0${k}`, k % 2 ? "A" : "B"));
    const v = open(rows), texts = v.texts();
    assert.ok(texts.includes("Вечірка року: 16–22 лютого"));
    assert.ok(texts.includes("35 повідомлень за тиждень, звичайно 14"));
    assert.ok(texts.includes("21:00–22:00") && texts.includes("64% усіх повідомлень"));
    assert.equal(v.all("path.tile").length, 53 * 24);
    assert.equal(v.all("path.tile.best").length, 24);
    const tips = v.all("path.tile.best").map(t => v.tip(t));
    assert.equal(tips.reduce((sum, l) => sum + +l[1].slice(13), 0), 35);
    assert.deepEqual(tips[16], ["16–22 лютого, 21:00–22:00", "Повідомлень: 28"]);
    assert.deepEqual(v.tip(v.all("path.tile")[0]), ["1–4 січня, 05:00–06:00", "Поза даними"]);
    clean(v);
});
test("диско: скельця всередині кулі, а що більше повідомлень, то світліше", () => {
    const rows = []; for (let h = 8; h < 20; h++) for (let k = 0; k <= h - 8; k++) rows.push(row(`2026-06-03 ${String(h).padStart(2, 0)}:${10 + k}`, k % 2 ? "A" : "B"));
    const v = open(rows), tiles = v.all("path.tile"), light = tiles.filter((_, i) => tiles[i].classList.contains("best")).map(t => parseInt(t.getAttribute("fill").slice(3, 5), 16)).slice(3, 15);
    light.slice(1).forEach((g, i) => assert.ok(g >= light[i])); assert.ok(light.at(-1) > light[0] + 100);
    tiles.forEach(t => t.getAttribute("d").match(/[\d.]+ [\d.]+/g).forEach(p => { const [x, y] = p.split(" ").map(Number); assert.ok(Math.hypot(x - 400, y - 257) <= 174.5); }));
});
test("диско: різна ширина, високосний рік, один запис, тема", () => {
    for (place of [[1380, 520], [2400, 500], [740, 560], [0, 0]]) for (const [rows, year] of [[[row("2026-12-31 23:59", "A")]], [[row("2024-02-29 04:00", "A"), row("2026-01-01 00:00", "B")], "2024"]]) {
        const v = open(rows, year), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        assert.ok(v.all(".story")[0].classList.contains("plum"));
        clean(v);
    }
    place = [0, 0];
});
