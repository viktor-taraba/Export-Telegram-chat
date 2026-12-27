import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Озеро"); return v; };
const many = (day, author, count, type) => Array.from({ length: count }, (_, k) => row(`${day} 12:${String(k).padStart(2, "0")}`, author, type));
const WATER = 236;
/** Берег і відображення: відстань від води для кожної точки тонкої білої лінії. */
const shores = v => v.all('path.crest[stroke="#ffffff"]').map(p => p.getAttribute("d").slice(1).split("L").map(q => +(q.split(" ")[1] - WATER).toFixed(1)));
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const say = (day, author) => ({ day, author });

test("озеро: схожість — сума меншого на суму більшого, день за днем", () => {
    const like = list => S.likeness(list, ["A", "B"]);
    assert.equal(like([say(1, "A"), say(1, "B"), say(2, "B"), say(2, "A")]), 100);
    assert.equal(like([say(1, "A"), say(2, "B")]), 0);                                     // порівну за рік, але в різні дні
    assert.equal(like([say(1, "A"), say(1, "A"), say(1, "B"), say(2, "B"), say(2, "B"), say(2, "C")]), 25);      // (1 + 0) / (2 + 2)
    assert.ok(Number.isNaN(like([say(1, "C")])));
});
test("озеро: перший автор над водою, другий під нею, масштаб спільний", () => {
    const v = open([...many("2026-03-10", "A", 6), ...many("2026-03-10", "B", 12), row("2026-03-20 10:00", "A"), row("2026-03-20 11:00", "B")]);
    const [up, down] = shores(v);
    assert.equal(up.length, 13);                                                            // 11 днів і два краї
    assert.ok(up.every(y => y <= 0) && down.every(y => y >= 0));
    assert.equal(Math.max(...down), 162);                                                   // найвище місце торкається краю поля
    up.forEach((y, k) => { if (k < 6) assert.ok(Math.abs(down[k] + 2 * y) < 0.2); });       // удвічі більше повідомлень — удвічі далі від води
    assert.equal(up[7], 0);                                                                 // далі ніж два дні від обох дат
    assert.deepEqual(v.tip(v.all("rect.column")[0]), ["10 бер 2026", "A: 6", "B: 12", "У середньому з сусідніми днями: 3 і 6"]);
    assert.ok(v.texts().includes("Відображення схоже на 53%") && v.texts().includes("A 7, B 13"));      // (6 + 1) / (12 + 1)
    clean(v);
});
test("озеро: поділки однаково далеко від води по обидва боки", () => {
    const v = open([...many("2026-03-10", "A", 40), ...many("2026-03-11", "B", 20), ...many("2026-03-12", "A", 30)]);
    const lines = v.all("line.foot").map(l => +(l.getAttribute("y1") - WATER).toFixed(1));
    assert.ok(lines.length >= 2 && lines.length % 2 === 0);
    for (let k = 0; k < lines.length; k += 2) assert.equal(lines[k], -lines[k + 1]);
});
test("озеро: один автор бачить власне відображення", () => {
    const v = open([...many("2026-05-05", "A", 3), row("2026-05-07 10:00", "A")]);
    const [up, down] = shores(v);
    assert.deepEqual(down, up.map(y => Math.abs(y)));
    assert.ok(v.texts().includes("У чаті один автор, тож у воді його власне відображення") && v.texts().includes("A: 4 повідомлення"));
    assert.deepEqual(v.tip(v.all("rect.column")[0]).slice(0, 2), ["5 тра 2026", "A: 3"]);
    assert.equal(v.texts().filter(t => /схож/.test(t)).length, 0);
    clean(v);
});
test("озеро: третя людина лише в підказці, рік без двох головних, високосний рік", () => {
    const rows = [...many("2024-02-29", "A", 5), ...many("2024-02-29", "B", 5), row("2024-02-29 18:00", "C"), row("2024-12-31 10:00", "A"), row("2025-03-01 10:00", "C")];
    const v = open(rows, "2024");
    assert.deepEqual(v.tip(v.all("rect.column")[0]).slice(0, 4), ["29 лют 2024", "A: 5", "B: 5", "Інші: 1"]);
    assert.equal(v.all("rect.column").length, 307);
    assert.ok(v.texts().includes("A 6, B 5, інші 1 (на озері їх немає)") && v.texts().includes("Відображення схоже на 83%"));
    clean(v);
    v.click("2025");
    assert.ok(v.texts().includes("Цього року писали лише інші люди"));
    assert.ok(shores(v).flat().every(y => y === 0 || Math.abs(y) < 200));
    clean(v);
});
