import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const START = Date.UTC(2026, 0, 1) / 864e5, END = Date.UTC(2026, 11, 31) / 864e5, two = n => String(n).padStart(2, "0");
const iso = day => new Date(day * 864e5).toISOString().slice(0, 10);
const message = (day, seconds, author = "A") => ({ id: day * 1e5 + seconds, day, seconds, author, type: "text", duration: 0, text: "" });
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const offsets = new Map(S.moonTide([], [], 2026, [START - 5, END + 5]).nights.map(n => [n.day, n.offset]));
/** По count(offset, номер ночі) повідомлень щовечора; рік із запасом у день, щоб остання ніч була повна. */
const year = (count, from = START, to = END + 1) => { const rows = []; for (let day = from; day <= to; day++) { rows.push(row(`${iso(day)} 12:00`, "Оля")); for (let k = 0; k < count(offsets.get(day), day - START); k++) rows.push(row(`${iso(day)} ${18 + k % 6}:${two(k % 60)}`, k % 3 ? "Оля" : "Тарас")); } return rows; };
const open = rows => { const v = create(); v.update(rows); if (v.year() !== "2026") v.click("2026"); v.click("Повня"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);

test("повня: фази збігаються з відомими датами", () => {
    // моменти повного місяця за UTC з астрономічних таблиць; відхилення фази до 0,003 — це дві години
    for (const when of ["2024-01-25T17:54", "2025-03-14T06:55", "2025-10-07T03:48", "2026-01-03T10:03", "2026-05-31T08:45", "2026-12-24T01:28"])
        assert.ok(Math.abs(S.moonPhase(Date.parse(when + "Z") / 864e5 - 1) - 0.5) < 0.003, when);
    for (const when of ["2024-04-08T18:21", "2026-08-12T17:37"]) {          // сонячні затемнення: новий місяць
        const phase = S.moonPhase(Date.parse(when + "Z") / 864e5 - 1);
        assert.ok(Math.min(phase, 1 - phase) < 0.003, `${when} ${phase}`);
    }
});
test("повня: три ночі, 13 повень у 2026-му", () => {
    const { nights, moons } = S.moonTide([], [], 2026, [START - 5, END + 5]);
    assert.equal(nights.length, 365);
    assert.equal(moons.length, 13);
    moons.forEach(m => assert.deepEqual(m.nights.map(n => n.offset), [-1, 0, 1]));
    assert.ok(nights.every(n => n.offset >= -15 && n.offset <= 15));
});
test("повня: ніч від 18:00 до 05:00 належить дню, у якому почалася", () => {
    const list = [message(START + 9, 17 * 3600 + 3599), message(START + 9, 18 * 3600), message(START + 10, 4 * 3600 + 3599, "B"), message(START + 10, 5 * 3600), message(START + 10, 3600, "C")];
    const got = S.moonTide(list, ["A", "B"], 2026, [START, END]).nights.filter(n => n.total);
    assert.deepEqual(got.map(n => [n.day - START, n.counts]), [[9, [1, 1, 1]]]);
    // ніч на 1 січня — це ще минулий рік, а остання ніч даних неповна
    assert.equal(S.moonTide([message(START, 3600)], ["A"], 2026, [START - 3, END]).nights.reduce((a, n) => a + n.total, 0), 0);
    assert.equal(S.moonTide([], ["A"], 2026, [START, START + 10]).nights.length, 10);
});
test("повня: справжня різниця не збіг, випадкова — збіг", () => {
    const yes = open(year(offset => Math.abs(offset) <= 1 ? 20 : 10));
    assert.ok(yes.texts().includes("У повний місяць пишете більше на 100%"), yes.texts().slice(-60).join("|"));
    assert.ok(yes.texts().includes("Не схоже на збіг") && yes.texts().includes("+100%"));
    assert.ok(yes.texts().includes("Перевірка: ми 24 рази позначали повнею інші ночі. Жодного разу різниця не вийшла такою великою."));
    assert.ok(yes.texts().includes("20") && yes.texts().includes("10"));
    assert.equal(yes.all("g.moon-face").length, 14); assert.equal(yes.all("g.moon-face path.lit-moon.full").length, 13);
    const less = open(year(offset => Math.abs(offset) <= 1 ? 5 : 10));
    assert.ok(less.texts().includes("У повний місяць пишете менше на 50%") && less.texts().includes("−50%"));
    assert.equal(less.all("g.moon-face path.lit-moon.full").length, 0);
    const no = open(year((_, k) => (k * 7919) % 23));
    assert.ok(no.texts().includes("Повний місяць на вас не діє") && no.texts().includes("Схоже на збіг"));
    assert.ok(no.texts().some(t => /^Перевірка: ми 24 рази позначали повнею інші ночі\. У \d+ з них різниця вийшла така сама чи більша\.$/.test(t)));
    [yes, less, no].forEach(clean);
});
test("повня: підказки половин, повень року й висновку", () => {
    const v = open(year(offset => Math.abs(offset) <= 1 ? 20 : 10)), spots = v.all("rect.column");
    assert.equal(spots.length, 15);
    assert.deepEqual(v.tip(spots[0]), ["Ночі повного місяця", "У середньому 20 повідомлень за ніч", "Оля: 13", "Тарас: 7,0", "Таких ночей у даних: 39"]);
    assert.deepEqual(v.tip(spots[1]), ["Звичайні ночі", "У середньому 10 повідомлень за ніч", "Оля: 6,0", "Тарас: 4,0", "Таких ночей у даних: 326"]);
    assert.equal(v.tip(spots[2])[0], "Повня в ніч на 3 січня");
    assert.equal(v.tip(spots[2]).length, 5);
    assert.equal(v.tip(v.all("text.golden").find(t => t.textContent === "Не схоже на збіг"))[0], "Чи не збіг це?");
});
test("повня: замало даних, жодної ночі, один автор, решта людей", () => {
    const few = open(year(() => 5, START, START + 40));
    assert.ok(few.texts().includes("Чи діє на вас повний місяць") && few.texts().includes("Поки не зрозуміло, чи це збіг"));
    assert.ok(few.texts().includes("Замало ночей у даних, для перевірки потрібно хоча б 90."));
    assert.ok(open([row("2026-03-01 12:00", "Оля"), row("2026-03-02 12:00", "Тарас")]).element.textContent.includes("немає повідомлень, написаних уночі"));
    const one = open([row("2026-03-01 19:00", "Оля"), row("2026-03-02 12:00", "Оля")]);
    const guest = open([...year(() => 6), row("2026-06-30 20:00", "Гість")]);
    assert.ok(guest.all(".legend b").some(b => b.textContent === "інші"));
    [few, one, guest].forEach(clean);
});
test("повня: підписи в межах полотна за будь-якої ширини", () => {
    for (place of [[800, 500], [1400, 500], [2600, 500], [500, 900]]) {
        const v = open(year((_, k) => 5 + k % 9)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < 500, t.textContent));
        clean(v);
    }
    place = [0, 0];
});
