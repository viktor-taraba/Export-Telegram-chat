import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (at, author, text = "привіт", type = "text", extra = {}) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: ((at % 86400) + 86400) % 86400, author, type, duration: 0, text, ...extra });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return ["body", "snowwrap"].includes(this.className) ? place[i] : 0; } }));
const when = at => new Date(Date.UTC(2026, 0, 1) + at * 1000).toISOString().slice(0, 19).replace("T", " ");
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const inside = v => { const w = +v.all(".body svg")[0].getAttribute("viewBox").split(" ")[2]; v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent)); clean(v); };
const SIZES = [[800, 500], [1400, 500], [2600, 500], [500, 900]];

const open = (rows, query = 0) => { const v = create(); v.update(rows); v.click("Консоль запитів"); v.all(".sql-file")[query].onclick(); return v; };
const got = list => list.map(f => [f.name, ...f.counts]);
const cells = v => v.all(".sql-row").map(line => [...line.querySelectorAll("text")].map(t => t.textContent));

test("консоль: капслок — уся фраза великими, від трьох літер", () => {
    assert.deepEqual(["ТАК", "НІ", "ОК!", "Так", "ЩО?!", "ААА 😱", "123", "ЇЖА", "BTS"].map(t => S.shouted(S.tidy(t))), [true, false, false, false, false, true, false, true, true]);
    const list = [message(0, "A", "УРА!!!"), message(1, "B", "ура"), message(2, "B", "УРА 🎉"), message(3, "A", "УРА", "text", { forwarded: true }), message(4, "C", "УРА")];
    assert.deepEqual(got(S.shouts(list, ["A", "B"])), [["УРА", 1, 1]]);
});
test("консоль: українські й російські відповідники разом", () => {
    const ends = ["Добраніч!", "спокойной ночи", "Спокойной ночи 🌙", "на добраніч"].map((t, i) => message(i * 4000, i % 2 ? "B" : "A", t));
    const list = S.lastWords([...ends, message(20000, "A")], ["A", "B"], 2026);
    assert.deepEqual(got(list), [["спокойной ночи / добраніч", 2, 2]]);
    assert.deepEqual(list[0].forms, ["спокойной ночи", "добраніч", "на добраніч"]);
    assert.deepEqual(got(S.shouts([message(0, "A", "ДЯКУЮ"), message(1, "B", "СПАСИБО!"), message(2, "B", "НЕТ")], ["A", "B"])), [["ДЯКУЮ / СПАСИБО", 1, 1], ["НЕТ", 0, 1]]);
});
test("консоль: останнє слово — перед тишею понад 30 хв, остання розмова чату не рахується", () => {
    const list = [message(0, "A", "а"), message(1800, "B", "Ок."), message(3601, "A", "", "voice_message"), message(9000, "B", "🙈🙈"), message(14000, "A", "https://t.me/abc"), message(19000, "B", "..."), message(24000, "A", "чуже", "text", { forwarded: true }), message(30000, "B", "кінець")];
    assert.deepEqual(S.lastWords(list, ["A", "B"], 2026).map(f => [f.name, f.type]), [["ок", ""], ["", "voice_message"], ["🙈", ""], ["", "link"], ["...", ""], ["", "text"]]);
    assert.deepEqual(S.lastWords(list, ["A", "B"], 2025), []);
});
test("консоль: дзеркальний час і випадкова кількість", () => {
    const at = (h, m) => h * 3600 + m * 60, list = [message(at(22, 22), "A"), message(at(22, 22) + 59, "B"), message(at(22, 23), "A"), message(at(0, 0), "B"), message(at(11, 12), "A")];
    const found = S.mirrors(list, ["A", "B"]);
    assert.deepEqual(found.map(m => [m.hour, ...m.counts]), [[22, 1, 1], [0, 0, 1]]);
    assert.ok(Math.abs(found[0].chance - 3 / 60) < 1e-9);
});
test("консоль: середня довжина текстів за годиною", () => {
    const many = (hour, n, author, text, extra) => Array.from({ length: n }, (_, k) => message(hour * 3600 + k, author, text, "text", extra));
    const list = [...many(9, 20, "A", "десять знк"), ...many(9, 5, "B", "ab"), ...many(10, 19, "A", "довгий-предовгий текст"), ...many(11, 30, "B", "абвг https://x.com/y"), ...many(12, 30, "B", "чуже", { forwarded: true })];
    const found = S.textLengths(list, ["A", "B"]);
    assert.deepEqual(found.map(l => [l.hour, l.mean, l.total]), [[9, 8.4, 25], [11, 4, 30]]);
    assert.equal(found[0].means[0], 10); assert.ok(isNaN(found[0].means[1]));
});
test("консоль: чотири запити, рядки, підказка, клавіатура", () => {
    const rows = []; for (let i = 0; i < 400; i++) rows.push(row(when(i * 28800), i % 3 ? "Оля" : "Тарас", "text", ["ТАК", "привіт усім", "добраніч", "НЕ МОЖЕ БУТИ"][i % 4]));
    const v = open(rows);
    assert.deepEqual(v.all(".sql-name").slice(0, 4).map(n => n.textContent), ["капслок.sql", "дзеркальний_час.sql", "останнє_слово.sql", "найдовші_тексти.sql"]);
    assert.ok(v.texts().includes("Великими літерами: Оля 132, Тарас 68"), v.texts().join("|"));
    assert.deepEqual(cells(v), [["1", "ТАК", "100", "66", "34"], ["2", "НЕ МОЖЕ БУТИ", "100", "66", "34"]]);
    assert.deepEqual(v.tip(v.all(".body svg rect.column")[0]), ["ТАК", "Усього: 100 разів", "Оля: 66", "Тарас: 34"]);
    for (let q = 0; q < 4; q++) { v.all(".sql-file")[q].onclick(); assert.ok(v.all(".sql-file")[q].classList.contains("on")); assert.ok(v.texts("text.code").join("\n").includes("2026")); assert.ok(cells(v).length, "запит " + q); clean(v); }
    v.all(".sql-file")[0].dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter" }));
    assert.ok(v.all(".sql-file")[0].classList.contains("on"));
    v.all(".sql-run")[0].onclick(); assert.equal(cells(v).length, 2);
});
test("консоль: порожні відповіді, один автор, підписи в межах полотна", () => {
    const few = [row("2026-01-01 10:00", "Оля"), row("2026-01-01 10:01", "Тарас")];
    for (let q = 0; q < 4; q++) { const v = open(few, q); assert.ok(v.texts().includes("0 рядків"), "запит " + q); clean(v); clean(open(few.slice(0, 1), q)); }
    const rows = []; for (let i = 0; i < 900; i++) rows.push(row(when(i * 2500), i % 2 ? "Дуже-Довге-Ім'я Олександра" : "Тарас", "text", "ДУЖЕ ДОВГА ФРАЗА ВЕЛИКИМИ ЛІТЕРАМИ НА ВЕСЬ РЯДОК " + "АБВГДЕЖЗИК"[i % 10].repeat(3)));
    for (place of SIZES) for (let q = 0; q < 4; q++) inside(open(rows, q));
    place = [0, 0];
});
