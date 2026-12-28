import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row, dom } = harness;

const pad = n => String(n).padStart(2, "0");
/** По два повідомлення щодня, вдень і під північ, крім 10 травня. */
const every = (from, to) => {
    const rows = [];
    for (let t = Date.parse(from); t <= Date.parse(to); t += 86400000) {
        const day = new Date(t).toISOString().slice(0, 10);
        if (day.slice(5) !== "05-10") rows.push(row(day + " 00:00", "Оля", "text", "ранок " + day), row(day + " 23:59:59", "Тарас", "photo", "ніч " + day));
    }
    return rows;
};
const CHAT = [...every("2024-01-01", "2024-12-31"), ...every("2025-03-01", "2025-12-31"), ...every("2026-01-01", "2026-12-27")];
const open = (rows = CHAT) => {
    const v = create();
    v.update(rows);
    v.click("Повідомлення");
    const at = n => v.all(".dates " + n);
    return Object.assign(v, {
        mode: value => { const s = at("select")[0]; s.value = value; s.onchange(); },
        set: (i, value) => { const n = at("input")[i]; n.value = value; n.onchange(); },
        fields: () => at("input").filter(n => n.parentElement.style.display !== "none").map(n => n.value),
        grips: () => at(".grip").filter(n => n.style.display !== "none").map(n => n.style.left),
        found: () => { const p = v.texts(".pager span")[0]; return Number(/знайдено: (\d+)/.exec(p)[1]); },
        days: () => [...new Set(v.all("tbody tr").map(r => r.firstChild.textContent))],
        reset: () => at("button")[0]
    });
};

test("дати: спершу показано весь рік, скидати нічого", () => {
    const v = open();
    assert.equal(v.found(), 720);
    assert.deepEqual(v.fields(), ["2026-01-01", "2026-12-27"]);
    assert.deepEqual(v.grips(), ["0%", "100%"]);
    assert.equal(v.reset().disabled, true);
    assert.deepEqual(v.all(".dates option").map(n => n.textContent), ["Період", "Один день", "З дати", "По дату"]);
});
test("дати: період містить обидва крайні дні цілком", () => {
    const v = open();
    v.set(0, "2026-05-01");
    v.set(1, "2026-05-03");
    assert.equal(v.found(), 6);
    assert.deepEqual(v.days(), ["1 тра 2026", "2 тра 2026", "3 тра 2026"]);
    v.reset().onclick();
    assert.equal(v.found(), 720);
    assert.deepEqual(v.fields(), ["2026-01-01", "2026-12-27"]);
});
test("дати: один день, з дати, по дату", () => {
    const v = open();
    v.mode("day");
    assert.deepEqual([v.fields(), v.found(), v.grips().length], [["2026-01-01"], 2, 1]);
    v.set(0, "2026-12-26");
    assert.deepEqual([v.days(), v.found()], [["26 гру 2026"], 2]);
    v.mode("from");
    assert.deepEqual([v.fields(), v.found()], [["2026-12-26"], 4]);
    v.mode("between");
    assert.deepEqual(v.fields(), ["2026-12-26", "2026-12-27"]);
    v.mode("day");
    v.set(0, "2026-01-02");
    v.mode("to");
    assert.deepEqual([v.fields(), v.found()], [["2026-01-02"], 4]);
    v.reset().onclick();
    assert.deepEqual([v.all(".dates select")[0].value, v.found()], ["between", 720]);
});
test("дати: порожнє поле знімає межу, інший рік не приймається", () => {
    const v = open();
    v.set(0, "2026-12-20");
    assert.equal(v.found(), 16);
    v.set(0, "2025-12-20");
    assert.equal(v.found(), 16);
    v.all(".dates input")[0].onblur();
    assert.equal(v.fields()[0], "2026-12-20");
    v.set(0, "");
    assert.equal(v.found(), 720);
    v.set(1, "2026-01-05");
    v.set(1, "0002-01-05");
    assert.equal(v.found(), 10);
    v.mode("day");
    v.set(0, "");
    assert.deepEqual([v.fields(), v.found(), v.reset().disabled], [[""], 720, false]);
});
test("дати: початок пізніше за кінець тягне другу межу за собою", () => {
    const v = open();
    v.set(0, "2026-05-01");
    v.set(1, "2026-05-05");
    v.set(0, "2026-06-10");
    assert.deepEqual([v.fields(), v.found()], [["2026-06-10", "2026-06-10"], 2]);
    v.set(1, "2026-04-01");
    assert.deepEqual(v.fields(), ["2026-04-01", "2026-04-01"]);
});
test("дати: недодрукований кінець не псує початок", () => {
    const v = open();
    v.set(0, "2026-06-10");
    v.set(1, "2026-06-15");
    const end = v.all(".dates input")[1];
    end.focus();
    v.set(1, "2026-06-02");          // друкують «20», поки що лише «2»
    assert.equal(document.activeElement, end);
    v.set(1, "2026-06-20");
    end.blur();
    assert.deepEqual([v.fields(), v.found()], [["2026-06-10", "2026-06-20"], 22]);
});
test("дати: день без повідомлень пояснено словами", () => {
    const v = open();
    v.mode("day");
    v.set(0, "2026-05-10");
    assert.deepEqual([v.found(), v.all("table").length], [0, 0]);
    assert.equal(v.texts(".grid-holder .empty")[0], "10 травня 2026: повідомлень немає. Дані за цей рік: 1 січня – 27 грудня.");
    v.set(0, "2026-12-31");          // після останнього дня даних
    assert.match(v.texts(".grid-holder .empty")[0], /^31 грудня 2026: повідомлень немає/);
    assert.deepEqual(v.grips(), ["100%"]);
});
test("дати: інший рік бере ті самі дні, 29 лютого не губиться", () => {
    const v = open();
    v.set(0, "2026-05-01");
    v.set(1, "2026-05-07");
    v.click("2025");
    assert.deepEqual([v.fields(), v.found()], [["2025-05-01", "2025-05-07"], 14]);
    v.click("2024");
    v.mode("day");
    v.set(0, "2024-02-29");
    assert.deepEqual(v.days(), ["29 лют 2024"]);
    v.click("2026");
    assert.deepEqual([v.fields(), v.days()], [["2026-02-28"], ["28 лют 2026"]]);
    v.click("2025");
    assert.match(v.texts(".grid-holder .empty")[0], /^28 лютого 2025: повідомлень немає. Дані за цей рік: 1 березня/);
    v.click("2024");
    assert.deepEqual(v.days(), ["29 лют 2024"]);
});
test("дати: разом із пошуком, автором, типом, порядком і сторінками", () => {
    const v = open();
    v.click("›");
    v.click("›");
    assert.match(v.texts(".pager span")[0], /^3 \//);
    v.set(0, "2026-05-01");
    v.set(1, "2026-06-30");
    assert.match(v.texts(".pager span")[0], /^1 \/ 2 • знайдено: 120$/);
    const [author, type] = v.all(".controls:not(.dates) select"), search = v.all("input[type=search]")[0];
    author.value = "Тарас"; author.onchange();
    assert.equal(v.found(), 60);
    type.value = "photo"; type.onchange();
    v.click("↑ Спочатку старі");
    assert.deepEqual([v.found(), v.days()[0]], [60, "30 чер 2026"]);
    search.value = "2026-06-0"; search.oninput();
    assert.equal(v.found(), 9);
    v.set(1, "2026-06-04");
    assert.equal(v.found(), 4);
    v.set(1, "2026-05-05");
    assert.match(v.texts(".grid-holder .empty")[0], /^1 травня – 5 травня 2026: повідомлень з такими фільтрами немає/);
    v.click("Озеро");
    v.click("Повідомлення");
    assert.deepEqual(v.fields(), ["2026-05-01", "2026-05-05"]);
});
test("дати: нова порція даних розширює незадану межу, а задану лишає", () => {
    const v = create(), rows = every("2026-01-01", "2026-03-31");
    v.update(rows.slice(0, 40), { more: true });
    v.click("Повідомлення");
    const start = v.all(".dates input")[0];
    start.value = "2026-01-05"; start.onchange();
    v.update(rows);
    assert.deepEqual(v.all(".dates input").map(n => n.value), ["2026-01-05", "2026-03-31"]);
    assert.match(v.texts(".pager span")[0], /знайдено: 172$/);
});

// ---------- повзунок ----------
const RAIL = 360;          // 2026 рік у CHAT: 361 день, тож один піксель — один день
const slide = v => {
    const slider = v.all(".slider")[0];
    v.all(".rail")[0].getBoundingClientRect = () => ({ left: 100, top: 0, width: RAIL, height: 34 });
    const send = (name, x) => slider["onpointer" + name]({ button: 0, pointerId: 1, clientX: 100 + x });
    return { send, drag: (...xs) => { send("down", xs[0]); xs.slice(1).forEach(x => send("move", x)); send("up", xs.at(-1)); } };
};
test("повзунок: тягнемо кожен край, таблиця оновлюється після відпускання", () => {
    const v = open(), { drag, send } = slide(v);
    drag(0, 20, 31);
    assert.deepEqual([v.fields(), v.found()], [["2026-02-01", "2026-12-27"], 658]);
    send("down", 360); send("move", 200); send("move", 58);
    assert.deepEqual([v.fields(), v.found()], [["2026-02-01", "2026-02-28"], 658]);
    send("up", 58);
    assert.equal(v.found(), 56);
    drag(58, 5);                    // кінець не заходить лівіше за початок
    assert.deepEqual(v.fields(), ["2026-02-01", "2026-02-01"]);
    drag(31, 33, 40);               // обидва повзунки разом: праворуч рушає кінець
    assert.deepEqual(v.fields(), ["2026-02-01", "2026-02-10"]);
    drag(31, -50);
    drag(40, 900);                  // за край даних — межу знято
    assert.deepEqual([v.found(), v.reset().disabled], [720, true]);
});
test("повзунок: взяти кружечок збоку не зсуває дату, клік по рейці зсуває", () => {
    const v = open(), { drag, send } = slide(v);
    v.mode("day");
    v.set(0, "2026-05-01");
    drag(128);                      // 1 травня на позначці 120
    assert.deepEqual(v.fields(), ["2026-05-01"]);
    drag(128, 129);
    assert.deepEqual(v.fields(), ["2026-05-02"]);
    drag(200);
    assert.deepEqual([v.fields(), v.found()], [["2026-07-20"], 2]);
    send("down", 200); send("move", 300); v.all(".slider")[0].onpointercancel();
    assert.deepEqual([v.fields(), v.found()], [["2026-07-20"], 2]);
});
test("повзунок: клавіші", () => {
    const v = open(), press = (i, key) => v.all(".grip")[i].dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, cancelable: true }));
    press(0, "ArrowRight"); press(0, "PageUp"); press(1, "ArrowLeft");
    assert.deepEqual([v.fields(), v.found()], [["2026-01-09", "2026-12-26"], 702]);
    press(1, "Home");
    assert.deepEqual(v.fields(), ["2026-01-09", "2026-01-09"]);
    press(0, "Home"); press(1, "End");
    assert.equal(v.reset().disabled, true);
});
test("дати: рік з одним днем даних", () => {
    const v = open([row("2026-05-01 10:00", "Оля")]);
    assert.doesNotMatch(v.element.innerHTML, /NaN|Infinity/);
    for (const mode of ["day", "from", "to", "between"]) { v.mode(mode); assert.equal(v.found(), 1, mode); }
});
