import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import harness from "./harness.cjs";
const { create, row, dom, ROLES } = harness;

const here = name => new URL("../" + name, import.meta.url), read = name => fs.readFileSync(here(name), "utf8");
const NAME = "Як розроблявся візуал", REPO = "https://github.com/viktor-taraba/Export-Telegram-chat";
const rows = [row("2026-01-05 10:00", "Оля"), row("2026-01-05 10:01", "Тарас")];
let place = [0, 0];
["clientWidth", "clientHeight"].forEach((key, i) => Object.defineProperty(dom.window.HTMLElement.prototype, key,
    { configurable: true, get() { return this.classList.contains("snowwrap") ? place[i] : 0; } }));
const open = () => { const v = create(); v.update(rows); v.click(NAME); return v; };
const tips = v => v.all(".body rect.hit").map(node => v.tip(node));

test("розробка: числа на екрані збігаються з файлами проєкту", () => {
    const v = open(), all = tips(v).flat().join("\n"), code = read("src/visual.ts");
    const version = JSON.parse(read("pbiviz.json")).visual.version.split(".").slice(0, 2).join(".");
    assert.ok(v.texts().includes(version), "версія на екрані не та, що в pbiviz.json: " + version);
    assert.ok(v.texts(".count").includes(String(v.screens().length)));
    const capabilities = JSON.parse(read("capabilities.json"));
    assert.equal(ROLES.length, 7);
    assert.ok(all.includes(`Обов'язкових полів 7, додаткових ${capabilities.dataRoles.length - 7}`));
    assert.equal(+code.match(/ROWS_AT_ONCE = (\d+)/)[1], capabilities.dataViewMappings[0].table.rows.dataReductionAlgorithm.window.count);
    const lines = ["visual", "stats", "tree"].reduce((sum, f) => sum + read(`src/${f}.ts`).split("\n").length, 0);
    const autotests = fs.readdirSync(here("tests")).filter(f => f.endsWith(".mjs")).reduce((sum, f) => sum + read("tests/" + f).split(/^test\(/m).length - 1, 0);
    assert.ok(lines > +code.match(/CODE_LINES = (\d+)/)[1], `рядків ${lines}`);
    assert.ok(autotests > +code.match(/AUTOTESTS = (\d+)/)[1], `тестів ${autotests}`);
});
test("розробка: посилання відкриває Power BI, і лише після кліку", () => {
    const v = create(), opened = [];
    v.visual.host.launchUrl = url => opened.push(url);
    v.update(rows); v.click(NAME); v.update(rows);
    assert.deepEqual(opened, []);
    v.click("Код на GitHub ↗");
    assert.deepEqual(opened, [REPO]);
    assert.equal(v.all(".address")[0].textContent, REPO.slice(8));          // адресу видно, навіть якщо клік не спрацює
    assert.equal(v.all("a").length, 0);
});
test("розробка: року й авторів немає, на інших екранах вони повертаються", () => {
    const v = open();
    assert.equal(v.all(".years, .legend").length, 0);
    v.click("Ялинка");
    assert.equal(v.all(".years, .legend").length, 2);
});
test("розробка: підписи й зони в межах полотна за різної ширини", () => {
    for (place of [[1380, 550], [740, 540], [2400, 600], [0, 0]]) {
        const v = open(), w = +v.all(".snowwrap > svg")[0].getAttribute("viewBox").split(" ")[2];
        assert.ok(place[0] < 800 ? w === 800 : Math.abs(w / 560 - place[0] / place[1]) < 0.002, `${place}: ${w}`);
        v.all(".body svg > text").forEach(t => assert.ok(+t.getAttribute("x") > 0 && +t.getAttribute("x") < w, t.textContent));
        v.all(".body rect.hit").forEach(z => assert.ok(+z.getAttribute("x") >= 0 && +z.getAttribute("x") + +z.getAttribute("width") <= w));
        assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
        tips(v).forEach(lines => assert.ok(lines.length >= 2));
    }
    place = [1380, 550];
    const v = open(), before = v.all(".snowwrap > svg")[0];
    v.update(rows, { type: 4 });
    assert.equal(v.all(".snowwrap > svg")[0], before);
    place = [1900, 550]; v.update(rows, { type: 4 });
    assert.notEqual(v.all(".snowwrap > svg")[0], before);
});
test("розробка: стовпці версій ростуть без надто великих стрибків", () => {
    const v = open(), counts = v.all(".body text.count").map(t => +t.textContent);
    assert.deepEqual(counts.slice(0, 5), [5, 16, 17, 23, 44]);          // давніші випуски, з історії коду
    assert.equal(counts.at(-1), v.screens().length);
    counts.slice(1).forEach((c, i) => assert.ok(c >= counts[i], counts.join()));
    assert.ok(counts.at(-1) - counts.at(-2) < 30, "між останніми стовпцями завеликий стрибок");
});
