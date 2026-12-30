import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const AB = ["Оля", "Тарас"], first = (y, m = 1, d = 1) => Date.UTC(y, m - 1, d) / 864e5;
let id = 0;
const message = (day, seconds, author = "Оля", type = "text", text = "привіт", duration = 0) => ({ id: ++id, day, seconds, author, type, duration, text });
const times = (n, make) => Array.from({ length: n }, (_, k) => make(k));
/** Рік, у якому щодня per повідомлень опівдні: по черзі Оля й Тарас через wait секунд. */
const year = (y, per, { wait = 60, text = "привіт", type = () => "text" } = {}) => times(365, d => times(per, k => message(first(y) + d, 43200 + k * wait, AB[k % 2], type(d * per + k), text))).flat();
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const NAME = "Табло років", two = n => String(n).padStart(2, "0");
const rows = (y, per, type = "text", from = 1) => times(12, m => times(28, d => times(per, k => row(`${y}-${two(m + 1)}-${two(d + 1)} 12:${two(k)}`, AB[k % 2], type, type === "text" ? "привіт" : "", type === "voice_message" ? 60 : null)))).slice(from - 1).flat(2);
const open = list => { const v = create(); v.update(list); v.click(NAME); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("табло: числа року — темп, голосові, відповідь, ночі", () => {
    const list = [message(first(2025, 12, 30), 3600), message(first(2025, 12, 31), 86390), message(first(2026), 10, "Тарас"), message(first(2026), 70, "Оля", "voice_message", "", 90), message(first(2026, 1, 4), 50000, "Оля", "voice_message", "", 30)];
    const board = S.yearBoard(list, AB, [first(2025, 12, 30), first(2026, 1, 4)]);
    assert.deepEqual(board.map(r => [r.year, r.total, r.days, r.voice]), [[2025, 2, 2, 0], [2026, 3, 4, 120], [0, 5, 6, 120]]);
    assert.equal(board[1].reply, 40);          // 20 с через Новий рік і 60 с
    assert.ok(isNaN(board[0].reply));
    assert.deepEqual(board.map(r => r.nights), [0.5, 0.25, 2 / 6]);
});
test("табло: прикмета — у чому рік перший і найбільше відрізняється", () => {
    const list = [...year(2024, 6), ...year(2025, 6, { type: k => k % 3 ? "text" : "photo" }).map((m, k) => ({ ...m, seconds: m.seconds + k % 6 })), ...year(2026, 20)];
    const [a, b, c] = S.yearBoard(list, AB, [first(2024), first(2026, 12, 31)]);
    assert.deepEqual([b.tag.mark, b.tag.high], ["photo", true]);
    assert.ok(Math.abs(b.tag.value - 1 / 3) < 0.01 && b.tag.rest === 0);
    assert.deepEqual([c.tag.mark, c.tag.high], ["rate", true]);
    assert.ok(a.tag === null || !a.tag.high);
});
test("табло: однакові роки без прикмет, а мала кількість даних не рахується", () => {
    const same = S.yearBoard([...year(2025, 4), ...year(2026, 4)], AB, [first(2025), first(2026, 12, 31)]);
    assert.deepEqual(same.map(r => r.tag), [null, null, null]);
    const few = S.yearBoard([message(first(2024, 12, 31), 40000, "Оля", "photo", ""), ...year(2025, 4), ...year(2026, 9)], AB, [first(2024, 12, 31), first(2026, 12, 31)]);
    assert.equal(few[0].enough, false);
    assert.equal(few[0].tag, null);
    assert.equal(few[2].tag.mark, "rate");
});
test("табло: альбом фото — одне повідомлення для прикмети, але не для кількості", () => {
    const album = times(300, () => message(first(2026, 5, 5), 40000, "Оля", "photo", ""));
    const [, now] = S.yearBoard([...year(2025, 4), ...[...year(2026, 4), ...album].sort((a, b) => a.day - b.day || a.seconds - b.seconds)], AB, [first(2025), first(2026, 12, 31)]);
    assert.equal(now.total, 365 * 4 + 300);
    assert.ok(now.marks.photo < 0.001);
});
test("табло: рядок на рік і «Усі», року вибрати не можна, але автори й кількість є", () => {
    const v = open([...rows(2024, 2), ...rows(2025, 4), ...rows(2026, 2, "voice_message")]);
    assert.equal(v.all(".years").length, 0);
    assert.equal(v.all(".legend").length, 1);
    assert.ok(v.element.textContent.includes("Повідомлень за всі роки: 2688"));
    assert.ok(v.texts().includes("3 роки на одному табло"));
    const letters = v.texts("text.flip").join("");
    ["2024", "2025", "2026", "УСІ", "НАЙЖВАВІШИЙ", "РІКГОЛОСОВИХ"].forEach(t => assert.ok(letters.includes(t), t + " " + letters));
    const tips = v.all("rect.column").map(node => v.tip(node));
    assert.deepEqual(tips.map(t => t[0]), ["2024 рік", "2025 рік", "2026 рік", "Усі роки, 1 січ 2024 – 28 гру 2026"]);
    assert.ok(tips[2].some(t => /^Рік голосових: голосових 100%, в інші роки 0,0%$/.test(t)), tips[2].join("|"));
    assert.ok(v.all("rect.winner").length >= 3);
    v.click("Ялинка");
    assert.equal(v.all(".years").length, 1);
    assert.ok(v.element.textContent.includes("Повідомлень: 672"));
    clean(v);
});
test("табло: один рік, одне повідомлення, один автор", () => {
    for (const list of [[row("2026-03-01 10:00", "Оля")], rows(2026, 2), rows(2026, 1).map(r => { r[3] = "Оля"; return r; })]) {
        const v = open(list);
        assert.ok(v.texts().includes("Поки що на табло один рік"));
        assert.equal(v.all("rect.winner").length, 0);
        v.all("rect.column").forEach(node => v.tip(node));
        clean(v);
    }
});
test("табло: клітинки в межах полотна й не накладаються за будь-якої ширини та кількості років", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500]]) for (const n of [2, 6, 14]) {
        const v = open(times(n, k => rows(2027 - n + k, 1)).flat()), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        const flaps = v.all("rect.flap").map(r => ["x", "y", "width", "height"].map(k => +r.getAttribute(k)));
        flaps.forEach(([x, y, a, b]) => assert.ok(x > 0 && x + a < w && y > 66 && y + b < 452 && a > 4 && b > 8, `${w} ${n}: ${x} ${y} ${a} ${b}`));
        const levels = [...new Set(flaps.map(f => f[1]))].sort((a, b) => a - b);
        assert.equal(levels.length, n + 1);
        levels.slice(1).forEach((y, i) => assert.ok(y - levels[i] >= flaps[0][3], "рядки накладаються"));
        clean(v);
    }
    place = [0, 0];
});
test("табло: «не замовкають» — рік, коли голосових на день найбільше, поруч із «роком голосових»", () => {
    const list = [...year(2024, 4), ...year(2025, 4, { type: k => k % 4 ? "text" : "voice_message" }), ...year(2026, 12, { type: k => k % 6 ? "text" : "voice_message" })];
    const [a, b, c] = S.yearBoard(list, AB, [first(2024), first(2026, 12, 31)]);
    assert.deepEqual([c.tag.mark, c.tag.high], ["voices", true]);
    assert.ok(Math.abs(c.tag.value - 2) < 0.01 && Math.abs(c.tag.rest - 0.5) < 0.01, `${c.tag.value} ${c.tag.rest}`);
    assert.deepEqual([b.tag.mark, b.tag.high], ["voice", true]);
    assert.notEqual(a.tag?.mark, "voices");
    // без голосових в інші роки виграє частка, а не ділення на нуль; найменше голосових на день — не прикмета
    const [none, only] = S.yearBoard([...year(2025, 4), ...year(2026, 6, { type: k => k % 2 ? "text" : "voice_message" })], AB, [first(2025), first(2026, 12, 31)]);
    assert.equal(only.tag.mark, "voice");
    assert.ok(!none.tag || none.tag.mark !== "voices");
});
test("табло: «НЕ ЗАМОВКАЮТЬ» на перекидних літерах і в підказці", () => {
    const v = open([...rows(2024, 4), ...rows(2025, 3), ...rows(2025, 1, "voice_message"), ...rows(2026, 10), ...rows(2026, 2, "voice_message")]);
    const letters = v.texts("text.flip").join("");
    ["НЕЗАМОВКАЮТЬ", "РІКГОЛОСОВИХ"].forEach(t => assert.ok(letters.includes(t), t + " " + letters));
    const tip = v.tip(v.all("rect.column")[2]);
    assert.ok(tip.some(t => /^Не замовкають: голосових на день 1,9, в інші роки 0,5$/.test(t)), tip.join("|"));
    assert.ok(tip.includes("Більше, ніж будь-якого іншого року"));
    clean(v);
});
