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
    assert.ok(yes.texts().includes("У повню пишете більше на 100%"), yes.texts().slice(-60).join("|"));
    assert.ok(yes.texts().includes("Жодна з 24 несправжніх повень") && yes.texts().includes("Ні, не збіг"));
    assert.equal(yes.all("circle.fake").length, 24); assert.equal(yes.all("circle.fake.strong").length, 0);
    assert.equal(yes.all("path.eye").length, 26); assert.equal(yes.all("path.eye.shut").length, 0);
    const less = open(year(offset => Math.abs(offset) <= 1 ? 5 : 10));
    assert.ok(less.texts().includes("У повню пишете менше на 50%"));
    assert.equal(less.all("path.eye.shut").length, 26);
    const no = open(year((_, k) => (k * 7919) % 23));
    assert.ok(no.texts().includes("Повня на вас не діє") && no.texts().includes("Так, схоже на збіг"));
    [yes, less, no].forEach(clean);
});
test("повня: підказки кола, очей і кружечків", () => {
    const v = open(year(offset => Math.abs(offset) <= 1 ? 20 : 10)), ring = v.all("path.column"), eyes = v.all("rect.column");
    assert.equal(ring.length, 30); assert.equal(eyes.length, 13);
    assert.deepEqual(v.tip(ring[14]).slice(0, 4), ["Повня", "У середньому 20 повідомлень за ніч", "Оля: 13", "Тарас: 7,0"]);
    assert.equal(v.tip(ring[13])[0], "1 ніч до повні"); assert.equal(v.tip(ring[17])[0], "3 ночі після повні"); assert.equal(v.tip(ring[0])[0], "14 ночей до повні");
    assert.equal(v.tip(eyes[0])[0], "Повня в ніч на 3 січня");
    assert.equal(v.tip(eyes[0]).length, 5);
    assert.equal(v.tip(v.all("circle.fake")[0])[0], "Несправжня повня, на 3 ночі зсунута");
});
test("повня: замало даних, жодної ночі, один автор, решта людей", () => {
    const few = open(year(() => 5, START, START + 40));
    assert.ok(few.texts().includes("Чи діє на вас повня") && few.texts().includes("Замало ночей у даних,"));
    assert.equal(few.all("circle.fake").length, 0);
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
