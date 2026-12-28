// Запуск: npm test (Node 22.18 або новіший, без додаткових пакетів)
import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/stats.ts";

const DAY = 86400;
let id = 0;
const at = when => { const [d, t] = when.split(" "); return S.toDay(d) * DAY + S.toSeconds(t); };
const message = (time, author, type = "text", text = "x") =>
    ({ id: ++id, day: Math.floor(time / DAY), seconds: time % DAY, author, type, duration: 0, text });
/** Повідомлення від from до to кожні step хвилин, автори A і B чергуються. */
const talk = (from, to, step) => {
    const result = [];
    for (let t = at(from), i = 0; t <= at(to); t += step * 60) result.push(message(t, "AB"[i++ % 2]));
    return result;
};
const AB = ["A", "B"];
const iso = day => new Date(day * 86400000).toISOString().slice(0, 10);

// ---------- те, що вже працювало і не має зламатися ----------
test("дати з Power BI (UTC-рядок або Date) дають місцевий день", () => {
    for (let d = new Date(2018, 0, 1); d < new Date(2027, 0, 1); d.setDate(d.getDate() + 1)) {
        const expected = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
        assert.equal(S.toDay(d.toISOString()), expected);
        assert.equal(S.toDay(new Date(d)), expected);
    }
});
test("час 1899 року з Power BI читається до секунди", () => {
    for (let s = 0; s < DAY; s += 61) assert.equal(S.toSeconds(new Date(1899, 11, 30, 0, 0, s).toISOString()), s);
});
test("дати текстом", () => {
    for (const text of ["2026-12-08", "08.12.2026", "12/8/2026"]) assert.equal(iso(S.toDay(text)), "2026-12-08");
    assert.ok(isNaN(S.toDay("без дати")));
});
test("складені емодзі не розриваються й не склеюються", () => {
    assert.equal("😂😂😂".match(S.EMOJI).length, 3);
    assert.equal("👨‍👩‍👧".match(S.EMOJI).length, 1);
    assert.equal("👍🏻🇺🇦".match(S.EMOJI).length, 2);
});
test("двоє авторів за абеткою, службові події відкинуто", () => {
    const rows = [message(1, "B"), message(2, "A"), message(3, "B"), message(4, "A"), message(5, "C"), message(6, "C", "phone_call")];
    assert.deepEqual(S.mainAuthors(S.clean(rows)), AB);
});
test("порядок авторів за українською абеткою, хоч би якою мовою був браузер", () => {
    const names = ["Zoe", "Їжак"], rows = names.map((author, id) => ({ id, day: 1, seconds: id, author, type: "text", duration: 0, text: "", forwarded: false, sticker: "" }));
    assert.deepEqual(S.mainAuthors(rows), ["Їжак", "Zoe"]);
    assert.deepEqual(S.mainAuthors([...rows].reverse()), ["Їжак", "Zoe"]);
});

// ---------- 1. рік ----------
test("1: рік обирається заново, доки його не вибрали", () => {
    assert.equal(S.pickYear([2018, 2022], null), 2022);
    assert.equal(S.pickYear([2018, 2022, 2026], null), 2026);
    assert.equal(S.pickYear([2018, 2024], null), 2024);
    assert.equal(S.pickYear([2018, 2020, 2026, 2027], null), 2026);
    assert.equal(S.pickYear([2018, 2020, 2026], 2020), 2020);
    assert.equal(S.pickYear([2018], 2020), 2018);      // вибраного ще немає в завантаженій порції
});

// ---------- 2. безсонні ночі ----------
const nights = messages => S.nights(messages).map(n => [iso(n.day), n.seconds / 3600, n.count]);
test("2: розмова з 19:50 до 03:00 — одна ніч, 3 год", () =>
    assert.deepEqual(nights(talk("2026-03-01 19:50:00", "2026-03-02 03:00:00", 10)), [["2026-03-02", 3, 19]]));
test("2: ранкова розмова з 04:55 — не ніч", () =>
    assert.deepEqual(nights(talk("2026-03-02 04:55:00", "2026-03-02 09:00:00", 10)), []));
test("2: дві розмови однієї ночі складаються", () => {
    const list = S.nights([...talk("2026-03-02 00:10:00", "2026-03-02 00:30:00", 5), ...talk("2026-03-02 02:00:00", "2026-03-02 02:20:00", 5)]);
    assert.equal(list.length, 1);
    assert.equal(list[0].seconds, 40 * 60);
    assert.deepEqual(list[0].parts, [{ from: 600, to: 1800 }, { from: 7200, to: 8400 }]);
});
test("2: розмова з 23:00 до 11:00 дає 5 год", () =>
    assert.deepEqual(nights(talk("2026-03-01 23:00:00", "2026-03-02 11:00:00", 20)), [["2026-03-02", 5, 15]]));
test("2: монолог і вечір без півночі — не ніч", () => {
    assert.deepEqual(nights(talk("2026-03-02 01:00:00", "2026-03-02 02:00:00", 5).map(m => ({ ...m, author: "A" }))), []);
    assert.deepEqual(nights(talk("2026-03-01 21:00:00", "2026-03-01 23:55:00", 5)), []);
});

// ---------- 3. межі даних ----------
test("3: дні поза даними", () => {
    const limits = S.bounds([message(at("2026-01-05 10:00:00"), "A"), message(at("2026-12-08 10:00:00"), "B")]);
    for (const [day, expected] of [["2026-01-04", false], ["2026-01-05", true], ["2026-12-08", true], ["2026-12-09", false]])
        assert.equal(S.covered(S.toDay(day), limits), expected, day);
    assert.equal(S.covered(0, S.bounds([])), false);
});

// ---------- 4. новорічна ніч ----------
const party = talk("2025-12-31 23:00:00", "2026-01-01 02:00:00", 5);
test("4: діалог через північ не рветься", () => {
    const old = S.liveDialogs(party, 300, 2025), fresh = S.liveDialogs(party, 300, 2026);
    assert.deepEqual([old.dialogs.length, old.dialogs[0].seconds, old.seconds], [1, 3 * 3600, 3600]);
    assert.deepEqual([fresh.dialogs.length, fresh.seconds], [0, 2 * 3600]);
});
test("4: початок розмови рахується один раз", () => {
    assert.deepEqual(S.pingPong(party, AB, 6, 2025).starts, [1, 0]);
    assert.deepEqual(S.pingPong(party, AB, 6, 2026).starts, [0, 0]);
    const both = [2025, 2026].map(y => S.pingPong(party, AB, 6, y).replies.flat().length);
    assert.equal(both[0] + both[1], S.pingPong(party, AB).replies.flat().length);
});
test("4: вечір 31 грудня належить старому року", () => {
    const old = S.dayEnds(party, AB, 2025).last, fresh = S.dayEnds(party, AB, 2026).last;
    assert.deepEqual([...old].map(([d, v]) => [iso(d), v[1]]), [["2025-12-31", 2 * 3600]]);
    assert.equal(fresh.size, 0);
});
test("4: новорічна ніч належить 1 січня", () => {
    assert.equal(S.nights(party, undefined, 2025).length, 0);
    assert.deepEqual(S.nights(party, undefined, 2026).map(n => n.seconds), [2 * 3600]);
});
test("4: час по днях у сумі дорівнює тривалості діалогів", () => {
    const all = S.liveDialogs([...talk("2026-05-01 22:00:00", "2026-05-02 01:00:00", 4), ...talk("2026-05-03 10:00:00", "2026-05-03 11:00:00", 3)]);
    assert.equal(all.seconds, all.dialogs.reduce((s, d) => s + d.seconds, 0));
});

// ---------- 6. пауза з налаштувань ----------
test("6: Роза вітрів і Пінг-понг рахують ту саму паузу", () => {
    const month = [];
    for (let d = 1; d <= 30; d++) for (const [t, a] of [["09:00", "A"], ["13:00", "B"], ["13:01", "A"]])
        month.push(message(at(`2026-03-${String(d).padStart(2, "0")} ${t}:00`), a));
    const lead = pause => S.traits(month, AB, pause, 2026).find(t => t.key === "lead").raw;
    assert.deepEqual(lead(3), [30, 30]);
    assert.deepEqual(lead(3), S.pingPong(month, AB, 3, 2026).starts);
    assert.deepEqual(lead(6), [30, 0]);
});
test("Роза вітрів за рік рахує лише повідомлення року", () => {
    const raw = key => S.traits(party, AB, 6, 2026).find(t => t.key === key).raw;
    assert.deepEqual(raw("write"), S.writing(party.filter(m => S.yearOf(m.day) === 2026), AB).map(w => w.chars));
    assert.ok(raw("write").every(n => n > 0));
    assert.deepEqual(raw("quiet"), [0, 0]);
});

// ---------- 7. тривалість ----------
test("7: тривалість без «60 с»", () => {
    for (const [seconds, text] of [[119.5, "2 хв 0 с"], [59.7, "1 хв 0 с"], [3599.6, "1 год 0 хв"], [7325, "2 год 2 хв"], [59.4, "59 с"], [0, "0 с"]])
        assert.equal(S.length(seconds), text);
});

// ---------- 1.16: переслане, емодзі, слова, нові типи ----------
const say = (author, text, extra = {}) => ({ ...message(at("2026-05-01 10:00"), author, extra.type || "text", text), ...extra });
test("8: переслане не входить у текстові показники, але лишається в активності", () => {
    const list = [say("A", "а".repeat(20)), say("A", "Чому? Бо так! " + "б".repeat(1000), { forwarded: true }), say("B", "ок")];
    const [a] = S.writing(list, AB);
    assert.deepEqual([a.chars, a.words, a.questions, a.exclamations], [20, 1, 0, 0]);
    const find = key => S.traits(list, AB).find(t => t.key === key).raw;
    assert.deepEqual(find("write"), [20, 2]);
    assert.deepEqual(S.days(list, AB)[0].byAuthor, [2, 1]);
    assert.deepEqual(find("feel"), [0, 0]);
    assert.deepEqual(S.days([say("A", "😂", { forwarded: true }), say("A", "🔥")], AB)[0].emojis, [["🔥", 1]]);
});
test("10: набір емодзі", () => {
    assert.equal(S.emojis("🆗 🆘 ▶️ ‼️ 1️⃣").length, 5);
    assert.deepEqual(S.emojis("✓ ♪ ⌘ © ™ 123 #"), []);
    assert.deepEqual(S.emojis("©\uFE0F"), ["©\uFE0F"]);
    assert.deepEqual(S.emojis("❤ ❤\uFE0F"), ["❤\uFE0F", "❤\uFE0F"]);
    assert.deepEqual(S.days([say("A", "❤ ❤\uFE0F")], AB)[0].emojis, [["❤\uFE0F", 2]]);
    const england = "🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
    assert.deepEqual(S.emojis(england + "👍🏻1\u20E3"), [england, "👍🏻", "1\uFE0F\u20E3"]);
    assert.deepEqual(S.emojis("🏳\uFE0F\u200D🌈"), S.emojis("🏳\u200D🌈"));
});
test("П1: стікер входить в емодзі дня", () =>
    assert.deepEqual(S.days([say("A", "", { type: "sticker", sticker: "😂" }), say("B", "❤"), say("B", "", { type: "sticker", sticker: "❤\uFE0F" })], AB)[0].emojis,
        [["❤\uFE0F", 2], ["😂", 1]]));
test("11: слова й символи без посилань", () => {
    const count = text => { const [w] = S.writing([say("A", text)], AB); return [w.words, w.chars]; };
    assert.deepEqual(count("дивись t.me/abc там п`ять котів"), [4, "дивись там п`ять котів".length]);
    assert.deepEqual(count("https://a.example/" + "x".repeat(200)), [0, 0]);
    assert.deepEqual(count("пиши на user@mail.example зараз"), [3, "пиши на зараз".length]);
    assert.deepEqual(count("п'ять п’ять пʼять п`ять п´ять п‘ять п′ять")[0], 7);
    assert.deepEqual(count("Привіт.Як справи")[0], 3);
});
test("12: нові типи входять у лічильники", () =>
    assert.equal(S.clean(["game", "invoice", "giveaway", "unknown", "phone_call", "pin_message"].map(type => say("A", "", { type }))).length, 4));
test("П2: дужки-усмішки", () => {
    for (const text of ["привіт)", "ахах))))", ":)", "так (мабуть))", "ну :( але добре)", "буду о 18:00)", "прийду о 5)", "1)))", "так (ага :))"])
        assert.equal(S.smiles(text), true, text);
    for (const text of ["так (мабуть)", "1) хліб 2) сіль", "1)", "сумно :(", "(1) раз (2) два", "звичайний текст", ""])
        assert.equal(S.smiles(text), false, text);
});
test("6: емоційність: частка повідомлень, а не кількість знаків", () => {
    const list = [say("A", "ура!!!!!!!!!!"), say("A", "як справи"), say("B", "море 😍", { type: "photo" }), say("B", "ок")];
    const feel = S.traits(list, AB).find(t => t.key === "feel");
    assert.deepEqual(feel.raw, [50, 50]);
    assert.equal(S.emotional(say("A", "https://a.example/!wow)")), false);
});

// ---------- 1.38: нові риси «Рози вітрів» ----------
const trait = (list, key, year) => S.traits(list, AB, 6, year).find(t => t.key === key);
const voice = (author, duration, extra = {}) => say(author, "", { type: "voice_message", duration, ...extra });
test("роза: «Ефірний час» — сума тривалостей, а не кількість голосових", () => {
    const list = [...Array.from({ length: 30 }, () => voice("A", 10)), voice("A", 999, { day: S.toDay("2025-05-01") }), voice("B", 1200), voice("B", 0), say("B", "", { type: "video_message", duration: 500 })];
    const { raw, score, show } = trait(list, "long", 2026);
    assert.deepEqual([raw, score, show], [[300, 1200], [25, 100], ["5 хв 0 с", "20 хв 0 с"]]);
});
test("роза: без голосових стоїть риска, а не нуль секунд чи NaN", () => {
    assert.deepEqual(trait([voice("A", 7), say("B", "так")], "long").show, ["7 с", "—"]);
    assert.deepEqual(trait([say("A", "ні"), say("B", "так")], "long").score, [0, 0]);
});
test("роза: «Модель» рахує фото вибраного року, разом із пересланими; старих рис немає", () => {
    const photo = (author, extra = {}) => say(author, "", { type: "photo", ...extra });
    const list = [photo("A", { day: S.toDay("2025-05-01") }), photo("A"), photo("A", { forwarded: true }), photo("B"), say("B", "", { type: "video_file" })];
    assert.deepEqual(trait(list, "photo", 2026).raw, [2, 1]);
    assert.deepEqual(trait(list, "photo", 2026).show, ["2 фото", "1 фото"]);
    assert.deepEqual(S.traits(list, AB).map(t => t.name), ["Письменник", "Модель", "Емоційність", "Не сонливість", "Голосистість", "Ініціативність", "Швидкість відповіді", "Ефірний час", "Відлюдкуватість"]);
});

// ---------- 1.40: «Письменник» ----------
test("роза: «Письменник» — сума символів за рік, без посилань, пересланого й чужих років", () => {
    const list = [say("A", "а".repeat(30)), say("A", "😂я"), say("A", "ок https://a.example/dovhe"), say("A", "п".repeat(500), { forwarded: true }), voice("A", 60),
        say("A", "т".repeat(700), { day: S.toDay("2025-05-01") }), say("B", "б".repeat(8)), say("B", "підпис", { type: "photo" })];
    const { raw, show, score } = trait(list, "write", 2026);
    assert.deepEqual(raw, S.writing(list.filter(m => S.yearOf(m.day) === 2026), AB).map(w => w.chars));   // те саме число, що й у «Книзі»
    assert.ok(raw[0] >= 34 && raw[0] <= 36 && raw[1] === 14, raw.join());
    assert.deepEqual([score[0], show[1]], [100, "14 зн."]);
    assert.deepEqual(trait([voice("A", 5), voice("B", 5)], "write").score, [0, 0]);
});
test("роза: великі числа «Письменника» читаються і вміщаються в колонку", () => {
    // повідомлення по 100 знаків, як у чаті: вираз для посилань на одному слові з мільйона літер був би дуже повільним
    const show = n => trait([...Array(Math.floor(n / 100)).fill(say("A", "добре, так ".repeat(10).slice(0, 99) + "я")), say("A", "а".repeat(n % 100)), say("B", "б")], "write")
        .show[0].replace(/\s/g, " ");
    assert.deepEqual([show(950), show(125430), show(999999), show(1234567)], ["950 зн.", "125 430 зн.", "999 999 зн.", "1,23 млн зн."]);
});
