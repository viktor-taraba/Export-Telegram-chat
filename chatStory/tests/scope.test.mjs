import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const pad = n => String(n).padStart(2, "0");
/** Розмова дня d: починає first, відповідає другий, останнє повідомлення через minutes хвилин (паузи до 20 хв). */
const talk = (d, first, minutes, hour = 9) => {
    const list = [], day = new Date(Date.UTC(2026, 0, 1) + d * 864e5).toISOString().slice(0, 10), other = first === "A" ? "B" : "A";
    const steps = Math.max(1, Math.ceil(minutes / 20));
    for (let k = 0; k <= steps; k++) { const s = Math.round(hour * 3600 + 60 * minutes * k / steps); list.push(row(`${day} ${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`, k % 2 ? other : first)); }
    return list;
};
const message = (day, seconds, author, extra = {}) => ({ id: day * 1e5 + seconds, day, seconds, author, type: "text", duration: 0, text: "", ...extra });
const DAY = Date.UTC(2026, 0, 1) / 864e5;
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const open = rows => { const v = create(); v.update(rows); v.click("Осцилограф"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const many = (a, b, n = 40) => Array.from({ length: n }, (_, d) => [...talk(d, "A", a * (0.2 + d / n)), ...talk(d, "B", b * (0.2 + d / n), 18)]).flat();

test("стала часу: за неї лишається не більше ніж 37% розмов, а трохи раніше — більше", () => {
    const lives = Array.from({ length: 1000 }, (_, k) => -Math.log(1 - (k + 0.5) / 1000) * 600);       // експонента зі сталою 600 с
    assert.ok(Math.abs(S.timeConstant(lives) - 600) < 3);
    for (const n of [1, 2, 3, 10, 37]) {
        const list = Array.from({ length: n }, (_, k) => k + 1), t = S.timeConstant(list), left = x => list.filter(v => v > x).length / n;
        assert.ok(left(t) <= 1 / Math.E && left(t - 0.5) > 1 / Math.E, `n = ${n}`);
    }
    assert.ok(isNaN(S.timeConstant([])));
});
test("логранговий тест: знак, симетрія, відомий приклад", () => {
    assert.ok(Math.abs(S.logrank([1, 2, 3, 4], [1, 2, 3, 4])) < 1e-9);
    // d·n1/N: 1/2 + 2/3 + 1 проти трьох подій у b до 3; далі ризику в b немає
    const z = S.logrank([4, 5], [1, 2]), expected = 2 / 4 + 2 / 3, variance = 1 / 4 + 2 / 9;
    assert.ok(Math.abs(z - expected / Math.sqrt(variance)) < 1e-9);
    assert.ok(Math.abs(S.logrank([1, 2], [4, 5]) + z) < 1e-9);
});
test("логранговий тест: на однакових розподілах помиляється приблизно в 5% випадків", () => {
    let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, draw = n => Array.from({ length: n }, () => Math.round(-Math.log(1 - R()) * 900)).sort((a, b) => a - b);
    let wrong = 0; for (let i = 0; i < 1000; i++) if (Math.abs(S.logrank(draw(80), draw(120))) >= 1.96) wrong++;
    assert.ok(wrong > 25 && wrong < 80, String(wrong));
});
test("розмови: пауза понад 30 хв розриває, монолог не рахується, треті люди не заважають, рік за початком", () => {
    const rows = [message(DAY, 0, "A"), message(DAY, 1800, "B"), message(DAY, 3601, "A"),
        message(DAY + 1, 100, "B"), message(DAY + 1, 200, "C"), message(DAY + 1, 400, "A"), message(DAY + 2, 0, "A"), message(DAY + 2, 60, "A"),
        message(DAY - 1, 86390, "B"), message(DAY + 364, 86390, "A"), message(DAY + 365, 50, "B")].sort((a, b) => a.day - b.day || a.seconds - b.seconds);
    assert.deepEqual(S.discharge(rows, ["A", "B"], 2026).lives, [[60], [300]]);
    assert.deepEqual(S.discharge(rows, ["A", "B"], 2025).lives, [[], [1810]]);
});
test("осцилограф: сталі часу, хто довше, курсори й підказка", () => {
    const v = open(many(90, 20)), texts = v.texts();
    assert.ok(texts.includes("Довше тримаються розмови, які починає A"));
    assert.equal(texts.filter(t => t.startsWith("τ = ") && t !== "τ = RC").length, 2);
    const tip = v.tip(v.all("rect.column")[0]);
    assert.equal(tip[0], "Через 1 хв після початку");
    assert.equal(tip[1], "A: ще тривають 40 з 40 (100%)");
    clean(v);
});
test("осцилограф: однакові розмови — різниці немає; мало розмов — без висновку", () => {
    assert.ok(open(many(40, 40)).texts().includes("Розмови тримаються однаково довго, хто б не почав"));
    const few = open(many(40, 40, 10));
    assert.ok(few.texts().includes("Скільки тримається розмова") && few.texts().some(t => t.includes("щонайменше 30 розмов")));
    assert.ok(!few.texts().some(t => t.startsWith("τ = ") && t !== "τ = RC"));
    clean(few);
});
test("осцилограф: один автор і рік без розмов", () => {
    assert.ok(open([row("2026-01-01 10:00", "A")]).element.textContent.includes("потрібні двоє авторів"));
    assert.ok(open([row("2026-01-01 10:00", "A"), row("2026-01-03 10:00", "B")]).element.textContent.includes("розмов немає"));
});
test("осцилограф: дуже короткі й дуже довгі розмови, вузько й широко — усе в межах полотна", () => {
    for (place of [[800, 500], [2600, 500], [0, 0]]) for (const [a, b] of [[0.2, 0.3], [40, 45], [500, 600]]) {
        const v = open(many(a, b)), w = +v.all(".body > svg")[0].getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        const tags = v.all("rect.tag").map(r => [+r.getAttribute("x"), +r.getAttribute("y")]);
        assert.equal(tags.length, 2);
        assert.ok(Math.abs(tags[0][0] - tags[1][0]) >= 108 || Math.abs(tags[0][1] - tags[1][1]) >= 25, "підписи накладаються");
        clean(v);
    }
    place = [0, 0];
});
