import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import harness from "./harness.cjs";
const { create, row, dom, ROLES } = harness;

const read = name => fs.readFileSync(new URL("../../" + name, import.meta.url), "utf8");
const NAME = "Експорт JSON", SCRIPT = "https://github.com/viktor-taraba/Export-Telegram-chat/blob/main/tg_to_powerbi.py";
const rows = [row("2026-01-05 10:00", "Оля", "text", "привіт", null, 0, ""), row("2026-01-05 10:01", "Тарас", "sticker", "", null, 1, "🙂"),
    row("2026-01-05 10:02", "Оля", "voice_message", "", 14, 0, "")];
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.classList.contains("snowwrap") ? place[i] : 0; } }));
const open = (roles = [...ROLES, "forwarded", "sticker"], data = rows) => { const v = create({ roles }); v.update(data); v.click(NAME); return v; };
const tips = v => v.all(".body rect.hit").map(node => v.tip(node));

test("JSON: таблиці й колонки на екрані такі самі, як пише скрипт", () => {
    const script = read("tg_to_powerbi.py"), v = open(), texts = v.texts().join("\n");
    const columns = [...script.matchAll(/"(\w+)": \[((?:"\w+",?\s*)+)\]/g)].map(([, name, list]) => [name, list.match(/\w+/g).join(", ")]);
    assert.deepEqual(columns.map(c => c[0]), ["messages", "reactions", "emojis", "words"]);
    columns.forEach(([name, list]) => {
        assert.ok(texts.includes(name + ".csv"), name);
        assert.ok(texts.replace(/\n/g, " ").includes(list), list);
    });
});

test("JSON: кожне поле, яке читає скрипт, позначене як перенесене, а закреслені скрипт не читає", () => {
    const script = read("tg_to_powerbi.py"), v = open();
    const kept = v.all("text.json:not(.gone)").map(t => (t.textContent.match(/"(\w+)":/) || [])[1]).filter(Boolean);
    const gone = v.all("text.json.gone:not(.mark)").map(t => t.textContent.match(/"(\w+)":/)[1]);
    assert.equal(v.all("circle.kept").length, kept.length);
    assert.deepEqual(v.all("circle.kept.sign").length, 1);          // photo: лише ознака типу
    kept.forEach(key => assert.match(script, new RegExp(`["']${key}["']`), key));
    gone.forEach(key => assert.doesNotMatch(script, new RegExp(`["']${key}["']`), key));
    ["id", "date", "from", "text", "text_entities", "reactions", "sticker_emoji", "forwarded_from", "duration_seconds", "media_type"].forEach(key => assert.ok(kept.includes(key), key));
});

test("JSON: підказки рахують отримані рядки, а без додаткових полів кажуть, що не можуть", () => {
    let all = tips(open()).flat().join("\n");
    assert.ok(all.includes("Зараз візуал отримав рядків: 3"));
    assert.ok(all.includes("Пересланих у даних візуалу: 1"));
    assert.ok(all.includes("Стікерів з емодзі в даних візуалу: 1"));
    assert.ok(all.includes("Рядків із тривалістю в даних візуалу: 1"));
    all = tips(open(ROLES, rows.map(r => r.slice(0, 7)))).flat().join("\n");
    assert.ok(!all.includes("Пересланих у даних"));
    assert.ok(all.includes("Поле не додано у візуал"));
});

test("JSON: посилання на скрипт відкриває Power BI після кліку, року й авторів немає", () => {
    const v = open(), opened = [];
    v.visual.host.launchUrl = url => opened.push(url);
    assert.deepEqual(opened, []);
    v.click("Скрипт на GitHub ↗");
    assert.deepEqual(opened, [SCRIPT]);
    assert.equal(v.all(".address")[0].textContent, SCRIPT.slice(8));
    assert.equal(v.all(".years, .legend").length, 0);
    assert.equal(v.texts(".groups button.on")[0], "Пошук і довідка");
});

test("JSON: підписи й зони в межах полотна за різної ширини", () => {
    for (place of [[1380, 550], [740, 540], [2400, 600], [0, 0]]) {
        const v = open(), box = v.all(".snowwrap > svg")[0].getAttribute("viewBox").split(" ").map(Number), [w, h] = [box[2], box[3]];
        v.all(".body svg > text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w && +t.getAttribute("y") < h, `${place}: ${t.textContent} ${t.getAttribute("x")} ${t.getAttribute("y")}`));
        v.all(".body rect.hit").forEach(z => assert.ok(+z.getAttribute("x") >= 0 && +z.getAttribute("x") + +z.getAttribute("width") <= w + 0.1 && +z.getAttribute("y") + +z.getAttribute("height") <= h, `${place}: ${v.tip(z)[0]}`));
        assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
        tips(v).forEach(lines => assert.ok(lines.length >= 2));
    }
});
