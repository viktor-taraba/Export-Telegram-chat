import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const day = text => S.toDay(text);
const say = when => ({ id: 1, day: day(when), seconds: 0, author: "A", type: "text", duration: 0, text: "" });
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Рік до року"); return v; };
const plain = text => text.replace(/\s/g, " ");
const many = (when, n, author = "A") => Array.from({ length: n }, (_, i) => row(`${when} 10:${String(i).padStart(2, "0")}`, author));

test("рік до року: однакові дати мають однакове місце в будь-якому році", () => {
    for (const year of [2023, 2024, 2025]) {
        assert.equal(S.slotOf(day(`${year}-01-01`)), 0);
        assert.equal(S.slotOf(day(`${year}-03-01`)), 60);
        assert.equal(S.slotOf(day(`${year}-12-31`)), 365);
    }
});
test("рік до року: накопичення, межі даних і 29 лютого", () => {
    const rows = [say("2024-02-27"), say("2024-02-29"), say("2025-01-01"), say("2025-02-28"), say("2025-03-01"), say("2025-03-05")];
    const [leap, next] = S.growth(rows, [2024, 2025], [day("2024-02-27"), day("2025-03-05")]).map(g => g.values);
    assert.deepEqual(leap.slice(56, 61), [null, 1, 1, 2, 2]);
    assert.equal(leap[365], 2);
    assert.deepEqual(next.slice(58, 66), [2, 2, 3, 3, 3, 3, 4, null]);
    assert.equal(next[0], 1);
});
test("рік до року: круглі поділки осі", () => {
    assert.deepEqual(S.ticks(1), [0, 1]);
    assert.deepEqual(S.ticks(7), [0, 2, 4, 6]);
    assert.deepEqual(S.ticks(6452), [0, 2000, 4000, 6000]);
    for (let max = 1; max < 100000; max = Math.ceil(max * 1.3)) assert.ok(S.ticks(max).length <= 6 && S.ticks(max).at(-1) <= max);
});
test("рік до року: порівняння на ту саму дату", () => {
    const rows = [...many("2025-01-01", 10), ...many("2025-05-10", 10), ...many("2025-12-01", 30), ...many("2026-01-01", 5), ...many("2026-05-10", 20)];
    const v = open(rows);
    assert.ok(v.texts().map(plain).includes("2026, до 10 тра: 25 повідомлень"));
    assert.ok(v.texts().map(plain).includes("2025 на цю саму дату: 20, у 2026 на 25% більше"));
    const columns = v.all("rect.column");
    assert.deepEqual(v.tip(columns[130]), ["Від 1 січ до 10 тра", "2026: 25", "2025: 20"]);
    assert.deepEqual(v.tip(columns[131]), ["Від 1 січ до 11 тра", "2026: поза даними", "2025: 20"]);
    assert.equal(v.all("path.growth").length, 2);
    assert.equal(v.all("path.growth.now").length, 1);
    assert.deepEqual(v.texts("text.year-label.now"), ["2026"]);
    v.click("2025");
    assert.ok(v.texts().includes("Це перший рік чату, порівняти з попереднім не можна"));
    assert.deepEqual(v.texts("text.year-label.now"), ["2025"]);
});
test("рік до року: неповний попередній рік не дає хибного відсотка", () => {
    const v = open([...many("2025-11-01", 3), ...many("2026-01-01", 5), ...many("2026-05-10", 20)]);
    assert.ok(v.texts().includes("Відсоток не рахуємо: дані за 2025 рік починаються лише з 1 лис"));
    assert.ok(!v.texts().some(t => /%/.test(t)));
});
test("рік до року: один рік і один день", () => {
    const v = open(many("2026-01-01", 1));
    assert.ok(v.texts().includes("У чаті лише один рік, порівнювати ще ні з чим"));
    assert.ok(v.texts().includes("2026, до 1 січ: 1 повідомлення"));
});
test("рік до року: підписи багатьох років не накладаються", () => {
    const rows = [];
    for (let y = 2015; y <= 2026; y++) rows.push(...many(`${y}-01-01`, 5), ...many(`${y}-12-31`, 5));
    const ys = open(rows).all("text.year-label").map(n => +n.getAttribute("y")).sort((a, b) => a - b);
    assert.equal(ys.length, 12);
    ys.forEach((y, i) => { assert.ok(y > 70 && y < 392); if (i) assert.ok(y - ys[i - 1] >= 15.9); });
});
