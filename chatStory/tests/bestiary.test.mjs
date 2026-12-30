import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row } = harness;

const DAY = Date.UTC(2026, 0, 5) / 864e5;
const m = (at, author, type = "text", extra = {}) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: at % 86400, author, type, duration: 0, text: type === "text" ? "так" : "", ...extra });
const get = (list, beast, year = 2026) => S.bestiary(list, ["A", "B"], year).find(s => s.beast === beast);
const H = 3600;

test("бестіарій: Ревун — п'ять поспіль до хвилини, рекорд — найдовша серія", () => {
    const run = (start, n, gap = 30, who = "A") => Array.from({ length: n }, (_, k) => m(start + gap * k, who));
    let s = get([...run(10 * H, 4), m(10 * H + 200, "B")], "flood");
    assert.equal(s.count, 0);
    s = get([...run(10 * H, 7), m(10 * H + 300, "B"), ...run(12 * H, 5, 30, "B")], "flood");
    assert.deepEqual([s.count, s.by, s.record], [2, [1, 1], 7]);
    assert.equal(get(run(10 * H, 6, 61), "flood").count, 0);          // пауза довша за хвилину
    assert.equal(get(run(10 * H, 6).map(x => ({ ...x, type: "photo", seconds: 10 * H })), "flood").count, 0);          // альбом — одне повідомлення
    assert.equal(get(run(10 * H, 6).map(x => ({ ...x, forwarded: true })), "flood").count, 0);
});
test("бестіарій: Перехрестень, Відлунь і Будило", () => {
    const list = [m(10 * H, "A"), m(10 * H + 3, "B"), m(10 * H + 25, "A"), m(10 * H + 34, "B"),
        m(11 * H, "A", "voice_message"), m(11 * H + 60, "B", "voice_message"), m(11 * H + 120, "A", "voice_message"), m(11 * H + 900, "B", "voice_message"),
        m(12 * H, "A", "text"), m(12 * H + 20, "B", "text"), m(20 * H + 20, "B", "sticker"), m(20 * H + 50, "A", "sticker")];
    assert.deepEqual(get(list, "cross").by, [0, 2]);          // 3 і 9 секунд — так, 22 — ні
    const echo = get(list, "echo");
    assert.deepEqual([echo.count, echo.record, echo.kind], [3, 3, "voice_message"]);          // текст на текст не рахується, четверте голосове запізнилося
    const wake = get(list, "wake");
    assert.deepEqual([wake.count, wake.by, wake.record], [1, [0, 1], 8 * H]);
});
test("бестіарій: Недоспань і Довгосув, рік події", () => {
    const list = [m(-2 * H, "A"), m(H - 1, "A"), m(H, "A"), m(2 * H, "B"), m(4 * H + 3599, "B"), m(5 * H, "A"), m(86400 + 3 * H, "A"),
        m(6 * H, "A", "voice_message", { duration: 119 }), m(6 * H + 9, "B", "voice_message", { duration: 300 }), m(6 * H + 20, "A", "text", { text: "ї".repeat(500) }),
        m(6 * H + 30, "B", "text", { text: "ї".repeat(900), forwarded: true })];
    const night = get(list, "night");
    assert.deepEqual([night.count, night.by, night.record], [4, [2, 2], 3]);
    const long = get(list, "long");
    assert.deepEqual([long.count, long.by, long.record, long.chars], [2, [1, 1], 300, 500]);
    assert.equal(get(list, "night", 2025).count, 0);
    assert.equal(S.bestiary(list, ["A", "B"]).length, 6);
});

test("бестіарій: екран, заголовок, підказки й цитата", () => {
    const rows = [];
    const two = n => String(n).padStart(2, "0");
    for (let d = 1; d <= 28; d++) {
        const at = (h, mi, s = 0) => `2026-03-${two(d)} ${two(h)}:${two(mi)}:${two(s)}`;
        rows.push(row(at(2, 10), "Оля"), row(at(9, 0), "Тарас", "voice_message", "", 30), row(at(9, 3), "Оля", "voice_message", "", 140), row(at(9, 4), "Тарас", "text"));
    }
    const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Бестіарій");
    const texts = v.texts();
    assert.ok(texts.includes("Найчастіше у вашому чаті з'являється Відлунь") || texts.some(t => t.startsWith("Найчастіше у вашому чаті з'являється")), texts.join("|"));
    assert.ok(texts.includes("«Silver for Monsters, Steel for Humans» — Відьмак 3"));
    ["Відлунь", "Недоспань", "Будило", "Ревун", "Довгосув", "Перехрестень"].forEach(name => assert.ok(texts.includes(name), name));
    const tips = v.all("rect.column").map(node => v.tip(node));
    assert.equal(tips.length, 6);
    const night = tips.find(t => t[0] === "Недоспань");
    assert.deepEqual(night.slice(0, 5), ["Недоспань", "Повідомлення між 01:00 і 05:00", "Разів за рік: 28", "Оля: 28", "Тарас: 0"]);
    assert.ok(tips.find(t => t[0] === "Довгосув").includes("Найдовше голосове: 2 хв 20 с"));
    assert.ok(tips.find(t => t[0] === "Ревун").includes("Цього року не з'являлася"));
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
test("бестіарій: один автор і порожній рік", () => {
    const v = create(); v.update([row("2026-03-01 10:00", "Оля"), row("2026-03-01 10:05", "Оля")]); v.click("Бестіарій");
    assert.match(v.element.textContent, /потрібні двоє авторів/);
});
