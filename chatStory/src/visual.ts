"use strict";

import powerbi from "powerbi-visuals-api";
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import "./../style/visual.less";
import { Message, Day, clean, days, hours, hourCells, pingPong, median, REPLY_BUCKETS, weekGrid, liveDialogs, nights, Dialog, Bounds, bounds, covered, pickYear, length, NIGHT_END, ordered, traits, Trait, writing, talk, SPEECH, monthlyKinds, KINDS, dayEnds, mmss, mainAuthors, growth, ticks, LEAP, toDay, toSeconds, months, Month, VoiceDay, split, topEmojis, weeks, journey, voiceDays, evenings, EVENING_START, receipt, Week, DAY_PARTS, dayPart, around, likeness, habits, Habit, mornings, Morning, MORNINGS, NECK_AND_NECK, HABIT_MESSAGES, HABIT_DAYS, forecast, FORECAST_DAYS, FORECAST_MESSAGES, Target, yearOf, monthDay, dayIn, span, discharge, FEW_TALKS, heartYear, answers, PIECES, ANSWERS, FEW_ANSWERS, joints, Joint, petDays, longestRun, PET_FULL, PET_HUNGRY, tales, TALE_MESSAGES, ahead, danceWeeks, heard, Heard, listened, TOP_SPEED, FEW_VOICES, glows, Glow, GLOW_STEP, GLOW_FEW, shouts, mirrors, Mirror, lastWords, textLengths, Found, FEW_TEXTS, TALK_GAP, joined, Shared, FEW_EMOJI, races, TYPING, FEW_TURNS, reactions, TriggerKind, SHORT_TEXT, LONG_TEXT, SERIES, yearBoard, YearRow, YearMark, geology, Era, EraMark, ERA_MONTHS, drift, DRIFT_FEW, restraint, lasting, prouder, impressions, HOLD_FROM, HOLD_TO, FEW_HOLDS, FEW_DAYS, posted, delivered, MILESTONES, POST_DAYS, POST_START, dances, Dance, DANCES, MONTH_TALKS, partOf, programme, moonTide, MOON_MONTH, MOON_NIGHTS, MOON_SHIFTS, cellar, Potion, Brew, FEW_BREWS, BREW_SURE, bestiary, Beast, Sighting, economy, ECONOMY_DAYS, mugs, Pour, differs, FEW_POURS, cathedral, FEW_WORDS, spiral, Season, RITE_YEARS, RITE_LIFT, RITE_FEW, talkPace, PACE_FEW, silences, Hush, HushLane, HUSH_TOP, readReactions, wordless, WORDLESS, FEW_REACTIONS, meanings, FEW_MEANING, FEW_ON_TYPE, reactionSpeed, LATE_REACTION, FEW_FASTEST } from "./stats";
import { MEMBERS, SHORT_VOICE, TERSE, casting, Casting, Proof } from "./bts";
import { LANDS, WIDTH, COUNTRY, conquest, level, outline, CITIES, City, LAP, LEGS, CRUISE, whereabouts, bend } from "./germany";
import { FIGURES, Figure } from "./beasts";
import { TREE, baubleScale, branch, places, star } from "./tree";

const NS = "http://www.w3.org/2000/svg";
const COLORS = ["#d9605a", "#3f8fe0"];
const INKS = ["#a8403b", "#2a5f9e", "#5d6470"];     // ті самі автори й решта людей, але на світлому папері
const EVEN = "#c9a24a";
const NOW = "#f2c66b";          // вибраний рік, як на кнопці року
const OTHERS = "#aab8cc";      // повідомлення всіх, крім двох головних авторів
const MONTHS = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];
const MONTHS_LONG = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const MONTHS_OF = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
const ROLES = ["messageId", "date", "time", "author", "type", "duration", "text"];
const OPTIONAL = ["forwarded", "sticker", "reactions"];     // без цих полів візуал теж працює
type SettingName = "liveGap" | "pauseHours" | "pageChars";
const SETTINGS: { name: SettingName; title: string; fallback: number; min: number; max: number }[] = [
    { name: "liveGap", title: "Живий діалог: пауза, хв", fallback: 5, min: 1, max: 60 },
    { name: "pauseHours", title: "Нова розмова після паузи, год", fallback: 6, min: 1, max: 48 },
    { name: "pageChars", title: "Символів на сторінці книги", fallback: 1800, min: 500, max: 5000 }
];
const SWAP = "Поміняти кольори авторів місцями";
const MAKING = "Як розроблявся візуал";
const JSON_SCREEN = "Експорт JSON";          // технічний екран про result.json і скрипт експорту
const GLOBE = "Куля";
const HUSH = "Без голосових";          // екран про весь чат, хоч і в групі SQL: кнопок року немає          // на кнопці ще й рік прогнозу: «Куля на 2027 рік»
const SCREENS = ["Сніжний календар", "Ялинка", "Годинник", "Кільце року", "Роза вітрів", "Голосові", "Пінг-понг",
    "Книга", "Текст чи голос", "Ранок і ніч", "Ритм тижня", "Живий діалог", "Безсонні ночі", "Зоряне небо", "Річка розмови", "Рік до року", "Салют року", "Тост року", "Гірлянда емодзі", "Мандрівка роком", "Зимові гори", "Платівка голосових", GLOBE, "Північне сяйво", "Чек року", "Гори в тумані", "Озеро", "Метеорний дощ", "Дві галактики", "Годинник із зозулею", "Осцилограф", "Сердечко", "LED-матриця", "Паяння", "Землі Німеччини", "Дорога Німеччиною", "Економічне диво", "Маскрюг", "Кельнський собор", "Чатик", "Телефон", "Диско-куля", "Недослухані голосові", "Сяйво типів", "Консоль запитів", "JOIN емодзі", "Одночасний запис", "Тригери", HUSH, "Табло років", "Геологія чату", "Хто на кого став схожий", "Спіраль років", "Часто чи довго", "BTS", "Гордість і упередження", "Поштою 1813 року", "Бал розмов", "Повня", "Зілля довгої розмови", "Бестіарій", "Чомучка", "Спогад", "Цей день", "Повідомлення", MAKING, JSON_SCREEN, "Реакція замість слів", "Мова реакцій", "Секундомір реакцій"];
/** «Як розроблявся візуал»: перші випуски вже не зміняться. Останній — цей, його екрани рахує код, а решту чисел звіряє тест making.test.mjs. */
const VERSION = "1.111", REPO = "https://github.com/viktor-taraba/Export-Telegram-chat";
const RELEASES: { version: string; when: string; screens: number; note: string }[] = [
    { version: "1.0", when: "9 гру", screens: 5, note: "Перші: Ялинка, Годинник, Кільце року, Голосові, Нагороди" },
    { version: "1.13", when: "10 гру", screens: 16, note: "За добу додалися календар, книга, ритм тижня та інші" },
    { version: "1.18", when: "25 гру", screens: 17, note: "Додалися Роза вітрів і автотести" },
    { version: "1.26", when: "26 гру", screens: 23, note: "Зоряне небо, річка, салют, тост, гірлянда" },
    { version: "1.60", when: "28 гру", screens: 44, note: "Гори, озеро, галактики, зозуля, Німеччина й цей екран" },
    { version: VERSION, when: "зараз", screens: SCREENS.length, note: "SQL, BTS, Джейн Остін, чари й реакції" }
];
/** «Експорт JSON»: що знає візуал про отримані рядки, для підказок. Додаткового поля немає — null. */
interface JsonFacts { rows: number; kinds: [string, number][]; forwarded: number | null; stickers: number | null; reactions: number | null; timed: number }
const SCRIPT = REPO + "/blob/main/tg_to_powerbi.py";
const n = (value: number): string => value.toLocaleString("uk-UA");
const absent = "Поле не додано у візуал, тому порахувати не можу.";
/** Поля одного повідомлення в result.json (з різних повідомлень разом), як їх пише Telegram Desktop. kept — скрипт їх переносить, sign — лише розпізнає за ними тип. */
const JSON_FIELDS: { key: string; value: string; kept: boolean | "sign"; tip: (f: JsonFacts) => string[] }[] = [
    { key: "id", value: "4812", kept: true, tip: () => ["Номер повідомлення в чаті.", "Стає колонкою message_id у всіх чотирьох таблицях."] },
    { key: "type", value: "\"message\"", kept: true, tip: () => ["message — звичайне повідомлення, service — службове (дзвінок, закріплення).", "Для службових скрипт бере назву дії з поля action, наприклад phone_call."] },
    { key: "date", value: "\"2026-03-14T21:07:33\"", kept: true, tip: () => ["Дата й час одним рядком.", "Скрипт ділить його по літері T на колонки date і time."] },
    { key: "date_unixtime", value: "\"1773515253\"", kept: false, tip: () => ["Той самий момент у секундах від 1970 року.", "Скрипт його не бере: досить поля date."] },
    { key: "edited", value: "\"2026-03-14T21:09:02\"", kept: false, tip: () => ["Коли повідомлення востаннє редагували.", "Скрипт його не бере. Попереднього тексту в експорті немає взагалі."] },
    { key: "from", value: "\"Оля\"", kept: true, tip: () => ["Ім'я автора, як воно було підписане в Telegram.", "Стає колонкою author. У службових повідомлень ім'я в полі actor."] },
    { key: "from_id", value: "\"user12345\"", kept: false, tip: () => ["Внутрішній номер автора в Telegram.", "Скрипт його не бере: автор розпізнається за іменем."] },
    { key: "reply_to_message_id", value: "4810", kept: false, tip: () => ["На яке повідомлення це відповідь.", "Скрипт його не бере."] },
    { key: "forwarded_from", value: "\"Тарас\"", kept: true, tip: f => ["Звідки переслано. Саме ім'я скрипт не зберігає,", "лише позначку: is_forwarded = 1, інакше 0.", f.forwarded === null ? absent : `Пересланих у даних візуалу: ${n(f.forwarded)}`] },
    { key: "media_type", value: "\"voice_message\"", kept: true, tip: () => ["Вид вкладення: голосове, кружечок, стікер, GIF, відео, аудіо.", "Стає колонкою type."] },
    { key: "photo", value: "\"photos/p_7.jpg\"", kept: "sign", tip: () => ["Шлях до фото в папці експорту, якщо файли теж завантажено.", "Скрипт бачить лише, що фото є, і пише type = photo. Сам шлях не зберігає. Так само з полем file."] },
    { key: "duration_seconds", value: "14", kept: true, tip: f => ["Тривалість у секундах.", "Скрипт бере її лише для голосових, кружечків, відео й дзвінків.", `Рядків із тривалістю в даних візуалу: ${n(f.timed)}`] },
    { key: "sticker_emoji", value: "\"🙂\"", kept: true, tip: f => ["Емодзі, до якого прив'язаний стікер.", "Стає колонкою sticker_emoji і рядком у emojis.", f.stickers === null ? absent : `Стікерів з емодзі в даних візуалу: ${n(f.stickers)}`] },
    { key: "text", value: "[\"див. \", {…}]", kept: true, tip: () => ["Текст: рядок або список шматків, де посилання й жирний шрифт — окремі об'єкти.", "Скрипт склеює шматки й замінює перенесення рядків пробілами."] },
    { key: "text_entities", value: "[{…}]", kept: true, tip: () => ["Той самий текст, розбитий на шматки з позначкою виду: link, mention, phone…", "З нього скрипт бере слова, пропускаючи посилання, пошту, телефони й згадки."] },
    { key: "reactions", value: "[{…}]", kept: true, tip: f => ["Реакції: емодзі, кількість і хто відреагував останнім (recent).", "Стають таблицею reactions і колонкою reactions у messages.", f.reactions === null ? absent : `Реакцій у даних візуалу: ${n(f.reactions)}`] }
];
const SCRIPT_STEPS: { name: string; text: string; tip: (f: JsonFacts) => string[] }[] = [
    { name: "Читає файл", text: "UTF-8, перевіряє цілість", tip: () => ["Файл має бути експортом одного чату, зі списком messages.", "Якщо початок файлу відрізано і лишився сам список повідомлень, скрипт прочитає й так.", "Порожній чи пошкоджений файл: скрипт пише, у якому рядку помилка."] },
    { name: "Тип повідомлення", text: "media_type, photo, file…", tip: f => ["Спершу media_type, потім photo, file, poll, location, contact, game.", "Без жодного з них: text, якщо є текст, інакше unknown.",
        "Найчастіші типи в даних візуалу: " + f.kinds.slice(0, 3).map(([kind, many]) => `${kind} ${n(many)}`).join(", ")] },
    { name: "Дата й час", text: "date ділиться по T", tip: () => ["2026-03-14T21:07:33 стає датою 2026-03-14 і часом 21:07:33.", "Часовий пояс не змінюється: як записав Telegram, так і лишається."] },
    { name: "Текст", text: "одним рядком", tip: () => ["Шматки тексту склеюються, перенесення рядків стають пробілами,", "бо інакше Power BI ламає рядки CSV."] },
    { name: "Емодзі", text: "❤ і ❤️ — одне", tip: () => ["Telegram пише деякі емодзі то з невидимим знаком U+FE0F, то без нього.", "Скрипт записує їх однаково. Набір емодзі той самий, що й у візуалі."] },
    { name: "Слова", text: "без посилань і згадок", tip: () => ["Без посилань, пошти, телефонів, @згадок і команд ботів.", "Малими літерами, апостроф завжди '. Слова будь-якою мовою: і українські, і російські."] },
    { name: "Реакції", text: "рядок на кожну", tip: () => ["Одна реакція — один рядок. Якщо Telegram не вказав, хто відреагував,", "автор, дата й час порожні. Платна реакція — paid, власний емодзі — custom.", "Ті самі реакції однією клітинкою: колонка reactions у messages."] }
];
const CSV_TABLES: { name: string; columns: string; use: string; tip: (f: JsonFacts) => string[] }[] = [
    { name: "messages", columns: "message_id, date, time, author, type, duration_seconds, text, is_forwarded, sticker_emoji, reactions", use: "бере візуал",
        tip: f => ["Рядок на повідомлення. Саме цю таблицю бере візуал:", "7 полів обов'язкові, is_forwarded, sticker_emoji і reactions — за бажанням.", `Зараз візуал отримав рядків: ${n(f.rows)}`] },
    { name: "reactions", columns: "message_id, date, time, author, reaction", use: "візуал бере з messages", tip: () => ["Рядок на реакцію. Дата й автор — того, хто відреагував.", "Візуал цієї таблиці не бере: ті самі реакції", "приходять колонкою reactions у messages."] },
    { name: "emojis", columns: "message_id, date, time, author, emoji", use: "візуал рахує сам з text", tip: () => ["Рядок на емодзі з тексту чи стікера.", "Візуал цієї таблиці не бере: емодзі він знаходить у text і sticker_emoji сам, тим самим набором."] },
    { name: "words", columns: "message_id, date, time, author, word", use: "візуал рахує сам з text", tip: () => ["Рядок на слово. Для звітів Power BI без візуалу.", "Візуал ділить text на слова сам."] }
];
const EXPORT_LACKS: [string, string[]][] = [
    ["хто й коли прочитав", ["Позначок про прочитання Telegram в експорт не пише."]],
    ["видалені повідомлення", ["В експорт потрапляє лише те, що лишилося в чаті на момент експорту."]],
    ["текст до редагування", ["Є лише остання версія й час редагування (edited)."]],
    ["самі фото й голосові", ["Файли лежать у папках поруч із result.json, якщо їх завантажили.", "У JSON — лише шлях до файлу, тож скрипт знає тільки тип і тривалість."]]
];
const SCRIPT_DROPS: [string, string[]][] = [
    ["на що відповідали", ["Поле reply_to_message_id скрипт не переносить."]],
    ["коли редагували", ["Поле edited скрипт не переносить."]],
    ["номери авторів", ["from_id не переноситься: автор — за іменем."]],
    ["шляхи до файлів", ["Поля photo і file скрипт бере лише як ознаку типу.", "Самих шляхів у таблицях немає."]],
    ["питання опитувань", ["Для опитування лишається тип poll, без питання й варіантів."]],
    ["ім'я, звідки переслано", ["Лишається тільки позначка is_forwarded."]]
];
const ROWS_AT_ONCE = 30000, CODE_LINES = 3000, AUTOTESTS = 170;          // порція рядків; рядків коду й тестів щонайменше стільки
/** «Книга»: приємні слова, що самі пишуться довкола неї. Рядок — одне місце на екрані, слова в ньому змінюють одне одного. */
const KIND_WORDS = [
    ["жили-були", "усмішка", "затишок"], ["разом", "обійми", "далі буде…"],
    ["ніжність", "розділ про нас", "мрія"], ["диво", "тепло", "улюблена сторінка"],
    ["турбота", "натхнення", "читати до ранку"], ["радість", "наша історія", "світло"],
    ["поруч", "казка", "щастя"], ["довіра", "пригода", "між рядків"]
];
const WORD_CYCLE = 36, LETTER = 0.68, WORD_INKS = ["#f0d9a0", "#f6ecd6", "#efb8b0"];      // секунд на все коло слів; ширина літери в розмірах шрифту, із запасом
const KIND_COLORS = ["#3987e5", "#c98500", "#9085e9", "#199e70", "#6b7a90"];
const RIDGES: [string, string][] = [["#8f7fd8", "#4b4585"], ["#d98aa6", "#7a4d74"], ["#5fb7b5", "#2c6277"], ["#4d86cc", "#1d3a66"]];     // гребінь і підніжжя кожної частини доби
const MIST_REACH = 10;          // «Гори в тумані»: стільки днів до і після входить у висоту
const SHORES: [string, string, string][] = [["#ffc2a8", "#e8736c", "#5b2b4a"], ["#a8d8ff", "#5aa2ee", "#1f3f74"]];     // від гребеня до води: берег першого автора й відображення другого
const GALAXY_STARS = 6000;          // «Дві галактики»: стільки зірок в одній галактиці щонайбільше
const LAND_YEARS = ["#7fd0ff", "#b68cea", "#f2c66b", "#8fd6a0", "#f2925f", "#e27aa6"];      // «Землі Німеччини»: колір року, коли землю заповнено
const LAKE_REACH = 2;          // «Озеро»: стільки днів до і після згладжує лінію
const POURS = ["За кількістю повідомлень", "За тривалістю голосових", "Текст і голос разом"];      // «Тост року»: що показує рівень у келиху
const TYPES: Record<string, [string, string, string]> = {   // емодзі, назва, колір
    text: ["💬", "Текст", "#3987e5"], voice_message: ["🎙️", "Голосове", "#c98500"],
    sticker: ["🧩", "Стікер", "#9085e9"], photo: ["🖼️", "Фото", "#199e70"],
    video_message: ["📹", "Кружечок", "#d55181"], video_file: ["🎬", "Відео", "#d95926"],
    animation: ["🎞️", "GIF", "#2aa9b8"], audio_file: ["🎵", "Аудіо", "#a3a13a"],
    file: ["📎", "Файл", "#8c9bb0"], poll: ["📊", "Опитування", "#8c9bb0"],
    location: ["📍", "Локація", "#e66767"], contact: ["👤", "Контакт", "#8c9bb0"],
    phone_call: ["📞", "Дзвінок", "#5aa83a"], game: ["🎮", "Гра", "#8c9bb0"],
    invoice: ["🧾", "Рахунок", "#8c9bb0"], giveaway: ["🎁", "Розіграш", "#8c9bb0"],
    unknown: ["❔", "Невідоме", "#8c9bb0"]
};
/** «Сердечко»: назва, клас шару, що робить режим. Порядок той самий, що в CSS (heart-slot). */
const HEART_MODES: [string, string, string][] = [
    ["Веселка", "rainbow", "Кольори веселки біжать по колу."], ["Серцебиття", "beat", "Подвійний удар, хвиля йде від середини назовні."],
    ["Іскри", "spark", "Світлодіоди спалахують навмання різними кольорами."], ["Назустріч", "meet", "Два вогники кольорів авторів біжать від ямки до кінчика."],
    ["Рік", "year", "Пара світлодіодів — місяць, що більше писали, то яскравіше."]
];
const HEART_CAPTION = "Хоч таке спаяне сердечко можу подарувати", HEART_LEDS = 24, HEART_TURN = 8, HEART_RED = "#ff4f7a", HEART_GOLD = "#ffc94d";
/** Точка контуру сердечка: turn 0 — ямка вгорі, далі за годинниковою стрілкою; s — масштаб (ширина 32·s). */
const heartPoint = (turn: number, cx: number, cy: number, s: number): [number, number] => {
    const t = turn * 2 * Math.PI;
    return [cx + s * 16 * Math.sin(t) ** 3, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
};
/** n точок, рівномірно розставлених по довжині контуру, перша в ямці вгорі. */
const heartRing = (n: number, cx: number, cy: number, s: number): [number, number][] => {
    const fine = Array.from({ length: 1201 }, (_, k) => heartPoint(k / 1200, cx, cy, s)), length = [0];
    for (let k = 1; k < fine.length; k++) length.push(length[k - 1] + Math.hypot(fine[k][0] - fine[k - 1][0], fine[k][1] - fine[k - 1][1]));
    const total = length[length.length - 1];
    let j = 0;
    return Array.from({ length: n }, (_, i) => { while (length[j + 1] < total * i / n) j++; return fine[j]; });
};
const FORWARDED = "↪ переслане";
const PAGE_SIZE = 100;
type DateMode = "between" | "day" | "from" | "to";
const DATE_MODES: [DateMode, string][] = [["between", "Період"], ["day", "Один день"], ["from", "З дати"], ["to", "По дату"]];
/** Рожеві екрани: фарбуються разом із кнопками. rosy — світлий, plum — темний, violet — фіолетовий, cellar — темно-коричневий; решта екранів сині. */
const PINK: Record<string, string> = { "Чатик": "rosy", "Телефон": "plum", "Диско-куля": "plum", "BTS": "violet", "Зілля довгої розмови": "cellar" };
const ROSE = ["#ff86b0", "#a9b8ff"];           // двоє авторів на темно-рожевому тлі
const PET_MOODS: [string, string, string][] = [["ситий", "#f0588f", "ситий"], ["нормально", "#ffa9c5", "не голодний"], ["голодний", "#8593e6", "голодний"]];      // підпис, колір, у підказці
/** «Чатик»: власний звірок із квадратиків. D — контур, L — тіло, G — листочок, W — блиск, P — щічки, K — очі, R — рот, B — сльоза. */
const PET_BODY = ["..............GG....", "...........GGGG.....", "..........GGG.......", "..........G.........", "......DDDDDDDDD.....", "....DDLLLLLLLLLDD...", "...DLLLLLLLLLLLLLD..", "..DLLWWLLLLLLLLLLLD.",
    "..DLLWLLLLLLLLLLLLD.", ".DLLLLLLLLLLLLLLLLLD", ".DLLLLLLLLLLLLLLLLLD", ".DLLLLLLLLLLLLLLLLLD", ".DLLLLLLLLLLLLLLLLLD", ".DLLLLLLLLLLLLLLLLLD", ".DDLLLLLLLLLLLLLLLDD", ".DLDLLLLLLLLLLLLLDLD", "..D.DLLLLLLLLLLLLDD.", "....DDLLLDDDLLLDD...", "......DDD...DDD....."];
const PET_FACE_ROW = 9, PET_FACES = [
    ["......KK.....KK.....", "......KK.....KK.....", "...PP.KK..K..KK.PP..", "...PP....KKK....PP..", ".........RRR........", "..........R........."],
    ["......KK.....KK.....", "......KK.....KK.....", "...PP.KK.....KK.PP..", "...PP...........PP..", ".........KKK........"],
    [".....K.........K....", "......KK.....KK.....", "......KK.....KK.....", "......BB............", "......BB..KK........", ".........K..K......."]];
const PET_INKS: Record<string, string> = { D: "#a02a62", L: "#ff9dbf", G: "#4f9f69", W: "#ffffff", P: "#ff5f96", K: "#4a1434", R: "#e0356f", B: "#6aa8f0" };
/** «Диско-куля»: колір скельця від темного (0) до майже білого (1). */
const rosy = (share: number): string => {
    const scale = [[84, 28, 80], [141, 42, 110], [224, 69, 140], [255, 147, 187], [255, 240, 246]], at = Math.max(0, Math.min(1, share)) * 4, i = Math.min(3, Math.floor(at));
    return "#" + scale[i].map((from, k) => Math.round(from + (scale[i + 1][k] - from) * (at - i)).toString(16).padStart(2, "0")).join("");
};
const GLOW_NAMES: Record<string, [string, string]> = {          // «Сяйво типів»: назва в множині й світліший відтінок кольору з TYPES
    voice_message: ["Голосові", "#f2b04c"], photo: ["Фото", "#54dba4"], sticker: ["Стікери", "#b9acff"],
    video_message: ["Кружечки", "#ff92bb"], animation: ["GIF", "#66dce8"], file: ["Файли", "#c0cde0"]
};
/** Екрани в стилі SQL: на які частини розбити рядок запиту, щоб розфарбувати їх. */
const SQL_PARTS = /--.*|N?'[^']*'|\[[^\]]*\]|[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu;
const SQL_WORDS = new Set("SELECT FROM JOIN FULL INNER LEFT RIGHT ON AND OR WHERE GROUP BY ORDER DESC AS WITH HAVING OVER CREATE TRIGGER AFTER INSERT IF LIKE IS NULL COLLATE BEGIN COMMIT".split(" "));
const SQL_CALLS = new Set("COUNT AVG CAST YEAR LEN UPPER LOWER DATEPART DATEDIFF LEAD COALESCE IIF MIN MAX SUM".split(" "));
const FILES: [string, string][] = [["капслок", "хто пише великими"], ["дзеркальний_час", "о 11:11 і 22:22"], ["останнє_слово", "чим закінчуються розмови"], ["найдовші_тексти", "о котрій пишуть довше"]];
const JOINS = ["FULL JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN"];          // «JOIN емодзі»: кнопки
/** «Тригери»: умова в коді, підпис під нею і на що відповідають у заголовку. */
const TRIGGER_NAMES: Record<TriggerKind, [string, string, string]> = {
    question: ["text LIKE '%?%'", "запитання", "запитання"], shout: ["text LIKE '%!%'", "знак оклику", "оклик"], emoji: ["text LIKE '%😂%'", "текст з емодзі", "емодзі"],
    photo: ["type = 'photo'", "фото", "фото"], voice: ["type = 'voice_message'", "голосове", "голосове"], circle: ["type = 'video_message'", "кружечок", "кружечок"],
    sticker: ["type = 'sticker'", "стікер", "стікер"], animation: ["type = 'animation'", "GIF", "GIF"], link: ["text LIKE '%http%'", "посилання", "посилання"],
    short: [`LEN(text) <= ${SHORT_TEXT}`, `коротке, до ${SHORT_TEXT} символів`, "коротке повідомлення"], long: [`LEN(text) > ${LONG_TEXT}`, `довге, понад ${LONG_TEXT} символів`, "довгий текст"],
    series: [`COUNT(*) >= ${SERIES} -- поспіль`, "три поспіль і більше", "кілька повідомлень поспіль"]
};
const EVIDENT = 1.1;          // «Тригери»: менша різниця зі звичайним часом у заголовок не потрапляє
const WHOLE = ["Табло років", "Геологія чату", "Хто на кого став схожий", "Спіраль років", "Часто чи довго"];          // екрани про весь чат: року на них не вибирають
/** Групи екранів: кнопки видно лише для групи вибраного екрана. Кожен екран рівно в одній групі (перевіряє groups.test.mjs). */
const GROUPS: [string, string[]][] = [
    ["Новорічні", ["Сніжний календар", "Ялинка", "Салют року", "Тост року", "Гірлянда емодзі", "Зимові гори", GLOBE, "Чек року"]],
    ["Ритм і час", ["Годинник", "Кільце року", "Роза вітрів", "Ранок і ніч", "Ритм тижня", "Безсонні ночі", "Годинник із зозулею", "Мандрівка роком", "Рік до року"]],
    ["Як ми говоримо", ["Пінг-понг", "Живий діалог", "Текст чи голос", "Голосові", "Платівка голосових", "Недослухані голосові", "Сяйво типів", "Чомучка", "Реакція замість слів", "Мова реакцій", "Секундомір реакцій"]],
    ["Небо й природа", ["Зоряне небо", "Північне сяйво", "Метеорний дощ", "Дві галактики", "Гори в тумані", "Озеро", "Річка розмови"]],
    ["Книги й чари", ["Книга", "Гордість і упередження", "Поштою 1813 року", "Бал розмов", "Повня", "Зілля довгої розмови", "Бестіарій"]],
    ["Рожеві", ["Чатик", "Телефон", "Диско-куля", "BTS"]],
    ["Електрика", ["Осцилограф", "Сердечко", "LED-матриця", "Паяння"]],
    ["Німеччина", ["Землі Німеччини", "Дорога Німеччиною", "Економічне диво", "Маскрюг", "Кельнський собор"]],
    ["SQL", ["Консоль запитів", "JOIN емодзі", "Одночасний запис", "Тригери", HUSH]],
    ["Усі роки", WHOLE],
    ["Пошук і довідка", ["Спогад", "Цей день", "Повідомлення", MAKING, JSON_SCREEN]]
];
const groupOf = (screen: string): string => (GROUPS.find(([, names]) => names.includes(screen)) || GROUPS[0])[0];
const BOARD_HEADS = ["Рік", "Повідомлень", "На день", "Голосом", "Відповідь", "Ночі", "Чим вирізняється"];
/** «Табло років»: прикмета, коли показник найбільший і коли найменший, та сам показник у підказці. */
const YEAR_TAGS: Record<YearMark, [string, string, string]> = {
    rate: ["найжвавіший", "найтихіший", "повідомлень на день"], length: ["довгі тексти", "короткі фрази", "звичайний текст"],
    voice: ["рік голосових", "", "голосових"], voices: ["не затикаються", "", "голосових за рік"], photo: ["рік фото", "", "фото"], sticker: ["рік стікерів", "", "стікерів і GIF"],
    night: ["совиний рік", "", "після 22:00 і до 05:00"], reply: ["без поспіху", "блискавичний", "звичайна відповідь"]
};
/** «Геологія чату»: назва епохи й колір шару, коли риса сильніша, ніж зазвичай, і коли слабша. Порожня назва — за цим не називаємо. */
const ERA_NAMES: Record<EraMark, [[string, string], [string, string]]> = {
    rate: [["Балакозой", "#8d5fa8"], ["Тихозой", "#69717f"]], length: [["Листозой", "#8a5a47"], ["Стислозой", "#5c7f96"]],
    voice: [["Голосозой", "#437a6e"], ["", ""]], photo: [["Фотозой", "#a8693f"], ["", ""]], sticker: [["Стікерозой", "#a07a35"], ["", ""]],
    night: [["Совозой", "#3d4a8c"], ["", ""]], morning: [["Ранкозой", "#b8854f"], ["", ""]], reply: [["Паузозой", "#7a7156"], ["Блискозой", "#a0504f"]]
};
const ERA_WORDS: Record<EraMark, string> = {          // риса епохи словами: спершу число
    rate: "повідомлень на день", length: "знаків у звичайному тексті", voice: "голосових", photo: "фото", sticker: "стікерів і GIF",
    night: "повідомлень після 22:00", morning: "повідомлень зранку", reply: "на звичайну відповідь"
};
const SOIL = "#6f6a5c";          // шар без виразної прикмети
const AURORAS: [string, string, string][] = [["#ff9d94", "#ff6fae", "#ff8a80"], ["#7fc0ff", "#5b86ff", "#58e6c4"]];          // світло двох авторів: лінія, верх завіси, низ завіси
const HABIT_NAMES = ["Довжина тексту", "Голосові", "Стікери та GIF", "Текст із емодзі", "Поспіль", "Час відповіді"];          // «Хто на кого став схожий», порядок як у HABITS
const HABIT_NOTES = ["Скільки знаків у звичайному тексті, без посилань", "Частка серед усіх повідомлень людини", "Частка серед усіх повідомлень людини", "Частка текстів, у яких є емодзі",
    "Скільки повідомлень людина пише за раз", "Скільки минає до звичайної відповіді"];
const DANCE_HOW = ["швидко й по черзі", "повільно й по черзі", "швидко, грає хтось один", "повільно, говорить хтось один"];          // «Бал розмов»
const DANCE_GLOW = ["#ffd68a", "#9fd6c2", "#ff9f9a", "#c3b4f2"], DANCE_INK = ["#8a5a00", "#1f6650", "#a8332f", "#5a45a3"];          // на темній залі й на папері
/** «Зілля довгої розмови»: складник → назва, «розмова, що почалася …», колір зілля, знак на флаконі. */
const POTIONS: Record<Brew, [string, string, string, string]> = {
    ask: ["Питання", "з питання", "#cf9330", "M-5 -5A5 5 0 1 1 2 1Q0 2 0 5M0 9h0"], voice: ["Голосове", "з голосового", "#b0442f", "M-9 -2V2M-4.5 -6V6M0 -9V9M4.5 -6V6M9 -2V2"],
    photo: ["Фото, відео", "з фото чи відео", "#4a8790", "M-9 -6H9V7H-9ZM-3 0.5A3 3 0 1 0 3 0.5A3 3 0 1 0 -3 0.5"], sticker: ["Стікер, GIF", "зі стікера чи GIF", "#92598b", "M-8 0A8 8 0 1 0 8 0A8 8 0 1 0 -8 0M-3 -2h0M3 -2h0M-4 2.5Q0 6 4 2.5"],
    link: ["Посилання", "з посилання", "#6076aa", "M-2 3L-5 6A4 4 0 0 1 -10 1L-5 -3M2 -3L5 -6A4 4 0 0 1 10 -1L5 3M-3 3L3 -3"], evening: ["Після 21:00", "після 21:00", "#46529a", "M3 -8.5A8.5 8.5 0 1 0 3 8.5A6.6 6.6 0 1 1 3 -8.5"],
    morning: ["До 9:00", "зранку, до 9:00", "#b8a44c", "M-10 5H10M-5 5A5 5 0 0 1 5 5M0 -8V-4M-8 -4L-5 -1M8 -4L5 -1"], weekend: ["Вихідний", "у вихідний", "#5c8549", "M0 9V-8M0 -1Q-8 -1 -8 -8Q0 -8 0 -1M0 3Q8 3 8 -4Q0 -4 0 3"]
};
/** «Бестіарій»: назва істоти, коротко на картці й докладно в підказці. */
const BEAST_CARDS: Record<Beast, [string, string, string]> = {
    echo: ["Відлунь", "Відповідь тим самим форматом", "Голосове на голосове, стікер на стікер, фото на фото — до 10 хвилин"],
    night: ["Недоспань", "Пише з першої до п'ятої ночі", "Повідомлення між 01:00 і 05:00"],
    wake: ["Будило", "Пише першим після 8 годин тиші", "Перше повідомлення після щонайменше 8 годин, коли ніхто не писав"],
    flood: ["Ревун", "П'ять і більше повідомлень поспіль", "5 повідомлень підряд від однієї людини, кожне до хвилини після попереднього"],
    long: ["Довгосув", "Довгі голосові й тексти", "Голосове від 2 хвилин або власний текст від 500 знаків"],
    cross: ["Перехрестень", "Обоє пишуть водночас", "Повідомлення обох із різницею до 10 секунд: розминулися в дорозі"]
};
const ECHO_KINDS: Record<string, string> = { voice_message: "голосових", video_message: "кружечків", sticker: "стікерів", photo: "фото", animation: "GIF", video_file: "відео", file: "файлів", audio_file: "аудіо" };
const BEAST_QUOTE = "«Silver for Monsters, Steel for Humans» — Відьмак 3";
const PACE_COLORS = ["#7fb0e8", "#8fd0b0", "#d9c26a", "#9aa2b5", "#c58fe0", "#f29a7a", "#7fd3e0", "#e6a3c2"];          // «Часто чи довго»: кольори років по черзі
const QUIET_BOTH = "#a58be0";          // «Без голосових»: смужка «разом», між кольорами двох авторів
/** «Без голосових»: запит «острови й прогалини». Номер острова росте з кожним днем, де було голосове, тож дні без голосових між ними мають однаковий номер. */
const QUIET_SQL = ["WITH d AS (", " SELECT date, COUNT(*) AS n,", "  MAX(IIF(type =", "   'voice_message', 1, 0))", "   AS голос", " FROM messages", " GROUP BY date),",
    "g AS (SELECT *, SUM(голос)", " OVER (ORDER BY date)", " AS острів FROM d)", "SELECT MIN(date) AS з,", " MAX(date) AS по,", " COUNT(*) AS днів,", " SUM(n) AS повідомлень",
    "FROM g WHERE голос = 0", "GROUP BY острів", "ORDER BY днів DESC;"];
/** Екрани реакцій: на що відреагували, коротко під стовпчиком і з прийменником. */
const REACTION_SHORT: Record<string, string> = { text: "текст", voice_message: "голос", photo: "фото", sticker: "стікер", animation: "GIF", video_message: "кружок", video_file: "відео" };
const REACTION_ONE: Record<string, string> = { text: "текст", voice_message: "голосове", photo: "фото", sticker: "стікер", animation: "GIF", video_message: "кружечок", video_file: "відео" };
const REACTION_ON: Record<string, string> = { text: "на текст", voice_message: "на голосові", photo: "на фото", sticker: "на стікери", animation: "на GIF", video_message: "на кружечки", video_file: "на відео" };
/** Як показати реакцію: платна — ⭐, власний емодзі Telegram — ✨; назва для підказки. */
const reactionFace = (emoji: string): string => emoji === "paid" ? "⭐" : emoji === "custom" ? "✨" : emoji;
const reactionName = (emoji: string): string => emoji === "paid" ? "платна реакція" : emoji === "custom" ? "власний емодзі" : emoji;
const GRIP = 14;                // пікселів від центра повзунка, у межах яких його беруть, а не зсувають
const TIGHT = 46;               // вужче за стільки розмірів шрифту текст повідомлення стає під датою й автором
const OUTSIDE = { fill: "transparent", stroke: "#53627a", "stroke-width": 0.8 };   // день поза даними
const OUTSIDE_TEXT = "Поза даними";
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
const WEEKDAYS_LONG = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота", "Неділя"];
const plural = (n: number, one: string, few: string, many: string): string =>
    n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many;
/** 5000 -> "5 000-не", 200 -> "200-те" (п'ятитисячне, двохсоте). */
const ordinal = (n: number): string => n.toLocaleString("uk-UA") + (n < 1000 ? "-те" : "-не");
const pagesWord = (n: number): string => n % 10 === 1 && n % 100 !== 11 ? "сторінка"
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "сторінки" : "сторінок";

function svg(parent: Element, tag: string, attrs: Record<string, string | number> = {}, text?: string): SVGElement {
    const node = document.createElementNS(NS, tag);
    for (const key in attrs) node.setAttribute(key, String(attrs[key]));
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
}

function html(parent: Element, tag: string, className = "", text?: string): HTMLElement {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
}

const date = (day: number): string => {
    const d = new Date(day * 86400000);
    return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
/** "8 серпня" */
const dayOf = (day: number): string => {
    const d = new Date(day * 86400000);
    return `${d.getUTCDate()} ${MONTHS_OF[d.getUTCMonth()]}`;
};
const clock = (seconds: number): string =>
    `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}`;
/** Перший день року й кількість днів у ньому. */
const yearSpan = (year: number): [number, number] => {
    const first = Date.UTC(year, 0, 1) / 86400000;
    return [first, Date.UTC(year + 1, 0, 1) / 86400000 - first];
};
/** Стале «випадкове» число 0..1: після кожної перебудови екран виглядає так само. */
const noise = (n: number, salt: number): number => {
    const v = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453;
    return v - Math.floor(v);
};
/** Плавна лінія через точки, без «горбів» між ними. */
const smooth = (points: [number, number][]): string => points.map(([x, y], i) => {
    if (!i) return `${x.toFixed(1)} ${y.toFixed(1)}`;
    const [px, py] = points[i - 1], middle = ((px + x) / 2).toFixed(1);
    return `C${middle} ${py.toFixed(1)} ${middle} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join("");
/** Вільні місця довкола книги на екрані w × h: [x, y, ширина, висота]. Книга стоїть посередині, тож вільно або з боків, або згори й знизу. */
const nooks = (w: number, h: number): number[][] => {
    const z = Math.min(w / 800, h / 470), left = (w - 800 * z) / 2, top = (h - 470 * z) / 2, edge = 8, gap = 14;
    const side = left + 40 * z - gap - edge, above = top + 30 * z - gap - edge, below = top + 4 * z - gap - edge;      // під книгою ще рядок пояснення
    const limit = (value: number, most: number) => Math.max(1, Math.min(most, Math.floor(value)));
    if (side >= 110) {
        const rows = limit(h / 105, 4), high = (h - 2 * edge) / rows;
        return Array.from({ length: rows * 2 }, (_, i) => [i % 2 ? w - edge - side : edge, edge + (i >> 1) * high, side, high]);
    }
    return [[edge, above], [h - edge - below, below]].flatMap(([y, tall]) => {
        if (tall < 30) return [];
        const cols = limit(w / 210, 3), rows = limit(tall / 75, Math.floor(4 / cols)), wide = (w - 2 * edge) / cols;
        return Array.from({ length: cols * rows }, (_, i) => [edge + (i % cols) * wide, y + Math.floor(i / cols) * tall / rows, wide, tall / rows]);
    });
};
/** Довге ім'я в малюнку вкорочуємо; повне є в легенді й підказці. */
const brief = (name: string, limit = 16): string => [...name].length > limit ? [...name].slice(0, limit - 1).join("") + "…" : name;
const isVoice = (m: Message): boolean => m.type === "voice_message" && m.duration > 0;
const polar = (cx: number, cy: number, r: number, turn: number): [number, number] =>
    [cx + r * Math.sin(turn * 2 * Math.PI), cy - r * Math.cos(turn * 2 * Math.PI)];

export class Visual implements IVisual {
    private host: IVisualHost;
    private root: HTMLElement;
    private tooltip: HTMLElement;
    private messages: Message[] = [];
    private records: Message[] = [];
    private authors: string[] = [];
    private who = -1;
    private star = 0;                              // «BTS»: про кого з двох авторів сцена
    private casted: { messages: Message[]; key: string; result: Casting } | null = null;
    private pour = 0;                              // «Тост року»: чим наливати, номер у POURS
    private query = 0;                             // «Консоль запитів»: номер у FILES
    private join = 0;                              // «JOIN емодзі»: номер у JOINS
    private heartMode = 0;                         // «Сердечко»: 0 — режими по черзі, інакше номер у HEART_MODES плюс 1
    private picked: Message | null = null;
    private pastDay = "";
    private settings: Record<SettingName, number> = { liveGap: 5, pauseHours: 6, pageChars: 1800 };
    private swap = false;                          // кольори авторів навпаки
    private filter = { search: "", author: "", type: "", page: 0, newest: false };
    private dates: { mode: DateMode; from: number | null; to: number | null } = { mode: "between", from: null, to: null };      // дати без року, див. monthDay
    private missing: string[] = ROLES;
    private linkedRoles: string[] = [];          // які з додаткових полів додано у візуал
    private screen = 0;
    private visited: Record<string, string> = {};      // група -> екран, який у ній відкривали востаннє
    private year = 0;
    private years: number[] = [];                  // роки, за які є повідомлення
    private chosenYear: number | null = null;      // рік, на який натиснули; null — ще не вибирали
    private bounds: Bounds = [0, -1];
    private loading = false;
    private cut = false;                           // Power BI зупинив завантаження, рядків бракує
    private rows = 0;
    private drawn: { height: number; width: number; place: HTMLElement } | null = null;      // полотно широкого екрана, null — екран не з таких
    private margin: HTMLElement | null = null;     // «Книга»: шар зі словами довкола неї

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.root = html(options.element, "div", "story");
        this.tooltip = document.createElement("div");
        this.tooltip.className = "tip";
    }

    public update(options: VisualUpdateOptions) {
        this.host.eventService.renderingStarted(options);
        try {
            const view = options.dataViews && options.dataViews[0];
            const changed = this.readSettings(view), data = !!(options.type & powerbi.VisualUpdateType.Data);
            if (data) {
                this.read(view);
                // Power BI віддає дані порціями; просимо наступну, доки є. Відмова означає, що досягнуто межі
                const more = !!(view && view.metadata && view.metadata.segment);
                this.loading = more && this.host.fetchMoreData(true);
                this.cut = more && !this.loading;
            }
            // при зміні розміру екран розтягується сам: перебудова скинула б пошук, курсор і прокрутку.
            // «Голосові» рахують ширину в пікселях, а широкі екрани — пропорції місця, тому їх малюємо заново
            this.fit();
            if (data || changed || !this.root.childNodes.length || SCREENS[this.screen] === "Голосові" || this.outgrown()) this.render();
            else this.scribble();
            this.host.eventService.renderingFinished(options);
        } catch (error) {
            this.root.textContent = "";
            html(this.root, "div", "empty", "Не вдалося намалювати екран: " + String(error));
            this.host.eventService.renderingFailed(options, String(error));
        }
    }

    /** Повертає true, якщо хоч одне значення змінилося. */
    private readSettings(view: powerbi.DataView | undefined): boolean {
        const saved = view && view.metadata && view.metadata.objects && view.metadata.objects.settings;
        let changed = false;
        SETTINGS.forEach(({ name, fallback, min, max }) => {
            const value = saved && saved[name];
            const next = typeof value === "number" && value >= min && value <= max ? value : fallback;
            changed = changed || next !== this.settings[name];
            this.settings[name] = next;
        });
        const swap = !!saved && saved.swap === true;
        changed = changed || swap !== this.swap;
        this.swap = swap;
        return changed;
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        const slices = SETTINGS.map(({ name, title, min, max }): powerbi.visuals.FormattingSlice => ({
            uid: "settings_" + name, displayName: title,
            control: {
                type: powerbi.visuals.FormattingComponent.NumUpDown,
                properties: {
                    descriptor: { objectName: "settings", propertyName: name },
                    value: this.settings[name],
                    options: {
                        minValue: { type: powerbi.visuals.ValidatorType.Min, value: min },
                        maxValue: { type: powerbi.visuals.ValidatorType.Max, value: max }
                    }
                }
            }
        }));
        slices.push({
            uid: "settings_swap", displayName: SWAP,
            control: {
                type: powerbi.visuals.FormattingComponent.ToggleSwitch,
                properties: { descriptor: { objectName: "settings", propertyName: "swap" }, value: this.swap }
            }
        });
        return { cards: [{
            uid: "settings", displayName: "Налаштування розрахунків",
            groups: [{ uid: "settings_group", displayName: undefined, slices }],
            revertToDefaultDescriptors: [...SETTINGS.map(({ name }) => name), "swap"].map(name => ({ objectName: "settings", propertyName: name }))
        }] };
    }

    private read(view: powerbi.DataView | undefined) {
        const table = view && view.table;
        this.rows = table ? table.rows.length : 0;
        const index: Record<string, number> = {};
        (table ? table.columns : []).forEach((column, i) =>
            [...ROLES, ...OPTIONAL].forEach(role => { if (column.roles && column.roles[role]) index[role] = i; }));
        this.missing = ROLES.filter(role => index[role] === undefined);
        this.linkedRoles = OPTIONAL.filter(role => index[role] !== undefined);
        if (!table || this.missing.length) { this.messages = []; this.records = []; return; }
        this.records = ordered(table.rows.map(row => ({
            id: Number(row[index.messageId]),
            day: toDay(row[index.date]),
            seconds: toSeconds(row[index.time]),
            author: String(row[index.author] ?? ""),
            type: String(row[index.type] ?? ""),
            duration: Number(row[index.duration]) || 0,
            text: String(row[index.text] ?? ""),
            forwarded: /^(1|true)$/i.test(String(row[index.forwarded] ?? "")),
            sticker: String(row[index.sticker] ?? ""),
            reactions: index.reactions === undefined ? undefined : readReactions(row[index.reactions])
        })));
        this.messages = clean(this.records);
        this.bounds = bounds(this.records);
    }

    private render() {
        this.root.textContent = "";
        this.drawn = this.margin = null;
        ["rosy", "plum", "violet", "cellar"].forEach(theme => this.root.classList.toggle(theme, PINK[SCREENS[this.screen]] === theme));
        if (this.missing.length) {
            const names = this.missing.map(r => r === "messageId" ? "message_id" : r === "duration" ? "duration_seconds" : r);
            html(this.root, "div", "empty", "Додайте поля з таблиці messages: " + names.join(", "));
            return;
        }
        if (!this.messages.length) {
            html(this.root, "div", "empty", "Немає повідомлень. Перевірте, що в полях date і time стоять самі колонки, а не ієрархія дат.");
            return;
        }
        const years = [...new Set(this.messages.map(m => yearOf(m.day)))].sort((a, b) => a - b);
        // дані приходять порціями, тож рік обираємо заново щоразу, доки людина не вибрала його сама
        this.year = pickYear(years, this.chosenYear);
        this.years = years;
        const authors = this.authors = mainAuthors(this.messages);
        if (this.swap) authors.reverse();          // колір і місце на всіх екранах залежать від порядку авторів
        const whole = [...WHOLE, HUSH].includes(SCREENS[this.screen]);
        const messages = whole ? this.messages : this.messages.filter(m => yearOf(m.day) === this.year);

        // спершу групи, під ними кнопки лише екранів вибраної групи; група пам'ятає, який її екран відкривали востаннє
        const group = groupOf(SCREENS[this.screen]);
        this.visited[group] = SCREENS[this.screen];
        const tabs = html(this.root, "div", "groups");
        GROUPS.forEach(([title, names]) => {
            const tab = html(tabs, "button", title === group ? "on" : "", title);
            tab.onclick = () => { if (title !== group) { this.screen = SCREENS.indexOf(this.visited[title] || names[0]); this.render(); } };
        });
        const bar = html(this.root, "div", "bar");
        SCREENS.forEach((name, i) => {
            if (groupOf(name) !== group) return;
            const button = html(bar, "button", i === this.screen ? "on" : "", name === GLOBE ? `${GLOBE} на ${this.year + 1} рік` : name);
            button.onclick = () => { this.screen = i; this.render(); };
        });

        const about = [MAKING, JSON_SCREEN].includes(SCREENS[this.screen]);          // екрани про сам візуал і скрипт: рік і автори тут ні до чого
        const yearRow = html(this.root, "div", "years");
        html(yearRow, "span", "", "Рік:");
        years.forEach(y => {
            const chip = html(yearRow, "button", y === this.year ? "on" : "", String(y));
            chip.onclick = () => { this.chosenYear = y; this.filter.page = 0; this.render(); };
        });

        const legend = html(this.root, "div", "legend");
        if (about || whole) yearRow.remove();
        if (about) legend.remove();
        authors.forEach((a, i) => {
            const item = html(legend, "span");
            html(item, "i").style.background = this.tints()[i];
            html(item, "b", "", a);
        });
        const extra = (color: string, name: string) => {
            const item = html(legend, "span");
            html(item, "i").style.background = color;
            html(item, "b", "", name);
        };
        if (["Ялинка", "Гірлянда емодзі", "Зимові гори"].includes(SCREENS[this.screen])) extra(EVEN, "порівну");
        if (["Зоряне небо", "Салют року", "Гірлянда емодзі"].includes(SCREENS[this.screen]) && messages.some(m => !authors.includes(m.author))) extra(OTHERS, "інші");
        if (SCREENS[this.screen] === "Метеорний дощ" && messages.some(m => isVoice(m) && !authors.includes(m.author))) extra(OTHERS, "інші");
        if (SCREENS[this.screen] === "Повня" && messages.some(m => !authors.includes(m.author))) extra(OTHERS, "інші");
        html(legend, "span", "total", `${whole ? "Повідомлень за всі роки" : "Повідомлень"}: ${messages.length}` + (this.loading ? " (дані ще завантажуються)" : ""));

        if (this.cut) html(this.root, "div", "warning",
            `Показано перші ${this.rows.toLocaleString("uk-UA")} ${plural(this.rows, "рядок", "рядки", "рядків")}, Power BI зупинив завантаження`);

        const body = html(this.root, "div", "body");
        this.root.appendChild(this.tooltip);
        this.tooltip.style.display = "none";
        [this.snowCalendar, this.tree, this.dial, this.ring, this.wind, this.voices, this.rally,
            this.book, this.mix, this.dayNight, this.rhythm, this.live, this.sleepless, this.sky, this.river, this.yearly, this.salute, this.toast, this.garland, this.travel, this.peaks, this.vinyl, this.globe, this.aurora, this.receipt, this.mist, this.lake, this.meteors, this.galaxies, this.cuckoo, this.scope, this.heart, this.matrix, this.solder, this.lands, this.road, this.miracle, this.stein, this.dom, this.pet, this.phone, this.disco, this.unheard, this.glowing, this.console, this.venn, this.race, this.triggers, this.quiet, this.flights, this.strata, this.nearer, this.coil, this.tempo, this.stage, this.parlour, this.mailcoach, this.ballroom, this.fullMoon, this.brewing, this.bestiary, this.curious, this.memory, this.past, this.table, this.making, this.exportJson, this.wordless, this.dictionary, this.stopwatch][this.screen].call(this, body, messages, authors);
    }

    /** Кольори двох авторів на цьому екрані. */
    private tints(): string[] { return ["plum", "violet"].includes(PINK[SCREENS[this.screen]]) ? ROSE : COLORS; }

    /** lines може бути функцією, якщо підказка залежить від місця курсора. */
    private hover(node: Element, lines: string[] | ((event: MouseEvent) => string[])) {
        node.addEventListener("mousemove", (event: MouseEvent) => {
            this.tooltip.textContent = "";
            (typeof lines === "function" ? lines(event) : lines).forEach(line => {
                const row = html(this.tooltip, "div", "", line);
                // рядок про людину починається її кольором, як у легенді
                const who = [...this.authors, "Інші"].findIndex(name => line === name || line.startsWith(name + ":") || line.startsWith(name + ","));
                if (who < 0) return;
                const dot = document.createElement("i");
                dot.style.background = who < this.authors.length ? this.tints()[who] : OTHERS;
                row.insertBefore(dot, row.firstChild);
            });
            this.place(event);
        });
        node.addEventListener("mouseleave", () => this.tooltip.style.display = "none");
    }

    /** Розмір тексту, який читають: малюнок росте разом із візуалом, і на великій сторінці сталий шрифт здавався б дрібним. */
    private reading(width: number, height: number): number {
        return Math.min(34, width / 22, Math.max(20, Math.min(width / 56, height / 32))) || 20;
    }

    /** «Цей день» і «Повідомлення»: шрифт рядків за розміром візуалу. Екран не перебудовуємо, тож пошук і прокрутка лишаються. */
    private fit() {
        const { width, height } = this.root.getBoundingClientRect(), size = this.reading(width, height);
        this.root.style.setProperty("--reading", size.toFixed(1) + "px");
        this.root.classList.toggle("tight", width > 0 && width < TIGHT * size);
    }

    /** Ставить підказку біля курсора так, щоб вона не вийшла за край візуалу. */
    private place(event: MouseEvent) {
        const box = this.root.getBoundingClientRect(), style = this.tooltip.style, gap = 16, edge = 12;
        const size = this.reading(box.width, box.height);
        style.fontSize = size.toFixed(1) + "px";
        style.maxWidth = Math.max(120, Math.min(27 * size, box.width - 2 * edge)).toFixed(0) + "px";
        style.left = style.top = "0px";          // біля краю браузер стиснув би підказку, тому міряємо її в кутку
        style.display = "block";
        const tip = this.tooltip.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
        const fit = (at: number, own: number, room: number) =>
            Math.max(edge, Math.min(at + gap + own > room - edge ? at - gap - own : at + gap, room - own - edge));
        style.left = fit(x, tip.width, box.width) + "px";
        style.top = fit(y, tip.height, box.height) + "px";
    }

    private canvas(parent: Element, width: number, height: number): SVGElement {
        return svg(parent, "svg", { viewBox: `0 0 ${width} ${height}`, width: "100%", height: "100%" });
    }

    /** Ширина полотна, за якої малюнок заввишки height займе все місце в parent. Вужче за 800 не робимо: підписи не вмістилися б. */
    private wideFor(parent: HTMLElement, height: number): number {
        const { clientWidth, clientHeight } = parent;
        return clientWidth && clientHeight ? Math.round(Math.max(800, Math.min(4000, height * clientWidth / clientHeight))) : 800;
    }

    /** Полотно на всю ширину екрана: висота стала, а ширина залежить від місця, тож кола й літери не розтягуються. */
    private broad(parent: Element, height: number): [SVGElement, number] {
        const width = this.wideFor(parent as HTMLElement, height);
        this.drawn = { height, width, place: parent as HTMLElement };
        return [this.canvas(parent, width, height), width];
    }

    /** Чи змінилися пропорції місця відтоді, як намальовано широкий екран. */
    private outgrown(): boolean {
        return !!this.drawn && this.wideFor(this.drawn.place, this.drawn.height) !== this.drawn.width;
    }

    private dayLines(d: Day, authors: string[]): string[] {
        return [date(d.day), `Повідомлень: ${d.total}`, ...authors.map((a, i) => `${a}: ${d.byAuthor[i]}`),
            d.emojis.length ? "Емодзі дня: " + d.emojis.map(e => e[0]).join(" ") : "Без емодзі"];
    }

    // ---------- 1. Ялинка ----------
    private tree(parent: Element, messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const all = days(messages, authors);
        const { width, height, mid, tiers, starY } = TREE;
        const root = this.canvas(parent, width, height);
        root.setAttribute("preserveAspectRatio", "xMidYMax meet");
        root.setAttribute("style", "overflow: visible");          // кучугура тягнеться на всю ширину екрана
        svg(root, "path", { d: "M-3000 372H-60C20 372 60 352 130 354S250 366 300 358S400 372 440 372H3000V420H-3000Z", fill: "#c9ddf1" });
        svg(root, "path", { d: `M${mid - 9} 330h18l4 48h-26z`, fill: "#6b4a2b" });
        svg(root, "path", { d: `M${mid - 46} 384Q${mid - 18} 364 ${mid} 367T${mid + 46} 384Z`, fill: "#c9ddf1" });
        // нижні яруси першими, щоб верхні лягали на них
        for (let t = tiers - 1; t >= 0; t--) {
            const { body, needles, snow } = branch(t);
            svg(root, "path", { d: body, fill: t % 2 ? "#134a37" : "#185840", stroke: "#0a2c20", "stroke-width": 1.2, "stroke-linejoin": "round" });
            svg(root, "path", { d: needles, fill: "none", stroke: "#3c9a70", "stroke-width": 0.9, "stroke-linecap": "round", opacity: 0.45 });
            svg(root, "path", { d: snow, fill: "none", stroke: "#eef6ff", "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0.9 });
        }
        svg(root, "path", { d: star(mid, starY, 13), fill: "#f7d774" });
        const max = Math.max(1, ...all.map(d => d.total)), scale = baubleScale(all.length);
        places(all.length).forEach(({ x, y }, i) => {
            const d = all[i], [a, b] = [d.byAuthor[0] || 0, d.byAuthor[1] || 0];
            const r = d.total ? (1.6 + 3.4 * Math.sqrt(d.total / max)) * scale : 1.5;
            const bauble = svg(root, "circle", {
                cx: x, cy: y, r: r.toFixed(2),
                fill: !d.total ? "#9db8ad" : a === b ? EVEN : a > b ? COLORS[0] : COLORS[1],
                class: "mark bauble"
            });
            this.hover(bauble, this.dayLines(d, authors));
            if (d.total) svg(root, "circle", { cx: (x - r * 0.3).toFixed(2), cy: (y - r * 0.35).toFixed(2), r: (r * 0.28).toFixed(2), class: "shine" });
        });
        // замети внизу: на всю ширину, поверх підніжжя дерева
        const ground = html(parent, "div", "ground");
        html(ground, "span", "", "Одна іграшка = один день, зверху вниз від " + date(all[0]?.day ?? 0));
    }

    // ---------- 2. Годинник ----------
    private dial(parent: Element, messages: Message[], authors: string[]) {
        const data = hours(messages, authors);
        const root = this.canvas(parent, 820, 460), cx = 230, cy = 230, inner = 46, outer = 185;
        const max = Math.max(1, ...data.flat());
        svg(root, "circle", { cx, cy, r: outer, class: "grid" });
        svg(root, "circle", { cx, cy, r: inner, class: "grid" });
        for (let h = 0; h < 24; h++) {
            const [x, y] = polar(cx, cy, outer + 16, h / 24);
            svg(root, "text", { x, y: y + 4, "text-anchor": "middle", class: "note" }, String(h));
            data.forEach((values, i) => {
                // два сектори на годину поруч, щоб обох було видно
                const from = (h + 0.06 + i * 0.45) / 24, to = from + 0.43 / 24;
                const r = inner + (outer - inner) * values[h] / max;
                const p = [polar(cx, cy, inner, from), polar(cx, cy, r, from), polar(cx, cy, r, to), polar(cx, cy, inner, to)];
                const wedge = svg(root, "path", {
                    d: `M${p[0]} L${p[1]} A${r} ${r} 0 0 1 ${p[2]} L${p[3]} A${inner} ${inner} 0 0 0 ${p[0]} Z`,
                    fill: COLORS[i], class: "mark"
                });
                this.hover(wedge, [`${authors[i]}, ${h}:00–${h}:59`, `Повідомлень: ${values[h]}`]);
            });
        }
        svg(root, "text", { x: cx, y: cy + 5, "text-anchor": "middle", class: "label" }, "24 год");

        const inRange = (values: number[], from: number, to: number) =>
            values.reduce((sum, n, h) => sum + ((from < to ? h >= from && h < to : h >= from || h < to) ? n : 0), 0);
        const block = (title: string, from: number, to: number, y: number) => {
            const counts = data.map(values => inRange(values, from, to));
            const shares = data.map((values, i) => 100 * counts[i] / Math.max(1, values.reduce((a, b) => a + b, 0)));
            const winner = shares.indexOf(Math.max(...shares));
            const tie = shares.length < 2 || Math.abs(shares[0] - shares[1]) < 0.5;
            svg(root, "text", { x: 470, y, class: "label" }, title);
            svg(root, "text", { x: 470, y: y + 40, class: "big" }, tie ? "Нічия" : authors[winner]);
            shares.forEach((s, i) => {
                svg(root, "circle", { cx: 476, cy: y + 60 + i * 26, r: 5, fill: COLORS[i] });
                svg(root, "text", { x: 488, y: y + 65 + i * 26, class: "note" }, `${authors[i]}: ${counts[i]} повід. (${s.toFixed(0)}%)`);
            });
        };
        block("🦉 Сова (22:00–05:00)", 22, 5, 90);
        block("🐦 Жайворонок (05:00–09:00)", 5, 9, 255);
        svg(root, "text", { x: 470, y: 405, class: "note" }, "Переможець — за часткою повідомлень");
    }

    // ---------- 3. Кільце року ----------
    private ring(parent: Element, messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const first = Date.UTC(this.year, 0, 1) / 86400000;
        const size = Date.UTC(this.year + 1, 0, 1) / 86400000 - first;
        const found = new Map(days(messages, authors).map(d => [d.day, d]));
        const root = this.canvas(parent, 520, 520), cx = 260, cy = 260, inner = 90, outer = 225;
        const max = Math.max(1, ...[...found.values()].map(d => d.total));
        const width = Math.max(1.5, 2 * Math.PI * inner / size * 1.1);
        svg(root, "circle", { cx, cy, r: inner - 3, class: "grid" });
        for (let n = 0; n < size; n++) {
            const day = first + n, turn = (n + 0.5) / size;
            const d = found.get(day) || { day, total: 0, byAuthor: authors.map(() => 0), emojis: [] };
            let r = inner;
            d.byAuthor.forEach((value, i) => {
                if (!value) return;
                const next = r + (outer - inner) * value / max;
                const [x1, y1] = polar(cx, cy, r, turn), [x2, y2] = polar(cx, cy, next, turn);
                svg(root, "line", { x1, y1, x2, y2, stroke: COLORS[i], "stroke-width": width });
                r = next;
            });
            const [x1, y1] = polar(cx, cy, inner, turn), [x2, y2] = polar(cx, cy, outer, turn);
            this.hover(svg(root, "line", { x1, y1, x2, y2, class: "hit", "stroke-width": 2 * Math.PI * 150 / size }),
                covered(day, this.bounds) ? this.dayLines(d, authors) : [date(day), OUTSIDE_TEXT]);
        }
        MONTHS.forEach((name, m) => {
            const turn = (Date.UTC(this.year, m, 15) / 86400000 - first) / size;
            const [x, y] = polar(cx, cy, outer + 18, turn);
            svg(root, "text", { x, y: y + 4, "text-anchor": "middle", class: "note" }, name);
        });
        svg(root, "text", { x: cx, y: cy + 8, "text-anchor": "middle", class: "big" }, String(this.year));
    }

    // ---------- 4. Голосові ----------
    private voices(parent: Element, messages: Message[], authors: string[]) {
        const list = messages.filter(isVoice);
        if (!list.length) { html(parent, "div", "empty", "За цей рік голосових немає."); return; }
        const total = list.reduce((s, m) => s + m.duration, 0);
        const films = total / 7200;
        const summary = html(parent, "div", "summary");
        html(summary, "div", "hero", length(total));
        html(summary, "div", "", `Фільмів по 2 години за цей час: ≈ ${films.toLocaleString("uk-UA", { maximumFractionDigits: 1 })}`);
        authors.forEach((a, i) => {
            const own = list.filter(m => m.author === a);
            const row = html(summary, "div", "row");
            html(row, "i").style.background = COLORS[i];
            html(row, "span", "", `${a}: ${own.length} шт., ${length(own.reduce((s, m) => s + m.duration, 0))}`);
        });

        const wave = html(parent, "div", "wave");
        const step = Math.max(3, Math.min(14, (wave.clientWidth || 800) / list.length));
        const height = Math.max(120, wave.clientHeight - 20), mid = height / 2;
        const root = svg(wave, "svg", { width: list.length * step, height });
        const max = Math.max(...list.map(m => m.duration));
        list.forEach((m, n) => {
            const h = Math.max(2, (height - 10) * m.duration / max);
            const color = COLORS[authors.indexOf(m.author)] || EVEN;
            const bar = svg(root, "rect", { x: n * step, y: mid - h / 2, width: Math.max(2, step - 2), height: h, rx: 1.5, fill: color, class: "mark" });
            this.hover(bar, [m.author, `${date(m.day)}, ${clock(m.seconds)}`, length(m.duration)]);
        });
    }

    // ---------- 5. Пінг-понг ----------
    private rally(parent: Element, _messages: Message[], authors: string[]) {
        const data = pingPong(this.messages, authors, this.settings.pauseHours, this.year);
        const root = this.canvas(parent, 760, 460);
        const total = Math.max(1, data.starts.reduce((a, b) => a + b, 0));

        svg(root, "text", { x: 380, y: 22, "text-anchor": "middle", class: "label" }, "🏓 Хто пише першим");
        let x = 20;
        data.starts.forEach((n, i) => {
            const width = 720 * n / total;
            const part = svg(root, "rect", { x, y: 36, width: Math.max(0, width - 2), height: 26, rx: 4, fill: COLORS[i], class: "mark" });
            this.hover(part, [authors[i], `Розпочато розмов: ${n} із ${total}`]);
            x += width;
        });
        data.starts.forEach((n, i) => svg(root, "text", { x: i ? 740 : 20, y: 82, "text-anchor": i ? "end" : "start" },
            `${authors[i]}: ${n} (${(100 * n / total).toFixed(0)}%)`));

        svg(root, "text", { x: 380, y: 124, "text-anchor": "middle", class: "label" }, "Як швидко відповідає (медіана)");
        data.replies.forEach((times, i) => {
            const cx = authors.length < 2 ? 380 : i ? 570 : 190;
            svg(root, "text", { x: cx, y: 162, "text-anchor": "middle", class: "big" }, times.length ? length(median(times)) : "—");
            svg(root, "circle", { cx: cx - 96, cy: 187, r: 5, fill: COLORS[i] });
            svg(root, "text", { x: cx - 84, y: 192, class: "note" }, `${authors[i]}, відповідей: ${times.length}${data.reacted[i] ? `, з них реакцією: ${data.reacted[i]}` : ""}`);
        });

        // розподіл: частка відповідей кожного в кожному інтервалі
        const shares = data.replies.map(times => REPLY_BUCKETS.map(([, limit], k) => {
            const from = k ? REPLY_BUCKETS[k - 1][1] : -Infinity;
            const n = times.filter(t => t >= from && t < limit).length;
            return { n, share: n / Math.max(1, times.length) };
        }));
        const max = Math.max(0.01, ...shares.flat().map(b => b.share)), base = 395;
        svg(root, "line", { x1: 20, x2: 740, y1: base, y2: base, class: "grid" });
        REPLY_BUCKETS.forEach(([name], k) => {
            const middle = 92 + k * 144;
            shares.forEach((buckets, i) => {
                const { n, share } = buckets[k], height = 155 * share / max, left = middle - 34 + i * 36;
                const bar = svg(root, "rect", { x: left, y: base - height, width: 32, height, rx: 3, fill: COLORS[i], class: "mark" });
                this.hover(bar, [`${authors[i]}, ${name}`, `Відповідей: ${n} (${(100 * share).toFixed(0)}%)`]);
                svg(root, "text", { x: left + 16, y: base - height - 5, "text-anchor": "middle", class: "note" }, `${(100 * share).toFixed(0)}%`);
            });
            svg(root, "text", { x: middle, y: base + 22, "text-anchor": "middle", class: "note" }, name);
        });
        [`Нова розмова — після паузи понад ${this.settings.pauseHours} годин.`, data.reacted.some(n => n) ? "Відповіді, реакцією теж, рахуються лише в межах розмови." : "Відповіді рахуються лише в межах розмови."]
            .forEach((line, i) => svg(root, "text", { x: 380, y: 438 + i * 18, "text-anchor": "middle", class: "note" }, line));
    }

    private head(root: SVGElement, y: number, text: string) {
        svg(root, "text", { x: this.middle(root), y, "text-anchor": "middle", class: "label" }, text);
    }

    private middle(root: SVGElement): number {
        const [left, , width] = (root.getAttribute("viewBox") || "").split(" ").map(Number);
        return left + width / 2;
    }

    private notes(root: SVGElement, y: number, lines: string[]) {
        lines.forEach((line, i) => svg(root, "text", { x: this.middle(root), y: y + i * 20, "text-anchor": "middle", class: "note" }, line));
    }

    /** Порівняння двох авторів горизонтальними смугами з кількістю. */
    private duel(root: SVGElement, y: number, title: string, authors: string[], values: number[], extra?: string[]) {
        this.head(root, y, title);
        const max = Math.max(1, ...values);
        values.forEach((value, i) => {
            const top0 = y + 16 + i * 32, width = 400 * value / max;
            svg(root, "text", { x: 170, y: top0 + 17, "text-anchor": "end" }, authors[i]);
            const bar = svg(root, "rect", { x: 182, y: top0, width: Math.max(2, width), height: 24, rx: 4, fill: COLORS[i], class: "mark" });
            const label = `${value.toLocaleString("uk-UA")}${extra ? " " + extra[i] : ""}`;
            this.hover(bar, [authors[i], label]);
            svg(root, "text", { x: 192 + Math.max(2, width), y: top0 + 17 }, label);
        });
    }

    // ---------- 6. Спільна книга ----------
    private book(parent: Element, messages: Message[], authors: string[]) {
        const data = writing(messages, authors);
        const words = data.reduce((sum, d) => sum + d.words, 0), chars = data.reduce((sum, d) => sum + d.chars, 0);
        const pages = Math.ceil(chars / this.settings.pageChars);
        this.margin = html(parent, "div", "words");
        this.margin.parentElement!.classList.add("desk");      // шар слів лежить під книгою, а не над нею
        this.scribble();
        const root = this.canvas(parent, 800, 470);

        svg(root, "rect", { x: 40, y: 30, width: 720, height: 400, rx: 14, fill: "#5a1f2a", stroke: "#3a1119", "stroke-width": 2 });
        const leaf = (side: number, dy: number) => {
            const edge = side < 0 ? 78 : 722, middle = side < 0 ? 240 : 560;
            return `M400,${58 + dy} Q${middle},${40 + dy} ${edge},${58 + dy} L${edge},${396 + dy} Q${middle},${378 + dy} 400,${396 + dy} Z`;
        };
        for (let k = 4; k >= 1; k--) [-1, 1].forEach(side =>
            svg(root, "path", { d: leaf(side, k * 3), fill: "#e4d5b4", stroke: "#c8b48a", "stroke-width": 0.5 }));
        [-1, 1].forEach(side => svg(root, "path", { d: leaf(side, 0), fill: "#f6ecd6", stroke: "#c8b48a", "stroke-width": 0.5 }));
        svg(root, "rect", { x: 370, y: 52, width: 26, height: 350, fill: "#000", opacity: 0.05 });
        svg(root, "rect", { x: 404, y: 52, width: 26, height: 350, fill: "#000", opacity: 0.05 });
        svg(root, "rect", { x: 396, y: 50, width: 8, height: 354, fill: "#8c7a58", opacity: 0.4 });

        // ліва сторінка
        svg(root, "text", { x: 240, y: 98, "text-anchor": "middle", class: "inkhead" }, "Наша спільна книга");
        svg(root, "line", { x1: 150, x2: 330, y1: 112, y2: 112, stroke: "#c9a24a", "stroke-width": 1.5 });
        svg(root, "text", { x: 240, y: 192, "text-anchor": "middle", class: "inkbig" }, pages.toLocaleString("uk-UA"));
        svg(root, "text", { x: 240, y: 222, "text-anchor": "middle", class: "inkhead" }, pagesWord(pages));
        svg(root, "line", { x1: 190, x2: 290, y1: 244, y2: 244, stroke: "#c9a24a", "stroke-width": 1.5 });
        svg(root, "text", { x: 240, y: 278, "text-anchor": "middle", class: "ink" }, `Слів: ${words.toLocaleString("uk-UA")}`);
        svg(root, "text", { x: 240, y: 306, "text-anchor": "middle", class: "ink" }, `Символів: ${chars.toLocaleString("uk-UA")}`);
        svg(root, "text", { x: 240, y: 346, "text-anchor": "middle", class: "inknote" }, `1 сторінка = ${this.settings.pageChars} символів`);
        svg(root, "text", { x: 240, y: 382, "text-anchor": "middle", class: "inknote" }, "— 1 —");

        // права сторінка: «текст», де слова пофарбовані за авторами
        svg(root, "text", { x: 560, y: 98, "text-anchor": "middle", class: "inkhead" }, "Хто писав");
        let seed = 7;
        const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
        const limits: number[] = [];
        data.reduce((sum, d) => (limits.push(sum + d.chars / Math.max(1, chars)), sum + d.chars / Math.max(1, chars)), 0);
        for (let line = 0; line < 11; line++) {
            const end = line % 5 === 4 ? 430 + 260 * (0.35 + 0.3 * random()) : 690;
            let x = 430;
            while (x < end - 6) {
                const width = Math.min(12 + random() * 32, end - x);
                const owner = Math.max(0, limits.findIndex(limit => random() <= limit));
                svg(root, "rect", { x, y: 124 + line * 15, width, height: 7, rx: 3, fill: COLORS[owner] || EVEN, opacity: 0.85 });
                x += width + 6;
            }
        }
        data.forEach((d, i) => {
            const y = 298 + i * 42;
            svg(root, "circle", { cx: 438, cy: y - 5, r: 6, fill: COLORS[i] });
            svg(root, "text", { x: 452, y, class: "ink" }, authors[i]);
            svg(root, "text", { x: 452, y: y + 19, class: "inknote" },
                `${(Math.round(10 * d.chars / this.settings.pageChars) / 10).toLocaleString("uk-UA")} стор. • ${d.words.toLocaleString("uk-UA")} слів • ${(100 * d.chars / Math.max(1, chars)).toFixed(0)}%`);
        });
        svg(root, "text", { x: 560, y: 387, "text-anchor": "middle", class: "inknote" }, "— 2 —");
        this.notes(root, 456, ["Рахується власний текст і підписи до медіа, без посилань і пересланого."]);
    }

    /** Слова довкола книги. Пишемо їх лише там, де вистачає місця, а після зміни розміру розкладаємо заново, не чіпаючи книги. */
    private scribble() {
        const layer = this.margin, place = layer && layer.parentElement;
        if (!layer || !place) return;
        const { clientWidth, clientHeight } = place, size = clientWidth + "x" + clientHeight;
        if (layer.dataset.size === size) return;
        layer.dataset.size = size;
        layer.textContent = "";
        const slots = nooks(clientWidth, clientHeight), turn = WORD_CYCLE / 3, biggest = Math.max(26, Math.min(44, clientHeight / 18));
        slots.forEach(([x, y, wide, high], s) => KIND_WORDS[s].forEach((text, k) => {
            const n = s * 3 + k, room = wide - 20;                 // 20 — місце для пера після останньої літери
            const font = Math.min(biggest, 0.52 * high, room / (text.length * LETTER));
            if (font < 14) return;
            const long = text.length * LETTER * font, tall = 1.4 * font;
            const tilt = Math.min(5, 57 * Math.max(0, high - tall) / long) * (noise(n, 1) < 0.5 ? -1 : 1) * (0.4 + 0.6 * noise(n, 2));
            const word = html(layer, "span", k ? "word" : "word first"), style = word.style;
            html(word, "b", "", text);
            const pen = svg(html(word, "i"), "svg", { viewBox: "0 0 24 24" });
            svg(pen, "path", { d: "M4 18C5 12 9 5 23 1C22.5 5 21 8 18.5 10.2L15 10.4L16.6 11.8C14.5 14 12 15.4 9.6 16L8 14.8L8.2 16.7C7 17.2 5.5 17.8 4 18Z", fill: "#f6ecd6" });
            svg(pen, "path", { d: "M1 23C4 16 10 8.5 19 3.8", fill: "none", stroke: "#c9a24a", "stroke-width": 1.2, "stroke-linecap": "round" });
            style.left = (x + (room - long) * noise(n, 3)).toFixed(0) + "px";
            style.top = (y + (high - tall) * (0.25 + 0.5 * noise(n, 4))).toFixed(0) + "px";
            style.fontSize = font.toFixed(1) + "px";
            style.color = WORD_INKS[(s + k) % 3];
            style.transform = `rotate(${tilt.toFixed(1)}deg)`;
            // від'ємна затримка: коли екран відкрили, частина слів уже написана, а наступні беруться по одному
            style.setProperty("--from", (k * turn + s * turn / slots.length - WORD_CYCLE).toFixed(1) + "s");
            if (word.offsetWidth > long) style.fontSize = (font * long / word.offsetWidth).toFixed(1) + "px";      // шрифт виявився ширшим, ніж ми рахували
        }));
    }

    // ---------- 7. Текст чи голос ----------
    private mix(parent: Element, messages: Message[], authors: string[]) {
        const data = monthlyKinds(messages, authors);
        const root = this.canvas(parent, 800, 460);
        KINDS.forEach((kind, k) => {
            svg(root, "circle", { cx: 130 + k * 128, cy: 14, r: 6, fill: KIND_COLORS[k] });
            svg(root, "text", { x: 142 + k * 128, y: 20 }, kind);
        });
        data.forEach((months, i) => {
            const y = 54 + i * 204, height = 150;
            svg(root, "circle", { cx: 26, cy: y - 6, r: 6, fill: COLORS[i] });
            svg(root, "text", { x: 38, y, class: "label" }, authors[i]);
            months.forEach((values, month) => {
                const total = values.reduce((a, b) => a + b, 0), x = 24 + month * 64;
                let bottom = y + 10 + height;
                values.forEach((n, k) => {
                    if (!n) return;
                    const h = height * n / total;
                    bottom -= h;
                    const part = svg(root, "rect", { x, y: bottom, width: 48, height: Math.max(0.5, h - 2), rx: 2, fill: KIND_COLORS[k], class: "mark" });
                    this.hover(part, [`${authors[i]}, ${MONTHS[month]}`, `${KINDS[k]}: ${n} (${(100 * n / total).toFixed(0)}%)`, `Усього за місяць: ${total}`]);
                });
                svg(root, "text", { x: x + 24, y: y + height + 28, "text-anchor": "middle", class: "note" }, MONTHS[month]);
            });
        });
    }

    // ---------- 8. Ранок і ніч ----------
    private dayNight(parent: Element, _messages: Message[], authors: string[]) {
        const ends = dayEnds(this.messages, authors, this.year);
        const root = this.canvas(parent, 800, 470);
        const first = Date.UTC(this.year, 0, 1) / 86400000;
        const size = Date.UTC(this.year + 1, 0, 1) / 86400000 - first;
        const offset = (new Date(first * 86400000).getUTCDay() + 6) % 7;
        const step = 14, left = 30;

        const section = (top0: number, title: string, map: Map<number, [number, number]>, empty: string) => {
            this.head(root, top0, title);
            const counts = authors.map(() => 0);
            map.forEach(([i]) => counts[i]++);
            const total = Math.max(1, counts.reduce((a, b) => a + b, 0));
            authors.forEach((name, i) => {
                const x = authors.length < 2 ? 330 : i ? 520 : 170;
                svg(root, "circle", { cx: x, cy: top0 + 21, r: 6, fill: COLORS[i] });
                svg(root, "text", { x: x + 14, y: top0 + 27 }, `${name}: ${counts[i]} дн. (${(100 * counts[i] / total).toFixed(0)}%)`);
            });
            const grid = top0 + 62;
            [0, 2, 4].forEach(row => svg(root, "text", { x: 4, y: grid + row * step + 11, class: "note" }, ["Пн", "", "Ср", "", "Пт"][row]));
            MONTHS.forEach((name, m) => {
                const n = Date.UTC(this.year, m, 1) / 86400000 - first;
                svg(root, "text", { x: left + Math.floor((n + offset) / 7) * step, y: grid - 7, class: "note" }, name);
            });
            for (let n = 0; n < size; n++) {
                const day = first + n, entry = map.get(day), slot = n + offset, known = covered(day, this.bounds);
                const cell = svg(root, "rect", {
                    x: left + Math.floor(slot / 7) * step, y: grid + (slot % 7) * step, width: 11, height: 11, rx: 2.5,
                    ...(known ? { fill: entry ? COLORS[entry[0]] : "#1b2c45" } : OUTSIDE), class: "mark"
                });
                this.hover(cell, [date(day), entry
                    ? `${authors[entry[0]]} о ${clock(entry[1])}${entry[1] < 5 * 3600 ? " (після півночі)" : ""}`
                    : known ? empty : OUTSIDE_TEXT]);
            }
        };
        section(24, "🌅 Хто першим пише зранку", ends.first, "Зранку ніхто не писав");
        section(226, "🌙 Хто останнім пише ввечері", ends.last, "Ввечері ніхто не писав");

        authors.forEach((name, i) => {
            svg(root, "circle", { cx: 230 + i * 130, cy: 424, r: 6, fill: COLORS[i] });
            svg(root, "text", { x: 244 + i * 130, y: 430 }, name);
        });
        svg(root, "circle", { cx: 230 + authors.length * 130, cy: 424, r: 6, fill: "#1b2c45", stroke: "#2f4566" });
        svg(root, "text", { x: 244 + authors.length * 130, y: 430 }, "нікого");
        this.notes(root, 456, ["Ранок: 05:00–12:00. Вечір і ніч: 21:00–05:00. Один квадрат — один день."]);
    }

    // ---------- Ритм тижня ----------
    private rhythm(parent: Element, messages: Message[], authors: string[]) {
        if (this.who >= authors.length) this.who = -1;
        const controls = html(parent, "div", "controls");
        const options: [string, number][] = [["Разом", -1], ...authors.map((a, i): [string, number] => [a, i])];
        options.forEach(([name, value]) => {
            const button = html(controls, "button", value === this.who ? "on" : "", name);
            button.onclick = () => { this.who = value; this.render(); };
        });

        const grid = weekGrid(messages, authors, this.who);
        const color = this.who < 0 ? "#f2b84b" : COLORS[this.who];
        const max = Math.max(1, ...grid.flat());
        const root = this.canvas(parent, 800, 450);
        for (let h = 0; h < 24; h++) svg(root, "text", { x: 44 + h * 31 + 15, y: 20, "text-anchor": "middle", class: "note" }, String(h));
        grid.forEach((row, d) => {
            svg(root, "text", { x: 4, y: 34 + d * 36 + 22 }, WEEKDAYS[d]);
            row.forEach((n, h) => {
                const cell = svg(root, "rect", {
                    x: 44 + h * 31, y: 34 + d * 36, width: 29, height: 33, rx: 4,
                    fill: n ? color : "#1b2c45", "fill-opacity": n ? 0.12 + 0.88 * Math.pow(n / max, 0.7) : 1, class: "mark"
                });
                this.hover(cell, [`${WEEKDAYS_LONG[d]}, ${h}:00–${h}:59`, `Повідомлень: ${n}`]);
            });
        });

        const byDay = grid.map(row => row.reduce((a, b) => a + b, 0));
        const byHour = Array.from({ length: 24 }, (_, h) => grid.reduce((sum, row) => sum + row[h], 0));
        const bestDay = byDay.indexOf(Math.max(...byDay)), bestHour = byHour.indexOf(Math.max(...byHour));
        let hotD = 0, hotH = 0;
        grid.forEach((row, d) => row.forEach((n, h) => { if (n > grid[hotD][hotH]) { hotD = d; hotH = h; } }));
        [`Найактивніший день тижня: ${WEEKDAYS_LONG[bestDay]} (${byDay[bestDay]})`,
         `Найактивніша година доби: ${bestHour}:00–${bestHour}:59 (${byHour[bestHour]})`,
         `Найгарячіша мить: ${WEEKDAYS_LONG[hotD]}, ${hotH}:00 — ${grid[hotD][hotH]} повід.`]
            .forEach((line, i) => svg(root, "text", { x: 400, y: 326 + i * 27, "text-anchor": "middle" }, line));
        svg(root, "text", { x: 270, y: 426, "text-anchor": "end", class: "note" }, "менше");
        [0.12, 0.34, 0.56, 0.78, 1].forEach((o, i) =>
            svg(root, "rect", { x: 282 + i * 36, y: 410, width: 30, height: 20, rx: 4, fill: color, "fill-opacity": o }));
        svg(root, "text", { x: 474, y: 426, class: "note" }, "більше");
    }

    // ---------- Живий діалог ----------
    private live(parent: Element, messages: Message[], authors: string[]) {
        const live = liveDialogs(this.messages, this.settings.liveGap * 60, this.year);
        const root = this.canvas(parent, 800, 500);
        this.head(root, 24, "⚡ Живий діалог");
        const span = messages.length ? (messages[messages.length - 1].day - messages[0].day + 1) * 86400 : 1;
        const stat = (x: number, value: string, note: string) => {
            svg(root, "text", { x, y: 76, "text-anchor": "middle", class: "big" }, value);
            svg(root, "text", { x, y: 100, "text-anchor": "middle", class: "note" }, note);
        };
        stat(140, length(live.seconds), "у живому діалозі");
        stat(400, (100 * live.seconds / span).toLocaleString("uk-UA", { maximumFractionDigits: 1 }) + "%", "частка періоду");
        stat(660, String(live.dialogs.length), "діалогів");
        const longest = live.dialogs.reduce<Dialog | undefined>((a, b) => !a || b.seconds > a.seconds ? b : a, undefined);
        if (longest) {
            const average = live.dialogs.reduce((sum, d) => sum + d.seconds, 0) / live.dialogs.length;
            [`Найдовший: ${length(longest.seconds)}, ${date(longest.start.day)} о ${clock(longest.start.seconds)}, ${longest.count} повід.`,
             `Середній діалог: ${length(average)}`]
                .forEach((line, i) => svg(root, "text", { x: 400, y: 134 + i * 24, "text-anchor": "middle" }, line));
        }

        const first = Date.UTC(this.year, 0, 1) / 86400000;
        const size = Date.UTC(this.year + 1, 0, 1) / 86400000 - first;
        const offset = (new Date(first * 86400000).getUTCDay() + 6) % 7;
        const step = 14, left = 30, grid = 206;
        const maxDay = Math.max(1, ...live.perDay.values());
        [0, 2, 4].forEach(row => svg(root, "text", { x: 4, y: grid + row * step + 11, class: "note" }, WEEKDAYS[row]));
        MONTHS.forEach((name, m) => {
            const n = Date.UTC(this.year, m, 1) / 86400000 - first;
            svg(root, "text", { x: left + Math.floor((n + offset) / 7) * step, y: grid - 7, class: "note" }, name);
        });
        const perMonth = new Array<number>(12).fill(0);
        live.perDay.forEach((seconds, day) => {
            perMonth[new Date(day * 86400000).getUTCMonth()] += seconds;
        });
        for (let n = 0; n < size; n++) {
            const seconds = live.perDay.get(first + n) || 0, slot = n + offset, known = covered(first + n, this.bounds);
            const cell = svg(root, "rect", {
                x: left + Math.floor(slot / 7) * step, y: grid + (slot % 7) * step, width: 11, height: 11, rx: 2.5,
                ...(known ? { fill: seconds ? "#f2b84b" : "#1b2c45", "fill-opacity": seconds ? 0.18 + 0.82 * Math.pow(seconds / maxDay, 0.6) : 1 } : OUTSIDE), class: "mark"
            });
            this.hover(cell, [date(first + n), seconds ? `У живому діалозі: ${length(seconds)}` : known ? "Живих діалогів не було" : OUTSIDE_TEXT]);
        }

        svg(root, "text", { x: 30, y: 334, class: "note" }, "Годин у живому діалозі по місяцях");
        const maxMonth = Math.max(1, ...perMonth);
        perMonth.forEach((seconds, m) => {
            const h = 62 * seconds / maxMonth, x = 30 + m * 62;
            const bar = svg(root, "rect", { x, y: 420 - h, width: 48, height: Math.max(1, h), rx: 4, fill: "#f2b84b", class: "mark" });
            this.hover(bar, [MONTHS[m], length(seconds)]);
            svg(root, "text", { x: x + 24, y: 414 - h, "text-anchor": "middle", class: "note" }, (seconds / 3600).toLocaleString("uk-UA", { maximumFractionDigits: 1 }));
            svg(root, "text", { x: x + 24, y: 440, "text-anchor": "middle", class: "note" }, MONTHS[m]);
        });
        [`Живий діалог: щонайменше 3 повідомлення від обох, пауза між ними не більше ${this.settings.liveGap} хв.`,
         "Частка — від часу між першим і останнім повідомленням вибраного року."]
            .forEach((line, i) => svg(root, "text", { x: 400, y: 468 + i * 18, "text-anchor": "middle", class: "note" }, line));
    }

    private whoButtons(parent: Element, authors: string[]): HTMLElement {
        if (this.who >= authors.length) this.who = -1;
        const controls = html(parent, "div", "controls");
        const options: [string, number][] = [["Разом", -1], ...authors.map((a, i): [string, number] => [a, i])];
        options.forEach(([name, value]) => {
            const button = html(controls, "button", value === this.who ? "on" : "", name);
            button.onclick = () => { this.who = value; this.render(); };
        });
        return controls;
    }

    private stat(root: SVGElement, x: number, value: string, note: string) {
        svg(root, "text", { x, y: 76, "text-anchor": "middle", class: "big" }, value);
        svg(root, "text", { x, y: 100, "text-anchor": "middle", class: "note" }, note);
    }

    /** Сніжинки: розташування й швидкість задані формулою, без випадковості. */
    private snow(holder: HTMLElement) {
        holder.style.position = "relative";
        holder.style.overflow = "hidden";
        const flakes = html(holder, "div", "flakes");
        for (let i = 0; i < 36; i++) {
            const flake = html(flakes, "span", "", i % 3 === 0 ? "❅" : i % 3 === 1 ? "❄" : "❆");
            flake.style.left = ((i * 37) % 100) + "%";
            flake.style.fontSize = (12 + (i * 7) % 14) + "px";
            flake.style.animationDuration = (9 + (i * 5) % 9) + "s";
            flake.style.animationDelay = "-" + ((i * 3) % 14) + "s";
            flake.style.opacity = String(0.35 + ((i * 11) % 5) / 10);
        }
    }

    // ---------- Сніжний календар ----------
    private snowCalendar(parent: Element, messages: Message[], authors: string[]) {
        const controls = this.whoButtons(parent, authors);
        controls.style.position = "relative";
        const wrap = html(parent, "div", "snowwrap");
        const filtered = this.who < 0 ? messages : messages.filter(m => authors.indexOf(m.author) === this.who);
        const counts = new Map<number, number>();
        filtered.forEach(m => counts.set(m.day, (counts.get(m.day) ?? 0) + 1));
        const color = this.who < 0 ? "#7fd0ff" : COLORS[this.who];
        const year = this.year;
        const start = Date.UTC(year, 0, 1) / 86400000, end = Date.UTC(year + 1, 0, 1) / 86400000 - 1;
        const weekday = (day: number) => (new Date(day * 86400000).getUTCDay() + 6) % 7;
        const offset = weekday(start);
        const max = Math.max(1, ...counts.values());
        const pitch = 14.4, left = 36, top = 40;
        const root = this.canvas(wrap, 800, 450);
        this.head(root, 20, "❄ Снігова активність року");

        let lastMonth = -1, total = 0;       // total: дні року, за які є дані
        for (let day = start; day <= end; day++) {
            const col = Math.floor((day - start + offset) / 7), row = weekday(day);
            const month = new Date(day * 86400000).getUTCMonth();
            if (month !== lastMonth && row < 4 || (month !== lastMonth && day === start)) {
                svg(root, "text", { x: left + col * pitch, y: top - 6, class: "note" }, MONTHS[month]);
                lastMonth = month;
            }
            const n = counts.get(day) ?? 0, known = covered(day, this.bounds);
            if (known) total++;
            const cell = svg(root, "rect", {
                x: left + col * pitch, y: top + row * pitch, width: 12, height: 12, rx: 3,
                ...(!known ? OUTSIDE : n ? { fill: color, "fill-opacity": 0.4 + 0.6 * Math.pow(n / max, 0.6) }
                    : { fill: "#0b1422", stroke: "#c2574f", "stroke-width": 1.2, "stroke-dasharray": "2.5 2" }), class: "mark"
            });
            this.hover(cell, [date(day) + ", " + WEEKDAYS_LONG[row].toLowerCase(), n ? `Повідомлень: ${n}` : known ? "Повідомлень немає" : OUTSIDE_TEXT]);
        }
        [0, 2, 4].forEach(r => svg(root, "text", { x: 4, y: top + r * pitch + 11, class: "note" }, WEEKDAYS[r]));
        svg(root, "text", { x: 560, y: top + 7 * pitch + 22, "text-anchor": "end", class: "note" }, "менше");
        svg(root, "rect", { x: 270, y: top + 7 * pitch + 8, width: 14, height: 14, rx: 3, fill: "#0b1422", stroke: "#c2574f", "stroke-width": 1.2, "stroke-dasharray": "2.5 2" });
        svg(root, "text", { x: 292, y: top + 7 * pitch + 22, class: "note" }, "немає повідомлень");
        if (total < end - start + 1) {
            svg(root, "rect", { x: 110, y: top + 7 * pitch + 8, width: 14, height: 14, rx: 3, ...OUTSIDE });
            svg(root, "text", { x: 132, y: top + 7 * pitch + 22, class: "note" }, "поза даними");
        }
        [0.4, 0.55, 0.7, 0.85, 1].forEach((o, i) =>
            svg(root, "rect", { x: 570 + i * 20, y: top + 7 * pitch + 8, width: 14, height: 14, rx: 3, fill: color, "fill-opacity": o }));
        svg(root, "text", { x: 678, y: top + 7 * pitch + 22, class: "note" }, "більше");

        const active = [...counts.keys()].sort((a, b) => a - b);
        let best = active[0], streak = 0, longest = 0, previous = -10;
        active.forEach(day => {
            streak = day === previous + 1 ? streak + 1 : 1;
            longest = Math.max(longest, streak);
            previous = day;
            if ((counts.get(day) ?? 0) > (counts.get(best) ?? 0)) best = day;
        });
        if (active.length) {
            this.notes(root, top + 7 * pitch + 58, [
                `Днів із повідомленнями: ${active.length} з ${total} · без повідомлень: ${total - active.length}`,
                `Найдовша серія: ${longest} ${plural(longest, "день", "дні", "днів")} поспіль із повідомленнями`,
                `Найжвавіший день: ${date(best)} — ${counts.get(best)} повід.`
            ]);
        }

        // помісячні кучугури
        const months = Array.from({ length: 12 }, () => 0);
        counts.forEach((n, day) => { months[new Date(day * 86400000).getUTCMonth()] += n; });
        const peak = Math.max(1, ...months), base = 420, span = 800 / 12, tall = 105;
        const notesBottom = top + 7 * pitch + 58 + 2 * 20;
        svg(root, "text", { x: 400, y: notesBottom + 26, "text-anchor": "middle", class: "label" }, "🌨 Кучугури повідомлень по місяцях");
        const shades = ["#f4faff", "#d6e8f8", "#e8f3fd", "#c4daf0"];
        months.forEach((n, m) => {
            const cx = span * m + span / 2, h = Math.max(6, tall * Math.pow(n / peak, 0.85)), w = span * 0.95;
            const mound = svg(root, "path", {
                d: `M${cx - w},${base} C${cx - w * 0.45},${base} ${cx - w * 0.4},${base - h} ${cx},${base - h} C${cx + w * 0.4},${base - h} ${cx + w * 0.45},${base} ${cx + w},${base} Z`,
                fill: shades[m % 4], class: "mark"
            });
            this.hover(mound, [`${MONTHS[m]} ${year}`, `Повідомлень: ${n}`]);
            svg(root, "text", { x: cx, y: base - h - 8, "text-anchor": "middle", class: "note", style: "fill:#eef6ff" }, String(n));
        });
        // вітер: тонкі смуги по заметах
        for (let i = 0; i < 9; i++) {
            const y = base - 12 - i * 11, x = 40 + (i * 97) % 600;
            svg(root, "path", { d: `M${x},${y} q40,-10 80,0 t80,0 t60,-6`, fill: "none", stroke: "#ffffff", "stroke-width": 1.6, opacity: 0.35, "stroke-linecap": "round" });
        }
        svg(root, "rect", { x: 0, y: base, width: 800, height: 30, fill: "#0b1422" });
        months.forEach((_, m) => svg(root, "text", { x: span * m + span / 2, y: base + 22, "text-anchor": "middle", class: "note" }, MONTHS[m]));

        this.snow(wrap);
    }

    // ---------- Роза вітрів ----------
    private wind(parent: Element, _messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const list = traits(this.messages, authors, this.settings.pauseHours, this.year), count = list.length;
        const full = 1000, spare = 100;         // запас ліворуч: найдовшим підписам рис бракувало місця
        const root = this.canvas(parent, full, 520), cx = 280, cy = 270, radius = 150;
        root.setAttribute("viewBox", `${-spare} 0 ${full + spare} 520`);
        this.head(root, 24, "🧭 Роза вітрів: хто який");

        const both = (trait: Trait) => [`${trait.icon} ${trait.name}`,
            ...authors.map((author, i) => `${author}: ${trait.show[i]}, ${trait.score[i].toFixed(0)}% від лідера`), trait.hint];

        // сітка: кола та промені
        [0.25, 0.5, 0.75, 1].forEach(k => svg(root, "circle", { cx, cy, r: radius * k, class: "grid" }));
        const turn = (k: number) => k / count;
        list.forEach((trait, k) => {
            const [x, y] = polar(cx, cy, radius, turn(k));
            svg(root, "line", { x1: cx, y1: cy, x2: x, y2: y, class: "grid" });
            const [lx, ly] = polar(cx, cy, radius + 26, turn(k));
            const side = Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end";
            const label = svg(root, "text", { x: lx + (side === "start" ? 4 : side === "end" ? -4 : 0), y: ly + 5, "text-anchor": side, class: "note", style: "font-size:17px;fill:#e3ebf6" },
                `${trait.icon} ${trait.name}`);
            this.hover(label, both(trait));
        });

        // багатокутники авторів
        authors.forEach((author, i) => {
            const points = list.map((trait, k) => polar(cx, cy, radius * Math.max(0.03, trait.score[i] / 100), turn(k)));
            svg(root, "polygon", { points: points.map(p => p.join(",")).join(" "), fill: COLORS[i], "fill-opacity": 0.22, stroke: COLORS[i], "stroke-width": 3, "stroke-linejoin": "round" });
            points.forEach(([x, y]) => svg(root, "circle", { cx: x, cy: y, r: 6.5, fill: COLORS[i], stroke: "#0f1c2e", "stroke-width": 2 }));
        });
        // підказку ловить сектор навколо променя, а не точка: точки двох людей збігаються або лежать під чужим багатокутником
        const reach = radius + 12;
        list.forEach((trait, k) => {
            const [x1, y1] = polar(cx, cy, reach, turn(k - 0.5)), [x2, y2] = polar(cx, cy, reach, turn(k + 0.5));
            this.hover(svg(root, "path", { d: `M${cx} ${cy}L${x1.toFixed(1)} ${y1.toFixed(1)}A${reach} ${reach} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z`, fill: "transparent", class: "column" }), both(trait));
        });
        svg(root, "text", { x: cx, y: cy + radius + 60, "text-anchor": "middle", class: "note" },
            "Лідер за кожною рисою = 100%, інший — частка від нього");

        // таблиця справа
        const left = 615, top = 70, row = 42, wide = 380, first = left + 238, second = left + 332;
        svg(root, "text", { x: left, y: top - 10, class: "note" }, "Риса");
        authors.forEach((_, i) => svg(root, "circle", { cx: (i ? second : first), cy: top - 15, r: 6, fill: COLORS[i] }));
        list.forEach((trait, k) => {
            const y = top + k * row;
            if (k % 2 === 0) svg(root, "rect", { x: left - 10, y: y - 2, width: wide, height: row - 4, rx: 8, fill: "#142238" });
            svg(root, "text", { x: left + 4, y: y + 24, style: "font-size:15px;fill:#e3ebf6" }, `${trait.icon} ${trait.name}`);
            const best = trait.score.indexOf(Math.max(...trait.score));
            authors.forEach((_, i) => {
                const lead = i === best && trait.score[0] !== trait.score[1];
                svg(root, "text", { x: i ? second : first, y: y + 24, "text-anchor": "middle",
                    style: `font-size:14px;fill:${lead ? COLORS[i] : "#9fb0c6"};font-weight:${lead ? 700 : 400}` }, trait.show[i]);
            });
            const hit = svg(root, "rect", { x: left - 10, y: y - 2, width: wide, height: row - 4, fill: "transparent" });
            this.hover(hit, [trait.name, trait.hint]);
        });
        const wins = authors.map((_, i) => list.filter(t => t.score[i] === Math.max(...t.score) && t.score[0] !== t.score[1]).length);
        svg(root, "text", { x: left, y: top + count * row + 22, style: "font-size:15px;fill:#aab8cc" },
            authors.map((a, i) => `${a}: лідирує в ${wins[i]}`).join(" · "));
    }

    // ---------- Безсонні ночі ----------
    private sleepless(parent: Element, _messages: Message[], authors: string[]) {
        const list = nights(this.messages, undefined, this.year);
        const root = this.canvas(parent, 800, 570);
        this.head(root, 24, "🌙 Безсонні ночі");
        if (!list.length) { this.notes(root, 80, ["Розмов після півночі в цьому році немає."]); return; }
        const total = list.reduce((s, n) => s + n.seconds, 0);
        const longest = list.reduce((a, b) => b.seconds > a.seconds ? b : a);
        this.stat(root, 140, String(list.length), plural(list.length, "ніч", "ночі", "ночей") + " із розмовою");
        this.stat(root, 400, length(total), "разом без сну");
        this.stat(root, 660, length(longest.seconds), "найдовша ніч");
        const last = authors.map(() => 0);
        list.forEach(n => { const i = authors.indexOf(n.last.author); if (i >= 0) last[i]++; });
        svg(root, "text", { x: 400, y: 138, "text-anchor": "middle", class: "note" }, "Довше не лягали (писали останніми)");
        authors.forEach((name, i) => {
            const x = authors.length < 2 ? 330 : i ? 520 : 170;
            svg(root, "circle", { cx: x, cy: 166, r: 6, fill: COLORS[i] });
            svg(root, "text", { x: x + 14, y: 172 }, `${name}: ${last[i]} ${plural(last[i], "ніч", "ночі", "ночей")}`);
        });

        const top = [...list].sort((a, b) => b.seconds - a.seconds).slice(0, 10);
        const x0 = 80, wide = 600, rows = top.length, at = (seconds: number) => x0 + wide * seconds / NIGHT_END;
        svg(root, "text", { x: 400, y: 214, "text-anchor": "middle", class: "label" }, "Найдовші ночі");
        for (let h = 0; h <= 5; h++) {
            const x = at(h * 3600);
            svg(root, "line", { x1: x, x2: x, y1: 242, y2: 242 + rows * 28, class: h === 0 ? "midnight" : "gridline" });
            svg(root, "text", { x, y: 236, "text-anchor": "middle", class: "note" }, `${h}:00`);
        }
        top.forEach((n, row) => {
            const y = 248 + row * 28, d = new Date(n.day * 86400000);
            svg(root, "text", { x: 4, y: y + 15, class: "note" }, `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`);
            const starter = authors.indexOf(n.first.author), finisher = authors.indexOf(n.last.author);
            const lines = [`Ніч на ${date(n.day)}`, `${n.parts.map(p => `${clock(p.from)} – ${clock(p.to)}`).join(", ")} (${length(n.seconds)})`,
                `Почав(ла): ${n.first.author}, останнім писав(ла): ${n.last.author}`, `Повідомлень: ${n.count}`];
            n.parts.forEach(p => this.hover(svg(root, "rect", { x: at(p.from), y: y + 2, width: Math.max(6, at(p.to) - at(p.from)), height: 16, rx: 5,
                fill: COLORS[finisher] || EVEN, class: "mark" }), lines));
            this.hover(svg(root, "circle", { cx: at(n.parts[0].from) + 6, cy: y + 10, r: 6, fill: COLORS[starter] || EVEN, stroke: "#0f1c2e", "stroke-width": 1.5 }), lines);
            svg(root, "text", { x: 790, y: y + 15, "text-anchor": "end", class: "note" }, length(n.seconds));
        });
        this.notes(root, 538, ["Кружечок — хто першим писав після півночі, колір смуги — хто писав останнім.",
            "Рахується час 00:00–05:00: щонайменше 3 повідомлення від обох, паузи до 30 хв."]);
    }

    /** Назви місяців під графіком, де вісь X — дні вибраного року. */
    private monthAxis(root: SVGElement, y: number, xOf: (n: number) => number, year = this.year) {
        const [first] = yearSpan(year);
        MONTHS.forEach((name, m) =>
            svg(root, "text", { x: xOf(Date.UTC(year, m, 1) / 86400000 - first), y, class: "note" }, name));
    }

    /** Затінює дні вибраного року, про які в експорті нічого немає. */
    private shadeOutside(root: SVGElement, xOf: (n: number) => number, top0: number, bottom: number) {
        const [first, size] = yearSpan(this.year);
        const from = Math.max(0, Math.min(size, this.bounds[0] - first)), to = Math.max(0, Math.min(size, this.bounds[1] + 1 - first));
        [[0, from], [to, size]].forEach(([a, b]) => {
            if (b <= a) return;
            const width = xOf(b) - xOf(a);
            svg(root, "rect", { x: xOf(a), y: top0, width, height: bottom - top0, class: "outside" });
            if (width > 110) svg(root, "text", { x: xOf(a) + width / 2, y: top0 + (bottom - top0) * 0.39, "text-anchor": "middle", class: "note" }, "поза даними");
        });
    }

    // ---------- Зоряне небо ----------
    private sky(parent: Element, messages: Message[], authors: string[]) {
        const [first, size] = yearSpan(this.year);
        const [root, wide] = this.broad(parent, 460), left = 58, right = wide - 10, top0 = 14, bottom = 398, step = (right - left) / size;
        const xOf = (n: number) => left + n * step;
        this.shadeOutside(root, xOf, top0, bottom);
        [0, 6, 12, 18, 24].forEach(h => {
            const y = top0 + (bottom - top0) * h / 24;
            svg(root, "line", { x1: left, x2: right, y1: y, y2: y, class: "gridline" });
            svg(root, "text", { x: left - 8, y: y + 5, "text-anchor": "end", class: "note" }, `${h}:00`);
        });

        // Окремий вузол на кожну зірку гальмував би на великому чаті. Тому зірки одного кольору, розміру й місяця — це один контур
        // з відрізків нульової довжини: круглі кінці лінії перетворюють кожен відрізок на крапку
        const scale = Math.max(0.55, Math.min(1.25, Math.sqrt(5000 / messages.length)));
        const sizes = [[1.0, 0.6], [1.5, 0.8], [2.2, 1]];
        const paths = new Map<string, string[]>();
        for (const m of messages) {
            const n = m.day - first, pick = noise(m.id, 1), i = authors.indexOf(m.author);
            const key = [new Date(m.day * 86400000).getUTCMonth(), i, pick < 0.55 ? 0 : pick < 0.87 ? 1 : 2].join();
            const x = xOf(n + 0.1 + 0.8 * noise(m.id, 2)), y = top0 + (bottom - top0) * m.seconds / 86400;
            const dots = paths.get(key);
            if (dots) dots.push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
            else paths.set(key, [`M${x.toFixed(1)} ${y.toFixed(1)}h0`]);
        }
        paths.forEach((dots, key) => {
            const [, i, k] = key.split(",").map(Number), [radius, opacity] = sizes[k];
            svg(root, "path", { d: dots.join(""), stroke: COLORS[i] || OTHERS, "stroke-width": (2 * radius * scale).toFixed(2), opacity, class: "stars" });
        });

        // підказка: день — за стовпчиком, година — за висотою курсора
        const cells = hourCells(messages, authors);
        for (let n = 0; n < size; n++) {
            const day = first + n;
            const column = svg(root, "rect", { x: xOf(n), y: top0, width: step, height: bottom - top0, fill: "transparent", class: "column" });
            this.hover(column, event => {
                if (!covered(day, this.bounds)) return [date(day), OUTSIDE_TEXT];
                const box = column.getBoundingClientRect();
                const hour = Math.max(0, Math.min(23, Math.floor(24 * (event.clientY - box.top) / (box.height || 1))));
                const cell = cells.get(day * 24 + hour);
                return [`${date(day)}, ${hour}:00–${hour}:59`, ...(cell
                    ? [...authors, "Інші"].map((a, i) => `${a}: ${cell[i]}`).filter((_, i) => i < authors.length || cell[i])
                    : ["Повідомлень немає"])];
            });
        }
        this.monthAxis(root, bottom + 22, xOf);
        this.notes(root, 450, ["Одна зірка — одне повідомлення: зліва направо дні року, згори вниз години."]);
    }

    private weekLines(w: Week, authors: string[]): string[] {
        const total = Math.max(1, w.counts.reduce((a, b) => a + b, 0)), length = w.to - w.from + 1;
        return [w.from === w.to ? date(w.from) : `${date(w.from)} – ${date(w.to)}`,
            ...[...authors, "Інші"].map((a, i) => `${a}: ${w.counts[i]} (${(100 * w.counts[i] / total).toFixed(0)}%)`)
                .filter((_, i) => i < authors.length || w.counts[i]),
            ...(length < 7 ? [`Неповний тиждень, днів: ${length}`] : [])];
    }

    // ---------- Річка розмови ----------
    private river(parent: Element, messages: Message[], authors: string[]) {
        const list = weeks(messages, authors, this.year, this.bounds), [first, size] = yearSpan(this.year);
        const [root, wide] = this.broad(parent, 460), left = 20, right = wide - 20, top0 = 62, bottom = 382;
        const xOf = (n: number) => left + (right - left) * n / size;
        this.shadeOutside(root, xOf, top0, bottom);

        // русло звивається для краси, а ширина в кожному тижні показує кількість повідомлень
        const alone = authors.length < 2;         // одному авторові віддаємо всю висоту
        const bed = (n: number) => (alone ? bottom - 40 : (top0 + bottom) / 2) + 20 * Math.sin(n / 49);
        const most = authors.map((_, i) => Math.max(0, ...list.map(w => w.counts[i])));
        const unit = (alone ? 235 : 118) / Math.max(1, ...most);
        const stops = list.map(w => ({ n: (w.from + w.to + 1) / 2 - first, counts: w.counts }));
        // крайні тижні тягнемо до краю даних, щоб річка не обривалася посеред тижня
        const ends = [{ n: list[0].from - first, counts: list[0].counts }, ...stops,
            { n: list[list.length - 1].to + 1 - first, counts: list[list.length - 1].counts }];
        /** Край берега автора i, а для -1 — саме русло. */
        const line = (i: number): [number, number][] =>
            ends.map(({ n, counts }) => [xOf(n), bed(n) + (i < 0 ? 0 : (i ? 1 : -1) * unit * counts[i])]);
        const middle = line(-1).map(p => p.map(v => v.toFixed(1)).join(" "));
        authors.forEach((_, i) => svg(root, "path", {
            d: `M${smooth(line(i))}L${[...middle].reverse().join("L")}Z`, fill: COLORS[i], class: "bank"
        }));
        svg(root, "path", { d: "M" + middle.join("L"), class: "stream" });

        list.forEach((w, k) => {
            const column = svg(root, "rect", {
                x: xOf(w.from - first), y: top0, width: xOf(w.to + 1) - xOf(w.from), height: bottom - top0, fill: "transparent", class: "column"
            });
            this.hover(column, this.weekLines(w, authors));
            // рекорд кожного підписуємо, щоб ширину річки було з чим порівняти
            authors.forEach((_, i) => {
                if (!most[i] || k !== list.findIndex(v => v.counts[i] === most[i])) return;
                const { n } = stops[k], y = bed(n) + (i ? 1 : -1) * unit * most[i];
                svg(root, "text", { x: Math.max(left + 20, Math.min(right - 20, xOf(n))), y: i ? y + 18 : y - 7, "text-anchor": "middle", class: "note peak" }, String(most[i]));
            });
        });
        this.monthAxis(root, bottom + 22, xOf);

        if (!alone) {
            const leaders = list.map(w => w.counts[0] === w.counts[1] ? -1 : w.counts[0] > w.counts[1] ? 0 : 1);
            const clear = leaders.filter(i => i >= 0), changes = clear.filter((i, k) => k && i !== clear[k - 1]).length;
            this.head(root, 22, `Лідер тижня змінювався: ${changes} ${plural(changes, "раз", "рази", "разів")}`);
            const won = (i: number) => leaders.filter(v => v === i).length;
            svg(root, "text", { x: wide / 2, y: 46, "text-anchor": "middle" },
                `Тижнів із перевагою: ${authors.map((a, i) => `${a} ${won(i)}`).join(", ")}${won(-1) ? `, порівну ${won(-1)}` : ""}`);
        }
        this.notes(root, 430, [alone ? "Ширина — кількість повідомлень за тиждень."
            : `Ширина — кількість повідомлень за тиждень: вгорі ${authors[0]}, внизу ${authors[1]}.`,
        "Числа — найбільший тиждень кожного. Перший і останній тижні бувають неповними."]);
    }

    // ---------- Рік до року ----------
    private yearly(parent: Element, _messages: Message[]) {
        const list = growth(this.messages, this.years, this.bounds), now = list.findIndex(g => g.year === this.year);
        const [root, wide] = this.broad(parent, 460), left = 66, right = wide - 60, top0 = 74, bottom = 384;
        const max = Math.max(1, ...list.map(g => Math.max(...g.values.map(v => v ?? 0))));
        const xOf = (slot: number) => left + (right - left) * slot / 366, yOf = (value: number) => bottom - (bottom - top0) * value / max;
        const show = (n: number) => n.toLocaleString("uk-UA");
        const dayMonth = (slot: number) => date(Date.UTC(LEAP, 0, 1) / 86400000 + slot).split(" ").slice(0, 2).join(" ");
        ticks(max).forEach(value => {
            svg(root, "line", { x1: left, x2: right, y1: yOf(value), y2: yOf(value), class: "gridline" });
            svg(root, "text", { x: left - 8, y: yOf(value) + 5, "text-anchor": "end", class: "note" }, show(value));
        });

        // вибраний рік малюємо останнім, поверх решти; що ближчий рік, то світліша лінія
        const labels: { x: number; y: number; year: number }[] = [];
        [...list.filter(g => g.year !== this.year), list[now]].forEach((g, k) => {
            const points = g.values.map((v, slot) => v === null ? "" : `${xOf(slot + 1).toFixed(1)} ${yOf(v).toFixed(1)}`);
            const known = points.filter(p => p), begin = g.values.findIndex(v => v !== null), end = begin + known.length - 1;
            const age = list.length < 3 ? 1 : k / (list.length - 2), grey = [[93, 169], [111, 183], [140, 202]].map(([a, b]) => Math.round(a + (b - a) * age));
            svg(root, "path", {
                d: `M${xOf(begin).toFixed(1)} ${bottom}L${known.join("L")}`,
                stroke: g.year === this.year ? NOW : `rgb(${grey.join()})`, class: g.year === this.year ? "growth now" : "growth"
            });
            labels.push({ x: xOf(end + 1) + 8, y: yOf(g.values[end] ?? 0) + 5, year: g.year });
        });
        // підписи років біля правого краю розсуваємо, щоб вони не лягали один на одного
        const edge = labels.filter(l => l.x > right - 50).sort((a, b) => a.y - b.y);
        edge.forEach((l, i) => { l.x = right + 8; if (i) l.y = Math.max(l.y, edge[i - 1].y + 16); });
        for (let i = edge.length - 1, limit = bottom + 5; i >= 0; i--, limit -= 16) edge[i].y = Math.min(edge[i].y, limit);
        labels.forEach(l => svg(root, "text", { x: l.x, y: l.y, class: l.year === this.year ? "note year-label now" : "note year-label" }, String(l.year)));

        for (let slot = 0; slot < 366; slot++) {
            const column = svg(root, "rect", { x: xOf(slot), y: top0, width: xOf(1) - left, height: bottom - top0, fill: "transparent", class: "column" });
            this.hover(column, [`Від 1 січ до ${dayMonth(slot)}`, ...[...list].reverse()
                .filter(g => g.values[slot] !== null || g.year === this.year)
                .map(g => `${g.year}: ${g.values[slot] === null ? OUTSIDE_TEXT.toLowerCase() : show(g.values[slot])}`)]);
        }
        this.monthAxis(root, bottom + 22, xOf, LEAP);

        // порівняння з попереднім роком на ту саму дату
        const current = list[now], before = list[now - 1];
        const last = Math.max(...current.values.map((v, slot) => v === null ? -1 : slot)), total = current.values[last] ?? 0;
        this.head(root, 24, `${this.year}, до ${dayMonth(last)}: ${show(total)} ${plural(total, "повідомлення", "повідомлення", "повідомлень")}`);
        const late = [current, before].filter(g => g && g.values[0] === null);
        const compare = () => {
            const past = before.values[last] ?? 0, change = past ? Math.round(100 * (total - past) / past) : NaN;
            return `${before.year} на цю саму дату: ${show(past)}`
                + (isNaN(change) ? "" : change ? `, у ${this.year} на ${show(Math.abs(change))}% ${change > 0 ? "більше" : "менше"}` : ", майже порівну");
        };
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, list.length < 2 ? "У чаті лише один рік, порівнювати ще ні з чим"
            : !before ? "Це перший рік чату, порівняти з попереднім не можна"
                : late.length ? `Відсоток не рахуємо: дані за ${late[0].year} рік починаються лише з ${dayMonth(late[0].values.findIndex(v => v !== null))}`
                    : compare());
        this.notes(root, 440, ["Лінія росте на кількість повідомлень за день і закінчується там, де закінчуються дані."]);
    }

    // ---------- Салют року ----------
    private salute(parent: Element, messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const list = months(messages, authors, this.year, this.bounds), max = Math.max(1, ...list.map(m => m.total));
        const [root, wide] = this.broad(parent, 480), most = 54;
        // на широкому екрані залпи розходяться, а ряди трохи зсуваються, щоб салют не стояв рівною сіткою
        const pitch = 128 + 0.16 * (wide - 800), slide = 0.25 * (pitch - 128);
        root.setAttribute("preserveAspectRatio", "xMidYMax meet");
        root.setAttribute("style", "overflow: visible");          // місто тягнеться на всю ширину екрана
        this.town(root, 428);
        const show = (n: number) => n.toLocaleString("uk-UA");
        const words = (n: number) => `${show(n)} ${plural(n, "повідомлення", "повідомлення", "повідомлень")}`;

        list.forEach((m, k) => {
            const cx = wide / 2 + (k % 6 - 2.5) * pitch + (k < 6 ? -slide : slide), cy = (k < 6 ? 94 : 250) + k % 2 * 22;
            if (m.total) {
                // площа залпу пропорційна кількості повідомлень; найменший залп лишаємо помітним
                const r = Math.max(8, most * Math.sqrt(m.total / max)), rays = Math.round(10 + 16 * r / most);
                let ray = 0;
                split(m.counts, rays).forEach((n, i) => {
                    let lines = "", dots = "";
                    for (const end = ray + n; ray < end; ray++) {
                        const turn = (ray + 0.5) / rays, long = r * (ray % 2 ? 1 : 0.72);
                        const [x1, y1] = polar(cx, cy, long * 0.28, turn), [x2, y2] = polar(cx, cy, long, turn);
                        lines += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
                        dots += `M${x2.toFixed(1)} ${y2.toFixed(1)}h0`;
                    }
                    if (!n) return;
                    const stroke = i < authors.length ? COLORS[i] : OTHERS, size = 0.45 + 0.55 * r / most;
                    svg(root, "path", { d: lines, stroke, "stroke-width": (2.6 * size).toFixed(2), class: "rays" });
                    svg(root, "path", { d: dots, stroke, "stroke-width": (7 * size).toFixed(2), class: "sparks" });
                });
                svg(root, "circle", { cx, cy, r: Math.min(5, r * 0.3).toFixed(1), class: "core" });
            } else (m.known ? ["без", "повідомлень"] : ["поза", "даними"]).forEach((line, i) =>
                svg(root, "text", { x: cx, y: cy + i * 18, "text-anchor": "middle", class: "note silent" }, line));
            const label = svg(root, "text", { x: cx, y: cy + most + 20, "text-anchor": "middle", class: "note" }, MONTHS[k]);
            if (m.total) svg(label, "tspan", { class: "count" }, " " + show(m.total));
            const spot = svg(root, "circle", { cx, cy, r: most + 6, fill: "transparent", class: "column" });
            this.hover(spot, [`${MONTHS_LONG[k]} ${this.year}`, ...(!m.known ? [OUTSIDE_TEXT] : [
                `Повідомлень: ${show(m.total)}`,
                ...(m.total ? [...authors, "Інші"].map((a, i) => `${a}: ${show(m.counts[i])} (${(100 * m.counts[i] / m.total).toFixed(0)}%)`)
                    .filter((_, i) => i < authors.length || m.counts[i]) : []),
                ...(m.known < m.size ? [`Неповний місяць, днів із даними: ${m.known} з ${m.size}`] : [])])]);
        });

        const best = list.map((_, k) => k).filter(k => list[k].total === max), names = best.map(k => MONTHS_LONG[k].toLowerCase()).join(", ");
        this.head(root, 24, best.length > 3 ? `Найгучніших місяців: ${best.length}, у кожному ${words(max)}`
            : `${best.length > 1 ? "Найгучніші місяці" : "Найгучніший місяць"}: ${names}, ${words(max)}`);
        const partial = MONTHS.filter((_, k) => list[k].known && list[k].known < list[k].size);
        this.notes(root, 454, ["Один залп — один місяць: що більший, то більше повідомлень. Кольори променів — частка кожного.",
            ...(partial.length ? [`Дані не за весь місяць: ${partial.join(", ")}.`] : [])]);
    }

    /** Нічне місто під салютом, лише для краси. ground — рівень землі. */
    private town(root: SVGElement, ground: number) {
        const end = 2 * this.middle(root) + 700;
        let walls = "", windows = "";
        for (let x = -700, k = 0; x < end; k++) {
            const width = 44 + 48 * noise(k, 3), height = 24 + 36 * noise(k, 4), top0 = ground - height;
            walls += `M${x.toFixed(1)} ${ground}V${top0.toFixed(1)}h${(width + 0.5).toFixed(1)}V${ground}Z`;
            for (let wx = 9, n = 0; wx < width - 12; wx += 13)
                for (let wy = 9; wy < height - 12; wy += 14, n++)
                    if (noise(k * 40 + n, 5) < 0.4) windows += `M${(x + wx).toFixed(1)} ${(top0 + wy).toFixed(1)}h6v8h-6Z`;
            x += width;
        }
        svg(root, "path", { d: walls, class: "walls" });
        svg(root, "path", { d: windows, class: "windows" });
        svg(root, "path", { d: `M-3000 ${ground - 2}H3000V${ground + 8}H-3000Z`, class: "drift" });
    }

    // ---------- Тост року ----------
    private toast(parent: Element, messages: Message[], authors: string[]) {
        const controls = html(parent, "div", "controls"), wrap = html(parent, "div", "snowwrap");
        POURS.forEach((name, i) => {
            html(controls, "button", i === this.pour ? "on" : "", name).onclick = () => { this.pour = i; this.render(); };
        });
        const all = talk(messages, authors), values = all.map(t => [t.count, t.voice, t.text + t.voice][this.pour]);
        const counts = values.slice(0, authors.length), others = values[authors.length], total = values.reduce((a, b) => a + b, 0);
        const max = Math.max(...counts) || 1, alone = authors.length < 2, timed = this.pour > 0;
        const show = (n: number) => timed ? length(n) : n.toLocaleString("uk-UA"), share = (n: number) => `${(100 * n / (total || 1)).toFixed(0)}%`;
        const root = this.canvas(wrap, 800, 500);
        // келих у власних координатах: x = 0 — вісь, вино стоїть між bottom і full, вінця — rim
        const rim = 0, full = 18, bottom = 226, foot = 310;
        const half = (y: number) => {                      // півширина келиха на висоті y; дно заокруглене
            const wall = 38 - 22 * (y - rim) / (206 - rim);
            return y < 206 ? wall : 16 * Math.sqrt(Math.max(0, 1 - ((y - 206) / (bottom - 206)) ** 2));
        };
        const side = (from: number, sign: number) => {
            const steps = Math.max(8, Math.ceil((bottom - from) / 6));
            return Array.from({ length: steps + 1 }, (_, k) => {
                const y = from + (bottom - from) * Math.sin(k / steps * Math.PI / 2);        // біля дна точки густіші
                return `${(sign * half(y)).toFixed(1)} ${y.toFixed(1)}`;
            });
        };
        const outline = (from: number) => `M${side(from, -1).join("L")}L${side(from, 1).reverse().join("L")}`;

        authors.forEach((author, i) => {
            const cx = alone ? 400 : i ? 486 : 314, tilt = alone ? 0 : i ? -9 : 9;
            const glass = svg(root, "g", { transform: `translate(${cx} 102) rotate(${tilt} 0 ${foot})` });
            // рівень рахуємо від дна, тож висота вина прямо пропорційна тому, що вибрано кнопкою
            const depth = counts[i] ? Math.max(3, (bottom - full) * counts[i] / max) : 0, level = bottom - depth;
            if (depth) {
                svg(glass, "path", { d: outline(level) + "Z", fill: COLORS[i], class: "wine" });
                const surface = { cx: 0, cy: level.toFixed(1), rx: half(level).toFixed(1), ry: (half(level) * 0.12).toFixed(1) };
                svg(glass, "ellipse", { ...surface, fill: COLORS[i] });
                svg(glass, "ellipse", { ...surface, class: "foam" });
                for (let k = 0; k < Math.round(depth / 11); k++) {
                    const r = 1.6 + 3 * noise(k, 11 + i), y = level + 8 + (depth - 20) * noise(k, 13 + i), room = half(y) - r - 3;
                    if (y + r < bottom - 4 && room > 0) svg(glass, "circle", {
                        cx: ((2 * noise(k, 17 + i) - 1) * room).toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), opacity: (0.35 + 0.5 * noise(k, 19 + i)).toFixed(2), class: "bubbles" });
                }
            }
            svg(glass, "path", { d: outline(rim), class: "glass" });
            svg(glass, "path", { d: `M0 ${bottom}V${foot - 2}M-36 ${foot}H36`, class: "glass" });
            const lines = [author, `${["Повідомлень", "Голосовими", "Разом"][this.pour]}: ${show(counts[i])} (${share(counts[i])})`,
                ...(this.pour === 2 ? [`Текст уголос: ${show(all[i].text)}`, `Голосові: ${show(all[i].voice)}`] : []),
                ...(alone || counts[i] === max ? [] : [`На ${show(max - counts[i])} менше, ніж ${authors[1 - i]}`])];
            this.hover(svg(glass, "path", { d: `M-40 ${rim}H40L24 ${foot}H-24Z`, fill: "transparent", class: "column" }), lines);
            const x = alone ? 560 : i ? 662 : 138, anchor = { x, "text-anchor": "middle" };
            const number = svg(root, "text", { ...anchor, y: 236, class: "score", style: `fill: ${COLORS[i]}; font-size: ${Math.min(44, Math.floor(390 / show(counts[i]).length))}px` }, show(counts[i]));
            svg(root, "text", { ...anchor, y: 268, class: "label" }, brief(author));
            svg(root, "text", { ...anchor, y: 292, class: "note" }, `${share(counts[i])} ${["повідомлень", "часу голосових", "усього часу"][this.pour]}`);
            if (this.pour === 2) [`текст ${show(all[i].text)}`, `голос ${show(all[i].voice)}`].forEach((line, k) =>
                svg(root, "text", { ...anchor, y: 318 + k * 20, class: "note" }, line));
            this.hover(number, lines);
        });
        // іскри там, де келихи цокаються
        if (!alone) svg(root, "path", { class: "clink", d: Array.from({ length: 9 }, (_, k) => {
            const turn = -0.18 + k * 0.045, [x1, y1] = polar(400, 86, 24, turn), [x2, y2] = polar(400, 86, k % 2 ? 56 : 44, turn);
            return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }).join("") });
        svg(root, "text", { x: 400, y: 450, "text-anchor": "middle", class: "label cheers" },
            !total ? "Голосових за цей рік немає" : `Разом ${show(total)}${[" " + plural(total, "повідомлення", "повідомлення", "повідомлень"), " голосових", " розмов"][this.pour]}${others ? `, з них ${show(others)} від інших` : ""}. Будьмо!`);
        this.notes(root, 473, [alone ? "У чаті лише один автор, тому келих повний."
            : `Рівень росте від дна пропорційно до ${["кількості повідомлень", "тривалості голосових", "часу"][this.pour]}, повний келих у лідера.`,
        ...(this.pour === 2 ? [`Текст рахуємо як сказаний уголос, ${SPEECH} символів за хвилину, і додаємо тривалість голосових.`] : [])]);
    }

    // ---------- Гірлянда емодзі ----------
    private garland(parent: Element, messages: Message[], authors: string[]) {
        const { list, total, kinds } = topEmojis(messages, authors, 10);
        if (!list.length) { html(parent, "div", "empty", "За цей рік емодзі немає."); return; }
        this.snow(parent as HTMLElement);
        const root = this.canvas(parent, 800, 480), most = 50, least = 30, sag = 50, show = (n: number) => n.toLocaleString("uk-UA");
        root.setAttribute("style", "overflow: visible");          // дріт тягнеться на всю ширину екрана
        this.head(root, 26, `Емодзі за рік: ${show(total)}, різних: ${show(kinds)}`);
        const perWire = list.length > 5 ? Math.ceil(list.length / 2) : list.length;
        const wires = list.length > 5 ? [list.slice(0, perWire), list.slice(perWire)] : [list];
        wires.forEach((items, w) => {
            const hook = wires.length > 1 ? 48 + w * 188 : 130, drop = (u: number) => hook + sag * 4 * u * (1 - u);
            let wire = "", needles = "";
            for (let part = -2; part <= 2; part++) {              // сусідні прольоти видно лише на широкому екрані
                wire += `M${part * 800} ${hook}Q${part * 800 + 400} ${hook + 2 * sag} ${part * 800 + 800} ${hook}`;
                for (let k = 0; k < 80; k++) {
                    const x = part * 800 + k * 10 + 5, y = drop((k + 0.5) / 80), lean = 5 * noise(k, 23 + w);
                    needles += `M${x} ${y.toFixed(1)}l${(lean - 7).toFixed(1)} ${k % 2 ? 7 : -7}`;
                }
            }
            svg(root, "path", { d: needles, class: "needles" });
            svg(root, "path", { d: wire, class: "wire" });
            items.forEach((item, k) => {
                const u = (k + 0.5) / items.length, x = 800 * u, top0 = drop(u), [a, b] = item.counts;
                // порядок розмірів справжній, але різницю згладжено: один емодзі-лідер не має робити решту цятками
                const r = least + (most - least) * (item.total / list[0].total) ** 0.4, y = top0 + 12 + r;
                const color = !a && !b ? OTHERS : a === (b ?? 0) ? EVEN : a > (b ?? 0) ? COLORS[0] : COLORS[1];
                svg(root, "path", { d: `M${x} ${top0.toFixed(1)}V${(top0 + 8).toFixed(1)}`, class: "thread" });
                svg(root, "rect", { x: (x - 5).toFixed(1), y: (top0 + 6).toFixed(1), width: 10, height: 8, rx: 2, class: "cap" });
                svg(root, "circle", { cx: x, cy: y.toFixed(1), r: r.toFixed(1), fill: color });
                svg(root, "circle", { cx: x, cy: y.toFixed(1), r: (r * 0.84).toFixed(1), class: "window" });
                svg(root, "text", { x, y: (y + r * 0.37).toFixed(1), "text-anchor": "middle", class: "emoji", style: `font-size: ${(r * 1.05).toFixed(1)}px` }, item.emoji);
                svg(root, "text", { x, y: (y + r + 19).toFixed(1), "text-anchor": "middle", class: "note" }, show(item.total));
                const spot = svg(root, "circle", { cx: x, cy: y.toFixed(1), r: (r + 5).toFixed(1), fill: "transparent", class: "column" });
                this.hover(spot, [`${item.emoji} разів за рік: ${show(item.total)}`, ...[...authors, "Інші"].map((name, i) => `${name}: ${show(item.counts[i])}`)
                    .filter((_, i) => i < authors.length || item.counts[i]), ...(item.reacted ? [`З них реакціями: ${show(item.reacted)}`] : [])]);
            });
        });
        this.notes(root, 450, ["Що більша кулька, то частіше емодзі; різницю розмірів згладжено, точні числа під кульками.",
            (authors.length > 1 ? "Колір — хто з двох вживав його частіше. " : "") + "Рахуємо текст, стікери й реакції, без пересланих."]);
    }

    // ---------- Мандрівка роком ----------
    /** Головні події вибраного року. rank — що показати першим, якщо подій у місяці забагато. */
    private events(authors: string[]): { day: number; rank: number; value: string; caption: string; lines: string[] }[] {
        const trip = journey(this.messages, this.year, this.settings.liveGap * 60);
        if (!trip) return [];
        const show = (n: number) => n.toLocaleString("uk-UA"), dayWord = (n: number) => `${show(n)} ${plural(n, "день", "дні", "днів")}`;
        const short = (day: number) => date(day).split(" ").slice(0, 2).join(" ");
        const moment = (m: Message) => `${date(m.day)}, ${clock(m.seconds)}`;
        const by = (m: Message) => authors.includes(m.author) ? m.author : "хтось інший";
        const { first, last, total, record, streak, silence, dialog, round } = trip;
        const result = [{ day: first.day, rank: 2, value: `${short(first.day)}, ${clock(first.seconds)}`, caption: "перше повідомлення",
            lines: [`Перше повідомлення року: ${moment(first)}`, `Написано: ${by(first)}`] }];
        if (total < 2) return result;
        if (record.count > 1 && trip.active > 1) result.push({ day: record.day, rank: 0, value: show(record.count), caption: "рекорд за день",
            lines: [`Рекорд за день: ${date(record.day)}`, `Повідомлень: ${show(record.count)}`] });
        if (streak.size > 2) result.push({ day: streak.to, rank: 4, value: dayWord(streak.size), caption: "без перерви",
            lines: [`Найдовша серія днів із повідомленнями: ${dayWord(streak.size)}`, `${date(streak.from)} – ${date(streak.to)}`] });
        if (silence && silence.seconds >= 86400) {
            const whole = Math.floor(silence.seconds / 86400), rest = Math.floor(silence.seconds % 86400 / 3600);
            const value = dayWord(whole) + (rest && whole < 10 ? ` ${rest} год` : "");
            result.push({ day: silence.from.day, rank: 3, value, caption: "найдовша тиша",
                lines: [`Найдовша тиша: ${value}`, `${moment(silence.from)} – ${moment(silence.to)}`] });
        }
        if (dialog && dialog.seconds >= 60) result.push({ day: dialog.start.day, rank: 1, value: length(dialog.seconds), caption: "найдовший діалог",
            lines: [`Найдовший живий діалог: ${length(dialog.seconds)}`, `Початок: ${moment(dialog.start)}, повідомлень: ${show(dialog.count)}`] });
        if (round) result.push({ day: round.message.day, rank: 5, value: ordinal(round.number), caption: "повідомлення року",
            lines: [`${ordinal(round.number)} повідомлення року: ${moment(round.message)}`, `Написано: ${by(round.message)}`] });
        const [begin, size] = yearSpan(this.year), whole = this.bounds[1] >= begin + size - 1;
        result.push({ day: last.day, rank: 6, value: show(total), caption: whole ? `${plural(total, "повідомлення", "повідомлення", "повідомлень")} за рік` : `усього до ${short(this.bounds[1])}`,
            lines: [`Останнє повідомлення: ${moment(last)}`, `Усього за рік: ${show(total)}`] });
        return result.sort((a, b) => a.day - b.day);
    }

    private travel(parent: Element, messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const events = this.events(authors), list = months(messages, authors, this.year, this.bounds), shown = 2;
        const root = this.canvas(parent, 800, 510), show = (n: number) => n.toLocaleString("uk-UA");
        const xs = [138, 313, 487, 662], ys = [84, 219, 354], turn = 34, r = 24;
        const active = new Set(messages.map(m => m.day)).size;
        this.head(root, 28, `${this.year} рік: ${show(messages.length)} ${plural(messages.length, "повідомлення", "повідомлення", "повідомлень")} за ${active} ${plural(active, "день", "дні", "днів")}`);
        // дорога змійкою: перший ряд праворуч, другий ліворуч, третій знову праворуч
        const right = 770, left = 30;
        const road = `M${xs[0]} ${ys[0]}H${right - turn}Q${right} ${ys[0]} ${right} ${ys[0] + turn}V${ys[1] - turn}Q${right} ${ys[1]} ${right - turn} ${ys[1]}`
            + `H${left + turn}Q${left} ${ys[1]} ${left} ${ys[1] + turn}V${ys[2] - turn}Q${left} ${ys[2]} ${left + turn} ${ys[2]}H${xs[3]}`;
        svg(root, "path", { d: road, class: "road" });
        svg(root, "path", { d: road, class: "road-line" });
        list.forEach((m, k) => {
            const row = Math.floor(k / 4), x = xs[row % 2 ? 3 - k % 4 : k % 4], y = ys[row];
            const own = events.filter(e => new Date(e.day * 86400000).getUTCMonth() === k);
            svg(root, "circle", { cx: x, cy: y, r, class: own.length ? "stop on" : m.known ? "stop" : "stop off" });
            svg(root, "text", { x, y: y + 5, "text-anchor": "middle", class: own.length ? "note stop-name" : "note" + (m.known ? "" : " silent") }, MONTHS[k]);
            // у місяці може бути багато подій: дві найцікавіші підписуємо, решта — в підказці
            const main = [...own].sort((a, b) => a.rank - b.rank).slice(0, shown);
            own.filter(e => main.includes(e)).forEach((e, i) => {
                svg(root, "text", { x, y: y + r + 20 + i * 39, "text-anchor": "middle", class: "event" }, e.value);
                svg(root, "text", { x, y: y + r + 37 + i * 39, "text-anchor": "middle", class: "note" }, e.caption);
            });
            if (own.length > shown) {
                svg(root, "circle", { cx: x + 21, cy: y - 18, r: 13, class: "more" });
                svg(root, "text", { x: x + 21, y: y - 13, "text-anchor": "middle", class: "note" }, `+${own.length - shown}`);
            }
            const spot = svg(root, "rect", { x: x - 86, y: y - r - 8, width: 172, height: 132, rx: 12, fill: "transparent", class: "column" });
            this.hover(spot, [`${MONTHS_LONG[k]} ${this.year}`, ...(!m.known ? [OUTSIDE_TEXT] : [`Повідомлень: ${show(m.total)}`, ...own.flatMap(e => e.lines)])]);
        });
        this.notes(root, 482, ["Золота зупинка — місяць із подією. Дати й подробиці — у підказці.",
            ...(list.some(m => !m.known) ? ["Темна зупинка — місяць поза даними."] : [])]);
    }

    // ---------- Зимові гори ----------
    private peaks(parent: Element, messages: Message[], authors: string[]) {
        this.snow(parent as HTMLElement);
        const before = this.year - 1, show = (n: number) => n.toLocaleString("uk-UA");
        const list = months(messages, authors, this.year, this.bounds);
        const past = months(this.messages.filter(m => yearOf(m.day) === before), authors, before, this.bounds), hasPast = past.some(m => m.total);
        const top0 = Math.max(...list.map(m => m.total)), max = Math.max(1, top0, ...past.map(m => m.total));
        const root = this.canvas(parent, 800, 480), ground = 404, tall = 252, step = 800 / 12;
        root.setAttribute("preserveAspectRatio", "xMidYMax meet");
        root.setAttribute("style", "overflow: visible");          // сніг унизу тягнеться на всю ширину екрана
        svg(root, "circle", { cx: 756, cy: 44, r: 20, class: "moon" });

        // висота обох хребтів в одному масштабі від землі, тож роки можна порівнювати на око
        const at = (n: number) => n ? Math.max(5, tall * n / max) : 0;
        const ridge = (values: number[]) => {
            const tops = values.map((n, k): [number, number] => [(k + 0.5) * step, ground - at(n)]);
            const low = (k: number): [number, number] => k < 0 ? [-26, ground] : k > 10 ? [826, ground]
                : [(k + 1) * step, ground - 0.3 * Math.min(at(values[k]), at(values[k + 1]))];
            const text = (p: [number, number]) => p.map(v => v.toFixed(1)).join(" ");
            return { tops, low, line: `M${text(low(-1))}` + tops.map((p, k) => `L${text(p)}L${text(low(k))}`).join("") };
        };
        const back = ridge(past.map(m => m.total)), front = ridge(list.map(m => m.total));
        if (hasPast) svg(root, "path", { d: back.line + "Z", class: "ridge-back" });
        svg(root, "path", { d: front.line + "Z", class: "ridge" });
        let caps = "";
        front.tops.forEach(([x, y], k) => {
            if (at(list[k].total) < 16) return;
            const toward = ([px, py]: [number, number], u: number): [number, number] => [x + (px - x) * u, y + (py - y) * u];
            const a = toward(front.low(k - 1), 0.36), b = toward(front.low(k), 0.36), deep = Math.max(a[1], b[1]) - y;
            caps += `M${[[x, y], b, [x + (b[0] - x) * 0.4, y + deep * 0.72], [x, y + deep * 1.05], [x + (a[0] - x) * 0.45, y + deep * 0.7], a]
                .map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}Z`;
        });
        svg(root, "path", { d: caps, class: "snowcap" });
        if (hasPast) svg(root, "path", { d: back.line, class: "ridge-line" });         // торішній хребет видно й там, де він нижчий

        list.forEach((m, k) => {
            const [x, y] = front.tops[k], [a, b] = [m.counts[0] || 0, m.counts[1] || 0], main = a + b;
            if (m.total) {
                const color = !main ? OTHERS : a === b ? EVEN : a > b ? COLORS[0] : COLORS[1];
                svg(root, "path", { d: `M${x.toFixed(1)} ${y.toFixed(1)}v-20`, class: "pole" });
                svg(root, "path", { d: `M${x.toFixed(1)} ${(y - 20).toFixed(1)}l15 5l-15 6Z`, fill: color, class: "flag" });
                svg(root, "text", { x: x.toFixed(1), y: (y - 26).toFixed(1), "text-anchor": "middle", class: "summit" }, show(m.total));
            }
            svg(root, "text", { x: x.toFixed(1), y: ground + 26, "text-anchor": "middle", class: m.known ? "note" : "note silent" }, MONTHS[k]);
            const spot = svg(root, "rect", { x: (k * step).toFixed(1), y: 66, width: step.toFixed(1), height: ground - 34, fill: "transparent", class: "column" });
            const was = past[k], full = m.known === m.size && was.known === was.size, change = was.total ? Math.round(100 * (m.total - was.total) / was.total) : NaN;
            this.hover(spot, [`${MONTHS_LONG[k]} ${this.year}`, ...(!m.known ? [OUTSIDE_TEXT] : [`Повідомлень: ${show(m.total)}`,
                ...(m.total ? [...authors, "Інші"].map((name, i) => `${name}: ${show(m.counts[i])} (${(100 * m.counts[i] / m.total).toFixed(0)}%)`)
                    .filter((_, i) => i < authors.length || m.counts[i]) : []),
                ...(m.known < m.size ? [`Неповний місяць, днів із даними: ${m.known} з ${m.size}`] : [])]),
            ...(!was.known ? [] : [`${MONTHS_LONG[k]} ${before}: ${show(was.total)}${full && !isNaN(change) ? change ? ` (${change > 0 ? "+" : "−"}${show(Math.abs(change))}%)` : " (майже порівну)" : ""}`])]);
        });
        svg(root, "path", { d: `M-3000 ${ground - 2}H3000V${ground + 8}H-3000Z`, class: "drift" });

        const best = MONTHS_LONG.filter((_, k) => list[k].total === top0).map(name => name.toLowerCase());
        const words = `${show(top0)} ${plural(top0, "повідомлення", "повідомлення", "повідомлень")}`;
        this.head(root, 24, best.length > 3 ? `Найвищих вершин: ${best.length}, у кожній ${words}`
            : `${best.length > 1 ? "Найвищі вершини" : "Найвища вершина"}: ${best.join(", ")}, ${words}`);
        // порівнюємо лише місяці, за які обидва роки мають усі дні
        const pairs = list.map((m, k): [Month, Month] => [m, past[k]]).filter(p => p.every(m => m.known === m.size));
        const higher = pairs.filter(([now, was]) => now.total > was.total).length;
        svg(root, "text", { x: 400, y: 50, "text-anchor": "middle" }, !hasPast ? `За ${before} рік повідомлень немає, тому гір позаду немає`
            : pairs.length ? `Вище, ніж торік: ${higher} з ${pairs.length} ${plural(pairs.length, "повного місяця", "повних місяців", "повних місяців")}`
                : "Повних місяців, які є в обох роках, ще немає");
        const partial = MONTHS.filter((_, k) => list[k].known && list[k].known < list[k].size);
        this.notes(root, 456, [`Висота — повідомлення за місяць${authors.length > 1 ? ", прапорець — хто писав більше" : ""}${hasPast ? `, пунктир — ${before} рік` : ""}.`,
            [...(partial.length ? [`Дані не за весь місяць: ${partial.join(", ")}.`] : []),
                ...(list.some(m => !m.known) ? ["Сірі назви — місяці поза даними."] : [])].join(" ")]);
    }

    // ---------- Платівка голосових ----------
    private vinyl(parent: Element, messages: Message[], authors: string[]) {
        const found = voiceDays(messages, authors), [first, size] = yearSpan(this.year), alone = authors.length < 2;
        if (!found.size) { html(parent, "div", "empty", "За цей рік голосових немає."); return; }
        const sum = (pick: (d: VoiceDay) => number) => [...found.values()].reduce((s, d) => s + pick(d), 0);
        const show = (n: number) => n.toLocaleString("uk-UA");
        const root = this.canvas(parent, 800, 470), cx = 235, cy = 235, edge = 190;
        svg(root, "circle", { cx, cy, r: edge, class: "disc" });
        for (let r = 70; r < edge; r += 13) svg(root, "circle", { cx, cy, r, class: "groove" });

        // промінь — день року за годинниковою стрілкою від 1 січня; масштаб в обох авторів однаковий.
        // Довжина — корінь із тривалості: інакше один рекордний день зробив би решту непомітними
        const middle = alone ? 68 : 124, reach = alone ? 116 : 61;
        const max = Math.max(1, ...[...found.values()].flatMap(d => d.seconds.slice(0, authors.length)));
        const from = Math.max(0, this.bounds[0] - first), to = Math.min(size, this.bounds[1] + 1 - first);
        const arc = (a: number, b: number) => {
            const [x1, y1] = polar(cx, cy, middle, a / size), [x2, y2] = polar(cx, cy, middle, b / size);
            return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${middle} ${middle} 0 ${b - a > size / 2 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        };
        if (from > 0) svg(root, "path", { d: arc(0, from), class: "track off" });
        if (to < size) svg(root, "path", { d: arc(to, size), class: "track off" });
        svg(root, "path", { d: arc(from, (from + to) / 2) + arc((from + to) / 2, to), class: "track" });
        const rays = authors.map(() => "");
        found.forEach((d, day) => authors.forEach((_, i) => {
            if (!d.seconds[i]) return;
            const long = Math.max(2, reach * Math.sqrt(d.seconds[i] / max)), side = i ? -1 : 1, turn = (day - first + 0.5) / size;
            const [x1, y1] = polar(cx, cy, middle + side * 1.5, turn), [x2, y2] = polar(cx, cy, middle + side * (1.5 + long), turn);
            rays[i] += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }));
        rays.forEach((d, i) => { if (d) svg(root, "path", { d, stroke: COLORS[i], class: "sound" }); });
        for (let n = 0; n < size; n++) {
            const day = first + n, d = found.get(day), turn = (n + 0.5) / size;
            const [x1, y1] = polar(cx, cy, 58, turn), [x2, y2] = polar(cx, cy, edge, turn);
            this.hover(svg(root, "line", { x1, y1, x2, y2, class: "hit", "stroke-width": 2 * Math.PI * 135 / size }), [date(day),
                ...(d ? [...authors, "Інші"].map((name, i) => `${name}: ${d.counts[i] ? `${length(d.seconds[i])}, ${d.counts[i]} шт.` : "немає"}`).filter((_, i) => i < authors.length || d.counts[i])
                    : [covered(day, this.bounds) ? "Голосових немає" : OUTSIDE_TEXT])]);
        }
        svg(root, "circle", { cx, cy, r: 55, class: "sticker" });
        svg(root, "text", { x: cx, y: cy - 6, "text-anchor": "middle", class: "sticker-year" }, String(this.year));
        svg(root, "text", { x: cx, y: cy + 15, "text-anchor": "middle", class: "sticker-note" }, "голосові");
        svg(root, "circle", { cx, cy: cy + 32, r: 4, class: "hole" });
        MONTHS.forEach((name, m) => {
            const turn = (Date.UTC(this.year, m, 15) / 86400000 - first) / size;
            const [x, y] = polar(cx, cy, edge + 16 + 7 * Math.abs(Math.sin(turn * 2 * Math.PI)), turn);
            svg(root, "text", { x: x.toFixed(1), y: (y + 5).toFixed(1), "text-anchor": "middle", class: "note" }, name);
        });
        // тонарм програвача, лише для краси
        svg(root, "circle", { cx: 456, cy: 44, r: 15, class: "pivot" });
        svg(root, "path", { d: "M456 44L446 106L400 141", class: "arm" });
        svg(root, "path", { d: "M405 137L392 147", class: "arm-head" });

        const x = 498, best = [...found.entries()].reduce((a, b) => b[1].total > a[1].total ? b : a), count = sum(d => d.counts.reduce((a, b) => a + b, 0));
        svg(root, "text", { x, y: 116, class: "big" }, length(sum(d => d.total)));
        svg(root, "text", { x, y: 140, class: "note" }, `голосових за ${this.year} рік, ${show(count)} шт.`);
        svg(root, "text", { x, y: 194, class: "big record" }, length(best[1].total));
        svg(root, "text", { x, y: 218, class: "note" }, `${dayOf(best[0])}, рекордний день`);
        const strangers = sum(d => d.counts[authors.length]);
        [...authors, ...(strangers ? ["Інші"] : [])].forEach((name, i) => {
            const y = 268 + i * 28, side = i >= authors.length ? ", не на платівці" : alone ? "" : i ? ", усередину" : ", назовні";
            svg(root, "circle", { cx: x + 6, cy: y - 6, r: 6, fill: i < authors.length ? COLORS[i] : OTHERS });
            svg(root, "text", { x: x + 20, y }, `${brief(name, 12)}${side}: ${length(sum(d => d.seconds[i]))}`);
        });
        ["Один промінь — один день,", "що довший, то більше наговорено.", ...(from > 0 || to < size ? ["Пунктир — дні поза даними."] : [])]
            .forEach((line, i) => svg(root, "text", { x, y: 372 + i * 20, class: "note" }, line));
    }

    // ---------- Годинник із зозулею ----------
    private cuckoo(parent: Element, messages: Message[], authors: string[]) {
        const all = mornings(messages, authors), known = all.map(m => m.at.size >= MORNINGS), alone = authors.length < 2;
        if (!known.includes(true)) {
            html(parent, "div", "empty", `Замало ранків: щоб побачити звичний час, потрібно щонайменше ${MORNINGS} днів із повідомленням між 05:00 і 12:00.`);
            return;
        }
        this.snow(parent as HTMLElement);
        const root = this.canvas(parent, 800, 480), minutes = all.map(m => Math.round(m.spread / 60));
        const lapse = (n: number) => n < 60 ? `${n} хв` : n % 60 ? `${Math.floor(n / 60)} год ${n % 60} хв` : `${n / 60} год`;
        const days = (n: number) => `${n} ${plural(n, "ранок", "ранки", "ранків")}`;
        const few = (i: number) => `замало ранків: ${all[i].at.size} із ${MORNINGS} потрібних`;

        const best = !known[1] ? 0 : !known[0] ? 1 : minutes[1] < minutes[0] ? 1 : 0, other = 1 - best;
        const duel = known[0] && known[1], tie = duel && Math.abs(minutes[0] - minutes[1]) < NECK_AND_NECK;
        this.head(root, 26, `Німецька пунктуальність: ${tie ? "нічия" : `${brief(authors[best])}, ±${lapse(minutes[best])}`}`);
        this.notes(root, 50, [tie ? authors.map((name, i) => `${brief(name)}: ±${lapse(minutes[i])}`).join(", ") + " від свого звичного часу" : duel ? `${brief(authors[other])}: ±${lapse(minutes[other])} від свого звичного часу`
            : alone ? `Стільки від свого звичного часу, ${days(all[0].at.size)}` : `${brief(authors[other])}: ${few(other)}`]);

        this.cuckooClock(root, 200, all, known, minutes.map(n => `±${lapse(n)}`));
        this.hover(svg(root, "rect", { x: 92, y: 66, width: 216, height: 234, rx: 14, fill: "transparent", class: "hit" }), ["Звичний час першого повідомлення",
            ...authors.map((name, i) => `${name}: ${known[i] ? `${clock(all[i].usual)}, ±${lapse(minutes[i])}, ${days(all[i].at.size)}` : few(i)}`)]);
        authors.forEach((name, i) => {
            const lines = [name];
            if (known[i]) {
                const byTime = [...all[i].at.entries()].sort((a, b) => a[1] - b[1]), last = byTime.reduce((a, b) => b[1] > a[1] ? b : a);
                lines.push(`У половині ранків відхилення не більше за ${lapse(minutes[i])}`, `Найраніше: ${clock(byTime[0][1])}, ${dayOf(byTime[0][0])}`, `Найпізніше: ${clock(last[1])}, ${dayOf(last[0])}`);
            } else lines.push(few(i)[0].toUpperCase() + few(i).slice(1));
            this.hover(svg(root, "rect", { x: i ? 204 : 60, y: 302, width: 136, height: 122, rx: 14, fill: "transparent", class: "hit" }), lines);
        });

        // праворуч: наскільки раніше чи пізніше, ніж зазвичай; шкала спільна й охоплює всі ранки обох
        const bins = 24, left = 392, right = 772, tall = 92, wide = (right - left) / bins;
        const off = all.map((m, i) => known[i] ? [...m.at.values()].map(s => (s - m.usual) / 60) : []);
        const reach = Math.max(1, Math.ceil(off.flat().reduce((max, v) => Math.max(max, Math.abs(v)), 0) / 60)), bin = reach * 120 / bins;
        const share = off.map(list => {
            const counts: number[] = Array(bins).fill(0);
            list.forEach(v => counts[Math.min(bins - 1, Math.floor((v + reach * 60) / bin))]++);
            return counts;
        });
        const most = Math.max(...share.flatMap((counts, i) => counts.map(n => n / Math.max(1, off[i].length))));
        const place = (v: number) => left + (v + reach * 60) / (reach * 120) * (right - left);
        authors.forEach((name, i) => {
            const base = alone ? 290 : i ? 366 : 212;
            svg(root, "text", { x: left, y: base - tall - 2, class: "label", style: `fill: ${SHORES[i][0]}` }, brief(name));
            svg(root, "text", { x: right, y: base - tall - 2, "text-anchor": "end", class: "note" }, known[i] ? `зазвичай о ${clock(all[i].usual)}` : "замало ранків");
            if (known[i]) {
                const half = place(minutes[i]) - place(0);
                svg(root, "rect", { x: (place(0) - half).toFixed(1), y: base - tall + 8, width: (2 * half).toFixed(1), height: tall - 8, fill: COLORS[i], class: "usual" });
                const paint = this.fade(root, "cuckoo" + i, base - tall, base, [[0, SHORES[i][0], 1], [1, COLORS[i], 0.6]]);
                share[i].forEach((n, k) => {
                    const from = -reach * 60 + k * bin, high = n ? Math.max(2, (tall - 12) * n / off[i].length / most) : 0, x = left + k * wide;
                    if (n) svg(root, "rect", { x: (x + 1).toFixed(1), y: (base - high).toFixed(1), width: (wide - 2).toFixed(1), height: high.toFixed(1), rx: 2, fill: paint, class: "morning" });
                    const near = Math.min(Math.abs(from), Math.abs(from + bin)), side = from < 0 ? "раніше" : "пізніше";
                    this.hover(svg(root, "rect", { x: x.toFixed(1), y: base - tall + 8, width: wide.toFixed(1), height: tall - 8, fill: "transparent", class: "column" }),
                        [`${near ? `На ${lapse(near)} – ${lapse(near + bin)}` : `До ${lapse(bin)}`} ${side}, ніж зазвичай`, `${name}: ${days(n)} із ${off[i].length}`]);
                });
                svg(root, "path", { d: `M${place(0)} ${base - tall + 8}V${base}`, class: "as-usual" });
            }
            svg(root, "path", { d: `M${left} ${base}H${right}`, class: "grid" });
        });
        const foot = alone ? 290 : 366;
        [["start", left, `−${reach} год`], ["middle", place(0), "як завжди"], ["end", right, `+${reach} год`]].forEach(([anchor, x, text]) =>
            svg(root, "text", { x, y: foot + 20, "text-anchor": anchor, class: "note" }, String(text)));
        svg(root, "text", { x: place(-reach * 30).toFixed(1), y: foot + 40, "text-anchor": "middle", class: "note" }, "← раніше");
        svg(root, "text", { x: place(reach * 30).toFixed(1), y: foot + 40, "text-anchor": "middle", class: "note" }, "пізніше →");
        this.notes(root, 446, ["Перше повідомлення кожного ранку, 05:00–12:00. Стрілка — звичний час, нижча шишка — більший розкид.",
            "Висота стовпчика — частка ранків. У половині ранків відхилення не більше за ±."]);
    }

    /** Шварцвальдський годинник: стрілка на кожного автора, ланцюг тим довший, чим більший розкид. */
    private cuckooClock(root: SVGElement, cx: number, all: Morning[], known: boolean[], labels: string[]) {
        const chain = 292, widest = Math.max(1, ...all.map((m, i) => known[i] ? m.spread : 0));
        all.forEach((m, i) => {
            const x = cx + (i ? 46 : -46), long = 18 + (known[i] ? 56 * m.spread / widest : 0), y = chain + long;
            let links = "", scales = "";
            for (let k = 0; k < long; k += 5.5) links += `M${x - 1.6} ${(chain + k).toFixed(1)}a1.6 2.8 0 1 0 3.2 0a1.6 2.8 0 1 0 -3.2 0`;
            svg(root, "path", { d: links, class: "links" });
            svg(root, "ellipse", { cx: x, cy: (y + 20).toFixed(1), rx: 11, ry: 21, fill: COLORS[i] });
            [[6, 0], [12, 1], [18, 0], [24, 1], [30, 0]].forEach(([dy, odd]) => [-1, 0, 1].forEach(n => {
                const at = n * 5.5 + (odd ? 2.7 : 0);
                if (Math.abs(at) < 8) scales += `M${(x + at - 2.7).toFixed(1)} ${(y + dy + 2).toFixed(1)}q2.7 4 5.4 0`;
            }));
            svg(root, "path", { d: scales, class: "scales" });
            svg(root, "text", { x: x + (i ? 17 : -17), y: (y + 26).toFixed(1), "text-anchor": i ? "start" : "end", class: "swing", style: `fill: ${SHORES[i][0]}` }, known[i] ? labels[i] : "?");
        });
        svg(root, "path", { d: `M${cx} 280L${cx + 10} 336`, class: "rod" });
        svg(root, "circle", { cx: cx + 11, cy: 342, r: 11, class: "bob" });
        svg(root, "path", { d: `M${cx - 75} 158L${cx} 94L${cx + 75} 158V292Q${cx} 312 ${cx - 75} 292Z`, fill: this.fade(root, "cuckoo-wood", 94, 306, [[0, "#935a2c", 1], [1, "#552e14", 1]]), class: "hut" });
        svg(root, "path", { d: [0, 1, 2, 3, 4, 5, 6].map(k => `M${cx - 74} ${174 + k * 18}h148`).join(""), class: "planks" });
        svg(root, "path", { d: `M${cx - 104} 166L${cx} 72L${cx + 104} 166L${cx + 90} 175L${cx} 94L${cx - 90} 175Z`, class: "eaves" });
        let caps = "";
        for (let k = 0; k <= 8; k++) for (const side of k ? [-1, 1] : [1]) {
            const x = cx + side * 12.6 * k, y = 74 + 11.6 * k;
            caps += `M${(x - 8).toFixed(1)} ${y.toFixed(1)}q8 -7 16 0q-3 6 -8 3q-5 3 -8 -3Z`;
        }
        svg(root, "path", { d: caps, class: "snowcaps" });
        [[-72, 172, 200], [-75, 198, 160], [72, 172, -20], [75, 198, 20], [-75, 276, 150], [75, 276, 30]].forEach(([x, y, turn]) => {
            const leaf = svg(root, "g", { transform: `translate(${cx + x} ${y}) rotate(${turn})` });
            svg(leaf, "path", { d: "M0 0C7 -7 18 -8 27 0C18 8 7 7 0 0Z", class: "oak" });
            svg(leaf, "path", { d: "M2 0H23", class: "vein" });
        });
        // віконце, ставні й сама зозуля
        svg(root, "rect", { x: cx - 17, y: 120, width: 34, height: 36, rx: 4, class: "nest" });
        [-33, 18].forEach(x => svg(root, "rect", { x: cx + x, y: 120, width: 15, height: 36, rx: 2, class: "shutter" }));
        svg(root, "ellipse", { cx, cy: 143, rx: 9.5, ry: 12, class: "bird" });
        svg(root, "circle", { cx: cx + 2, cy: 129, r: 7, class: "bird" });
        svg(root, "path", { d: `M${cx + 8} 127l10 2.5l-10 3Z`, class: "beak" });
        svg(root, "path", { d: `M${cx - 5} 139q-10 4 -10 12q8 0 13 -6Z`, class: "wing" });
        svg(root, "circle", { cx: cx + 4, cy: 127.5, r: 1.3, class: "nest" });

        const cy = 228;
        svg(root, "circle", { cx, cy, r: 52, class: "rim" });
        svg(root, "circle", { cx, cy, r: 47, class: "dial-face" });
        ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => {
            const [x, y] = polar(cx, cy, 37, i / 12);
            svg(root, "text", { x: x.toFixed(1), y: (y + 4).toFixed(1), "text-anchor": "middle", class: "roman" }, n);
        });
        all.forEach((m, i) => {
            if (!known[i]) return;
            const [x, y] = polar(cx, cy, i ? 23 : 31, m.usual / 43200);          // різна довжина й товщина: видно обидві, навіть коли час той самий
            svg(root, "path", { d: `M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`, stroke: COLORS[i], "stroke-width": i ? 3 : 6.5, class: "pointer" });
        });
        svg(root, "circle", { cx, cy, r: 4, class: "rim" });
    }

    // ---------- Землі Німеччини ----------
    private lands(parent: Element) {
        // лічильник не скидається щороку: рахуємо весь чат до кінця вибраного року
        const until = this.messages.filter(m => yearOf(m.day) <= this.year), list = conquest(until.map(m => m.day)), total = until.length;
        const show = (n: number) => Math.round(n).toLocaleString("uk-UA"), word = (n: number) => plural(n, "повідомлення", "повідомлення", "повідомлень");
        const done = list.filter(l => l.full !== null), now = list[done.length], last = done[done.length - 1];
        const paint = (day: number) => LAND_YEARS[(yearOf(day) - this.years[0]) % LAND_YEARS.length];
        const percent = (part: number) => part > 0 && part < 0.01 ? "менше ніж 1%" : `${Math.floor(100 * part)}%`;
        const root = this.canvas(parent, 800, 490);
        this.farStars(root, 470);
        this.head(root, 26, now ? `Заповнено ${done.length} ${plural(done.length, "земля", "землі", "земель")} із ${LANDS.length}` : "Уся Німеччина заповнена!");
        this.notes(root, 50, [last ? `Остання: ${last.land.name}, ${date(last.full as number)}` : `Перша буде ${now.land.name}: ще ${show(now.left)} ${word(now.left)}`]);

        const lines = list.map(({ land, full, part, left }) => [land.name, `Площа: ${show(land.area)} км²`,
            ...(full !== null ? [`Заповнено ${date(full)}`] : [...(part ? [`Заповнено ${percent(part)}`] : ["Ще попереду"]), `Лишилося: ${show(left)} ${word(left)}`])]);
        const scale = 0.352, map = svg(root, "g", { transform: `translate(8 72) scale(${scale})` });
        list.forEach(({ land, full, part }, i) => {
            const d = outline(land);
            svg(map, "path", { d, class: "land", ...(full !== null ? { style: `fill: ${paint(full)}` } : {}) });
            if (full === null && part) {
                svg(svg(svg(root, "defs"), "clipPath", { id: "land-now" }), "path", { d, "clip-rule": "evenodd" });
                const y = level(land, part);
                svg(map, "rect", { x: 0, y: y.toFixed(1), width: WIDTH, height: (1000 - y).toFixed(1), fill: paint(until[total - 1].day), "clip-path": "url(#land-now)" });
            }
            this.hover(svg(map, "path", { d, class: "border" }), lines[i]);
        });
        // підписи поверх меж; на міста-землі й Саарланд рік не вміщається, він є в списку
        list.forEach(({ land, full, part }) => {
            const text = full !== null ? String(yearOf(full)) : part ? percent(part) : "";
            if (text && land.area > 5000) svg(root, "text", { x: (8 + scale * land.label[0]).toFixed(1), y: (77 + scale * land.label[1]).toFixed(1), "text-anchor": "middle", class: full !== null ? "land-year" : "land-year now" }, text);
        });

        list.forEach(({ land, full, part }, i) => {
            const x = i < 8 ? 292 : 540, y = 90 + (i % 8) * 38;
            svg(root, "circle", { cx: x + 5, cy: y - 5, r: 5, class: "land-dot", ...(full !== null ? { style: `fill: ${paint(full)}; stroke: ${paint(full)}` } : part ? { style: `stroke: ${NOW}` } : {}) });
            svg(root, "text", { x: x + 17, y, class: full !== null || part ? "land-name" : "land-name later" }, land.name);
            svg(root, "text", { x: x + 17, y: y + 16, class: "land-note" }, full !== null ? date(full) : part ? `зараз, ${percent(part)}` : `${show(land.area)} км²`);
            this.hover(svg(root, "rect", { x: x - 4, y: y - 17, width: 244, height: 37, rx: 8, fill: "transparent", class: "column" }), lines[i]);
        });
        const share = Math.min(1, total / COUNTRY), left = 296, width = 484;
        svg(root, "rect", { x: left, y: 392, width, height: 9, rx: 4.5, class: "land-track" });
        svg(root, "rect", { x: left, y: 392, width: (width * share).toFixed(1), height: 9, rx: 4.5, fill: NOW });
        const later = this.year < this.years[this.years.length - 1];
        svg(root, "text", { x: left, y: 421, class: "note" }, `${later ? `До кінця ${this.year} року` : "Разом"}: ${show(total)} із ${show(COUNTRY)} км², ${percent(share)} країни`);
        this.notes(root, 458, ["Одне повідомлення — один квадратний кілометр. Рахується весь чат, від першого повідомлення.",
            "Землі заповнюються від найменшої до найбільшої, колір — рік."]);
    }

    // ---------- Дорога Німеччиною ----------
    private road(parent: Element, messages: Message[], authors: string[]) {
        const found = voiceDays(messages, authors), slots = authors.length + 1;
        if (!found.size) { html(parent, "div", "empty", "За цей рік голосових немає, тож машина ще на старті."); return; }
        const perMonth = MONTHS.map(() => Array<number>(slots).fill(0));
        found.forEach((d, day) => d.seconds.forEach((n, i) => perMonth[new Date(day * 86400000).getUTCMonth()][i] += n));
        const seconds = perMonth.reduce((sum, month) => sum.map((n, i) => n + month[i]), Array<number>(slots).fill(0));
        const km = (s: number) => s / 3600 * CRUISE, show = (s: number) => Math.round(km(s)).toLocaleString("uk-UA"), total = seconds.reduce((a, b) => a + b, 0);
        const names = [...authors, "Інші"], strangers = seconds[authors.length] > 0;
        const place = (s: number) => {
            const { laps, leg, part } = whereabouts(km(s));
            return { laps, leg, part, road: `${CITIES[leg].name} — ${CITIES[(leg + 1) % CITIES.length].name}` };
        };

        const root = this.canvas(parent, 800, 490);
        this.farStars(root, 470);
        this.head(root, 26, `Поки ви говорили, можна було проїхати ${show(total)} км`);
        const turns = km(total) / LAP, near = Math.round(turns * 10) / 10;
        this.notes(root, 50, [turns < 1 ? `Це ${Math.floor(100 * turns)}% кола Німеччиною` : `Це ${near.toLocaleString("uk-UA")} ${near % 1 ? "кола" : plural(near, "коло", "кола", "кіл")} Німеччиною`]);

        const scale = 0.352, left = 14, top0 = 72, at = ([x, y]: [number, number]): [number, number] => [left + scale * x, top0 + scale * y];
        const map = svg(root, "g", { transform: `translate(${left} ${top0}) scale(${scale})` });
        svg(map, "path", { d: LANDS.map(outline).join(""), class: "country" });
        const track = "M" + CITIES.flatMap((_, leg) => Array.from({ length: 12 }, (_none, k) => bend(leg, k / 12).map(n => n.toFixed(1)).join(" "))).join("L") + "Z";
        ["asphalt-glow", "asphalt", "lane"].forEach(name => svg(map, "path", { d: track, class: name }));
        const shift: Record<City["side"], [number, number, string]> = { top: [0, -9, "middle"], right: [11, 5, "start"], left: [-8, 5, "end"], bottom: [0, 19, "middle"], below: [6, 16, "start"] };
        let passed = 0;
        CITIES.forEach((city, i) => {
            const [x, y] = at(city.at), [dx, dy, anchor] = shift[city.side];
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.6, class: "town" });
            svg(root, "text", { x: (x + dx).toFixed(1), y: (y + dy).toFixed(1), "text-anchor": anchor, class: "town-name" }, city.name);
            this.hover(svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 12, fill: "transparent", class: "column" }),
                [city.name, i ? `${Math.round(passed).toLocaleString("uk-UA")} км від Гамбурга за маршрутом` : "Старт і фініш кола", `Далі: ${CITIES[(i + 1) % CITIES.length].name}`]);
            passed += LEGS[i];
        });
        // машини різного розміру: коли обидві в одному місці, видно й ту, що знизу
        authors.forEach((name, i) => {
            if (!seconds[i]) return;
            const { laps, leg, part, road } = place(seconds[i]), [x, y] = at(bend(leg, part));
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: i ? 5 : 8.5, fill: COLORS[i], class: "car" });
            this.hover(svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: i ? 5.5 : 14, fill: "transparent", class: "column" }), [`${name}: ${show(seconds[i])} км`, `Коло ${laps + 1}, ${road}`]);
        });

        // синій щит: кілометри кожного
        const x = 312, wide = 478, rows = strangers ? names : authors;
        svg(root, "rect", { x, y: 70, width: wide, height: 52 + 25 * (rows.length + (rows.length > 1 ? 1 : 0)), rx: 10, class: "motorway" });
        svg(root, "rect", { x: x + 14, y: 80, width: 62, height: 26, rx: 5, class: "road-plate" });
        svg(root, "text", { x: x + 45, y: 99, "text-anchor": "middle", class: "plate-text" }, `A ${String(this.year).slice(2)}`);
        svg(root, "text", { x: x + 90, y: 99, class: "board-text" }, `Голосовими Німеччиною, ${this.year}`);
        const line = (y: number, name: string, s: number, color?: string) => {
            if (color) svg(root, "circle", { cx: x + 22, cy: y - 5, r: 6, fill: color, class: "car" });
            svg(root, "text", { x: x + 38, y, class: "board-text" }, name);
            svg(root, "text", { x: x + 330, y, "text-anchor": "end", class: "board-text" }, length(s));
            svg(root, "text", { x: x + wide - 16, y, "text-anchor": "end", class: "board-text" }, `${show(s)} км`);
        };
        rows.forEach((name, i) => line(130 + 25 * i, brief(name), seconds[i], i < authors.length ? COLORS[i] : OTHERS));
        if (rows.length > 1) line(130 + 25 * rows.length, "Разом", total);

        // кілометри за місяцями; масштаб від нуля
        const roof = strangers ? 262 : 240, ground = 388, step = wide / 12, bar = step * 0.68, most = Math.max(...perMonth.map(m => m.reduce((a, b) => a + b, 0)));
        svg(root, "text", { x, y: roof - 6, class: "note" }, "Кілометрів за місяць");
        perMonth.forEach((month, m) => {
            const sum = month.reduce((a, b) => a + b, 0), from = x + m * step + (step - bar) / 2;
            let y = ground;
            month.forEach((s, i) => {
                const high = (ground - roof - 22) * s / most;
                y -= high;
                if (s) svg(root, "rect", { x: from.toFixed(1), y: y.toFixed(1), width: bar.toFixed(1), height: high.toFixed(1), fill: i < authors.length ? COLORS[i] : OTHERS, class: "haul" });
            });
            if (sum) svg(root, "text", { x: (from + bar / 2).toFixed(1), y: (y - 5).toFixed(1), "text-anchor": "middle", class: "haul-text" }, show(sum));
            svg(root, "text", { x: (from + bar / 2).toFixed(1), y: ground + 18, "text-anchor": "middle", class: "note" }, MONTHS[m]);
            const start = Date.UTC(this.year, m, 1) / 86400000, end = Date.UTC(this.year, m + 1, 1) / 86400000 - 1;
            this.hover(svg(root, "rect", { x: (x + m * step).toFixed(1), y: roof, width: step.toFixed(1), height: ground - roof + 24, fill: "transparent", class: "column" }), [`${MONTHS_LONG[m]} ${this.year}`,
                ...(sum ? rows.map((name, i) => `${name}: ${show(month[i])} км, ${length(month[i])}`) : [end < this.bounds[0] || start > this.bounds[1] ? OUTSIDE_TEXT : "Голосових немає"]), ...(sum && rows.length > 1 ? [`Разом: ${show(sum)} км`] : [])]);
        });
        svg(root, "path", { d: `M${x} ${ground}h${wide}`, class: "grid" });

        const cars = authors.filter((_, i) => seconds[i]).map(name => { const { laps, road } = place(seconds[authors.indexOf(name)]); return `${brief(name, 12)}: коло ${laps + 1}, ${road}`; });
        svg(root, "text", { x: 400, y: 438, "text-anchor": "middle", class: "note where" }, cars.join(". "));
        this.notes(root, 460, [`Година голосових — ${CRUISE} км, рекомендована швидкість на автобані. Щороку старт із Гамбурга.`,
            `Одне коло — ${CITIES.length} міст і ${Math.round(LAP).toLocaleString("uk-UA")} км, якщо рахувати по прямій між ними.`]);
    }

    // ---------- Куля на наступний рік ----------
    private globe(parent: Element, _messages: Message[], _authors: string[]) {
        this.snow(parent as HTMLElement);
        const next = this.year + 1, plan = forecast(this.messages, this.year, this.bounds);
        const show = (n: number) => n.toLocaleString("uk-UA"), dayWord = (n: number) => `${show(n)} ${plural(n, "день", "дні", "днів")}`;
        const word = (n: number) => plural(n, "повідомлення", "повідомлення", "повідомлень");
        /** Прогноз не може бути точним до одиниць: лишаємо дві перші цифри. */
        const rough = (n: number) => { const unit = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return show(Math.round(n / unit) * unit); };
        const pace = (n: number) => n.toLocaleString("uk-UA", { maximumFractionDigits: n < 1 ? 2 : 1 });
        const speed = Math.round(plan.pace * 10) / 10;
        const root = this.canvas(parent, 800, 490);
        this.head(root, 24, `Прогноз на ${next} рік`);
        this.ball(root, String(next));

        const x = 440;
        if (plan.state !== "ready") {
            const last = this.years[this.years.length - 1], lines = plan.state === "known"
                ? [`${next} рік уже є в даних`, "Вгадувати тут нічого.", `Вибери вгорі ${last}, щоб побачити`, `прогноз на ${last + 1} рік.`]
                : ["Для прогнозу замало даних", `За ${this.year} рік є ${dayWord(plan.days)} і ${show(plan.count)} ${word(plan.count)},`,
                    "а потрібно щонайменше", `${FORECAST_DAYS} днів і ${FORECAST_MESSAGES} повідомлень.`];
            lines.forEach((line, i) => svg(root, "text", { x, y: 200 + (i ? 12 + i * 24 : 0), class: i ? "note" : "label" }, line));
            return;
        }
        const until = `Зараз (${date(this.bounds[1])})`;
        const reach = (target: Target, what: string) => [`${ordinal(target.number)} ${what} чату: приблизно ${date(target.day)}`,
            `${until}: ${show(target.now)}`, `Темп ${this.year} року: ${pace(target.pace)} на день`, `Лишилося: ${show(target.number - target.now)}`];
        const rows: { value: string; caption: string; lines: string[] }[] = [];
        if (plan.messages) rows.push({ value: `≈ ${dayOf(plan.messages.day)}`, caption: `${ordinal(plan.messages.number)} повідомлення чату`, lines: reach(plan.messages, "повідомлення") });
        rows.push({ value: `≈ ${rough(plan.total)}`, caption: `повідомлень за ${next} рік`,
            lines: [`Повідомлень за ${next} рік: приблизно ${rough(plan.total)}`, `За ${this.year} рік: ${show(plan.count)} за ${dayWord(plan.days)}`] });
        if (plan.voices && plan.voices.number >= 50) rows.push({ value: `≈ ${dayOf(plan.voices.day)}`, caption: `${ordinal(plan.voices.number)} голосове чату`, lines: reach(plan.voices, "голосове") });
        else if (!isNaN(plan.voiceTotal)) rows.push({ value: `≈ ${rough(plan.voiceTotal)}`, caption: `голосових за ${next} рік`, lines: [`Голосових за ${next} рік: приблизно ${rough(plan.voiceTotal)}`] });
        const top0 = rows.length > 2 ? 122 : 168;
        rows.forEach(({ value, caption, lines }, i) => {
            const y = top0 + i * 100;
            svg(root, "text", { x, y, class: i || !plan.messages ? "big" : "big record" }, value);
            svg(root, "text", { x, y: y + 26, class: "note" }, caption);
            this.hover(svg(root, "rect", { x: x - 12, y: y - 40, width: 330, height: 80, rx: 12, fill: "transparent", class: "column" }), lines);
        });
        this.notes(root, 460, [`Це лише прогноз за темпом ${this.year} року: ${pace(speed)} ${speed % 1 ? "повідомлення" : word(speed)} на день (${dayWord(plan.days)} із даними).`,
            "Писатимете частіше — дати настануть раніше."]);
    }

    /** Скляна куля з будинком і снігом; year — напис у небі. */
    private ball(root: SVGElement, year: string) {
        const ball = svg(root, "g", { transform: "translate(210 212) scale(2.15) translate(-113 -100)" });
        svg(ball, "path", { d: "M62 176H164L176 204H50Z", class: "stand" });
        svg(ball, "rect", { x: 58, y: 172, width: 110, height: 8, rx: 3, class: "cap" });
        svg(ball, "circle", { cx: 113, cy: 100, r: 78, class: "sky" });
        svg(ball, "path", { d: "M42.8 134Q80 116 113 128T183.2 134A78 78 0 0 1 42.8 134Z", class: "drift" });
        svg(ball, "path", { d: "M88 130V108H124V130Z", class: "house" });
        svg(ball, "path", { d: "M82 110L106 88L130 110Z", class: "roof" });
        svg(ball, "rect", { x: 100, y: 115, width: 10, height: 15, class: "door" });
        svg(ball, "path", { d: "M146 132L157 100L168 132ZM149 116L157 92L165 116Z", class: "fir" });
        svg(ball, "text", { x: 113, y: 62, "text-anchor": "middle", class: "globe-year" }, year);
        let flakes = "";
        for (let k = 0; k < 34; k++) {
            const [x, y] = polar(113, 96, 66 * Math.sqrt(noise(k, 31)), noise(k, 37));
            if (y > 66 || y < 40 || Math.abs(x - 113) > 34) flakes += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;       // не на написі
        }
        svg(ball, "path", { d: flakes, class: "flurry" });
        svg(ball, "circle", { cx: 113, cy: 100, r: 78, class: "glass thin" });
        svg(ball, "path", { d: "M52 84Q58 56 80 40", class: "glint" });
    }

    // ---------- Північне сяйво ----------
    private aurora(parent: Element, _messages: Message[], _authors: string[]) {
        const found = evenings(this.messages, this.year, this.bounds), [first, size] = yearSpan(this.year);
        const [root, wide] = this.broad(parent, 470), left = 58, right = wide - 10, top0 = 66, bottom = 386, step = (right - left) / size;
        root.setAttribute("preserveAspectRatio", "xMidYMax meet");
        root.setAttribute("style", "overflow: visible");          // ліс унизу тягнеться на всю ширину екрана
        const span = 86400 - EVENING_START + NIGHT_END, midnight = 86400 - EVENING_START;
        const xOf = (n: number) => left + n * step, yOf = (late: number) => bottom - (bottom - top0) * late / span;
        this.farStars(root, 300);
        this.shadeOutside(root, xOf, top0, bottom);
        [0, 3, 6, 8].forEach(h => {
            const y = yOf(h * 3600);
            svg(root, "line", { x1: left, x2: right, y1: y, y2: y, class: "gridline" });
            svg(root, "text", { x: left - 8, y: y + 5, "text-anchor": "end", class: "note" }, clock((EVENING_START + h * 3600) % 86400));
        });

        // світло яскравішає догори, до півночі воно зелене, далі фіолетове. Смуги однакового кольору — один контур на весь рік,
        // щоб екран не гальмував
        const paint = (columns: [number, number, number][], bands: number, part: number, opacity: (band: number, level: number) => number) => {
            const light = new Map<string, string>();
            columns.forEach(([n, high, level]) => {
                const x = xOf(n + (1 - part) / 2).toFixed(2), width = (step * part).toFixed(2);
                for (let k = 0; k < bands; k++) {
                    const from = high * k / bands, to = high * (k + 1) / bands;
                    [[from, Math.min(to, midnight)], [Math.max(from, midnight), to]].forEach(([a, b], late) => {
                        if (b <= a) return;
                        const key = [late, k, level].join();
                        light.set(key, (light.get(key) || "") + `M${x} ${yOf(a).toFixed(1)}V${yOf(b).toFixed(1)}h${width}V${yOf(a).toFixed(1)}Z`);
                    });
                }
            });
            light.forEach((d, key) => {
                const [late, k, level] = key.split(",").map(Number);
                svg(root, "path", { d, opacity: opacity((k + 1) / bands, level).toFixed(2), class: late ? "glow late" : "glow" });
            });
        };
        // завіса: зважений середній час сусідніх вечорів (до 4 днів у кожен бік). Що більше серед них тихих, то вона блідіша
        const curtain: [number, number, number][] = [];
        for (let n = 0; n < size; n++) {
            if (!covered(first + n, this.bounds)) continue;
            let all = 0, own = 0, sum = 0;
            for (let k = -4; k <= 4; k++) {
                if (!covered(first + n + k, this.bounds)) continue;
                const weight = Math.exp(-k * k / 6), e = found.get(first + n + k);
                all += weight;
                if (e) { own += weight; sum += weight * e.late; }
            }
            const level = Math.ceil(4 * own / all);
            if (level) curtain.push([n, sum / own, level]);
        }
        paint(curtain, 6, 0.94, (band, level) => (0.08 + 0.6 * band) * level / 4);
        // промінь і біла цятка — сам вечір: що вище, то пізніше останнє повідомлення. Вечір, що закінчився о 21:00, теж видно
        const rays = [...found].map(([day, e]): [number, number, number] => [day - first, Math.max(e.late, span * 0.008), 1]);
        paint(rays, 5, 0.5, band => 0.1 + 0.6 * band);
        svg(root, "path", { d: rays.map(([n, high]) => `M${xOf(n + 0.5).toFixed(1)} ${yOf(high).toFixed(1)}h0`).join(""), class: "tips" });
        svg(root, "line", { x1: left, x2: right, y1: yOf(midnight), y2: yOf(midnight), class: "twelve" });

        for (let n = 0; n < size; n++) {
            const day = first + n, e = found.get(day);
            this.hover(svg(root, "rect", { x: xOf(n), y: top0, width: step, height: bottom - top0, fill: "transparent", class: "column" }),
                !covered(day, this.bounds) ? [date(day), OUTSIDE_TEXT] : [`Вечір ${date(day)}`,
                    ...(e ? [`Останнє повідомлення: ${clock(e.last.seconds)}${e.late >= midnight ? ", уже після опівночі" : ""}`,
                        `Останнім писав(ла): ${e.last.author}`, `Повідомлень після 21:00: ${e.count}`] : ["Після 21:00 повідомлень немає"]),
                    ...(day === this.bounds[1] ? ["Останній день даних, вечір може бути неповним"] : [])]);
        }
        this.forest(root, bottom + 30);
        this.monthAxis(root, bottom + 52, xOf);

        if (!found.size) this.head(root, 24, `Після 21:00 за ${this.year} рік повідомлень немає`);
        else {
            const list = [...found.entries()], [day, latest] = list.reduce((a, b) => b[1].late > a[1].late ? b : a);
            const over = list.filter(([, e]) => e.late >= midnight).length;
            this.head(root, 24, `Найпізніший вечір: ${dayOf(day)}, до ${clock(latest.last.seconds)}`);
            svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, `Вечорів із повідомленнями: ${found.size}, з них після опівночі: ${over}. `
                + `Зазвичай до ${clock((EVENING_START + median(list.map(([, e]) => e.late))) % 86400)}`);
        }
        this.notes(root, 464, ["Білі цятки — останнє повідомлення кожного вечора, з 21:00 до 05:00. Завіса — середнє сусідніх днів."]);
    }

    /** Далекі зірки на всю ширину екрана до глибини depth, лише для краси. */
    private farStars(root: SVGElement, depth: number) {
        const span = 2 * this.middle(root) + 1400;         // із запасом по 700 з боків, густота однакова за будь-якої ширини
        [1.6, 2.6, 4].forEach((size, i) => {
            let stars = "";
            for (let k = i; k < 150 * span / 2200; k += 3) stars += `M${(-700 + span * noise(k, 41)).toFixed(1)} ${(6 + depth * noise(k, 43)).toFixed(1)}h0`;
            svg(root, "path", { d: stars, "stroke-width": size, class: "far-stars" });
        });
    }

    /** Вертикальний перехід кольорів від y1 до y2: [місце 0..1, колір, прозорість]. Повертає значення для fill. */
    private fade(root: SVGElement, id: string, y1: number, y2: number, stops: [number, string, number][]): string {
        const shade = svg(svg(root, "defs"), "linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: y1.toFixed(1), y2: y2.toFixed(1) });
        stops.forEach(([offset, color, opacity]) => svg(shade, "stop", { offset, "stop-color": color, "stop-opacity": opacity }));
        return `url(#${id})`;
    }

    /** Світний контур: широкий тьмяний слід, вужчий яскравіший і тонка біла лінія. */
    private crest(root: SVGElement, line: string, color: string) {
        [[12, 0.12], [6, 0.24]].forEach(([wide, opacity]) => svg(root, "path", { d: line, stroke: color, "stroke-width": wide, opacity, class: "crest" }));
        svg(root, "path", { d: line, stroke: "#ffffff", "stroke-width": 1.7, opacity: 0.8, class: "crest" });
    }

    /** Тонкі промені світла від контуру points углиб, до рівня base. Довжина випадкова, лише для краси. */
    private streaks(root: SVGElement, points: [number, number][], base: number, salt: number) {
        const light = ["", "", ""];
        points.forEach(([x, y], k) => {
            if (noise(k, salt) > 0.5) return;
            light[k % 3] += `M${x.toFixed(1)} ${y.toFixed(1)}V${(y + (base - y) * (0.25 + 0.6 * noise(k, salt + 1))).toFixed(1)}`;
        });
        light.forEach((d, i) => svg(root, "path", { d, opacity: 0.07 + 0.05 * i, class: "streaks" }));
    }

    /** Темний ліс під сяйвом, лише для краси. ground — рівень землі. */
    private forest(root: SVGElement, ground: number) {
        const end = 2 * this.middle(root) + 700;
        let trees = `M-3000 ${ground - 5}H3000V${ground + 4}H-3000Z`;
        for (let x = -700, k = 0; x < end; x += 13 + 15 * noise(k++, 47)) {
            const height = 12 + 16 * noise(k, 53);
            trees += `M${(x - 7).toFixed(1)} ${ground}L${x.toFixed(1)} ${(ground - height).toFixed(1)}L${(x + 7).toFixed(1)} ${ground}Z`;
        }
        svg(root, "path", { d: trees, class: "forest" });
    }

    // ---------- Гори в тумані ----------
    private mist(parent: Element, messages: Message[], authors: string[]) {
        const list = around(this.messages, this.year, this.bounds, MIST_REACH, DAY_PARTS.length, m => dayPart(m.seconds));
        const [root, wide] = this.broad(parent, 480), left = 112, right = wide - 10, top0 = 74, bottom = 398, [first, size] = yearSpan(this.year);
        const xOf = (n: number) => left + (right - left) * n / size, show = (n: number) => n.toLocaleString("uk-UA");
        const hoursOf = ({ from, to }: { from: number; to: number }) => `${clock(from * 3600)}–${clock(to * 3600)}`;
        this.farStars(root, 170);
        svg(root, "circle", { cx: wide - 56, cy: 100, r: 21, class: "moon" });
        this.shadeOutside(root, xOf, top0, bottom);

        // Висота — повідомлень на день, масштаб у всіх хребтів спільний. Хребти стоять один перед одним, тож підніжжя розсуваємо
        // рівно настільки, щоб ближчий гребінь ніде не піднявся вище за дальший: тоді всі чотири лінії видно весь рік
        const heights = DAY_PARTS.map((_, i) => list.map(a => a.mean[i]));
        const room = heights.map((own, i) => i ? Math.max(...own.map((v, k) => v - heights[i - 1][k])) : Math.max(...own));
        const gaps = (unit: number) => room.map((v, i) => i ? Math.max(46, 20 + unit * v) : unit * v);
        let low = 0, high = (bottom - top0) / Math.max(1e-9, ...heights.flat());
        for (let step = 0; step < 40; step++) {
            const unit = (low + high) / 2;
            if (gaps(unit).reduce((a, b) => a + b, 0) <= bottom - top0) low = unit; else high = unit;
        }
        const drops = gaps(low), full = drops.reduce((a, b) => a + b, 0);
        let base = bottom - full;
        DAY_PARTS.forEach((part, i) => {
            base += drops[i];
            const [light, deep] = RIDGES[i], last = i === DAY_PARTS.length - 1, foot = last ? base : base + drops[i + 1];
            const points = list.map((a, k): [number, number] => [xOf(a.day - first + 0.5), base - low * heights[i][k]]);
            // крайні дні тягнемо до краю даних, щоб хребет не обривався посеред дня
            const edge: [number, number][] = [[xOf(list[0].day - first), points[0][1]], ...points, [xOf(list[list.length - 1].day + 1 - first), points[points.length - 1][1]]];
            const line = "M" + edge.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L"), peak = Math.min(...points.map(p => p[1]));
            const slope = Math.min(0.95, (base - peak) / (foot - peak));
            svg(root, "path", { d: `${line}V${foot.toFixed(1)}H${edge[0][0].toFixed(1)}Z`, class: "slope",
                fill: this.fade(root, "mist" + i, peak, foot, last ? [[0, light, 1], [1, deep, 1]] : [[0, light, 1], [slope, deep, 0.75], [1, deep, 0]]) });
            this.streaks(root, points, base, 61 + 2 * i);
            svg(root, "line", { x1: left, x2: right, y1: base.toFixed(1), y2: base.toFixed(1), class: "foot" });
            this.crest(root, line, light);
            svg(root, "text", { x: left - 10, y: (base - 18).toFixed(1), "text-anchor": "end", style: `fill:${light}`, class: "part" }, part.name);
            svg(root, "text", { x: left - 10, y: (base - 1).toFixed(1), "text-anchor": "end", class: "note" }, hoursOf(part));
        });

        list.forEach(a => {
            const spot = svg(root, "rect", { x: xOf(a.day - first), y: top0, width: xOf(1) - left, height: bottom - top0, fill: "transparent", class: "column" });
            const total = Math.max(1, a.counts.reduce((x, y) => x + y, 0)), length = a.to - a.from + 1;
            this.hover(spot, [date(a.day), `Разом за ${length} ${plural(length, "день", "дні", "днів")} навколо:`,
                ...DAY_PARTS.map((part, i) => `${part.name} (${hoursOf(part)}): ${show(a.counts[i])} (${(100 * a.counts[i] / total).toFixed(0)}%)`)]);
        });
        this.monthAxis(root, bottom + 24, xOf);

        const sums = DAY_PARTS.map(() => 0), night = months(messages.filter(m => !dayPart(m.seconds)), authors, this.year, this.bounds).map(m => m.total);
        messages.forEach(m => sums[dayPart(m.seconds)]++);
        const most = Math.max(...sums), leaders = DAY_PARTS.filter((_, i) => sums[i] === most).map(part => part.name), dark = Math.max(...night);
        const share = split(sums, 100);
        this.head(root, 26, leaders.length > 1 ? `Порівну: ${leaders.join(", ")}` : `Ваша пора — ${leaders[0]}: ${share[sums.indexOf(most)]}% повідомлень`);
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, DAY_PARTS.map((part, i) => `${part.name} ${share[i]}%`).join(", ")
            + (dark ? `. Найбільше нічних: ${MONTHS_LONG[night.indexOf(dark)].toLowerCase()}, ${show(dark)}` : ""));
        this.notes(root, 446, ["Висота — повідомлень на день, у середньому за три тижні навколо; масштаб спільний.",
            "Кожен хребет росте від свого підніжжя, позначеного пунктиром."]);
    }

    // ---------- Озеро ----------
    private lake(parent: Element, messages: Message[], authors: string[]) {
        const list = around(this.messages, this.year, this.bounds, LAKE_REACH, authors.length, m => authors.indexOf(m.author));
        const [root, wide] = this.broad(parent, 480), left = 112, right = wide - 38, top0 = 74, bottom = 398, water = (top0 + bottom) / 2, [first, size] = yearSpan(this.year);
        const xOf = (n: number) => left + (right - left) * n / size, show = (n: number) => n.toLocaleString("uk-UA");
        const alone = authors.length < 2;         // одному авторові вода показує його ж відображення
        this.farStars(root, 130);
        svg(root, "circle", { cx: wide - 84, cy: 96, r: 19, class: "moon" });
        this.shadeOutside(root, xOf, top0, bottom);

        // масштаб в обох половин спільний: однакова відстань від води — однакова кількість повідомлень
        const max = Math.max(1e-9, ...list.flatMap(a => a.mean)), unit = (water - top0) / max;
        const found = new Map(days(messages, authors).map(d => [d.day, d]));
        [0, 1].forEach(i => {
            const who = alone ? 0 : i, side = i ? 1 : -1, [light, middle, deep] = SHORES[who];
            const points = list.map((a): [number, number] => [xOf(a.day - first + 0.5), water + side * unit * a.mean[who]]);
            // крайні дні тягнемо до краю даних, щоб берег не обривався посеред дня
            const edge: [number, number][] = [[xOf(list[0].day - first), points[0][1]], ...points, [xOf(list[list.length - 1].day + 1 - first), points[points.length - 1][1]]];
            const line = "M" + edge.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L");
            const half = svg(root, "g", { opacity: i ? alone ? 0.4 : 0.85 : 1, class: "shore" });
            svg(half, "path", { d: `${line}V${water}H${edge[0][0].toFixed(1)}Z`, class: "slope",
                fill: this.fade(root, "lake" + i, water + side * (water - top0), water, [[0, light, 1], [0.45, middle, 1], [1, deep, 0.7]]) });
            this.streaks(half, points, water, 71 + 2 * i);
            this.crest(half, line, middle);
            if (!alone || !i) svg(root, "text", { x: left - 12, y: water + side * 62 + 6, "text-anchor": "end", style: `fill:${middle}`, class: "part" }, brief(authors[who], 9));
        });
        // брижі темні, як небо, тож поза відображенням їх не видно
        let ripples = "";
        for (let k = 0; k < 34 * wide / 800; k++)
            ripples += `M${(left + (right - left - 70) * noise(k, 81)).toFixed(1)} ${(water + 10 + (bottom - water - 14) * noise(k, 82)).toFixed(1)}h${(20 + 50 * noise(k, 83)).toFixed(1)}`;
        svg(root, "path", { d: ripples, class: "ripples" });
        // поділки по обидва боки від води показують, що масштаб спільний
        ticks(max, 2).filter(n => n).forEach(n => (alone ? [-1] : [-1, 1]).forEach(side => {
            const y = (water + side * unit * n).toFixed(1);
            svg(root, "line", { x1: left, x2: right, y1: y, y2: y, class: "foot" });
            svg(root, "text", { x: right + 6, y: +y + 5, class: "note" }, show(n));
        }));
        svg(root, "line", { x1: left, x2: right, y1: water, y2: water, class: "waterline" });

        list.forEach(a => {
            const spot = svg(root, "rect", { x: xOf(a.day - first), y: top0, width: xOf(1) - left, height: bottom - top0, fill: "transparent", class: "column" });
            const d = found.get(a.day), strangers = d ? d.total - d.byAuthor.reduce((x, y) => x + y, 0) : 0;
            this.hover(spot, [date(a.day), ...authors.map((name, i) => `${name}: ${d ? d.byAuthor[i] : 0}`), ...(strangers ? [`Інші: ${strangers}`] : []),
                `У середньому з сусідніми днями: ${a.mean.map(n => n.toLocaleString("uk-UA", { maximumFractionDigits: 1 })).join(" і ")}`]);
        });
        this.monthAxis(root, bottom + 24, xOf);

        const own = authors.map(name => messages.filter(m => m.author === name).length), rest = messages.length - own.reduce((x, y) => x + y, 0);
        const alike = alone ? NaN : likeness(messages, authors);
        this.head(root, 26, alone ? `${brief(authors[0])}: ${show(own[0])} ${plural(own[0], "повідомлення", "повідомлення", "повідомлень")}`
            : isNaN(alike) ? "Цього року писали лише інші люди" : `Відображення схоже на ${Math.floor(alike)}%`);
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, alone ? "У чаті один автор, тож у воді його власне відображення"
            : `${authors.map((name, i) => `${brief(name)} ${show(own[i])}`).join(", ")}${rest ? `, інші ${show(rest)} (на озері їх немає)` : ""}`);
        this.notes(root, 446, ["Відстань від води — повідомлень на день, згладжено за п'ять днів; масштаб спільний.",
            alone ? "" : "100% схожості — щодня писали порівну, 0% — щодня писав лише хтось один."]);
    }

    // ---------- Метеорний дощ ----------
    private meteors(parent: Element, messages: Message[], authors: string[]) {
        const list = messages.filter(isVoice), [first, size] = yearSpan(this.year);
        const [root, wide] = this.broad(parent, 480), left = 58, right = wide - 20, top0 = 76, bottom = 392;
        root.setAttribute("preserveAspectRatio", "xMidYMax meet");
        root.setAttribute("style", "overflow: visible");          // ліс унизу тягнеться на всю ширину екрана
        const xOf = (n: number) => left + (right - left) * n / size;
        // доба починається о 05:00, тож вечір і ніч стоять поруч, а година після півночі внизу
        const yOf = (seconds: number) => top0 + (bottom - top0) * ((seconds - NIGHT_END + 86400) % 86400) / 86400;
        this.farStars(root, 330);
        this.shadeOutside(root, xOf, top0, bottom);
        [6, 12, 18, 0].forEach(h => {
            const y = yOf(h * 3600);
            svg(root, "line", { x1: left, x2: right, y1: y, y2: y, class: h ? "gridline" : "twelve" });
            svg(root, "text", { x: left - 8, y: y + 5, "text-anchor": "end", class: "note" }, clock(h * 3600));
        });

        // хвіст росте як корінь із тривалості: інакше одне дуже довге голосове зробило б решту цятками.
        // Що більше голосових, то дрібніші метеори, щоб небо лишалося читабельним
        const longest = list.reduce<Message | null>((a, m) => !a || m.duration > a.duration ? m : a, null);
        const crowd = Math.max(0.45, Math.min(1, Math.sqrt(160 / Math.max(1, list.length)))), reach = 150 * crowd;
        const SLOPE = [0.86, -0.5], PARTS = 6;
        const flights = list.map(m => {
            const tail = Math.max(8, reach * Math.sqrt(m.duration / (longest?.duration || 1)));
            return { m, x: xOf(m.day - first + m.seconds / 86400), y: yOf(m.seconds), dx: SLOPE[0] * tail, dy: SLOPE[1] * tail };
        });
        // окремий вузол на кожен відрізок гальмував би екран, тому однакові відрізки одного автора — це один контур
        const paint = (group: typeof flights, color: string, tint: string, scale: number, kind: string) => {
            if (!group.length) return;
            const place = (v: number) => v.toFixed(1);
            for (let k = PARTS - 1; k >= 0; k--) svg(root, "path", {
                d: group.map(f => `M${place(f.x + f.dx * k / PARTS)} ${place(f.y + f.dy * k / PARTS)}L${place(f.x + f.dx * (k + 1) / PARTS)} ${place(f.y + f.dy * (k + 1) / PARTS)}`).join(""),
                stroke: tint, "stroke-width": (scale * (4.2 - 0.55 * k)).toFixed(2), opacity: (0.85 * (1 - k / PARTS) ** 1.4).toFixed(2), class: "trail " + kind
            });
            const heads = group.map(f => `M${place(f.x)} ${place(f.y)}h0`).join("");
            svg(root, "path", { d: heads, stroke: color, "stroke-width": (scale * 13).toFixed(1), opacity: 0.35, class: "stars" });
            svg(root, "path", { d: heads, stroke: "#ffffff", "stroke-width": (scale * 5).toFixed(1), class: "stars heads" });
        };
        const plain = flights.filter(f => f.m !== longest);
        [...authors, null].forEach((name, i) => paint(plain.filter(f => name === null ? !authors.includes(f.m.author) : f.m.author === name),
            name === null ? OTHERS : COLORS[i], name === null ? OTHERS : ["#ff958c", "#7fbcff"][i], crowd, name === null ? "others" : "by" + i));
        const record = flights.filter(f => f.m === longest);
        record.forEach(f => {
            paint([f], COLORS[authors.indexOf(f.m.author)] || OTHERS, "#ffd98a", Math.max(1, 1.2 * crowd), "longest");
            const text = `${length(f.m.duration)}, ${dayOf(f.m.day)}`, long = 8.4 * text.length + 12, x = Math.max(left + long / 2, Math.min(right - long / 2, f.x));
            // підпис стоїть над метеором або під ним — там, де закриває менше інших
            const hidden = (y: number) => plain.filter(o => Math.abs(o.x - x) < long / 2 + 4 && o.y > y - 4 && o.y < y + 28).length;
            const y = [f.y + 12, f.y - 36].filter(v => v > top0 && v < bottom - 20).reduce((a, b) => hidden(b) < hidden(a) ? b : a);
            svg(root, "rect", { x: (x - long / 2).toFixed(1), y: y.toFixed(1), width: long, height: 24, rx: 8, class: "plate" });
            svg(root, "text", { x: x.toFixed(1), y: (y + 18).toFixed(1), "text-anchor": "middle", class: "longest" }, text);
        });
        this.forest(root, bottom + 30);
        this.monthAxis(root, bottom + 54, xOf);

        // підказка: найближчий метеор разом із хвостом, а якщо поруч порожньо — підсумок дня
        const perDay = voiceDays(messages, authors);
        const sheet = svg(root, "rect", { x: left, y: top0, width: right - left, height: bottom - top0, fill: "transparent", class: "sheet" });
        this.hover(sheet, event => {
            const box = sheet.getBoundingClientRect();
            const px = left + (right - left) * (event.clientX - box.left) / (box.width || 1), py = top0 + (bottom - top0) * (event.clientY - box.top) / (box.height || 1);
            let near = 10, found: Message | null = null;
            for (const f of flights) {
                const along = Math.max(0, Math.min(1, ((px - f.x) * f.dx + (py - f.y) * f.dy) / (f.dx ** 2 + f.dy ** 2)));
                // голова важливіша за хвіст: у тисняві перемагає метеор, на який показують
                const away = Math.hypot(px - f.x - along * f.dx, py - f.y - along * f.dy) + 5 * along;
                if (away < near) { near = away; found = f.m; }
            }
            if (found) return [found.author, `${date(found.day)}, ${clock(found.seconds)}`, `Тривалість: ${length(found.duration)}`];
            const day = first + Math.max(0, Math.min(size - 1, Math.floor((px - left) / (right - left) * size))), own = perDay.get(day);
            return [date(day), !covered(day, this.bounds) ? OUTSIDE_TEXT : own ? `Голосових за день: ${own.counts.reduce((a, b) => a + b, 0)}, разом ${length(own.total)}` : "Голосових немає"];
        });

        if (!longest) {
            this.head(root, 26, `Голосових за ${this.year} рік немає, небо спокійне`);
            return;
        }
        const total = list.reduce((sum, m) => sum + m.duration, 0), show = (n: number) => n.toLocaleString("uk-UA");
        this.head(root, 26, `Голосових: ${show(list.length)}, разом ${length(total)}`);
        const others = list.filter(m => !authors.includes(m.author)).length;
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, [...authors.map(name => `${brief(name)} ${show(list.filter(m => m.author === name).length)}`),
            ...(others ? [`інші ${show(others)}`] : [])].join(", "));
        this.notes(root, 468, ["Один метеор — одне голосове, довший хвіст у довшого. Золотий — найдовше. Після півночі — внизу."]);
    }

    // ---------- Дві галактики ----------
    private galaxies(parent: Element, messages: Message[], authors: string[]) {
        const { list, easier } = habits(messages, authors), [first, size] = yearSpan(this.year), show = (n: number) => n.toLocaleString("uk-UA");
        const root = this.canvas(parent, 800, 504), cy = 236, inner = 44, outer = 146, alone = authors.length < 2;
        const rOf = (n: number) => inner + (outer - inner) * n / size;
        const from = Math.max(0, Math.min(size, this.bounds[0] - first)), to = Math.max(0, Math.min(size, this.bounds[1] + 1 - first));
        const span = (h: number) => `${clock(h * 3600)}–${clock((h + 1) % 24 * 3600)}`;
        this.farStars(root, 470);

        const densest = Math.max(...list.map(h => Math.max(...h.hours) / Math.max(1, h.total)));     // спільний масштаб яскравості
        let step = 1;
        authors.forEach((name, i) => {
            const cx = alone ? 400 : i ? 598 : 202, habit = list[i], own = messages.filter(m => m.author === name);
            const best = habit.hours.indexOf(Math.max(...habit.hours)), glow = ["#ff958c", "#7fbcff"][i], light = ["#ffd9d2", "#d4eaff"][i];
            [[0, from], [to, size]].filter(([a, b]) => b - a > 0.5).forEach(([a, b]) => svg(root, "circle", { cx, cy, r: rOf((a + b) / 2).toFixed(1), "stroke-width": (rOf(b) - rOf(a)).toFixed(1), class: "void" }));
            // сектор години світиться тим яскравіше, чим більша її частка: видно й там, де зірки зливаються
            const sector = (h: number, near = inner, far = outer) => {
                const p = [[near, h], [far, h], [far, h + 1], [near, h + 1]].map(([r, turn]) => polar(cx, cy, r, turn / 24).map(v => v.toFixed(1)).join(" "));
                return `M${p[0]}L${p[1]}A${far.toFixed(1)} ${far.toFixed(1)} 0 0 1 ${p[2]}L${p[3]}A${near.toFixed(1)} ${near.toFixed(1)} 0 0 0 ${p[0]}Z`;
            };
            habit.hours.forEach((n, h) => {
                if (n) svg(root, "path", { d: sector(h, rOf(from), rOf(to)), fill: COLORS[i], opacity: (0.3 * Math.sqrt(n / habit.total / densest)).toFixed(3), class: "ray" });
            });
            [0, 1 / 3, 2 / 3, 1].forEach(v => svg(root, "circle", { cx, cy, r: rOf(v * size).toFixed(1), class: "grid" }));

            // зірок однієї людини може бути десятки тисяч: тоді малюємо кожну step-ту, а відсоток рахуємо за всіма.
            // Окремий вузол на зірку гальмував би екран, тому вся галактика — кілька контурів із відрізків нульової довжини
            const every = Math.ceil(own.length / GALAXY_STARS), stars = ["", "", "", ""];
            step = Math.max(step, every);
            own.filter((_, k) => k % every === 0).forEach((m, k) => {
                const [x, y] = polar(cx, cy, rOf(m.day - first + 0.1 + 0.8 * noise(m.id, 91)), m.seconds / 86400);
                stars[k % 4] += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
            });
            const scale = Math.max(0.75, Math.min(1.7, Math.sqrt(3000 / Math.max(1, own.length))));
            svg(root, "path", { d: stars.join(""), stroke: glow, "stroke-width": (5.5 * scale).toFixed(2), opacity: 0.13, class: "stars" });
            stars.forEach((d, k) => { if (d) svg(root, "path", { d, stroke: k % 2 ? light : glow, "stroke-width": ([1.5, 1.7, 2, 2.3][k] * scale).toFixed(2), opacity: 0.75, class: "stars star" }); });

            [0, 6, 12, 18].forEach(h => {
                const [x, y] = polar(cx, cy, outer + 17, h / 24);
                svg(root, "text", { x: x.toFixed(1), y: (y + 5).toFixed(1), "text-anchor": "middle", class: "note" }, String(h));
            });
            svg(root, "text", { x: cx, y: cy + 10, "text-anchor": "middle", class: "big" }, isNaN(habit.score) ? "?" : `${habit.score.toFixed(0)}%`);
            svg(root, "text", { x: cx, y: 432, "text-anchor": "middle", style: `fill:${glow}`, class: "part" }, brief(name));
            const share = 100 * habit.hours[best] / Math.max(1, habit.total);
            svg(root, "text", { x: cx, y: 453, "text-anchor": "middle", class: "note" }, !habit.total ? "Цього року повідомлень немає"
                : isNaN(habit.score) ? `Замало: ${this.few(habit)}` : `Найчастіше ${span(best)}, ${share.toFixed(0)}% повідомлень`);

            habit.hours.forEach((n, h) => this.hover(svg(root, "path", { d: sector(h), fill: "transparent", class: "column" }),
                [`${name}, ${span(h)}`, `Повідомлень: ${show(n)} (${(100 * n / Math.max(1, habit.total)).toFixed(1).replace(".", ",")}%)`]));
        });

        const ready = list.filter(h => !isNaN(h.score)), strangers = messages.length - list.reduce((sum, h) => sum + h.total, 0);
        this.head(root, 26, !ready.length ? "Замало даних, щоб судити про звички"
            : alone || ready.length < list.length ? "Наскільки легко вгадати годину, коли людина напише"
                : easier < 0 ? "Вгадати, коли ви напишете, однаково легко" : `Легше вгадати, коли напише ${brief(authors[easier])}`);
        svg(root, "text", { x: 400, y: 52, "text-anchor": "middle" }, "100% — завжди та сама година, 0% — будь-яка");
        this.notes(root, 478, ["Кут — година, від центру до краю — від січня до грудня. Одна зірка — одне повідомлення.",
            [step > 1 ? "Показано не всі зірки, відсоток — за всіма." : "", strangers ? `Без інших людей: ${show(strangers)}.` : ""].filter(s => s).join(" ")]);
    }

    /** Чого бракує для відсотка передбачуваності. */
    private few({ total, days }: Habit): string {
        return total < HABIT_MESSAGES ? `повідомлень ${total}, треба ${HABIT_MESSAGES}` : `днів ${days}, треба ${HABIT_DAYS}`;
    }

    // ---------- Осцилограф ----------
    private scope(parent: Element, _messages: Message[], authors: string[]) {
        const { lives, tau, longer } = discharge(this.messages, authors, this.year), ready = tau.filter(t => !isNaN(t));
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        if (!lives.some(l => l.length)) { html(parent, "div", "empty", "За цей рік розмов немає."); return; }
        const [root, wide] = this.broad(parent, 500), show = (n: number) => n.toLocaleString("uk-UA");
        // екран приладу: 10 поділок на 8; 100% і 0% стоять на лініях сітки
        const left = 36, side = 206, cell = (wide - left - side - 24) / 10, right = left + 10 * cell, top0 = 76, row = 50, zero = top0 + 7 * row;
        const minutes = [1, 2, 5, 10, 15, 20, 30, 60, 120].find(m => 600 * m >= 2.2 * Math.max(60, ...ready)) || 240;
        const xOf = (seconds: number) => left + cell * seconds / 60 / minutes, yOf = (share: number) => zero - 6 * row * share, end = 600 * minutes;
        const minute = (t: number) => t < 60 ? "до хвилини" : t < 3600 ? `${Math.round(t / 60)} хв` : length(60 * Math.round(t / 60));

        svg(root, "rect", { x: 10, y: 62, width: wide - 20, height: 428, rx: 18, class: "device" });
        svg(root, "rect", { x: left - 8, y: top0 - 8, width: 10 * cell + 16, height: 8 * row + 16, rx: 9, class: "bezel" });
        let grid = "", marks = "";
        for (let i = 0; i <= 10; i++) grid += `M${(left + i * cell).toFixed(1)} ${top0}v${8 * row}`;
        for (let i = 0; i <= 8; i++) grid += `M${left} ${top0 + i * row}h${(10 * cell).toFixed(1)}`;
        for (let i = 0; i <= 50; i++) marks += `M${(left + i * cell / 5).toFixed(1)} ${top0 + 4 * row - 3}v6`;
        for (let i = 0; i <= 40; i++) marks += `M${(left + 5 * cell - 3).toFixed(1)} ${top0 + i * row / 5}h6`;
        svg(root, "path", { d: grid, class: "graticule" });
        svg(root, "path", { d: marks, class: "graticule marks" });

        // крива: частка розмов, які через стільки часу після першого повідомлення ще тривають
        const share = (who: number, seconds: number) => lives[who].filter(t => t > seconds).length / Math.max(1, lives[who].length);
        [0, 1].forEach(who => {
            if (!lives[who].length) return;
            const [light, middle, deep] = SHORES[who], points: [number, number][] = [];
            for (let k = 0; k <= 400; k++) points.push([xOf(end * k / 400), yOf(share(who, end * k / 400))]);
            const line = "M" + points.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L");
            svg(root, "path", { d: `${line}V${zero}H${left}Z`, class: "slope", fill: this.fade(root, "scope" + who, yOf(1), zero, [[0, light, 0.6], [0.4, middle, 0.4], [1, deep, 0.12]]) });
            this.streaks(root, points.filter((_, k) => k % 2 === 0), zero, 101 + 2 * who);
            this.crest(root, line, middle);
        });
        [100, 50, 0].forEach(p => svg(root, "text", { x: left + 8, y: yOf(p / 100) + (p ? -7 : 19), class: "note" }, p + "%"));
        [2, 4, 6, 8].forEach(k => svg(root, "text", { x: (left + k * cell).toFixed(1), y: zero + 19, "text-anchor": "middle", class: "note" }, minutes >= 60 ? `${k * minutes / 60} год` : `${k * minutes} хв`));
        svg(root, "text", { x: left + 8, y: top0 + 8 * row - 9, class: "note" }, `1 поділка — ${minutes >= 60 ? minutes / 60 + " год" : minutes + " хв"} від першого повідомлення`);
        this.circuit(root, right - 178, top0 + 26);

        // курсори там, де лишається 37% розмов: за такий час і напруга на конденсаторі падає до 37%
        const level = yOf(1 / Math.E);
        svg(root, "line", { x1: left, x2: right, y1: level, y2: level, class: "cursor level" });
        svg(root, "text", { x: right - 10, y: level - 9, "text-anchor": "end", class: "cursor-note" }, "лишилося 37% розмов");
        const close = ready.length === 2 && Math.abs(xOf(tau[0]) - xOf(tau[1])) < 118;
        tau.forEach((t, who) => {
            if (isNaN(t)) return;
            const x = xOf(t), y = zero - (close && who ? 62 : 30), at = Math.max(left + 58, x);
            svg(root, "line", { x1: x.toFixed(1), x2: x.toFixed(1), y1: level, y2: zero, stroke: SHORES[who][1], class: "cursor" });
            svg(root, "circle", { cx: x.toFixed(1), cy: level, r: 9, fill: SHORES[who][1], opacity: 0.35 });
            svg(root, "circle", { cx: x.toFixed(1), cy: level, r: 4.5, fill: "#ffffff" });
            svg(root, "rect", { x: (at - 54).toFixed(1), y, width: 108, height: 25, rx: 5, stroke: SHORES[who][1], class: "tag" });
            svg(root, "text", { x: at.toFixed(1), y: y + 18, "text-anchor": "middle", style: `fill:${SHORES[who][1]}`, class: "tau" }, `τ = ${minute(t)}`);
        });

        const px = right + 20, pw = wide - 24 - px;
        authors.forEach((name, who) => {
            const y = 76 + who * 98, n = lives[who].length;
            svg(root, "rect", { x: px, y, width: pw, height: 88, rx: 9, class: "readout" });
            svg(root, "circle", { cx: px + 16, cy: y + 18, r: 5.5, fill: SHORES[who][1] });
            svg(root, "text", { x: px + 28, y: y + 23, style: `fill:${SHORES[who][1]}` }, brief(`CH${who + 1} ${name}`, 17));
            svg(root, "text", { x: px + 12, y: y + 55, class: "volt" }, isNaN(tau[who]) ? "—" : minute(tau[who]));
            svg(root, "text", { x: px + 12, y: y + 77, class: "note" }, `${show(n)} ${plural(n, "розмова", "розмови", "розмов")}`);
        });
        [0, 1].forEach(k => {
            const x = px + pw * (k ? 0.75 : 0.25);
            this.knob(root, x, 312, 26, k ? 18 : 52);
            svg(root, "text", { x, y: 358, "text-anchor": "middle", class: "note" }, k ? "час/под." : "В/под.");
            this.bnc(root, x, 408, 23);
            svg(root, "text", { x, y: 452, "text-anchor": "middle", style: `fill:${SHORES[k][1]}`, class: "note" }, `CH${k + 1}`);
        });

        const strips = 80;
        for (let k = 0; k < strips; k++) {
            const seconds = end * (k + 0.5) / strips;
            this.hover(svg(root, "rect", { x: xOf(end * k / strips).toFixed(1), y: top0, width: (10 * cell / strips).toFixed(2), height: 7 * row, fill: "transparent", class: "column" }),
                [`Через ${minute(Math.max(60, seconds))} після початку`, ...authors.map((name, who) => {
                    const n = lives[who].filter(t => t > seconds).length;
                    return `${name}: ще ${plural(n, "триває", "тривають", "тривають")} ${show(n)} з ${show(lives[who].length)} (${Math.round(100 * share(who, seconds))}%)`;
                })]);
        }
        this.head(root, 26, ready.length < 2 ? "Скільки тримається розмова" : longer < 0 ? "Розмови тримаються однаково довго, хто б не почав"
            : `Довше тримаються розмови, які починає ${brief(authors[longer])}`);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, ready.length < 2 ? `Для порівняння треба щонайменше ${FEW_TALKS} розмов, які почав кожен`
            : `За ${authors.map((name, i) => `${minute(tau[i])} (${brief(name, 12)})`).join(" і ")} стихають 63% розмов`);
    }

    /** Конденсатор, що розряджається через резистор: пояснює, звідки взялася літера τ. */
    private circuit(root: SVGElement, x: number, y: number) {
        svg(root, "path", { d: `M${x} ${y + 33}V${y}h122v18M${x} ${y + 41}V${y + 74}h122v-18M${x - 16} ${y + 33}h32M${x - 16} ${y + 41}h32M${x + 114} ${y + 18}h16v38h-16z`, class: "circuit" });
        svg(root, "text", { x: x - 24, y: y + 43, "text-anchor": "end" }, "C");
        svg(root, "text", { x: x + 138, y: y + 43 }, "R");
        svg(root, "text", { x: x + 61, y: y + 43, "text-anchor": "middle", class: "cursor-note" }, "τ = RC");
    }

    private knob(root: SVGElement, x: number, y: number, r: number, turn: number) {
        svg(root, "circle", { cx: x, cy: y, r, class: "knob" });
        let teeth = "";
        for (let i = 0; i < 24; i++) {
            const [x1, y1] = polar(x, y, r - 4, i / 24), [x2, y2] = polar(x, y, r, i / 24);
            teeth += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }
        svg(root, "path", { d: teeth, class: "teeth" });
        svg(root, "circle", { cx: x, cy: y, r: r * 0.62, class: "knob cap-top" });
        const [x1, y1] = polar(x, y, r * 0.25, turn / 360), [x2, y2] = polar(x, y, r * 0.85, turn / 360);
        svg(root, "line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), class: "knob-mark" });
    }

    /** Роз'єм для щупа. */
    private bnc(root: SVGElement, x: number, y: number, r: number) {
        [-1, 1].forEach(side => svg(root, "rect", { x: x + side * (r + 1) - 3.5, y: y - 4, width: 7, height: 8, rx: 2, class: "metal" }));
        [[r, "metal"], [r * 0.7, "shell"], [r * 0.52, "insulator"], [r * 0.2, "pin"]].forEach(([radius, kind]) => svg(root, "circle", { cx: x, cy: y, r: radius, class: String(kind) }));
    }

    // ---------- Сердечко ----------
    /** Плата-сердечко: 24 RGB-світлодіоди по контуру блимають одним із HEART_MODES. Режими йдуть по черзі (heartMode 0) або вибраний один. */
    private heart(parent: Element, messages: Message[], authors: string[]) {
        if (!messages.length) { html(parent, "div", "empty", "За цей рік повідомлень немає."); return; }
        const facts = heartYear(messages, this.year, this.bounds), show = (n: number) => n.toLocaleString("uk-UA");
        const [root, wide] = this.broad(parent, 500), cx = Math.max(250, wide * 0.32), cy = 256, n = HEART_LEDS;
        root.setAttribute("class", "heart" + (this.heartMode ? "" : " heart-auto"));
        root.setAttribute("style", `--turn:${HEART_TURN}s`);
        const blur = svg(svg(root, "defs"), "filter", { id: "heart-blur", x: "-1", y: "-1", width: "3", height: "3" });
        svg(blur, "feGaussianBlur", { stdDeviation: 5 });
        const fixed = (...v: number[]) => v.map(x => x.toFixed(1)).join(",");
        const outline = (s: number, y = cy) => "M" + Array.from({ length: 161 }, (_, k) => fixed(...heartPoint(k / 160, cx, y, s))).join("L") + "Z";
        const ring = heartRing(n, cx, cy + 3, 11.4), most = Math.max(1, ...facts.months);
        const mid = Math.max(...ring.map(([x, y]) => Math.hypot(x - cx, y - cy)));
        // що кожен світлодіод робить у кожному режимі; режим вибирає клас шару, тож змінні лежать на всіх
        const vars = ring.map(([x, y], i) => {
            const k = Math.min(i, n - i), side = i === 0 || i === n / 2 ? "#ffffff" : i > n / 2 ? SHORES[0][1] : SHORES[1][1];
            return { i, k, side, spark: `hsl(${Math.round(noise(i, 31) * 360)}, 92%, 66%)`, rainbow: `hsl(${Math.round(i / n * 360)}, 95%, 60%)`,
                style: `--u:${(i / n).toFixed(3)};--r:${(Math.hypot(x - cx, y - cy) / mid).toFixed(2)};--k:${k};--dur:${(1.6 + 2 * noise(i, 7)).toFixed(2)}s;--wait:${(-4 * noise(i, 13)).toFixed(2)}s;` +
                    `--level:${(0.12 + 0.88 * facts.months[Math.floor(i / 2)] / most).toFixed(2)}` };
        });
        const paint = (mode: number, v: typeof vars[number]) => [v.rainbow, HEART_RED, v.spark, v.side, HEART_GOLD][mode];
        /** Шар світла одного режиму: розмите сяйво під ним і самі вогники. */
        const layer = (into: Element, mode: number, points: [number, number][], r: number, glow: boolean, slot?: number) => {
            const g = svg(into, "g", { class: `heart-layer m-${HEART_MODES[mode][1]}`, ...(slot === undefined ? {} : { style: `--slot:${slot}`, class: `heart-layer m-${HEART_MODES[mode][1]} slotted` }) });
            if (glow) { const halo = svg(g, "g", { filter: "url(#heart-blur)" }); points.forEach(([x, y], i) => svg(halo, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: r * 1.9, fill: paint(mode, vars[i]), "fill-opacity": 0.6, style: vars[i].style, class: "heart-led halo" })); }
            points.forEach(([x, y], i) => svg(g, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: paint(mode, vars[i]), style: vars[i].style, class: "heart-led" }));
            return g;
        };
        const shown = this.heartMode ? [this.heartMode - 1] : HEART_MODES.map((_, k) => k);

        this.head(root, 26, HEART_CAPTION);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, `Писали ${show(facts.written)} з ${show(facts.days)} ${plural(facts.days, "дня", "днів", "днів")} · найдовше без перерви ${show(facts.streak)} ${plural(facts.streak, "день", "дні", "днів")}` +
            (facts.busiest < 0 ? "" : ` · найбалакучіший місяць ${MONTHS_LONG[facts.busiest].toLowerCase()}`));

        // плата: тінь, маска, доріжки. Живлення йде внутрішнім колом, дані від світлодіода до світлодіода
        svg(root, "path", { d: outline(13.6, cy + 8), class: "heart-shadow" });
        svg(root, "path", { d: outline(13.6), class: "heart-board" });
        svg(root, "path", { d: outline(9.2, cy + 4), class: "heart-trace" });
        svg(root, "path", { d: ring.slice(0, -1).map(([x, y], i) => `M${fixed(x, y)}L${fixed(...ring[i + 1])}`).join("") + ring.map(([x, y]) => `M${fixed(x, y)}L${fixed(cx + (x - cx) * 0.8, cy + 4 + (y - cy - 3) * 0.8)}`).join(""), class: "heart-trace" });
        [[cx - 152, cy - 88], [cx + 152, cy - 88]].forEach(([x, y]) => this.eyelet(root, x, y, 7));
        // мікросхема, батарейка й кнопка режиму
        svg(root, "path", { d: `M${cx} ${cy - 54}V${cy - 34}M${cx + 42} ${cy + 26}V${cy + 6}`, class: "heart-trace" });
        for (let k = 0; k < 4; k++) [cy - 37, cy + 7].forEach(y => svg(root, "rect", { x: cx - 39 + k * 24, y, width: 6, height: 8, rx: 1, class: "heart-pin" }));
        svg(root, "rect", { x: cx - 48, y: cy - 31, width: 96, height: 39, rx: 3, class: "heart-chip" });
        svg(root, "circle", { cx: cx - 39, cy: cy - 11.5, r: 3.5, class: "heart-chip dot" });
        svg(root, "text", { x: cx, y: cy - 7, "text-anchor": "middle", class: "heart-chip-name" }, "ATtiny85");
        svg(root, "circle", { cx: cx - 40, cy: cy + 47, r: 32, class: "heart-holder" });
        svg(root, "circle", { cx: cx - 40, cy: cy + 47, r: 27, class: "heart-cell" });
        svg(root, "text", { x: cx - 40, y: cy + 52, "text-anchor": "middle", class: "heart-cell-name" }, "CR2032");
        svg(root, "text", { x: cx - 40, y: cy + 37, "text-anchor": "middle", class: "heart-cell-name" }, "+");
        const press = svg(root, "g", { class: "heart-button" });
        svg(press, "rect", { x: cx + 28, y: cy + 30, width: 28, height: 28, rx: 3, class: "heart-switch" });
        svg(press, "circle", { cx: cx + 42, cy: cy + 44, r: 8, class: "heart-cap" });
        [[-11, -11], [11, -11], [-11, 11], [11, 11]].forEach(([x, y]) => svg(press, "circle", { cx: cx + 42 + x, cy: cy + 44 + y, r: 2.2, class: "heart-pin" }));
        press.addEventListener("click", () => { this.heartMode = this.heartMode % HEART_MODES.length + 1; this.render(); });
        this.hover(press, ["Кнопка «Режим»: наступний режим"]);
        svg(root, "text", { x: cx + 42, y: cy + 74, "text-anchor": "middle", class: "silk small" }, "РЕЖИМ");
        svg(root, "text", { x: cx, y: cy + 100, "text-anchor": "middle", class: "silk small" }, "СЕРДЕЧКО v1");
        svg(root, "text", { x: cx, y: cy + 115, "text-anchor": "middle", class: "silk small pale" }, `${n} × RGB`);

        // світлодіоди: корпус, шари світла, відблиск
        ring.forEach(([x, y], i) => {
            const body = svg(root, "g", { class: "heart-body" });
            svg(body, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 12, class: "heart-rim" });
            svg(body, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 9, class: "heart-lens" });
            const month = Math.floor(i / 2), count = facts.months[month];
            this.hover(body, [`${MONTHS_LONG[month]}: ${show(count)} ${plural(count, "повідомлення", "повідомлення", "повідомлень")}`, `Світлодіод D${i + 1}`]);
        });
        shown.forEach(mode => layer(root, mode, ring, 9, true, this.heartMode ? undefined : mode));
        ring.forEach(([x, y]) => svg(root, "circle", { cx: (x - 3).toFixed(1), cy: (y - 3.5).toFixed(1), r: 2, class: "heart-shine" }));

        // праворуч: режими. Кожна картка — маленьке сердечко, що блимає своїм режимом
        const x0 = cx + 262, pw = wide - 24 - x0, cols = Math.max(2, Math.min(HEART_MODES.length, Math.floor((pw + 10) / 80))), cw = Math.min(112, (pw - 10 * (cols - 1)) / cols);
        svg(root, "text", { x: x0, y: 98, class: "part" }, "Режими");
        const auto = svg(root, "g", { class: "heart-pick" + (this.heartMode ? "" : " on") });
        svg(auto, "rect", { x: x0 + 92, y: 78, width: 120, height: 30, rx: 15, class: "heart-pill" });
        svg(auto, "text", { x: x0 + 152, y: 98, "text-anchor": "middle" }, "По черзі");
        auto.addEventListener("click", () => { this.heartMode = 0; this.render(); });
        this.hover(auto, [`Режими змінюються самі кожні ${HEART_TURN} секунд`]);
        HEART_MODES.forEach(([name], mode) => {
            const x = x0 + (mode % cols) * (cw + 10), y = 122 + Math.floor(mode / cols) * (cw + 32), card = svg(root, "g", { class: "heart-pick" + (this.heartMode === mode + 1 ? " on" : "") });
            svg(card, "rect", { x: x.toFixed(1), y, width: cw.toFixed(1), height: cw + 22, rx: 9, class: "heart-card" });
            if (!this.heartMode) svg(card, "rect", { x: x.toFixed(1), y, width: cw.toFixed(1), height: cw + 22, rx: 9, style: `--slot:${mode}`, class: "heart-now" });
            layer(card, mode, heartRing(n, x + cw / 2, y + cw * 0.5, cw / 40), Math.max(2, cw / 34), false);
            svg(card, "text", { x: (x + cw / 2).toFixed(1), y: y + cw + 12, "text-anchor": "middle", class: "note" }, name);
            card.addEventListener("click", () => { this.heartMode = mode + 1; this.render(); });
            this.hover(card, [name, HEART_MODES[mode][2]]);
        });
        const below = 122 + Math.ceil(HEART_MODES.length / cols) * (cw + 32) + 14;
        const said = [this.heartMode ? HEART_MODES[this.heartMode - 1][2] : `Режими змінюються самі кожні ${HEART_TURN} секунд, або виберіть один кнопкою «Режим» на платі чи карткою.`];
        if (!this.heartMode) said.push("«Рік»: пара світлодіодів — місяць, перша пара в ямці вгорі, далі за годинниковою стрілкою; що більше писали, то яскравіше.");
        if (this.heartMode === HEART_MODES.length) said.push("Перша пара в ямці вгорі, далі за годинниковою стрілкою.");
        // переносимо слова, щоб рядок не виходив за полотно: літера підпису в середньому до 7,5 px
        const lines: string[] = [], room = Math.floor(pw / 7.5);
        said.forEach(text => text.split(" ").forEach((word, k) => { const last = lines.length - 1; if (k && lines[last].length + word.length < room) lines[last] += " " + word; else lines.push(word); }));
        lines.forEach((line, k) => { if (below + 18 * k < 494) svg(root, "text", { x: x0, y: below + 18 * k, class: "note" }, line); });
    }

    // ---------- LED-матриця ----------
    private matrix(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const grids = answers(this.messages, authors, this.settings.pauseHours, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        const totals = grids.map(grid => grid.map(line => line.reduce((sum, a) => sum + a.count, 0)));
        if (!totals.flat().some(n => n)) { html(parent, "div", "empty", "За цей рік відповідей немає."); return; }
        const [root, wide] = this.broad(parent, 500), half = wide / 2, size = ANSWERS.length, lines = PIECES.length, stepY = 52, r = 15;
        // сім стовпців: на вузькому екрані підписи рядків коротші, щоб світлодіоди не злипалися
        const tight = (half - 104 - 80) / size < 40, label = tight ? 78 : 104, stepX = Math.min(88, (half - label - (tight ? 40 : 80)) / size);
        svg(root, "rect", { x: 12, y: 62, width: wide - 24, height: 430, rx: 16, class: "board" });
        [[32, 82], [wide - 32, 82], [32, 472], ...(wide < 1000 ? [] : [[wide - 32, 472]])].forEach(([x, y]) => this.eyelet(root, x, y, 10));

        const lamps = ["#ff8a80", "#6db1f5"], GOLD = "#ffc94d";
        authors.forEach((name, who) => {
            const x0 = half * who + (half - label - stepX * size) / 2 + label + stepX / 2, y0 = 132, other = authors[1 - who], drop = Math.min(20, stepX * 0.45);
            svg(root, "text", { x: (x0 + stepX * (size - 1) / 2).toFixed(1), y: 88, "text-anchor": "middle", style: `fill:${lamps[who]}`, class: "part" }, `${brief(other, 11)} пише, ${brief(name, 11)} відповідає`);
            // дві сторони плати: рядки зверху, стовпці знизу. Рядок зі стовпцем з'єднує лише світлодіод, тож вони не замикають одне одного
            let rows = "", columns = "";
            PIECES.forEach((_, i) => {
                const y = y0 + i * stepY - 23;
                rows += `M${(x0 - stepX / 2 - 18).toFixed(1)} ${y + 23}h4l12 -23H${(x0 + stepX * (size - 1)).toFixed(1)}`;
            });
            ANSWERS.forEach((_, j) => {          // стовпців на один більше: відповісти можна й реакцією
                const x = x0 + j * stepX + drop;
                columns += `M${x.toFixed(1)} ${y0 + 14}V${y0 + stepY * (lines - 1) + 26}l${(-drop).toFixed(1)} 16v8`;
            });
            svg(root, "path", { d: columns, class: "copper below" });
            svg(root, "path", { d: rows, class: "copper" });
            PIECES.forEach((piece, i) => {
                const x = x0 - stepX / 2 - 18, y = y0 + i * stepY;
                this.eyelet(root, x, y, 7, !i);
                svg(root, "text", { x: (x - 13).toFixed(1), y: y + 5, "text-anchor": "end", class: "silk" }, tight && piece === "голосове" ? "голос" : piece);
            });
            ANSWERS.forEach((piece, j) => {
                const cx = x0 + j * stepX, cy = y0 + stepY * (lines - 1) + 52;
                this.eyelet(root, cx, cy, 7, !j);
                svg(root, "text", { x: cx.toFixed(1), y: cy + 24 + (stepX < 50 && j % 2 ? 17 : 0), "text-anchor": "middle", class: "silk" }, stepX < 66 && piece === "голосове" ? "голос" : stepX < 66 && piece === "реакція" ? "реакц." : piece);
            });

            grids[who].forEach((line, i) => line.forEach((a, j) => {
                const x = x0 + j * stepX, y = y0 + i * stepY, few = totals[who][i] < FEW_ANSWERS, power = few ? 0 : Math.sqrt(a.share), color = a.often ? GOLD : lamps[who];
                const spot = svg(root, "g", { class: "lamp" });
                if (power) [[1, 0.1], [0.72, 0.16], [0.45, 0.25]].forEach(([k, opacity]) => svg(spot, "circle", { cx: x.toFixed(1), cy: y, r: (r + k * 24 * power).toFixed(1), fill: color, opacity: (opacity * power).toFixed(3) }));
                svg(spot, "path", { d: `M${x.toFixed(1)} ${y - 23}v10M${(x + 9).toFixed(1)} ${y + 9}L${(x + drop).toFixed(1)} ${y + 14}`, class: "lead" });
                [[x, y - 23], [x + drop, y + 14]].forEach(([px, py]) => { svg(spot, "circle", { cx: px.toFixed(1), cy: py, r: 4.2, class: "tin" }); svg(spot, "circle", { cx: px.toFixed(1), cy: py, r: 1.5, class: "leg" }); });
                // зріз на корпусі — катод, як у справжнього світлодіода
                const body = `M${(x + 14.6).toFixed(1)} ${y + 3.4}A${r} ${r} 0 1 0 ${(x + 3.4).toFixed(1)} ${y + 14.6}Z`;
                svg(spot, "path", { d: body, class: "lens" });
                svg(spot, "path", { d: body, fill: color, opacity: few ? 0 : (0.12 + 0.88 * power).toFixed(3), class: "lit" });
                svg(spot, "text", { x: x.toFixed(1), y: y + 5.5, "text-anchor": "middle", class: power > 0.42 ? "percent dark" : "percent" },
                    few ? "" : a.count && a.share < 0.005 ? "<1" : String(Math.round(100 * a.share)));
                if (a.often) svg(spot, "text", { x: (x - 17).toFixed(1), y: y + 23, "text-anchor": "middle", class: "times" }, `×${Math.round(a.share / a.usual)}`);
                this.hover(spot, [`Прийшло: ${PIECES[i]}, відповідь: ${ANSWERS[j]}`, `${name}: ${show(a.count)} з ${show(totals[who][i])}${few ? ", замало для відсотка" : ` (${(100 * a.share).toFixed(1).replace(".", ",")}%)`}`,
                    `Серед усіх відповідей: ${(100 * a.usual).toFixed(1).replace(".", ",")}%`]);
            }));
        });

        const voice = authors.map((name, i) => ({ name, share: Math.round(100 * grids[i][1][1].share) }));
        const known = totals.every(t => t[1] >= FEW_ANSWERS), [first, second] = voice[1].share > voice[0].share ? [voice[1], voice[0]] : voice;
        this.head(root, 26, !known ? "Чим ви відповідаєте одне одному"
            : `На голосове ${brief(first.name, 12)} відповідає голосовим у ${first.share}% випадків, ${brief(second.name, 12)} у ${second.share}%`);
        svg(root, "text", { x: half, y: 50, "text-anchor": "middle" }, "Рядок: що прийшло, стовпець: чим відповіли, у %. Золоті: щонайменше вдвічі частіше, ніж зазвичай");
    }

    /** Отвір у платі з мідним обідком; перший вивід квадратний, як на справжніх платах. */
    private eyelet(root: SVGElement, x: number, y: number, r: number, square = false) {
        if (square) svg(root, "rect", { x: (x - r).toFixed(1), y: y - r, width: 2 * r, height: 2 * r, class: "gilt" });
        else svg(root, "circle", { cx: x.toFixed(1), cy: y, r, class: "gilt" });
        svg(root, "circle", { cx: x.toFixed(1), cy: y, r: r * 0.5, class: "drill" });
    }

    // ---------- Паяння ----------
    private solder(parent: Element, messages: Message[], authors: string[]) {
        const list = joints(this.messages, this.year, this.bounds, this.settings.liveGap * 60), found = new Map(days(messages, authors).map(d => [d.day, d]));
        const [root, wide] = this.broad(parent, 500), left = 92, right = wide - 42, stepX = (right - left) / 30, stepY = 27.6, y0 = 126;
        const place = (day: number): [number, number] => { const d = new Date(day * 86400000); return [left + stepX * (d.getUTCDate() - 1), y0 + stepY * d.getUTCMonth()]; };
        const scale = Math.min(1, stepX / 32), max = Math.max(1, ...list.map(j => j.count)), rOf = (n: number) => scale * (7.5 + 6 * Math.sqrt(n / max));
        const has = new Map(list.map(j => [j.day, j])), [first, size] = yearSpan(this.year), fixed = (...v: number[]) => v.map(n => n.toFixed(1)).join(" ");
        const metal = (id: string, stops: [number, string][]) => {
            const shade = svg(svg(root, "defs"), "radialGradient", { id, cx: 0.36, cy: 0.3, r: 0.72 });
            stops.forEach(([offset, color]) => svg(shade, "stop", { offset, "stop-color": color }));
            return `url(#${id})`;
        };
        const tin = metal("tin", [[0, "#ffffff"], [0.22, "#eef2f5"], [0.55, "#aab5be"], [0.85, "#6d7a85"], [1, "#4b5761"]]), dull = metal("dull", [[0, "#a9aca9"], [0.6, "#8b8f8c"], [1, "#646a67"]]);
        const shiny = (x: number, y: number, r: number) => {
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: tin, class: "joint" });
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (2.6 * scale).toFixed(1), class: "pin-end" });
        };
        // холодна пайка матова й нерівна
        const cold = (x: number, y: number, salt: number) => {
            const points = Array.from({ length: 9 }, (_, k) => polar(x, y, scale * 10 * (0.78 + 0.4 * noise(salt * 9 + k, 111)), k / 9));
            svg(root, "path", { d: "M" + points.map(p => fixed(...p)).join("L") + "Z", fill: dull, class: "joint cold" });
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (2.4 * scale).toFixed(1), class: "pin-end old" });
        };
        const hole = (x: number, y: number) => { svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (9.5 * scale).toFixed(1), class: "gilt" }); svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (4.4 * scale).toFixed(1), class: "drill" }); };
        const strip = (x: number, y: number, to: number) => { const w = 5 * scale, m = (x + to) / 2;
            svg(root, "path", { d: `M${fixed(x, y - w)}Q${fixed(m, y - w * 0.4)} ${fixed(to, y - w)}V${(y + w).toFixed(1)}Q${fixed(m, y + w * 0.4)} ${fixed(x, y + w)}Z`, class: "solder-bridge" }); };

        svg(root, "rect", { x: 12, y: 82, width: wide - 24, height: 366, rx: 14, class: "board green" });
        [[28, 98], [28, 432]].forEach(([x, y]) => this.eyelet(root, x, y, 7));
        MONTHS.forEach((name, m) => svg(root, "text", { x: left - 21, y: y0 + stepY * m + 5, "text-anchor": "end", class: "silk" }, name));
        [1, 5, 10, 15, 20, 25, 31].forEach(d => svg(root, "text", { x: (left + stepX * (d - 1)).toFixed(1), y: y0 - 18, "text-anchor": "middle", class: "silk pale" }, String(d)));

        let empty = "";          // дні поза даними: сама розмітка, ще без міді
        for (let day = first; day < first + size; day++) if (!has.has(day)) { const [x, y] = place(day); empty += `M${fixed(x - 6 * scale, y)}a${fixed(6 * scale, 6 * scale)} 0 1 0 ${(12 * scale).toFixed(1)} 0a${fixed(6 * scale, 6 * scale)} 0 1 0 ${(-12 * scale).toFixed(1)} 0`; }
        if (empty) svg(root, "path", { d: empty, class: "unplaced" });
        list.forEach(j => { if (j.count) { const [x, y] = place(j.day); svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (9.5 * scale).toFixed(1), class: "gilt" }); } });
        // перемичка: припій з'єднав два сусідні контакти, бо розмова перейшла через північ. На межі місяців вона виходить за край рядка
        list.filter(j => j.bridge).forEach(j => {
            const [x, y] = place(j.day), [nextX, nextY] = place(j.day + 1);
            if (nextY === y) { strip(x, y, nextX); return; }
            strip(x, y, x + Math.min(stepX * 0.55, 17));
            if (has.has(j.day + 1)) strip(nextX - Math.min(stepX * 0.55, 17), nextY, nextX);
        });
        list.forEach(j => {
            const [x, y] = place(j.day);
            if (!j.count) hole(x, y); else if (j.live) shiny(x, y, rOf(j.count)); else cold(x, y, j.day);
        });
        const last = list[list.length - 1];
        if (last && last.day < first + size - 1) this.iron(root, ...place(last.day));

        for (let day = first; day < first + size; day++) {
            const [x, y] = place(day), j = has.get(day), d = found.get(day);
            this.hover(svg(root, "rect", { x: (x - stepX / 2).toFixed(1), y: y - stepY / 2, width: stepX.toFixed(1), height: stepY, fill: "transparent", class: "column" }),
                !j ? [date(day), OUTSIDE_TEXT] : [...(j.count && d ? this.dayLines(d, authors).slice(0, -1) : [date(day)]),
                    !j.count ? "Порожній отвір: тиша" : j.live ? "Надійний контакт: була жива розмова" : "Холодна пайка: живої розмови не було", ...(j.bridge ? ["Перемичка: говорили через північ"] : [])]);
        }

        const count = (test: (j: Joint) => boolean) => list.filter(test).length, legend: [string, (x: number, y: number) => void][] = [
            [`жива розмова: ${count(j => j.count > 0 && j.live)}`, (x, y) => shiny(x, y, 9.5 * scale)], [`не розговорилися: ${count(j => j.count > 0 && !j.live)}`, (x, y) => cold(x, y, 5)],
            [`через північ: ${count(j => j.bridge)}`, (x, y) => { strip(x - 14, y, x + 6); shiny(x - 14, y, 7); shiny(x + 6, y, 7); }], [`тиша: ${count(j => !j.count)}`, hole]];
        const widths = legend.map(([text]) => 44 + 8.9 * text.length), gap = Math.min(34, (wide - 40 - widths.reduce((a, b) => a + b, 0)) / 3);
        let x = (wide - widths.reduce((a, b) => a + b, 0) - 3 * gap) / 2;
        legend.forEach(([text, draw], i) => { draw(x + 14, 54); svg(root, "text", { x: (x + 34).toFixed(1), y: 60 }, text); x += widths[i] + gap; });
        this.head(root, 26, `Надійний контакт: ${count(j => j.count > 0 && j.live)} з ${list.length} ${list.length % 10 === 1 && list.length % 100 !== 11 ? "дня" : "днів"}`);
        this.notes(root, 491, ["Один контакт — один день. Що більше припою, то більше повідомлень."]);
    }

    /** Паяльник і припій біля останнього дня даних: рік ще не допаяно. Далі вниз і праворуч лише дні поза даними. */
    private iron(root: SVGElement, x: number, y: number) {
        [[26, 0.16], [18, 0.28]].forEach(([r, opacity]) => svg(root, "circle", { cx: x.toFixed(1), cy: y, r, class: "heat", opacity }));
        svg(root, "circle", { cx: x.toFixed(1), cy: y, r: 8.5, class: "molten" });
        svg(root, "path", { d: `M${(x - 5).toFixed(1)} ${y + 6}c-20 26 -70 16 -130 22`, class: "solder-wire" });
        [0, 1].forEach(k => svg(root, "path", { d: `M${(x - 2 + 5 * k).toFixed(1)} ${y - 10}c-8 -15 9 -23 1 -39s7 -19 ${k * 4 - 2} -33`, class: "smoke" }));
        const tool = svg(root, "g", { transform: `translate(${(x + 4).toFixed(1)} ${y + 4}) rotate(26)`, class: "iron" });
        svg(tool, "path", { d: "M0 -1L22 -6H38V6H22L0 2.5Z", class: "tip-metal" });
        svg(tool, "rect", { x: 38, y: -8.5, width: 50, height: 17, rx: 2, class: "sleeve" });
        [48, 57, 66].forEach(cx => svg(tool, "circle", { cx, cy: 0, r: 2, class: "drill" }));
        svg(tool, "rect", { x: 88, y: -12, width: 11, height: 24, rx: 3, class: "collar" });
        svg(tool, "rect", { x: 99, y: -10, width: 300, height: 20, rx: 8, class: "handle" });
        svg(tool, "rect", { x: 111, y: -10, width: 22, height: 20, rx: 3, class: "collar" });
    }

    // ---------- Чатик ----------
    private pet(parent: Element, _messages: Message[], _authors: string[]) {
        const list = petDays(this.messages, this.year, this.bounds), days = (n: number) => `${n} ${plural(n, "день", "дні", "днів")}`;
        if (!list.length) { html(parent, "div", "empty", "За цей рік повідомлень немає."); return; }
        const [root, wide] = this.broad(parent, 500), mood = (level: number) => level >= PET_FULL ? 0 : level >= PET_HUNGRY ? 1 : 2;
        const left = 400, right = wide - 26, base = 408, high = 206, [first, size] = yearSpan(this.year), last = list[list.length - 1];
        const xOf = (n: number) => left + (right - left) * n / size, yOf = (level: number) => base - high * level / 100;
        const counts = [0, 1, 2].map(k => list.filter(d => mood(d.level) === k).length), hungry = longestRun(list, d => mood(d.level) === 2);

        this.petToy(root, last.end, mood(last.end), last.day);

        // три картки: скільки днів був ситий, так собі й голодний
        const card = (right + 8 - 350) / 3;
        PET_MOODS.forEach(([name, color], k) => {
            const x = 350 + card * k;
            svg(root, "rect", { x: x.toFixed(1), y: 76, width: (card - 8).toFixed(1), height: 62, rx: 14, class: "petal" });
            svg(root, "circle", { cx: (x + 18).toFixed(1), cy: 95, r: 6, fill: color });
            svg(root, "text", { x: (x + 31).toFixed(1), y: 101 }, name);
            svg(root, "text", { x: (x + 13).toFixed(1), y: 128, class: "tally" }, days(counts[k]));
        });

        this.shadeOutside(root, xOf, base - high, base);
        [0, PET_HUNGRY, PET_FULL, 100].forEach(level => {
            svg(root, "line", { x1: left, x2: right, y1: yOf(level).toFixed(1), y2: yOf(level).toFixed(1), class: level % 100 ? "rose-line dashed" : "rose-line" });
            svg(root, "text", { x: left - 8, y: (yOf(level) + 5).toFixed(1), "text-anchor": "end", class: "note" }, level + "%");
        });
        const step = (right - left) / size, bars = ["", "", ""];
        list.forEach(d => { bars[mood(d.level)] += `M${xOf(d.day - first).toFixed(2)} ${base}V${yOf(Math.max(1, d.level)).toFixed(1)}h${(step * 0.86).toFixed(2)}V${base}Z`; });
        bars.forEach((d, k) => { if (d) svg(root, "path", { d, fill: PET_MOODS[k][1], class: "fodder" }); });
        const sparse = right - left < 430 ? 2 : 1;          // на вузькому екрані назви всіх місяців злиплися б
        MONTHS.forEach((name, m) => { if (m % sparse === 0) svg(root, "text", { x: xOf(Date.UTC(this.year, m, 1) / 86400000 - first).toFixed(1), y: base + 21, class: "note" }, name); });
        list.forEach(d => this.hover(svg(root, "rect", { x: xOf(d.day - first).toFixed(2), y: base - high, width: step.toFixed(2), height: high, fill: "transparent", class: "column" }),
            [date(d.day), `Чатик ${PET_MOODS[mood(d.level)][2]}: ${Math.round(d.level)}%`, d.count ? `Повідомлень: ${d.count.toLocaleString("uk-UA")}` : "Їсти не давали"]));

        if (hungry && hungry.size > 1) {
            const a = xOf(hungry.from - first), b = xOf(hungry.to + 1 - first), text = `голодував ${days(hungry.size)}`, half = 4.6 * text.length;
            svg(root, "path", { d: `M${a.toFixed(1)} ${base - high - 5}v-7H${b.toFixed(1)}v7`, class: "fasting" });
            svg(root, "text", { x: Math.max(left + half - 30, Math.min(right - half, (a + b) / 2)).toFixed(1), y: base - high - 18, "text-anchor": "middle", class: "fasting-days" }, text);
        }
        this.head(root, 26, `Чатик був ситий ${days(counts[0])} із ${list.length}`);
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, !hungry ? "Жодного дня не голодував"
            : hungry.size > 1 ? `Найдовше голодував ${days(hungry.size)} поспіль, до ${dayOf(hungry.to)}` : `Голодував щонайбільше день поспіль, ${dayOf(hungry.to)}`);
        ["Повідомлення годують звірка, година тиші забирає 3%.", "Стовпчик — середня ситість за день."].forEach((line, i) =>
            svg(root, "text", { x: ((350 + right) / 2).toFixed(1), y: 456 + 21 * i, "text-anchor": "middle", class: "note" }, line));
    }

    /** Кишенькова іграшка зі звірком на екрані; обличчя залежить від того, чи він ситий наприкінці даних. */
    private petToy(root: SVGElement, level: number, mood: number, day: number) {
        const shell = this.fade(root, "shell", 76, 480, [[0, "#ffb9d2", 1], [0.5, "#ff86b0", 1], [1, "#e84f88", 1]]);
        svg(root, "ellipse", { cx: 172, cy: 483, rx: 122, ry: 9, class: "toy-shadow" });
        svg(root, "path", { d: "M172 76C254 76 332 192 332 300C332 414 262 480 172 480C82 480 12 414 12 300C12 192 90 76 172 76Z", fill: shell, class: "toy" });
        svg(root, "path", { d: "M58 208C74 148 108 108 152 96", class: "toy-glint" });
        svg(root, "text", { x: 172, y: 154, "text-anchor": "middle", class: "toy-name" }, "ЧАТИК");
        svg(root, "rect", { x: 66, y: 172, width: 212, height: 180, rx: 20, class: "toy-frame" });
        svg(root, "rect", { x: 80, y: 186, width: 184, height: 152, rx: 8, class: "toy-screen" });
        [[112, 400], [172, 422], [232, 400]].forEach(([cx, cy]) => {
            svg(root, "circle", { cx, cy: cy + 3, r: 18, class: "toy-key under" });
            svg(root, "circle", { cx, cy, r: 17, class: "toy-key" });
        });
        for (let k = 0; k < 5; k++) svg(root, "rect", { x: 90 + 20 * k, y: 196, width: 16, height: 9, rx: 2, class: level > 20 * k + 5 ? "meal" : "meal gone" });
        svg(root, "text", { x: 255, y: 206, "text-anchor": "end", class: "toy-level" }, Math.round(level) + "%");
        // звірок із квадратиків: один контур на колір, інакше на екрані було б двісті вузлів
        const dot = 5.6, paths: Record<string, string> = {};
        PET_BODY.concat(PET_FACES[mood]).forEach((line, i) => {
            const y = i < PET_BODY.length ? i : PET_FACE_ROW + i - PET_BODY.length;
            [...line].forEach((ink, x) => { if (ink !== ".") paths[ink] = (paths[ink] || "") + `M${(113 + dot * x).toFixed(1)} ${(216 + dot * y).toFixed(1)}h${dot + 0.2}v${dot + 0.2}h${-dot - 0.2}Z`; });
        });
        ["D", "L", "G", "W", "P", "K", "R", "B"].forEach(ink => { if (paths[ink]) svg(root, "path", { d: paths[ink], fill: PET_INKS[ink], class: "pixel" }); });
        this.hover(svg(root, "rect", { x: 66, y: 172, width: 212, height: 180, rx: 20, fill: "transparent", class: "hit" }),
            [`Чатик ${PET_MOODS[mood][2]}: ${Math.round(level)}%`, `Станом на ${date(day)}`]);
    }

    // ---------- Телефон ----------
    private phone(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const { list, longest } = tales(this.messages, authors, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.length) { html(parent, "div", "empty", `За цей рік немає розмов хоча б із ${TALE_MESSAGES} повідомлень.`); return; }
        const [root, wide] = this.broad(parent, 500), colors = [...ROSE, "#ffe2a8"], counts = [0, 1, 2].map(who => list.filter(t => t.who === who).length);
        const talks = (n: number) => `${show(n)} ${plural(n, "розмова", "розмови", "розмов")}`, percent = (n: number) => Math.round(100 * n / list.length) + "%";
        this.telephone(root);

        // три смуги: хто розповідав
        const left = 316, right = wide - 24, label = 176, room = right - left - label - 74;
        [...authors.map(name => `${brief(name, 9)} розповідає`), "нарівні"].forEach((text, who) => {
            const y = 78 + 58 * who, bar = Math.max(4, room * counts[who] / Math.max(...counts));
            svg(root, "rect", { x: left, y, width: right - left, height: 50, rx: 16, class: "line-card" });
            svg(root, "text", { x: left + 16, y: y + 31 }, text);
            svg(root, "rect", { x: left + label, y: y + 17, width: room.toFixed(1), height: 16, rx: 8, class: "line-rail" });
            svg(root, "rect", { x: left + label, y: y + 17, width: bar.toFixed(1), height: 16, rx: 8, fill: colors[who] });
            svg(root, "text", { x: right - 16, y: y + 32, "text-anchor": "end", style: `fill:${colors[who]}`, class: "part" }, show(counts[who]));
            const lines = who < 2 ? [`${authors[who]}, розповідає`, `${talks(counts[who])} з ${show(list.length)} (${percent(counts[who])})`] : ["Нарівні", `${talks(counts[2])} з ${show(list.length)} (${percent(counts[2])})`];
            this.hover(svg(root, "rect", { x: left, y, width: right - left, height: 50, rx: 16, fill: "transparent", class: "hit" }), lines);
        });
        if (longest) {
            svg(root, "text", { x: left + 2, y: 280, class: "golden" }, `Найдовша розповідь: ${brief(authors[longest.who])}, ${dayOf(longest.day)} о ${clock(longest.seconds)}`);
            svg(root, "text", { x: left + 2, y: 302, class: "note" }, `${longest.count > 1 ? `${show(longest.count)} ${plural(longest.count, "повідомлення", "повідомлення", "повідомлень")} поспіль, у` : "У"}голос це ${length(longest.said)} без відповіді`);
        }

        // шнур: виток на тиждень, у якому були розмови
        const [first, size] = yearSpan(this.year), xOf = (n: number) => 46 + (wide - 86) * n / size, y = 382;
        const spans = weeks([], [], this.year, [first, first + size - 1]).map(({ from, to }) => ({ from, to, told: [0, 0, 0] }));
        list.forEach(t => { const week = spans.find(w => t.day >= w.from && t.day <= w.to); if (week) week.told[t.who]++; });
        const most = Math.max(...spans.map(w => w.told[0] + w.told[1] + w.told[2])), step = (wide - 86) / spans.length;
        svg(root, "path", { d: `M66 263C28 268 14 300 14 336C14 366 22 ${y} ${(xOf(0) - 4).toFixed(1)} ${y}`, class: "cord" });
        svg(root, "line", { x1: xOf(0), x2: xOf(size), y1: y, y2: y, class: "cord thin" });
        this.shadeOutside(root, xOf, y - 36, y + 36);
        spans.forEach(({ from, to, told }) => {
            const total = told[0] + told[1] + told[2], x = xOf((from + to + 1) / 2 - first), lead = told[0] > told[1] ? 0 : told[1] > told[0] ? 1 : 2, who = told[2] > told[lead] ? 2 : lead;
            if (total) svg(root, "ellipse", { cx: x.toFixed(1), cy: y, rx: (step * 0.68).toFixed(1), ry: (8 + 24 * total / most).toFixed(1), stroke: colors[who], transform: `rotate(12 ${x.toFixed(1)} ${y})`, class: "coil" });
            const hit = svg(root, "rect", { x: xOf(from - first).toFixed(1), y: y - 38, width: (xOf(to + 1 - first) - xOf(from - first)).toFixed(1), height: 76, fill: "transparent", class: "column" });
            this.hover(hit, [this.weekName(from, to), ...(!covered(from, this.bounds) && !covered(to, this.bounds) ? [OUTSIDE_TEXT] : !total ? ["Розмов не було"]
                : [`Розмов: ${total}`, ...authors.map((name, i) => `${name}: ${told[i]}`), `Нарівні: ${told[2]}`])]);
        });
        this.monthAxis(root, y + 56, xOf);

        const winner = ahead(counts[0], counts[1]);
        this.head(root, 26, winner < 0 ? "Розповідаєте й слухаєте однаково часто" : `Частіше розповідає ${brief(authors[winner])}, частіше слухає ${brief(authors[1 - winner])}`);
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, `За рік ${talks(list.length)}, нарівні ${percent(counts[2])}`);
        this.notes(root, 465, ["Розповідає той, чиї слова й голосові займають щонайменше дві третини розмови.", "Виток шнура — тиждень: що вищий, то більше розмов, а колір каже, хто частіше розповідав."]);
    }

    /** "19–25 лютого" або "26 листопада – 2 грудня" */
    private weekName(from: number, to: number): string {
        const start = new Date(from * 86400000), end = new Date(to * 86400000);
        return from === to ? dayOf(from) : start.getUTCMonth() === end.getUTCMonth() ? `${start.getUTCDate()}–${dayOf(to)}` : `${dayOf(from)} – ${dayOf(to)}`;
    }

    /** Старий рожевий телефон, лише для краси. */
    private telephone(root: SVGElement) {
        const gloss = this.fade(root, "phone", 78, 306, [[0, "#ffb3cf", 1], [1, "#ee5a92", 1]]);
        svg(root, "ellipse", { cx: 156, cy: 308, rx: 140, ry: 9, class: "toy-shadow dim" });
        svg(root, "path", { d: "M80 178C84 154 228 154 232 178L283 280Q290 306 266 307H46Q22 306 29 280Z", fill: gloss, class: "handset" });
        [[101, 142], [193, 142]].forEach(([x, y]) => svg(root, "rect", { x, y, width: 18, height: 26, rx: 4, class: "cradle" }));
        svg(root, "path", { d: "M34 136C28 98 74 82 156 82C238 82 284 98 278 136C276 154 226 156 221 136C217 120 194 118 156 118C118 118 95 120 91 136C86 156 36 154 34 136Z", fill: gloss, class: "handset" });
        svg(root, "path", { d: "M50 114C76 96 114 93 152 93M90 178C98 168 214 168 222 178", class: "toy-glint slim" });
        svg(root, "circle", { cx: 156, cy: 238, r: 58, class: "dial-plate" });
        for (let i = 0; i < 10; i++) {
            const [x, y] = polar(156, 238, 43, (30 - 30 * i) / 360);
            svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 9.4, class: "finger" });
            svg(root, "text", { x: x.toFixed(1), y: (y + 4.2).toFixed(1), "text-anchor": "middle", class: "digit" }, String((i + 1) % 10));
        }
        svg(root, "circle", { cx: 156, cy: 238, r: 24, class: "hub" });
        svg(root, "text", { x: 156, y: 243, "text-anchor": "middle", class: "hello" }, "алло");
        svg(root, "path", { d: "M207 274l11 8", class: "stopper" });
    }

    // ---------- Диско-куля ----------
    private disco(parent: Element, messages: Message[], _authors: string[]) {
        const list = danceWeeks(messages, this.year, this.bounds), show = (n: number) => n.toLocaleString("uk-UA");
        if (!messages.length) { html(parent, "div", "empty", "За цей рік повідомлень немає."); return; }
        const [root, wide] = this.broad(parent, 500), cx = wide / 2, cy = 257, r = 172, party = list.reduce((a, b) => b.total > a.total ? b : a);
        const lit = list.flatMap(w => w.hours).filter(n => n).sort((a, b) => a - b), bright = Math.max(1, lit[Math.floor(0.97 * (lit.length - 1))]);        // яскравіше за це вже не буває: інакше один рекорд затемнив би всю кулю
        const word = (n: number) => `${show(n)} ${plural(n, "повідомлення", "повідомлення", "повідомлень")}`, hour = (h: number) => `${clock(h * 3600)}–${clock((h + 1) % 24 * 3600)}`;

        // промені й зайчики лише для краси
        let beams = "", cool = "";
        for (let i = 0; i < 16; i++) {
            const turn = i / 16 + 0.02, half = 0.006 + 0.0025 * (i % 3), a = polar(cx, cy, wide, turn - half), b = polar(cx, cy, wide, turn + half), d = `M${cx} ${cy}L${a.map(v => v.toFixed(0)).join(" ")}L${b.map(v => v.toFixed(0)).join(" ")}Z`;
            if (i % 4 === 1) cool += d; else beams += d;
        }
        [[beams, "#ff9cc4"], [cool, "#a9b8ff"]].forEach(([d, color], i) => {          // до країв малюнка світло згасає
            const light = svg(svg(root, "defs"), "radialGradient", { id: "beam" + i, gradientUnits: "userSpaceOnUse", cx: 0, cy: 0, r: 1, gradientTransform: `translate(${cx} ${cy}) scale(${wide / 2} 243)` });
            [[0, 0.3], [0.55, 0.2], [1, 0]].forEach(([offset, opacity]) => svg(light, "stop", { offset, "stop-color": color, "stop-opacity": opacity }));
            svg(root, "path", { d, fill: `url(#beam${i})`, class: "beam" });
        });
        let spots = "";
        for (let k = 0; k < wide / 14; k++) {
            const x = wide * noise(k, 121), y = 70 + 380 * noise(k, 122), s = 4 + 6 * noise(k, 123);
            if (Math.hypot(x - cx, y - cy) > r + 16 && x < wide - 8 && (Math.abs(x - cx) < r + 20 || y < 100 || y > 300)) spots += `M${x.toFixed(1)} ${y.toFixed(1)}l${s.toFixed(1)} ${(s * 0.3).toFixed(1)}l${(-s * 0.25).toFixed(1)} ${(s * 0.7).toFixed(1)}l${(-s).toFixed(1)} ${(-s * 0.3).toFixed(1)}Z`;
        }
        svg(root, "path", { d: spots, class: "spot" });
        svg(root, "path", { d: `M${cx} 64V${cy - r}`, class: "hanger" });
        svg(root, "rect", { x: cx - 12, y: cy - r - 9, width: 24, height: 11, rx: 3, class: "hanger-cap" });
        svg(root, "circle", { cx, cy, r: r + 2, class: "mirror-back" });

        // тижні зліва направо, години згори вниз від 05:00: на полюсах кулі опиняється ніч, коли майже ніхто не пише
        const tilt = 66 * Math.PI / 180, pole = 82 * Math.PI / 180;
        const point = (week: number, line: number): [number, number] => {
            const across = tilt * (2 * week / list.length - 1), down = pole * (1 - 2 * line / 24);
            return [cx + r * Math.cos(down) * Math.sin(across) / Math.sin(tilt), cy - r * Math.sin(down) / Math.sin(pole)];
        };
        const tiles: [SVGElement, string[]][] = [];
        list.forEach((week, w) => {
            for (let line = 0; line < 24; line++) {
                const h = (line + 5) % 24, count = week.hours[h], gap = 0.07;
                const d = "M" + [[w + gap, line + gap], [w + 1 - gap, line + gap], [w + 1 - gap, line + 1 - gap], [w + gap, line + 1 - gap]].map(([a, b]) => point(a, b).map(v => v.toFixed(1)).join(" ")).join("L") + "Z";
                tiles.push([svg(root, "path", { d, fill: week.days ? rosy(Math.min(1, Math.sqrt(count / bright))) : "#33103a", class: week === party ? "tile best" : "tile" }),
                    [`${this.weekName(week.from, week.to)}, ${hour(h)}`, week.days ? `Повідомлень: ${show(count)}` : OUTSIDE_TEXT, ...(week.days && week.days < week.to - week.from + 1 ? [`У даних є ${week.days} ${plural(week.days, "день", "дні", "днів")} цього тижня`] : [])]]);
            }
        });
        tiles.forEach(([tile, lines]) => this.hover(tile, lines));
        const shade = svg(svg(root, "defs"), "radialGradient", { id: "ball-shade", cx: 0.42, cy: 0.38, r: 0.66 });
        [[0, 0], [0.7, 0.06], [1, 0.5]].forEach(([offset, opacity]) => svg(shade, "stop", { offset, "stop-color": "#1a0520", "stop-opacity": opacity }));
        svg(root, "circle", { cx, cy, r: r + 1, fill: "url(#ball-shade)", class: "gleam" });
        [[-70, -112, 19], [112, -56, 14], [36, 104, 11], [-126, 44, 10]].forEach(([dx, dy, s]) => {
            const x = cx + dx, y = cy + dy, k = s * 0.14;
            svg(root, "path", { d: `M${x} ${y - s}Q${x + k} ${y - k} ${x + s} ${y}Q${x + k} ${y + k} ${x} ${y + s}Q${x - k} ${y + k} ${x - s} ${y}Q${x - k} ${y - k} ${x} ${y - s}Z`, class: "gleam star" });
        });

        [[0, 5], [7, 12], [13, 18], [19, 0]].forEach(([line, h]) => {
            const [x, y] = point(0, line);
            svg(root, "line", { x1: cx - r - 10, x2: (x - 4).toFixed(1), y1: y.toFixed(1), y2: y.toFixed(1), class: "rose-line" });
            svg(root, "text", { x: cx - r - 15, y: (y + 5).toFixed(1), "text-anchor": "end", class: "note" }, clock(h * 3600));
        });
        const [first, size] = yearSpan(this.year), partyMonth = new Date(Math.floor((party.from + party.to) / 2) * 86400000).getUTCMonth();
        MONTHS.forEach((name, m) => {
            const middle = (Date.UTC(this.year, m, 15) / 86400000 - first) / size, side = Math.sin(tilt * (2 * middle - 1)) / Math.sin(tilt);
            svg(root, "text", { x: (cx + 1.3 * r * side).toFixed(1), y: (cy + r + 27 - 34 * side * side).toFixed(1), "text-anchor": "middle", class: m === partyMonth ? "note golden" : "note" }, name);
        });

        // боки: найгучніші тижні й година пік
        const fits = wide / 2 - r - 72, loud = [...list].sort((a, b) => b.total - a.total || a.from - b.from).filter(w => w.total).slice(0, 3);
        svg(root, "text", { x: 24, y: 128, class: "golden" }, "Найгучніші тижні");
        loud.forEach((w, i) => {
            svg(root, "text", { x: 24, y: 158 + 50 * i, class: fits < 190 ? "dancer small" : "dancer" }, fits < 190 ? this.weekName(w.from, w.to).replace(/ ([а-яіїє]{3})[а-яіїє]*/g, " $1") : this.weekName(w.from, w.to));
            svg(root, "text", { x: 24, y: 178 + 50 * i, class: "note" }, word(w.total));
        });
        const hoursOf = Array.from({ length: 24 }, (_, h) => list.reduce((sum, w) => sum + w.hours[h], 0)), peak = hoursOf.indexOf(Math.max(...hoursOf));
        svg(root, "text", { x: wide - 24, y: 128, "text-anchor": "end", class: "golden" }, "Година пік");
        svg(root, "text", { x: wide - 24, y: 162, "text-anchor": "end", class: "tally" }, hour(peak));
        svg(root, "text", { x: wide - 24, y: 184, "text-anchor": "end", class: "note" }, `${Math.round(100 * hoursOf[peak] / messages.length)}% усіх повідомлень`);

        const whole = list.filter(w => w.days === 7).map(w => w.total);
        this.head(root, 26, `Вечірка року: ${this.weekName(party.from, party.to)}`);
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, `${word(party.total)} за тиждень` + (whole.length > 1 ? `, звичайно ${show(Math.round(median(whole)))}` : ""));
        this.notes(root, 476, ["Скельце — одна година доби за один тиждень: що яскравіше, то більше повідомлень.", "Золота смужка — вечірка року."]);
    }

    // ---------- Недослухані голосові ----------
    private unheard(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const list = heard(this.messages, authors, this.settings.pauseHours, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.length) { html(parent, "div", "empty", "За цей рік немає голосових, на які відповіли."); return; }
        const [root, wide] = this.broad(parent, 500), left = 66, right = wide - 284, top0 = 74, bottom = 412, HOUR = 3600;
        const most = Math.max(30, ...list.map(h => h.voice.duration));
        const xOf = (seconds: number) => left + (right - left) * Math.log(Math.max(1, seconds)) / Math.log(most);
        const yOf = (seconds: number) => bottom - (bottom - top0) * Math.log(Math.max(1, seconds)) / Math.log(HOUR);
        const levels = ["не дослухано", "лише прискоривши", "часу вистачало"], tones = ["#a86cf0", "#4f83c9", "#46607f"];

        // обидві осі логарифмічні, тож межі «1×» і «2×» — прямі, паралельні одна одній
        svg(root, "rect", { x: left, y: top0, width: right - left, height: bottom - top0, rx: 6, class: "bezel deep" });
        const border = (speed: number) => {
            const from = speed, to = Math.min(most, HOUR * speed);
            return `M${xOf(from).toFixed(1)} ${bottom}L${xOf(to).toFixed(1)} ${yOf(to / speed).toFixed(1)}` + (to < most ? `H${right.toFixed(1)}` : "");
        };
        svg(root, "path", { d: `${border(1)}V${bottom}Z`, class: "slope", fill: this.fade(root, "hurry", yOf(most), bottom, [[0, "#3f7bd0", 0.36], [1, "#3f7bd0", 0.1]]) });
        svg(root, "path", { d: `${border(TOP_SPEED)}V${bottom}Z`, class: "slope", fill: this.fade(root, "missed", yOf(most / TOP_SPEED), bottom, [[0, "#a86cf0", 0.72], [1, "#5a2fa8", 0.28]]) });
        const spoken = (t: number) => t < 60 ? `${t} с` : t < HOUR ? `${t / 60} хв` : `${t / HOUR} год`;
        [1, 5, 15, 60, 300, 1200, HOUR].forEach(t => {
            svg(root, "line", { x1: left, x2: right, y1: yOf(t).toFixed(1), y2: yOf(t).toFixed(1), class: "gridline faint" });
            svg(root, "text", { x: left - 8, y: (yOf(t) + 5).toFixed(1), "text-anchor": "end", class: "note" }, spoken(t));
        });
        [1, 3, 10, 30, 60, 180, 600, 1800, HOUR].filter(t => t <= most).forEach(t => svg(root, "text", { x: xOf(t).toFixed(1), y: bottom + 20, "text-anchor": "middle", class: "note" }, spoken(t)));
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: bottom + 41, "text-anchor": "middle", class: "note" }, "скільки тривало голосове");

        // цятка — голосове; секунди в даних цілі, тому сусідні цятки трохи розсунуто в межах тієї самої секунди, але не через межу
        const drawn = list.filter(h => h.wait <= HOUR), late = list.length - drawn.length, crowd = Math.max(0.7, Math.min(1, Math.sqrt(900 / Math.max(1, drawn.length))));
        const dots = drawn.map((h, k) => {
            const long = h.voice.duration + noise(k, 71) - 0.5, wait = h.wait + noise(k, 73) - 0.5, moved = listened(long, wait) === h.level;
            return { h, x: xOf(Math.min(most, moved ? long : h.voice.duration)), y: yOf(Math.min(HOUR, moved ? wait : h.wait)) };
        });
        [2, 1, 0].forEach(level => authors.forEach((_, who) => {
            const d = dots.filter(p => p.h.level === level && p.h.who === who).map(p => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`).join("");
            if (!d) return;
            if (!level) svg(root, "path", { d, stroke: COLORS[who], "stroke-width": (12 * crowd).toFixed(1), opacity: 0.35, class: "stars" });
            svg(root, "path", { d, stroke: level ? SHORES[who][1] : SHORES[who][0], "stroke-width": ((level ? 4 : 6) * crowd).toFixed(1), opacity: [1, 0.75, 0.45][level], class: "stars level" + level });
        }));
        svg(root, "path", { d: border(1), class: "cursor pace" });
        svg(root, "path", { d: border(TOP_SPEED), class: "pace top" });
        const tag = (x: number, y: number, text: string, anchor: "start" | "end") => {
            const long = 8 * text.length + 14;
            svg(root, "rect", { x: (anchor === "end" ? x - long : x).toFixed(1), y: y - 17, width: long, height: 24, rx: 6, class: "plate" });
            svg(root, "text", { x: (anchor === "end" ? x - long / 2 : x + long / 2).toFixed(1), y, "text-anchor": "middle", class: "note" }, text);
        };
        tag(left + 8, top0 + 25, "за скільки прийшла відповідь", "start");
        tag(right - 10, bottom - 14, levels[0], "end");

        // підказка: найближча цятка, а якщо поруч порожньо — що означає це місце
        const sheet = svg(root, "rect", { x: left, y: top0, width: (right - left).toFixed(1), height: bottom - top0, fill: "transparent", class: "sheet" });
        this.hover(sheet, event => {
            const box = sheet.getBoundingClientRect(), px = left + (right - left) * (event.clientX - box.left) / (box.width || 1), py = top0 + (bottom - top0) * (event.clientY - box.top) / (box.height || 1);
            let near = 9, found: Heard | null = null;
            dots.forEach(p => { const away = Math.hypot(px - p.x, py - p.y); if (away < near) { near = away; found = p.h; } });
            const own = found as Heard | null;
            if (own) return [`${authors[1 - own.who]}: голосове ${length(own.voice.duration)}`, `${date(own.voice.day)}, ${clock(own.voice.seconds)}`,
                `${authors[own.who]}: ${own.reply.type === "reaction" ? "реакція" : own.reply.type === "voice_message" || own.reply.type === "video_message" ? "запис відповіді почався" : "відповідь"} через ${length(own.wait)}`, `Висновок: ${levels[own.level]}`];
            const at = (share: number, end: number) => Math.exp(Math.max(0, Math.min(1, share)) * Math.log(end));
            const long = at((px - left) / (right - left), most), wait = at((bottom - py) / (bottom - top0), HOUR);
            return [`Голосове ${length(long)}, відповідь через ${length(wait)}`, `Висновок: ${levels[listened(long, wait)]}`];
        });

        const counts = authors.map((_, who) => levels.map((_, level) => list.filter(h => h.who === who && h.level === level).length));
        const totals = counts.map(own => own.reduce((a, b) => a + b, 0)), enough = totals.map(n => n >= FEW_VOICES);
        const percent = (n: number, all: number) => n && n / all < 0.005 ? "<1%" : `${Math.round(100 * n / all)}%`;
        const px = right + 24, pw = wide - 16 - px;
        authors.forEach((name, who) => {
            const y = top0 + who * 174, n = totals[who];
            const card = svg(root, "g");
            svg(card, "rect", { x: px, y, width: pw, height: 164, rx: 10, class: "readout" });
            svg(card, "circle", { cx: px + 18, cy: y + 21, r: 6, fill: COLORS[who] });
            svg(card, "text", { x: px + 32, y: y + 27 }, `${brief(name, 13)} слухає`);
            svg(card, "text", { x: px + 14, y: y + 66, style: `fill:${SHORES[who][1]}`, class: "volt" }, enough[who] ? percent(counts[who][0], n) : "?");
            svg(card, "text", { x: px + pw - 14, y: y + 64, "text-anchor": "end", class: "note" }, enough[who] ? levels[0] : "замало даних");
            let x = px + 14;
            if (n) counts[who].forEach((count, level) => {
                const long = (pw - 28) * count / n;
                if (count) svg(card, "rect", { x: x.toFixed(1), y: y + 80, width: Math.max(1.5, long - 2).toFixed(1), height: 12, rx: 2, fill: tones[level] });
                x += long;
            });
            levels.forEach((text, level) => {
                svg(card, "rect", { x: px + 14, y: y + 100 + level * 21, width: 11, height: 11, rx: 2, fill: tones[level] });
                svg(card, "text", { x: px + 32, y: y + 111 + level * 21, class: "note" }, text);
                svg(card, "text", { x: px + pw - 14, y: y + 111 + level * 21, "text-anchor": "end", class: "note" }, enough[who] ? percent(counts[who][level], n) : show(counts[who][level]));
            });
            this.hover(card, [`${name}: голосових із відповіддю ${show(n)}`, ...levels.map((text, level) => `${text[0].toUpperCase() + text.slice(1)}: ${show(counts[who][level])}`)]);
        });

        const known = authors.map((name, who) => `${brief(name, 12)} ${percent(counts[who][0], totals[who] || 1)}`).filter((_, who) => enough[who]);
        this.head(root, 26, known.length ? `Не дослухано голосових: ${known.join(", ")}` : "Чи дослуховують голосові");
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, `Відповідь прийшла раніше, ніж голосове скінчилося б на швидкості ${TOP_SPEED}×`);
        this.notes(root, 474, ["Одна цятка — одне голосове, колір — хто відповів.", "Пунктир — звичайна швидкість, суцільна — 2×."
            + (late ? ` Не вміщено відповідей, пізніших за годину: ${show(late)}.` : "")]);
    }

    // ---------- Сяйво типів ----------
    private glowing(parent: Element, messages: Message[], _authors: string[]) {
        const found = glows(messages), size = found.around.length, start = NIGHT_END / GLOW_STEP, show = (n: number) => n.toLocaleString("uk-UA");
        const turn = (i: number) => (i - start + size) % size;          // день на екрані починається о 05:00
        const list = found.list.filter(g => g.lift.some(v => v !== null)).sort((a, b) => (a.peak < 0 ? size : turn(a.peak)) - (b.peak < 0 ? size : turn(b.peak)));
        const rare = found.list.filter(g => g.total && !list.includes(g)), name = (g: Glow) => GLOW_NAMES[g.type][0];
        if (!list.length) { html(parent, "div", "empty", "За цей рік замало голосових, фото, стікерів чи інших видів, щоб порівняти години."); return; }
        const [root, wide] = this.broad(parent, 500), left = 122, right = wide - 24, top0 = 76, bottom = 432;
        const xOf = (k: number) => left + (right - left) * k / size, times = (v: number) => "×" + v.toFixed(1).replace(".", ",");
        this.farStars(root, 420);
        for (let h = 0; h <= 24; h += 3) svg(root, "text", { x: xOf(h * 3600 / GLOW_STEP).toFixed(1), y: bottom + 22, "text-anchor": "middle", class: "note" }, clock((NIGHT_END + h * 3600) % 86400));

        // точки 0..size зліва направо; масштаб спільний, а рядки стоять так близько, як дозволяють криві: вони не перетинаються
        const lines = list.map(g => Array.from({ length: size + 1 }, (_, k) => g.lift[(k + start) % size]));
        const flat = lines.map(own => own.map(v => v || 0)), LABEL = 24;
        const room = flat.map((own, i) => Math.max(...own.map((v, k) => v - (i ? flat[i - 1][k] : 0))));
        const gaps = (unit: number) => room.map((v, i) => Math.max(i ? 44 : 0, LABEL + unit * v));
        let low = 0, high = 90;          // вище за 90 на один звичайний рівень криві вже завеликі
        for (let step = 0; step < 40; step++) {
            const unit = (low + high) / 2;
            if (gaps(unit).reduce((a, b) => a + b, 0) <= bottom - top0) low = unit; else high = unit;
        }
        const drops = gaps(low), spare = (bottom - top0 - drops.reduce((a, b) => a + b, 0)) / list.length;
        let base = top0;
        list.forEach((g, i) => {
            base += drops[i] + spare;
            const color = GLOW_NAMES[g.type][1], y = (v: number) => base - low * v, floor = base, tallest = Math.max(...flat[i]);
            const fill = this.fade(root, "kind" + i, y(tallest), base, [[0, color, 0.85], [0.5, color, 0.38], [1, color, 0.04]]);
            // де повідомлень замало, крива уривається
            let piece: [number, number][] = [];
            const flush = () => {
                if (piece.length > 1) {
                    const line = "M" + piece.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L");
                    svg(root, "path", { d: `${line}V${floor.toFixed(1)}H${piece[0][0].toFixed(1)}Z`, class: "slope", fill });
                    const dense = piece.slice(1).flatMap(([x, py], k) => [0, 1, 2, 3].map((s): [number, number] => [piece[k][0] + (x - piece[k][0]) * s / 4, piece[k][1] + (py - piece[k][1]) * s / 4]));
                    this.streaks(root, dense, floor, 83 + 2 * i);
                    this.crest(root, line, color);
                }
                piece = [];
            };
            lines[i].forEach((v, k) => { if (v === null) flush(); else piece.push([xOf(k), y(v)]); });
            flush();
            svg(root, "line", { x1: left, x2: right, y1: y(1).toFixed(1), y2: y(1).toFixed(1), class: "foot" });
            svg(root, "text", { x: left - 12, y: (base - 17).toFixed(1), "text-anchor": "end", style: `fill:${color}`, class: "part" }, name(g));
            svg(root, "text", { x: left - 12, y: base.toFixed(1), "text-anchor": "end", class: "note" }, show(g.total));
            if (g.peak < 0) return;
            const k = turn(g.peak), top = g.lift[g.peak] as number;
            svg(root, "circle", { cx: xOf(k).toFixed(1), cy: y(top).toFixed(1), r: 4.5, fill: "#ffffff", class: "summit" });
            svg(root, "text", { x: Math.max(left + 20, Math.min(right - 20, xOf(k))).toFixed(1), y: (y(top) - 9).toFixed(1), "text-anchor": "middle", class: "times-up" }, times(top));
        });
        // найдовша перерва, де порівнювати немає чого
        let run = 0, longest = 0, last = 0;
        for (let k = 0; k <= size; k++) {
            run = found.around[(k + start) % size] < GLOW_FEW ? run + 1 : 0;
            if (run > longest) { longest = run; last = k; }
        }
        if (longest * (right - left) / size > 110) ["майже немає", "повідомлень"].forEach((text, i) =>
            svg(root, "text", { x: xOf(last - (longest - 1) / 2).toFixed(1), y: 250 + 20 * i, "text-anchor": "middle", class: "note" }, text));

        for (let k = 0; k < size; k++) {
            const i = (k + start) % size, x1 = Math.max(left, xOf(k - 0.5));
            this.hover(svg(root, "rect", { x: x1.toFixed(1), y: top0, width: (xOf(k + 0.5) - x1).toFixed(2), height: bottom - top0, fill: "transparent", class: "column" }),
                [`Близько ${clock(i * GLOW_STEP)}`, ...(found.around[i] < GLOW_FEW ? ["Повідомлень замало, щоб порівнювати"]
                    : list.map(g => `${name(g)}: ${times(g.lift[i] as number)}, ${(100 * g.near[i] / found.around[i]).toFixed(1).replace(".", ",")}% повідомлень цієї пори`))]);
        }
        const clear = [...list].filter(g => g.peak >= 0).sort((a, b) => b.total - a.total).slice(0, 3).sort((a, b) => turn(a.peak) - turn(b.peak));
        const title = clear.map((g, i) => `${i && g.type !== "animation" ? name(g).toLowerCase() : name(g)} о ${clock(g.peak * GLOW_STEP)}`).join(", ");
        this.head(root, 26, title ? `Найпомітніші: ${title[0].toLowerCase() === "g" ? title : title[0].toLowerCase() + title.slice(1)}` : "Усі види трапляються рівномірно впродовж доби");
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, "У скільки разів частіше, ніж зазвичай, трапляється кожен вид о цій порі");
        this.notes(root, 490, ["Пунктир — звичайна частка виду за рік (×1). Масштаб у всіх спільний."
            + (rare.length ? ` Замало даних: ${rare.map(g => `${name(g)[0] === "G" ? name(g) : name(g).toLowerCase()} (${show(g.total)})`).join(", ")}.` : "")]);
    }

    // ---------- Консоль запитів ----------
    /** Рядок запиту SQL із підсвіткою. */
    private code(parent: Element, x: number, y: number, line: string) {
        const row = svg(parent, "text", { x: x.toFixed(1), y: y.toFixed(1), class: "mono code", "xml:space": "preserve" });
        (line.match(SQL_PARTS) || []).forEach(part => svg(row, "tspan", { class: part.startsWith("--") ? "remark" : /^N?'/.test(part) ? "string"
            : SQL_WORDS.has(part) ? "keyword" : SQL_CALLS.has(part) ? "call" : /^\d+$/.test(part) ? "digits" : /^[\p{L}[]/u.test(part) ? "plain" : "sign" }, part));
    }

    /** Кнопка всередині малюнка: миша, Enter і пробіл. */
    private press(node: SVGElement, name: string, action: () => void) {
        const attrs: Record<string, string> = { role: "button", tabindex: "0", "aria-label": name };
        for (const key in attrs) node.setAttribute(key, attrs[key]);
        node.onclick = action;
        node.onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); action(); } };
    }

    /** Відповідь на вибраний запит: заголовок, пояснення, текст запиту й рядки таблиці. */
    private ask(messages: Message[], authors: string[]): { title: string; about: string; note: string; sql: string[]; first: string; value: string;
        rows: { name: string; value: string; parts: number[]; own: string[]; chance?: number; tip: string[] }[]; rest: number } {
        const show = (n: number) => n.toLocaleString("uk-UA"), times = (n: number) => `${show(n)} ${plural(n, "раз", "рази", "разів")}`, year = this.year;
        const each = (counts: number[]) => authors.map((name, i) => `${name}: ${show(counts[i])}`), hour = (h: number) => `${String(h).padStart(2, "0")}:00`;
        const found = (list: Found[], label: (f: Found) => string) => ({ rows: list.slice(0, 8).map(f => ({ name: label(f), value: show(f.total), parts: f.counts, own: f.counts.map(show),
            tip: [label(f), `Усього: ${times(f.total)}`, ...each(f.counts), ...(f.forms.length > 2 ? ["Написання: " + brief(f.forms.join(", "), 90)] : [])] })), rest: Math.max(0, list.length - 8) });
        if (this.query === 0) {
            const list = shouts(messages, authors), sums = authors.map((_, i) => list.reduce((sum, f) => sum + f.counts[i], 0));
            return { ...found(list, f => f.name), first: "text", value: "разів",
                title: list.length ? `Великими літерами: ${authors.map((name, i) => `${brief(name, 12)} ${show(sums[i])}`).join(", ")}` : "Великими літерами ніхто не писав",
                about: list.length ? `Найчастіше «${brief(list[0].name, 24)}», ${times(list[0].total)}` : "За цей рік таких повідомлень немає",
                note: "Уся фраза великими, від трьох літер. Українські й російські відповідники складено разом.",
                sql: ["SELECT   text, COUNT(*) AS разів", "FROM     messages", `WHERE    YEAR(date) = ${year} AND is_forwarded = 0`, "  AND    LEN(text) >= 3", "  AND    text = UPPER(text) COLLATE Ukrainian_100_BIN2", "  AND    text <> LOWER(text) COLLATE Ukrainian_100_BIN2", "GROUP BY text", "ORDER BY разів DESC;"] };
        }
        if (this.query === 1) {
            const list = mirrors(messages, authors), total = list.reduce((sum, m) => sum + m.total, 0), name = (m: Mirror) => clock(m.hour * 3660);
            const chance = Math.round(messages.filter(m => authors.includes(m.author)).length / 60);
            return { rows: list.slice(0, 8).map(m => ({ name: name(m), value: show(m.total), parts: m.counts, own: m.counts.map(show), chance: m.chance,
                tip: [`Рівно о ${name(m)}`, `Усього: ${times(m.total)}`, ...each(m.counts), `Випадково було б: ${m.chance.toFixed(1).replace(".", ",")}`] })), rest: Math.max(0, list.length - 8),
                first: "час", value: "разів", title: list.length ? `Найчастіше дзеркальний час — ${name(list[0])}, ${times(list[0].total)}` : "У дзеркальний час ніхто не писав",
                about: `Коли години дорівнюють хвилинам. За рік таких повідомлень ${show(total)}, випадково було б ${show(chance)}`,
                note: "Біла риска — скільки було б випадково, якби в кожну хвилину цієї години писали однаково.",
                sql: ["SELECT   DATEPART(hour, time) AS година,", "         COUNT(*) AS разів", "FROM     messages", `WHERE    YEAR(date) = ${year}`, "  AND    DATEPART(hour, time) = DATEPART(minute, time)", "GROUP BY DATEPART(hour, time)", "ORDER BY разів DESC;"] };
        }
        if (this.query === 2) {
            const list = lastWords(this.messages, authors, year), label = (f: Found) => f.type ? `[${f.type === "link" ? "посилання" : (TYPES[f.type] || TYPES.unknown)[1].toLowerCase()}]` : f.name;
            const best = list.find(f => !f.type);
            return { ...found(list, label), first: "text", value: "разів",
                title: best ? `Розмови найчастіше закінчує «${brief(best.name, 20)}»: ${times(best.total)}` : "Розмови закінчуються без слів",
                about: `Останнє повідомлення перед тишею, довшою за ${TALK_GAP / 60} хвилин`,
                note: "У [ ] — повідомлення без тексту. Українські й російські відповідники складено разом.",
                sql: ["WITH m AS (SELECT IIF(text = '', type, text) AS text,", "       date, CAST(date AS datetime)", "       + CAST(time AS datetime) AS ts FROM messages),", "n AS (SELECT text, date, ts, LEAD(ts) OVER", "       (ORDER BY ts) AS далі FROM m)", "SELECT   text, COUNT(*) AS разів FROM n", `WHERE    DATEDIFF(second, ts, далі) > ${TALK_GAP}`, `  AND    YEAR(date) = ${year}`, "GROUP BY text ORDER BY разів DESC;"] };
        }
        const list = textLengths(messages, authors), chars = (n: number) => isNaN(n) ? "–" : show(Math.round(n));
        const signs = (n: number) => `${chars(n)} ${plural(Math.round(n), "символ", "символи", "символів")}`;
        return { rows: list.slice(0, 8).map(l => ({ name: hour(l.hour), value: chars(l.mean), parts: [l.mean], own: l.means.map(chars),
            tip: [`${hour(l.hour)}–${hour((l.hour + 1) % 24)}`, `У середньому: ${signs(l.mean)}`, ...authors.map((name, i) => `${name}: ${isNaN(l.means[i]) ? "замало текстів" : signs(l.means[i])}`), `Текстів: ${show(l.total)}`] })), rest: Math.max(0, list.length - 8),
            first: "година", value: "знаків", title: list.length ? `Найдовші тексти о ${hour(list[0].hour)}, у середньому ${signs(list[0].mean)}` : "Замало текстів, щоб порівняти години",
            about: "Середня довжина текстового повідомлення за годиною доби", note: `Рахуються тексти без посилань і пересланого. Година, за яку їх менше ніж ${FEW_TEXTS}, не показана.`,
            sql: ["SELECT   DATEPART(hour, time) AS година,", "         AVG(1.0 * LEN(text)) AS знаків", "FROM     messages", `WHERE    YEAR(date) = ${year} AND type = 'text'`, "  AND    is_forwarded = 0", "GROUP BY DATEPART(hour, time)", `HAVING   COUNT(*) >= ${FEW_TEXTS}`, "ORDER BY знаків DESC;"] };
    }

    private console(parent: Element, messages: Message[], authors: string[]) {
        const [root, wide] = this.broad(parent, 500), answer = this.ask(messages, authors), side = 244, left = side + 24, right = wide - 12;
        this.head(root, 26, answer.title);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, answer.about);

        // зліва файли із запитами
        svg(root, "rect", { x: 12, y: 64, width: side, height: 424, rx: 10, class: "sql-panel" });
        svg(root, "text", { x: 26, y: 89, class: "note" }, "Запити");
        FILES.forEach(([name, about], i) => {
            const y = 100 + i * 60, file = svg(root, "g", { class: i === this.query ? "sql-file on" : "sql-file" });
            svg(file, "rect", { x: 20, y, width: side - 16, height: 52, rx: 7, class: "sql-box" });
            svg(file, "path", { d: `M30 ${y + 11}h10l5 5v13h-15z`, class: "sql-leaf" });
            svg(file, "text", { x: 52, y: y + 23, class: "mono sql-name" }, name + ".sql");
            svg(file, "text", { x: 52, y: y + 43, class: "note small" }, about);
            this.press(file, name + ".sql", () => { this.query = i; this.render(); });
            this.hover(file, [name + ".sql", about[0].toUpperCase() + about.slice(1)]);
        });
        this.wrap(answer.note, 28).forEach((line, i) => svg(root, "text", { x: 26, y: 366 + i * 19, class: "note small" }, line));
        svg(root, "text", { x: 26, y: 476, class: "note small" }, "Мова запитів: SQL Server");

        // редактор
        const top0 = 96, bottom = top0 + 192;
        svg(root, "path", { d: `M${left} ${top0}V72q0 -8 8 -8H${left + 200}q8 0 8 8V${top0}Z`, class: "sql-editor" });
        svg(root, "text", { x: left + 14, y: 85, class: "mono sql-name" }, FILES[this.query][0] + ".sql");
        const run = svg(root, "g", { class: "sql-run" });
        svg(run, "rect", { x: right - 118, y: 62, width: 118, height: 29, rx: 7 });
        svg(run, "path", { d: `M${right - 104} 69l12 7.5l-12 7.5z` });
        svg(run, "text", { x: right - 84, y: 82 }, "Виконати");
        this.press(run, "Виконати", () => this.render());
        svg(root, "rect", { x: left, y: top0, width: right - left, height: bottom - top0, rx: 8, class: "sql-editor" });
        answer.sql.forEach((line, i) => {
            svg(root, "text", { x: left + 28, y: top0 + 23 + i * 20, "text-anchor": "end", class: "mono sql-line" }, String(i + 1));
            this.code(root, left + 42, top0 + 23 + i * 20, line);
        });

        // результат: рядки з'являються по одному, наче їх щойно прочитано
        const grid = bottom + 10, y0 = grid + 43, barFrom = left + Math.max(236, Math.min(330, (right - left) * 0.3)), duo = authors.length > 1, barTo = right - (duo ? 176 : 90);
        svg(root, "rect", { x: left, y: grid, width: right - left, height: 488 - grid, rx: 8, class: "sql-panel" });
        svg(root, "rect", { x: left, y: grid, width: right - left, height: 26, rx: 8, class: "sql-head" });
        const cap = (x: number, text: string, anchor: string, who = -1) => svg(root, "text", { x: x.toFixed(1), y: grid + 18, "text-anchor": anchor, class: "mono sql-cap", ...(who < 0 ? {} : { style: `fill:${SHORES[who][1]}` }) }, text);
        cap(left + 42, answer.first, "start");
        cap(barFrom - 12, answer.value, "end");
        authors.forEach((name, i) => cap(duo ? right - 98 + i * 86 : right - 12, brief(name, 9), "end", i));
        const most = Math.max(1, ...answer.rows.map(row => Math.max(row.chance || 0, row.parts.reduce((a, b) => a + b, 0)))), unit = (barTo - barFrom) / most;
        answer.rows.forEach((row, i) => {
            const y = y0 + i * 18.4, line = svg(root, "g", { class: "sql-row", style: `animation-delay:${i * 70}ms` });
            svg(line, "text", { x: left + 28, y: y.toFixed(1), "text-anchor": "end", class: "mono sql-line" }, String(i + 1));
            svg(line, "text", { x: left + 42, y: y.toFixed(1), class: "mono sql-cell" }, brief(row.name, Math.floor((barFrom - left - 100) / 9)));
            svg(line, "text", { x: (barFrom - 12).toFixed(1), y: y.toFixed(1), "text-anchor": "end", class: "mono sql-cell strong" }, row.value);
            let x = barFrom;
            row.parts.forEach((part, who) => {
                if (part) svg(line, "rect", { x: x.toFixed(1), y: (y - 12).toFixed(1), width: Math.max(1, part * unit - 1).toFixed(1), height: 13, rx: 2, fill: row.parts.length > 1 || !duo && this.query < 3 ? COLORS[who] : EVEN });
                x += part * unit;
            });
            if (row.chance) svg(line, "rect", { x: (barFrom + row.chance * unit - 1).toFixed(1), y: (y - 14).toFixed(1), width: 2, height: 17, class: "sql-chance" });
            row.own.forEach((text, who) => svg(line, "text", { x: (duo ? right - 98 + who * 86 : right - 12).toFixed(1), y: y.toFixed(1), "text-anchor": "end", class: "mono sql-cell" }, text));
            this.hover(svg(root, "rect", { x: left, y: (y - 14).toFixed(1), width: right - left, height: 18.4, fill: "transparent", class: "column" }), row.tip);
        });
        if (!answer.rows.length) svg(root, "text", { x: (left + right) / 2, y: 400, "text-anchor": "middle", class: "mono sql-cell" }, "0 рядків");
        svg(root, "text", { x: right - 130, y: 82, "text-anchor": "end", class: "note small" },
            answer.rest ? `Показано ${answer.rows.length} з ${(answer.rest + answer.rows.length).toLocaleString("uk-UA")}` : "");
    }

    // ---------- JOIN емодзі ----------
    private venn(parent: Element, messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const list = joined(messages, authors), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.length) { html(parent, "div", "empty", `За цей рік немає емодзі, що трапилися щонайменше ${FEW_EMOJI} разів.`); return; }
        const controls = html(parent, "div", "controls"), wrap = html(parent, "div", "snowwrap"), kind = this.join;
        JOINS.forEach((name, i) => { html(controls, "button", i === kind ? "on" : "", name).onclick = () => { this.join = i; this.render(); }; });
        const [root, wide] = this.broad(wrap, 500), side = 316, area = wide - side - 24, r = Math.min(198, area / 3.16), step = r * 1.14, cy = 266;
        const cx = [12 + area / 2 - step / 2, 12 + area / 2 + step / 2], middle = 12 + area / 2;
        const part = (use: Shared) => !use.counts[1] ? 0 : !use.counts[0] ? 1 : 2;          // 0 і 1 — лише в одного з авторів, 2 — в обох
        const parts = [0, 1, 2].map(p => list.filter(use => part(use) === p)), names = authors.map(name => brief(name, 12));
        const taken = [[0, 1, 2], [2], [0, 2], [1, 2]][kind];          // що входить у вибране з'єднання

        this.head(root, 26, `Спільних емодзі ${show(parts[2].length)}, а ${show(parts[0].length + parts[1].length)} вживає лише хтось один`);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, "Два набори емодзі, з'єднані як таблиці. Що частіше емодзі, то воно більше");

        // кола й середина: вибране світиться, решта тьмяна
        const z = r / 198, cross = Math.sqrt(r * r - step * step / 4), lens = `M${middle.toFixed(1)} ${(cy - cross).toFixed(1)}A${r} ${r} 0 0 1 ${middle.toFixed(1)} ${(cy + cross).toFixed(1)}A${r} ${r} 0 0 1 ${middle.toFixed(1)} ${(cy - cross).toFixed(1)}Z`;
        const moon = (who: number) => `M${middle.toFixed(1)} ${(cy - cross).toFixed(1)}A${r} ${r} 0 1 ${who} ${middle.toFixed(1)} ${(cy + cross).toFixed(1)}A${r} ${r} 0 0 ${1 - who} ${middle.toFixed(1)} ${(cy - cross).toFixed(1)}Z`;
        [moon(0), moon(1), lens].forEach((d, p) => svg(root, "path", { d, fill: ["#d9605a", "#3f8fe0", "#a98bd6"][p], opacity: taken.includes(p) ? 0.36 : 0.07, class: "venn-part" }));
        [0, 1].forEach(who => svg(root, "circle", { cx: cx[who].toFixed(1), cy, r: r.toFixed(1), stroke: SHORES[who][1], class: "venn-ring" }));

        // емодзі: найчастіші стають ближче до середини своєї частини, кожне на вільне місце. Розмір беремо найбільший, за якого вміщаються всі
        const within = (who: number, x: number, y: number) => r - Math.hypot(x - cx[who], y - cy), grain = r / 28;          // відстань до кола зсередини, зовні від'ємна
        const room = [0, 1, 2].map(p => {
            const spots: [number, number, number, number][] = [];          // місце й відстані до обох меж своєї частини
            for (let x = cx[0] - r; x < cx[1] + r; x += grain) for (let y = cy - r * (p === 2 ? 1 : 0.62); y < cy + r; y += grain) {
                const own = within(p === 1 ? 1 : 0, x, y), other = p === 2 ? within(1, x, y) : -within(p ? 0 : 1, x, y);
                if (own > 6 && other > 6) spots.push([x, y, own, other]);
            }
            return spots;
        });
        const arrange = (p: number, scale: number, spread: number, partly: boolean) => {
            const own = parts[p];
            const put: { use: Shared; x: number; y: number; d: number }[] = [];
            for (const use of own) {
                const d = (15 + 27 * Math.sqrt(use.total / list[0].total)) * scale * r / 198, half = d * 0.64;
                const lean = p === 2 ? middle + 0.4 * r * (use.counts[1] - use.counts[0]) / use.total : cx[p] + (p ? 0.42 : -0.42) * r;
                let best: [number, number] | null = null, least = Infinity;
                for (const [x, y, a, b] of room[p]) {
                    const far = (x - lean) ** 2 * 1.6 + (y - cy) ** 2;
                    if (far >= least || a < half || b < half || put.some(o => (o.x - x) ** 2 + (o.y - y) ** 2 < ((o.d + d) * 0.6 * spread) ** 2)) continue;
                    best = [x, y];
                    least = far;
                }
                if (best) put.push({ use, x: best[0], y: best[1], d });
                else if (!partly) return null;
            }
            return put;
        };
        // якщо місця вдосталь, емодзі ще й розсуваються
        const fill = (scale: number, partly: boolean) => parts.map((_, p) => {
            for (const spread of p === 2 ? [1.2, 1.1] : [2, 1.7, 1.4, 1.2]) {
                const put = arrange(p, scale, spread, false);
                if (put) return put;
            }
            return arrange(p, scale, 1, partly);
        });
        const scales = [1.8, 1.5, 1.25, 1.05, 0.9, 0.75];
        let placed = fill(scales[0], false);
        for (let i = 1; i < scales.length && placed.includes(null); i++) placed = fill(scales[i], i === scales.length - 1);
        const hidden = placed.map((own, p) => parts[p].length - (own || []).length);
        placed.forEach((own, p) => (own || []).forEach(({ use, x, y, d }) => {
            svg(root, "text", { x: x.toFixed(1), y: (y + d * 0.35).toFixed(1), "text-anchor": "middle", class: "emoji", opacity: taken.includes(p) ? 1 : 0.22, style: `font-size: ${d.toFixed(1)}px` }, use.emoji);
            this.hover(svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (d * 0.62).toFixed(1), fill: "transparent", class: "column" }),
                [`${use.emoji} разів за рік: ${show(use.total)}`, ...authors.map((name, i) => `${name}: ${show(use.counts[i])}`), ["Лише " + names[0], "Лише " + names[1], "Уживають обоє"][p]]);
        }));
        [0, 1].forEach(who => svg(root, "text", { x: (cx[who] + (who ? 0.24 : -0.24) * r).toFixed(1), y: (cy - r * 0.74).toFixed(1), "text-anchor": "middle", style: `fill:${SHORES[who][1]}`, class: "venn-name" }, `лише ${names[who]}: ${show(parts[who].length)}`));
        svg(root, "text", { x: middle.toFixed(1), y: Math.min(486, cy + cross + 30 * z + 22).toFixed(1), "text-anchor": "middle", class: "venn-name both" }, `обоє: ${show(parts[2].length)}`);
        svg(root, "path", { d: `M${middle.toFixed(1)} ${(cy + cross - 12).toFixed(1)}V${(Math.min(486, cy + cross + 30 * z + 22) - 18).toFixed(1)}`, class: "venn-lead" });

        // праворуч запит і перші рядки відповіді
        const left = wide - side - 12, right = wide - 12, names2 = authors.map(name => `[${brief(name.replace(/[[\]]/g, ""), 14)}]`);
        const sql = [...(kind ? [`SELECT ${kind === 3 ? "b" : "a"}.emoji,`] : ["SELECT COALESCE(a.emoji,", "                b.emoji),"]), "       a.разів, b.разів", `FROM   ${names2[0]} AS a`, `${JOINS[kind]} ${names2[1]} AS b`, "  ON   b.emoji = a.emoji;"];
        svg(root, "rect", { x: left, y: 66, width: side, height: 142, rx: 8, class: "sql-editor" });
        sql.forEach((line, i) => this.code(root, left + 14, 90 + i * 21, line));
        const rows = list.filter(use => taken.includes(part(use))), first = 10;
        svg(root, "rect", { x: left, y: 218, width: side, height: 270, rx: 8, class: "sql-panel" });
        svg(root, "rect", { x: left, y: 218, width: side, height: 26, rx: 8, class: "sql-head" });
        const columns = [right - 122, right - 22];
        svg(root, "text", { x: left + 50, y: 236, "text-anchor": "middle", class: "mono sql-cap" }, "emoji");
        authors.forEach((name, i) => svg(root, "text", { x: columns[i], y: 236, "text-anchor": "end", class: "mono sql-cap", style: `fill:${SHORES[i][1]}` }, brief(name, 10)));
        // порівну спільних і своїх, щоб у таблиці було видно й NULL
        const mixed = kind ? rows.slice(0, first) : [...parts[2].slice(0, first - Math.min(3, parts[0].length) - Math.min(3, parts[1].length)), ...parts[0].slice(0, 3), ...parts[1].slice(0, 3)].slice(0, first);
        mixed.forEach((use, i) => {
            const y = 264 + i * 22, line = svg(root, "g", { class: "sql-row", style: `animation-delay:${i * 60}ms` });
            svg(line, "text", { x: left + 50, y, "text-anchor": "middle", class: "emoji", style: "font-size: 17px" }, use.emoji);
            use.counts.forEach((n, who) => svg(line, "text", { x: columns[who], y, "text-anchor": "end", class: n ? "mono sql-cell" : "mono sql-cell null" }, n ? show(n) : "NULL"));
        });
        if (!mixed.length) svg(root, "text", { x: left + side / 2, y: 340, "text-anchor": "middle", class: "mono sql-cell" }, "0 рядків");
        const spare = hidden.reduce((a, b) => a + b, 0);
        if (spare) svg(root, "text", { x: 12, y: 488, class: "note small" }, `Не вмістилося найрідших: ${show(spare)}`);
    }

    // ---------- Одночасний запис ----------
    private race(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const { chains, counts, total, turns, hours: byHour } = races(this.messages, authors, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (!total) { html(parent, "div", "empty", "За цей рік ви жодного разу не друкували одночасно."); return; }
        const [root, wide] = this.broad(parent, 500), side = 312, right = wide - side - 24, axis = 12 + (right - 12) / 2, percent = (a: number, b: number) => a / b < 0.01 ? (100 * a / b).toFixed(1).replace(".", ",") + "%" : `${Math.round(100 * a / b)}%`;
        this.head(root, 26, `Друкували одночасно: ${show(total)} ${plural(total, "раз", "рази", "разів")}`);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, "Друге повідомлення прийшло швидше, ніж його встигли б набрати після чужого");

        // найдовший ланцюжок: час згори вниз, повідомлення авторів по різні боки
        const chain = chains[0].slice(0, 12), at = (m: Message) => m.day * 86400 + m.seconds, zero = at(chain[0]);
        svg(root, "rect", { x: 12, y: 64, width: right - 12, height: 424, rx: 10, class: "sql-panel" });
        svg(root, "text", { x: 28, y: 90 }, `Найдовше навперехрест: ${chains[0].length} ${plural(chains[0].length, "повідомлення", "повідомлення", "повідомлень")}, ${dayOf(chain[0].day)}, ${clock(chain[0].seconds)}`);
        const spid = (who: number) => 51 + who;
        authors.forEach((name, who) => svg(root, "text", { x: axis + (who ? 48 : -48), y: 118, "text-anchor": who ? "start" : "end", class: "mono sql-cap", style: `fill:${SHORES[who][1]}` }, `Сеанс ${spid(who)} · ${brief(name, 12)}`));
        // висота: щонайменше 19 на повідомлення, решта місця — пропорційно до пауз
        const top0 = 196, bottom = 446, least = 19, gaps = chain.slice(1).map((m, i) => at(m) - at(chain[i])), long = gaps.reduce((a, b) => a + b, 0);
        const spare = Math.max(0, bottom - top0 - least * gaps.length), unit = Math.min(26, spare / Math.max(1, long)), ys = [top0];
        gaps.forEach((gap, i) => ys.push(ys[i] + least + gap * unit));
        const yOf = (time: number) => {          // час між повідомленнями — посередині між їхніми рядками
            if (time <= zero) return Math.max(128, top0 - (zero - time) * Math.max(8, unit + least / 2));
            for (let i = 1; i < chain.length; i++) if (time <= at(chain[i])) return ys[i - 1] + (ys[i] - ys[i - 1]) * (time - at(chain[i - 1])) / Math.max(1, gaps[i - 1]);
            return ys[ys.length - 1];
        };
        svg(root, "path", { d: `M${axis} 128V${ys[ys.length - 1] + 14}`, class: "race-axis" });
        const room = Math.floor((axis - 12 - 62) / 9.2);
        let shown = "";
        chain.forEach((m, i) => {
            const who = authors.indexOf(m.author), sign = who ? 1 : -1, y = ys[i], own = chain.slice(0, i).filter(o => o.author === m.author).pop();
            const start = Math.max(yOf(at(m) - [...m.text].length / TYPING), own ? ys[chain.indexOf(own)] + 4 : 0), text = brief(m.text, room), long = Math.min(axis - 70, text.length * 8.6 + 24), x = axis + sign * 27;
            if (y - start > 1) svg(root, "rect", { x: x - 5, y: start.toFixed(1), width: 10, height: (y - start).toFixed(1), rx: 4, fill: COLORS[who], opacity: 0.5 });
            svg(root, "rect", { x: x - 9, y: (y - 2.5).toFixed(1), width: 18, height: 5, rx: 2, fill: SHORES[who][1] });
            svg(root, "path", { d: `M${x + sign * 9} ${y.toFixed(1)}h${sign * 12}`, stroke: SHORES[who][1], class: "race-lead" });
            const from = x + sign * 21, box = svg(root, "g");
            svg(box, "rect", { x: (who ? from : from - long).toFixed(1), y: (y - 14).toFixed(1), width: long.toFixed(1), height: 28, rx: 8, fill: ["#4a2f3c", "#1c3c5c"][who], stroke: SHORES[who][1] });
            svg(box, "text", { x: (who ? from + 12 : from - long + 12).toFixed(1), y: (y + 5).toFixed(1), class: "race-text" }, text);
            this.hover(box, [`${m.author}, ${clock(m.seconds)}:${String(m.seconds % 60).padStart(2, "0")}`, m.text.length > 180 ? m.text.slice(0, 179) + "…" : m.text]);
            const second = ":" + String(m.seconds % 60).padStart(2, "0");
            if (second !== shown) svg(root, "text", { x: axis, y: (y + 5).toFixed(1), "text-anchor": "middle", class: "mono race-time" }, second);
            shown = second;
        });
        svg(root, "rect", { x: 28, y: 465, width: 9, height: 14, rx: 3, fill: COLORS[0], opacity: 0.5 });
        svg(root, "rect", { x: 40, y: 465, width: 9, height: 14, rx: 3, fill: COLORS[1], opacity: 0.5 });
        svg(root, "text", { x: 58, y: 477, class: "note small" }, `друкує, за оцінкою ${TYPING} символів за секунду` + (chains[0].length > chain.length ? `. Показано перші ${chain.length}` : ""));

        // праворуч: повідомлення сервера, хто й о котрій
        const x = right + 12, edge = wide - 12;
        svg(root, "rect", { x, y: 64, width: side, height: 84, rx: 10, class: "race-alarm" });
        svg(root, "text", { x: x + 14, y: 87, class: "mono race-error" }, "Конфлікт запису");
        [`Сеанси ${spid(0)} і ${spid(1)} пишуть водночас.`, "Відкочувати нікого не стали."].forEach((line, i) => svg(root, "text", { x: x + 14, y: 110 + i * 21, class: "race-text" }, line));
        svg(root, "rect", { x, y: 158, width: side, height: 122, rx: 10, class: "sql-panel" });
        svg(root, "text", { x: x + 14, y: 182 }, "Надіслано, не побачивши чужого");
        const most = Math.max(...counts), first = x + 104, span0 = edge - 62 - first;
        authors.forEach((name, who) => {
            const y = 210 + who * 27;
            svg(root, "text", { x: x + 14, y, class: "note" }, brief(name, 10));
            svg(root, "rect", { x: first, y: y - 13, width: Math.max(2, span0 * counts[who] / most).toFixed(1), height: 16, rx: 3, fill: COLORS[who] });
            svg(root, "text", { x: edge - 14, y, "text-anchor": "end" }, show(counts[who]));
        });
        svg(root, "text", { x: x + 14, y: 267, class: "note small" }, `Це ${percent(total, turns)} відповідей текстом на текст`);

        svg(root, "rect", { x, y: 290, width: side, height: 198, rx: 10, class: "sql-panel" });
        svg(root, "text", { x: x + 14, y: 314 }, "О котрій друкують одночасно");
        svg(root, "text", { x: x + 14, y: 334, class: "note small" }, "частка відповідей за годину доби");
        const share = byHour.map(([blind, all]) => all >= FEW_TURNS ? blind / all : NaN), known = share.filter(v => !isNaN(v)), high = Math.max(0, ...known), peak = high ? share.indexOf(high) : -1;
        const step = (side - 28) / 24, floor = 462, tall = 88, turn = (hour: number) => (hour + 18) % 24;          // день починається о 06:00
        if (!known.length) svg(root, "text", { x: x + side / 2, y: 410, "text-anchor": "middle", class: "note" }, "замало даних");
        svg(root, "line", { x1: x + 14, x2: edge - 14, y1: floor, y2: floor, class: "gridline" });
        share.forEach((value, hour) => {
            const px = x + 14 + turn(hour) * step, h = isNaN(value) || !high ? 0 : tall * value / high;
            if (h) svg(root, "rect", { x: (px + 1).toFixed(1), y: (floor - h).toFixed(1), width: (step - 2).toFixed(1), height: h.toFixed(1), rx: 2, fill: hour === peak ? NOW : "#5b84bb" });
            if (hour === peak) svg(root, "text", { x: Math.min(edge - 32, Math.max(x + 32, px + step / 2)).toFixed(1), y: (floor - h - 7).toFixed(1), "text-anchor": "middle", class: "race-peak" }, percent(value, 1));
            if (turn(hour) % 6 === 0) svg(root, "text", { x: Math.max(x + 30, px + step / 2).toFixed(1), y: floor + 18, "text-anchor": "middle", class: "note small" }, `${String(hour).padStart(2, "0")}:00`);
            this.hover(svg(root, "rect", { x: px.toFixed(1), y: 344, width: step.toFixed(2), height: floor - 344, fill: "transparent", class: "column" }),
                [`${String(hour).padStart(2, "0")}:00–${String((hour + 1) % 24).padStart(2, "0")}:00`, isNaN(value) ? `Відповідей замало: ${show(byHour[hour][1])}` : `Одночасно: ${show(byHour[hour][0])} з ${show(byHour[hour][1])} відповідей (${percent(byHour[hour][0], byHour[hour][1])})`]);
        });
    }

    // ---------- Тригери ----------
    private triggers(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const { list, usual } = reactions(this.messages, authors, this.settings.pauseHours, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.length) { html(parent, "div", "empty", "За цей рік замало відповідей, щоб порівнювати."); return; }
        const [root, wide] = this.broad(parent, 500), code = Math.max(292, Math.min(400, wide * 0.3)), left = code + 24, right = wide - 12, names = authors.map(name => brief(name, 12));
        const wait = (seconds: number) => isNaN(seconds) ? "–" : length(Math.round(seconds));
        const best = authors.map((_, who) => list.filter(r => r.faster[who] >= EVIDENT).sort((a, b) => b.faster[who] - a.faster[who])[0]);
        const claims = best.map((r, who) => r ? `${names[who]} на ${TRIGGER_NAMES[r.kind][2]}` : "").filter(text => text);
        this.head(root, 26, claims.length ? `Найшвидше відповідають: ${claims.join(", ")}` : "Відповідають однаково швидко, хоч би що прийшло");
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, `Зазвичай відповідь приходить через: ${names.map((name, who) => `${name} ${wait(usual[who])}`).join(", ")}`);

        svg(root, "rect", { x: 12, y: 64, width: code, height: 424, rx: 10, class: "sql-editor" });
        svg(root, "rect", { x: left, y: 64, width: right - left, height: 424, rx: 10, class: "sql-panel" });
        this.code(root, 26, 88, "CREATE TRIGGER відповідь");
        this.code(root, 26, 108, "ON messages AFTER INSERT AS");

        // шкала логарифмічна: удвічі швидше й удвічі повільніше — однаково далеко від середини
        const spread = Math.max(2, ...list.flatMap(r => r.faster).filter(v => !isNaN(v)).map(v => Math.max(v, 1 / v))), axis = (left + right) / 2, unit = ((right - left) / 2 - 92) / Math.log(spread);
        const top0 = 122, step = Math.min(40, 362 / list.length), xOf = (faster: number) => axis + unit * Math.log(faster), words: [number, string][] = [[2, "удвічі"], [3, "утричі"], [5, "уп'ятеро"], [10, "удесятеро"]];
        const marks = words.filter(([k]) => k <= spread * 1.02).filter(([k], i, l) => !i || unit * Math.log(k / l[i - 1][0]) > 66);
        marks.forEach(([k, text]) => [k, 1 / k].forEach(v => {
            svg(root, "line", { x1: xOf(v).toFixed(1), x2: xOf(v).toFixed(1), y1: 116, y2: top0 + step * list.length, class: "gridline faint" });
            svg(root, "text", { x: xOf(v).toFixed(1), y: 110, "text-anchor": "middle", class: "note small" }, text);
        }));
        svg(root, "text", { x: axis - 14, y: 88, "text-anchor": "end", class: "note" }, "← довше, ніж зазвичай");
        svg(root, "text", { x: axis + 14, y: 88, class: "note faster" }, "швидше, ніж зазвичай →");

        list.forEach((r, i) => {
            const y = top0 + i * step, [condition, label] = TRIGGER_NAMES[r.kind], bar = Math.min(13, step * 0.36), tight = step < 30;
            if (i % 2 === 0) {
                svg(root, "rect", { x: 18, y: y.toFixed(1), width: code - 12, height: step.toFixed(1), rx: 5, class: "trigger-row" });
                svg(root, "rect", { x: left + 6, y: y.toFixed(1), width: right - left - 12, height: step.toFixed(1), rx: 5, class: "trigger-row" });
            }
            this.code(root, 26, y + step / 2 + (tight ? 5 : -1), (i ? "OR " : "IF ") + condition);
            if (!tight) svg(root, "text", { x: 26, y: (y + step / 2 + 13.5).toFixed(1), class: "note small" }, label);
            authors.forEach((_, who) => {
                const v = r.faster[who], middle = y + step / 2 + (who ? 1 : -1) * (bar / 2 + 1);
                if (isNaN(v)) return;
                const x = xOf(v), from = Math.min(x, axis), ahead = v >= 1;
                svg(root, "rect", { x: from.toFixed(1), y: (middle - bar / 2).toFixed(1), width: Math.max(1.5, Math.abs(x - axis)).toFixed(1), height: bar.toFixed(1), rx: 3, fill: COLORS[who] });
                svg(root, "text", { x: (ahead ? Math.max(x, axis + 2) + 7 : x - 7).toFixed(1), y: (middle + 5).toFixed(1), "text-anchor": ahead ? "start" : "end", class: "trigger-time" }, wait(r.medians[who]));
            });
            this.hover(svg(root, "rect", { x: 12, y: y.toFixed(1), width: right - 12, height: step.toFixed(1), fill: "transparent", class: "column" }), [label[0].toUpperCase() + label.slice(1), ...authors.map((name, who) => `${name}: ` + (isNaN(r.faster[who]) ? `замало відповідей (${show(r.counts[who])})`
                : `${wait(r.medians[who])}, зазвичай ${wait(usual[who])}`)), `Відповідей: ${r.counts.map(show).join(" і ")}`]);
        });
        svg(root, "line", { x1: axis, x2: axis, y1: 96, y2: (top0 + step * list.length).toFixed(1), class: "trigger-axis" });
    }

    // ---------- Без голосових ----------
    private quiet(parent: Element, _messages: Message[], authors: string[]) {
        const lanes = silences(this.messages, authors), show = (n: number) => n.toLocaleString("uk-UA");
        if (!lanes[0].active) { html(parent, "div", "empty", "Немає повідомлень, щоб шукати періоди без голосових."); return; }
        if (!lanes.some(l => l.voiced)) { html(parent, "div", "empty", "У чаті немає жодного голосового, тож усе листування — один період без них."); return; }
        const [root, wide] = this.broad(parent, 500), code = Math.max(300, Math.min(420, wide * 0.3)), left = code + 24, right = wide - 12;
        const names = lanes.map(l => l.who < 0 ? "Разом" : brief(authors[l.who], 12)), inks = lanes.map(l => l.who < 0 ? QUIET_BOTH : COLORS[l.who]);
        const days = (n: number) => `${show(n)} ${plural(n, "день", "дні", "днів")}`;
        const short = (day: number) => { const d = new Date(day * 864e5); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
        const when = (r: Hush) => r.open ? `з ${short(r.from)} ${yearOf(r.from)}, досі` : r.from === r.to ? `${short(r.from)} ${yearOf(r.from)}`
            : yearOf(r.from) === yearOf(r.to) ? `${short(r.from)} – ${short(r.to)} ${yearOf(r.to)}` : `${short(r.from)} ${yearOf(r.from)} – ${short(r.to)} ${yearOf(r.to)}`;
        const digits = (day: number, year: boolean) => { const d = new Date(day * 864e5); return `${d.getUTCDate()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}` + (year ? `.${String(d.getUTCFullYear()).slice(2)}` : ""); };
        const numeric = (r: Hush) => r.open ? `з ${digits(r.from, true)}, досі` : r.from === r.to ? digits(r.from, true) : `${digits(r.from, yearOf(r.from) !== yearOf(r.to))}–${digits(r.to, true)}`;          // коли повна дата не влазить
        const tip = (lane: HushLane, r: Hush, i: number) => [`${names[i]}: ${days(r.days)} листування без голосових`, `${when(r)}, календарних днів: ${show(r.span)}`,
            lane.who < 0 ? `Повідомлень: ${show(r.messages)} (${authors.map((a, j) => `${a} ${show(r.counts[j])}`).join(", ")})` : `Повідомлень: ${show(r.messages)}`,
            r.open ? "Триває досі" : r.ended ? `Перервало голосове: ${r.ended.author}, ${dayOf(r.ended.day)} ${yearOf(r.ended.day)} о ${clock(r.ended.seconds)}` : "",
            r.first ? "Це ще до першого голосового" : ""].filter(line => line);
        const record = (l: HushLane) => !l.voiced ? "жодного голосового" : l.runs.length ? days(l.runs[0].days) : "щодня з голосовими";
        this.head(root, 26, lanes.length > 1 ? `Найдовше без голосових: разом ${record(lanes[0])}, ${lanes.slice(1).map((l, i) => `${names[i + 1]} — ${record(l)}`).join(", ")}`
            : `Найдовше без голосових: ${record(lanes[0])} поспіль`);
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, wide >= 1150 ? "Днів листування поспіль без жодного голосового. Дні, коли не писали, серію не переривають і не подовжують"
            : "Днів листування поспіль без голосових. Дні, коли не писали, не рахуються");

        // зліва запит: «острови й прогалини» — номер острова росте з кожним днем, де було голосове
        svg(root, "rect", { x: 12, y: 64, width: code, height: 424, rx: 10, class: "sql-editor" });
        QUIET_SQL.forEach((line, i) => {
            svg(root, "text", { x: 40, y: 90 + i * 19.5, "text-anchor": "end", class: "mono sql-line" }, String(i + 1));
            this.code(root, 50, 90 + i * 19.5, line);
        });
        this.wrap(lanes.length > 1 ? "Для кожного окремо — той самий запит із WHERE author = …" : "Мова запитів: SQL Server", Math.floor((code - 24) / 7.6))
            .forEach((line, i) => svg(root, "text", { x: 26, y: 440 + i * 19, class: "note small" }, line));
        if (lanes.length > 1) svg(root, "text", { x: 26, y: 478, class: "note small" }, "Мова запитів: SQL Server");

        // угорі смужки: кожна риска — день із голосовим, золота рамка — найдовші періоди без них
        const all = lanes[0].marks, d0 = all[0].day, d1 = all[all.length - 1].day, lx0 = left + 84, lx1 = right - 14, per = (lx1 - lx0) / (d1 - d0 + 1), X = (day: number) => lx0 + (day - d0) * per;
        svg(root, "rect", { x: left, y: 64, width: right - left, height: 160, rx: 10, class: "sql-panel" });
        svg(root, "text", { x: left + 14, y: 87, class: "note small" }, right - left >= 680 ? "Риска — день із голосовим, темно-синє — листування без них" : "Риска — день із голосовим");
        svg(root, "rect", { x: right - 168, y: 76, width: 16, height: 13, rx: 3, class: "quiet-mark" });
        svg(root, "text", { x: right - 14, y: 87, "text-anchor": "end", class: "note small" }, "найдовші без них");
        const years = yearOf(d1) - yearOf(d0) + 1, ticks: [number, string][] = [];
        if (years > 1) for (let y = yearOf(d0) + 1; y <= yearOf(d1); y++) ticks.push([Date.UTC(y, 0, 1) / 864e5, String(y)]);
        else for (let m = 0; m < 12; m++) { const day = Date.UTC(yearOf(d0), m, 1) / 864e5; if (day > d0 && day <= d1) ticks.push([day, MONTHS[m]]); }
        if (years > 1) svg(root, "text", { x: lx0, y: 216, class: "note small" }, String(yearOf(d0)));
        ticks.forEach(([day, name], k) => {
            svg(root, "line", { x1: X(day).toFixed(1), x2: X(day).toFixed(1), y1: 100, y2: 204, class: "gridline faint" });
            if (years > 1 || k % (per * 30 < 34 ? 2 : 1) === 0) svg(root, "text", { x: (X(day) + 4).toFixed(1), y: 216, class: "note small" }, name);
        });
        lanes.forEach((lane, i) => {
            const y = 106 + i * 38, h = 20;
            svg(root, "text", { x: left + 14, y: y + 15, class: "mono sql-cap", style: `fill:${inks[i]}` }, names[i]);
            svg(root, "rect", { x: lx0, y, width: lx1 - lx0, height: h, rx: 3, class: "quiet-lane" });
            // сусідні дні одного виду — одним прямокутником
            let start = -1;
            lane.marks.forEach((mark, k) => {
                const next = lane.marks[k + 1];
                if (start < 0) start = mark.day;
                if (next && next.day === mark.day + 1 && next.voice === mark.voice) return;
                svg(root, "rect", { x: X(start).toFixed(2), y: mark.voice ? y : y + 4, width: Math.max(0.6, (mark.day - start + 1) * per).toFixed(2), height: mark.voice ? h : h - 8, fill: mark.voice ? inks[i] : "#2c4766" });
                start = -1;
            });
            const placed: number[] = [];
            lane.runs.slice(0, HUSH_TOP).forEach((r, k) => {
                const x = X(r.from), w = Math.max(3, (r.to - r.from + 1) * per), mark = svg(root, "rect", { x: (x - 1).toFixed(1), y: y - 3, width: (w + 2).toFixed(1), height: h + 6, rx: 3, class: "quiet-mark" });
                this.hover(mark, tip(lane, r, i));
                const at = x + w / 2;
                if (placed.every(p => Math.abs(p - at) > 13)) { svg(root, "text", { x: at.toFixed(1), y: y - 5, "text-anchor": "middle", class: "quiet-rank" }, String(k + 1)); placed.push(at); }
            });
        });

        // знизу результат запиту: найдовші періоди для кожного
        const top0 = 232, cw = (right - left) / lanes.length;
        svg(root, "rect", { x: left, y: top0, width: right - left, height: 488 - top0, rx: 8, class: "sql-panel" });
        svg(root, "rect", { x: left, y: top0, width: right - left, height: 28, rx: 8, class: "sql-head" });
        lanes.forEach((lane, i) => {
            const cx = left + i * cw, share = lane.active ? Math.round(100 * lane.voiced / lane.active) : 0;
            if (i) svg(root, "line", { x1: cx.toFixed(1), x2: cx.toFixed(1), y1: top0 + 34, y2: 482, class: "gridline faint" });
            svg(root, "text", { x: (cx + 14).toFixed(1), y: top0 + 19, class: "mono sql-cap", style: `fill:${inks[i]}` }, names[i]);
            svg(root, "text", { x: (cx + cw - 12).toFixed(1), y: top0 + 19, "text-anchor": "end", class: "note small" }, cw >= 190 ? `голос у ${share}% днів` : `${share}%`);
            if (!lane.voiced || !lane.runs.length) {
                svg(root, "text", { x: (cx + cw / 2).toFixed(1), y: 350, "text-anchor": "middle", class: "mono sql-cell null" }, record(lane));
                return;
            }
            lane.runs.slice(0, HUSH_TOP).forEach((r, k) => {
                const y = top0 + 52 + k * 50, line = svg(root, "g", { class: "sql-row", style: `animation-delay:${(i * HUSH_TOP + k) * 60}ms` });
                svg(line, "text", { x: (cx + 30).toFixed(1), y, "text-anchor": "end", class: "mono sql-line" }, String(k + 1));
                svg(line, "text", { x: (cx + 38).toFixed(1), y, class: "quiet-days" }, days(r.days));
                svg(line, "text", { x: (cx + cw - 12).toFixed(1), y, "text-anchor": "end", class: "note small" }, cw >= 190 ? `${show(r.messages)} повід.` : show(r.messages));
                const room = Math.floor((cw - 46) / 7.4), full = when(r);
                // вузька колонка: дата цифрами й від краю колонки
                svg(line, "text", { x: (cx + (full.length <= room ? 38 : 14)).toFixed(1), y: y + 20, class: "note small" }, full.length <= room ? full : brief(numeric(r), room + 3));
                this.hover(svg(root, "rect", { x: cx.toFixed(1), y: y - 20, width: cw.toFixed(1), height: 48, fill: "transparent", class: "column" }), tip(lane, r, i));
            });
            const guess = Math.round(lane.chance);
            if (lane.voiced < lane.active) this.hover(svg(root, "text", { x: (cx + 14).toFixed(1), y: 478, class: "note small quiet-chance" }, cw >= 190 ? `навмання було б близько ${days(guess)}` : `навмання ≈ ${guess}`),
                [`${names[i]}: голосові в ${show(lane.voiced)} з ${show(lane.active)} днів листування`, `Якби ці дні випадали навмання, найдовша серія без голосових`, `була б близько ${days(guess)}, а не ${days(lane.runs[0].days)}`]);
        });
    }

    // ---------- Табло років ----------
    private flights(parent: Element, messages: Message[], authors: string[]) {
        const rows = yearBoard(messages, authors, this.bounds, this.settings.pauseHours), years = rows.slice(0, -1);
        const show = (n: number) => Math.round(n).toLocaleString("uk-UA").replace(/\s/g, " ");
        const hoursOf = (s: number) => s / 3600 < 9.95 ? (s / 3600).toFixed(1).replace(".", ",") : show(s / 3600);
        const perDay = (r: YearRow) => r.total / r.days < 9.95 ? (r.total / r.days).toFixed(1).replace(".", ",") : show(r.total / r.days);
        const reply = (s: number) => isNaN(s) ? "–" : `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
        const tagOf = (r: YearRow) => !r.enough ? "замало даних" : r.tag ? YEAR_TAGS[r.tag.mark][r.tag.high ? 0 : 1] : years.length > 1 ? "золота середина" : "перший рік";
        const term = (days: number) => {
            const whole = Math.floor(days / 365.25), rest = Math.floor(days / 30.44 - 12 * whole);
            return [whole ? `${whole} ${plural(whole, "рік", "роки", "років")}` : "", rest || !whole ? `${rest} міс.` : ""].filter(t => t).join(" ");
        };
        const cells = rows.map(r => [r.year ? String(r.year) : "Усі", show(r.total), perDay(r), hoursOf(r.voice), reply(r.reply), show(100 * r.nights), r.year ? tagOf(r) : term(r.days)]);
        const sizes = BOARD_HEADS.map((_, c) => Math.max(c < 3 ? 3 : 2, ...cells.map(row => [...row[c]].length)));

        const [root, wide] = this.broad(parent, 500), top0 = 66, bottom = 442, flaps = sizes.reduce((a, b) => a + b, 0), gap = wide > 1000 ? 20 : 13;
        const line = Math.min(50, (bottom - top0 - 42) / rows.length), tall = Math.min(38, line - 5), cell = Math.min(tall * 0.76, (wide - 56 - gap * 6) / flaps);
        const width = flaps * cell + 6 * gap, left = (wide - width) / 2, font = Math.min(cell * 1.02, tall * 0.72);
        const starts = sizes.map((_, c) => left + sizes.slice(0, c).reduce((a, b) => a + b, 0) * cell + c * gap);
        this.head(root, 26, years.length > 1 ? `${years.length} ${plural(years.length, "рік", "роки", "років")} на одному табло` : "Поки що на табло один рік");
        svg(root, "text", { x: wide / 2, y: 52, "text-anchor": "middle" }, "Останній стовпчик візуал визначає сам: чим цей рік найбільше відрізняється від решти");
        svg(root, "rect", { x: (left - 16).toFixed(1), y: top0, width: (width + 32).toFixed(1), height: 34 + line * rows.length + 12, rx: 12, class: "departures" });
        BOARD_HEADS.forEach((name, c) => svg(root, "text", { x: (starts[c] + 1).toFixed(1), y: top0 + 23, class: "gate" }, name));

        // найбільше в стовпчику, а для відповіді — найменше; порівнювати є сенс лише роки, за які досить даних
        const able = years.filter(r => r.enough), values: ((r: YearRow) => number)[] = [r => r.total, r => r.total / r.days, r => r.voice, r => -r.reply, r => r.nights];
        const best = values.map(value => able.length > 1 ? Math.max(...able.map(value).filter(v => !isNaN(v))) : NaN);
        const about = (r: YearRow): string[] => {
            if (!r.tag) return [];
            const { mark, high, value, rest } = r.tag, percent = (v: number) => (100 * v).toFixed(100 * v < 9.95 ? 1 : 0).replace(".", ",") + "%";
            const say = (v: number) => mark === "rate" ? show(v) : mark === "voices" ? length(v) : mark === "length" ? `${show(v)} зн.` : mark === "reply" ? length(v) : percent(v);
            const others = mark !== "voices" ? `, в інші роки ${say(rest)}` : rest ? `, в інший рік щонайбільше ${say(rest)}` : ", в інші роки голосових не було";
            return [`${tagOf(r)[0].toUpperCase()}${tagOf(r).slice(1)}: ${YEAR_TAGS[mark][2]} ${say(value)}${others}`, high ? "Більше, ніж будь-якого іншого року" : "Менше, ніж будь-якого іншого року"];
        };
        rows.forEach((r, i) => {
            const y = top0 + 34 + i * line + (r.year ? 0 : 6);
            if (!r.year) svg(root, "line", { x1: left.toFixed(1), x2: (left + width).toFixed(1), y1: (y - 5.5).toFixed(1), y2: (y - 5.5).toFixed(1), class: "tarmac" });
            cells[i].forEach((text, c) => {
                const word = c === 6 || (c === 0 && !r.year), letters = [...(word ? text.toUpperCase() : text)], shift = word ? 0 : sizes[c] - letters.length;
                for (let k = 0; k < sizes[c]; k++) {
                    const x = starts[c] + k * cell, letter = letters[k - shift] ?? " ";
                    svg(root, "rect", { x: (x + 0.8).toFixed(1), y: y.toFixed(1), width: (cell - 1.6).toFixed(1), height: tall.toFixed(1), rx: 3, class: "flap" });
                    if (letter.trim()) svg(root, "text", { x: (x + cell / 2).toFixed(1), y: (y + tall / 2 + font * 0.36).toFixed(1), "text-anchor": "middle",
                        class: `flip${c === 6 ? " gold" : ""}${r.year ? "" : " sum"}`, style: `font-size:${font.toFixed(1)}px;--wait:${(0.05 * i + 0.012 * (starts[c] - left) / cell + 0.012 * k).toFixed(2)}s` }, letter);
                }
                svg(root, "path", { d: `M${starts[c].toFixed(1)} ${(y + tall / 2).toFixed(1)}h${(sizes[c] * cell).toFixed(1)}`, class: "hinge" });
                if (c && c < 6 && r.enough && r.year && values[c - 1](r) === best[c - 1] && (c !== 3 || r.voice))
                    svg(root, "rect", { x: (starts[c] - 2.5).toFixed(1), y: (y - 2.5).toFixed(1), width: (sizes[c] * cell + 5).toFixed(1), height: (tall + 5).toFixed(1), rx: 5, class: "winner" });
            });
            const [begin, size] = yearSpan(r.year || 2000), part = r.year && r.days < size;
            this.hover(svg(root, "rect", { x: left.toFixed(1), y: (y - 2).toFixed(1), width: width.toFixed(1), height: (tall + 4).toFixed(1), fill: "transparent", class: "column" }), [
                r.year ? `${r.year} рік` : `Усі роки, ${date(this.bounds[0])} – ${date(this.bounds[1])}`,
                ...(part ? [`Дані є за ${r.days} ${plural(r.days, "день", "дні", "днів")}: ${dayOf(Math.max(begin, this.bounds[0]))} – ${dayOf(Math.min(begin + size - 1, this.bounds[1]))}`] : []),
                `Повідомлень: ${show(r.total)}, на день ${perDay(r)}`, `Голосових: ${length(r.voice)}`,
                ...(isNaN(r.reply) ? [] : [`Звичайна відповідь: ${length(r.reply)}`]), `Писали після півночі: ${show(100 * r.nights)} зі 100 ночей`, ...about(r)]);
        });
        const partial = years.filter(r => r.days < yearSpan(r.year)[1]).map(r => r.year);
        this.notes(root, 468, ["Голосом — годин. Відповідь — хвилини й секунди, медіана. Ночі — у скільки зі 100 писали після півночі.",
            [able.length > 1 ? "Зелена рамка — рекорд стовпчика." : "", partial.length ? `Неповні роки: ${partial.join(", ")}, їх краще порівнювати за «на день».` : ""].filter(t => t).join(" ")].filter(t => t));
    }

    // ---------- Геологія чату ----------
    private strata(parent: Element, messages: Message[], authors: string[]) {
        const list = geology(messages, authors, this.bounds, this.settings.pauseHours), show = (n: number) => Math.round(n).toLocaleString("uk-UA");
        if (!list) { html(parent, "div", "empty", `Щоб знайти епохи, потрібно щонайменше ${2 * ERA_MONTHS} місяців чату.`); return; }
        // назва — найпомітніша риса, якої ще не взяла сильніша за нею епоха
        const names = list.map((): [string, string, Era["tags"][number] | null] => ["", SOIL, null]), used = new Set<string>();
        for (let rank = 0; rank < 8; rank++) list.forEach((era, i) => {
            const tag = era.tags[rank], [name, color] = tag ? ERA_NAMES[tag.mark][tag.high ? 0 : 1] : ["", ""];
            if (names[i][0] || !name || used.has(name)) return;
            names[i] = [name, color, tag];
            used.add(name);
        });
        let spare = 0;
        names.forEach(n => { if (!n[0]) n[0] = list.length < 2 ? "Сталозой" : spare++ ? `Звичнозой ${spare}` : "Звичнозой"; });
        const amount = (mark: EraMark, v: number) => mark === "rate" ? (v < 9.95 ? v.toFixed(1).replace(".", ",") : show(v)) : mark === "length" ? show(v) : mark === "reply" ? length(v)
            : (100 * v).toFixed(100 * v < 9.95 ? 1 : 0).replace(".", ",") + "%";
        const say = (t: Era["tags"][number]) => `${amount(t.mark, t.value)} ${ERA_WORDS[t.mark]}, в інші часи ${amount(t.mark, t.rest)}`;
        const sum = (era: Era) => era.counts.reduce((a, b) => a + b, 0), total = messages.length;
        const monthOf = (day: number) => date(day).split(" ").slice(1).join(" ");
        const term = (era: Era) => { const m = Math.max(1, Math.round((era.to - era.from + 1) / 30.44)); return `${m} ${plural(m, "місяць", "місяці", "місяців")}`; };

        const [root, wide] = this.broad(parent, 520), left = 104, right = wide - 116, top0 = 92, bottom = 474, count = list.length;
        this.farStars(root, 90);
        const now = names[count - 1][0];
        this.head(root, 26, count > 1 ? `У чаті ${count} ${plural(count, "епоха", "епохи", "епох")}, зараз ${now}` : "Одна епоха: звички чату не змінювалися");
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, "Візуал сам знаходить місяці, коли звички чату змінилися, і ділить історію на шари");

        // товщина — за кількістю повідомлень, але підпис має вміститися і в найтонший шар
        const least = Math.min(44, (bottom - top0) / count), room = bottom - top0 - least * count, high = list.map(era => least + room * sum(era) / total);
        const steps = Math.ceil((right - left) / 26), xOf = (k: number) => left + (right - left) * k / steps;
        const edges: [number, number][][] = [Array.from({ length: steps + 1 }, (_, k): [number, number] => [xOf(k), bottom])];
        let level = bottom;
        high.forEach((h, i) => { level -= h; edges.push(Array.from({ length: steps + 1 }, (_, k): [number, number] => [xOf(k), level + 4.5 * Math.sin(k * 0.52 + 2.1 * (i + 1)) + 2.5 * Math.sin(k * 1.27 + i + 1)])); });
        const path = (points: [number, number][]) => points.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L");
        const grain = [50, 100, 200, 500, 1000, 2000, 5000].find(n => total / n <= 420) || 10000;          // стільки повідомлень в одній цятці
        list.forEach((era, i) => {
            const low = edges[i], up = edges[i + 1], d = `M${path(low)}L${path([...up].reverse())}Z`, [name, color, tag] = names[i], own = sum(era);
            svg(root, "path", { d, fill: color });
            svg(root, "path", { d, fill: this.fade(root, "soil" + i, Math.min(...up.map(p => p[1])), Math.max(...low.map(p => p[1])), [[0, "#ffffff", 0.1], [1, "#000000", 0.24]]) });
            // прошарки: суміш нижньої й верхньої меж, тож за них не виходять
            let dark = "";
            const lines = Math.floor(high[i] / 9);
            for (let s = 1; s < lines; s++) dark += "M" + path(low.map(([x, y], k): [number, number] => [x, y + (up[k][1] - y) * Math.min(0.97, (s + 0.4 * (noise(s * 31 + k, 61 + i) - 0.5)) / lines)]));
            svg(root, "path", { d: dark, class: "seam" });
            [...era.counts].forEach((n, who) => {
                let dots = "";
                for (let k = 0; k < Math.round(n / grain); k++) {
                    const at = noise(k * 7 + who, 67 + i) * steps * 0.999, c = Math.floor(at), mix = (a: [number, number][]) => a[c][1] + (a[c + 1][1] - a[c][1]) * (at - c);
                    dots += `M${xOf(at).toFixed(1)} ${(mix(low) + (mix(up) - mix(low)) * (0.1 + 0.8 * noise(k * 5 + who, 71 + i))).toFixed(1)}h0`;
                }
                if (dots) svg(root, "path", { d: dots, stroke: who < authors.length ? ["#ff9d94", "#86c2ff"][who] : OTHERS, class: "pebbles" });
            });
            if (i + 1 < count) svg(root, "path", { d: "M" + path(up), class: "rift" });

            const middle = (low[1][1] + up[1][1]) / 2, two = high[i] >= 54, note = tag ? say(tag) : count > 1 ? "без особливих прикмет" : "";
            const title = svg(root, "text", { x: left + 16, y: (middle + (two && note ? -3 : 7)).toFixed(1), class: "era" }, name);
            if (note && two) svg(root, "text", { x: left + 16, y: (middle + 18).toFixed(1), class: "era-note" }, note);
            else if (note) svg(title, "tspan", { dx: 12, class: "era-note" }, note);
            const size = two ? 26 : 20, side = right - 24 - size * 0.9;
            era.fossils.forEach((f, k) => {
                const x = side - (era.fossils.length - 1 - k) * 58, at = Math.min(steps, Math.max(0, Math.round((x - left) / (right - left) * steps))), y = (low[at][1] + up[at][1]) / 2;
                svg(root, "ellipse", { cx: x.toFixed(1), cy: y.toFixed(1), rx: size * 0.92, ry: size * 0.78, class: "fossil" });
                svg(root, "text", { x: x.toFixed(1), y: (y + size * 0.35).toFixed(1), "text-anchor": "middle", class: "emoji", style: `font-size:${size}px` }, f.emoji);
            });
            const center = (low[steps][1] + up[steps][1]) / 2;
            svg(root, "text", { x: right + 12, y: (center - 1).toFixed(1), class: "times-up" }, show(own));
            svg(root, "text", { x: right + 12, y: (center + 17).toFixed(1), class: "note" }, term(era));
            const people = [...era.counts].map((n, who) => who < authors.length ? `${authors[who]}: ${show(n)}` : n ? `Інші: ${show(n)}` : "").filter(t => t);
            this.hover(svg(root, "path", { d, fill: "transparent", class: "column" }), [name, `${date(era.from)} – ${date(era.to)}`, `Повідомлень: ${show(own)}, на день ${amount("rate", own / (era.to - era.from + 1))}`, ...people,
                ...era.tags.slice(0, 3).map(t => { const text = say(t); return text[0].toUpperCase() + text.slice(1); }),
                ...era.fossils.map(f => `${f.emoji} ${show(f.count)} ${plural(f.count, "раз", "рази", "разів")}, в інші епохи ${show(f.rest)}`)]);
        });
        const top = edges[count];
        svg(root, "path", { d: `M${path(top)}L${path([...top].reverse().map(([x, y], k): [number, number] => [x, y - 6 - 2 * noise(k, 73)]))}Z`, class: "turf" });
        let blades = "";
        for (let k = 0; k < (right - left) / 5; k++) {
            const at = noise(k, 79) * steps * 0.999, c = Math.floor(at), y = top[c][1] + (top[c + 1][1] - top[c][1]) * (at - c) - 6;
            blades += `M${xOf(at).toFixed(1)} ${y.toFixed(1)}l${(5 * noise(k, 83) - 2.5).toFixed(1)} ${(-3 - 6 * noise(k, 89)).toFixed(1)}`;
        }
        svg(root, "path", { d: blades, class: "blades" });
        for (let i = 0; i <= count; i++) {
            const y = edges[i][0][1];
            svg(root, "line", { x1: left - 7, x2: left, y1: y.toFixed(1), y2: y.toFixed(1), class: "foot" });
            svg(root, "text", { x: left - 11, y: (y + 5).toFixed(1), "text-anchor": "end", class: i === count ? "note today" : "note" }, monthOf(i < count ? list[i].from : this.bounds[1]));
        }
        this.notes(root, 494, [`Товщина шару — скільки повідомлень, найдавніше внизу. Одна цятка — ${show(grain)} повідомлень.`,
            ...(list.some(era => era.fossils.length) ? ["Скам'янілості праворуч — емодзі, які в цю епоху траплялися значно частіше, ніж в інші."] : [])]);
    }

    // ---------- Хто на кого став схожий ----------
    private nearer(parent: Element, messages: Message[], authors: string[]) {
        const found = drift(messages, authors, this.bounds, this.settings.pauseHours);
        if (!found) {
            html(parent, "div", "empty", authors.length < 2 ? "У чаті один автор, порівнювати немає з ким."
                : `Потрібно щонайменше чотири квартали, у кожному з яких обоє написали по ${DRIFT_FEW} повідомлень.`);
            return;
        }
        const { quarters, now, apart, before, after } = found, names = authors.map(a => brief(a, 14));
        const percent = (v: number) => `${Math.round(100 * v)}%`, show = (v: number, k: number): string => isNaN(v) ? "–" : k === 0 ? `${Math.round(v)} зн.` : k === 4 ? v.toFixed(1).replace(".", ",")
            : k === 5 ? (v < 99.5 ? `${Math.round(v)} с` : v < 5970 ? `${Math.round(v / 60)} хв` : `${(v / 3600).toFixed(1).replace(".", ",")} год`) : `${(100 * v).toFixed(100 * v < 9.95 ? 1 : 0).replace(".", ",")}%`;
        const [root, wide] = this.broad(parent, 520), panel = 262, left = 24, right = wide - panel - 128, top0 = 74, ground = 452;
        const [start, finish] = this.bounds, xOf = (day: number) => left + (right - left) * (day - start) / Math.max(1, finish - start);
        const period = ([from, to]: [number, number]) => `${date(from).split(" ").slice(1).join(" ")} – ${date(to).split(" ").slice(1).join(" ")}`;
        this.farStars(root, 440);

        // go — яку частину шляху до іншого пройшов кожен, left — що лишилося від початкової відстані
        const go = [now[0], 1 - now[1]], distance = now[1] - now[0], lead = go[1] > go[0] ? 1 : 0;
        const title = !apart ? "На початку ви писали майже однаково" : distance > 1.15 ? "Тепер ви пишете ще різніше, ніж на початку"
            : distance > 0.85 ? "Ви пишете так само по-різному, як і на початку" : go[lead] < 0.995 ? `${names[lead]} уже на ${percent(go[lead])} пише як ${names[1 - lead]}` : `${names[lead]} тепер пише так, як колись ${names[1 - lead]}`;
        this.head(root, 26, title);
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, !apart ? "Тож шукати, хто на кого став схожий, немає сенсу. Праворуч — як змінилися звички"
            : `Різниця між вами — ${percent(Math.max(0, distance))} від тієї, що була на початку. Рахуються шість звичок`);

        if (apart) {
            const all = quarters.flatMap(q => q.place), low = Math.min(0, ...all), high = Math.max(1, ...all), TALL = 74;
            const yOf = (v: number) => ground - 34 - (ground - 34 - top0 - TALL) * (v - low) / (high - low), middle = (q: { from: number; to: number }) => (q.from + q.to) / 2;
            [0, 1].forEach(who => {
                svg(root, "line", { x1: left, x2: right, y1: yOf(who).toFixed(1), y2: yOf(who).toFixed(1), stroke: AURORAS[who][0], class: "origin" });
                const taken = Math.abs(yOf(who) - yOf(now[who])) < 20 ? (yOf(now[who]) > yOf(who) ? -16 : 24) : 5;          // не лягти на ім'я біля кінця завіси
                svg(root, "text", { x: right + 12, y: (yOf(who) + taken).toFixed(1), style: `fill:${AURORAS[who][0]}`, class: "note" }, "на початку");
            });
            [1, 0].forEach(who => {
                const [light, deep, glow] = AURORAS[who], steps = 160, points = Array.from({ length: steps + 1 }, (_, k): [number, number] => {
                    const day = start + (finish - start) * k / steps;
                    let sum = 0, weight = 0;
                    quarters.forEach(q => { const w = Math.exp(-(((day - middle(q)) / 70) ** 2) / 2) + 1e-12; sum += w * q.place[who]; weight += w; });
                    return [xOf(day), yOf(sum / weight)];
                });
                // завіса світла над лінією: що ближче до неї, то яскравіше; висота лише для краси
                [[1, 0.13], [0.82, 0.13], [0.64, 0.15], [0.46, 0.17], [0.3, 0.2], [0.15, 0.24]].forEach(([part, opacity], s) => {
                    let rays = "";
                    points.slice(1).forEach(([x, y], k) => [0, 1].forEach(half => {
                        const n = 2 * k + half, px = points[k][0] + (x - points[k][0]) * half / 2, py = points[k][1] + (y - points[k][1]) * half / 2;
                        rays += `M${px.toFixed(1)} ${py.toFixed(1)}v${(-TALL * part * (0.55 + 0.25 * Math.sin(n * 0.05 + 2 * who) * Math.sin(n * 0.017) + 0.45 * (noise(n, 97 + who) - 0.4 * noise(n, 101 + s)))).toFixed(1)}`;
                    }));
                    svg(root, "path", { d: rays, stroke: s < 2 ? deep : glow, opacity, "stroke-width": ((right - left) / steps / 2 + 0.2).toFixed(2), class: "veil" });
                });
                this.crest(root, "M" + points.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L"), light);
                const [x, y] = points[steps];
                svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 5, fill: "#ffffff", class: "summit" });
                svg(root, "text", { x: (x + 12).toFixed(1), y: (y + 6).toFixed(1), style: `fill:${light}`, class: "tally" }, names[who]);
            });
            quarters.forEach((q, i) => {
                const x1 = i ? xOf((quarters[i - 1].to + q.from) / 2) : left, x2 = i + 1 < quarters.length ? xOf((q.to + quarters[i + 1].from) / 2) : right, d = new Date(q.from * 86400000);
                const words = (who: number) => { const v = who ? 1 - q.place[1] : q.place[0]; return `${authors[who]}: ${v < 0 ? `на ${percent(-v)} далі від іншого, ніж на початку` : `${percent(v)} шляху до іншого`}`; };
                this.hover(svg(root, "rect", { x: x1.toFixed(1), y: top0, width: Math.max(0, x2 - x1).toFixed(1), height: ground - top0, fill: "transparent", class: "column" }),
                    [`${["Січень – березень", "Квітень – червень", "Липень – вересень", "Жовтень – грудень"][Math.floor(d.getUTCMonth() / 3)]} ${d.getUTCFullYear()}`, words(0), words(1),
                        `Різниця: ${percent(q.place[1] - q.place[0])} від початкової`]);
            });
        }
        this.forest(root, ground);
        this.years.forEach(y => {
            const x = xOf(Math.max(start, Date.UTC(y, 0, 1) / 86400000)), room = xOf(Math.min(finish, Date.UTC(y, 11, 31) / 86400000)) - x;
            svg(root, "line", { x1: x.toFixed(1), x2: x.toFixed(1), y1: ground + 4, y2: ground + 11, class: "foot" });
            if (room > 34) svg(root, "text", { x: (x + 3).toFixed(1), y: ground + 23, class: "note" }, String(y));
        });

        // праворуч — справжні значення звичок на початку й тепер
        const px = wide - panel - 4, line = 64;
        svg(root, "rect", { x: px, y: 66, width: panel, height: 418, rx: 12, class: "habits" });
        svg(root, "text", { x: px + panel - 86, y: 86, "text-anchor": "end", class: "note" }, "на початку");
        svg(root, "text", { x: px + panel - 12, y: 86, "text-anchor": "end", class: "note" }, "тепер");
        HABIT_NAMES.forEach((name, k) => {
            const y = 96 + k * line, scale = (v: number) => k === 0 || k > 3 ? Math.log(v + (k === 5 ? 1 : 0)) : v, gap = (pair: number[][]) => Math.abs(scale(pair[0][k]) - scale(pair[1][k]));
            const was = gap(before), is = gap(after), little = k === 0 || k > 3 ? 0.1 : 0.01;          // різницю, меншу за це, не помічаємо
            const [word, tone] = Math.max(was, is) < little || Math.abs(was - is) < Math.max(little, 0.2 * was) ? ["так само", "same"] : is < was ? ["ближче", "closer"] : ["далі", "farther"];
            if (k) svg(root, "line", { x1: px + 12, x2: px + panel - 12, y1: y - 1, y2: y - 1, class: "habit-line" });
            svg(root, "text", { x: px + 12, y: y + 16, class: "habit" }, name);
            svg(root, "text", { x: px + panel - 12, y: y + 16, "text-anchor": "end", class: "habit " + tone }, word);
            [0, 1].forEach(who => {
                svg(root, "circle", { cx: px + 17, cy: y + 29 + 19 * who, r: 4.5, fill: AURORAS[who][0] });
                svg(root, "text", { x: px + 28, y: y + 34 + 19 * who, class: "note" }, brief(authors[who], 10));
                svg(root, "text", { x: px + panel - 86, y: y + 34 + 19 * who, "text-anchor": "end", class: "note" }, show(before[who][k], k));
                svg(root, "text", { x: px + panel - 12, y: y + 34 + 19 * who, "text-anchor": "end", class: "habit-now" }, show(after[who][k], k));
            });
            this.hover(svg(root, "rect", { x: px, y, width: panel, height: line - 2, fill: "transparent", class: "column" }),
                [name, HABIT_NOTES[k], ...authors.map((author, who) => `${author}: на початку ${show(before[who][k], k)}, тепер ${show(after[who][k], k)}`)]);
        });
        this.notes(root, 503, [`Початок: ${period(found.first)}, тепер: ${period(found.last)}. «Поспіль» — скільки повідомлень людина пише за раз.`]);
    }

    // ---------- BTS ----------
    /** Образи всіх місяців рахуються з усього чату, тож пам'ятаємо їх, доки не змінилися дані або порядок авторів. */
    private cast(authors: string[]): Casting {
        const key = authors.join("\n");
        if (!this.casted || this.casted.messages !== this.messages || this.casted.key !== key) this.casted = { messages: this.messages, key, result: casting(this.messages, authors) };
        return this.casted.result;
    }

    private stage(parent: Element, messages: Message[], authors: string[]) {
        if (!messages.length || authors.length < 2) { html(parent, "div", "empty", messages.length ? "Для цього екрана потрібні двоє авторів." : "За цей рік повідомлень немає."); return; }
        const cast = this.cast(authors), me = this.star, he = 1 - me, parts = cast.years.map(map => map.get(this.year)), proofs = cast.proofs[me].get(this.year), mine = parts[me], win = mine ? mine.member : -1;
        const [root, wide] = this.broad(parent, 520), cx = wide / 2, narrow = wide < 1100, was = me ? "був" : "була";
        const show = (v: number | undefined, i: number) => v === undefined || isNaN(v) ? "?" : v.toFixed(MEMBERS[i].unit === "виду" ? 1 : 0).replace(".", ",");
        const fade = (id: string, stops: [number, string, number][], tag = "linearGradient") => {
            const node = svg(svg(root, "defs"), tag, { id, ...(tag === "linearGradient" ? { x1: 0, y1: 0, x2: 0, y2: 1 } : { cx: 0.5, cy: 0.5, r: 0.5 }) });
            stops.forEach(([offset, color, opacity]) => svg(node, "stop", { offset, "stop-color": color, "stop-opacity": opacity }));
            return `url(#${id})`;
        };

        for (let k = 0; k < wide / 17; k++) svg(root, "circle", { cx: (wide * noise(k, 141)).toFixed(1), cy: (240 * noise(k, 142)).toFixed(1), r: (0.5 + noise(k, 143)).toFixed(1), opacity: (0.15 + 0.45 * noise(k, 144)).toFixed(2), class: "fleck" });
        svg(root, "ellipse", { cx, cy: 104, rx: Math.min(430, wide / 2), ry: 104, fill: fade("halo", [[0, "#ff8fd8", 0.52], [0.6, "#d07bff", 0.2], [1, "#b97bff", 0]], "radialGradient") });

        // переможець посередині, решта в сталому порядку
        const order = MEMBERS.map((_, i) => i).filter(i => i !== win);
        if (win >= 0) order.splice(3, 0, win);
        const cell = wide / MEMBERS.length, xOf = (k: number) => cell * (k + 0.5), floor = 336, usual = 256, high = 148;
        const top = Math.max(1.6, ...parts.flatMap(p => p ? p.score.filter(s => !isNaN(s)) : []));
        const y = (score: number) => score >= 0 ? usual - (usual - high) * score / top : usual + (floor - 24 - usual) * Math.min(1, -score / top);
        svg(root, "line", { x1: 14, x2: wide - 14, y1: usual, y2: usual, class: "ordinary" });
        const beam = fade("ray", [[0, "#ffa3de", 0.7], [0.5, "#e08cf0", 0.38], [1, "#c08cff", 0.18]]), bright = fade("ray-best", [[0, "#fff0fb", 0.85], [1, "#fff0fb", 0.45]]), glow = fade("ray-glow", [[0, "#ff9fe0", 0], [0.4, "#ff9fe0", 0.28], [1, "#ff9fe0", 0.2]]);
        const disc = fade("disc", [[0, "#ffffff", 0.85], [1, "#ff9fdc", 0.45]], "radialGradient"), brightDisc = fade("disc-best", [[0, "#ffffff", 1], [1, "#fff0fb", 0.6]], "radialGradient");
        order.forEach((i, k) => {
            const x = xOf(k), best = i === win, score = mine ? mine.score[i] : NaN, other = parts[he] ? parts[he].score[i] : NaN, half = (best ? 0.36 : 0.27) * Math.min(cell, 160), own = y(score);
            if (!isNaN(score)) {
                const lid = best ? 10 : 7;
                if (best) svg(root, "path", { d: `M${x - 13} ${floor}L${x - 1.9 * half} ${high - 20}H${x + 1.9 * half}L${x + 13} ${floor}Z`, fill: glow });
                svg(root, "path", { d: `M${(x - 5).toFixed(1)} ${floor}L${(x - half).toFixed(1)} ${own.toFixed(1)}A${half.toFixed(1)} ${lid} 0 0 1 ${(x + half).toFixed(1)} ${own.toFixed(1)}L${(x + 5).toFixed(1)} ${floor}Z`, fill: best ? bright : beam, class: best ? "ray best" : "ray" });
                svg(root, "ellipse", { cx: x.toFixed(1), cy: own.toFixed(1), rx: half.toFixed(1), ry: lid, fill: best ? brightDisc : disc });
            }
            if (!isNaN(other)) {
                const at = y(other), aside = Math.abs(at - own) < 11 ? half + 9 : 0;
                if (at < own - 11) svg(root, "line", { x1: x, x2: x, y1: (own - 8).toFixed(1), y2: at.toFixed(1), stroke: ROSE[he], class: "rise" });
                svg(root, "circle", { cx: (x + aside).toFixed(1), cy: at.toFixed(1), r: 5.5, fill: ROSE[he], class: "rival" });
            }
        });
        svg(root, "ellipse", { cx, cy: floor + 7, rx: wide / 2 - 12, ry: 14, class: "stage-side" });
        svg(root, "ellipse", { cx, cy: floor + 3, rx: wide / 2 - 12, ry: 13, fill: fade("floor", [[0, "#b04aa8", 1], [1, "#43176b", 1]]) });
        order.forEach((i, k) => svg(root, "ellipse", { cx: xOf(k).toFixed(1), cy: floor + 1, rx: 11, ry: 3.6, class: i === win ? "lamp best" : "lamp" }));

        svg(root, "text", { x: cx, y: 22, "text-anchor": "middle", class: "asks" }, `Ким з BTS ти ${was} в цьому році?`);
        svg(root, "text", { x: cx, y: 82, "text-anchor": "middle", class: "idol" }, win < 0 ? "?" : MEMBERS[win].name);
        svg(root, "text", { x: cx, y: 113, "text-anchor": "middle", class: "golden" }, win < 0 ? "замало повідомлень, щоб сказати" : MEMBERS[win].image);
        const legend: [string, string][] = [["ordinary", narrow ? "звичайний місяць" : "звичайний місяць вашого чату"], ["rival", narrow ? authors[he] : `де на цій сцені ${authors[he]}`]];
        legend.forEach(([kind, text], k) => {
            if (k) svg(root, "circle", { cx: 26, cy: 38, r: 5, fill: ROSE[he], class: kind });
            else svg(root, "line", { x1: 14, x2: 38, y1: 16, y2: 16, class: kind });
            svg(root, "text", { x: 46, y: 21 + 22 * k, class: "note" }, text);
        });
        const his = parts[he] ? parts[he].member : -1, turn = svg(root, "text", { x: wide - 14, y: 22, "text-anchor": "end", class: "turn", tabindex: 0, role: "button" }), flip = () => { this.star = he; this.render(); };
        turn.textContent = `А ${authors[he]}? `;
        svg(turn, "tspan", { fill: ROSE[he], class: "strong" }, his < 0 ? "?" : MEMBERS[his].name);
        turn.addEventListener("click", flip);
        turn.addEventListener("keydown", (event: KeyboardEvent) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(); } });
        this.hover(turn, [his < 0 ? authors[he] : `${authors[he]}: ${MEMBERS[his].name}, ${MEMBERS[his].habit}`, "Натисни, щоб побачити цю сцену"]);

        order.forEach((i, k) => {
            const x = xOf(k).toFixed(1), member = MEMBERS[i], best = i === win;
            svg(root, "text", { x, y: 374, "text-anchor": "middle", class: "name" }, member.name);
            svg(root, "text", { x, y: 393, "text-anchor": "middle", class: best ? "habit golden" : "habit note" }, member.habit);
            const line = svg(root, "text", { x, y: 415, "text-anchor": "middle", class: "habit note" });
            [me, he].forEach((who, j) => {
                if (j) svg(line, "tspan", {}, " і ");
                svg(line, "tspan", { fill: ROSE[who], class: "strong" }, show(parts[who]?.values[i], i));
            });
            svg(line, "tspan", {}, " " + member.unit);
            this.hover(svg(root, "rect", { x: (cell * k).toFixed(1), y: 125, width: cell.toFixed(1), height: 298, fill: "transparent", class: "column" }), [best ? `Чому ${member.name}` : `${member.name}: ${member.habit}`, member.fans, member.measure + ":",
                ...authors.map((a, who) => `${a}: ${show(parts[who]?.values[i], i)}`), `Звичайний місяць: ${show(cast.usual[i].mean, i)}`,
                ...(best ? ["З усіх семи звичок ця найдалі від звичайної"] : []), ...this.proof(i, proofs && proofs[i]),
                ...(i === TERSE ? [`Коротких голосових (до ${SHORT_VOICE} с): ${authors.map((a, who) => `${a} ${(cast.brief[who].get(this.year) || 0).toLocaleString("uk-UA")}`).join(", ")}`] : [])]);
        });

        // зала: вогник — день, під ним хто цього місяця
        svg(root, "text", { x: 14, y: 442, class: "note" }, `Ким ${was} щомісяця`);
        const perDay = new Map<number, number>(), room = (wide - 28) / 12, step = Math.min(10, (room - 8) / 11.5);
        messages.forEach(m => { if (m.author === authors[me]) perDay.set(m.day, (perDay.get(m.day) || 0) + 1); });
        const most = Math.max(1, ...perDay.values());
        MONTHS.forEach((name, m) => {
            const left = 14 + room * m, middle = left + room / 2, part = cast.months[me].get(this.year * 12 + m), who = part ? part.member : -1, first = Date.UTC(this.year, m, 1) / 86400000, size = Date.UTC(this.year, m + 1, 1) / 86400000 - first;
            for (let d = 0; d < size; d++) {
                const count = perDay.get(first + d) || 0, light = count ? 0.25 + 0.75 * Math.sqrt(count / most) : 0.1, row = Math.floor(d / 11);
                svg(root, "circle", { cx: (middle + step * (d % 11 - 5 + (row % 2 ? 0.25 : -0.25))).toFixed(1), cy: 456 + 9 * row, r: (1.2 + 2 * light).toFixed(1), opacity: light.toFixed(2), class: who >= 0 && who === win ? "fan best" : "fan" });
            }
            svg(root, "text", { x: middle.toFixed(1), y: 495, "text-anchor": "middle", class: who >= 0 && who === win ? "monthly golden" : "monthly" }, who < 0 ? "—" : MEMBERS[who].name);
            svg(root, "text", { x: middle.toFixed(1), y: 512, "text-anchor": "middle", class: "monthly note" }, name);
            this.hover(svg(root, "rect", { x: left.toFixed(1), y: 446, width: room.toFixed(1), height: 72, fill: "transparent", class: "column" }), [`${MONTHS_LONG[m]}, ${authors[me]}`,
                ...(who < 0 ? [part ? "Замало повідомлень, щоб сказати" : "Повідомлень немає"] : [`${MEMBERS[who].name}: ${MEMBERS[who].habit}`, `${MEMBERS[who].measure}: ${show(part.values[who], who)}`]), ...(part ? [`Повідомлень: ${part.count.toLocaleString("uk-UA")}`] : [])]);
        });
    }

    /** Приклад із чату до звички i: показуємо в підказці, щоб було видно, звідки число. */
    private proof(i: number, found: Proof | null | undefined): string[] {
        if (!found) return [];
        const letters = [...found.text.replace(/\s+/g, " ").trim()], quote = `«${letters.length > 90 ? letters.slice(0, 88).join("").trim() + "…" : letters.join("")}»`;
        const label = ["Найдовше міркування", "Смішніше за все було", "Найчастіше", "Найгучніше", "Найдовший сміх", "Підхоплене слово"][i];
        return label ? [`${label}: ${quote}, ${found.day ? dayOf(found.day) : `${found.size} ${plural(found.size, "раз", "рази", "разів")}`}`] : [];
    }

    // ---------- Гордість і упередження ----------
    private parlour(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const [root, wide] = this.broad(parent, 520), show = (n: number) => n.toLocaleString("uk-UA");
        const pride = restraint(this.messages, authors, this.year), { days: list, flow, right, chance } = impressions(this.messages, this.year);
        const enough = pride.map(p => p.holds.length >= FEW_HOLDS), sure = list.length >= FEW_DAYS;

        // шпалери вітальні
        svg(root, "rect", { x: 0, y: 0, width: wide, height: 520, rx: 10, class: "wallpaper" });
        let sprigs = "";
        for (let r = 0; r < 9; r++) for (let x = r % 2 ? 58 : 26; x < wide - 12; x += 64) {
            const y = 26 + r * 58;
            sprigs += `M${x} ${y - 18}q8 9 0 20q-8 -11 0 -20zM${x} ${y + 5}q12 -3 14 11q-10 -1 -14 -11zM${x} ${y + 5}q-12 -3 -14 11q10 -1 14 -11z`;
        }
        svg(root, "path", { d: sprigs, class: "sprigs" });
        svg(root, "rect", { x: 0, y: 0, width: wide, height: 60, rx: 10, class: "wainscot" });
        svg(root, "rect", { x: 0, y: 474, width: wide, height: 46, rx: 10, class: "wainscot" });

        // дві картини в золотих рамах
        const w = (wide - 44) / 2, top0 = 70, h = 396;
        const picture = (x: number, title: string, note: string) => {
            svg(root, "rect", { x: x + 4, y: top0 + 5, width: w, height: h, rx: 5, class: "frame-shade" });
            svg(root, "rect", { x, y: top0, width: w, height: h, rx: 5, class: "gilded" });
            svg(root, "rect", { x: x + 5, y: top0 + 5, width: w - 10, height: h - 10, rx: 3, class: "gilded-line" });
            svg(root, "rect", { x: x + 11, y: top0 + 11, width: w - 22, height: h - 22, rx: 2, class: "parchment" });
            svg(root, "text", { x: x + w / 2, y: top0 + 41, "text-anchor": "middle", class: "novel title" }, title);
            svg(root, "text", { x: x + w / 2, y: top0 + 62, "text-anchor": "middle", class: "novel" }, note);
        };

        // Гордість: яка частка мовчань ще триває через стільки годин
        const ax = 14, x0 = ax + 62, x1 = ax + w - 40, y0 = top0 + 290, y1 = top0 + 88;
        picture(ax, "Гордість", "Відповіді нема. Коли людина озветься знову?");
        const xOf = (hours: number) => x0 + (x1 - x0) * (hours - HOLD_FROM) / (HOLD_TO - HOLD_FROM), yOf = (share: number) => y0 - (y0 - y1) * share;
        [0, 25, 50, 75, 100].forEach(p => {
            svg(root, "line", { x1: x0, x2: x1.toFixed(1), y1: yOf(p / 100).toFixed(1), y2: yOf(p / 100).toFixed(1), class: p === 50 ? "ruled half" : "ruled" });
            svg(root, "text", { x: x0 - 7, y: (yOf(p / 100) + 5).toFixed(1), "text-anchor": "end", class: "novel small" }, p + "%");
        });
        [1, 6, 12, 18, 24].forEach(t => svg(root, "text", { x: xOf(t).toFixed(1), y: y0 + 18, "text-anchor": "middle", class: "novel small" }, t + " год"));
        authors.forEach((_, who) => {
            if (!enough[who]) return;
            const line = pride[who].curve.filter(([hours]) => hours <= HOLD_TO).map(([hours, share], i) => i ? `H${xOf(hours).toFixed(1)}V${yOf(share).toFixed(1)}` : `M${xOf(hours).toFixed(1)} ${yOf(share).toFixed(1)}`).join("") + `H${x1.toFixed(1)}`;
            svg(root, "path", { d: `${line}V${y0}H${x0}Z`, fill: INKS[who], class: "hush-area" });
            svg(root, "path", { d: line, stroke: INKS[who], class: "hush" });
            const other = pride[1 - who], at = 9, share = lasting(pride[who].curve, at), above = !enough[1 - who] || share >= lasting(other.curve, at);
            svg(root, "text", { x: (xOf(at) + (above ? 8 : -8)).toFixed(1), y: (yOf(share) + (above ? -8 : 20)).toFixed(1), "text-anchor": above ? "start" : "end", class: "novel strong", style: `fill:${INKS[who]}` }, brief(authors[who], 12));
            if (pride[who].half <= HOLD_TO) svg(root, "circle", { cx: xOf(pride[who].half).toFixed(1), cy: yOf(0.5).toFixed(1), r: 5.5, stroke: INKS[who], class: "half-mark" });
        });
        const spoken = (hours: number) => isNaN(hours) || hours > HOLD_TO ? "понад добу" : length(Math.round(hours * 60) * 60);
        authors.forEach((name, who) => {
            const x = ax + w * (who ? 0.54 : 0.09), own = svg(root, "g");
            svg(own, "circle", { cx: x.toFixed(1), cy: y0 + 42, r: 6, fill: INKS[who] });
            svg(own, "text", { x: (x + 13).toFixed(1), y: y0 + 48, class: "novel strong", style: `fill:${INKS[who]}` }, enough[who] ? spoken(pride[who].half) : "замало даних");
            svg(own, "text", { x: (x + 13).toFixed(1), y: y0 + 67, class: "novel" }, brief(name, 18));
            const broke = pride[who].holds.filter(p => p.broke).length;
            this.hover(own, [`${name}: мовчань без відповіді ${show(pride[who].holds.length)}`, `Людина озвалася знову: ${show(broke)}`, `Раніше відповіли їй: ${show(pride[who].holds.length - broke)}`]);
        });
        svg(root, "text", { x: (ax + w / 2).toFixed(1), y: y0 + 89, "text-anchor": "middle", class: "novel small" }, "Половина мовчань скінчилася б за цей час");
        const sheet = svg(root, "rect", { x: x0, y: y1, width: (x1 - x0).toFixed(1), height: y0 - y1, fill: "transparent", class: "sheet" });
        this.hover(sheet, event => {
            const box = sheet.getBoundingClientRect(), at = Math.max(0, Math.min(1, (event.clientX - box.left) / (box.width || 1)));
            const hours = Math.round((HOLD_FROM + at * (HOLD_TO - HOLD_FROM)) * 2) / 2;
            return [`Минуло ${length(hours * 3600)}, відповіді нема`, ...authors.map((name, who) => `${name}: ${enough[who] ? `мовчить далі у ${Math.round(100 * lasting(pride[who].curve, hours))}% випадків` : "замало даних"}`)];
        });

        // Упередження: стрічки від першої години дня до решти
        const bx = ax + w + 16, xl = bx + 100, xr = bx + w - 100, NAMES = ["тиха", "звичайна", "жвава"], n = list.length, gap = 10;
        picture(bx, "Упередження", "Чи схожа решта дня на його першу годину?");
        const TONES = ["#4d7f6b", "#cfa869", "#8e2f3c"], WORDS = ["справдилося", "трохи не так", "навпаки"];
        if (!sure) svg(root, "text", { x: (bx + w / 2).toFixed(1), y: (y0 + y1) / 2, "text-anchor": "middle", class: "novel" }, `Замало днів: потрібно від ${FEW_DAYS}, є ${n}`);
        else {
            const yTop = y1 + 12, tall = y0 + 14 - yTop - 2 * gap, from = [0, 0, 0], to = [0, 0, 0], sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
            let left = yTop, rightY = yTop;
            const ends = [2, 1, 0].map(i => {
                const own = [sum(flow[i]), sum(flow.map(line => line[i]))].map(count => tall * count / n), place = [left, rightY];
                from[i] = left; to[i] = rightY;
                left += own[0] + gap; rightY += own[1] + gap;
                return { i, own, place };
            });
            const middle = ((xl + xr) / 2).toFixed(1), bands: { hint: number; fact: number; d: string }[] = [];
            [2, 1, 0].forEach(hint => [2, 1, 0].forEach(fact => {
                const t = tall * flow[hint][fact] / n, a = from[hint], b = to[fact];
                from[hint] += t; to[fact] += t;
                if (t) bands.push({ hint, fact, d: `M${xl} ${a.toFixed(1)}C${middle} ${a.toFixed(1)} ${middle} ${b.toFixed(1)} ${xr.toFixed(1)} ${b.toFixed(1)}v${t.toFixed(1)}C${middle} ${(b + t).toFixed(1)} ${middle} ${(a + t).toFixed(1)} ${xl} ${(a + t).toFixed(1)}Z` });
            }));
            [1, 2, 0].forEach(off => bands.filter(b => Math.abs(b.hint - b.fact) === off).forEach(b => {
                const band = svg(root, "path", { d: b.d, fill: TONES[off], class: "silk-ribbon" });
                this.hover(band, [`Днів: ${show(flow[b.hint][b.fact])}`, `Перша година: ${NAMES[b.hint]}`, `Решта дня: ${NAMES[b.fact]}`]);
            }));
            ends.forEach(({ i, own, place }) => [xl - 7, xr].forEach((x, side) => {
                svg(root, "rect", { x: x.toFixed(1), y: place[side].toFixed(1), width: 7, height: own[side].toFixed(1), rx: 1.5, class: "spool" });
                if (own[side]) svg(root, "text", { x: (side ? xr + 14 : xl - 14).toFixed(1), y: (place[side] + own[side] / 2 + 5).toFixed(1), "text-anchor": side ? "start" : "end", class: "novel" }, NAMES[i]);
            }));
            svg(root, "text", { x: xl, y: y1 + 2, "text-anchor": "middle", class: "novel small" }, "перша година");
            svg(root, "text", { x: xr.toFixed(1), y: y1 + 2, "text-anchor": "middle", class: "novel small" }, "решта дня");
            const shares = [0, 1, 2].map(off => list.filter(d => Math.abs(d.hint - d.fact) === off).length);
            shares.forEach((count, off) => {
                const x = bx + 26 + off * (w - 52) / 3;
                svg(root, "rect", { x: x.toFixed(1), y: y0 + 35, width: 12, height: 12, rx: 2, fill: TONES[off] });
                svg(root, "text", { x: (x + 18).toFixed(1), y: y0 + 48, class: "novel strong" }, `${Math.round(100 * count / n)}%`);
                svg(root, "text", { x: x.toFixed(1), y: y0 + 67, class: "novel" }, WORDS[off]);
            });
            const worst = list.reduce((a, b) => Math.abs(b.wrong) > Math.abs(a.wrong) ? b : a);
            svg(root, "text", { x: (bx + w / 2).toFixed(1), y: y0 + 89, "text-anchor": "middle", class: "novel small" }, `Найбільша помилка ${dayOf(worst.day)}: ${show(worst.first)}, а далі ${show(worst.rest)}`);
        }

        const z = enough[0] && enough[1] ? prouder(pride[0].holds, pride[1].holds) : 0, proud = z >= 1.96 ? 0 : z <= -1.96 ? 1 : -1;
        const first = proud >= 0 ? `Довше мовчить ${brief(authors[proud])}` : enough[0] && enough[1] ? "Мовчать однаково довго" : "";
        this.head(root, 25, [first, sure ? `перше враження вгадує ${Math.round(100 * right)}% днів` : ""].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()) || "Гордість і упередження");
        svg(root, "text", { x: wide / 2, y: 49, "text-anchor": "middle", class: "note" }, sure ? `Якби вгадувати навмання, збігалося б ${Math.round(100 * chance)}% днів` : "Хто довше мовчить і чи варто вірити першому враженню");
        this.notes(root, 493, ["Мовчання — пауза понад годину; враховано й ті, які перервала відповідь співрозмовника.",
            "День триває від 05:00 до 05:00; тихі, звичайні й жваві дні — приблизно по третині року."]);
    }

    // ---------- Поштою 1813 року ----------
    private mailcoach(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const list = posted(this.messages, authors, this.year), n = list.length, show = (k: number) => k.toLocaleString("uk-UA");
        if (n < 2) { html(parent, "div", "empty", "За цей рік немає листування: потрібні повідомлення обох."); return; }
        const [root, wide] = this.broad(parent, 520), total = n * POST_DAYS, end = delivered(n);
        svg(root, "rect", { x: 0, y: 0, width: wide, height: 520, rx: 10, class: "old-map" });
        svg(root, "rect", { x: 7, y: 7, width: wide - 14, height: 506, rx: 6, class: "map-line" });

        // дорога: три прямі й два повороти; at — від 0 (початок) до 1 (останній лист)
        const left = 92, right = wide - 100, rows = [152, 284, 416], bow = 66, seg = right - left, arc = Math.PI * bow * 0.86, whole = 3 * seg + 2 * arc;
        const spot = (at: number): { x: number; y: number; row: number } => {
            let d = Math.max(0, Math.min(1, at)) * whole;
            const wave = (x: number) => 4 * Math.sin((x - left) / 90) * Math.sin((x - left) / seg * Math.PI);
            for (let row = 0; row < 3; row++) {
                if (d <= seg || row === 2) { const x = row === 1 ? right - d : left + d; return { x, y: rows[row] + wave(x), row }; }
                d -= seg;
                if (d < arc) { const a = d / arc * Math.PI, side = row ? -1 : 1; return { x: (row ? left : right) + side * Math.sin(a) * bow * 0.72, y: rows[row] + bow - Math.cos(a) * bow, row: -1 - row }; }
                d -= arc;
            }
            return { x: right, y: rows[2], row: 2 };
        };
        const track = "M" + Array.from({ length: 361 }, (_, i) => { const p = spot(i / 360); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("L");

        const view = svg(root, "g");
        ["edge", "sand", "ruts"].forEach(kind => svg(root, "path", { d: track, class: "post-road " + kind }));

        // кінець кожного місяця чату — риска впоперек дороги
        const [first, size] = yearSpan(this.year), taken: { x: number; row: number }[] = [];
        for (let month = 0, k = 0; month < 12; month++) {
            const last = month === 11 ? first + size : Date.UTC(this.year, month + 1, 1) / 86400000, before = k;
            while (k < n && list[k].day < last) k++;
            if (k === n || k === before) continue;
            const p = spot(k / n), flat = p.row >= 0;
            svg(root, "line", { x1: p.x.toFixed(1), x2: p.x.toFixed(1), y1: (p.y - 7).toFixed(1), y2: (p.y + 7).toFixed(1), class: "month-mark" });
            if (flat ? taken.some(t => t.row === p.row && Math.abs(t.x - p.x) < 58) : false) continue;
            taken.push({ x: p.x, row: p.row });
            const inside = p.row === -1 ? -13 : 13;
            svg(root, "text", { x: (flat ? p.x : p.x + inside).toFixed(1), y: (flat ? p.y + 24 : p.y + 5).toFixed(1), "text-anchor": flat ? "middle" : p.row === -1 ? "end" : "start", class: "novel small month" }, `${MONTHS_LONG[month].toLowerCase()}`);
        }

        // події світу над дорогою: важливіші займають місце першими
        const coach = spot(1), used: { x: number; row: number }[] = [];
        MILESTONES.forEach(({ day, lines }) => {
            const p = spot((day - POST_START) / total);
            if (day > end || p.row < 0 || used.some(u => u.row === p.row && Math.abs(u.x - p.x) < 112) || (p.row === coach.row && Math.abs(coach.x - p.x) < 118 && day !== POST_START)) return;
            used.push({ x: p.x, row: p.row });
            const own = svg(root, "g"), words: [string, string][] = [[String(new Date(day * 86400000).getUTCFullYear()), "novel strong"], [lines[0], "novel small"], [lines[1], "novel small"]];
            svg(own, "line", { x1: p.x.toFixed(1), x2: p.x.toFixed(1), y1: (p.y - 8).toFixed(1), y2: (p.y - 17).toFixed(1), class: "signpost" });
            svg(own, "circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 5, class: "milestone" });
            words.forEach(([text, kind], i) => svg(own, "text", { x: p.x.toFixed(1), y: (p.y - 53 + (i ? 2 + i * 15 : 0)).toFixed(1), "text-anchor": "middle", class: kind }, text));
        });

        // краєвид між смугами дороги, лише для краси
        let trees = "", hills = "", walls = "", roofs = "";
        for (let x = left + 40, k = 0; x < right - 30; x += 74, k++) {
            const y = 214 + (k % 2) * 132 + 4 * noise(k, 11), kind = noise(k, 5);
            if (used.some(u => u.row === 1 + k % 2 && Math.abs(u.x - x) < 76) || (k % 2 && x > coach.x - 70)) continue;
            if (kind < 0.4) trees += `M${x} ${y.toFixed(1)}v-8m-6 -5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`;
            else if (kind < 0.75) hills += `M${x - 22} ${y.toFixed(1)}q14 -14 28 0m-8 -5q13 -13 26 5`;
            else { walls += `M${x} ${y.toFixed(1)}h17v-11h-17z`; roofs += `M${x - 3} ${(y - 11).toFixed(1)}l11.5 -10l11.5 10z`; }
        }
        svg(view, "path", { d: hills, class: "map-hills" });
        svg(view, "path", { d: trees, class: "map-trees" });
        svg(view, "path", { d: walls, class: "map-walls" });
        svg(view, "path", { d: roofs, class: "map-roofs" });

        // поштова карета наприкінці дороги
        const cart = svg(root, "g", { transform: `translate(${(coach.x - 34).toFixed(1)} ${(coach.y - 8).toFixed(1)})`, class: "coach" });
        svg(cart, "path", { d: "M2 -34h42q4 0 4 5v13q0 8 -8 8h-32q-8 0 -8 -8v-13q0 -5 2 -5z", class: "coach-body" });
        svg(cart, "path", { d: "M7 -29h11v9h-11zM24 -29h11v9h-11z", class: "coach-window" });
        svg(cart, "path", { d: "M-3 -38h53v4h-53zM35 -38l2 -12q4 -5 8 0l2 12zM41 -52a3.6 3.6 0 1 1 0.1 0zM36 -57h10v-2h-2v-5h-6v5h-2zM66 -26q8 -5 18 -3l6 -9l5 -2l1.5 3l5.5 6l-2 3.5l-6 -1.5l-3.5 9l-1 7l3 14h-3.5l-4 -13l-10 -1l-5 14h-3.5l3 -15q-4 -5 -4.5 -12z", class: "coach-ink" });
        svg(cart, "path", { d: "M46 -44q18 -8 40 8M48 -14h20", class: "coach-line" });
        [6, 40].forEach(x => {
            svg(cart, "circle", { cx: x, cy: -6, r: 8.5, class: "coach-wheel" });
            svg(cart, "path", { d: `M${x - 8} -6h16M${x} -14v16M${x - 5.7} -11.7l11.4 11.4M${x + 5.7} -11.7l-11.4 11.4`, class: "coach-line thin" });
        });

        // підказка: найближче місце дороги — який це лист, коли він був у чаті й коли надійшов би
        const sheet = svg(root, "path", { d: track, class: "post-road reach" }), points = Array.from({ length: 361 }, (_, i) => spot(i / 360));
        this.hover(sheet, event => {
            const box = root.getBoundingClientRect(), z = Math.min(box.width / wide, box.height / 520) || 1;
            const x = (event.clientX - box.left - (box.width - wide * z) / 2) / z, y = (event.clientY - box.top - (box.height - 520 * z) / 2) / z;
            let best = 0;
            points.forEach((p, i) => { if (Math.hypot(p.x - x, p.y - y) < Math.hypot(points[best].x - x, points[best].y - y)) best = i; });
            const k = Math.max(1, Math.min(n, Math.round(best / 360 * n))), letter = list[k - 1];
            return [`Лист ${show(k)} з ${show(n)}`, `${authors[letter.who]}: ${date(letter.day)}, ${clock(letter.seconds)}`, `Поштою надійшов би ${date(delivered(k))}`,
                `У листі ${show(letter.count)} ${plural(letter.count, "повідомлення", "повідомлення", "повідомлень")}`];
        });

        const years = Math.round(total / 365.25), time = years ? `${show(years)} ${plural(years, "рік", "роки", "років")}` : `${total} ${plural(total, "день", "дні", "днів")}`;
        const perDay = new Map<number, number>();
        list.forEach(l => perDay.set(l.day, (perDay.get(l.day) || 0) + 1));
        const [busy, most] = [...perDay].reduce((a, b) => b[1] > a[1] ? b : a);
        svg(root, "text", { x: wide / 2, y: 36, "text-anchor": "middle", class: "novel headline" }, `Поштою 1813 року ця розмова тривала б ${time}`);
        svg(root, "text", { x: wide / 2, y: 60, "text-anchor": "middle", class: "novel byline" }, `${show(n)} ${plural(n, "лист", "листи", "листів")}, останній надійшов би ${dayOf(end)} ${new Date(end * 86400000).getUTCFullYear()} року`);
        [`Один лист — усі повідомлення людини поспіль; у дорозі він ${POST_DAYS} дні, це припущення.`,
            `Червоне — кінець місяця в чаті. Найбільше листів за день: ${show(most)}, ${dayOf(busy)}.`].forEach((text, i) =>
            svg(root, "text", { x: wide / 2, y: 476 + i * 20, "text-anchor": "middle", class: "novel" }, text));
    }

    // ---------- Бал розмов ----------
    private ballroom(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const { list, pace, step } = dances(this.messages, authors, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.length) { html(parent, "div", "empty", `За цей рік немає розмов від ${TALE_MESSAGES} повідомлень.`); return; }
        const [root, wide] = this.broad(parent, 520), pw = Math.max(262, Math.min(340, wide * 0.24)), left = 60, right = wide - pw - 34, top0 = 74, bottom = 434;
        svg(root, "rect", { x: 0, y: 0, width: wide, height: 520, rx: 10, fill: this.fade(root, "ballroom", 0, 520, [[0, "#2b1722", 1], [0.55, "#3a1f2a", 1], [1, "#1b0e16", 1]]) });
        svg(root, "rect", { x: left, y: top0, width: (right - left).toFixed(1), height: bottom - top0, rx: 5, class: "ball-floor" });

        // темп — логарифмічна вісь, межі полотна — крайні 1% розмов, щоб одна дивна не стиснула решту
        const sorted = list.map(d => d.pace).sort((a, b) => a - b), edge = (share: number) => sorted[Math.round((sorted.length - 1) * share)];
        const low = Math.log(Math.min(edge(0.01), pace / 2)), high = Math.log(Math.max(edge(0.99), pace * 2));
        const xOf = (v: number) => left + 10 + (right - left - 20) * Math.max(0, Math.min(1, (Math.log(v) - low) / (high - low))), yOf = (v: number) => bottom - 10 - (bottom - top0 - 20) * v;
        const mx = xOf(pace).toFixed(1), my = yOf(step).toFixed(1);
        svg(root, "line", { x1: mx, x2: mx, y1: top0, y2: bottom, class: "ball-line" });
        svg(root, "line", { x1: left, x2: right.toFixed(1), y1: my, y2: my, class: "ball-line" });
        const RATES: [number, string][] = [[1 / 20, "1 на 20 хв"], [0.1, "1 на 10 хв"], [0.25, "1 на 4 хв"], [0.5, "1 на 2 хв"], [1, "1 за хв"], [2, "2 за хв"], [4, "4 за хв"], [8, "8 за хв"], [16, "16 за хв"], [32, "32 за хв"]];
        let busy = -1e9;
        RATES.filter(([v]) => Math.log(v) >= low && Math.log(v) <= high).forEach(([v, text]) => {
            const x = xOf(v);
            if (x - busy < 84 || x < left + 24 || x > right - 24) return;
            busy = x;
            svg(root, "text", { x: x.toFixed(1), y: bottom + 18, "text-anchor": "middle", class: "ball-note" }, text);
        });
        [0, 25, 50, 75, 100].forEach(p => svg(root, "text", { x: left - 7, y: (yOf(p / 100) + 5).toFixed(1), "text-anchor": "end", class: "ball-note" }, p + "%"));

        // свічки: сяйво тим більше, чим довша розмова
        const spots = list.map(d => ({ d, x: xOf(d.pace), y: yOf(d.step), size: d.count < 25 ? 0 : d.count < 80 ? 1 : 2 })), crowd = Math.max(0.55, Math.min(1, Math.sqrt(900 / list.length)));
        DANCES.forEach((_, kind) => [0, 1, 2].forEach(size => {
            const d = spots.filter(p => p.d.kind === kind && p.size === size).map(p => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`).join("");
            if (!d) return;
            [[13, 0.13], [7, 0.3]].forEach(([wideness, opacity]) => svg(root, "path", { d, stroke: DANCE_GLOW[kind], "stroke-width": (wideness * (1 + 0.6 * size) * crowd).toFixed(1), opacity, class: "stars" }));
            svg(root, "path", { d, "stroke-width": ((2.4 + 0.6 * size) * crowd).toFixed(1), class: "stars candle" });
        }));
        const parts = partOf(list), percent = (share: number) => `${Math.round(100 * share)}%`;
        DANCES.forEach((name, kind) => {
            const slow = kind % 2 === 1, low2 = kind > 1, x = slow ? left + 12 : right - 12, y = low2 ? bottom - 28 : top0 + 24, anchor = slow ? "start" : "end";
            const long = Math.max(10.6 * name.length, 7.2 * (DANCE_HOW[kind].length + 5)) + 14;
            svg(root, "rect", { x: (slow ? x - 7 : x - long + 7).toFixed(1), y: y - 19, width: long.toFixed(1), height: 43, rx: 5, class: "dance-plate" });
            svg(root, "text", { x: x.toFixed(1), y, "text-anchor": anchor, class: "dance", style: `fill:${DANCE_GLOW[kind]}` }, name);
            svg(root, "text", { x: x.toFixed(1), y: y + 18, "text-anchor": anchor, class: "dance how" }, `${DANCE_HOW[kind]}, ${percent(parts[kind])}`);
        });
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: bottom + 38, "text-anchor": "middle", class: "ball-note" }, "темп: повідомлень за хвилину");
        svg(root, "text", { x: left, y: top0 - 7, class: "ball-note" }, "як часто слово переходить до іншого");
        const sheet = svg(root, "rect", { x: left, y: top0, width: (right - left).toFixed(1), height: bottom - top0, fill: "transparent", class: "sheet" });
        this.hover(sheet, event => {
            const box = sheet.getBoundingClientRect(), x = left + (right - left) * (event.clientX - box.left) / (box.width || 1), y = top0 + (bottom - top0) * (event.clientY - box.top) / (box.height || 1);
            let near = 11, found: Dance | null = null;
            spots.forEach(p => { const away = Math.hypot(p.x - x, p.y - y); if (away < near) { near = away; found = p.d; } });
            const own = found as Dance | null;
            if (own) return [`${DANCES[own.kind]}: ${date(own.day)}, ${clock(own.seconds)}`, `Повідомлень: ${show(own.count)}, тривала ${length(own.time)}`,
                `Темп: ${own.pace.toLocaleString("uk-UA", { maximumFractionDigits: own.pace < 1 ? 2 : 1 })} за хвилину`, `Слово переходило до іншого: ${percent(own.step)}`];
            const kind = (x >= +mx ? 0 : 1) + (y <= +my ? 0 : 2);
            return [`${DANCES[kind]}: ${DANCE_HOW[kind]}`, `Розмов за рік: ${show(list.filter(d => d.kind === kind).length)}`];
        });

        // програмка балу
        const px = wide - pw - 14, year = programme(list), high2 = 432;
        svg(root, "rect", { x: px + 4, y: 47, width: pw, height: high2, rx: 5, class: "frame-shade" });
        svg(root, "rect", { x: px, y: 42, width: pw, height: high2, rx: 5, class: "parchment" });
        svg(root, "rect", { x: px + 7, y: 49, width: pw - 14, height: high2 - 14, rx: 3, class: "ball-frame" });
        svg(root, "text", { x: (px + pw / 2).toFixed(1), y: 80, "text-anchor": "middle", class: "novel title" }, "Програма балу");
        svg(root, "text", { x: (px + pw / 2).toFixed(1), y: 99, "text-anchor": "middle", class: "novel small" }, "чим вирізнявся кожен місяць");
        year.forEach(({ kind, share, count }, month) => {
            const y = 122 + month * 26, own = svg(root, "g");
            svg(own, "rect", { x: px + 10, y: y - 17, width: pw - 20, height: 25, fill: "transparent", class: "sheet" });
            svg(own, "text", { x: px + 20, y, class: "novel" }, MONTHS_LONG[month].toLowerCase());
            svg(own, "text", { x: px + pw - 20, y, "text-anchor": "end", class: "novel turn", style: kind < 0 ? "" : `fill:${DANCE_INK[kind]}` }, kind < 0 ? "—" : DANCES[kind]);
            svg(own, "line", { x1: px + 20, x2: px + pw - 20, y1: y + 7, y2: y + 7, class: "ruled" });
            this.hover(own, [`${MONTHS_LONG[month]}: розмов ${show(count)}`, kind < 0 ? `Замало розмов: потрібно від ${MONTH_TALKS}` : `${DANCES[kind]}: ${percent(share)}, а за рік ${percent(parts[kind])}`]);
        });
        const longest = list.reduce((a, b) => b.time > a.time ? b : a);
        svg(root, "text", { x: (px + pw / 2).toFixed(1), y: 440, "text-anchor": "middle", class: "novel small" }, "Найдовша розмова:");
        svg(root, "text", { x: (px + pw / 2).toFixed(1), y: 458, "text-anchor": "middle", class: "novel small" }, `${dayOf(longest.day)}, ${length(longest.time)}`);

        const best = parts.indexOf(Math.max(...parts));
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 28, "text-anchor": "middle", class: "label" }, list.length < FEW_TALKS ? `Розмов: ${show(list.length)}, для висновку замало` : `Найчастіший танець року — ${DANCES[best].toLowerCase()}`);
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 50, "text-anchor": "middle", class: "note" }, `Одна свічка — одна розмова, за рік їх ${show(list.length)}`);
        this.notes(root, 493, [`Розмова — від ${TALE_MESSAGES} повідомлень двох із паузами до 30 хв. Чим більше сяйво, тим більше в ній повідомлень.`, "Межі між танцями — звичайні для всього вашого чату темп і чергування, тому роки можна порівнювати."]);
    }

    // ---------- Повня ----------
    private fullMoon(parent: Element, _messages: Message[], authors: string[]) {
        const { nights: list, full, usual, stronger, shifts, moons } = moonTide(this.messages, authors, this.year, this.bounds), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list.some(n => n.total)) { html(parent, "div", "empty", "За цей рік немає повідомлень, написаних уночі."); return; }
        const [root, wide] = this.broad(parent, 500), cx = wide / 2, people = [...authors, "Інші"], colors = [...COLORS.slice(0, authors.length), OTHERS], known = shifts.length > 0, real = known && !stronger;
        const average = (n: number) => n >= 10 ? show(Math.round(n)) : n.toFixed(1).replace(".", ",");
        const word = (n: number) => `${average(n)} ${n >= 10 ? plural(Math.round(n), "повідомлення", "повідомлення", "повідомлень") : "повідомлення"} за ніч`;
        const count = (n: number) => `${show(n)} ${plural(n, "ніч", "ночі", "ночей")}`, lit = list.filter(n => Math.abs(n.offset) <= 1), dark = list.filter(n => Math.abs(n.offset) > 1);
        const byWho = (own: typeof list) => people.map((_, who) => own.length ? own.reduce((sum, n) => sum + (n.counts[who] || 0), 0) / own.length : 0);
        this.farStars(root, 330);
        const glow = (id: string, stops: [number, string, number][], at: Record<string, number> = {}) => {
            const light = svg(svg(root, "defs"), "radialGradient", { id, ...at });
            stops.forEach(([offset, color, opacity]) => svg(light, "stop", { offset, "stop-color": color, "stop-opacity": opacity }));
            return `url(#${id})`;
        };
        /** Місяць у фазі phase: 0 — новий, 0,5 — повний. */
        const moon = (x: number, y: number, r: number, phase: number, bright: boolean) => {
            const side = Math.cos(2 * Math.PI * phase), limb = phase < 0.5 ? 1 : 0, back = (side > 0) === (phase < 0.5) ? 0 : 1, spot = svg(root, "g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, class: "moon-face" });
            svg(spot, "circle", { cx: 0, cy: 0, r, class: "dark-moon" });
            svg(spot, "path", { d: `M0 ${-r}A${r} ${r} 0 0 ${limb} 0 ${r}A${(Math.abs(side) * r).toFixed(2)} ${r} 0 0 ${back} 0 ${-r}Z`, class: bright ? "lit-moon full" : "lit-moon" });
        };

        // дві половини: ночі повного місяця й звичайні ночі
        const left = Math.min(wide * 0.27, cx - 180), right = wide - left, sky = 146;
        svg(root, "circle", { cx: left.toFixed(1), cy: sky, r: 190, fill: glow("moonlight", [[0, "#f3dfa8", 0.34], [0.45, "#d9b872", 0.12], [1, "#d9b872", 0]]), class: "halo" });
        svg(root, "circle", { cx: left.toFixed(1), cy: sky, r: 62, fill: glow("moon-face", [[0, "#fff6d8", 1], [0.72, "#ecd59a", 1], [1, "#c9a565", 1]], { cx: 0.4, cy: 0.38, r: 0.66 }) });
        [[-27, -22, 16], [16, -33, 10], [27, 9, 18], [-15, 26, 12], [-42, 11, 7], [6, 1, 6], [11, 41, 7]].forEach(([dx, dy, r]) => {
            svg(root, "circle", { cx: (left + dx).toFixed(1), cy: sky + dy, r, class: "crater" });
            svg(root, "circle", { cx: (left + dx + 1).toFixed(1), cy: sky + dy + 1.6, r: (r * 0.84).toFixed(1), class: "crater lit" });
        });
        moon(right, sky, 62, 0.16, false);
        const half = (x: number, own: typeof list, value: number, big: boolean, what: string, which: string) => {
            svg(root, "text", { x: x.toFixed(1), y: 270, "text-anchor": "middle", class: big ? "moon-sum full" : "moon-sum" }, average(value));
            svg(root, "text", { x: x.toFixed(1), y: 296, "text-anchor": "middle" }, what);
            svg(root, "text", { x: x.toFixed(1), y: 316, "text-anchor": "middle", class: "note" }, which);
            const parts = byWho(own), shown = people.map((person, who) => ({ person, who, value: parts[who] })).filter(p => p.who < authors.length || p.value);
            const step = 96, from = x - step * (shown.length - 1) / 2;
            shown.forEach((p, k) => {
                const at = from + step * k;
                svg(root, "circle", { cx: (at - 34).toFixed(1), cy: 334, r: 5, fill: colors[p.who === people.length - 1 ? colors.length - 1 : p.who] });
                svg(root, "text", { x: (at - 25).toFixed(1), y: 339, class: "note" }, `${brief(p.person, 9)} ${average(p.value)}`);
            });
            this.hover(svg(root, "rect", { x: (x - 150).toFixed(1), y: 70, width: 300, height: 280, fill: "transparent", class: "column" }), [big ? "Ночі повного місяця" : "Звичайні ночі",
                ...(own.length ? [`У середньому ${word(value)}`, ...shown.map(p => `${p.person}: ${average(p.value)}`), `Таких ночей у даних: ${show(own.length)}`] : [OUTSIDE_TEXT])]);
        };
        half(left, lit, full, true, "за ніч у повний місяць", `${count(lit.length)}: повня й по ночі до та після`);
        half(right, dark, usual, false, "за звичайну ніч", `решта ${count(dark.length)} року`);
        const change = usual ? Math.round(100 * (full / usual - 1)) : 0;
        svg(root, "text", { x: cx, y: 150, "text-anchor": "middle", class: "moon-change" }, !lit.length ? "?" : !change ? "=" : `${change > 0 ? "+" : "−"}${Math.abs(change)}%`);
        svg(root, "text", { x: cx, y: 174, "text-anchor": "middle", class: "note" }, "у повний місяць");

        // кожна повня року
        const step = Math.min(90, (wide - 40) / Math.max(1, moons.length)), first = cx - step * (moons.length - 1) / 2;
        if (moons.length) svg(root, "text", { x: cx, y: 374, "text-anchor": "middle", class: "note" }, "Кожна повня року: світлі — ночі, коли писали більше, ніж звичайно");
        moons.forEach((one, i) => {
            const x = first + step * i, awake = one.mean > usual, at = new Date(one.day * 86400000), when = `${at.getUTCDate()}.${String(at.getUTCMonth() + 1).padStart(2, "0")}`;
            if (awake) svg(root, "circle", { cx: x.toFixed(1), cy: 398, r: 26, fill: glow(`small-moon-${i}`, [[0, "#f3dfa8", 0.42], [0.5, "#d9b872", 0.14], [1, "#d9b872", 0]]), class: "halo" });
            moon(x, 398, 11, 0.5, awake);
            svg(root, "text", { x: x.toFixed(1), y: 428, "text-anchor": "middle", class: awake ? "part golden" : "part dim" }, average(one.mean));
            svg(root, "text", { x: x.toFixed(1), y: 446, "text-anchor": "middle", class: "note" }, when);
            this.hover(svg(root, "rect", { x: (x - step / 2).toFixed(1), y: 382, width: step.toFixed(1), height: 70, fill: "transparent", class: "column" }), [`Повня в ніч на ${dayOf(one.day + 1)}`,
                ...one.nights.map(n => `${dayOf(n.day)}, від 18:00: ${show(n.total)}`), `У середньому ${word(one.mean)}, звичайно ${average(usual)}`]);
        });

        // чи не збіг: простими словами
        const tries = `${shifts.length} ${plural(shifts.length, "раз", "рази", "разів")}`;
        const verdict = svg(root, "text", { x: cx, y: 472, "text-anchor": "middle", class: "golden" }, !known ? "Поки не зрозуміло, чи це збіг" : real ? "Не схоже на збіг" : "Схоже на збіг");
        const how = !known ? `Замало ночей у даних, для перевірки потрібно хоча б ${MOON_NIGHTS}.`
            : `Перевірка: ми ${tries} позначали повнею інші ночі. ${stronger ? `У ${stronger} з них різниця вийшла така сама чи більша.` : "Жодного разу різниця не вийшла такою великою."}`;
        svg(root, "text", { x: cx, y: 492, "text-anchor": "middle", class: "note" }, how);
        if (known) this.hover(verdict, ["Чи не збіг це?", "Повню по черзі зсували на 3–26 ночей", `і щоразу рахували різницю з рештою ночей.`, `Таку саму чи більшу дали: ${stronger} з ${shifts.length}`,
            real ? "Тож справжня повня таки особлива." : "Тож така різниця буває й без повні."]);

        this.head(root, 26, !known || !lit.length ? "Чи діє на вас повний місяць" : real ? `У повний місяць пишете ${full > usual ? "більше" : "менше"}` + (change ? ` на ${Math.abs(change)}%` : "") : "Повний місяць на вас не діє");
        svg(root, "text", { x: cx, y: 50, "text-anchor": "middle" }, "Скільки ви пишете за ніч, з 18:00 до 05:00: у ночі повного місяця й у звичайні");
    }

    // ---------- Економічне диво ----------
    private miracle(parent: Element, messages: Message[], authors: string[]) {
        const { rates, byAuthor, growth, base, recessions, boom, monthly, known } = economy(messages, authors, this.year, this.bounds), show = (n: number) => n.toLocaleString("uk-UA");
        if (rates.filter(r => r !== null).length < 2 || base < 0) {
            html(parent, "div", "empty", `Для темпів зростання потрібно хоча б два місяці даних, у кожному щонайменше ${ECONOMY_DAYS} днів.`);
            return;
        }
        const [root, wide] = this.broad(parent, 500), left = 74, right = wide - 62, X = (m: number) => left + m * (right - left) / 11, step = (right - left) / 11;
        const index = (list: (number | null)[]) => { const from = list[base]; return list.map(r => r === null || !from ? null : 100 * r / from); };
        const own = index(rates), people = authors.map((_, a) => index(byAuthor[a]));
        const rate = (n: number) => n >= 10 ? show(Math.round(n)) : n.toFixed(1).replace(".", ",");
        const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(1).replace(".", ",").replace(",0", "");
        const months = (n: number) => `${n} ${plural(n, "місяць", "місяці", "місяців")}`;

        // тло: фабрики, що відбудовуються
        let works = "";
        for (let x = 8, k = 0; x < wide; x += 62 + 14 * noise(k, 171), k++) {
            const tall = 26 + 34 * noise(k, 172), top = 440 - tall;
            works += `M${x.toFixed(1)} 440V${top.toFixed(1)}l8 -9v9l8 -9v9l8 -9v9H${(x + 44).toFixed(1)}V440Z`;
            if (noise(k, 173) > 0.35) works += `M${(x + 30).toFixed(1)} ${top.toFixed(1)}v-30h5v30Z`;
        }
        svg(root, "path", { d: works, class: "factory" });

        // рецесії
        recessions.forEach(([from, to]) => {
            svg(root, "rect", { x: (X(from - 1) + 8).toFixed(1), y: 84, width: (X(to) - X(from - 1) - 16).toFixed(1), height: 320, rx: 8, class: "recession" });
            svg(root, "text", { x: ((X(from - 1) + X(to)) / 2).toFixed(1), y: 100, "text-anchor": "middle", class: "recession" }, "рецесія");
        });

        // індекс
        const values = [...own, ...people.flat()].filter((v): v is number => v !== null);
        const gap = Math.max(1, Math.max(...values) - Math.min(...values)), unit = [5, 10, 20, 25, 50, 100, 200, 500, 1000].find(u => gap / u <= 4) || 2000;
        const low = Math.floor(Math.min(...values) / unit) * unit, high = Math.ceil(Math.max(...values) / unit) * unit || unit, top = 112, bottom = 238;
        const Y = (v: number) => bottom - (v - low) / Math.max(1, high - low) * (bottom - top);
        svg(root, "text", { x: 16, y: 80, class: "note" }, `Індекс чату, ${MONTHS_LONG[base].toLowerCase()} = 100`);
        for (let v = low; v <= high; v += unit) {
            svg(root, "path", { d: `M${left - 16} ${Y(v).toFixed(1)}H${right + 16}`, class: v === 100 ? "grid hundred" : "grid" });
            svg(root, "text", { x: left - 24, y: (Y(v) + 5).toFixed(1), "text-anchor": "end", class: "note small" }, show(v));
        }
        const line = (list: (number | null)[]) => {
            let d = "", pen = false;
            list.forEach((v, m) => { if (v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${X(m).toFixed(1)} ${Y(v).toFixed(1)}`; pen = true; });
            return d;
        };
        if (authors.length > 1) people.forEach((list, a) => { if (list[base] !== null) svg(root, "path", { d: line(list), stroke: COLORS[a], class: "index-own" }); });
        svg(root, "path", { d: line(own), class: "index-glow" });
        svg(root, "path", { d: line(own), class: "index-line" });
        const last = own.reduce((at: number, v, m) => v === null ? at : m, base);
        own.forEach((v, m) => { if (v !== null) svg(root, "circle", { cx: X(m).toFixed(1), cy: Y(v).toFixed(1), r: 4.5, class: "index-dot" }); });
        svg(root, "text", { x: (X(last) + 10).toFixed(1), y: (Y(own[last] as number) + 6).toFixed(1), class: "index-end" }, show(Math.round(own[last] as number)));
        MONTHS.forEach((name, m) => svg(root, "text", { x: X(m).toFixed(1), y: 260, "text-anchor": "middle", class: rates[m] === null ? "note" : "" }, name));

        // темп до попереднього місяця
        const zero = 338, most = Math.max(1, ...growth.map(g => Math.abs(g || 0))), scale = 56 / most, bar = Math.min(34, step * 0.56);
        svg(root, "text", { x: 16, y: 286, class: "note" }, "Зростання за місяць, %");
        svg(root, "path", { d: `M${left - 16} ${zero}H${right + 16}`, class: "grid" });
        growth.forEach((g, m) => {
            if (g === null) return;
            const h = Math.max(2, Math.abs(g) * scale), up = g >= 0;
            svg(root, "rect", { x: (X(m) - bar / 2).toFixed(1), y: (up ? zero - h : zero).toFixed(1), width: bar.toFixed(1), height: h.toFixed(1), rx: 3, class: up ? "gain" : "loss" });
            svg(root, "text", { x: X(m).toFixed(1), y: (up ? zero - h - 6 : zero + h + 15).toFixed(1), "text-anchor": "middle", class: up ? "gain" : "loss" }, sign(g));
        });
        if (boom) {
            const [from, to] = boom, n = to - from + 1;
            svg(root, "path", { d: `M${(X(from) - bar / 2 - 4).toFixed(1)} 404v8H${(X(to) + bar / 2 + 4).toFixed(1)}v-8`, class: "boom" });
            svg(root, "text", { x: ((X(from) + X(to)) / 2).toFixed(1), y: 430, "text-anchor": "middle", class: "golden" }, `диво: ${months(n)} зростання поспіль`);
        }
        ["#000000", "#dd0000", "#ffce00"].forEach((color, k) => svg(root, "rect", { x: (16 + k * (wide - 32) / 3).toFixed(1), y: 440, width: ((wide - 32) / 3).toFixed(1), height: 3, fill: color, class: "stripe" }));

        // підказки місяців
        MONTHS_LONG.forEach((name, m) => {
            const lines = rates[m] === null ? [name, known[m] ? `Відомо лише ${known[m]} ${plural(known[m], "день", "дні", "днів")}, у ряд місяць не входить` : OUTSIDE_TEXT]
                : [name, `Повідомлень за день: ${rate(rates[m] as number)}`, ...authors.map((who, a) => `${who}: ${rate(byAuthor[a][m] as number)}`),
                    ...(growth[m] !== null ? [`До попереднього місяця: ${sign(growth[m] as number)}%`] : []), `Індекс: ${show(Math.round(own[m] as number))}`,
                    ...(known[m] < new Date(Date.UTC(this.year, m + 1, 0)).getUTCDate() ? [`Відомо днів: ${known[m]}`] : [])];
            this.hover(svg(root, "rect", { x: (X(m) - step / 2).toFixed(1), y: 84, width: step.toFixed(1), height: 350, fill: "transparent", class: "column" }), lines);
        });

        const grow = boom ? boom[1] - boom[0] + 1 : 0, end = own[last] as number;
        this.head(root, 26, boom ? `Wirtschaftswunder: ${MONTHS_LONG[boom[0]].toLowerCase()} – ${MONTHS_LONG[boom[1]].toLowerCase()}, ${months(grow)} зростання`
            : growth.some(g => g !== null && g > 0) ? "Економічного дива поки не було: зростання не трималося двох місяців" : "Економічного дива поки не було");
        this.notes(root, 50, [`Індекс ${MONTHS_OF[last]} ${show(Math.round(end))} (${MONTHS_LONG[base].toLowerCase()} = 100)` + (monthly !== null ? `, у середньому ${sign(monthly)}% за місяць` : "")
            + `. ${recessions.length ? `Рецесій: ${recessions.length}` : "Рецесій не було"}`]);
        this.notes(root, 466, ["«ВВП чату» — повідомлень за день у середньому за місяць, тож короткий лютий чи неповний місяць не виглядає спадом.",
            "Рецесія — два й більше місяців спаду поспіль (у макроекономіці — два квартали)." + (authors.length > 1 ? " Тонкі лінії — індекс кожного." : "")]);
    }

    // ---------- Маскрюг ----------
    private stein(parent: Element, _messages: Message[], authors: string[]) {
        const { by, months, tops, year } = mugs(_messages, authors), show = (n: number) => n.toLocaleString("uk-UA"), percent = (p: number) => Math.round(100 * p) + "%";
        if (year.total < FEW_POURS) { html(parent, "div", "empty", `За цей рік замало повідомлень, щоб наливати: потрібно щонайменше ${FEW_POURS}.`); return; }
        const [root, wide] = this.broad(parent, 500), beer = (p: Pour) => p.total ? 1 - p.foam / p.total : 0, yearly = beer(year);
        const words = (n: number) => `${show(n)} ${plural(n, "повідомлення", "повідомлення", "повідомлень")}`;

        // баварська гірлянда з ромбів
        let cord = "", blue = "", white = "";
        for (let x = 0; x <= wide; x += 10) cord += `${x ? "L" : "M"}${x} ${(70 + 16 * Math.sin(Math.PI * (x % 300) / 300)).toFixed(1)}`;
        for (let x = 10, k = 0; x < wide; x += 18, k++) {
            const y = 70 + 16 * Math.sin(Math.PI * (x % 300) / 300), rhomb = `M${x} ${y.toFixed(1)}l6 9l-6 9l-6 -9Z`;
            if (k % 2) white += rhomb; else blue += rhomb;
        }
        svg(root, "path", { d: cord, class: "bunting-cord" });
        svg(root, "path", { d: blue, class: "rhomb blue" });
        svg(root, "path", { d: white, class: "rhomb white" });

        /** Кухоль Maß: пиво знизу, піна до вінець і трохи вище. level — частка пива, line — риска (або null). */
        const mug = (id: string, x: number, top: number, w: number, h: number, level: number, line: number | null, short: boolean) => {
            const bottom = top + h, surface = bottom - h * 0.93 * level;
            svg(root, "path", { d: `M${(x + w).toFixed(1)} ${(top + h * 0.2).toFixed(1)}C${(x + w * 1.45).toFixed(1)} ${(top + h * 0.2).toFixed(1)} ${(x + w * 1.45).toFixed(1)} ${(top + h * 0.72).toFixed(1)} ${(x + w).toFixed(1)} ${(top + h * 0.72).toFixed(1)}`, "stroke-width": (w * 0.11).toFixed(1), class: "mug-handle" });
            const paint = this.fade(root, id, surface, bottom, [[0, "#ffd45c", 1], [0.6, "#f2a72e", 1], [1, "#c97a17", 1]]);
            if (level > 0) svg(root, "rect", { x: (x + 2).toFixed(1), y: surface.toFixed(1), width: (w - 4).toFixed(1), height: (bottom - surface - 2).toFixed(1), fill: paint });
            svg(root, "rect", { x: (x + 2).toFixed(1), y: (top + 3).toFixed(1), width: (w - 4).toFixed(1), height: Math.max(0, surface - top - 3).toFixed(1), class: "mug-foam" });
            [[0.2, 2, 0.14], [0.5, -2, 0.17], [0.82, 2, 0.13]].forEach(([at, dy, r]) => svg(root, "circle", { cx: (x + w * at).toFixed(1), cy: (top + dy).toFixed(1), r: (w * r).toFixed(1), class: "mug-foam" }));
            let bubbles = "";
            for (let k = 0; k < Math.round(12 * level * w / 60); k++) bubbles += `M${(x + w * (0.12 + 0.76 * noise(k, x))).toFixed(1)} ${(surface + 6 + (bottom - surface - 10) * noise(k, x + 1)).toFixed(1)}h0`;
            if (bubbles) svg(root, "path", { d: bubbles, class: "mug-bubbles" });
            let dimples = "";
            for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
                const cx = x + w * (0.22 + c * 0.28), cy = top + h * (0.25 + r * 0.19), rx = w * 0.1, ry = h * 0.07;
                dimples += `M${(cx - rx).toFixed(1)} ${cy.toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(2 * rx).toFixed(1)} 0a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(-2 * rx).toFixed(1)} 0`;
            }
            svg(root, "path", { d: dimples, class: "dimples" });
            svg(root, "rect", { x: x.toFixed(1), y: top.toFixed(1), width: w.toFixed(1), height: h.toFixed(1), rx: (w * 0.06).toFixed(1), class: "mug-glass" });
            if (line !== null) { const y = bottom - h * 0.93 * line; svg(root, "path", { d: `M${(x - 6).toFixed(1)} ${y.toFixed(1)}H${(x + w + 6).toFixed(1)}`, class: short ? "schank short" : "schank" }); }
            return { surface, bottom };
        };

        // ліворуч: великий кухоль кожного
        const zone = Math.min(340, wide * 0.38), big = 92, tall = 196, top = 142;
        authors.forEach((name, i) => {
            const cx = authors.length > 1 ? zone / 2 + (i ? 78 : -78) : zone / 2, x = cx - big / 2 - 8, p = by[i], enough = p.total >= FEW_POURS;
            const { surface, bottom } = mug(`stein-big-${i}`, x, top, big, tall, enough ? beer(p) : 0, null, false);
            if (enough) {
                if (surface - top > 34) svg(root, "text", { x: (x + big / 2).toFixed(1), y: ((top + surface) / 2 + 6).toFixed(1), "text-anchor": "middle", class: "foam-share" }, `піна ${percent(1 - beer(p))}`);
                if (bottom - surface > 34) svg(root, "text", { x: (x + big / 2).toFixed(1), y: ((surface + bottom) / 2 + 6).toFixed(1), "text-anchor": "middle", class: "beer-share" }, `пиво ${percent(beer(p))}`);
            }
            svg(root, "text", { x: (x + big / 2).toFixed(1), y: top + tall + 32, "text-anchor": "middle", class: "label", style: `fill: ${SHORES[i][0]}` }, brief(name, 14));
            this.hover(svg(root, "rect", { x: (x - 10).toFixed(1), y: top - 20, width: big + 50, height: tall + 60, fill: "transparent", class: "column" }), [name,
                ...(enough ? [`Пиво: ${words(p.total - p.foam)} (${percent(beer(p))})`, `Піна: ${words(p.foam)} (${percent(1 - beer(p))})`, ...(tops[i].length ? [`Найчастіша піна: ${tops[i].join(", ")}`] : [])]
                    : [`Замало повідомлень: ${show(p.total)} із ${FEW_POURS} потрібних`])]);
        });

        // праворуч: кухоль на місяць і риска року
        const from = zone + 20, cell = (wide - 20 - from) / 6, w = Math.min(46, cell * 0.5), h = 84;
        svg(root, "text", { x: (from + cell * 3).toFixed(1), y: 116, "text-anchor": "middle", class: "note" }, `Риска — ${percent(yearly)} пива, як за весь рік. Червоне — «недолитий» місяць`);
        months.forEach((p, m) => {
            const x = from + (m % 6) * cell + (cell - w) / 2 - 4, y = 138 + Math.floor(m / 6) * 150, enough = p.total >= FEW_POURS, level = beer(p), short = enough && level < yearly - 0.01;
            mug(`stein-${m}`, x, y, w, h, enough ? level : 0, enough ? yearly : null, short);
            svg(root, "text", { x: (x + w / 2).toFixed(1), y: y + h + 22, "text-anchor": "middle" }, MONTHS[m]);
            svg(root, "text", { x: (x + w / 2).toFixed(1), y: y + h + 40, "text-anchor": "middle", class: short ? "undersized" : "note" }, enough ? percent(level) : p.total ? "мало" : "—");
            this.hover(svg(root, "rect", { x: (x - 8).toFixed(1), y: y - 14, width: (w + 30).toFixed(1), height: h + 60, fill: "transparent", class: "column" }), [MONTHS_LONG[m],
                ...(enough ? [`Пива: ${percent(level)}, піни: ${percent(1 - level)}`, `Повідомлень: ${show(p.total)}`, short ? "Нижче риски: «недолитий»" : "Не нижче риски"]
                    : p.total ? [`Замало повідомлень: ${show(p.total)} із ${FEW_POURS} потрібних`] : [OUTSIDE_TEXT])]);
        });

        // заголовок
        const ok = by.map(p => p.total >= FEW_POURS), counted = months.map((p, m) => ({ m, level: beer(p) })).filter(({ m }) => months[m].total >= FEW_POURS);
        const fullest = counted.reduce((a, b) => b.level > a.level ? b : a, counted[0]), frothy = counted.reduce((a, b) => b.level < a.level ? b : a, counted[0]);
        const more = by.length > 1 && ok[0] && ok[1] ? (beer(by[0]) < beer(by[1]) ? 0 : 1) : ok[0] ? 0 : 1;
        this.head(root, 26, authors.length < 2 || !ok[0] || !ok[1] ? `Піна в повідомленнях: ${percent(1 - beer(by[more] || year))}`
            : differs(by[0], by[1]) ? `Найбільше піни: ${brief(authors[more])}, ${percent(1 - beer(by[more]))} повідомлень` : `Піни у вас майже порівну: ${percent(1 - beer(by[0]))} і ${percent(1 - beer(by[1]))}`);
        if (counted.length > 1) this.notes(root, 50, [`Найповніший кухоль — ${MONTHS_LONG[fullest.m].toLowerCase()} (${percent(fullest.level)} пива), найбільше піни — ${MONTHS_LONG[frothy.m].toLowerCase()}`]);
        this.notes(root, 466, ["Піна: стікери, GIF, лише емодзі, сміх і відповіді з одного-двох слів без запитання. Пиво: решта, разом із голосовими й фото.",
            "Мова не має значення: рахуються слова, тож «да», «так», «ок» і «ага» — по одному слову. Переслане не рахується."]);
    }

    // ---------- Кельнський собор ----------
    private dom(parent: Element, _messages: Message[], authors: string[]) {
        const { towers, equal } = cathedral(_messages, authors), show = (n: number) => n.toLocaleString("uk-UA");
        if (!towers.some(t => t.written)) { html(parent, "div", "empty", "За цей рік немає текстових повідомлень, тож і словника немає."); return; }
        const [root, wide] = this.broad(parent, 500), most = Math.max(...towers.map(t => t.size)), base = 406, high = 200, W = 68, zone = Math.min(420, wide * 0.46), mid = zone / 2;
        const LOCATIVE = ["січні", "лютому", "березні", "квітні", "травні", "червні", "липні", "серпні", "вересні", "жовтні", "листопаді", "грудні"];
        const words = (n: number) => `${show(n)} ${plural(n, "слово", "слова", "слів")}`;
        const lastMonth = _messages.reduce((at, m) => authors.includes(m.author) && m.text && !m.forwarded ? Math.max(at, new Date(m.day * 86400000).getUTCMonth()) : at, -1);
        const xs = towers.length > 1 ? [mid - 66, mid + 66] : [mid];
        this.farStars(root, 300);

        // середина фасаду: портал, стрільчасте вікно, щипець
        if (towers.length > 1) {
            svg(root, "path", { d: `M${mid - 32} ${base}V${base - 136}L${mid} ${base - 188}L${mid + 32} ${base - 136}V${base}Z`, class: "dom-nave" });
            svg(root, "path", { d: `M${mid - 20} ${base}V${base - 40}a20 26 0 0 1 40 0V${base}Z`, class: "dom-door" });
            svg(root, "path", { d: `M${mid - 18} ${base - 62}V${base - 108}a18 28 0 0 1 36 0V${base - 62}Z`, class: "dom-window" });
            svg(root, "path", { d: `M${mid - 6} ${base - 62}V${base - 112}M${mid + 6} ${base - 62}V${base - 112}`, class: "dom-tracery" });
        }
        towers.forEach((t, i) => {
            const cx = xs[i]; let y = base, labelled = base + 20;
            t.added.forEach((n, m) => {
                if (!n) return;
                const h = high * n / most, top = y - h;
                svg(root, "rect", { x: cx - W / 2, y: top.toFixed(1), width: W, height: h.toFixed(1), class: m % 2 ? "dom-stone odd" : "dom-stone" });
                if (h > 16) [-15, 15].forEach(dx => svg(root, "path", { d: `M${cx + dx - 5} ${(y - 4).toFixed(1)}V${(top + Math.min(8, h * 0.3)).toFixed(1)}a5 6 0 0 1 10 0V${(y - 4).toFixed(1)}Z`, class: "dom-window" }));
                if (h > 9 && labelled - (y - h / 2) >= 15 && (labelled = y - h / 2)) svg(root, "text", { x: i || towers.length === 1 ? cx + W / 2 + 8 : cx - W / 2 - 8, y: (y - h / 2 + 5).toFixed(1), "text-anchor": i || towers.length === 1 ? "start" : "end", class: "note small" }, MONTHS[m]);
                const total = t.added.slice(0, m + 1).reduce((a, b) => a + b, 0);
                this.hover(svg(root, "rect", { x: cx - W / 2, y: top.toFixed(1), width: W, height: Math.max(3, h).toFixed(1), fill: "transparent", class: "column" }), [`${MONTHS_LONG[m]}: ${authors[i]}`, `Нових слів: ${show(n)}`, `Різних слів на кінець місяця: ${show(total)}`]);
                y = top;
            });
            // ажурний шпиль із вежками по кутах
            [-1, 1].forEach(side => svg(root, "path", { d: `M${cx + side * (W / 2 + 1) - 4} ${y.toFixed(1)}l4 -30l4 30Z`, class: "dom-pinnacle" }));
            svg(root, "rect", { x: cx - 22, y: (y - 24).toFixed(1), width: 44, height: 24, class: "dom-stone" });
            const top = y - 24, spire = 72;
            svg(root, "path", { d: `M${cx - 22} ${top.toFixed(1)}L${cx} ${(top - spire).toFixed(1)}L${cx + 22} ${top.toFixed(1)}Z`, class: "dom-spire" });
            let crockets = "";
            for (let k = 1; k < 6; k++) { const q = k / 6, yy = top - spire * q, xx = 22 * (1 - q); crockets += `M${(cx - xx).toFixed(1)} ${yy.toFixed(1)}l-4 -3M${(cx + xx).toFixed(1)} ${yy.toFixed(1)}l4 -3`; }
            svg(root, "path", { d: crockets, class: "dom-crockets" });
            svg(root, "text", { x: cx, y: (top - spire - 12).toFixed(1), "text-anchor": "middle", class: "dom-size", style: `fill: ${SHORES[i][0]}` }, show(t.size));
            svg(root, "text", { x: cx, y: base + 24, "text-anchor": "middle", class: "label", style: `fill: ${SHORES[i][0]}` }, brief(authors[i], 14));
            this.hover(svg(root, "rect", { x: cx - W / 2, y: (top - spire - 34).toFixed(1), width: W, height: spire + 58, fill: "transparent", class: "column" }), [authors[i],
                `Різних слів за рік: ${show(t.size)}`, `Слів написано: ${show(t.written)}`, ...(equal ? [`На перших ${words(equal)}: ${show(t.atEqual)} різних`] : [])]);
        });
        // середньовічний кран на вежі того, у кого в останньому місяці нових слів більше
        if (lastMonth >= 0) {
            const who = towers.reduce((best, t, i) => t.added[lastMonth] > towers[best].added[lastMonth] ? i : best, 0), cx = xs[who], dir = who || towers.length === 1 ? 1 : -1;
            const top = base - high * towers[who].size / most - 24;
            svg(root, "path", { d: `M${cx + dir * 16} ${top.toFixed(1)}v-52M${cx - dir * 6} ${(top - 49).toFixed(1)}h${dir * 96}M${cx + dir * 16} ${(top - 52).toFixed(1)}L${cx + dir * 84} ${(top - 49).toFixed(1)}M${cx + dir * 88} ${(top - 49).toFixed(1)}v34`, class: "dom-crane" });
            svg(root, "rect", { x: cx + dir * 88 - 6, y: (top - 16).toFixed(1), width: 12, height: 9, class: "dom-load" });
        }

        // праворуч: як росте словник із кожним написаним словом
        const left = Math.max(zone + 50, wide * 0.5), right = wide - 36, low = 380, ceiling = 124, reach = Math.max(...towers.map(t => t.written)), roof = most * 1.08;
        const px = (n: number) => left + n / Math.max(1, reach) * (right - left), py = (v: number) => low - v / Math.max(1, roof) * (low - ceiling);
        svg(root, "path", { d: `M${left} ${ceiling - 6}V${low}H${right}`, class: "grid" });
        svg(root, "text", { x: left, y: ceiling - 16, class: "note" }, "Різних слів");
        svg(root, "text", { x: right, y: low + 42, "text-anchor": "end", class: "note" }, "слів написано");
        ticks(reach, 4).forEach(v => { if (v) svg(root, "text", { x: px(v).toFixed(1), y: low + 20, "text-anchor": "middle", class: "note small" }, show(v)); });
        ticks(roof, 4).forEach(v => { if (v) svg(root, "text", { x: left - 8, y: (py(v) + 5).toFixed(1), "text-anchor": "end", class: "note small" }, show(v)); });
        towers.forEach((t, i) => { if (t.curve.length) svg(root, "path", { d: "M" + [[0, 0], ...t.curve].map(([n, v]) => `${px(n).toFixed(1)} ${py(v).toFixed(1)}`).join("L"), stroke: COLORS[i], class: "dom-curve" }); });
        if (equal) {
            svg(root, "path", { d: `M${px(equal).toFixed(1)} ${low}V${ceiling}`, class: "dom-equal" });
            svg(root, "text", { x: (px(equal) - 8).toFixed(1), y: low - 10, "text-anchor": "end", class: "golden" }, `на перших ${words(equal)} кожного`);
            towers.forEach((t, i) => {
                const up = t.atEqual >= towers[1 - i].atEqual;
                svg(root, "circle", { cx: px(equal).toFixed(1), cy: py(t.atEqual).toFixed(1), r: 5.5, fill: SHORES[i][0] });
                svg(root, "text", { x: (px(equal) + (up ? -10 : 10)).toFixed(1), y: (py(t.atEqual) + (up ? -9 : 22)).toFixed(1), "text-anchor": up ? "end" : "start", class: "dom-mark", style: `fill: ${SHORES[i][0]}` }, show(t.atEqual));
            });
        }
        svg(root, "text", { x: left, y: low + 42, class: "note small" }, "Що більше написано, то рідше нові слова");

        // заголовок
        const rich = towers.length > 1 && towers[1].atEqual > towers[0].atEqual ? 1 : 0, gain = equal ? towers[rich].atEqual / Math.max(1, towers[1 - rich].atEqual) - 1 : 0;
        this.head(root, 26, towers.length < 2 ? `Словник за рік: ${words(towers[0].size)}`
            : !equal ? `Різних слів за рік: ${show(towers[0].size)} і ${show(towers[1].size)}`
            : gain < 0.02 ? `Словники майже однакові: ${show(towers[0].atEqual)} і ${show(towers[1].atEqual)} на ${words(equal)}`
            : `Багатший словник: ${brief(authors[rich])}, +${Math.round(100 * gain)}% на тому самому обсязі`);
        this.notes(root, 50, [(towers.length > 1 ? `Різних слів за рік: ${authors.map((a, i) => `${brief(a)} ${show(towers[i].size)} із ${show(towers[i].written)}`).join(", ")} написаних` : `Написано ${words(towers[0].written)}`)
            + (lastMonth >= 0 ? `. У ${LOCATIVE[lastMonth]} нових ще ${towers.map(t => show(t.added[lastMonth])).join(" і ")}` : "")
            + (towers.length > 1 && !equal ? `. Для чесного порівняння потрібно щонайменше ${words(FEW_WORDS)} у кожного` : "")]);
        this.notes(root, 466, ["Вежа росте поверхами: поверх — нові для людини слова цього місяця. Кран — у кого в останньому місяці нових слів більше.",
            "Слово — будь-яка форма українською чи російською: «кава» й «каву», «так» і «да» рахуються окремо. Переслане не рахується."]);
    }

    // ---------- Зілля довгої розмови ----------
    private brewing(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const { potions, best, total, long, usual, size } = cellar(this.messages, authors, this.year), show = (n: number) => n.toLocaleString("uk-UA");
        if (total < FEW_BREWS || !long) { html(parent, "div", "empty", "За цей рік замало розмов, щоб варити зілля."); return; }
        const [root, wide] = this.broad(parent, 500), left = 88, shelf = 324, neck = 126, step = (wide - left - 10) / potions.length, half = Math.min(36, step * 0.36);
        const percent = (share: number) => Math.round(100 * share) + "%", talks = (n: number) => `${show(n)} ${plural(n, "розмова", "розмови", "розмов")}`, enough = (p: Potion) => p.total >= FEW_BREWS;
        const list = [...potions].sort((a, b) => Number(enough(b)) - Number(enough(a)) || (enough(a) ? b.share - a.share : b.total - a.total));
        const tall = Math.min(1, 1.12 * Math.max(usual, ...list.filter(enough).map(p => p.share))), yOf = (share: number) => shelf - (shelf - neck - 26) * share / tall;

        // сушені трави під стелею, лише для краси
        svg(root, "rect", { x: -3000, y: 62, width: 9000, height: 6, class: "beam-wood" });
        for (let x = 40, k = 0; x < wide - 20; x += 84 + 24 * noise(k, 161), k++) {
            let herb = "";
            for (let j = -4; j < 5; j++) herb += `M${x.toFixed(1)} 72Q${(x + j * 1.8).toFixed(1)} 82 ${(x + j * 3.6).toFixed(1)} ${(95 - Math.abs(j) + 6 * noise(k, 162)).toFixed(1)}`;
            svg(root, "path", { d: herb, stroke: ["#5f7044", "#7d7a45", "#6b584a", "#83546a"][k % 4], class: "herb" });
            svg(root, "rect", { x: (x - 3.5).toFixed(1), y: 67, width: 7, height: 6, rx: 1.5, class: "twine" });
        }
        svg(root, "rect", { x: 14, y: shelf, width: wide - 28, height: 11, rx: 2, class: "shelf" });
        svg(root, "rect", { x: 14, y: shelf + 11, width: wide - 28, height: 5, class: "shelf under" });

        const glow = (id: string, color: string, strength: number) => {
            const light = svg(svg(root, "defs"), "radialGradient", { id });
            [[0, strength], [1, 0]].forEach(([offset, opacity]) => svg(light, "stop", { offset, "stop-color": color, "stop-opacity": opacity }));
            return `url(#${id})`;
        };
        const middle = (i: number) => left + step * (i + 0.5);
        list.forEach((p, i) => {
            const [name, , color, sign] = POTIONS[p.what[0]], x = middle(i), known = enough(p), y = yOf(p.share), depth = shelf - y, round = Math.min(12, depth);
            svg(root, "ellipse", { cx: x.toFixed(1), cy: shelf - 60, rx: (step * 0.72).toFixed(1), ry: 110, fill: glow("brew-light" + i, color, known ? 0.32 : 0.08) });
            const [a, b] = [x - half, x + half].map(v => v.toFixed(1));
            if (known && p.long) {
                svg(root, "path", { d: `M${a} ${y.toFixed(1)}V${(shelf - round).toFixed(1)}Q${a} ${shelf} ${(x - half + round).toFixed(1)} ${shelf}H${(x + half - round).toFixed(1)}Q${b} ${shelf} ${b} ${(shelf - round).toFixed(1)}V${y.toFixed(1)}Z`,
                    fill: this.fade(root, "brew" + i, y, shelf, [[0, color, 1], [1, color, 0.62]]), class: "liquid" });
                svg(root, "ellipse", { cx: x.toFixed(1), cy: y.toFixed(1), rx: half.toFixed(1), ry: 3.4, class: "liquid top" });
                let drops = "";
                for (let k = 0; k < 7; k++) drops += `M${(x + (half - 7) * (2 * noise(9 * i + k, 163) - 1)).toFixed(1)} ${(y + 8 + Math.max(0, depth - 16) * noise(9 * i + k, 164)).toFixed(1)}h0`;
                if (depth > 20) svg(root, "path", { d: drops, class: "fizz" });
            }
            svg(root, "path", { d: `M${a} ${shelf - 12}Q${a} ${shelf} ${(x - half + 12).toFixed(1)} ${shelf}H${(x + half - 12).toFixed(1)}Q${b} ${shelf} ${b} ${shelf - 12}V${neck + 20}Q${b} ${neck + 4} ${(x + 11).toFixed(1)} ${neck - 2}V${neck - 14}H${(x - 11).toFixed(1)}V${neck - 2}Q${a} ${neck + 4} ${a} ${neck + 20}Z`, class: "flask" });
            svg(root, "path", { d: `M${(x - half + 7).toFixed(1)} ${neck + 24}V${shelf - 18}`, class: "flask-shine" });
            svg(root, "rect", { x: (x - 9).toFixed(1), y: neck - 24, width: 18, height: 13, rx: 3, class: "cork" });
            svg(root, "path", { d: sign, transform: `translate(${x.toFixed(1)} ${shelf - 19})`, class: "sigil" });
            const over = y - 8 > yOf(usual) - 4 && y - 24 < yOf(usual) + 4 ? yOf(usual) - 7 : y - 8;          // пунктир не має перекреслювати число
            svg(root, "text", { x: x.toFixed(1), y: (known ? Math.max(neck + 18, over) : shelf - 48).toFixed(1), "text-anchor": "middle", class: "dose" }, known ? percent(p.share) : "?");
            svg(root, "text", { x: x.toFixed(1), y: shelf + 36, "text-anchor": "middle", class: "brew-name" }, name);
            svg(root, "text", { x: x.toFixed(1), y: shelf + 54, "text-anchor": "middle", class: "note small" }, talks(p.total));
        });
        const line = yOf(usual).toFixed(1);
        svg(root, "line", { x1: left - 6, x2: wide - 14, y1: line, y2: line, class: "usual-brew" });
        ["звичайно", percent(usual)].forEach((text, i) => svg(root, "text", { x: 14, y: (yOf(usual) - 4 + 18 * i).toFixed(1), class: "note golden" }, text));
        list.forEach((p, i) => this.hover(svg(root, "rect", { x: (middle(i) - step / 2).toFixed(1), y: neck - 26, width: step.toFixed(1), height: shelf - neck + 84, fill: "transparent", class: "column" }), [
            POTIONS[p.what[0]][0], `Починали так: ${talks(p.total)}`, `Довгих серед них: ${show(p.long)}` + (enough(p) ? ` (${percent(p.share)})` : ""),
            !enough(p) ? `Замало для висновку, треба хоча б ${FEW_BREWS}` : p.sure >= BREW_SURE ? "Довгі тут частіші, ніж зазвичай" : p.sure <= -BREW_SURE ? "Довгі тут рідші, ніж зазвичай" : "Різниця може бути випадковою"]));

        // казан із найміцнішою парою
        const kx = wide / 2 - 166, ky = 418, tones = best ? best.what.map(w => POTIONS[w][2]) : ["#5b5148", "#5b5148"];
        svg(root, "ellipse", { cx: kx, cy: ky + 14, rx: 130, ry: 62, fill: glow("hearth", "#ff9a2e", best ? 0.5 : 0.15) });
        if (best) [0, 1].forEach(tone => {
            let fire = "";
            for (let k = tone; k < 9; k += 2) { const x = kx - 36 + 9 * k, h = 12 + 9 * noise(k, 165); fire += `M${x - 6} 458Q${x - 5} ${(458 - h * 0.5).toFixed(1)} ${x + 1} ${(458 - h).toFixed(1)}Q${x + 7} ${(458 - h * 0.4).toFixed(1)} ${x + 6} 458Z`; }
            svg(root, "path", { d: fire, class: tone ? "flame hot" : "flame" });
        });
        svg(root, "path", { d: `M${kx - 50} ${ky - 26}Q${kx - 62} ${ky + 28} ${kx} ${ky + 30}Q${kx + 62} ${ky + 28} ${kx + 50} ${ky - 26}Z`, class: "kettle" });
        svg(root, "ellipse", { cx: kx, cy: ky - 26, rx: 54, ry: 9.5, class: "kettle rim" });
        const blend = svg(svg(root, "defs"), "linearGradient", { id: "blend" });
        tones.forEach((color, offset) => svg(blend, "stop", { offset, "stop-color": color }));
        svg(root, "ellipse", { cx: kx, cy: ky - 26, rx: 47, ry: 6.5, fill: "url(#blend)" });
        if (best) svg(root, "path", { d: `M${kx - 24} ${ky - 27}h0M${kx - 4} ${ky - 25}h0M${kx + 14} ${ky - 28}h0M${kx + 29} ${ky - 26}h0`, class: "fizz big" });
        const tx = kx + 78, names = best ? best.what.map(w => POTIONS[w][0]) : [];
        svg(root, "text", { x: tx, y: 400, class: "golden" }, best ? "Найміцніше зілля" : "Казан порожній");
        svg(root, "text", { x: tx, y: 427, class: "recipe" }, best ? `${names[0]} + ${names[1] === "GIF" ? names[1] : names[1].toLowerCase()}` : "Жодна пара не діє напевно");
        svg(root, "text", { x: tx, y: 450, class: "note" }, best ? `Довгими виходять ${percent(best.share)} таких розмов, варили ${show(best.total)} ${plural(best.total, "раз", "рази", "разів")}` : "Різниця не більша за випадкову");
        if (best) this.hover(svg(root, "rect", { x: kx - 62, y: ky - 40, width: 124, height: 84, fill: "transparent", class: "hit" }), [`${names[0]} + ${names[1].toLowerCase()}`, `Починали так: ${talks(best.total)}`, `Довгих серед них: ${show(best.long)} (${percent(best.share)})`, `Звичайно: ${percent(usual)}`]);
        if (wide > 1000) this.herbalist(root, wide);

        const leader = list.find(p => enough(p) && p.sure >= BREW_SURE);
        this.head(root, 26, leader ? `Найчастіше довгою стає розмова, що почалася ${POTIONS[leader.what[0]][1]}` : "Довга розмова може початися з чого завгодно");
        svg(root, "text", { x: wide / 2, y: 50, "text-anchor": "middle" }, `Довга — від ${show(size)} ${plural(size, "повідомлення", "повідомлень", "повідомлень")}, такою була приблизно кожна третя за рік`);
        this.notes(root, 478, ["Флакон — як почалася розмова: що вище зілля, то частіше вона виходила довгою. Це зв'язок, а не чари."]);
    }

    /** Свічки, книга, ступка й колба з боків, лише для краси. */
    private herbalist(root: SVGElement, wide: number) {
        [[70, 46], [102, 28]].forEach(([x, h], i) => {
            const light = svg(svg(root, "defs"), "radialGradient", { id: "candle" + i });
            [[0, 0.45], [1, 0]].forEach(([offset, opacity]) => svg(light, "stop", { offset, "stop-color": "#ffc861", "stop-opacity": opacity }));
            svg(root, "circle", { cx: x, cy: 446 - h, r: 52, fill: `url(#candle${i})` });
            svg(root, "rect", { x: x - 9, y: 458 - h, width: 18, height: h, rx: 3, class: "tallow" });
            svg(root, "path", { d: `M${x} ${458 - h}v-5`, class: "wick" });
            svg(root, "path", { d: `M${x} ${434 - h}q8 13 0 20q-8 -8 0 -20Z`, class: "flame hot" });
        });
        svg(root, "path", { d: "M134 458L139 443H222L227 458Z", class: "tome" });
        svg(root, "path", { d: "M139 443H222L217 434H144Z", class: "tome pages" });
        const x = wide - 150;
        svg(root, "path", { d: `M${x} 422H${x + 72}Q${x + 70} 457 ${x + 50} 458H${x + 22}Q${x + 2} 457 ${x} 422Z`, class: "mortar" });
        svg(root, "ellipse", { cx: x + 36, cy: 422, rx: 36, ry: 6, class: "mortar inside" });
        svg(root, "path", { d: `M${x + 40} 421L${x + 62} 386`, class: "pestle" });
        svg(root, "circle", { cx: x + 112, cy: 436, r: 22, class: "retort" });
        svg(root, "path", { d: `M${x + 106} 414V396M${x + 118} 414V396M${x + 103} 396H${x + 121}`, class: "flask" });
    }

    // ---------- Бестіарій ----------
    private bestiary(parent: Element, _messages: Message[], authors: string[]) {
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return; }
        const list = bestiary(this.messages, authors, this.year).sort((a, b) => b.count - a.count), show = (n: number) => n.toLocaleString("uk-UA");
        if (!list[0].count) { html(parent, "div", "empty", "За цей рік жодна істота не з'явилася: замало повідомлень."); return; }
        const height = 540, [root, wide] = this.broad(parent, height), top = 96, row = 196, cell = (wide - 40) / 3, mid = wide / 2;
        svg(root, "rect", { x: 0, y: 0, width: wide, height, rx: 10, class: "bestiary-page" });
        svg(root, "rect", { x: 7, y: 7, width: wide - 14, height: height - 14, rx: 6, class: "bestiary-edge" });
        svg(root, "line", { x1: 40, x2: wide - 40, y1: top + row, y2: top + row, class: "beast-rule" });
        svg(root, "text", { x: mid, y: 36, "text-anchor": "middle", class: "beast title" }, `Найчастіше у вашому чаті з'являється ${BEAST_CARDS[list[0].beast][0]}`);
        svg(root, "text", { x: mid, y: 60, "text-anchor": "middle", class: "beast sub" }, "Шість істот, яких видно лише в даних: кожна — звичка з часу, типу чи довжини повідомлень");
        svg(root, "text", { x: mid, y: 82, "text-anchor": "middle", class: "beast quote" }, BEAST_QUOTE);
        const silence = (s: number) => { const h = Math.round(s / 3600), d = Math.floor(h / 24); return h < 48 ? `${h} год` : `${d} ${plural(d, "доба", "доби", "діб")}`; };
        const record = (s: Sighting): string => !s.count ? "Цього року не з'являлася"
            : s.beast === "flood" ? `Рекорд: ${s.record} поспіль`
            : s.beast === "night" ? `Найбільше за одну ніч: ${show(s.record)}`
            : s.beast === "echo" ? `Рекорд: ланцюжок із ${s.record} ${ECHO_KINDS[s.kind] || "повідомлень"}`
            : s.beast === "long" ? (s.record ? `Найдовше голосове: ${length(s.record)}` : `Найдовший текст: ${show(s.chars)} знаків`)
            : s.beast === "wake" ? `Найдовша тиша: ${silence(s.record)}` : `Востаннє: ${dayOf(s.last)}`;
        const lines = (text: string, per: number) => text.split(" ").reduce((all: string[], word) => {
            const last = all.length - 1;
            if (last >= 0 && [...`${all[last]} ${word}`].length <= per) all[last] += " " + word; else all.push(word);
            return all;
        }, []);
        list.forEach((s, i) => {
            const [name, what, more] = BEAST_CARDS[s.beast], x0 = 20 + cell * (i % 3), y0 = top + row * Math.floor(i / 3), r = Math.min(74, cell * 0.19), cx = x0 + r + 12, cy = y0 + 92;
            svg(root, "circle", { cx: cx.toFixed(1), cy, r: r.toFixed(1), class: "beast-ring" });
            this.figure(svg(root, "g", { transform: `translate(${cx.toFixed(1)} ${cy}) scale(${(r / 100).toFixed(3)})`, class: "beast-figure" }), FIGURES[s.beast]);
            const tx = cx + r + 16, room = x0 + cell - tx - 6, count = show(s.count), big = Math.min(34, room / (count.length * 0.62 + 2.4));
            svg(root, "text", { x: tx.toFixed(1), y: y0 + 40, class: "beast name", style: `font-size:${Math.min(22, room / ([...name].length * 0.62)).toFixed(1)}px` }, name);
            let y = y0 + 62;
            lines(what, Math.max(12, Math.floor(room / 7.4))).forEach(line => { svg(root, "text", { x: tx.toFixed(1), y, class: "beast what" }, line); y += 17; });
            y = Math.max(y + 30, y0 + 122);
            svg(root, "text", { x: tx.toFixed(1), y, class: "beast count", style: `font-size:${big.toFixed(1)}px` }, count);
            svg(root, "text", { x: (tx + count.length * big * 0.6 + 6).toFixed(1), y, class: "beast unit" }, plural(s.count, "раз", "рази", "разів"));
            const w = Math.min(172, room), first = s.count ? w * s.by[0] / s.count : w / 2;
            if (!s.count) svg(root, "rect", { x: tx.toFixed(1), y: y + 14, width: w.toFixed(1), height: 9, rx: 3, class: "beast-none" });
            else [[tx, first - 1.5], [tx + first + 1.5, w - first - 1.5]].forEach(([x, width], who) => { if (width > 0) svg(root, "rect", { x: x.toFixed(1), y: y + 14, width: width.toFixed(1), height: 9, rx: 3, fill: COLORS[who] }); });
            [0, 1].forEach(who => svg(root, "text", { x: (who ? tx + w : tx).toFixed(1), y: y + 40, "text-anchor": who ? "end" : "start", class: "beast who", style: `fill:${INKS[who]}` }, `${brief(authors[who], 8)} ${show(s.by[who])}`));
            svg(root, "text", { x: x0 + 12, y: y0 + row - 8, class: "beast record" }, record(s));
            this.hover(svg(root, "rect", { x: x0.toFixed(1), y: y0, width: cell.toFixed(1), height: row, fill: "transparent", class: "column" }), [name, more, `Разів за рік: ${count}`,
                ...authors.slice(0, 2).map((person, who) => `${person}: ${show(s.by[who])}`), ...(s.count ? [record(s), `Востаннє: ${dayOf(s.last)}`] : [record(s)])]);
        });
        svg(root, "text", { x: mid, y: height - 18, "text-anchor": "middle", class: "beast sub" }, "Смужка — хто частіше прикликає істоту. Мова не важить: лише час, тип, тривалість і довжина. Переслане не рахується");
    }

    /** Малюнок істоти з «Бестіарію»: елементи й вкладені групи. */
    private figure(parent: Element, parts: Figure[]) {
        parts.forEach(([tag, attrs, inner]) => { const node = svg(parent, tag, attrs); if (inner) this.figure(node, inner); });
    }

    // ---------- Спіраль років ----------
    private coil(parent: Element, messages: Message[]) {
        const found = spiral(messages, this.bounds);
        if (!found) { html(parent, "div", "empty", "Для спіралі потрібно щонайменше рік чату."); return; }
        const { counts, usual, rites, busiest, quietest } = found, [start, finish] = this.bounds, show = (n: number) => Math.round(n).toLocaleString("uk-UA");
        const times = (r: number) => r >= 1.95 ? `у ${r.toFixed(1).replace(".", ",")} раза` : `на ${Math.round(100 * (r - 1))}%`;
        const [root, wide] = this.broad(parent, 520), panel = Math.min(420, Math.max(290, wide * 0.34)), right = wide - panel - 24;
        const first = yearOf(start), last = yearOf(finish), turns = (finish + 1 - Date.UTC(first, 0, 1) / 86400000) / 365.25;
        const R = Math.min(170, (right - 70) / 2), cx = Math.max(40 + R, (right + 30) / 2), cy = 268, inner = R * 0.2, step = (R - inner) / Math.max(1, turns);
        const at = (day: number): [number, number] => {          // частка року від 1 січня й відстань від середини
            const [begin, size] = yearSpan(yearOf(day));
            return [(day - begin) / size, inner + step * (day - Date.UTC(first, 0, 1) / 86400000) / 365.25];
        };
        const tone = (count: number, near: number) => {
            if (!count) return "#101b2c";
            const z = Math.max(-1, Math.min(1.6, Math.log2(count / Math.max(1, near)))), scale: [number, number[]][] = [[-1, [30, 52, 86]], [0, [52, 94, 142]], [0.98, [96, 140, 184]], [1, [226, 178, 90]], [1.6, [255, 240, 200]]];
            let i = 0;
            while (i < scale.length - 2 && z > scale[i + 1][0]) i++;
            const [a, from] = scale[i], [b, to] = scale[i + 1], u = Math.max(0, Math.min(1, (z - a) / (b - a)));
            return "#" + from.map((v, k) => Math.round(v + (to[k] - v) * u).toString(16).padStart(2, "0")).join("");
        };
        const top = rites[0];
        this.head(root, 26, top ? `Щороку ${top.date} ${MONTHS_OF[top.month]} чат ${times(top.lift)} жвавіший, ніж зазвичай` : "Усі роки на одній спіралі");
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, "Той самий день календаря щороку лягає на той самий промінь. Візуал сам шукає дні, які повторюються");

        for (let m = 0; m < 12; m++) {
            const [x1, y1] = polar(cx, cy, inner * 0.6, m / 12), [x2, y2] = polar(cx, cy, R + 4, m / 12), [tx, ty] = polar(cx, cy, R + 18, (m + 0.5) / 12);
            svg(root, "line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), class: "spiral-spoke" });
            svg(root, "text", { x: tx.toFixed(1), y: (ty + 5).toFixed(1), "text-anchor": "middle", class: "note" }, MONTHS[m]);
        }
        // кожен день — шматочок витка; однакові кольори поруч зливаються в одну лінію, щоб не малювати тисячі елементів
        const width = (step * 0.74).toFixed(1), runs = new Map<string, string>();
        counts.forEach((count, i) => {
            const day = start + i, [u, r] = at(day), s = at(day + 1)[1], color = tone(count, usual[i]);
            const [x1, y1] = polar(cx, cy, r, u), [x2, y2] = polar(cx, cy, s, u + 1.06 / yearSpan(yearOf(day))[1]);
            runs.set(color, (runs.get(color) || "") + `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
        });
        runs.forEach((d, color) => svg(root, "path", { d, stroke: color, "stroke-width": width, class: "spiral-day" }));
        for (let year = first + 1; year <= last; year++) {
            const [, r] = at(Date.UTC(year, 0, 1) / 86400000);
            svg(root, "text", { x: (cx + 3).toFixed(1), y: (cy - r + 4).toFixed(1), class: "spiral-year" }, String(year));
        }
        const [x0, y0] = polar(cx, cy, at(start)[1], at(start)[0]);
        svg(root, "circle", { cx: x0.toFixed(1), cy: y0.toFixed(1), r: 3.5, class: "spiral-start" });
        rites.forEach((rite, k) => {
            const turn = (rite.years[0].day - yearSpan(yearOf(rite.years[0].day))[0] + 0.5) / 365.25, [x1, y1] = polar(cx, cy, inner * 0.6, turn), [x2, y2] = polar(cx, cy, R + 4, turn);
            svg(root, "line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), class: "rite-ray" });
            svg(root, "circle", { cx: x2.toFixed(1), cy: y2.toFixed(1), r: 11, class: "rite-badge" });
            svg(root, "text", { x: x2.toFixed(1), y: (y2 + 5).toFixed(1), "text-anchor": "middle", class: "rite-no" }, String(k + 1));
        });
        // підказка: найближчий день спіралі під курсором
        const sheet = svg(root, "circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (R + 6).toFixed(1), fill: "transparent", class: "column" });
        this.hover(sheet, event => {
            const box = root.getBoundingClientRect(), z = Math.min(box.width / wide, box.height / 520) || 1;
            const x = (event.clientX - box.left - (box.width - wide * z) / 2) / z - cx, y = (event.clientY - box.top - (box.height - 520 * z) / 2) / z - cy;
            const u = ((Math.atan2(x, -y) / (2 * Math.PI)) + 1) % 1, r = Math.hypot(x, y);
            let day = NaN, gap = Infinity;
            for (let year = first; year <= last; year++) {
                const [begin, size] = yearSpan(year), d = begin + Math.floor(u * size), miss = Math.abs(at(d)[1] - r);
                if (d >= start && d <= finish && miss < gap) { day = d; gap = miss; }
            }
            if (isNaN(day)) return ["Поза даними"];
            const count = counts[day - start], near = usual[day - start], ratio = count / Math.max(1, near);
            return [date(day), `Повідомлень: ${show(count)}`, `Звичайно в цю пору: ${show(near)} на день`, ...(count && ratio >= 1.15 ? [`Жвавіше ${times(ratio)}`] : [])];
        });

        const px = right + 24;
        svg(root, "text", { x: px, y: 92, class: "rite-title" }, "Дні, які повторюються");
        svg(root, "text", { x: px, y: 112, class: "note" }, `щонайменше ${RITE_YEARS} роки жвавіше за сусідні дні`);
        if (!rites.length) {
            svg(root, "text", { x: px, y: 150, class: "rite-sub" }, "Поки що таких днів немає.");
            svg(root, "text", { x: px, y: 174, class: "note" }, `Потрібно, щоб день був у ${String(RITE_LIFT).replace(".", ",")} раза жвавіший`);
            svg(root, "text", { x: px, y: 194, class: "note" }, `щонайменше ${RITE_YEARS} роки, і це більшість років`);
        }
        rites.forEach((rite, k) => {
            const y = 126 + k * 104, most = Math.max(1, ...rite.years.map(v => Math.max(v.count, v.usual))), slot = Math.min(56, (panel - 40) / rite.years.length);
            svg(root, "rect", { x: px, y, width: panel, height: 94, rx: 12, class: "rite-card" });
            svg(root, "circle", { cx: px + 22, cy: y + 24, r: 11, class: "rite-badge" });
            svg(root, "text", { x: px + 22, y: y + 29, "text-anchor": "middle", class: "rite-no" }, String(k + 1));
            svg(root, "text", { x: px + 42, y: y + 31, class: "rite-date" }, `${rite.date} ${MONTHS_OF[rite.month]}`);
            svg(root, "text", { x: px + panel - 14, y: y + 30, "text-anchor": "end", class: "rite-count" }, `${rite.hot} ${plural(rite.hot, "рік", "роки", "років")} із ${rite.years.length}`);
            svg(root, "text", { x: px + 42, y: y + 50, class: "note" }, `у середньому ${times(rite.lift)} жвавіше`);
            rite.years.forEach((v, i) => {
                const bx = px + 20 + i * slot, hot = v.count >= RITE_FEW && v.count >= RITE_LIFT * Math.max(1, v.usual), h1 = 18 * v.count / most, h2 = 18 * v.usual / most;
                svg(root, "rect", { x: bx.toFixed(1), y: (y + 74 - h1).toFixed(1), width: (slot * 0.42).toFixed(1), height: h1.toFixed(1), rx: 2, class: hot ? "rite-bar hot" : "rite-bar" });
                svg(root, "rect", { x: (bx + slot * 0.45).toFixed(1), y: (y + 74 - h2).toFixed(1), width: (slot * 0.2).toFixed(1), height: h2.toFixed(1), rx: 1, class: "rite-usual" });
                this.hover(svg(root, "rect", { x: bx.toFixed(1), y: y + 54, width: (slot * 0.7).toFixed(1), height: 36, fill: "transparent", class: "column" }),
                    [date(v.day), `Повідомлень: ${show(v.count)}`, `Звичайно в цю пору: ${show(v.usual)} на день`]);
                svg(root, "text", { x: (bx + slot * 0.33).toFixed(1), y: y + 88, "text-anchor": "middle", class: "rite-year" }, String(yearOf(v.day)));
            });
        });
        const season = (s: Season, word: string) => `${word} місяць — ${MONTHS_LONG[s.month].toLowerCase()}: ${s.years} ${plural(s.years, "рік", "роки", "років")} із ${s.of}`;
        const lines = [busiest ? season(busiest, "Найжвавіший") : "", quietest ? season(quietest, "Найтихіший") : ""].filter(t => t);
        lines.forEach((t, i) => svg(root, "text", { x: px, y: 126 + Math.max(1, rites.length) * 104 + 30 + i * 20, class: "rite-sub" }, t));
        this.notes(root, 494, ["Колір — скільки писали проти двох тижнів до й після: синій — як зазвичай, золотий — удвічі більше, світлий — утричі.", "Візуал не знає, що це за дні, лише бачить, що вони повторюються. Число на витку — рік, що починається."]);
    }

    // ---------- Часто чи довго ----------
    private tempo(parent: Element, messages: Message[], authors: string[]) {
        const found = talkPace(messages, authors, this.bounds);
        if (!found) {
            html(parent, "div", "empty", authors.length < 2 ? "У чаті один автор, розмов на двох немає." : `Потрібно щонайменше чотири квартали, у кожному ${PACE_FEW} розмов, де писали обоє.`);
            return;
        }
        const { quarters, years } = found, comma = (v: number, d = 1) => v.toFixed(d).replace(".", ","), mins = (v: number) => v < 9.95 ? `${comma(v)} хв` : `${Math.round(v)} хв`;
        const [root, wide] = this.broad(parent, 520), panel = Math.min(400, Math.max(280, wide * 0.32)), left = 92, right = wide - panel - 64, top0 = 78, bottom = 432;
        // осі логарифмічні: однаковий крок — однакове «у скільки разів»
        const pad = (lo: number, hi: number): [number, number] => { const a = Math.log(lo), b = Math.log(hi), extra = Math.max(0.12, (b - a) * 0.12); return [a - extra, b + extra]; };
        const [x0, x1] = pad(Math.min(...quarters.map(q => q.perDay)), Math.max(...quarters.map(q => q.perDay))), [y0, y1] = pad(Math.min(...quarters.map(q => q.minutes)), Math.max(...quarters.map(q => q.minutes)));
        const X = (v: number) => left + (right - left) * (Math.log(v) - x0) / (x1 - x0), Y = (v: number) => bottom - (bottom - top0) * (Math.log(v) - y0) / (y1 - y0);
        const firstYear = years[0], lastYear = years[years.length - 1];
        const ratio = (a: number, b: number, more: string, less: string) => {
            const r = b / a;
            return r >= 1.95 ? `у ${comma(r)} раза ${more}` : r <= 1 / 1.95 ? `у ${comma(1 / r)} раза ${less}` : r >= 1.05 ? `на ${Math.round(100 * (r - 1))}% ${more}` : r <= 0.95 ? `на ${Math.round(100 * (1 - r))}% ${less}` : "";
        };
        let title = `Звичайна розмова — ${mins(quarters[quarters.length - 1].minutes)}, ${comma(quarters[quarters.length - 1].perDay)} розмови на день`;
        if (years.length > 1 && firstYear !== lastYear) {
            const count = ratio(firstYear.perDay, lastYear.perDay, "більше", "менше"), long = ratio(firstYear.minutes, lastYear.minutes, "довша", "коротша");
            const same = (lastYear.perDay > firstYear.perDay) === (lastYear.minutes > firstYear.minutes);
            title = count && long ? `Розмов стало ${count}, ${same ? "і" : "а"} кожна ${long}` : count ? `Розмов стало ${count}, а тривають так само` : long ? `Розмов стільки ж, а кожна ${long}` : "Розмов стільки ж, і тривають так само";
            title += `, ніж у ${firstYear.year}-му`;
        }
        this.head(root, 26, title);
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, `Розмова — паузи до ${TALK_GAP / 60} хв, пишуть обоє. Цятка — квартал: скільки розмов на день і скільки триває звичайна`);

        // чверті поля — відносно звичайного для цього чату
        const mx = X(median(quarters.map(q => q.perDay))), my = Y(median(quarters.map(q => q.minutes)));
        [[left, top0, mx - left, my - top0, "рідко, але довго"], [mx, top0, right - mx, my - top0, "часто й довго"], [left, my, mx - left, bottom - my, "рідко й коротко"], [mx, my, right - mx, bottom - my, "часто, але коротко"]]
            .forEach(([x, y, w, h, name], i) => {
                svg(root, "rect", { x: (+x).toFixed(1), y: (+y).toFixed(1), width: Math.max(0, +w).toFixed(1), height: Math.max(0, +h).toFixed(1), class: `pace-field f${i}` });
                if (+w > 150 && +h > 40) svg(root, "text", { x: (i % 2 ? +x + +w - 12 : +x + 12).toFixed(1), y: (i < 2 ? +y + 24 : +y + +h - 12).toFixed(1), "text-anchor": i % 2 ? "end" : "start", class: "pace-corner" }, String(name));
            });
        const ticks = (lo: number, hi: number) => [0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 4, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500].filter(v => Math.log(v) >= lo && Math.log(v) <= hi);
        const tx = ticks(x0, x1), ty = ticks(y0, y1);
        (tx.length > 7 ? tx.filter((_, i) => i % 2 === 0) : tx).forEach(v => {
            svg(root, "line", { x1: X(v).toFixed(1), x2: X(v).toFixed(1), y1: bottom, y2: bottom + 6, class: "pace-tick" });
            svg(root, "text", { x: X(v).toFixed(1), y: bottom + 24, "text-anchor": "middle", class: "note" }, comma(v, v < 1 || v % 1 ? 1 : 0));
        });
        (ty.length > 7 ? ty.filter((_, i) => i % 2 === 0) : ty).forEach(v => {
            svg(root, "line", { x1: left - 6, x2: left, y1: Y(v).toFixed(1), y2: Y(v).toFixed(1), class: "pace-tick" });
            svg(root, "text", { x: left - 10, y: (Y(v) + 5).toFixed(1), "text-anchor": "end", class: "note" }, mins(v));
        });
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: bottom + 48, "text-anchor": "middle", class: "note" }, "розмов на день");
        svg(root, "text", { x: 22, y: ((top0 + bottom) / 2).toFixed(1), "text-anchor": "middle", transform: `rotate(-90 22 ${((top0 + bottom) / 2).toFixed(1)})`, class: "note" }, "звичайна розмова триває");

        const color = (year: number) => PACE_COLORS[(year - quarters[0].year) % PACE_COLORS.length];
        quarters.slice(1).forEach((q, i) => svg(root, "line", { x1: X(quarters[i].perDay).toFixed(1), y1: Y(quarters[i].minutes).toFixed(1), x2: X(q.perDay).toFixed(1), y2: Y(q.minutes).toFixed(1), stroke: color(q.year), class: "pace-path" }));
        const QUARTERS = ["Січень – березень", "Квітень – червень", "Липень – вересень", "Жовтень – грудень"];
        quarters.forEach((q, i) => {
            const x = X(q.perDay), y = Y(q.minutes), now = i === quarters.length - 1;
            const dot = svg(root, "circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: now ? 8 : 5.5, fill: color(q.year), class: now ? "pace-dot now" : "pace-dot" });
            this.hover(dot, [`${QUARTERS[q.quarter]} ${q.year}`, `Розмов: ${q.talks}, на день ${comma(q.perDay, 2)}`, `Звичайна триває ${mins(q.minutes)}`, `Повідомлень у звичайній: ${Math.round(q.size)}`]);
            if (!i || quarters[i - 1].year !== q.year) svg(root, "text", { x: (x + 10).toFixed(1), y: (y - 9).toFixed(1), style: `fill:${color(q.year)}`, class: "pace-year" }, String(q.year));
            if (now) svg(root, "text", { x: (x + 12).toFixed(1), y: (y + 20).toFixed(1), class: "pace-now" }, "зараз");
        });

        const px = wide - panel - 24;
        svg(root, "rect", { x: px, y: 74, width: panel, height: Math.min(380, 74 + years.length * 40), rx: 12, class: "pace-card" });
        svg(root, "text", { x: px + 20, y: 104, class: "pace-title" }, "По роках");
        const cols: [string, number, string][] = [["рік", 20, "start"], ["на день", panel * 0.46, "end"], ["триває", panel * 0.68, "end"], ["повідомлень", panel - 18, "end"]];
        cols.forEach(([name, x, anchor]) => svg(root, "text", { x: (px + x).toFixed(1), y: 128, "text-anchor": anchor, class: "pace-head" }, name));
        const rowsShown = years.slice(-Math.floor((380 - 74) / 40));
        rowsShown.forEach((r, i) => {
            const y = 160 + i * 40;
            svg(root, "circle", { cx: px + 26, cy: y - 5, r: 5, fill: color(r.year) });
            svg(root, "text", { x: px + 38, y, class: "pace-cell strong" }, String(r.year));
            svg(root, "text", { x: (px + panel * 0.46).toFixed(1), y, "text-anchor": "end", class: "pace-cell strong" }, comma(r.perDay));
            svg(root, "text", { x: (px + panel * 0.68).toFixed(1), y, "text-anchor": "end", class: "pace-cell" }, mins(r.minutes));
            svg(root, "text", { x: (px + panel - 18).toFixed(1), y, "text-anchor": "end", class: "pace-cell" }, String(Math.round(r.size)));
            this.hover(svg(root, "rect", { x: px, y: y - 26, width: panel, height: 38, fill: "transparent", class: "column" }),
                [`${r.year} рік`, `Розмов: ${r.talks.toLocaleString("uk-UA")}, на день ${comma(r.perDay, 2)}`, `Звичайна триває ${mins(r.minutes)}`, `Повідомлень у звичайній: ${Math.round(r.size)}`]);
        });
        this.notes(root, 500, ["Тривалість і повідомлення — медіана. Чверті поділено за звичайним для цього чату. Мова повідомлень не важить."]);
    }

    // ---------- Реакції: спільне ----------
    /** Без поля reactions реакцій не видно: пояснення замість екрана. true — екран малювати не треба. */
    private noReactions(parent: Element, authors: string[]): boolean {
        if (!this.linkedRoles.includes("reactions")) {
            html(parent, "div", "empty", "Додайте поле «reactions (необов'язково)» з таблиці messages. Цю колонку пише скрипт експорту tg_to_powerbi.py.");
            return true;
        }
        if (authors.length < 2) { html(parent, "div", "empty", "Для цього екрана потрібні двоє авторів."); return true; }
        return false;
    }

    // ---------- Реакція замість слів ----------
    private wordless(parent: Element, _messages: Message[], authors: string[]) {
        if (this.noReactions(parent, authors)) return;
        const found = wordless(this.messages, authors, this.settings.pauseHours, this.year);
        if (!found || !(found.counts[0] + found.counts[1])) { html(parent, "div", "empty", "За цей рік немає реакцій одне одному з відомим часом."); return; }
        const { counts, silent, types, endings, talks } = found, show = (v: number) => v.toLocaleString("uk-UA");
        const enough = counts.map(c => c >= FEW_REACTIONS), share = counts.map((c, who) => c ? silent[who] / c : 0);
        const percent = (v: number) => v > 0 && v < 0.005 ? "<1%" : `${Math.round(100 * v)}%`;
        const [root, wide] = this.broad(parent, 520), cw = Math.min(400, Math.max(290, wide * 0.3)), colors = this.tints();
        let title = "Хто відповідає лише реакцією";
        if (enough[0] && enough[1]) {
            const more = share[1] > share[0] ? 1 : 0;
            title = Math.abs(share[0] - share[1]) < 0.02 ? `Лише реакцією відповідають однаково: ${percent(share[0])} і ${percent(share[1])} реакцій`
                : `${brief(authors[more], 14)} частіше відповідає лише реакцією: ${percent(share[more])} реакцій без жодного слова`;
        } else if (enough[0] || enough[1]) {
            const who = enough[0] ? 0 : 1;
            title = `${brief(authors[who], 14)}: ${percent(share[who])} реакцій без жодного слова`;
        }
        this.head(root, 26, title);
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, `Реакція «без слів» — після неї ${WORDLESS / 60} хвилин немає жодного повідомлення від того, хто відреагував`);

        authors.forEach((name, who) => {
            const x = 16, y = 74 + who * 192, card = svg(root, "g");
            svg(card, "rect", { x, y, width: cw, height: 180, rx: 12, class: "readout" });
            svg(card, "circle", { cx: x + 22, cy: y + 26, r: 7, fill: colors[who] });
            svg(card, "text", { x: x + 38, y: y + 32, class: "rx-name" }, `${brief(name, 14)} реагує`);
            svg(card, "text", { x: x + cw - 16, y: y + 32, "text-anchor": "end", class: "note" }, `${show(counts[who])} реакцій`);
            svg(card, "text", { x: x + 16, y: y + 92, style: `fill:${colors[who]}`, class: "rx-big" }, enough[who] ? percent(share[who]) : "?");
            svg(card, "text", { x: x + cw - 16, y: y + 72, "text-anchor": "end", class: "note" }, enough[who] ? "лише реакція," : "замало реакцій,");
            svg(card, "text", { x: x + cw - 16, y: y + 92, "text-anchor": "end", class: "note" }, enough[who] ? "без слів" : "щоб рахувати частку");
            const bar = cw - 32, part = bar * share[who];
            if (part > 0) svg(card, "rect", { x: x + 16, y: y + 108, width: Math.max(3, part - 2).toFixed(1), height: 16, rx: 4, fill: colors[who] });
            svg(card, "rect", { x: (x + 16 + part).toFixed(1), y: y + 108, width: Math.max(0, bar - part).toFixed(1), height: 16, rx: 4, class: "rx-rest" });
            svg(card, "text", { x: x + 16, y: y + 142, class: "note" }, "лише реакція");
            svg(card, "text", { x: x + cw - 16, y: y + 142, "text-anchor": "end", class: "note" }, "реакція і слова");
            svg(card, "text", { x: x + 16, y: y + 168, class: "rx-end" }, talks ? `закінчує реакцією ${percent(endings[who] / talks)} розмов` : "розмов за рік немає");
            this.hover(card, [name, `Реакцій на повідомлення співрозмовника: ${show(counts[who])}`, `Лише реакція, без слів: ${show(silent[who])}`, `З них на останню репліку розмови: ${show(endings[who])} із ${show(talks)} розмов`]);
        });

        const px = 16 + cw + 24, right = wide - 16, top0 = 74, bottom = 448;
        svg(root, "rect", { x: px, y: top0, width: Math.max(0, right - px).toFixed(1), height: bottom - top0, rx: 12, class: "bezel deep" });
        svg(root, "text", { x: px + 20, y: top0 + 30, class: "rx-name" }, "На що відповідають лише реакцією");
        const ok = (t: { counts: number[] }, who: number) => t.counts[who] >= FEW_REACTIONS;
        const rate = (t: { counts: number[]; silent: number[] }, who: number) => t.counts[who] ? t.silent[who] / t.counts[who] : 0;
        const most = Math.max(0.25, ...types.flatMap(t => [0, 1].filter(who => ok(t, who)).map(who => rate(t, who)))), scale = Math.ceil(most / 0.25) * 0.25;
        const label = Math.min(130, (right - px) * 0.2), x0 = px + 20 + label, x1 = right - 70, rowH = (bottom - top0 - 84) / types.length, sx = (v: number) => x0 + (x1 - x0) * v / scale;
        for (let v = 0; v <= scale + 1e-9; v += 0.25) {
            svg(root, "line", { x1: sx(v).toFixed(1), x2: sx(v).toFixed(1), y1: top0 + 46, y2: bottom - 34, class: "gridline faint" });
            svg(root, "text", { x: sx(v).toFixed(1), y: bottom - 14, "text-anchor": "middle", class: "note" }, `${Math.round(v * 100)}%`);
        }
        types.forEach((t, i) => {
            const y = top0 + 54 + i * rowH, [icon, name] = TYPES[t.type] || ["", t.type];
            svg(root, "text", { x: px + 20, y: (y + rowH / 2 + 5).toFixed(1), class: "rx-type" }, `${icon} ${name}`);
            authors.forEach((who, k) => {
                const by = y + rowH / 2 - 15 + k * 16;
                if (!t.counts[0] && !t.counts[1]) { if (k === 0) svg(root, "text", { x: x0 + 4, y: (y + rowH / 2 + 5).toFixed(1), class: "rx-few" }, "реакцій немає"); return; }
                if (!ok(t, k)) {
                    svg(root, "text", { x: x0 + 4, y: (by + 11).toFixed(1), class: "rx-few" }, t.counts[k] ? `замало реакцій (${t.counts[k]})` : "реакцій немає");
                    return;
                }
                const w = Math.max(3, sx(rate(t, k)) - x0), bar = svg(root, "rect", { x: x0, y: by.toFixed(1), width: w.toFixed(1), height: 12, rx: 3, fill: colors[k], class: "mark" });
                svg(root, "text", { x: (x0 + w + 8).toFixed(1), y: (by + 11).toFixed(1), class: "rx-value" }, percent(rate(t, k)));
                this.hover(bar, [`${who}: реакції на ${name.toLowerCase()}`, `Усього: ${show(t.counts[k])}`, `Лише реакція, без слів: ${show(t.silent[k])} (${percent(rate(t, k))})`]);
            });
        });
        this.notes(root, 478, [`Рахуються реакції двох головних авторів одне одному. Розмова — паузи до ${this.settings.pauseHours} год, щонайменше три повідомлення від обох;`,
            "вона закінчується реакцією, коли на останню репліку відповіли лише реакцією. Мова повідомлень не важить."]);
    }

    // ---------- Мова реакцій ----------
    private dictionary(parent: Element, _messages: Message[], authors: string[]) {
        if (this.noReactions(parent, authors)) return;
        const list = meanings(this.messages, authors, this.year), show = (v: number) => v.toLocaleString("uk-UA"), comma = (v: number) => v.toFixed(1).replace(".", ",");
        if (!list.length) { html(parent, "div", "empty", `За цей рік замало реакцій: емодзі тлумачимо, коли ним відреагували щонайменше ${FEW_MEANING} разів.`); return; }
        const [root, wide] = this.broad(parent, 520), colors = this.tints(), cols = wide >= 1000 ? 3 : 2, shown = list.slice(0, cols * 2), rows = Math.ceil(shown.length / cols);
        const face = reactionFace, called = reactionName;
        const top0 = 70, gap = 14, cw = (wide - 32 - gap * (cols - 1)) / cols, ch = Math.min(200, (400 - gap * (rows - 1)) / rows);
        const lead = shown.find(m => m.best);
        this.head(root, 26, lead && lead.best ? `Мова реакцій: ${face(lead.emoji)} означає «${REACTION_ONE[lead.best.type] || lead.best.type}»` : "Мова реакцій: що означає кожне емодзі");
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, "На що емодзі ставлять частіше, ніж реакції загалом. 2× — удвічі частіше, ніж середня реакція");
        shown.forEach((m, i) => {
            const x = 16 + (i % cols) * (cw + gap), y = top0 + Math.floor(i / cols) * (ch + gap), card = svg(root, "g"), best = m.best;
            svg(card, "rect", { x: x.toFixed(1), y: y.toFixed(1), width: cw.toFixed(1), height: ch.toFixed(1), rx: 12, class: "readout" });
            svg(card, "circle", { cx: (x + 44).toFixed(1), cy: (y + 46).toFixed(1), r: 30, class: "rx-face" });
            svg(card, "text", { x: (x + 44).toFixed(1), y: (y + 58).toFixed(1), "text-anchor": "middle", class: "rx-emoji emoji" }, face(m.emoji));
            svg(card, "text", { x: (x + 90).toFixed(1), y: (y + 32).toFixed(1), class: "note" }, "значить");
            svg(card, "text", { x: (x + cw - 16).toFixed(1), y: (y + 32).toFixed(1), "text-anchor": "end", class: "note" }, `${show(m.count)} разів`);
            svg(card, "text", { x: (x + 90).toFixed(1), y: (y + 64).toFixed(1), class: "rx-mean" }, best ? `«${REACTION_ONE[best.type] || best.type}»` : "«що завгодно»");
            svg(card, "text", { x: (x + 18).toFixed(1), y: (y + 98).toFixed(1), class: "rx-gold" }, best ? `${REACTION_ON[best.type] || best.type} у ${comma(best.times)} раза частіше` : "ставлять на все приблизно однаково");
            const bx = x + 18, bw = (cw - 36) / m.lifts.length, base = y + ch - 40, high = Math.max(20, ch - 150), most = Math.max(2, ...m.lifts.filter(l => l.count >= FEW_ON_TYPE).map(l => l.times)), level = (v: number) => high * Math.min(v, most) / most;
            svg(card, "line", { x1: bx.toFixed(1), x2: (x + cw - 18).toFixed(1), y1: (base - level(1)).toFixed(1), y2: (base - level(1)).toFixed(1), class: "rx-one" });
            m.lifts.forEach((l, k) => {
                const solid = l.count >= FEW_ON_TYPE, h = solid ? Math.max(2, level(l.times)) : Math.max(1.5, level(l.times));
                svg(card, "rect", { x: (bx + k * bw + 3).toFixed(1), y: (base - h).toFixed(1), width: Math.max(2, bw - 6).toFixed(1), height: h.toFixed(1), rx: 3,
                    class: best && l.type === best.type ? "rx-bar best" : solid ? "rx-bar" : "rx-bar faint" });
                svg(card, "text", { x: (bx + k * bw + bw / 2).toFixed(1), y: (base + 15).toFixed(1), "text-anchor": "middle", class: "rx-few" }, REACTION_SHORT[l.type] || l.type);
            });
            const total = m.byWho[0] + m.byWho[1], part = (cw - 36) * (total ? m.byWho[0] / total : 0.5);
            svg(card, "rect", { x: bx.toFixed(1), y: (y + ch - 16).toFixed(1), width: Math.max(0, part - 1).toFixed(1), height: 7, rx: 3, fill: colors[0] });
            svg(card, "rect", { x: (bx + part + 1).toFixed(1), y: (y + ch - 16).toFixed(1), width: Math.max(0, cw - 36 - part - 1).toFixed(1), height: 7, rx: 3, fill: colors[1] });
            this.hover(card, [`${called(m.emoji)}: ${show(m.count)} реакцій`, ...authors.map((name, who) => `${name}: ${show(m.byWho[who])}`),
                ...m.lifts.filter(l => l.count).map(l => `${(TYPES[l.type] || ["", l.type])[1]}: ${show(l.count)}, у ${comma(l.times)} раза від звичайного`)]);
        });
        this.notes(root, 492, [`Пунктир — 1×, як у середньої реакції; бліді стовпчики — менше ${FEW_ON_TYPE} реакцій. Смужка внизу картки — хто ставить це емодзі.`,
            "Рахуються реакції двох головних авторів одне одному. Слова не рахуються, тож мова повідомлень не важить."]);
    }

    // ---------- Секундомір реакцій ----------
    private stopwatch(parent: Element, _messages: Message[], authors: string[]) {
        if (this.noReactions(parent, authors)) return;
        const found = reactionSpeed(this.messages, authors, this.year);
        if (!found || !(found.delays[0].length + found.delays[1].length)) { html(parent, "div", "empty", "За цей рік немає реакцій одне одному з відомим часом."); return; }
        const { delays, medians, minute, late, fastest, record } = found, colors = this.tints(), show = (v: number) => v.toLocaleString("uk-UA"), comma = (v: number) => v.toFixed(1).replace(".", ",");
        const DAY = 86400, said = (s: number) => s < 120 ? `${Math.round(s)} с` : s < 3600 ? `${Math.round(s / 60)} хв` : s < DAY ? `${Math.round(s / 3600)} год` : `${Math.round(s / DAY)} дн.`;
        const percent = (v: number) => v > 0 && v < 0.005 ? "<1%" : `${Math.round(100 * v)}%`, enough = delays.map(d => d.length >= FEW_REACTIONS);
        const [root, wide] = this.broad(parent, 520), panel = Math.min(340, Math.max(250, wide * 0.25)), x0 = 70, x1 = wide - panel - 50;
        let title = "Як швидко реагують";
        if (enough[0] && enough[1]) {
            const fast = medians[0] <= medians[1] ? 0 : 1, ratio = medians[1 - fast] / Math.max(1, medians[fast]);
            title = ratio < 1.15 ? `Реагують однаково швидко: половину реакцій ставлять за ${said(medians[0])} і ${said(medians[1])}`
                : `${brief(authors[fast], 14)} реагує ${ratio >= 1.95 ? `у ${comma(ratio)} раза` : `на ${Math.round(100 * (ratio - 1))}%`} швидше: за ${said(medians[fast])} проти ${said(medians[1 - fast])}`;
        } else if (enough[0] || enough[1]) {
            const who = enough[0] ? 0 : 1;
            title = `${brief(authors[who], 14)}: половина реакцій за ${said(medians[who])}`;
        }
        this.head(root, 26, title);
        svg(root, "text", { x: wide / 2, y: 51, "text-anchor": "middle" }, "Скільки минає від повідомлення до реакції. Кожна смуга — щільність реакцій однієї людини, шкала логарифмічна");

        const longest = Math.max(1, ...delays.flat()), TICKS: [number, string][] = [[1, "1 с"], [10, "10 с"], [60, "1 хв"], [600, "10 хв"], [3600, "1 год"], [6 * 3600, "6 год"], [DAY, "доба"], [7 * DAY, "тиждень"], [30 * DAY, "місяць"], [91 * DAY, "3 міс."], [182 * DAY, "пів року"], [365 * DAY, "рік"]];
        const end = (TICKS.find(([v]) => v >= Math.max(7 * DAY, longest)) || TICKS[TICKS.length - 1])[0], unit = (s: number) => Math.log(Math.max(1, Math.min(s, end))) / Math.log(end), X = (s: number) => x0 + (x1 - x0) * unit(s);
        const top0 = 66, bottom = 400;
        svg(root, "rect", { x: x0 - 24, y: top0, width: (x1 - x0 + 48).toFixed(1), height: bottom - top0 + 26, rx: 12, class: "bezel deep" });
        const marks: [number, string][] = [];
        TICKS.filter(([v]) => v <= end).forEach((tick, i, all) => {          // тісний підпис пропускаємо, а останній лишається завжди
            const close = marks.length && X(tick[0]) - X(marks[marks.length - 1][0]) < 50;
            if (close && i < all.length - 1) return;
            if (close) marks.pop();
            marks.push(tick);
        });
        marks.forEach(([v, name]) => {
            svg(root, "line", { x1: X(v).toFixed(1), x2: X(v).toFixed(1), y1: top0 + 12, y2: bottom, class: "gridline faint" });
            svg(root, "text", { x: X(v).toFixed(1), y: bottom + 18, "text-anchor": "middle", class: "note small" }, name);
        });
        if (end > LATE_REACTION) {
            svg(root, "rect", { x: X(LATE_REACTION).toFixed(1), y: top0 + 12, width: (x1 - X(LATE_REACTION)).toFixed(1), height: bottom - top0 - 12, class: "rx-past" });
            svg(root, "text", { x: ((X(LATE_REACTION) + x1) / 2).toFixed(1), y: top0 + 32, "text-anchor": "middle", class: "rx-gold" }, "реакції з минулого");
        }
        authors.forEach((name, who) => {
            const base = top0 + 160 + who * 170, own = delays[who].map(unit), STEPS = 160, wide2 = 0.022;
            if (!own.length) { svg(root, "text", { x: x0, y: base - 10, class: "rx-few" }, `${brief(name, 14)}: реакцій із відомим часом немає`); return; }
            const density = Array.from({ length: STEPS + 1 }, (_, i) => own.reduce((sum, u) => sum + Math.exp(-((i / STEPS - u) ** 2) / (2 * wide2 * wide2)), 0)), most = Math.max(...density);
            const points = density.map((d, i) => `${(x0 + (x1 - x0) * i / STEPS).toFixed(1)} ${(base - 140 * d / most).toFixed(1)}`);
            const fill = this.fade(root, `rx-ridge-${who}`, base - 140, base, [[0, colors[who], 0.85], [0.6, colors[who], 0.35], [1, "#0f1c2e", 0.05]]);
            const ridge = svg(root, "path", { d: `M${x0} ${base}L${points.join("L")}L${x1.toFixed(1)} ${base}Z`, fill, class: "rx-ridge" });
            svg(root, "path", { d: `M${points.join("L")}`, stroke: colors[who], class: "rx-edge" });
            this.hover(ridge, [name, `Реакцій із відомим часом: ${show(delays[who].length)}`, `Половина — за ${said(medians[who])}`, `За першу хвилину: ${percent(minute[who])}`, `Через тиждень і пізніше: ${show(late[who])}`]);
            const mx = X(medians[who]);
            svg(root, "line", { x1: mx.toFixed(1), x2: mx.toFixed(1), y1: base - 150, y2: base, class: "rx-median" });
            svg(root, "text", { x: (mx + 8).toFixed(1), y: base - 136, class: "rx-value" }, `${brief(name, 14)}: половина за ${said(medians[who])}`);
            delays[who].filter(d => d >= LATE_REACTION).forEach((d, k) => svg(root, "circle", { cx: X(d).toFixed(1), cy: (base - 6 - (k % 3) * 6).toFixed(1), r: 2.6, fill: colors[who], class: "rx-dot" }));
        });

        const px = wide - panel - 16;
        const card = svg(root, "g");
        svg(card, "rect", { x: px, y: top0, width: panel, height: 156, rx: 12, class: "readout" });
        svg(card, "text", { x: px + 18, y: top0 + 30, class: "rx-name" }, "За першу хвилину");
        authors.forEach((name, who) => {
            svg(card, "circle", { cx: px + 24, cy: top0 + 64 + who * 50, r: 7, fill: colors[who] });
            svg(card, "text", { x: px + 40, y: top0 + 70 + who * 50 }, brief(name, 12));
            svg(card, "text", { x: px + panel - 18, y: top0 + 76 + who * 50, "text-anchor": "end", style: `fill:${colors[who]}`, class: "rx-mid" }, enough[who] ? percent(minute[who]) : "?");
        });
        this.hover(card, ["Скільки реакцій ставлять протягом хвилини після повідомлення", ...authors.map((name, who) => `${name}: ${percent(minute[who])} із ${show(delays[who].length)}`)]);
        const race = svg(root, "g");
        svg(race, "rect", { x: px, y: top0 + 168, width: panel, height: bottom - top0 - 142, rx: 12, class: "readout" });
        svg(race, "text", { x: px + 18, y: top0 + 198, class: "rx-name" }, "Найшвидші емодзі");
        if (!fastest.length) svg(race, "text", { x: px + 18, y: top0 + 226, class: "rx-few" }, `Емодзі беремо з ${FEW_FASTEST} реакцій`);
        fastest.slice(0, 5).forEach((f, k) => {
            const y = top0 + 228 + k * 30;
            svg(race, "text", { x: px + 30, y: y + 2, "text-anchor": "middle", class: "rx-small-emoji emoji" }, reactionFace(f.emoji));
            svg(race, "text", { x: px + 52, y }, `за ${said(f.median)}`);
            svg(race, "text", { x: px + panel - 18, y, "text-anchor": "end", class: "note small" }, show(f.count));
        });
        this.hover(race, ["Медіана часу до реакції цим емодзі", ...fastest.slice(0, 5).map(f => `${reactionName(f.emoji)}: за ${said(f.median)}, реакцій ${show(f.count)}`)]);

        const strip = svg(root, "g");
        svg(strip, "rect", { x: 16, y: 436, width: wide - 32, height: 52, rx: 12, class: "readout" });
        if (record) {
            const g = record.given, kind = REACTION_ONE[g.message.type];
            svg(strip, "text", { x: 38, y: 469, "text-anchor": "middle", class: "rx-small-emoji emoji" }, reactionFace(g.emoji));
            svg(strip, "text", { x: 62, y: 458, class: "rx-end" }, `Найдовша дорога: ${brief(authors[g.who], 14)} — реакція на ${kind || "повідомлення"} від ${date(g.message.day)} через ${show(Math.round(record.delay / DAY))} ${plural(Math.round(record.delay / DAY), "день", "дні", "днів")}`);
            svg(strip, "text", { x: 62, y: 479, class: "note small" }, `Реакцій через тиждень і пізніше: ${authors.map((name, who) => `${brief(name, 12)} ${show(late[who])}`).join(", ")}. Так буває, коли гортають чат назад`);
            this.hover(strip, [`${authors[g.who]}: ${reactionName(g.emoji)}`, `Повідомлення: ${date(g.message.day)}, ${clock(g.message.seconds)}`, `Реакція через ${length(record.delay)}`]);
        } else svg(strip, "text", { x: 32, y: 468, class: "rx-end" }, "Реакцій через тиждень і пізніше цього року не було");
        this.notes(root, 508, ["Рахуються реакції двох головних авторів одне одному з відомим часом. Цятки — окремі реакції через тиждень і пізніше."]);
    }

    // ---------- Чек року ----------
    private receipt(parent: Element, messages: Message[], authors: string[]) {
        const items = receipt(messages, authors), list = weeks(messages, authors, this.year, this.bounds), [first, size] = yearSpan(this.year);
        const show = (n: number) => n.toLocaleString("uk-UA"), share = (n: number) => `${(100 * n / messages.length).toFixed(0)}%`;
        const strangers = items.reduce((sum, item) => sum + item.counts[authors.length], 0);
        const people = [...authors, ...(strangers ? ["Інші"] : [])];
        // висота паперу залежить від кількості рядків, а малюнок — від висоти паперу: короткий чек просто більший
        const wide = 320, x0 = 24, x1 = wide - 24, tall = 275 + items.length * 23 + people.length * 21, tooth = 16;
        const root = this.canvas(parent, wide, tall + 16), paper = svg(root, "g", { transform: "translate(0 8)" });
        const zigzag = Array.from({ length: wide / tooth * 2 + 1 }, (_, i) => [i * tooth / 2, i % 2 ? 0 : 7]);
        svg(paper, "path", { d: `M${zigzag.map(p => p.join(" ")).join("L")}L${zigzag.reverse().map(([x, y]) => `${x} ${tall - y}`).join("L")}Z`, class: "paper" });

        let y = 0;
        const write = (step: number, text: string, kind = "", x = wide / 2, anchor = "middle", fill = "") =>
            svg(paper, "text", { x, y: y += step, "text-anchor": anchor, class: ("receipt " + kind).trim(), ...(fill ? { style: "fill:" + fill } : {}) }, text);
        const pair = (step: number, name: string, value: string, lines: string[], kind = "", fill = "") => {
            write(step, name, kind, x0, "start", fill);
            write(0, value, kind, x1, "end", fill);
            this.hover(svg(paper, "rect", { x: x0 - 8, y: y - 16, width: wide - 32, height: 21, rx: 4, fill: "transparent", class: "pick" }), lines);
        };
        const cut = (step: number) => svg(paper, "path", { d: `M${x0} ${y += step}H${x1}`, class: "perforation" });

        const short = (day: number, full: boolean) => new Date(day * 86400000).toISOString().slice(0, 10).split("-").reverse().slice(0, full ? 3 : 2).join(".");
        const from = Math.max(first, this.bounds[0]), to = Math.min(first + size - 1, this.bounds[1]);
        write(42, "НАШ ЧАТ", "title");
        write(22, from === to ? short(to, true) : `${short(from, false)} – ${short(to, true)}`, "small");
        cut(14);
        items.forEach((item, k) => pair(k ? 23 : 26, item.name, show(item.total), [`${item.name}: ${show(item.total)} (${share(item.total)})`,
            ...people.map((name, i) => `${name}: ${show(item.counts[i])}`)]));
        cut(14);
        pair(28, "РАЗОМ", show(messages.length), [`Повідомлень за ${this.year} рік: ${show(messages.length)}`], "sum");
        people.forEach((name, i) => {
            const count = items.reduce((sum, item) => sum + item.counts[i], 0);
            pair(i ? 21 : 27, brief(name), show(count), [`${name}: ${show(count)} (${share(count)})`], "", INKS[i < authors.length ? i : 2]);
        });
        cut(14);
        const sleepless = nights(this.messages, undefined, this.year).length;
        write(23, "Знижка за безсонні ночі: 0%", "small");
        this.hover(svg(paper, "rect", { x: x0 - 8, y: y - 16, width: wide - 32, height: 21, rx: 4, fill: "transparent", class: "pick" }),
            [`Безсонних ночей за рік: ${sleepless}`, "Але знижок не буває"]);

        // штрихкод: одна риска на тиждень, товщина від нуля пропорційна кількості повідомлень. Тиждень тиші — пропуск
        const step = Math.min(12, (x1 - x0) / list.length), left = (wide - step * list.length) / 2, high = 46;
        const sums = list.map(w => w.counts.reduce((a, b) => a + b, 0)), max = Math.max(1, ...sums);
        y += 13;
        svg(paper, "path", { d: sums.map((n, k) => n ? `M${(left + k * step).toFixed(2)} ${y}h${Math.max(0.6, 0.86 * step * n / max).toFixed(2)}v${high}H${(left + k * step).toFixed(2)}Z` : "").join(""), class: "barcode" });
        list.forEach((w, k) => this.hover(svg(paper, "rect", { x: left + k * step, y, width: step, height: high, fill: "transparent", class: "pick" }), this.weekLines(w, authors)));
        y += high;
        write(22, `${list.length} ${plural(list.length, "тиждень", "тижні", "тижнів")}, дякуємо!`, "small");
    }

    // ---------- Випадковий спогад ----------
    private memory(parent: Element, _messages: Message[], authors: string[]) {
        const controls = this.whoButtons(parent, authors);
        const pool = this.records.filter(m => m.type === "text" && !m.forwarded && [...m.text].length >= 25
            && (this.who < 0 || authors.indexOf(m.author) === this.who));
        const draw = () => pool.length ? pool[window.crypto.getRandomValues(new Uint32Array(1))[0] % pool.length] : null;
        if (!this.picked || !pool.includes(this.picked)) this.picked = draw();
        this.snow(parent as HTMLElement);
        const again = html(controls, "button", "", "🎲 Інший спогад");
        html(controls, "span", "total", "З усього чату, не лише з вибраного року");
        if (!this.picked) { html(parent, "div", "empty", "Немає досить довгих текстових повідомлень."); return; }
        const card = html(parent, "div", "memory");
        const CONTEXT = 3;
        const fill = () => {
            const m = this.picked as Message;
            card.textContent = "";
            const index = this.records.indexOf(m);
            let main: HTMLElement | null = null;
            const bubble = (c: Message, isMain: boolean) => {
                const i = authors.indexOf(c.author);
                const node = html(card, "div", "bubble " + (isMain ? "main" : "ctx"));
                if (isMain) main = node;
                node.style.borderLeftColor = COLORS[i] || "#8c9bb0";
                const who = html(node, "div", "who");
                if (i >= 0) html(who, "i").style.background = COLORS[i];
                html(who, "span", "", `${c.author || "—"} • ${date(c.day)}, ${clock(c.seconds)}`);
                if (c.forwarded) html(who, "span", "forwarded", FORWARDED);
                const [icon, name] = TYPES[c.type] || ["🔔", c.type, ""];
                html(node, "div", "body-text", c.text || `${icon} ${name}${c.duration > 0 ? " " + mmss(c.duration) : ""}`);
            };
            this.records.slice(Math.max(0, index - CONTEXT), index).forEach(c => bubble(c, false));
            bubble(m, true);
            this.records.slice(index + 1, index + 1 + CONTEXT).forEach(c => bubble(c, false));
            if (main) {
                const node = main as HTMLElement;
                card.scrollTop = node.offsetTop - (card.clientHeight - node.offsetHeight) / 2;
            }
        };
        fill();
        again.onclick = () => {
            if (parent.querySelector(".fx")) return;
            this.picked = draw();
            const effect = html(parent, "div", "fx");
            if (window.crypto.getRandomValues(new Uint32Array(1))[0] % 2) {
                html(effect, "span", "sleigh", "🦌🦌🛷");
                [20, 40, 60, 80].forEach(x => {
                    const gift = html(effect, "span", "gift", "🎁");
                    gift.style.left = x + "%";
                    gift.style.animationDelay = ((x + 25) / 135 * 1.7).toFixed(2) + "s";
                });
            } else {
                html(effect, "span", "snowman", "⛄");
            }
            setTimeout(fill, 900);
            setTimeout(() => effect.remove(), 2000);
        };
    }

    /** Рядок «Цього дня» й «Повідомлень». Тло показує, хто написав: a0 і a1 — двоє головних авторів, інші лишаються сірими. */
    private messageRow(body: Element, m: Message, authors: string[], when: string[]) {
        const i = authors.indexOf(m.author), row = html(body, "tr", i >= 0 ? "a" + i : "");
        when.forEach(text => html(row, "td", "nowrap", text));
        const author = html(row, "td", "nowrap author");
        if (i >= 0) html(author, "i").style.background = COLORS[i];
        html(author, "span", "", m.author || "—");
        const [icon, name, color] = TYPES[m.type] || ["🔔", m.type, "#8c9bb0"];
        const badge = html(html(row, "td", "nowrap"), "span", "badge", `${icon} ${name}`);
        badge.style.borderColor = color;
        badge.style.background = color + "33";
        html(row, "td", "nowrap duration", m.duration > 0 ? mmss(m.duration) : "");
        const cell = html(row, "td", "message");
        if (m.forwarded) html(cell, "span", "forwarded", FORWARDED);
        html(cell, "span", "", m.text);
    }

    // ---------- Цей день у минулому ----------
    private past(parent: Element, _messages: Message[], authors: string[]) {
        const now = new Date();
        const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (!this.pastDay) this.pastDay = iso(now);
        const controls = html(parent, "div", "controls");
        const input = html(controls, "input") as HTMLInputElement;
        input.type = "date";
        input.value = this.pastDay;
        const today = html(controls, "button", "", "Сьогодні");
        html(controls, "span", "total", "Показано всі роки");
        const holder = html(parent, "div", "past");

        const draw = () => {
            holder.textContent = "";
            this.tooltip.style.display = "none";
            if (!/^\d{4}-\d\d-\d\d$/.test(this.pastDay)) { html(holder, "div", "empty", "Виберіть дату."); return; }
            const [, month, day] = this.pastDay.split("-").map(Number);
            const label = `${day} ${MONTHS[month - 1]}`;
            const hits = this.records.filter(m => {
                const d = new Date(m.day * 86400000);
                return d.getUTCMonth() + 1 === month && d.getUTCDate() === day;
            });
            const years = [...new Set(hits.map(m => yearOf(m.day)))].sort((a, b) => b - a);
            if (!years.length) {
                const all = [...new Set(this.records.map(m => yearOf(m.day)))].sort().join(", ");
                html(holder, "div", "empty", `${label}: повідомлень немає. Дані є за роки: ${all}.`);
                return;
            }
            years.forEach(year => {
                const list = hits.filter(m => yearOf(m.day) === year), ago = now.getFullYear() - year;
                html(holder, "div", "year-head", `${year} • ${label} • ${ago <= 0 ? "цього року" : ago + " " + plural(ago, "рік", "роки", "років") + " тому"} — повідомлень: ${list.length} (`
                    + authors.map(a => `${a}: ${list.filter(m => m.author === a).length}`).join(", ") + ")");
                const body = html(html(holder, "table"), "tbody");
                list.slice(0, 80).forEach(m => this.messageRow(body, m, authors, [clock(m.seconds)]));
                if (list.length > 80) html(holder, "div", "note-line", `… і ще ${list.length - 80}. Усі повідомлення дня є на вкладці «Повідомлення».`);
            });
        };
        input.onchange = () => { this.pastDay = input.value; draw(); };
        today.onclick = () => { this.pastDay = iso(now); input.value = this.pastDay; draw(); };
        draw();
    }

    // ---------- 9. Чомучка ----------
    private curious(parent: Element, messages: Message[], authors: string[]) {
        const data = writing(messages, authors);
        const root = this.canvas(parent, 800, 460);
        const block = (y: number, title: string, prize: string, values: number[]) => {
            const shares = values.map((n, i) => 100 * n / Math.max(1, data[i].textMessages));
            this.duel(root, y, title, authors, values, shares.map(s => `(${s.toFixed(1)}%)`));
            const tie = shares.length < 2 || shares[0] === shares[1];
            svg(root, "text", { x: 400, y: y + 112, "text-anchor": "middle", class: "big" },
                tie ? "Нічия" : `${prize}: ${authors[shares.indexOf(Math.max(...shares))]}`);
        };
        block(30, "❓ Повідомлень із запитанням", "🤔 Чомучка", data.map(d => d.questions));
        block(224, "❗ Повідомлень зі знаком оклику", "🎉 Емоційність", data.map(d => d.exclamations));
        this.notes(root, 440, ["Відсоток — від текстових повідомлень автора, без пересланих. Переможець — за відсотком."]);
    }

    // ---------- 10. Таблиця повідомлень ----------
    private table(parent: Element, _messages: Message[], authors: string[]) {
        const records = this.records.filter(m => yearOf(m.day) === this.year);
        const filter = this.filter;
        const names = [...new Set(records.map(m => m.author))].filter(a => a), types = [...new Set(records.map(m => m.type))];
        // у новому році вибраного автора чи типу може не бути: скидаємо лише це поле
        if (!names.includes(filter.author)) filter.author = "";
        if (!types.includes(filter.type)) filter.type = "";
        const controls = html(parent, "div", "controls");
        const search = html(controls, "input") as HTMLInputElement;
        search.type = "search";
        search.placeholder = "🔎 Пошук у тексті";
        search.value = filter.search;
        const choice = (all: string, values: [string, string][], current: string, apply: (v: string) => void) => {
            const select = html(controls, "select") as HTMLSelectElement;
            [["", all], ...values].forEach(([value, name]) => {
                const option = html(select, "option", "", name) as HTMLOptionElement;
                option.value = value;
                option.selected = value === current;
            });
            select.onchange = () => { apply(select.value); filter.page = 0; draw(); };
        };
        choice("Усі автори", names.map(a => [a, a]), filter.author, v => filter.author = v);
        choice("Усі типи", types.map(t => [t, TYPES[t] ? `${TYPES[t][0]} ${TYPES[t][1]}` : t]),
            filter.type, v => filter.type = v);
        const order = html(controls, "button");
        const pager = html(controls, "div", "pager");
        if (records.length) this.dateRow(parent, records[0].day, records[records.length - 1].day, () => { filter.page = 0; draw(); });
        const holder = html(parent, "div", "grid-holder");

        const draw = () => {
            this.tooltip.style.display = "none";
            order.textContent = filter.newest ? "↓ Спочатку нові" : "↑ Спочатку старі";
            const needle = filter.search.toLocaleLowerCase();
            const [since, until] = span(this.year, this.dates.from, this.dates.to);
            const found = records.filter(m => m.day >= since && m.day <= until && (!filter.author || m.author === filter.author)
                && (!filter.type || m.type === filter.type)
                && (!needle || m.text.toLocaleLowerCase().includes(needle)));
            if (filter.newest) found.reverse();
            const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
            filter.page = Math.max(0, Math.min(filter.page, pages - 1));

            pager.textContent = "";
            const step = (name: string, delta: number, disabled: boolean) => {
                const button = html(pager, "button", "", name) as HTMLButtonElement;
                button.disabled = disabled;
                button.onclick = () => { filter.page += delta; draw(); };
            };
            step("‹", -1, filter.page === 0);
            html(pager, "span", "", `${filter.page + 1} / ${pages} • знайдено: ${found.length}`);
            step("›", 1, filter.page >= pages - 1);

            holder.textContent = "";
            holder.scrollTop = 0;
            if (!found.length && records.length && (this.dates.from !== null || this.dates.to !== null)) {
                const others = filter.author || filter.type || needle ? " з такими фільтрами" : "";
                html(holder, "div", "empty", `${since === until ? dayOf(since) : `${dayOf(since)} – ${dayOf(until)}`} ${this.year}: повідомлень${others} немає. `
                    + `Дані за цей рік: ${dayOf(records[0].day)} – ${dayOf(records[records.length - 1].day)}.`);
                return;
            }
            const table = html(holder, "table");
            const header = html(html(table, "thead"), "tr");
            ["Дата", "Час", "Автор", "Тип", "Тривалість", "Повідомлення"].forEach(name => html(header, "th", "", name));
            const body = html(table, "tbody");
            found.slice(filter.page * PAGE_SIZE, (filter.page + 1) * PAGE_SIZE)
                .forEach(m => this.messageRow(body, m, authors, [date(m.day), clock(m.seconds)]));
        };
        search.oninput = () => { filter.search = search.value; filter.page = 0; draw(); };
        order.onclick = () => { filter.newest = !filter.newest; filter.page = 0; draw(); };
        draw();
    }

    /** Фільтр за датою, як зріз дат у Power BI: період, один день, з дати або по дату; поля й повзунок показують те саме.
     *  first і last — перший і останній день із записами у вибраному році. */
    private dateRow(parent: Element, first: number, last: number, redraw: () => void) {
        const dates = this.dates, year = this.year, [start, size] = yearSpan(year);
        const iso = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);
        const row = html(parent, "div", "controls dates");
        const mode = html(row, "select") as HTMLSelectElement;
        mode.setAttribute("aria-label", "Як вибирати дату");
        DATE_MODES.forEach(([value, name]) => {
            const option = html(mode, "option", "", name) as HTMLOptionElement;
            option.value = value;
            option.selected = value === dates.mode;
        });
        type Side = "from" | "to";
        const SIDES: Side[] = ["from", "to"];
        const field = (caption: string) => {
            const label = html(row, "label"), word = html(label, "span", "", caption), input = html(label, "input") as HTMLInputElement;
            input.type = "date";
            input.min = iso(start);
            input.max = iso(start + size - 1);
            return { label, word, input };
        };
        const fields = { from: field("з"), to: field("по") };
        const slider = html(row, "div", "slider"), rail = html(slider, "div", "rail"), fill = html(rail, "div", "fill");
        const grips = { from: html(rail, "div", "grip"), to: html(rail, "div", "grip") };
        const reset = html(row, "button", "", "✕ Увесь рік") as HTMLButtonElement;

        const inside = (day: number) => Math.max(first, Math.min(last, day));
        /** Де стоїть повзунок: вибрана дата, а без неї — край даних. */
        const spot = (side: Side, value = dates[side]) => value !== null ? inside(dayIn(year, value)) : side === "from" || dates.mode === "day" ? first : last;
        const uses = (side: Side) => dates.mode === "between" || dates.mode === (side === "from" ? "from" : "to") || dates.mode === "day" && side === "from";
        const paint = (from: number, to: number) => {
            const part = (day: number) => 100 * (day - first) / Math.max(1, last - first);
            const left = dates.mode === "to" ? first : from, right = dates.mode === "from" ? last : dates.mode === "day" ? from : to;
            fill.style.left = part(left).toFixed(2) + "%";
            fill.style.width = (part(right) - part(left)).toFixed(2) + "%";
            SIDES.forEach(side => {
                const day = side === "from" ? from : to, grip = grips[side];
                grip.style.left = part(day).toFixed(2) + "%";
                grip.setAttribute("aria-valuenow", String(day - first));
                grip.setAttribute("aria-valuetext", dayOf(day));
            });
        };
        /** Показує вибране в полях і на повзунку. Поле, у якому саме друкують, не чіпаємо. */
        const sync = () => {
            SIDES.forEach(side => {
                const { label, word, input } = fields[side], value = dates[side];
                label.style.display = grips[side].style.display = uses(side) ? "" : "none";
                word.style.display = dates.mode === "day" ? "none" : "";
                input.setAttribute("aria-label", dates.mode === "day" ? "День" : side === "from" ? "Початок" : "Кінець");
                if (document.activeElement !== input) input.value = value !== null ? iso(dayIn(year, value)) : dates.mode === "day" ? "" : iso(spot(side));
            });
            paint(spot("from"), spot("to"));
            reset.disabled = dates.mode === "between" && dates.from === null && dates.to === null;
        };
        const apply = (from: number | null, to: number | null) => {
            if (from === dates.from && to === dates.to) { sync(); return; }
            dates.from = from;
            dates.to = to;
            sync();
            redraw();
        };

        mode.onchange = () => {
            const was = dates.from ?? dates.to, next = dates.mode = mode.value as DateMode;
            // «Один день» починає з початку вибраного періоду, а без нього — з дня, що зараз угорі таблиці
            const day = was ?? monthDay(this.filter.newest ? last : first);
            if (next === "day") apply(day, day);
            else apply(next === "to" ? null : dates.from, next === "from" ? null : dates.to);
        };
        reset.onclick = () => { dates.mode = mode.value = "between"; apply(null, null); };

        SIDES.forEach(side => {
            const { input } = fields[side];
            // доки друкують «20», поле встигає побути «2»: другу межу щоразу рахуємо від тієї, що була до редагування
            let before: number | null | undefined;
            input.onfocus = () => { before = dates[side === "from" ? "to" : "from"]; };
            input.onblur = () => { before = undefined; sync(); };
            input.onchange = () => {
                const day = input.value ? toDay(input.value) : NaN;
                if (input.value && !(day >= start && day < start + size)) return;          // рік ще не дописано або він інший
                const value = input.value ? monthDay(day) : null;
                if (dates.mode !== "between") { apply(side === "from" ? value : null, side === "to" || dates.mode === "day" ? value : null); return; }
                let other = before === undefined ? dates[side === "from" ? "to" : "from"] : before;
                // початок пізніше за кінець: друга межа переходить на ту саму дату
                if (value !== null && other !== null && (side === "from" ? value > other : value < other)) other = value;
                if (side === "from") apply(value, other); else apply(other, value);
            };
        });

        /** Повзунок на краю даних означає «без межі», інакше дні, що ще завантажуються, не потрапили б у період. */
        const settle = (from: number, to: number) => {
            if (dates.mode === "day") apply(monthDay(from), monthDay(from));
            else apply(dates.mode === "to" || from <= first ? null : monthDay(from), dates.mode === "from" || to >= last ? null : monthDay(to));
        };
        const moved = (side: Side, day: number): [number, number] => {
            const from = spot("from"), to = spot("to"), at = inside(day);
            if (dates.mode !== "between") return [at, at];
            return side === "from" ? [Math.min(at, to), to] : [from, Math.max(at, from)];
        };
        SIDES.forEach(side => {
            const grip = grips[side];
            grip.tabIndex = 0;
            grip.setAttribute("role", "slider");
            grip.setAttribute("aria-label", side === "from" ? "Початок" : "Кінець");
            grip.setAttribute("aria-valuemin", "0");
            grip.setAttribute("aria-valuemax", String(last - first));
            grip.onkeydown = event => {
                const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7, Home: first - last, End: last - first }[event.key];
                if (!step) return;
                event.preventDefault();
                settle(...moved(side, spot(side) + step));
            };
        });
        let drag: { side: Side | null; shift: number; x: number; to: [number, number] } | null = null;
        const dayAt = (x: number) => {
            const box = rail.getBoundingClientRect();
            return Math.round(first + (last - first) * (x - box.left) / Math.max(1, box.width));
        };
        const pull = (x: number) => {
            if (!drag) return;
            // обидва повзунки на одному дні: котрий тягнуть, видно з напряму
            if (!drag.side) { if (Math.abs(x - drag.x) < 3) return; drag.side = x < drag.x ? "from" : "to"; }
            const [from, to] = drag.to = moved(drag.side, dayAt(x + drag.shift));
            paint(from, to);
            SIDES.forEach(side => { fields[side].input.value = iso(side === "from" ? from : to); });
        };
        slider.onpointerdown = event => {
            if (event.button) return;
            const box = rail.getBoundingClientRect(), x = event.clientX;
            const far = (side: Side) => uses(side) ? box.left + box.width * (spot(side) - first) / Math.max(1, last - first) - x : Infinity;
            const a = far("from"), b = far("to"), near: Side = Math.abs(a) < Math.abs(b) || a === b && a > 0 ? "from" : "to";
            const shift = near === "from" ? a : b, held = Math.abs(shift) <= GRIP;
            drag = { side: held && a === b ? null : near, shift: held ? shift : 0, x, to: [spot("from"), spot("to")] };
            slider.setPointerCapture?.(event.pointerId);
            if (!held) pull(x);
        };
        slider.onpointermove = event => pull(event.clientX);
        // таблицю перемальовуємо, коли повзунок відпустили, як це робить Power BI
        slider.onpointerup = () => {
            const done = drag;
            drag = null;
            if (done && String(done.to) !== String([spot("from"), spot("to")])) settle(...done.to); else sync();
        };
        slider.onpointercancel = () => { drag = null; sync(); };
        sync();
    }

    // ---------- Як розроблявся візуал ----------
    /** Рядки підпису не довші за limit літер. */
    private wrap(text: string, limit: number): string[] {
        return text.split(" ").reduce<string[]>((lines, word) => {
            const last = lines[lines.length - 1];
            if (last !== undefined && last.length + 1 + word.length <= limit) lines[lines.length - 1] = last + " " + word;
            else lines.push(word);
            return lines;
        }, []);
    }

    /** Прозорий прямокутник поверх малюнка: наводити можна на всю картку, а не лише на лінії. */
    private zone(root: SVGElement, x: number, y: number, width: number, height: number, lines: string[]) {
        this.hover(svg(root, "rect", { x: x.toFixed(1), y, width: width.toFixed(1), height, rx: 14, fill: "transparent", class: "hit" }), lines);
    }

    private making(parent: Element) {
        const controls = html(parent, "div", "controls"), holder = html(parent, "div", "snowwrap");
        // звичайне посилання в ізольованій рамці не відкриється, тому просимо Power BI
        const link = html(controls, "button", "on", "Код на GitHub ↗");
        link.onclick = () => this.host.launchUrl(REPO);
        this.hover(link, ["Код візуалу на GitHub", "Відкриється в новій вкладці браузера. Power BI може попросити підтвердження.", "Якщо не відкрилося, введіть адресу, що поруч."]);
        html(controls, "span", "address", REPO.replace("https://", ""));

        const height = 560, [root, wide] = this.broad(holder, height);
        this.farStars(root, height);
        this.pipeline(root, wide);
        this.packing(root, 16, wide * 0.38);
        this.releases(root, wide * 0.44, wide - 16);
    }

    /** Верх: шлях від таблиці до малюнка. */
    private pipeline(root: SVGElement, wide: number) {
        const gap = Math.max(26, wide * 0.035), top0 = 62, tall = 176, own = (wide - 56 - 4 * gap) / 5;
        const at = (i: number) => 28 + i * (own + gap), floor = top0 + tall;
        this.head(root, 24, "Від таблиці до малюнка");

        // рамка довкола того, що працює всередині візуалу
        const from = at(2) - gap / 2 + 2, room = wide - from - 6;
        svg(root, "rect", { x: from.toFixed(1), y: 40, width: room.toFixed(1), height: 262, rx: 20, class: "sandbox" });
        svg(root, "text", { x: wide - 14, y: 30, "text-anchor": "end", class: "caption frame" }, "ізольована рамка");
        this.zone(root, from, 40, room, 262, ["Ізольована рамка", "Кожен візуал працює у власній рамці, щоб не заважати решті звіту.",
            "Сам відкрити нову вкладку він не може, тому посилання відкриває Power BI."]);

        const steps: { name: string; file: string; text: string; tip: string[] }[] = [
            { name: "Таблиця", file: "messages", text: "повідомлення чату", tip: ["Таблиця messages", "Її готує скрипт Python з експорту чату Telegram.", `Зараз візуал отримав рядків: ${this.rows.toLocaleString("uk-UA")}`] },
            { name: "Опис полів", file: "capabilities.json", text: "що візуалу потрібно", tip: ["Файл capabilities.json", "Перелік полів, які приймає візуал. За ним Power BI показує, куди їх перетягнути.", `Обов'язкових полів ${ROLES.length}, додаткових ${OPTIONAL.length}`] },
            { name: "update()", file: "options.dataViews", text: "Power BI передає дані", tip: ["Функція update()", "Power BI викликає її щоразу, коли змінилися дані, фільтр або розмір.", `Дані приходять порціями до ${ROWS_AT_ONCE.toLocaleString("uk-UA")} рядків.`] },
            { name: "Код", file: "stats.ts, visual.ts", text: "рахує й малює", tip: ["Код мовою TypeScript", "stats.ts рахує, visual.ts малює.", `Понад ${CODE_LINES.toLocaleString("uk-UA")} рядків, перевіряють їх понад ${AUTOTESTS} автотестів.`] },
            { name: "Малюнок", file: "SVG", text: "екран у звіті", tip: ["Малюнок у форматі SVG", "Це не готова картинка, а опис: коло тут, лінія там, підпис поруч.", "Тому він чіткий за будь-якого розміру."] }
        ];
        steps.forEach(({ name, file, text, tip }, i) => {
            const x = at(i), cx = x + own / 2;
            svg(root, "rect", { x: x.toFixed(1), y: top0, width: own.toFixed(1), height: tall, rx: 14, class: "card" });
            svg(root, "path", { d: `M${(x + 12).toFixed(1)} ${top0}H${(x + own - 12).toFixed(1)}`, class: "snowline" });
            this.sketch(root, i, cx, top0 + 48);
            svg(root, "text", { x: cx.toFixed(1), y: top0 + 114, "text-anchor": "middle", class: i === 2 ? "step mono" : "step" }, name);
            this.wrap(text, Math.floor(own / 9)).forEach((line, k) =>
                svg(root, "text", { x: cx.toFixed(1), y: top0 + 137 + 19 * k, "text-anchor": "middle", class: "caption" }, line));
            if (own > 170) svg(root, "text", { x: cx.toFixed(1), y: top0 + 163, "text-anchor": "middle", class: "slot-name file" }, file);
            if (i) this.arrow(root, `M${(x - gap + 3).toFixed(1)} ${top0 + 48}H${(x - 5).toFixed(1)}`, x - 5, top0 + 48, 0);
            this.zone(root, x, top0, own, tall, tip);
        });

        // два кола: Power BI кличе update() знову, а клік усередині перемальовує екран без нього
        const loop = (a: number, b: number, middle: number, lines: string[], text: string) => {
            this.arrow(root, `M${b.toFixed(1)} ${floor + 5}V${floor + 14}Q${b.toFixed(1)} ${floor + 24} ${(b - Math.sign(b - a) * 10).toFixed(1)} ${floor + 24}H${(a + Math.sign(b - a) * 10).toFixed(1)}Q${a.toFixed(1)} ${floor + 24} ${a.toFixed(1)} ${floor + 14}V${floor + 7}`, a, floor + 5, -90, "loop");
            svg(root, "text", { x: middle.toFixed(1), y: floor + 46, "text-anchor": "middle", class: "caption" }, text);
            this.zone(root, Math.min(a, b) - 8, floor + 6, Math.abs(b - a) + 16, 48, lines);
        };
        loop(at(2) + own * 0.35, at(0) + own / 2, (at(0) + own / 2 + from) / 2, ["Коли все повторюється", "Змінився фільтр, дані або розмір візуалу: Power BI знову викликає update()."], "новий фільтр: усе ще раз");
        loop(at(3) + own / 2, at(4) + own / 2, at(3) + own + gap / 2, ["Кнопки й підказки", "Клік по кнопці: код малює інший екран з тих самих даних.", "Наведення: код показує підказку, як оця."], "клік: малюємо знову");
    }

    /** Лінія зі стрілкою на кінці; turn — напрям стрілки, 0 — праворуч. */
    private arrow(root: SVGElement, d: string, x: number, y: number, turn: number, kind = "") {
        svg(root, "path", { d, class: "wireline " + kind });
        svg(root, "path", { d: "M-9 -6L1 0L-9 6Z", transform: `translate(${x.toFixed(1)} ${y}) rotate(${turn})`, class: "arrowhead " + kind });
    }

    /** Малюнок у картці кроку i: таблиця, поля, порція рядків, код, екран. */
    private sketch(root: SVGElement, i: number, cx: number, cy: number) {
        const g = svg(root, "g", { transform: `translate(${cx.toFixed(1)} ${cy})` });
        const box = (x: number, y: number, width: number, height: number, fill: string, rx = 3) => svg(g, "rect", { x, y, width, height, rx, fill });
        if (i === 0) {
            box(-48, -31, 96, 14, "#f2d58a");
            [0, 1, 2].forEach(r => [[-48, 22], [-23, 26], [6, 42]].forEach(([x, width], c) => box(x, -13 + 16 * r, width, 12, c === 1 ? COLORS[r % 2] : "#3a5578")));
        } else if (i === 1) {
            ["date", "author", "text"].forEach((name, r) => {
                svg(g, "rect", { x: -46, y: -32 + 23 * r, width: 92, height: 20, rx: 10, class: "slot" });
                svg(g, "text", { x: 0, y: -17 + 23 * r, "text-anchor": "middle", class: "slot-name" }, name);
            });
        } else if (i === 2) {
            [0, 1, 2].forEach(r => box(-58, -24 + 18 * r, 34, 12, COLORS[r % 2]));
            svg(g, "path", { d: "M-16 0H2M-5 -7L3 0L-5 7", class: "wireline" });
            svg(g, "text", { x: 35, y: 12, "text-anchor": "middle", class: "braces" }, "{}");
        } else if (i === 3) {
            [[-48, 34, "#a78bea"], [-36, 52, "#7fd0ff"], [-36, 30, "#f2d58a"], [-24, 58, "#7fd0ff"], [-48, 16, "#a78bea"]].forEach(([x, width, fill], r) =>
                box(x as number, -31 + 13 * r, width as number, 7, fill as string, 3.5));
        } else {
            for (let c = 0; c < 7; c++) for (let r = 0; r < 4; r++) svg(g, "rect", { x: -48 + 14 * c, y: -29 + 14 * r, width: 11, height: 11, rx: 2.5,
                fill: "#dff3ff", opacity: (0.15 + 0.85 * noise(c * 4 + r, 61)).toFixed(2) });
        }
    }

    /** Ліворуч унизу: з чого складається файл .pbiviz і як він потрапляє у звіт. */
    private packing(root: SVGElement, left: number, right: number) {
        const parts = ["код", "стилі", "іконка", "опис полів"], top0 = 366, chip = 104, cx = (left + chip + 34 + right) / 2 + 8, middle = 430;
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 340, "text-anchor": "middle", class: "label" }, "Усе в одному файлі");
        parts.forEach((name, i) => {
            const y = top0 + 34 * i;
            svg(root, "rect", { x: left, y, width: chip, height: 27, rx: 13, class: "slot" });
            svg(root, "text", { x: left + chip / 2, y: y + 19, "text-anchor": "middle", class: "caption" }, name);
            svg(root, "path", { d: `M${left + chip + 4} ${y + 13.5}C${left + chip + 24} ${y + 13.5} ${left + chip + 14} ${middle} ${(cx - 58).toFixed(1)} ${middle}`, class: "wireline" });
        });
        this.arrow(root, "", cx - 50, middle, 0);
        // подарунок: файл, який імпортують у звіт
        const g = svg(root, "g", { transform: `translate(${cx.toFixed(1)} ${middle})` });
        svg(g, "rect", { x: -44, y: -22, width: 88, height: 60, rx: 6, class: "gift-box" });
        svg(g, "rect", { x: -50, y: -36, width: 100, height: 20, rx: 5, class: "gift-lid" });
        svg(g, "path", { d: "M0 -36V38M0 -36C-30 -64 -40 -36 0 -36C40 -36 30 -64 0 -36", class: "ribbon" });
        svg(root, "text", { x: cx.toFixed(1), y: middle + 64, "text-anchor": "middle", class: "step mono" }, ".pbiviz");
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 528, "text-anchor": "middle", class: "caption" }, "Файл імпортують у звіт Power BI");
        this.zone(root, left - 8, top0 - 12, right - left + 16, 174, ["Файл .pbiviz", "Програма pbiviz складає код, стилі, іконку й опис полів в один файл.", "Його імпортують у звіт, і візуал з'являється поруч зі стандартними."]);
    }

    /** Праворуч унизу: скільки екранів було у випусках. */
    private releases(root: SVGElement, left: number, right: number) {
        const ground = 484, tall = 96, step = (right - left) / (RELEASES.length + 1), most = Math.max(...RELEASES.map(r => r.screens)), half = Math.min(38, step * 0.32);
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 340, "text-anchor": "middle", class: "label" }, "Скільки екранів було у версіях");
        svg(root, "path", { d: `M${left.toFixed(1)} ${ground}H${right.toFixed(1)}`, class: "snowline" });
        const sign = (cx: number, version: string, when: string) => {
            svg(root, "text", { x: cx.toFixed(1), y: ground + 23, "text-anchor": "middle", class: "caption strong" }, version);
            svg(root, "text", { x: cx.toFixed(1), y: ground + 44, "text-anchor": "middle", class: "caption" }, when);
        };
        const start = left + step / 2;
        svg(root, "rect", { x: (start - 25).toFixed(1), y: ground - 62, width: 50, height: 58, rx: 5, class: "slot" });
        svg(root, "text", { x: start.toFixed(1), y: ground - 27, "text-anchor": "middle", class: "slot-name" }, ".py");
        sign(start, "скрипт", "8 гру");
        this.zone(root, start - step / 2 + 3, 356, step - 6, 178, ["Спершу скрипт експорту", "Програма мовою Python перетворює експорт Telegram на таблиці для Power BI."]);
        RELEASES.forEach(({ version, when, screens, note }, i) => {
            const cx = left + step * (i + 1.5), y = ground - tall * screens / most, now = i === RELEASES.length - 1;
            svg(root, "rect", { x: (cx - half).toFixed(1), y: y.toFixed(1), width: (2 * half).toFixed(1), height: (ground - y).toFixed(1), rx: 4, class: now ? "release now" : "release" });
            svg(root, "path", { d: `M${(cx - half + 2).toFixed(1)} ${y.toFixed(1)}H${(cx + half - 2).toFixed(1)}`, class: "snowline" });
            svg(root, "text", { x: cx.toFixed(1), y: (y - 10).toFixed(1), "text-anchor": "middle", class: "count" }, String(screens));
            sign(cx, version, when);
            this.zone(root, cx - step / 2 + 3, 356, step - 6, 178, [`Версія ${version}, ${when}`, `${plural(screens, "Екран", "Екрани", "Екранів")}: ${screens}`, note]);
        });
    }

    // ---------- Експорт JSON ----------
    private exportJson(parent: Element) {
        const controls = html(parent, "div", "controls"), holder = html(parent, "div", "snowwrap");
        const link = html(controls, "button", "on", "Скрипт на GitHub ↗");
        link.onclick = () => this.host.launchUrl(SCRIPT);
        this.hover(link, ["Скрипт tg_to_powerbi.py на GitHub", "Відкриється в новій вкладці браузера. Power BI може попросити підтвердження.", "Якщо не відкрилося, введіть адресу, що поруч."]);
        html(controls, "span", "address", SCRIPT.replace("https://", ""));

        const height = 600, [root, wide] = this.broad(holder, height);
        this.farStars(root, height);
        this.head(root, 24, "Від result.json до таблиць");
        const gap = Math.max(26, wide * 0.03), room = wide - 32 - 2 * gap;
        const a = [16, 16 + room * 0.36], b = [a[1] + gap, a[1] + gap + room * 0.27], c = [b[1] + gap, wide - 16];
        const records = this.records, count = (test: (m: Message) => boolean) => records.filter(test).length;
        const kinds = new Map<string, number>();
        records.forEach(m => kinds.set(m.type, (kinds.get(m.type) || 0) + 1));
        const facts: JsonFacts = {
            rows: this.rows, kinds: [...kinds].sort((x, y) => y[1] - x[1]),
            forwarded: this.linkedRoles.includes("forwarded") ? count(m => !!m.forwarded) : null,
            stickers: this.linkedRoles.includes("sticker") ? count(m => !!m.sticker) : null,
            reactions: this.linkedRoles.includes("reactions") ? records.reduce((all, m) => all + (m.reactions || []).length, 0) : null,
            timed: count(m => m.duration > 0)
        };
        this.jsonLines(root, a[0], a[1], facts);
        this.scriptSteps(root, b[0], b[1], facts);
        this.csvTables(root, c[0], c[1], facts);
        [a[1], b[1]].forEach(x => this.arrow(root, `M${(x + 4).toFixed(1)} 250H${(x + gap - 6).toFixed(1)}`, x + gap - 6, 250, 0));
        this.lacking(root, 16, wide / 2 - gap / 2, "Чого в експорті немає", EXPORT_LACKS);
        this.lacking(root, wide / 2 + gap / 2, wide - 16, "Що скрипт не переносить", SCRIPT_DROPS);
    }

    /** Ліворуч: поля одного повідомлення в result.json; ті, що скрипт не бере, закреслені. */
    private jsonLines(root: SVGElement, left: number, right: number, facts: JsonFacts) {
        const top0 = 74, step = 18.5, chars = Math.floor((right - left - 46) / 7.8);
        svg(root, "text", { x: ((left + right) / 2).toFixed(1), y: 60, "text-anchor": "middle", class: "step mono" }, "result.json");
        svg(root, "rect", { x: left, y: top0, width: (right - left).toFixed(1), height: step * (JSON_FIELDS.length + 2) + 14, rx: 14, class: "card" });
        const line = (y: number, text: string, kind: string) => svg(root, "text", { x: left + 30, y, class: "json " + kind }, text);
        line(top0 + 24, "{", "");
        JSON_FIELDS.forEach(({ key, value, kept, tip }, i) => {
            const y = top0 + 24 + step * (i + 1), full = `  "${key}": ${value},`;
            line(y, full.length > chars ? `  "${key}": …,` : full, kept ? "" : "gone");
            if (kept) svg(root, "circle", { cx: left + 16, cy: y - 5, r: 4, class: kept === true ? "kept" : "kept sign" });
            else svg(root, "text", { x: left + 16, y, "text-anchor": "middle", class: "json gone mark" }, "×");
            this.zone(root, left + 4, y - 14, right - left - 8, step, [`"${key}"`, ...tip(facts)]);
        });
        line(top0 + 24 + step * (JSON_FIELDS.length + 1), "}", "");
        const legend = top0 + step * (JSON_FIELDS.length + 2) + 36;
        [["●", "у таблиці"], ["○", "лише тип"], ["×", "не бере"]].forEach(([sign, text], i) => {
            const x = left + 8 + i * (right - left) / 3;
            svg(root, "text", { x: x.toFixed(1), y: legend, class: i === 2 ? "json gone mark" : "json kept-sign" }, sign);
            svg(root, "text", { x: (x + 16).toFixed(1), y: legend, class: "caption small" }, text);
        });
    }

    /** Посередині: що скрипт робить із полями, крок за кроком. */
    private scriptSteps(root: SVGElement, left: number, right: number, facts: JsonFacts) {
        const top0 = 74, tall = 40, space = 7, cx = (left + right) / 2;
        svg(root, "text", { x: cx.toFixed(1), y: 60, "text-anchor": "middle", class: "step mono" }, "tg_to_powerbi.py");
        SCRIPT_STEPS.forEach(({ name, text, tip }, i) => {
            const y = top0 + i * (tall + space);
            svg(root, "rect", { x: left, y, width: (right - left).toFixed(1), height: tall, rx: 10, class: "card" });
            svg(root, "text", { x: cx.toFixed(1), y: y + 17, "text-anchor": "middle", class: "caption strong" }, name);
            svg(root, "text", { x: cx.toFixed(1), y: y + 34, "text-anchor": "middle", class: "caption small" }, text);
            this.zone(root, left, y, right - left, tall, [name, ...tip(facts)]);
        });
    }

    /** Праворуч: чотири таблиці CSV і що з кожною робить візуал. */
    private csvTables(root: SVGElement, left: number, right: number, facts: JsonFacts) {
        let y = 74;
        const cx = (left + right) / 2, chars = Math.floor((right - left - 24) / 7.9);
        svg(root, "text", { x: cx.toFixed(1), y: 60, "text-anchor": "middle", class: "step" }, "4 таблиці CSV");
        CSV_TABLES.forEach(({ name, columns, use, tip }, i) => {
            const lines = this.wrap(columns, chars), tall = 50 + 17 * lines.length;
            svg(root, "rect", { x: left, y, width: (right - left).toFixed(1), height: tall, rx: 10, class: i ? "card" : "card chosen" });
            svg(root, "text", { x: left + 12, y: y + 21, class: "slot-name" }, name + ".csv");
            lines.forEach((text, k) => svg(root, "text", { x: left + 12, y: y + 40 + 17 * k, class: "json small" }, text));
            svg(root, "text", { x: left + 12, y: y + tall - 9, class: i ? "caption small" : "caption small taken" }, use);
            this.zone(root, left, y, right - left, tall, [name + ".csv", ...tip(facts)]);
            y += tall + 8;
        });
    }

    /** Унизу: підписи-острівці про те, чого бракує. */
    private lacking(root: SVGElement, left: number, right: number, title: string, items: [string, string[]][]) {
        const top0 = 504, high = 27, pad = 10;
        svg(root, "text", { x: left + 4, y: top0 - 12, class: "caption strong" }, title);
        let x = left, row = 0;
        items.forEach(([text, tip]) => {
            const width = text.length * 7.6 + 2 * pad;
            if (x > left && x + width > right) { x = left; row++; }
            const y = top0 + row * (high + 7);
            svg(root, "rect", { x: x.toFixed(1), y, width: width.toFixed(1), height: high, rx: 13, class: "slot" });
            svg(root, "text", { x: (x + width / 2).toFixed(1), y: y + 18, "text-anchor": "middle", class: "caption small" }, text);
            this.zone(root, x, y, width, high, [text, ...tip]);
            x += width + 8;
        });
    }
}
