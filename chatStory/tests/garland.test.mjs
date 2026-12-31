import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";
import harness from "./harness.cjs";
const { create, row, ROLES } = harness;

let minute = 0;
const say = (author, text, forwarded = 0, sticker = "", year = 2026) => {
    minute++;
    return row(`${year}-05-${String(1 + Math.floor(minute / 1440) % 28).padStart(2, "0")} ${String(Math.floor(minute / 60) % 24).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`,
        author, sticker ? "sticker" : "text", text, null, forwarded, sticker);
};
const open = (rows, year) => {
    const v = create({ roles: [...ROLES, "forwarded", "sticker"] });
    v.update(rows); if (year) v.click(year); v.click("Гірлянда емодзі");
    return v;
};
const TEN = ["😂", "❤️", "🥰", "😘", "🎄", "🤔", "🎉", "☕", "🙈", "✨"].map(S.sameEmoji);
/** Радіуси самих кульок, без вікна й зони підказки. */
const baubles = v => v.all("svg circle").filter(c => !c.getAttribute("class"));
const tips = v => v.all("circle.column").map(c => v.tip(c));

test("гірлянда: текст і стікери рахуються, переслане ні, різні записи серця одне й те саме", () => {
    const m = (author, text, extra = {}) => ({ id: 1, day: 1, seconds: 0, author, type: "text", duration: 0, text, ...extra });
    const { list, total, kinds } = S.topEmojis([m("A", "❤ і ❤️"), m("B", "", { sticker: "❤" }), m("A", "😂😂😂😂", { forwarded: true }), m("C", "😂"), m("B", "без емодзі")], ["A", "B"], 10);
    assert.deepEqual(list, [{ emoji: "❤️", total: 3, counts: [2, 1, 0], reacted: 0 }, { emoji: "😂", total: 1, counts: [0, 0, 1], reacted: 0 }]);
    assert.deepEqual([total, kinds], [4, 2]);
});
test("гірлянда: сума збігається з емодзі дня", () => {
    const rows = [["A", "😂😂 так"], ["B", "🎄"], ["A", "😂🎄✨"]].map(([author, text], i) => ({ id: i, day: 5, seconds: i, author, type: "text", duration: 0, text }));
    assert.deepEqual(S.topEmojis(rows, ["A", "B"], 5).list.map(e => [e.emoji, e.total]), S.days(rows, ["A", "B"])[0].emojis);
});
test("гірлянда: десять найчастіших на двох дротах, одинадцяте не входить", () => {
    const rows = [...TEN, "🐸"].flatMap((e, i) => Array.from({ length: 20 - i }, () => say(i % 2 ? "A" : "B", e)));
    const v = open(rows);
    assert.deepEqual(v.texts("text.emoji"), TEN);
    assert.equal(v.all("path.wire").length, 2);
    assert.ok(v.texts().includes("Емодзі за рік: 165, різних: 11"));
});
test("гірлянда: за одного лідера решту добре видно, а порядок розмірів справжній", () => {
    const rows = [["😂", 3000], ["🎄", 40], ["☕", 9], ["🐸", 1]].flatMap(([e, n]) => Array.from({ length: n }, () => say("A", e)));
    const v = open([...rows, say("B", "так")]), r = baubles(v).map(c => +c.getAttribute("r"));
    assert.equal(r[0], 50);
    assert.ok(r.every((x, i) => x >= 30 && (!i || x < r[i - 1])), r.join());
    assert.deepEqual(v.all("text.note").slice(0, 4).map(n => n.textContent.replace(/\s/g, " ")), ["3 000", "40", "9", "1"]);
});
test("гірлянда: колір за тим, хто вживав частіше, порівну золота, лише інші сіра", () => {
    const base = [say("A", "а"), say("A", "а"), say("A", "а"), say("B", "б"), say("B", "б"), say("B", "б")];
    const v = open([...base, say("A", "😂😂😂"), say("B", "😂"), say("B", "🎄🎄🎄"), say("A", "✨"), say("B", "✨"), say("C", "🐸")]);
    assert.deepEqual(v.texts("text.emoji"), ["😂", "🎄", TEN[9], "🐸"]);
    assert.deepEqual(baubles(v).map(c => c.getAttribute("fill")), ["#d9605a", "#3f8fe0", "#c9a24a", "#aab8cc"]);
    assert.deepEqual(tips(v)[0], ["😂 разів за рік: 4", "A: 3", "B: 1"]);
    assert.deepEqual(tips(v)[3], ["🐸 разів за рік: 1", "A: 0", "B: 0", "Інші: 1"]);
    assert.ok(["порівну", "інші"].every(name => v.texts(".legend b").includes(name)));
});
test("гірлянда: менше ніж десять, жодного, один автор, інший рік", () => {
    const few = open([say("A", "😂😂"), say("B", "🎄")]);
    assert.equal(few.all("path.wire").length, 1);
    assert.equal(few.all("text.emoji").length, 2);
    const six = open([say("A", TEN.slice(0, 6).join(""))]);
    assert.equal(six.all("path.wire").length, 2);
    assert.ok(!six.texts().some(t => /хто з двох/.test(t)));
    assert.deepEqual(tips(six)[0], ["😂 разів за рік: 1", "A: 1"]);
    const none = open([say("A", "привіт"), say("B", "😂", 1)]);
    assert.equal(none.texts(".empty")[0], "За цей рік емодзі немає.");
    const past = open([say("A", "😂", 0, "", 2025), say("B", "🎄")], "2025");
    assert.deepEqual(past.texts("text.emoji"), ["😂"]);
});
test("гірлянда: десять однаково частих не накладаються на підписи, дріт і одна на одну", () => {
    const v = open(TEN.map(e => say("A", e))), list = baubles(v).map(c => ["cx", "cy", "r"].map(k => +c.getAttribute(k)));
    const labels = v.all("text.note").slice(0, 10).map(t => +t.getAttribute("y"));
    list.forEach(([x, y, r], i) => {
        assert.equal(r, 50);
        assert.ok(x - r > 0 && x + r < 800 && labels[i] > y + r + 12);
        if (i < 5) assert.ok(labels[i] < list[i + 5][1] - 50 - 12 - 8);        // другий дріт нижче за підпис
        list.slice(i + 1).forEach(([ox, oy]) => assert.ok(Math.hypot(x - ox, y - oy) > 100));
    });
    assert.ok(Math.max(...labels) < 430);
});
