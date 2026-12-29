// Запускає src/visual.ts у jsdom замість Power BI. Потрібні пакети typescript і jsdom (є в devDependencies).
const fs = require("node:fs"), path = require("node:path");
const ts = require("typescript"), { JSDOM } = require("jsdom");

const src = path.join(__dirname, "..", "src");
const cache = {};
const api = { default: {
    VisualUpdateType: { Data: 2, Resize: 4, ViewMode: 8, Style: 16, ResizeEnd: 32 },
    visuals: { FormattingComponent: { NumUpDown: "NumUpDown", ToggleSwitch: "ToggleSwitch" }, ValidatorType: { Min: 0, Max: 1 } }
}, __esModule: true };
function load(name) {
    if (name === "powerbi-visuals-api") return api;
    if (name.endsWith(".less")) return {};
    if (!name.startsWith(".")) return require(name);
    const file = path.join(src, path.basename(name) + ".ts");
    if (cache[file]) return cache[file].exports;
    // типи Power BI існують лише під час збірки, тому їхні псевдоніми прибираємо
    const code = fs.readFileSync(file, "utf8").replace(/^import \w+ = powerbi\..*$/gm, "").replace(/ implements IVisual /, " ");
    const module = cache[file] = { exports: {} };
    new Function("require", "module", "exports",
        ts.transpileModule(code, { compilerOptions: { target: "es2022", module: "commonjs", esModuleInterop: true } }).outputText)(load, module, module.exports);
    return module.exports;
}

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
if (!dom.window.crypto?.getRandomValues) Object.defineProperty(dom.window, "crypto", { value: globalThis.crypto });
const { Visual } = load("./visual");

const ROLES = ["messageId", "date", "time", "author", "type", "duration", "text"];
let id = 0;
/** Рядок таблиці messages у тому вигляді, у якому його віддає Power BI. */
const row = (when, author, type = "text", text = "привіт", duration = null, ...extra) => {
    const [d, t] = when.split(" "), [y, m, day] = d.split("-").map(Number), [h, min, s = 0] = t.split(":").map(Number);
    return [++id, new Date(y, m - 1, day).toISOString(), new Date(1899, 11, 30, h, min, s).toISOString(), author, type, duration, text, ...extra];
};

function create({ fetchMoreData = () => true, roles = ROLES } = {}) {
    const events = [];
    const note = name => () => { events.push(name); };
    const element = document.createElement("div");
    document.body.appendChild(element);
    const visual = new Visual({ element, host: { fetchMoreData,
        eventService: { renderingStarted: note("started"), renderingFinished: note("finished"), renderingFailed: note("failed") } } });
    const all = selector => [...element.querySelectorAll(selector)];
    return {
        visual, element, all, events,
        update(rows, { more = false, type = 2, settings } = {}) {
            visual.update({ type, viewport: { width: 1000, height: 640 }, dataViews: [{
                metadata: { segment: more ? {} : undefined, objects: settings && { settings } },
                table: { columns: roles.map(r => ({ roles: { [r]: true } })), rows } }] });
        },
        click(name) {
            const find = () => all("button").find(b => b.textContent === name);
            let button = find();
            // екран з іншої групи: спершу відкриваємо його групу
            for (const tab of all(".groups button")) { if (button) break; tab.onclick(); button = find(); }
            if (!button) throw new Error("немає кнопки " + name);
            button.onclick();
        },
        /** Назви всіх екранів, група за групою, як їх видно на кнопках. */
        screens() {
            const names = [];
            for (const tab of all(".groups button").map(b => b.textContent)) { this.click(tab); names.push(...all(".bar button").map(b => b.textContent)); }
            return names;
        },
        texts: (selector = "svg text") => all(selector).map(n => n.textContent),
        year: () => all(".years button.on")[0]?.textContent,
        tip(node) {
            node.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 5, clientY: 5 }));
            return [...visual.tooltip.childNodes].map(n => n.textContent);
        }
    };
}
module.exports = { create, row, ROLES, dom, api, load };
