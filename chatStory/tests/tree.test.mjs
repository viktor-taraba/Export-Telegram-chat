import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "../src/tree.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const SIZES = [1, 2, 3, 7, 30, 98, 200, 342, 365, 366];
test("ялинка: кожному дню одне місце, і всі місця на гілках", () => {
    assert.deepEqual(T.places(0), []);
    for (const count of SIZES) {
        const list = T.places(count);
        assert.equal(list.length, count);
        for (const { x, y } of list) {
            assert.ok(y > T.TREE.starY + 10 && y < 345, `${count}: y = ${y}`);
            assert.ok(Math.abs(x - T.TREE.mid) <= T.halfWidth(T.tier(T.TREE.tiers - 1).bottom - 4), `${count}: x = ${x}`);
        }
    }
});
test("ялинка: дні йдуть згори вниз, а в ряду зліва направо", () => {
    for (const count of SIZES) {
        const list = T.places(count);
        for (let i = 1; i < count; i++)
            assert.ok(list[i].x > list[i - 1].x || list[i].y > list[i - 1].y, `${count}: ${i}`);
    }
});
test("ялинка: іграшки не лежать одна на одній", () => {
    for (const count of SIZES) {
        const list = T.places(count), radius = 5 * T.baubleScale(count);
        for (let i = 1; i < count; i++) for (let j = 0; j < i; j++)
            assert.ok(Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y) > radius, `${count}: ${j} і ${i}`);
    }
});
test("ялинка: у контурах немає NaN", () => {
    for (let t = 0; t < T.TREE.tiers; t++) for (const path of Object.values(T.branch(t))) assert.match(path, /^M[-MQZ\d. ]+$/);
    assert.match(T.star(0, 0, 10), /^M[-LZ\d.e ]+$/);
});

const open = rows => { const v = create(); v.update(rows); v.click("Ялинка"); return v; };
test("ялинка: колір того, хто написав більше, золота порівну, тихий день видно", () => {
    const v = open([row("2026-03-01 10:00", "A"), row("2026-03-01 10:01", "A"), row("2026-03-01 10:02", "B"),
        row("2026-03-02 10:00", "B"), row("2026-03-04 10:00", "A"), row("2026-03-04 10:01", "B")]);
    const baubles = v.all("circle.bauble"), of = name => baubles.map(b => b.getAttribute(name));
    assert.deepEqual(of("fill"), ["#d9605a", "#3f8fe0", "#9db8ad", "#c9a24a"]);
    const [first, second, quiet] = of("r").map(Number);
    assert.ok(first > second && second > quiet && quiet > 0);
    assert.deepEqual(v.tip(baubles[0]), ["1 бер 2026", "Повідомлень: 3", "A: 2", "B: 1", "Без емодзі"]);
    assert.deepEqual(v.tip(baubles[2]).slice(0, 2), ["3 бер 2026", "Повідомлень: 0"]);
});
test("ялинка: у високосному році 366 іграшок", () => {
    assert.equal(open([row("2024-01-01 10:00", "A"), row("2024-12-31 10:00", "B")]).all("circle.bauble").length, 366);
});
