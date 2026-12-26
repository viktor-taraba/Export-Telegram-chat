import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const day = text => S.toDay(text), iso = d => new Date(d * 86400000).toISOString().slice(0, 10);
const say = (when, author) => ({ id: 1, day: day(when), seconds: 0, author, type: "text", duration: 0, text: "" });
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Річка розмови"); return v; };

test("річка: тижні вкривають увесь рік без пропусків і повторів", () => {
    for (let year = 2018; year <= 2030; year++) {
        const list = S.weeks([], ["A"], year, [day("2010-01-01"), day("2040-01-01")]);
        assert.equal(iso(list[0].from), `${year}-01-01`);
        assert.equal(iso(list.at(-1).to), `${year}-12-31`);
        list.forEach((w, i) => {
            if (i) assert.equal(w.from, list[i - 1].to + 1);
            if (i) assert.equal(new Date(w.from * 86400000).getUTCDay(), 1);
            assert.ok(w.to >= w.from && w.to - w.from < 7);
        });
    }
});
test("річка: тижні обрізано межами даних, кожне повідомлення враховано раз", () => {
    const rows = [say("2026-03-05", "A"), say("2026-03-08", "B"), say("2026-03-09", "A"), say("2026-03-18", "C")];
    const list = S.weeks(rows, ["A", "B"], 2026, [day("2026-03-04"), day("2026-03-18")]);
    assert.deepEqual(list.map(w => [iso(w.from), iso(w.to), w.counts]), [
        ["2026-03-04", "2026-03-08", [1, 1, 0]], ["2026-03-09", "2026-03-15", [1, 0, 0]], ["2026-03-16", "2026-03-18", [0, 0, 1]]]);
});
test("річка: підказка тижня, неповний тиждень, решта людей", () => {
    const v = open([row("2026-03-04 10:00", "A"), row("2026-03-04 10:01", "A"), row("2026-03-05 10:00", "A"), row("2026-03-05 11:00", "B"),
        row("2026-03-10 10:00", "B"), row("2026-03-10 10:01", "B"), row("2026-03-15 10:02", "C"), row("2026-03-16 10:00", "B")]);
    const columns = v.all("rect.column");
    assert.deepEqual(columns.map(c => v.tip(c)), [
        ["4 бер 2026 – 8 бер 2026", "A: 3 (75%)", "B: 1 (25%)", "Неповний тиждень, днів: 5"],
        ["9 бер 2026 – 15 бер 2026", "A: 0 (0%)", "B: 2 (67%)", "Інші: 1 (33%)"],
        ["16 бер 2026", "A: 0 (0%)", "B: 1 (100%)", "Неповний тиждень, днів: 1"]]);
    assert.deepEqual(v.texts("text.peak"), ["3", "2"]);
});
test("річка: зміни лідера, тиждень порівну не рахується зміною", () => {
    const rows = [];
    // понеділки 5, 12, 19, 26 січня і 2 лютого: A, порівну, A, B, B
    for (const [d, a, b] of [["2026-01-05", 2, 1], ["2026-01-12", 1, 1], ["2026-01-19", 2, 0], ["2026-01-26", 0, 3], ["2026-02-02", 1, 2]]) {
        for (let i = 0; i < a; i++) rows.push(row(`${d} 10:0${i}`, "A"));
        for (let i = 0; i < b; i++) rows.push(row(`${d} 11:0${i}`, "B"));
    }
    const texts = open(rows).texts();
    assert.ok(texts.includes("Лідер тижня змінювався: 1 раз"));
    assert.ok(texts.includes("Тижнів із перевагою: A 2, B 2, порівну 1"));
});
test("річка: одна людина, один день, рік лише з чужими повідомленнями", () => {
    const alone = open([row("2026-05-01 10:00", "A")]);
    assert.equal(alone.all("path.bank").length, 1);
    assert.ok(!alone.texts().some(t => /Лідер/.test(t)));
    const rows = [...Array(5)].flatMap((_, i) => [row(`2025-05-0${i + 1} 10:00`, "A"), row(`2025-05-0${i + 1} 11:00`, "B")]);
    const others = open([...rows, row("2026-05-01 10:00", "C")], "2026");
    assert.doesNotMatch(others.element.innerHTML, /NaN|undefined|Infinity/);
});
