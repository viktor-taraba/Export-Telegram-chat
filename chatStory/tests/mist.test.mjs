import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Гори в тумані"); return v; };
const d = iso => Date.parse(iso) / 86400000;
const m = when => { const [day, time] = when.split(" "), [h, min] = time.split(":"); return { id: 1, day: d(day), seconds: h * 3600 + min * 60, author: "A", type: "text", duration: 0, text: "" }; };
const part = list => S.dayPart(m("2026-01-01 " + list).seconds);
/** Гребені згори вниз: точки тонкої білої лінії кожного хребта. */
const crests = v => v.all('path.crest[stroke="#ffffff"]').map(p => p.getAttribute("d").slice(1).split("L").map(q => q.split(" ").map(Number)));
const feet = v => v.all("line.foot").map(l => +l.getAttribute("y1"));
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
/** Повідомлень count о годині hour щодня від from до to. */
const daily = (from, to, hour, count) => {
    const rows = [];
    for (let day = d(from); day <= d(to); day++) for (let k = 0; k < count; k++)
        rows.push(row(`${new Date(day * 864e5).toISOString().slice(0, 10)} ${String(hour).padStart(2, "0")}:${String(k).padStart(2, "0")}`, k % 2 ? "A" : "B"));
    return rows;
};

test("гори: межі частин доби збігаються із «совою» та «першим зранку»", () => {
    assert.deepEqual(["22:00", "23:59", "00:00", "04:59"].map(part), [0, 0, 0, 0]);
    assert.deepEqual(["05:00", "11:59", "12:00", "17:59", "18:00", "21:59"].map(part), [1, 1, 2, 2, 3, 3]);
    S.DAY_PARTS.forEach((p, i) => { assert.equal(part(`${p.from}:00`), i); assert.equal(S.DAY_PARTS[(i + 1) % 4].from, p.to); });
});
test("гори: вікно бере сусідній рік, але не виходить за межі даних", () => {
    const list = [m("2025-12-30 10:00"), m("2025-12-31 23:00"), m("2026-01-01 10:00"), m("2026-01-03 10:00"), m("2026-01-04 19:00")];
    const result = S.around(list, 2026, S.bounds(list), 1, 4, a => S.dayPart(a.seconds)), day = n => d("2026-01-01") + n;
    assert.deepEqual(result.map(a => [a.day, a.from, a.to, a.counts]), [[day(0), day(-1), day(1), [1, 1, 0, 0]], [day(1), day(0), day(2), [0, 2, 0, 0]],
        [day(2), day(1), day(3), [0, 1, 0, 1]], [day(3), day(2), day(3), [0, 1, 0, 1]]]);
    assert.deepEqual(result[0].mean, [1 / 4, 2 / 4, 0, 0]);          // сам день важить 2, сусідні по 1
    assert.deepEqual(result[3].mean, [0, 1 / 3, 0, 2 / 3]);          // останній день даних: сусід лише один
    assert.deepEqual(S.around(list, 2026, S.bounds(list), 1, 1, () => -1).map(a => a.counts[0]), [0, 0, 0, 0]);
});
test("гори: масштаб спільний, стала кількість дає рівний хребет", () => {
    const v = open([...daily("2026-01-01", "2026-12-31", 9, 2), ...daily("2026-01-01", "2026-12-31", 14, 4), ...daily("2026-01-01", "2026-12-31", 19, 6), ...daily("2026-01-01", "2026-12-31", 23, 1)]);
    const lines = crests(v), base = feet(v), tall = lines.map((l, i) => l.map(p => base[i] - p[1]));
    assert.equal(lines.length, 4);
    tall.forEach(own => assert.ok(Math.max(...own) - Math.min(...own) < 0.21));
    [1, 2, 4, 6].forEach((n, i) => assert.ok(Math.abs(tall[i][100] / tall[0][100] - n) < 0.05 * n, `хребет ${i}`));
    assert.ok(v.texts().includes("Ваша пора — вечір: 46% повідомлень"));
    assert.deepEqual(v.tip(v.all("rect.column")[99]), ["10 кві 2026", "Разом за 21 день навколо:", "ніч (22:00–05:00): 21 (8%)", "ранок (05:00–12:00): 42 (15%)",
        "день (12:00–18:00): 84 (31%)", "вечір (18:00–22:00): 126 (46%)"]);
});
test("гори: високий ближчий хребет ніде не ховає гребінь дальшого", () => {
    // увечері різкий сплеск саме тоді, коли вдень тиша, а ніч висока в інший час
    const v = open([...daily("2026-01-01", "2026-12-31", 9, 1), ...daily("2026-06-01", "2026-06-20", 19, 50), ...daily("2026-02-01", "2026-02-10", 23, 40), ...daily("2026-09-01", "2026-09-20", 13, 30)]);
    const lines = crests(v), base = feet(v);
    for (let i = 1; i < 4; i++) lines[i].forEach((p, k) => assert.ok(p[1] - lines[i - 1][k][1] > 19.7, `хребет ${i}, точка ${k}`));
    assert.ok(Math.min(...lines.flat().map(p => p[1])) >= 73.9 && Math.max(...base) <= 398.1);
});
test("гори: один день, порівну, третя людина, частина року, високосний рік", () => {
    const one = open([row("2026-05-05 10:00", "A")]);
    clean(one);
    assert.equal(one.all("rect.column").length, 1);
    assert.ok(one.texts().includes("Ваша пора — ранок: 100% повідомлень") && one.texts().includes("ніч 0%, ранок 100%, день 0%, вечір 0%"));
    const even = open([row("2026-05-05 10:00", "A"), row("2026-05-06 23:00", "B")]);
    clean(even);
    assert.ok(even.texts().includes("Порівну: ніч, ранок") && even.texts().includes("ніч 50%, ранок 50%, день 0%, вечір 0%. Найбільше нічних: травень, 1"));
    const third = open([row("2024-02-28 23:00", "A"), row("2024-02-29 23:00", "B"), row("2024-02-29 23:10", "A"), row("2024-02-29 23:11", "B"), row("2024-03-01 13:00", "C")]);
    clean(third);
    assert.deepEqual(third.all("rect.column").map(c => third.tip(c)[0]), ["28 лют 2024", "29 лют 2024", "1 бер 2024"]);
    assert.ok(third.tip(third.all("rect.column")[2]).includes("день (12:00–18:00): 1 (20%)"));      // рахуються всі, зокрема третя людина
    assert.equal(third.all("rect.outside").length, 2);
});
