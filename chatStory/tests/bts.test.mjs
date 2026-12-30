import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row, dom, load } = harness, B = load("./bts");

const at = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5, NAMES = B.MEMBERS.map(m => m.name);
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.className === "body" ? place[i] : 0; } }));
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
/** Чат двох людей: щодня по 8 повідомлень, у кожної своя звичка. plain — звичайна репліка, habit — особлива, кожна четверта. */
const talk = (habits, months = 12, year = 2026) => {
    const list = [];
    for (let m = 1; m <= months; m++) for (let d = 1; d <= 28; d++) for (let k = 0; k < 8; k++) {
        const who = k % 2, own = habits[who], special = own && (k + d) % 4 === who;
        const [type, text] = special ? own(d, k) : ["text", ["Їдемо сьогодні до бабусі", "Едем сегодня к бабушке"][who]];
        list.push({ id: list.length, day: at(year, m, d), seconds: 36000 + 60 * k, author: "AB"[who], type, duration: 0, text });
    }
    return list;
};
const HABITS = [
    () => ["text", "думаю, лучше поехать утром, потому что вечером будет много машин"], null,
    () => ["text", "ну да"], () => ["text", "ура, едем к бабушке!"], () => ["text", "ахахах ну ты даёшь конечно"], null,
    (d, k) => [["photo", "sticker", "voice_message", "video_message", "file"][(d + k) % 5], ""]
];

test("bts: українською й російською те саме речення дає той самий висновок", () => {
    [["думаю, краще вийти раніше, бо потім будуть затори на дорозі", "думаю, лучше выйти пораньше, потому что потом будут пробки на дороге"],
        ["якщо чесно, книга сильніша за фільм, хоча кінець у ній дивний", "если честно, книга сильнее фильма, хотя конец в ней странный"],
        ["мабуть, ми просто втомились за цей тиждень, тому все й дратує", "наверное, мы просто устали за эту неделю, поэтому всё и раздражает"],
        ["насправді мені сподобалося, просто я не вмію гарно хвалити людей", "на самом деле мне понравилось, просто я не умею красиво хвалить людей"]
    ].flat().forEach(text => assert.ok(B.reasoning(text), text));
    ["ми бачилися два роки тому на морі, і було дуже весело", "мы виделись два года тому назад на море, и было очень весело", "бо так", "потому что",
        "я сьогодні пішла в магазин і купила там хліб, молоко та сир", "я сегодня пошла в магазин и купила там хлеб, молоко и сыр"].forEach(text => assert.ok(!B.reasoning(text), text));
});
test("bts: сміх і гучність обома мовами, без випадкових збігів", () => {
    ["ахах", "АХАХАХ", "ахаха не можу", "хпхпхп", "хехе", "хихи", "хіхі", "ха-ха", "хах", "привет)))", "лол", "ору", "ну ти даєш 😂"].forEach(t => assert.ok(B.laughing(t) && !B.shouting(t), t));
    ["хахаль", "в страхах", "ах так", "привіт)", "орудие", "їх", "пахать", "вхід"].forEach(t => assert.ok(!B.laughing(t), t));
    ["УРА!", "урааа", "ПРИВЕТ", "ПРИВІТ", "так!!"].forEach(t => assert.ok(B.shouting(t), t));
    ["ммм", "эээ", "США", "ок", "привіт"].forEach(t => assert.ok(!B.shouting(t), t));
});
test("bts: одне слово в обох написаннях, різні слова різні", () => {
    [["кринжовий", "кринжовый"], ["мемолог", "мемологом"], ["котик", "котики"], ["проєкт", "проект"], ["кавозавра", "кавозавры"]].forEach(([a, b]) => assert.equal(B.shared(a), B.shared(b)));
    assert.notEqual(B.shared("понеділок"), B.shared("понедельник"));
});
test("bts: підхоплене слово належить тому, хто сказав перший, навіть іншою мовою", () => {
    const say = (y, m, d, author, text) => ({ id: 0, day: at(y, m, d), seconds: 0, author, type: "text", duration: 0, text });
    const rows = [say(2026, 1, 1, "A", "початок"), say(2026, 1, 1, "B", "начало"), say(2026, 4, 1, "A", "кавозавр"), say(2026, 4, 1, "A", "кавозавр"), say(2026, 4, 1, "A", "кавозавр"), say(2026, 4, 1, "B", "кавозавр"), say(2026, 4, 3, "B", "кавозавры"), say(2026, 4, 4, "B", "мемологи"), say(2026, 5, 9, "A", "мемолог"), say(2026, 5, 9, "B", "мемолога")];
    const found = B.catching(rows, ["A", "B"], rows.map(m => [m.text]));
    assert.deepEqual(found.map(c => [c.who, c.word, c.caught]), [[0, "кавозавр", at(2026, 4, 3)], [1, "мемологи", at(2026, 5, 9)]]);
});
test("bts: кожну звичку впізнано, хоч би хто її мав", () => {
    HABITS.forEach((habit, i) => {
        if (!habit) return;
        for (const who of [0, 1]) {
            const cast = B.casting(talk(who ? [null, habit] : [habit, null]), ["A", "B"]);
            assert.equal(NAMES[cast.years[who].get(2026).member], NAMES[i]);
            assert.notEqual(cast.years[1 - who].get(2026).member, i);
        }
    });
    const jokes = talk([null, null]); jokes.forEach((m, k) => { if (k % 8 === 3) m.text = "ахахах"; });          // B сміється з реплік A
    const cast = B.casting(jokes, ["A", "B"]);
    assert.equal(NAMES[cast.years[0].get(2026).member], "Jin"); assert.equal(NAMES[cast.years[1].get(2026).member], "Jimin");
    assert.equal(cast.years[0].get(2026).values[1], 25);
});
test("bts: SUGA рахує і короткі тексти, і короткі голосові, а довгі голосові — ні", () => {
    const said = (seconds, forwarded = false) => { const list = talk([() => ["voice_message", ""], null]); list.forEach(m => { if (m.type === "voice_message") { m.duration = seconds; m.forwarded = forwarded; } }); return list; };
    for (const seconds of [1, B.SHORT_VOICE]) {
        const cast = B.casting(said(seconds), ["A", "B"]), part = cast.years[0].get(2026);
        assert.equal(NAMES[part.member], "SUGA"); assert.equal(part.values[B.TERSE], 25);          // кожне четверте — коротке голосове
        assert.equal(cast.brief[0].get(2026), 336); assert.equal(cast.brief[1].get(2026), undefined);
    }
    const long = B.casting(said(B.SHORT_VOICE + 1), ["A", "B"]).years[0].get(2026);
    assert.notEqual(NAMES[long.member], "SUGA"); assert.equal(long.values[B.TERSE], 0);           // довгі голосові йдуть у знаменник
    assert.equal(B.casting(said(2, true), ["A", "B"]).years[0].get(2026).values[B.TERSE], 0);   // переслане голосове не своє
    const mixed = talk([HABITS[2], null]); mixed.forEach((m, k) => { if (m.author === "A" && k % 16 === 0) Object.assign(m, { type: "voice_message", text: "", duration: 2 }); });
    const both = B.casting(mixed, ["A", "B"]).years[0].get(2026);
    assert.equal(NAMES[both.member], "SUGA"); assert.ok(both.values[B.TERSE] > 25, String(both.values[B.TERSE]));
});
test("bts: переслане не робить людину іншою, а малий чат не вгадуємо", () => {
    const loud = talk([null, null]); loud.forEach(m => { if (m.author === "A") { m.text = "УРА! УРА!"; m.forwarded = true; } });
    assert.ok(isNaN(B.casting(loud, ["A", "B"]).years[0].get(2026).values[3]));
    assert.equal(B.casting(talk([HABITS[3], null]).slice(0, 30), ["A", "B"]).years[0].get(2026).member, -1);
});
const rowsOf = list => list.map(m => { const d = new Date(m.day * 864e5); return row(`${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()} 10:${String(m.seconds / 60 % 60).padStart(2, 0)}`, m.author === "A" ? "Оля" : "Тарас", m.type, m.text); });
test("bts: екран, підказка, друга людина й заміна кольорів", () => {
    const rows = rowsOf(talk([HABITS[3], HABITS[2]])), v = create(); v.update(rows); v.click("BTS");
    const idol = () => v.texts("svg text.idol")[0], asks = () => v.texts("svg text.asks")[0];
    assert.equal(asks(), "Ким з BTS ти була в цьому році?"); assert.equal(idol(), "j-hope");
    assert.equal(v.texts("svg text.name")[3], "j-hope"); assert.deepEqual([...v.texts("svg text.name")].sort(), [...NAMES].sort());
    assert.equal(v.texts("svg text.monthly:not(.note)").length, 12); assert.equal(v.all("circle.fan").length, 365);
    const tip = v.tip(v.all("rect.column")[3]);
    assert.equal(tip[0], "Чому j-hope"); assert.ok(tip.includes("Оля: 25") && tip.includes("Тарас: 0") && tip.at(-1).startsWith("Найгучніше: «ура, едем к бабушке!»"));
    clean(v);
    v.all("text.turn")[0].dispatchEvent(new dom.window.MouseEvent("click"));
    assert.equal(asks(), "Ким з BTS ти був в цьому році?"); assert.equal(idol(), "SUGA");
    assert.ok(v.tip(v.all("rect.column")[3]).some(line => line.startsWith("Найчастіше: «ну да», ")));
    assert.ok(v.tip(v.all("rect.column")[3]).includes("Коротких голосових (до 15 с): Оля 0, Тарас 0"));
    clean(v);
    const other = create(); other.update(rows, { settings: { swap: true } }); other.click("BTS");
    assert.equal(other.texts("svg text.idol")[0], "SUGA");          // після заміни кольорів «вона» — друга людина
    assert.ok(v.all(".story")[0].classList.contains("violet")); v.click("Озеро"); assert.ok(!v.all(".story")[0].classList.contains("violet"));
});
test("bts: різна ширина, мало даних, одна людина, порожній рік", () => {
    const some = rowsOf(talk([HABITS[4], null], 2));
    for (place of [[1380, 520], [2400, 500], [740, 560], [0, 0]]) for (const [rows, year] of [[some], [[row("2026-12-31 23:59", "Оля")]], [[row("2026-01-01 00:00", "Оля"), row("2026-01-01 00:01", "Тарас")]], [[row("2024-02-29 04:00", "Оля"), row("2026-01-01 00:00", "Тарас")], "2024"]]) {
        const v = create(); v.update(rows); if (year) v.click(year); v.click("BTS"); clean(v);
        const chart = v.all(".body > svg")[0]; if (!chart) continue;
        const w = +chart.getAttribute("viewBox").split(" ")[2];
        v.all(".body svg text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        v.all("rect.column").forEach(node => assert.doesNotMatch(v.tip(node).join(), /NaN|undefined/));
    }
    place = [0, 0];
});
