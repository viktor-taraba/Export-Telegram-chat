import { test } from "node:test";
import assert from "node:assert/strict";
import harness from "./harness.cjs";
import * as S from "../src/stats.ts";
const { create, row, dom } = harness;

const day = text => Date.UTC(...text.split("-").map((n, i) => +n - (i === 1 ? 1 : 0))) / 864e5;
const message = (date, author = "A") => ({ id: 1, day: day(date), seconds: 36000, author, type: "text", duration: 0, text: "" });
const open = rows => { const v = create(); v.update(rows); v.click("Сердечко"); return v; };
const clean = v => assert.doesNotMatch(v.element.innerHTML, /NaN|undefined|Infinity/);
const press = node => node.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
const layers = v => v.all(".heart > .heart-layer").map(g => g.getAttribute("class"));

test("сердечко: дні, серія, місяці в межах даних", () => {
    const list = ["2026-01-02", "2026-01-03", "2026-01-03", "2026-01-04", "2026-01-06", "2026-03-01", "2026-03-02", "2025-12-31"].map(d => message(d));
    const facts = S.heartYear(list, 2026, [day("2025-12-31"), day("2026-03-10")]);
    assert.equal(facts.days, 69);                          // з 1 січня по 10 березня: далі даних немає
    assert.equal(facts.written, 6);
    assert.equal(facts.streak, 3);
    assert.deepEqual(facts.months.slice(0, 3), [5, 0, 2]);
    assert.equal(facts.busiest, 0);
    assert.equal(S.heartYear([], 2026, [day("2026-01-01"), day("2026-12-31")]).busiest, -1);
    assert.equal(S.heartYear(list, 2024, [day("2025-12-31"), day("2026-03-10")]).days, 0);
});
test("сердечко: місяці за рівності беруть раніший", () => {
    assert.equal(S.heartYear([message("2026-05-01"), message("2026-02-01")], 2026, [day("2026-01-01"), day("2026-12-31")]).busiest, 1);
});
test("екран сердечка: підпис, трохи цифр, 24 світлодіоди й підказки", () => {
    const v = open([row("2026-01-05 10:00", "A"), row("2026-01-06 10:00", "B"), row("2026-01-06 11:00", "A"), row("2026-02-10 10:00", "B")]), texts = v.texts();
    assert.ok(texts.includes("Хоч таке спаяне сердечко можу подарувати"));
    assert.ok(texts.includes("Писали 3 з 37 днів · найдовше без перерви 2 дні · найбалакучіший місяць січень"));
    assert.equal(v.all(".heart-body").length, 24);
    assert.deepEqual(v.tip(v.all(".heart-body")[1]), ["Січень: 3 повідомлення", "Світлодіод D2"]);
    assert.deepEqual(v.tip(v.all(".heart-body")[2]), ["Лютий: 1 повідомлення", "Світлодіод D3"]);
    clean(v);
});
test("екран сердечка: режими по черзі, вибраний, кнопка на платі", () => {
    const v = open([row("2026-01-05 10:00", "A"), row("2026-01-05 10:01", "B")]);
    assert.deepEqual(layers(v).map(c => c.split(" ")[1]), ["m-rainbow", "m-beat", "m-spark", "m-meet", "m-year"]);
    assert.ok(v.all("svg.heart")[0].getAttribute("class").includes("heart-auto"));
    assert.equal(v.all(".heart-layer.slotted").length, 5);
    assert.equal(v.all(".heart-layer.m-year .heart-led")[0].getAttribute("style").includes("--level:1.00"), true);         // січень — єдиний і найбалакучіший
    press(v.all(".heart-pick")[3]);          // картка «Іскри»: перша картка — «По черзі»
    assert.deepEqual(layers(v), ["heart-layer m-spark"]);
    assert.ok(!v.all("svg.heart")[0].getAttribute("class").includes("heart-auto"));
    assert.ok(v.texts().join(" ").includes("Світлодіоди спалахують навмання різними кольорами."));
    press(v.all(".heart-button")[0]);
    assert.deepEqual(layers(v), ["heart-layer m-meet"]);
    press(v.all(".heart-button")[0]); press(v.all(".heart-button")[0]);
    assert.deepEqual(layers(v), ["heart-layer m-rainbow"]);          // після «Року» знову перший
    press(v.all(".heart-pick")[0]);
    assert.equal(layers(v).length, 5);
    clean(v);
});
test("екран сердечка: назустріч біжать кольори авторів, ямка й кінчик білі", () => {
    const v = open([row("2026-01-05 10:00", "A"), row("2026-01-05 10:01", "B")]);
    const fills = v.all(".heart > .heart-layer.m-meet > circle.heart-led").map(c => c.getAttribute("fill"));
    assert.equal(fills.length, 24);
    assert.equal(fills[0], "#ffffff"); assert.equal(fills[12], "#ffffff");
    assert.equal(new Set(fills.slice(1, 12)).size, 1); assert.equal(new Set(fills.slice(13)).size, 1);
    assert.notEqual(fills[1], fills[13]);
    assert.ok(v.all(".heart > .heart-layer.m-meet > circle.heart-led").every((c, i) => c.getAttribute("style").includes(`--k:${Math.min(i, 24 - i)};`)));
});
test("екран сердечка: один автор, одне повідомлення, порожній рік", () => {
    clean(open([row("2026-03-05 10:00", "A")]));
    const old = create(); old.update([row("2025-03-05 10:00", "A"), row("2026-01-05 10:00", "C")]); old.click("Сердечко"); clean(old);
    assert.ok(old.texts().some(t => t.startsWith("Писали 1 з 5 днів")));
});
