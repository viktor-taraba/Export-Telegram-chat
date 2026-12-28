import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import harness from "./harness.cjs";
const { create, row } = harness;

const pad = n => String(n).padStart(2, "0");
const day = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Щодня від from до to по perDay повідомлень. */
function daily(from, to, perDay) {
    const rows = [];
    for (let d = new Date(from + "T00:00"); day(d) <= to; d.setDate(d.getDate() + 1))
        for (let k = 0; k < perDay; k++) rows.push(row(`${day(d)} ${pad(8 + Math.floor(k * 0.7))}:${pad(k)}`, k % 2 ? "A" : "B", "text", "досить довге вигадане повідомлення номер " + k));
    return rows;
}
const years = daily("2018-01-01", "2026-12-08", 20);

test("1: три порції рядків, рік лишається 2026", () => {
    const v = create();
    assert.ok(years.length > 60000);
    v.update(years.slice(0, 30000), { more: true });
    v.update(years.slice(0, 60000), { more: true });
    v.update(years);
    assert.equal(v.year(), "2026");
});
test("1: рік, вибраний під час завантаження, не змінюється", () => {
    const v = create();
    v.update(years.slice(0, 30000), { more: true });
    v.click("2020");
    v.update(years);
    assert.equal(v.year(), "2020");
    v.update(years.slice(0, 5000), { more: true });     // оновлення даних знову починається з першої порції
    assert.equal(v.year(), "2018");
    v.update(years);
    assert.equal(v.year(), "2020");
});
test("1: без 2026 обрано останній рік", () => {
    const v = create();
    v.update(daily("2018-01-01", "2024-03-01", 1));
    assert.equal(v.year(), "2024");
});

test("3: дні після експорту не вважаються порожніми", () => {
    const v = create();
    v.update(years);
    assert.ok(v.texts().includes("Днів із повідомленнями: 342 з 342 · без повідомлень: 0"));
    const cells = v.all(".snowwrap rect.mark");
    assert.equal(cells.length, 365);
    assert.equal(cells.filter(c => c.getAttribute("stroke") === "#c2574f").length, 0);
    const outside = cells.filter(c => c.getAttribute("fill") === "transparent");
    assert.equal(outside.length, 23);
    assert.match(v.tip(outside[0]).join("|"), /9 гру 2026.*Поза даними/);
    assert.ok(v.texts().includes("поза даними"));
});
test("3: справді порожній день лишається порожнім", () => {
    const v = create();
    v.update([row("2026-01-01 10:00", "A"), row("2026-01-03 10:00", "B"), row("2026-12-31 10:00", "A")]);
    assert.ok(v.texts().includes("Днів із повідомленнями: 3 з 365 · без повідомлень: 362"));
    assert.ok(!v.texts().includes("поза даними"));
});
for (const [screen, count] of [["Ранок і ніч", 46], ["Живий діалог", 23]])
    test(`3: «${screen}» позначає дні поза даними`, () => {
        const v = create();
        v.update(years);
        v.click(screen);
        assert.equal(v.all("svg rect.mark").filter(c => c.getAttribute("fill") === "transparent").length, count);
    });

test("4: вечір 31 грудня минулого року не входить до підсумку", () => {
    const v = create();
    v.update([row("2025-12-31 20:00", "A"), row("2026-01-01 01:00", "A"), row("2026-01-03 22:00", "B")]);
    v.click("Ранок і ніч");
    const evening = v.texts().filter(t => /дн\./.test(t)).slice(2);
    assert.deepEqual(evening, ["A: 0 дн. (0%)", "B: 1 дн. (100%)"]);
});

test("5: фільтр типу скидається, якщо в новому році такого типу немає", () => {
    const v = create();
    v.update([row("2020-05-01 12:00", "A", "poll", ""), row("2020-05-01 12:01", "B"), row("2026-05-01 12:00", "A", "text", "море"), row("2026-05-01 12:01", "B", "text", "ліс")]);
    v.click("2020");
    v.click("Повідомлення");
    const type = v.all(".controls select")[1];
    type.value = "poll";
    type.onchange();
    assert.match(v.texts(".pager span")[0], /знайдено: 1$/);
    v.click("2026");
    assert.match(v.texts(".pager span")[0], /знайдено: 2$/);
});
test("5: пошук і наявний автор після зміни року зберігаються", () => {
    const v = create();
    v.update([row("2020-05-01 12:00", "A", "text", "море"), row("2026-05-01 12:00", "A", "text", "море"), row("2026-05-01 12:01", "B", "text", "море"), row("2026-05-01 12:02", "A", "text", "ліс")]);
    v.click("2020");
    v.click("Повідомлення");
    const search = v.all("input[type=search]")[0];
    search.value = "море";
    search.oninput();
    const author = v.all(".controls select")[0];
    author.value = "A";
    author.onchange();
    v.click("2026");
    assert.equal(v.all("input[type=search]")[0].value, "море");
    assert.match(v.texts(".pager span")[0], /знайдено: 1$/);
});

test("6: пауза з налаштувань діє на обох екранах", () => {
    const rows = [];
    for (let d = 1; d <= 30; d++) for (const [t, a] of [["09:00", "A"], ["13:00", "B"], ["13:01", "A"]]) rows.push(row(`2026-03-${pad(d)} ${t}`, a));
    const v = create();
    v.update(rows, { settings: { pauseHours: 3 } });
    v.click("Пінг-понг");
    assert.ok(v.texts().includes("A: 30 (50%)"));
    v.click("Роза вітрів");
    assert.deepEqual(v.texts().filter(t => /розмов$/.test(t)), ["30 розмов", "30 розмов"]);
});

test("2: екран ночей показує відрізки однієї ночі в одному рядку", () => {
    const rows = [];
    for (const h of ["00", "02"]) for (let m = 0; m <= 20; m += 5) rows.push(row(`2026-03-02 ${h}:${pad(m)}`, m % 2 ? "A" : "B"));
    const v = create();
    v.update(rows);
    v.click("Безсонні ночі");
    assert.ok(v.texts().includes("40 хв 0 с"));
    assert.equal(v.all("svg rect.mark").length, 2);
    assert.match(v.tip(v.all("svg rect.mark")[1]).join("|"), /00:00 – 00:20, 02:00 – 02:20/);
});

test("усі екрани відкриваються з одним, двома й трьома авторами, без NaN", () => {
    const two = [...years.slice(-400), row("2026-06-01 23:50", "A", "sticker", ""), row("2026-06-02 00:10", "B", "voice_message", "", 129), row("2026-06-02 00:12", "A", "phone_call", "", 620)];
    const sets = { один: two.filter(r => r[3] === "A"), двоє: two, троє: [...two, row("2026-06-02 00:13", "C"), row("2026-06-02 00:14", "C")] };
    for (const [name, rows] of Object.entries(sets)) {
        const v = create();
        v.update(rows);
        const screens = v.texts(".bar button");
        assert.equal(screens.length, 34);
        for (const screen of screens) {
            v.click(screen);
            assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/, `${name}: ${screen}`);
        }
    }
});
test("розмітка з повідомлень не виконується", () => {
    const v = create();
    v.update([row("2026-02-01 10:00", "<img src=x>", "text", "<script>alert(1)</script> досить довгий текст"), row("2026-02-01 10:01", "B")]);
    for (const screen of v.texts(".bar button")) {
        v.click(screen);
        assert.equal(v.element.querySelector("img, script"), null, screen);
    }
});

// ---------- 1.16 ----------
const WIDE = [...harness.ROLES, "forwarded", "sticker"];
test("8: «Книга» без пересланого, лічильник повідомлень із ним", () => {
    const v = create({ roles: WIDE });
    v.update([row("2026-05-01 10:00", "A", "text", "а".repeat(20), null, 0, ""), row("2026-05-01 10:05", "A", "text", "б".repeat(1000), null, 1, "")]);
    v.click("Книга");
    assert.ok(v.texts().includes("Символів: 20"));
    assert.match(v.all(".total")[0].textContent, /Повідомлень: 2/);
    v.click("Повідомлення");
    assert.deepEqual(v.all(".forwarded").map(n => n.textContent), ["↪ переслане"]);
    v.click("Спогад");
    assert.equal(v.all(".bubble").length, 0);      // свого довгого тексту немає
});
test("8: is_forwarded у різному записі", () => {
    for (const [value, marks] of [[1, 1], ["1", 1], [true, 1], ["True", 1], [0, 0], ["0", 0], [null, 0], [false, 0]]) {
        const v = create({ roles: WIDE });
        v.update([row("2026-05-01 10:00", "A", "text", "привіт", null, value, null)]);
        v.click("Повідомлення");
        assert.equal(v.all(".forwarded").length, marks, String(value));
    }
});
test("П1: стікер видно в підказці дня на «Ялинці»", () => {
    const v = create({ roles: WIDE });
    v.update([row("2026-05-01 10:00", "A", "sticker", "", null, 0, "😂")]);
    v.click("Ялинка");
    assert.ok(v.tip(v.all("circle.mark")[0]).includes("Емодзі дня: 😂"));
});
test("9 і 12: дзвінок має тривалість, нові типи мають назви", () => {
    const v = create();
    v.update([row("2026-05-01 10:00", "A", "phone_call", "", 620), row("2026-05-01 11:00", "B", "game", ""), row("2026-05-01 12:00", "B")]);
    v.click("Повідомлення");
    const cells = v.all("td").map(n => n.textContent);
    assert.ok(cells.includes("10:20"));
    assert.ok(cells.includes("🎮 Гра"));
    assert.match(v.all(".total")[0].textContent, /Повідомлень: 2/);
});

// ---------- 1.17 ----------
const few = () => [row("2026-05-01 10:00", "A"), row("2026-05-01 10:02", "B", "voice_message", "", 30), row("2026-05-01 10:03", "A")];
test("П3: зміна розміру не чіпає пошук і прокрутку", () => {
    const v = create(), rows = few();
    v.update(rows);
    v.click("Повідомлення");
    const search = v.all("input")[0], holder = v.all(".grid-holder")[0];
    search.value = "при"; search.oninput(); search.focus(); holder.scrollTop = 40;
    for (const type of [4, 32, 36, 8, 16]) v.update(rows, { type });
    assert.equal(v.all("input")[0], search);
    assert.equal(document.activeElement, search);
    assert.equal(v.all(".grid-holder")[0], holder);
    assert.equal(holder.scrollTop, 40);
});
test("П3: «Голосові» і зміна налаштувань перебудовують екран", () => {
    const v = create(), rows = few();
    v.update(rows);
    v.click("Голосові");
    const wave = v.all(".wave")[0];
    v.update(rows, { type: 4 });
    assert.notEqual(v.all(".wave")[0], wave);
    v.click("Книга");
    v.update(rows, { type: 4, settings: { pageChars: 600 } });
    assert.ok(v.texts().includes("1 сторінка = 600 символів"));
});
test("П4: попередження, коли Power BI не дає решти рядків", () => {
    const v = create({ fetchMoreData: () => false });
    v.update(few(), { more: true });
    assert.deepEqual(v.all(".warning").map(n => n.textContent), ["Показано перші 3 рядки, Power BI зупинив завантаження"]);
    v.update(few());
    assert.equal(v.all(".warning").length, 0);
    const w = create();
    w.update(few(), { more: true });
    assert.equal(w.all(".warning").length, 0);
    assert.match(w.all(".total")[0].textContent, /ще завантажуються/);
});
test("П5: на кожне оновлення рівно одна подія завершення", () => {
    const v = create(), rows = few();
    v.update(rows); v.update(rows, { type: 4 }); v.update([]);
    assert.deepEqual(v.events, ["started", "finished", "started", "finished", "started", "finished"]);
    const broken = create({ fetchMoreData: () => { throw new Error("збій"); } });
    broken.update(rows, { more: true });
    assert.deepEqual(broken.events, ["started", "failed"]);
    assert.match(broken.element.textContent, /Не вдалося намалювати екран/);
    broken.update(rows);
    assert.deepEqual(broken.events, ["started", "failed", "started", "finished"]);
    assert.equal(broken.year(), "2026");
});
test("П6: панель форматування зберігає назви, значення й межі", () => {
    const v = create(), capabilities = JSON.parse(fs.readFileSync(new URL("../capabilities.json", import.meta.url)));
    v.update(few(), { settings: { liveGap: 12, pauseHours: 99, pageChars: 2500 } });
    const [card] = v.visual.getFormattingModel().cards, all = card.groups[0].slices.map(s => s.control.properties), slices = all.slice(0, 3);
    assert.deepEqual(slices.map(s => [s.descriptor.objectName, s.descriptor.propertyName, s.value, s.options.minValue.value, s.options.maxValue.value]),
        [["settings", "liveGap", 12, 1, 60], ["settings", "pauseHours", 6, 1, 48], ["settings", "pageChars", 2500, 500, 5000]]);
    assert.deepEqual([all.length, all[3].descriptor.propertyName, all[3].value], [4, "swap", false]);
    for (const s of all) assert.ok(capabilities.objects.settings.properties[s.descriptor.propertyName]);
    assert.equal(card.revertToDefaultDescriptors.length, 4);
    assert.equal(v.visual.enumerateObjectInstances, undefined);
});

// ---------- 1.23 ----------
test("«Роза вітрів»: підписи рис уміщаються в полотно й не заходять на таблицю", () => {
    const v = create();
    v.update(few());
    v.click("Роза вітрів");
    const [left, , width] = v.all(".body > svg")[0].getAttribute("viewBox").split(" ").map(Number);
    const table = Math.min(...v.all("svg rect").map(r => +r.getAttribute("x")));
    const labels = v.all("svg text.note").filter(t => /font-size:17px/.test(t.getAttribute("style") || ""));
    assert.equal(labels.length, 9);
    for (const label of labels) {
        // jsdom не міряє текст, тому беремо ширину із запасом: 0,56 кегля на знак і ще 1,4 на емодзі
        const [, name] = label.textContent.split(/ (.*)/), size = 17 * (1.4 + 0.56 * (name.length + 1));
        const x = +label.getAttribute("x"), anchor = label.getAttribute("text-anchor");
        const from = anchor === "end" ? x - size : anchor === "middle" ? x - size / 2 : x;
        assert.ok(from >= left, `${name}: ${from.toFixed(0)} < ${left}`);
        assert.ok(from + size <= Math.min(table, left + width), `${name}: ${(from + size).toFixed(0)}`);
    }
});

// ---------- 1.40: підказки «Рози вітрів» ----------
/** Підказка в точці полотна: останній за порядком сектор, у який вона влучає; решта фігур з підказками лежать нижче. */
const petals = v => {
    v.click("Роза вітрів");
    const shapes = v.all(".body > svg > *"), sectors = v.all("svg path.column"), low = Math.max(...shapes.map((n, i) => /polygon|circle/.test(n.tagName) && +(n.getAttribute("cx") || 0) < 500 ? i : 0));
    assert.equal(sectors.length, 9);
    assert.ok(sectors.every(s => shapes.indexOf(s) > low), "сектори мають лежати над обома багатокутниками й точками");
    return sectors;
};
const inside = (sector, x, y) => {
    const [cx, cy, x1, y1, r, , , , , x2, y2] = sector.getAttribute("d").match(/-?[\d.]+/g).map(Number), side = (ax, ay) => (ax - cx) * (y - cy) - (ay - cy) * (x - cx);
    return Math.hypot(x - cx, y - cy) <= r && side(x1, y1) >= 0 && side(x2, y2) <= 0;
};
test("«Роза вітрів»: коли точки двох людей збігаються, підказка показує обох", () => {
    const rows = [];
    for (let d = 1; d <= 20; d++) for (const [t, a] of [["10:00", "Оля"], ["10:01", "Тарас"], ["23:00", "Тарас"], ["23:01", "Оля"]]) rows.push(row(`2026-03-${pad(d)} ${t}`, a, "text", "добре"));
    const v = create(); v.update(rows);
    const sectors = petals(v), dots = v.all("svg circle").filter(c => c.getAttribute("r") === "6.5").map(c => [c.getAttribute("cx"), c.getAttribute("cy")]);
    assert.equal(dots.length, 18);
    assert.deepEqual(dots[0], dots[9]);                    // «Письменник»: порівну, точки одна на одній
    const lines = v.tip(sectors[0]);
    assert.deepEqual(lines.slice(0, 3), ["📝 Письменник", "Оля: 200 зн., 100% від лідера", "Тарас: 200 зн., 100% від лідера"]);
    assert.equal(v.visual.tooltip.querySelectorAll("i").length, 2);
});
test("«Роза вітрів»: кожна точка обох людей лежить у секторі своєї риси, і кожна риса має підказку", () => {
    const v = create(); v.update(few());
    const sectors = petals(v), dots = v.all("svg circle").filter(c => c.getAttribute("r") === "6.5"), labels = v.all("svg text.note").filter(t => /font-size:17px/.test(t.getAttribute("style") || ""));
    dots.forEach((dot, n) => assert.ok(inside(sectors[n % 9], +dot.getAttribute("cx"), +dot.getAttribute("cy")), `точка ${n}`));
    sectors.forEach((sector, k) => {
        const lines = v.tip(sector);
        assert.equal(lines.length, 2 + v.visual.authors.length);
        assert.equal(lines[0], labels[k].textContent);
        v.visual.authors.forEach((name, i) => assert.ok(lines[1 + i].startsWith(name + ": ")));
        assert.deepEqual(v.tip(labels[k]), lines);
    });
});
