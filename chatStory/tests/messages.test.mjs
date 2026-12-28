import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import harness from "./harness.cjs";
const { create, row, dom } = harness;

const style = fs.readFileSync(new URL("../style/visual.less", import.meta.url), "utf8");
const SCREENS = ["Цей день", "Повідомлення"];
let place = [0, 0];
dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    const [width, height] = this.classList.contains("story") ? place : [0, 0];
    return { left: 0, top: 0, width, height };
};
const chat = () => [row("2026-05-01 10:00", "Тарас"), row("2026-05-01 10:01", "Оля"), row("2026-05-01 10:02", "Оля", "voice_message", "", 30),
    row("2026-05-01 10:03", "Тарас"), row("2026-05-01 10:04", "Гість")];
const open = (screen, options) => {
    const v = create();
    v.visual.pastDay = "2026-05-01";
    v.update(chat(), options);
    v.click(screen);
    return v;
};
const who = v => v.all("tbody tr").map(r => [r.querySelector(".author span").textContent, r.className]);
const legend = v => v.all(".legend b").map(n => n.textContent);

for (const screen of SCREENS) {
    test(`«${screen}»: тло рядка залежить від автора, решта людей лишається сірою`, () => {
        const v = open(screen);
        assert.deepEqual(who(v), [["Тарас", "a1"], ["Оля", "a0"], ["Оля", "a0"], ["Тарас", "a1"], ["Гість", ""]]);
        assert.deepEqual(legend(v), ["Оля", "Тарас"]);          // той самий порядок, що й у легенді
    });
    test(`«${screen}»: налаштування міняє кольори місцями й назад`, () => {
        const v = open(screen, { settings: { swap: true } });
        assert.deepEqual(who(v).slice(0, 2), [["Тарас", "a0"], ["Оля", "a1"]]);
        assert.deepEqual(legend(v), ["Тарас", "Оля"]);
        assert.equal(v.visual.getFormattingModel().cards[0].groups[0].slices.at(-1).control.properties.value, true);
        v.update(chat(), { type: 4, settings: {} });          // саме налаштування, без нових даних
        assert.deepEqual(who(v).slice(0, 2), [["Тарас", "a1"], ["Оля", "a0"]]);
    });
}
test("повідомлення: шрифт росте з візуалом, а зміна розміру не чіпає пошук", () => {
    const v = create(), rows = chat(), story = v.all(".story")[0], sizes = [];
    v.update(rows);
    v.click("Повідомлення");
    const search = v.all("input")[0];
    for (place of [[360, 640], [760, 900], [1280, 720], [1920, 1080], [3000, 1700]]) {
        v.update(rows, { type: 4 });
        sizes.push([parseFloat(story.style.getPropertyValue("--reading")), story.classList.contains("tight")]);
    }
    place = [0, 0];
    assert.equal(v.all("input")[0], search);
    assert.deepEqual(sizes, [[16.4, true], [20, true], [22.5, false], [33.8, false], [34, false]]);
});
test("повідомлення: текст контрастний на кожному тлі", () => {
    const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    const grounds = [...style.matchAll(/tbody tr(?:\.a\d)?(?::hover)? \{ background: (#\w{6})/g)].map(m => m[1]);
    assert.equal(grounds.length, 6);
    for (const ground of grounds) for (const ink of ["#eef2f7", "#f2d58a", "#c3cfe0"])          // текст, тривалість, «переслане»
        assert.ok((light(ink) + 0.05) / (light(ground) + 0.05) >= 4.5, `${ink} на ${ground}`);
});
