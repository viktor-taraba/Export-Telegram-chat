import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const d = S.toDay, iso = day => new Date(day * 86400000).toISOString().slice(0, 10), pad = n => String(n).padStart(2, "0");
/** perDay повідомлень щодня з from до to; кожне voice-те голосове. */
const steady = (from, to, perDay, voice = 0) => {
    const list = [];
    for (let day = d(from); day <= d(to); day++) for (let k = 0; k < perDay; k++)
        list.push({ id: list.length, day, seconds: 36000 + k, author: k % 2 ? "A" : "B", type: voice && list.length % voice === 0 ? "voice_message" : "text", duration: 5, text: "" });
    return list;
};
const predict = (list, year = 2026) => S.forecast(list, year, S.bounds(list));
const rows = list => list.map(m => row(`${iso(m.day)} 10:${pad(m.seconds % 60)}`, m.author, m.type, "", m.type === "text" ? null : 5));
const open = (list, year, name = "Куля на 2027 рік") => { const v = create(); v.update(rows(list)); if (year) v.click(year); v.click(name); return v; };
const plain = v => v.texts().map(t => t.replace(/\s/g, " "));

test("куля: найкругліше число проміжку", () => {
    assert.deepEqual([[17900, 26800], [8600, 17200], [21000, 29000], [45000, 61000], [100, 101], [99, 100], [0, 1], [5000, 5001]].map(([a, b]) => S.roundest(a, b)),
        [20000, 10000, 25000, 50000, 101, 100, 1, 5001]);
    assert.ok([[10.2, 10.8], [0, 0.5], [7, 7], [0, 0]].every(([a, b]) => Number.isNaN(S.roundest(a, b))));
});
test("куля: рівний темп дає точну дату", () => {
    // 365 × 10 = 3650 за 2026; 5000-не: 1350 повідомлень = 135-й день 2027 року, 15 травня
    const plan = predict(steady("2026-01-01", "2026-12-31", 10, 10));
    assert.deepEqual([plan.state, plan.days, plan.count, plan.pace, plan.total], ["ready", 365, 3650, 10, 3650]);
    assert.deepEqual([plan.messages.number, iso(plan.messages.day), plan.messages.now], [5000, "2027-05-15", 3650]);
    assert.deepEqual([plan.voices.number, iso(plan.voices.day), plan.voiceTotal], [500, "2027-05-15", 365]);
});
test("куля: передбачена дата справджується, якщо темп не зміниться", () => {
    for (const [from, to, n] of [["2025-03-10", "2026-12-26", 7], ["2026-06-01", "2026-11-30", 3], ["2024-01-01", "2026-12-31", 23]]) {
        const list = steady(from, to, n), { number, day } = predict(list).messages, future = steady(from, "2027-12-31", n);
        assert.equal(iso(future[number - 1].day), iso(day));
        assert.equal(S.yearOf(day), 2027);
        assert.equal(predict(list).total, future.filter(m => S.yearOf(m.day) === 2027).length);
    }
});
test("куля: замало даних — жодної дати", () => {
    for (const list of [steady("2026-12-20", "2026-12-26", 50), steady("2026-10-01", "2026-12-26", 1), steady("2025-01-01", "2026-01-20", 9)]) {
        const plan = predict(list);
        assert.deepEqual([plan.state, plan.messages, plan.voices, plan.total], ["short", null, null, NaN]);
        const v = open(list);
        assert.ok(plain(v).includes("Для прогнозу замало даних"));
        assert.ok(!plain(v).some(t => t.includes("≈")) && !v.all("rect.column").length);
    }
    assert.ok(plain(open(steady("2026-12-20", "2026-12-26", 50))).includes("За 2026 рік є 7 днів і 350 повідомлень,"));
});
test("куля: рахуються дні даних, а не лише дні з повідомленнями", () => {
    const list = steady("2026-01-01", "2026-12-31", 2).filter(m => m.day % 2 === 0 || m.day === d("2026-12-31") || m.day === d("2026-01-01"));
    assert.equal(predict(list).pace, list.length / 365);
});
test("куля: початок наступного року вже в даних", () => {
    const list = [...steady("2026-01-01", "2026-12-31", 10), ...steady("2027-01-01", "2027-01-05", 30)], plan = predict(list);
    assert.equal(plan.state, "ready");
    assert.equal(plan.total, 150 + 10 * 360);                                  // написане береться як є
    assert.deepEqual([plan.messages.now, iso(plan.messages.day)], [3800, "2027-05-05"]);
    const known = open(steady("2025-01-01", "2026-12-26", 5), "2025", "Куля на 2026 рік");
    assert.ok(plain(known).includes("2026 рік уже є в даних") && plain(known).includes("Вибери вгорі 2026, щоб побачити"));
    assert.ok(!plain(known).some(t => t.includes("≈")));
    known.click("2026");
    assert.ok(known.texts(".bar button.on")[0] === "Куля на 2027 рік" && plain(known).some(t => t.includes("≈")));
});
test("куля: екран показує дату, кількість, голосові й темп", () => {
    const v = open(steady("2026-01-01", "2026-12-26", 24, 10));
    assert.deepEqual(v.texts("text.big").map(t => t.replace(/\s/g, " ")), ["≈ 21 лютого", "≈ 8 800", "≈ 21 лютого"]);
    assert.ok(plain(v).includes("10 000-не повідомлення чату") && plain(v).includes("1 000-не голосове чату"));
    assert.ok(plain(v).includes("Це лише прогноз за темпом 2026 року: 24 повідомлення на день (360 днів із даними)."));
    assert.deepEqual(v.tip(v.all("rect.column")[0]).map(t => t.replace(/\s/g, " ")),
        ["10 000-не повідомлення чату: приблизно 21 лют 2027", "Зараз (26 гру 2026): 8 640", "Темп 2026 року: 24 на день", "Лишилося: 1 360"]);
    assert.ok(plain(open(steady("2026-01-01", "2026-12-26", 25))).some(t => t.includes("25 повідомлень на день")));
    assert.equal(open(steady("2026-01-01", "2026-12-26", 24)).texts("text.big").length, 2);      // без голосових двоє чисел
});
