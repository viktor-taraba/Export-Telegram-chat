import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (day, hour, author = "A") => ({ id: day * 100 + hour, day: DAY + day, seconds: hour * 3600, author, type: "text", duration: 0, text: "" });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Чатик"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const two = n => String(n).padStart(2, "0"), date = d => new Date((DAY + d) * 864e5).toISOString().slice(0, 10);

test("чатик: кожна година забирає 3%, повідомлення додає порцію", () => {
    // два дні, два повідомлення: одне на день, тож порція = 1,5 × 72 = 108, більше за повний живіт
    const list = S.petDays([message(0, 0), message(1, 10)], 2026, [DAY, DAY + 1]);
    assert.deepEqual(list.map(d => [d.day - DAY, d.count, Math.round(d.end)]), [[0, 1, 31], [1, 1, 100]]);
    const hours = Array.from({ length: 24 }, (_, h) => 100 - 3 * h);
    assert.ok(Math.abs(list[0].level - hours.reduce((a, b) => a + b) / 24) < 1e-9);
});
test("чатик: ситість не виходить за 0–100, а звичайний день тримає його ситим у будь-якому чаті", () => {
    for (const perHour of [1, 20]) {
        const list = []; for (let d = 0; d < 60; d++) for (let h = 0; h < 24; h++) for (let k = 0; k < perHour; k++) if (d < 20 || d >= 40) list.push(message(d, h));
        const days = S.petDays(list, 2026, [DAY, DAY + 59]);
        days.forEach(d => assert.ok(d.level >= 0 && d.level <= 100 && d.end >= 0 && d.end <= 100));
        assert.equal(days.length, 60);
        assert.ok(days[15].level > 95 && days[30].level === 0);
    }
});
test("чатик: ситість переходить через Новий рік, а порція в кожного року своя", () => {
    const list = [...Array.from({ length: 24 }, (_, h) => message(-1, h)), message(0, 5)];
    const [next] = S.petDays(list, 2026, [DAY - 1, DAY]), [before] = S.petDays(list, 2025, [DAY - 1, DAY]);
    assert.equal(before.end > 80, true);
    assert.equal(next.count, 1);
    assert.ok(Math.abs(next.level - ([1, 2, 3, 4, 5].reduce((sum, k) => sum + before.end - 3 * k, 0) + 100) / 6) < 1e-9);
});
test("чатик: найдовша серія рахує лише дні поспіль, за рівної довжини бере першу", () => {
    const list = [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13].map(day => ({ day }));
    assert.deepEqual(S.longestRun(list, () => true), { from: 5, to: 8, size: 4 });
    assert.equal(S.longestRun(list, () => false), null);
});
test("чатик: заголовок, картки й підказки сходяться між собою", () => {
    const rows = []; for (let d = 0; d < 50; d++) if (d < 20 || d > 30) for (let h = 0; h < 24; h += 2) rows.push(row(`${date(d)} ${two(h)}:10`, h % 4 ? "A" : "B"));
    const v = open(rows), tally = v.texts("text.tally").map(t => parseInt(t)), columns = v.all("rect.column");
    assert.equal(tally.reduce((a, b) => a + b), 50);
    assert.equal(columns.length, 50);
    assert.ok(v.texts().includes(`Чатик був ситий ${tally[0]} днів із 50`));
    const hungry = columns.map(c => v.tip(c)).map(lines => /^Чатик голодний/.test(lines[1])), from = hungry.indexOf(true), size = hungry.filter(Boolean).length;
    assert.ok(size >= 9 && hungry.slice(from, from + size).every(Boolean));
    assert.ok(v.texts().includes(`голодував ${size} днів`));
    assert.deepEqual(v.tip(columns[25]), ["26 січ 2026", "Чатик голодний: 0%", "Їсти не давали"]);
    clean(v);
});
test("чатик: обличчя залежить від ситості наприкінці даних", () => {
    const base = []; for (let d = 0; d < 9; d++) for (let h = 0; h < 24; h++) base.push(row(`${date(d)} ${two(h)}:00`, h % 2 ? "A" : "B"));
    const tear = "#6aa8f0", mouth = "#e0356f", inks = v => v.all("path.pixel").map(p => p.getAttribute("fill"));
    const full = inks(open(base)), empty = inks(open([...base, row(`${date(14)} 23:00`, "A")]));
    assert.ok(full.includes(mouth) && !full.includes(tear));
    assert.ok(empty.includes(tear) && !empty.includes(mouth));
});
test("чатик: рожевий увесь візуал, а на інших екранах він знову синій", () => {
    const v = open([row("2026-01-05 10:00", "A"), row("2026-01-05 10:01", "B")]), story = v.all(".story")[0];
    assert.ok(story.classList.contains("rosy"));
    v.click("Ялинка");
    assert.ok(!story.classList.contains("rosy") && !story.classList.contains("plum"));
});
test("чатик: підписи в межах полотна за різної ширини, один день і порожній рік", () => {
    for (place of [[1380, 520], [2400, 500], [740, 560], [0, 0]]) {
        for (const rows of [[row("2026-03-05 10:00", "A")], [row("2024-02-29 10:00", "A"), row("2026-12-31 23:00", "B")]]) {
            const v = open(rows), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
            v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
            clean(v);
        }
    }
    place = [0, 0];
});
