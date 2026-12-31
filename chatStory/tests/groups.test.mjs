import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";

const { create, row } = harness;
const rows = [];
for (let d = 1; d <= 28; d++) for (const [h, who] of [[9, "Оля"], [21, "Тарас"]]) rows.push(row(`2026-03-${String(d).padStart(2, "0")} ${h}:15`, who));
const open = () => { const v = create(); v.update(rows); return v; };
const shown = v => v.texts(".bar button");
const group = v => v.texts(".groups button.on")[0];

test("групи: кожен екран рівно в одній групі, разом усі 66", () => {
    const v = open(), names = v.screens();
    assert.equal(names.length, 66);
    assert.equal(new Set(names).size, 66);
    // екран, якого немає в жодній групі, потрапив би в першу — тому першу звіряємо повністю
    v.click("Чомучка");
    assert.equal(group(v), "Як ми говоримо");
    v.click("Новорічні");
    assert.deepEqual(shown(v), ["Сніжний календар", "Ялинка", "Салют року", "Тост року", "Гірлянда емодзі", "Зимові гори", "Куля на 2027 рік", "Чек року"]);
});

test("групи: назви груп не збігаються з назвами екранів", () => {
    const v = open(), screens = new Set(v.screens());
    assert.deepEqual(v.texts(".groups button").filter(g => screens.has(g)), []);
});

test("групи: звіт відкривається на першому екрані, видно лише кнопки його групи", () => {
    const v = open();
    assert.equal(group(v), "Новорічні");
    assert.equal(v.texts(".bar button.on")[0], "Сніжний календар");
    assert.equal(shown(v).length, 8);
});

test("групи: вибір групи відкриває її перший екран, а повернення — той, що дивились востаннє", () => {
    const v = open();
    v.click("Електрика");
    assert.deepEqual(shown(v), ["Осцилограф", "Сердечко", "LED-матриця", "Паяння"]);
    assert.equal(v.texts(".bar button.on")[0], "Осцилограф");
    v.click("Паяння");
    v.click("Новорічні");
    assert.equal(v.texts(".bar button.on")[0], "Сніжний календар");
    v.click("Електрика");
    assert.equal(v.texts(".bar button.on")[0], "Паяння");
    v.click("Електрика");          // натиск на вже вибрану групу нічого не міняє
    assert.equal(v.texts(".bar button.on")[0], "Паяння");
});

test("групи: нові дані не скидають ні групу, ні екран", () => {
    const v = open();
    v.click("Дорога Німеччиною");
    v.update([...rows, row("2026-03-29 10:00", "Оля")]);
    assert.equal(group(v), "Німеччина");
    assert.equal(v.texts(".bar button.on")[0], "Дорога Німеччиною");
});

test("групи: на рожевих екранах рядок груп лишається", () => {
    const v = open();
    for (const name of ["Чатик", "Телефон", "BTS", "Зілля довгої розмови"]) {
        v.click(name);
        assert.equal(v.all(".groups button").length, 11, name);
        assert.ok(v.all(".groups button.on").length === 1, name);
    }
});
