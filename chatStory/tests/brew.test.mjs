import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const DAY = Date.UTC(2026, 0, 5) / 864e5;          // понеділок
const message = (at, author, type = "text", extra = {}) => ({ id: at, day: DAY + Math.floor(at / 86400), seconds: at % 86400, author, type, duration: 0, text: type === "text" ? "так" : "", ...extra });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const when = seconds => new Date(DAY * 864e5 + seconds * 1000).toISOString().slice(0, 19).replace("T", " ");
/** Розмови о hour годині, одна на день, лише в будні: size повідомлень, перше — type з текстом text. */
let next = 0;
const talks = (n, size, text = "так", type = "text", hour = 14) => Array.from({ length: n }, () => { while (next % 7 > 4) next++; const at = next++ * 86400 + hour * 3600;
    return Array.from({ length: size }, (_, k) => row(when(at + 20 * k), k % 2 ? "Тарас" : "Оля", k ? "text" : type, k ? "так" : text)); }).flat();
const open = rows => { const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Зілля довгої розмови"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("зілля: складники першого повідомлення", () => {
    const at = (hour, day = 0) => day * 86400 + hour * 3600;
    assert.deepEqual(S.brewed(message(at(12), "A", "text", { text: "Як справи?" })), ["ask"]);
    assert.deepEqual(S.brewed(message(at(12), "A", "text", { text: "Как дела?" })), ["ask"]);
    assert.deepEqual(S.brewed(message(at(12), "A", "text", { text: "дивись https://a.ua/b?c=1" })), ["link"]);          // «?» в адресі — не питання
    assert.deepEqual(S.brewed(message(at(12), "A", "text", { text: "Як? https://a.ua", forwarded: true })), []);
    assert.deepEqual(S.brewed(message(at(21), "A", "voice_message")), ["voice", "evening"]);
    assert.deepEqual(S.brewed(message(at(4), "A", "video_file")), ["photo", "evening"]);
    assert.deepEqual([5, 8, 9].map(h => S.brewed(message(at(h), "A", "animation"))), [["sticker", "morning"], ["sticker", "morning"], ["sticker"]]);
    assert.deepEqual([4, 5, 6, 7].map(d => S.brewed(message(at(12, d), "A")).length), [0, 1, 1, 0]);          // субота й неділя
});
test("зілля: розмова — двоє, пауза до 30 хв, альбом рахується раз", () => {
    const got = list => { const c = S.cellar(list, ["A", "B"], 2026); return [c.total, c.size]; };
    assert.deepEqual(got([message(0, "A"), message(60, "A")]), [0, 0]);
    assert.deepEqual(got([message(0, "A"), message(1800, "B"), message(3601, "A"), message(3700, "B")]), [2, 3]);
    assert.deepEqual(got([message(0, "A", "photo"), message(0, "A", "photo"), message(0, "A", "photo"), message(9, "B")]), [1, 3]);
    assert.deepEqual(got([message(0, "A"), message(5, "C"), message(9, "B")]), [1, 3]);
});
test("зілля: довгих щонайбільше третина, частки від них", () => {
    const list = []; for (let k = 0; k < 90; k++) for (let j = 0; j < 2 + k % 9; j++) list.push(message(k * 7200 + 20 * j, j % 2 ? "B" : "A"));
    const c = S.cellar(list, ["A", "B"], 2026);
    assert.equal(c.total, 90); assert.equal(c.size, 8); assert.equal(c.long, 30);
    assert.ok(Math.abs(c.usual - 1 / 3) < 1e-9);
    const same = S.cellar(list.filter(m => m.seconds % 7200 <= 20), ["A", "B"], 2026);          // усі розмови однакові
    assert.equal(same.long, 0); assert.equal(same.best, null);
    assert.equal(S.cellar(list, ["A", "B"], 2025).total, 0);
});
test("зілля: заголовок, порядок флаконів, казан, підказки", () => {
    next = 0;
    const v = open([...talks(40, 30, "як ти?", "text", 7), ...talks(40, 4, "", "voice_message", 7), ...talks(60, 4, "так"), ...talks(5, 4, "", "photo")]);
    assert.ok(v.texts().includes("Найчастіше довгою стає розмова, що почалася з питання"), v.texts().join("|"));
    assert.equal(v.texts("text.brew-name")[0], "Питання");
    assert.equal(v.texts("text.dose")[0], "100%");
    assert.equal(v.texts("text.dose").filter(t => t === "?").length, 5);          // фото, стікери, посилання, вечір і вихідні
    assert.ok(v.texts().includes("Питання + до 9:00"));
    const tips = v.all("rect.column").map(node => v.tip(node));
    assert.deepEqual(tips[0], ["Питання", "Починали так: 40 розмов", "Довгих серед них: 40 (100%)", "Довгі тут частіші, ніж зазвичай"]);
    assert.ok(tips.some(t => t[0] === "Голосове" && t[3] === "Довгі тут рідші, ніж зазвичай"));
    assert.ok(tips.some(t => t[0] === "Фото, відео" && t[3] === "Замало для висновку, треба хоча б 20"));
    clean(v);
});
test("зілля: випадкову різницю не названо закономірністю", () => {
    next = 0;
    const rows = []; for (let k = 0; k < 150; k++) rows.push(...talks(1, k % 3 ? 4 : 12, k % 2 ? "як ти?" : "так"));
    const v = open(rows);
    assert.ok(v.texts().includes("Довга розмова може початися з чого завгодно") && v.texts().includes("Казан порожній"));
    clean(v);
});
test("зілля: замало розмов, один автор, свій колір лише на цьому екрані", () => {
    next = 0;
    assert.ok(open(talks(10, 5)).element.textContent.includes("замало розмов"));
    assert.ok(open([row("2026-01-05 10:00", "Оля")]).element.textContent.includes("потрібні двоє авторів"));
    const v = open(talks(30, 5)), root = v.element.querySelector(".story");
    assert.ok(root.classList.contains("cellar"));
    v.click("Озеро"); assert.ok(!root.classList.contains("cellar"));
});
test("зілля: підписи в межах полотна, рідина не вища за флакон", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        next = 0;
        const v = open([...talks(40, 30, "як ти?", "text", 7), ...talks(60, 4), ...talks(30, 4, "", "photo")]), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 500, t.textContent));
        v.all("ellipse.liquid").forEach(e => assert.ok(+e.getAttribute("cy") >= 146, e.getAttribute("cy")));
        clean(v);
    }
    place = [0, 0];
});
