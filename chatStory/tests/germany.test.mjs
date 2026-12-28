import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../src/germany.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const ring = text => text.split(" ").map(p => p.split(",").map(Number));
const size = r => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0)) / 2;
const many = (day, n) => Array.from({ length: n }, () => day);
const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Землі Німеччини"); return v; };
/** n повідомлень за один день; дешевше, ніж окремий рядок на кожне. */
const rows = (day, n, author = "A") => { const r = row(`${day} 10:00`, author); return Array.from({ length: n }, () => r); };

test("карта: 16 земель від найменшої, площі в сумі дають країну", () => {
    assert.equal(G.LANDS.length, 16);
    assert.ok(G.LANDS.every((l, i) => !i || l.area > G.LANDS[i - 1].area));
    assert.ok(Math.abs(G.COUNTRY - 357684.19) < 0.05, String(G.COUNTRY));
});
test("карта: контури в межах полотна, а площі на карті відповідають справжнім", () => {
    for (const land of G.LANDS) land.rings.map(ring).flat().forEach(([x, y]) => assert.ok(x >= 0 && x <= G.WIDTH && y >= 0 && y <= 1000));
    const berlin = size(ring(G.LANDS.find(l => l.name === "Берлін").rings[0]));
    const drawn = G.LANDS.map(l => l.rings.reduce((s, r) => s + size(ring(r)), 0) - (l.name === "Бранденбург" ? 2 * berlin : 0)), all = drawn.reduce((a, b) => a + b, 0);
    G.LANDS.forEach((l, i) => { if (l.area > 2000) assert.ok(Math.abs(drawn[i] / all / (l.area / G.COUNTRY) - 1) < 0.08, `${l.name}: ${(drawn[i] / all / (l.area / G.COUNTRY)).toFixed(3)}`); });
});
test("карта: рівень заповнення відповідає частці площі", () => {
    for (const land of G.LANDS) {
        const levels = [0.1, 0.5, 0.9].map(p => G.level(land, p));
        assert.ok(levels[0] > levels[1] && levels[1] > levels[2], land.name);
    }
    const square = { name: "", area: 1, label: [0, 0], rings: ["0,0 100,0 100,100 0,100"] };
    assert.ok(Math.abs(G.level(square, 0.25) - 75) < 0.01);
    const hole = { ...square, rings: [...square.rings, "10,50 90,50 90,100 10,100".replace(/100/g, "99")] };
    assert.ok(G.level(hole, 0.5) < 50, "отвір не рахується як площа землі");
});
test("карта: одне повідомлення — один квадратний кілометр, землі по черзі", () => {
    const start = G.conquest([]);
    assert.deepEqual([start[0].part, start[0].left, start[0].full], [0, 420, null]);
    const almost = G.conquest(many(5, 419)), done = G.conquest([...many(5, 419), 6]);
    assert.ok(almost[0].full === null && almost[0].part > 0.99 && almost[0].left === 1);
    assert.deepEqual([done[0].full, done[0].part, done[1].part > 0, done[2].part], [6, 1, true, 0]);
    const all = G.conquest(many(1, 357685));
    assert.ok(all.every(c => c.full === 1 && c.left === 0));
});
test("карта: екран рахує весь чат до кінця вибраного року", () => {
    const v = open([...rows("2025-03-01", 300), ...rows("2026-02-03", 200, "B"), ...rows("2026-05-05", 700)]);
    assert.equal(v.texts("text.label")[0], "Заповнено 2 землі із 16");
    assert.equal(v.texts("text.note")[0], "Остання: Гамбург, 5 тра 2026");
    assert.ok(v.texts("text.note").some(t => t.replace(/\s/g, " ").startsWith("Разом: 1 200 із 357 684 км², менше ніж 1%")));
    assert.deepEqual(v.texts("text.land-note").slice(0, 3), ["3 лют 2026", "5 тра 2026", "зараз, 2%"]);
    const paths = v.all("path.border"), columns = v.all("rect.column");
    assert.deepEqual([paths.length, columns.length], [16, 16]);
    assert.deepEqual(v.tip(paths[0]).slice(1).map(t => t.replace(/\s/g, " ")), ["Площа: 420 км²", "Заповнено 3 лют 2026"]);
    assert.deepEqual(v.tip(columns[2]).map(t => t.replace(/\s/g, " ")), ["Берлін", "Площа: 891 км²", "Заповнено 2%", "Лишилося: 866 повідомлень"]);
    assert.equal(v.all("clipPath").length, 1);
    v.click("2025");
    assert.equal(v.texts("text.label")[0], "Заповнено 0 земель із 16");
    assert.equal(v.texts("text.note")[0], "Перша буде Бремен: ще 120 повідомлень");
    assert.ok(v.texts("text.note").some(t => t.startsWith("До кінця 2025 року: 300 із")));
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
test("карта: рік на землі й колір року", () => {
    const v = open([...rows("2024-03-01", 5000), ...rows("2026-02-03", 16000)]);
    assert.deepEqual(v.texts("text.land-year"), ["2026", "3%"]);
    const fills = v.all("path.land").slice(0, 6).map(p => p.style.fill);
    assert.ok(fills[0] && fills[0] === fills[3] && fills[4] && fills[4] !== fills[0] && !fills[5]);
});
