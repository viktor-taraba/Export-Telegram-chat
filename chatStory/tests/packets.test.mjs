import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 1) / 864e5;
const message = (seconds, author, extra = {}) => ({ id: seconds, day: DAY, seconds, author, type: "text", duration: 0, text: "", ...extra });
const sizes = (rows, year = 2026) => S.packets(rows, ["A", "B"], year).map(p => ["A", "B"][p.who] + p.list.length);
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const open = rows => { const v = create(); v.update(rows); v.click("Пакети"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
/** Рядок із літер: AAB — двоє повідомлень A, одне B, з кроком step секунд. */
const line = (letters, day = "2026-03-05", step = 30, start = 36000) => [...letters].map((a, k) => { const s = start + k * step, p = n => String(n).padStart(2, "0"); return row(`${day} ${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`, a); });

test("пакети: до відповіді або до паузи понад 30 хв", () => {
    assert.deepEqual(sizes([message(0, "A"), message(10, "A"), message(20, "B"), message(30, "A"), message(1830, "A"), message(3631, "A")]), ["A2", "B1", "A2", "A1"]);
});
test("пакети: альбом — одне повідомлення, переслане не рахується й не розриває, треті люди теж", () => {
    const photo = { type: "photo" };
    assert.deepEqual(sizes([message(0, "A", photo), message(0, "A", photo), message(0, "A", photo), message(5, "A", photo)]), ["A2"]);
    assert.deepEqual(sizes([message(0, "A"), message(1, "A", { forwarded: true }), message(2, "A"), message(3, "C"), message(4, "A"), message(5, "B", { forwarded: true }), message(6, "A")]), ["A4"]);
    assert.deepEqual(sizes([message(0, "A"), message(0, "A")]), ["A2"]);           // два тексти однієї секунди — не альбом
});
test("пакети: рік за першим повідомленням пакета", () => {
    const rows = [message(86390, "A", { day: DAY - 1 }), message(10, "A"), message(20, "B")];
    assert.deepEqual(sizes(rows), ["B1"]);
    assert.deepEqual(sizes(rows, 2025), ["A2"]);
});
test("екран пакетів: середнє, рекорд, розподіл і підказки", () => {
    const v = open([...line("AABAAAAB"), ...line("AB", "2026-04-01")]), texts = v.texts();
    assert.ok(texts.includes("A пише по 2,3 повідомлення поспіль, B по 1,0"));
    assert.ok(texts.includes("Рекорд року: 4 поспіль, A, 5 березня о 10:01"));
    assert.equal(v.all(".frame-box.best").length, 1);
    assert.deepEqual(v.tip(v.all(".frame-box.best")[0]), ["A, 4 поспіль", "5 березня, 10:01–10:03"]);
    assert.deepEqual(v.tip(v.all("rect.column")[3]), ["4 поспіль", "A: 1 раз з 3", "B: 0 разів з 3"]);
    assert.ok(texts.includes("33%") && texts.includes("100%"));
    clean(v);
});
test("екран пакетів: кожне повідомлення рекорду має свій імпульс, числа не накладаються", () => {
    for (place of [[0, 0], [2600, 500]]) for (const step of [1, 20, 1700]) {
        const v = open(line("BA" + "A".repeat(20) + "BABAB", "2026-03-05", step)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        const waves = v.all("path.crest").map(p => p.getAttribute("d")), top = waves.find(d => d.startsWith("M118 146"));
        assert.ok((top.match(/V108/g) || []).length >= 21, `крок ${step}`);
        const xs = [...top.matchAll(/H([\d.]+)/g)].map(m => +m[1]);
        assert.ok(xs.every(x => x >= 118 && x <= w), "лінія в межах полотна");
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
test("екран пакетів: один автор, одне повідомлення, порожній рік", () => {
    const one = open(line("AAA")); assert.ok(one.texts().includes("A пише по 3,0 повідомлення поспіль")); clean(one);
    clean(open(line("A")));
    const old = create(); old.update([...line("AB", "2025-03-05"), row("2026-01-05 10:00", "C")]); old.click("Пакети"); clean(old);
});
