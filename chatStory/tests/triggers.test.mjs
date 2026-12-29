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

const open = (rows, settings) => { const v = create(); v.update(rows, { settings }); v.click("Тригери"); return v; };
/** n разів: чуже повідомлення, відповідь через wait секунд; пари розділено добою. */
const pairs = (n, author, wait, text, type = "text", from = 0) => Array.from({ length: n }, (_, k) => { const at = (from + k) * 30000; return [row(when(at), author, type, text, type === "text" ? null : 5), row(when(at + wait), author === "Оля" ? "Тарас" : "Оля")]; }).flat();
const kinds = list => S.reactions(list, ["A", "B"], 6, 2026).list;
const only = (text, type = "text", extra = {}) => { const list = []; for (let k = 0; k < 20; k++) list.push(message(k * 30000, "A", text, type, extra), message(k * 30000 + 10, "B")); return kinds(list).map(r => r.kind).sort(); };

test("тригери: ознаки повідомлення", () => {
    assert.deepEqual(only("Коли ти будеш?"), ["question"]);
    assert.deepEqual(only("Когда ты будешь?!"), ["question", "shout"]);
    assert.deepEqual(only("ок"), ["short"]); assert.deepEqual(only("шість6"), []);
    assert.deepEqual(only("а".repeat(201)), ["long"]); assert.deepEqual(only("а".repeat(200)), []);
    assert.deepEqual(only("https://example.com/?a=1"), ["link"]);          // «?» всередині адреси — не запитання
    assert.deepEqual(only("гарно вийшло 😂"), ["emoji"]);
    assert.deepEqual(only("", "photo"), ["photo"]); assert.deepEqual(only("", "voice_message"), ["voice"]); assert.deepEqual(only("", "video_file"), []);
    assert.deepEqual(only("що?", "text", { forwarded: true }), []);
});
test("тригери: три поспіль, пауза понад 30 хв починає рахунок знову", () => {
    const build = gap => { const list = []; for (let k = 0; k < 20; k++) list.push(message(k * 30000, "A"), message(k * 30000 + gap, "A"), message(k * 30000 + gap + 5, "A"), message(k * 30000 + gap + 15, "B")); return list; };
    assert.deepEqual(kinds(build(5)).map(r => [r.kind, r.counts[1], r.medians[1]]), [["series", 20, 10]]);
    assert.deepEqual(kinds(build(1801)), []);
});
test("тригери: медіана, поріг, рік і звичайний час як у «Пінг-понзі»", () => {
    const list = []; for (let k = 0; k < 40; k++) list.push(message(k * 30000, "A", k % 2 ? "що там?" : "гаразд, іду"), message(k * 30000 + (k % 2 ? 10 : 40), "B"));
    const { list: found, usual } = S.reactions(list, ["A", "B"], 6, 2026), pong = S.pingPong(list, ["A", "B"], 6, 2026);
    assert.equal(usual[1], S.median(pong.replies[1])); assert.equal(usual[1], 25);
    assert.deepEqual(found.map(r => [r.kind, r.counts, r.faster[1]]), [["question", [0, 20], 2.5]]);
    assert.ok(isNaN(found[0].faster[0]));
    assert.deepEqual(S.reactions(list.slice(0, 76), ["A", "B"], 6, 2026).list, []);          // 19 відповідей замало
    assert.deepEqual(S.reactions(list, ["A", "B"], 6, 2025).list, []);
});
test("тригери: заголовок, порядок, підказка", () => {
    const rows = [...pairs(30, "Тарас", 20, "Ти де?"), ...pairs(30, "Тарас", 200, "ага", "text", 30), ...pairs(40, "Тарас", 60, "зараз розповім", "text", 60), ...pairs(30, "Оля", 15, "", "photo", 100), ...pairs(60, "Оля", 90, "зараз розповім", "text", 130)];
    const v = open(rows);
    assert.ok(v.texts().includes("Найшвидше відповідають: Оля на запитання, Тарас на фото"), v.texts().join("|"));
    assert.deepEqual(v.texts("text.code").slice(2), ["IF type = 'photo'", "OR text LIKE '%?%'", "OR LEN(text) <= 5"]);
    const spots = v.all(".body svg rect.column");
    assert.deepEqual(v.tip(spots[1]), ["Запитання", "Оля: 20 с, зазвичай 1 хв 0 с", "Тарас: замало відповідей (0)", "Відповідей: 30 і 0"]);
    clean(v);
});
test("тригери: без різниці заголовок нічого не обіцяє; порожньо; межі полотна", () => {
    const same = open([...pairs(40, "Тарас", 60, "Ти де?"), ...pairs(40, "Оля", 60, "Ти де?", "text", 40)]);
    assert.ok(same.texts().includes("Відповідають однаково швидко, хоч би що прийшло")); clean(same);
    clean(open([...pairs(30, "Тарас", 0, "Ти де?"), ...pairs(30, "Тарас", 21000, "ага", "text", 90)]));
    assert.ok(open(pairs(3, "Оля", 60, "Ти де?")).element.textContent.includes("замало відповідей"));
    assert.ok(open([row("2026-01-01 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
    const all = [["Де?"], ["Ого!"], ["гарно вийшло 😂"], ["", "photo"], ["", "voice_message"], ["", "video_message"], ["", "sticker"], ["", "animation"], ["https://example.com/abc"], ["ок"], ["а".repeat(300)]];
    const rows = all.flatMap(([text, type = "text"], i) => ["Дуже-Довге-Ім'я Олександра", "Тарас"].flatMap((name, j) => Array.from({ length: 22 }, (_, k) => { const at = (i * 50 + j * 25 + k) * 30000; return [row(when(at), name, type, text), row(when(at + 3 ** (i % 7)), name === "Тарас" ? "Дуже-Довге-Ім'я Олександра" : "Тарас")]; }).flat()));
    for (place of SIZES) { const v = open(rows); assert.ok(v.all(".body svg rect.column").length >= 11); inside(v); }
    place = [0, 0];
});
