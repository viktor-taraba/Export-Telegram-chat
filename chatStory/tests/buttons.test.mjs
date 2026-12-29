import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import less from "less";

const source = fs.readFileSync(new URL("../style/visual.less", import.meta.url), "utf8");

for (const [what, place] of [["екранів", "bar"], ["року", "years"]]) test(`кнопки ${what} прямокутні на всіх екранах, зокрема в рожевих темах`, async () => {
    const { css } = await less.render(source);
    const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const corners = rules.filter(([, sel]) => sel.split(",").some(s => new RegExp(`\\.${place} button\\b`).test(s)))
        .flatMap(([, , body]) => [...body.matchAll(/border-radius:\s*([\d.]+)px/g)].map(m => +m[1]));
    assert.ok(corners.length > 0, `для кнопок ${what} не задано кутів`);
    assert.ok(corners.every(r => r <= 4), `овальні кути кнопок ${what}: ` + corners.join(", "));
});
