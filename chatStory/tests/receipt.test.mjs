import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row } = harness;

const open = (rows, year) => { const v = create(); v.update(rows); if (year) v.click(year); v.click("Чек року"); return v; };
const plain = v => v.texts("text.receipt").map(t => t.replace(/\s/g, " "));
const number = text => +text.replace(/\s/g, "");
const TYPES = ["text", "text", "text", "photo", "video_file", "sticker", "voice_message", "video_message", "animation", "file", "poll", "audio_file", "location", "unknown"];

test("чек: кожне повідомлення рівно в одному рядку, порожніх рядків немає, «Інше» останнє", () => {
    const m = (type, author) => ({ id: 1, day: 5, seconds: 0, author, type, duration: 0, text: "" });
    const items = S.receipt([...TYPES.map(t => m(t, "A")), m("sticker", "B"), m("sticker", "C")], ["A", "B"]);
    assert.deepEqual(items.map(i => [i.name, i.total]), [["Тексти", 3], ["Стікери", 3], ["Фото й відео", 2], ["Голосові", 1], ["Кружечки", 1], ["GIF", 1], ["Інше", 5]]);
    assert.deepEqual(items[1].counts, [1, 1, 1]);
    assert.deepEqual(S.receipt([m("photo", "A")], ["A"]).map(i => i.name), ["Фото й відео"]);
});
test("чек: рядки за типами й за людьми дають «РАЗОМ», дзвінки не рахуються", () => {
    const rows = TYPES.flatMap((t, i) => ["A", "A", "B", "B"].map((a, k) => row(`2026-02-${10 + i} 10:0${k}`, a, t)));
    const v = open([...rows, row("2026-02-25 10:00", "C"), row("2026-02-26 10:00", "A", "phone_call", "", 60)]), all = plain(v), at = all.indexOf("РАЗОМ");
    const total = number(all[at + 1]), pairs = list => list.filter((_, i) => i % 2).reduce((s, t) => s + number(t), 0);
    assert.equal(total, TYPES.length * 4 + 1);
    assert.equal(pairs(all.slice(2, at)), total);
    assert.deepEqual(all.slice(at + 2, at + 8), ["A", "28", "B", "28", "Інші", "1"]);
    assert.deepEqual(all.slice(0, 2), ["НАШ ЧАТ", "10.02 – 26.02.2026"]);
});
test("чек: штрихкод з тижнів року, тиждень тиші — пропуск, товщина пропорційна", () => {
    const talk = (day, n) => Array.from({ length: n }, (_, i) => row(`2026-${day} 10:0${i}`, "A"));
    const v = open([...talk("01-01", 8), ...talk("01-14", 4), row("2026-12-26 10:00", "B")]);
    const bars = [...v.all("path.barcode")[0].getAttribute("d").matchAll(/M([\d.]+) [\d.]+h([\d.]+)v/g)].map(b => [+b[1], +b[2]]), step = 272 / 52;
    assert.equal(bars.length, 3);
    assert.deepEqual(bars.map(([x]) => Math.round((x - 24) / step)), [0, 2, 51]);
    assert.ok(Math.abs(bars[0][1] - 2 * bars[1][1]) < 0.02);
    assert.ok(plain(v).includes("52 тижні, дякуємо!"));
    const weeks = v.all("rect.pick").slice(-52);
    assert.deepEqual(v.tip(weeks[0]), ["1 січ 2026 – 4 січ 2026", "A: 8 (100%)", "B: 0 (0%)", "Неповний тиждень, днів: 4"]);
    assert.deepEqual(v.tip(weeks[1]), ["5 січ 2026 – 11 січ 2026", "A: 0 (0%)", "B: 0 (0%)"]);
});
test("чек: один день, одна людина, інший рік, папір вміщує всі рядки", () => {
    const v = open([row("2025-05-05 10:00", "A", "photo"), row("2026-05-05 10:00", "A")], "2025");
    assert.deepEqual(plain(v), ["НАШ ЧАТ", "05.05 – 31.12.2025", "Фото й відео", "1", "РАЗОМ", "1", "A", "1", "Знижка за безсонні ночі: 0%", "35 тижнів, дякуємо!"]);
    const day = open([row("2026-05-05 10:00", "A")]);
    assert.ok(plain(day).includes("05.05.2026") && plain(day).includes("1 тиждень, дякуємо!"));
    for (const view of [v, day, open(TYPES.map((t, i) => row(`2026-01-0${1 + i % 9} 1${i % 9}:00`, "ABC"[i % 3], t)))]) {
        const tall = +view.all(".body > svg")[0].getAttribute("viewBox").split(" ")[3], low = Math.max(...view.all("text.receipt").map(t => +t.getAttribute("y")));
        assert.equal(tall - 16 - low, 28);
    }
});
test("чек: підказки з частками й безсонними ночами", () => {
    const v = open([row("2026-03-03 00:10", "A"), row("2026-03-03 00:12", "B"), row("2026-03-03 00:14", "A"), row("2026-03-04 12:00", "B", "sticker")]), rows = v.all("rect.pick");
    assert.deepEqual(v.tip(rows[0]), ["Тексти: 3 (75%)", "A: 2", "B: 1"]);
    assert.deepEqual(v.tip(rows[3]), ["A: 2 (50%)"]);
    assert.deepEqual(v.tip(rows[5]), ["Безсонних ночей за рік: 1", "Але знижок не буває"]);
});
