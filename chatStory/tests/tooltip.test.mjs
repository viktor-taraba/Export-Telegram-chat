import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
const { create, row, dom, ROLES } = harness;

const two = n => String(n).padStart(2, "0"), rows = [];
for (let i = 0; i < 4000; i++) rows.push(row(`${2025 + i % 2}-${two(1 + i % 12)}-${two(1 + i % 28)} ${two(i * 7 % 24)}:${two(i % 60)}`,
    i % 3 ? "Оля" : i % 5 ? "Тарас" : "Гість", i % 9 ? "text" : "voice_message", "так 😂", i % 9 ? null : 5 + i % 70, 0, ""));
rows.push(row("2026-06-29 10:00", "Оля"), row("2026-06-29 10:05", "Тарас"));          // хоч одна справжня розмова з відповіддю
for (let i = 0; i < 12; i++) rows.push(row(`2026-06-30 10:${10 + i}`, i % 2 ? "Оля" : "Тарас"));          // і одна довга, для «Телефону»
rows.push(row("2026-06-29 12:00", "Оля", "voice_message", "", 40), row("2026-06-29 12:01", "Тарас"));          // голосове з відповіддю
rows.push(row("2026-06-28 12:00:00", "Оля"), row("2026-06-28 12:00:01", "Тарас", "text", "це почали писати ще до привітання"));          // друкували одночасно
for (let i = 0; i < 25; i++) rows.push(row(`2026-05-${two(1 + i)} 12:00`, "Оля", "text", "Ти де?"), row(`2026-05-${two(1 + i)} 12:01`, "Тарас"));          // запитання з відповідями
for (let i = 0; i < 2400; i++) rows.push(row(`${2025 + (i >> 2) % 2}-${two(1 + (i >> 3) % 12)}-${two(1 + (i >> 2) % 25)} 13:${two(10 + i % 4)}`, i % 2 ? "Оля" : "Тарас"));          // відповіді в кожному кварталі
for (let i = 0; i < 90; i++) rows.push(row(`2026-07-${two(1 + i % 28)} ${two(8 + 4 * Math.floor(i / 28))}:50`, "Оля"), row(`2026-07-${two(1 + i % 28)} ${two(8 + 4 * Math.floor(i / 28))}:51`, "Тарас"), ...(i % 4 ? [] : [row(`2026-07-${two(1 + i % 28)} ${two(8 + 4 * Math.floor(i / 28))}:52`, "Оля")]));          // розмови для «Зілля»
const open = () => { const v = create({ roles: [...ROLES, "forwarded", "sticker"] }); v.update(rows); return v; };
/** Візуал розміром box і підказка розміром tip; курсор у точці at. Повертає місце й шрифт підказки. */
const show = (v, node, box, tip, at) => {
    v.element.querySelector(".story").getBoundingClientRect = () => ({ left: 0, top: 0, width: box[0], height: box[1] });
    v.visual.tooltip.getBoundingClientRect = () => ({ width: tip[0], height: tip[1] });
    node.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: at[0], clientY: at[1] }));
    const s = v.visual.tooltip.style;
    return { left: parseFloat(s.left), top: parseFloat(s.top), font: parseFloat(s.fontSize), shown: s.display };
};

test("підказка: у кутках і біля країв не виходить за візуал і не лягає під курсор", () => {
    const v = open(); v.click("Озеро");
    const node = v.all("rect.column")[100], box = [1280, 720], tip = [420, 190];
    for (const x of [0, 300, 640, 1000, 1279]) for (const y of [0, 200, 360, 600, 719]) {
        const p = show(v, node, box, tip, [x, y]);
        assert.ok(p.left >= 12 && p.left + tip[0] <= box[0] - 12 && p.top >= 12 && p.top + tip[1] <= box[1] - 12, `${x} ${y}`);
        assert.ok(x < p.left || x > p.left + tip[0] || y < p.top || y > p.top + tip[1], `під курсором: ${x} ${y}`);
    }
});
test("підказка: шрифт росте разом із візуалом і не буває дрібним", () => {
    const v = open(); v.click("Озеро");
    const font = (w, h) => show(v, v.all("rect.column")[100], [w, h], [300, 100], [50, 50]).font;
    assert.ok(font(1280, 720) >= 22 && font(1920, 1080) >= 32 && font(900, 600) === 20 && font(4000, 2000) === 34);
});
test("підказка: одна й та сама на всіх екранах, без вбудованих підказок браузера", () => {
    const v = open(), silent = ["Книга", "Чомучка", "Спогад", "Цей день", "Повідомлення", "Реакція замість слів", "Мова реакцій", "Секундомір реакцій"], bare = [];          // без поля reactions екран реакцій лише підказує, яке поле додати
    for (const name of v.screens()) {
        v.click(name);
        assert.equal(v.all("title, [title]").length, 0, name);
        const found = v.all(".body *").some(node => {
            v.visual.tooltip.textContent = ""; v.visual.tooltip.style.display = "none";
            node.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 5, clientY: 5 }));
            return v.visual.tooltip.style.display === "block" && v.visual.tooltip.className === "tip" && v.visual.tooltip.childNodes.length > 0;
        });
        if (!found) bare.push(name);
    }
    assert.deepEqual(bare.filter(name => !silent.includes(name)), []);
});
test("підказка: рядок про людину має її колір", () => {
    const v = open(); v.click("Озеро");
    v.tip(v.all("rect.column")[1]);
    const dots = [...v.visual.tooltip.childNodes].map(n => [n.textContent.split(":")[0], n.querySelector("i")?.style.background]);
    assert.ok(dots.some(([name, color]) => name === "Оля" && color === "rgb(217, 96, 90)") && dots.some(([name, color]) => name === "Тарас" && color === "rgb(63, 143, 224)"));
    assert.equal(dots[0][1], undefined);
});
