import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row } = harness;

// реакції з поля reactions як емодзі й як відповідь
const DAY = Date.UTC(2026, 0, 5) / 864e5;
const at = s => DAY * 86400 + s;
const m = (s, author, type = "text", text = "", reactions = []) => ({ id: s, day: DAY + Math.floor(s / 86400), seconds: s % 86400, author, type, duration: type === "voice_message" ? 60 : 0, text, reactions });
const r = (emoji, author, s) => ({ emoji, author, at: s === null ? NaN : at(s) });

test("відповідь реакцією: лише перша реакція другого, поки повідомлення останнє, у межах паузи", () => {
    const list = [
        m(0, "A", "text", "", [r("👍", "B", 30), r("❤️", "B", 40), r("😂", "A", 35)]),          // перша реакція B — відповідь, друга й своя — ні
        m(100, "B"),                                                                   // після реакції пише B: не друга відповідь
        m(200, "A", "text", "", [r("🔥", "B", 400)]),                                      // B спершу написав (300), реакція пізніше — не відповідь
        m(300, "B", "text", "", [r("👌", "A", 300 + 7 * 3600), r("🙏", "C", 310)]),        // пізніше за паузу й чужий автор — ні
        m(30000, "A", "text", "", [r("👍", "B", null)])                                   // без часу — ні
    ];
    const line = S.withAnswers(list, ["A", "B"], 6);
    const notes = line.filter(x => x.type === "reaction");
    assert.equal(notes.length, 1);
    assert.deepEqual([notes[0].author, notes[0].emoji, notes[0].on, line.indexOf(notes[0])], ["B", "👍", list[0], 1]);
    assert.equal(S.withAnswers(list, ["A", "B"], 6), line);          // той самий список не рахуємо двічі
    assert.equal(S.withAnswers(list.map(x => ({ ...x, reactions: undefined })), ["A", "B"]).length, list.length);
});

test("пінг-понг: реакція — відповідь із часом від повідомлення, повідомлення після неї вже ні", () => {
    const list = [m(0, "A", "text", "", [r("👍", "B", 60)]), m(600, "B"), m(700, "A"), m(800, "B")];
    const p = S.pingPong(list, ["A", "B"], 6);
    assert.deepEqual(p.replies, [[100], [60, 100]]);
    assert.deepEqual(p.reacted, [0, 1]);
    assert.deepEqual(p.starts, [1, 0]);
    // без реакцій — як раніше
    assert.deepEqual(S.pingPong(list.map(x => ({ ...x, reactions: [] })), ["A", "B"], 6).replies, [[100], [600, 100]]);
});

test("LED-матриця: окремий стовпець «реакція», рядка для неї немає", () => {
    const list = [m(0, "A", "voice_message", "", [r("❤️", "B", 90)]), m(500, "B"), m(1000, "A", "photo"), m(1100, "B")];
    const grid = S.answers(list, ["A", "B"], 6)[1].map(l => l.map(a => a.count));
    assert.equal(S.ANSWERS.length, S.PIECES.length + 1);
    assert.equal(grid.length, S.PIECES.length);
    assert.equal(grid[1][S.PIECES.length], 1);          // на голосове — реакцією
    assert.equal(grid[3][0], 1);                          // на фото — текстом
    assert.equal(grid.flat().reduce((a, b) => a + b, 0), 2);
});

test("тригери й недослухані: реакція рахується відповіддю", () => {
    const list = [m(0, "A", "voice_message", "", [r("👍", "B", 20)]), m(3600, "A", "text", "чому?", [r("🤔", "B", 3650)])];
    const h = S.heard(list, ["A", "B"], 6);
    assert.deepEqual(h.map(x => [x.reply.type, x.wait, x.level]), [["reaction", 20, 0]]);
    const all = S.reactions(Array.from({ length: 25 }, (_, k) => m(k * 30000, "A", "text", "чому?", [r("🤔", "B", k * 30000 + 50)])), ["A", "B"], 6);
    assert.equal(all.usual[1], 50);
    assert.equal(all.list.find(x => x.kind === "question").counts[1], 25);
});

test("емодзі: реакції в гірлянді, емодзі дня й JOIN, платні й власні — ні", () => {
    const list = [m(0, "A", "text", "😂", [r("😂", "B", 10), r("paid", "B", 11), r("custom", "A", 12)]), m(86400, "B", "text", "", [r("❤️", "C", 86500)])];
    const { list: top, total } = S.topEmojis(list, ["A", "B"], 10);
    assert.deepEqual(top, [{ emoji: "😂", total: 2, counts: [1, 1, 0], reacted: 1 }, { emoji: "❤️", total: 1, counts: [0, 0, 1], reacted: 1 }]);
    assert.equal(total, 3);
    assert.deepEqual(S.days(list, ["A", "B"]).map(d => d.emojis), [[["😂", 2]], [["❤️", 1]]]);
    assert.deepEqual(S.joined(list, ["A", "B"], 1), [{ emoji: "😂", counts: [1, 1], total: 2 }]);
});

test("екрани з реакціями: LED-матриця має сім стовпців і підказку про реакцію", () => {
    const rows = [];
    for (let k = 0; k < 40; k++) {
        const d = new Date(Date.UTC(2026, 0, 1) + k * 864e5).toISOString().slice(0, 10);
        rows.push(row(`${d} 10:00`, "A", "text", "привіт", null, false, null, JSON.stringify([["👍", "B", d, "10:01:00"]])), row(`${d} 18:00`, "B", "text", "ок", null, false, null, ""));
    }
    const v = create({ roles: [...harness.ROLES, "forwarded", "sticker", "reactions"] });
    v.update(rows);
    v.click("LED-матриця");
    const lamps = v.all("g.lamp");
    assert.equal(lamps.length, 2 * S.PIECES.length * S.ANSWERS.length);
    assert.equal(v.tip(lamps[S.PIECES.length * S.ANSWERS.length + S.ANSWERS.length - 1])[0], "Прийшло: текст, відповідь: реакція");
    assert.ok(v.texts().some(t => /^реакц/.test(t)));
    v.click("Пінг-понг");
    assert.ok(v.texts().some(t => t.includes("з них реакцією: 40")), v.texts().join("|"));
    assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
});
