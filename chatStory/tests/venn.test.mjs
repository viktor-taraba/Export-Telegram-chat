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

const open = (rows, join) => { const v = create({ roles: [...harness.ROLES, "forwarded", "sticker"] }); v.update(rows); v.click("JOIN емодзі"); if (join) v.click(join); return v; };
const many = (n, author, text, from = 0) => Array.from({ length: n }, (_, k) => row(when((from + k) * 600), author, "text", text, null, 0, ""));
const table = v => v.all(".sql-row").map(line => [...line.querySelectorAll("text")].map(t => t.textContent));

test("JOIN: спільні й свої емодзі, поріг, стікери, переслане", () => {
    const list = [...Array.from({ length: 5 }, (_, k) => message(k, "A", "ой 😂")), message(9, "B", "😂😂"), ...Array.from({ length: 4 }, (_, k) => message(20 + k, "A", "✨")), message(30, "A", "", "sticker", { sticker: "✨" }),
        ...Array.from({ length: 4 }, (_, k) => message(40 + k, "B", "🐈")), message(50, "B", "🐈", "text", { forwarded: true }), ...Array.from({ length: 9 }, (_, k) => message(60 + k, "C", "🎸"))];
    assert.deepEqual(S.joined(list, ["A", "B"]).map(u => [u.emoji, ...u.counts]), [["😂", 5, 2], ["✨\uFE0F", 5, 0]]);
});
test("JOIN: колір шкіри й стать не роблять жест різним", () => {
    const list = [message(0, "A", "👍🏻🤷🏼‍♀️"), message(1, "B", "👍🏿🤷‍♂️"), message(2, "B", "👍 ❤ ❤️")];
    assert.deepEqual(S.joined(list, ["A", "B"], 1).map(u => [u.emoji, ...u.counts]), [["👍", 1, 2], ["🤷", 1, 1], ["❤️", 0, 2]]);
});
test("JOIN: кнопки міняють запит і рядки", () => {
    const rows = [...many(9, "Оля", "😂 🌸"), ...many(7, "Тарас", "😂 🍺", 20)];
    const full = open(rows);
    assert.ok(full.texts().includes("Спільних емодзі 1, а 2 вживає лише хтось один"), full.texts().join("|"));
    assert.deepEqual(table(full), [["😂", "9", "7"], ["🌸", "9", "NULL"], ["🍺", "NULL", "7"]]);
    assert.deepEqual(table(open(rows, "INNER JOIN")), [["😂", "9", "7"]]);
    assert.deepEqual(table(open(rows, "LEFT JOIN")).map(r => r[0]), ["😂", "🌸"]);
    assert.deepEqual(table(open(rows, "RIGHT JOIN")).map(r => r[0]), ["😂", "🍺"]);
    assert.ok(open(rows, "LEFT JOIN").texts("text.code").includes("LEFT JOIN [Тарас] AS b"));
    const spot = full.all(".body svg circle.column")[2];
    assert.deepEqual(full.tip(spot), ["😂 разів за рік: 16", "Оля: 9", "Тарас: 7", "Уживають обоє"]);
});
test("JOIN: кожен емодзі у своїй частині кіл і не лежить на іншому", () => {
    const pool = [..."😂🔥👍🥰😅🤔😭👀🎉🙈😎🤝🌸💅🥺✨🐈🍓🙃💐🧁🦋🎀🫡💪🍺🗿🚗🤷🎸🔧🐶🐱🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🐤🦆🦉🦇🐺🐗🐴🦄🐝🐛🐌🐞🐜🕷🦂🐢🐍🦎🐙🦑🦐🦀🐡🐠🐟🐬🐳🐋🦈🐊🐅🐆🦓🦍🐘🦛🦏🐪🐫🦒🐃🐂🐄🐎🐖🐏🐑🦙🐐🦌🐕🐩"], rows = [];
    const owner = i => i % 3;
    pool.forEach((e, i) => { if (owner(i) !== 1) rows.push(...many(5 + i % 9, "Оля", e, i * 40)); if (owner(i) !== 0) rows.push(...many(5 + i % 7, "Тарас", e, i * 40 + 20)); });
    for (place of [[800, 500], [1400, 500]]) {
        const v = open(rows), rings = v.all(".venn-ring").map(c => ["cx", "cy", "r"].map(k => +c.getAttribute(k))), spots = v.all(".body svg circle.column").map(c => ["cx", "cy", "r"].map(k => +c.getAttribute(k)));
        const drawn = v.all("text.emoji[opacity]").map(t => t.textContent.replace("\uFE0F", "")), lost = +(v.texts().find(t => t.startsWith("Не вмістилося")) || "0").replace(/\D/g, "");
        assert.ok(drawn.length > 60); assert.equal(drawn.length + lost, pool.length);
        spots.forEach(([x, y, r], i) => {
            const at = rings.map(([cx, cy, R]) => R - Math.hypot(x - cx, y - cy)), kind = owner(pool.indexOf(drawn[i]));
            [0, 1].forEach(who => assert.ok(kind === 2 || kind === who ? at[who] >= r - 0.2 : at[who] <= -r + 0.2, drawn[i]));
            spots.slice(0, i).forEach(([a, b, c]) => assert.ok(Math.hypot(x - a, y - b) > (r + c) * 0.9));
        });
        inside(v);
    }
    place = [0, 0];
});
test("JOIN: немає емодзі, один автор, лише чужі", () => {
    assert.ok(open([row("2026-01-01 10:00", "Оля"), row("2026-01-01 10:01", "Тарас")]).element.textContent.includes("немає емодзі"));
    assert.ok(open(many(9, "Оля", "😂")).element.textContent.includes("потрібні двоє авторів"));
    const alone = open([...many(9, "Оля", "😂"), row("2026-01-01 10:01", "Тарас")], "INNER JOIN");
    assert.ok(alone.texts().includes("0 рядків")); clean(alone);
    for (place of SIZES) for (const join of ["FULL JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN"]) inside(open([...many(9, "Дуже-Довге-Ім'я Олександра", "😂 🌸"), ...many(7, "Тарас", "😂 🍺", 20)], join));
    place = [0, 0];
});
