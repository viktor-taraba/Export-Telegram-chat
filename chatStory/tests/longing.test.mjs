import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row } = harness;

const at = (day, hour, minute = 0) => {
    const d = new Date(Date.UTC(2026, 0, 1) + day * 864e5 + hour * 36e5 + minute * 6e4).toISOString();
    return `${d.slice(0, 10)} ${d.slice(11, 19)}`;
};
/** Розмова: n повідомлень щохвилини, починає who. */
const talk = (day, hour, n, who = "A") => Array.from({ length: n }, (_, k) => row(at(day, hour, k), k % 2 ? "B" : who));
/** Щодня о 8:00 і 19:00; дні з quiet пропущено, а вечір після кожного пропуску має after повідомлень. */
const chat = (size, quiet, after, { evening = 10, morning = 4 } = {}) => {
    const rows = [];
    for (let d = 0; d < size; d++) {
        if (quiet(d)) continue;
        const back = d && quiet(d - 1);
        if (!back) rows.push(...talk(d, 8, morning + d % 3 - 1));
        rows.push(...talk(d, 19, back ? after + d % 3 - 1 : evening + d % 3 - 1, d % 4 ? "A" : "B"));
    }
    return rows;
};
const messages = rows => S.ordered(rows.map(([id, date, time, author, type]) => ({ id, day: S.toDay(date), seconds: S.toSeconds(time), author, type, duration: 0, text: "" })));
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Ефект скучання"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("скучання: після доби тиші вдвічі більше повідомлень, порівняння з тією самою порою", () => {
    const rows = chat(120, d => d % 8 === 5, 20), l = S.longing(messages(rows), 2026);
    assert.equal(l.verdict, "more");
    assert.equal(l.from, 24);
    assert.equal(l.long.length, 15);
    assert.ok(Math.abs(l.times - 2) < 0.05);
    assert.ok(l.long.every(p => Math.abs(p.usual - 10) < 0.2 && p.seconds > 86400));
    const v = open(rows);
    assert.ok(v.texts().includes("Після доби тиші ви пишете в 2 рази більше"));
    clean(v);
});
test("скучання: звичайний вечір, жвавіший за ранок, ефектом не вважається", () => {
    // після кожної доби тиші першим озивається вечір, у якому завжди вп'ятеро більше повідомлень, ніж зранку
    const rows = chat(120, d => d % 8 === 5, 20, { evening: 20 }), l = S.longing(messages(rows), 2026);
    assert.equal(l.verdict, "same");
    assert.ok(Math.abs(l.times - 1) < 0.05);
    const v = open(rows);
    assert.ok(v.texts().some(t => t.startsWith("Скучання не видно")));
    assert.ok(!v.texts().some(t => /більше|менше/.test(t)));
});
test("скучання: менше, ніж зазвичай, теж сказано прямо", () => {
    assert.ok(open(chat(120, d => d % 8 === 5, 4)).texts().includes("Після доби тиші ви пишете в 2,5 раза менше"));
});
test("скучання: за малої кількості довгих пауз висновку немає, хоч би якими вони були", () => {
    const rows = chat(60, d => d === 20 || d === 40, 60), l = S.longing(messages(rows), 2026);
    assert.equal(l.verdict, "few");
    assert.equal(l.from, 16);
    const v = open(rows);
    assert.ok(v.texts().includes(`Пауз від 16 годин лише ${l.long.length}, для висновку замало`));
    assert.ok(!v.texts().some(t => /більше|менше/.test(t)));
    clean(v);
});
test("скучання: звичайна ніч дає близько одиниці, коротка тиша точкою не стає", () => {
    const l = S.longing(messages(chat(60, () => false, 0)), 2026), nights = l.pauses.filter(p => p.to.seconds < 12 * 3600);
    assert.ok(nights.length > 40 && Math.abs(S.median(nights.map(p => p.times)) - 1) < 0.05);
    assert.ok(l.pauses.every(p => p.seconds >= 6 * 3600));
});
test("скучання: пауза належить року, у якому закінчилася, а обірвана кінцем даних година не рахується", () => {
    const rows = [...chat(60, () => false, 0), row("2027-01-05 19:00", "A"), row("2027-01-05 19:10", "B")], all = messages(rows);
    assert.ok(S.longing(all, 2026).pauses.every(p => S.yearOf(p.to.day) === 2026));
    const last = S.longing(all, 2027);
    assert.equal(last.pauses.length + last.unmatched, 0);
});
test("скучання: пауза о незвичній порі лишається без порівняння, і екран про це каже", () => {
    const rows = chat(60, d => d === 30, 10).concat(talk(30, 3, 5)), l = S.longing(messages(rows), 2026);
    assert.equal(l.unmatched, 1);
    assert.ok(open(rows).texts().some(t => t.startsWith("Ще 1 паузу немає з чим порівняти")));
});
test("скучання: колір першого слова, підказка й найдовша тиша", () => {
    const rows = chat(120, d => d % 8 === 5 || d === 78, 20).map(r => (r[3] === "B" && r[0] % 9 === 0 ? [...r.slice(0, 3), "C", ...r.slice(4)] : r));
    const v = open(rows), dots = v.all("circle.pause"), l = S.longing(messages(rows), 2026);
    assert.equal(dots.length, l.pauses.length);
    const gold = dots.filter(d => d.getAttribute("fill") === "#ffe6b0");
    assert.equal(gold.length, 1);
    assert.deepEqual(v.tip(gold[0])[0], "Тиша: 2 доби 23 год".replace("23", String(Math.floor(Math.max(...l.pauses.map(p => p.seconds)) / 3600) % 24)));
    assert.ok(v.tip(dots[0]).some(t => t.startsWith("Зазвичай о цій порі: ")));
    clean(v);
});
test("скучання: без пауз, без порівняння, один автор", () => {
    const none = open([row("2026-01-01 10:00", "A"), row("2026-01-01 10:05", "B")]);
    assert.equal(none.all(".empty")[0].textContent, "За 2026 рік пауз від 6 годин немає.");
    const steady = open(chat(60, () => false, 0));
    assert.ok(steady.texts().includes("Пауз від 16 годин цього року не було"));
    clean(steady);
    const poor = open([...talk(0, 19, 3), ...talk(3, 19, 3), ...talk(5, 23, 3)]);
    assert.match(poor.all(".empty")[0].textContent, /замало розмов/);
    const one = open(chat(120, d => d % 8 === 5, 20).map(r => [...r.slice(0, 3), "A", ...r.slice(4)]));
    assert.ok(one.texts().includes("Після доби тиші ви пишете в 2 рази більше"));
    clean(one);
});
test("квантиль: дрібні цілі числа не стрибають, вага зсуває медіану", () => {
    const of = (list, share = 0.5) => +S.quantile(list.map(([n, w = 1]) => [n - 0.5, n + 0.5, w]), share).toFixed(3);
    assert.equal(of([[3], [1], [2]]), 2);
    assert.equal(of([[1], [1], [2]]), 1.25);
    assert.equal(of([[1], [2], [2]]), 1.75);
    assert.equal(of([[1], [3, 9]]), 2.944);
    assert.ok(isNaN(S.quantile([], 0.5)));
});
test("скучання: коли зазвичай пишуть 1–2 повідомлення, помірний ефект теж видно", () => {
    const rows = [];
    for (let d = 0; d < 200; d++) { if (d % 5 === 4) continue; const back = d % 5 === 0 && d; if (!back) rows.push(...talk(d, 8, 2)); rows.push(...talk(d, 19, back ? 1 + (d % 4 ? 1 : 0) + (d % 3 ? 1 : 0) : 1 + (d % 7 ? 0 : 1))); }
    const l = S.longing(messages(rows), 2026);
    assert.equal(l.verdict, "more");
    assert.ok(l.times > 1.5 && l.times < 3);
});
