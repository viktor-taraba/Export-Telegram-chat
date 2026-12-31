export interface Message {
    id: number;
    day: number;          // номер дня від 1970-01-01
    seconds: number;      // секунди від півночі
    author: string;
    type: string;
    duration: number;
    text: string;
    forwarded?: boolean;  // текст написав хтось інший
    sticker?: string;     // емодзі, до якого прив'язаний стікер
    reactions?: Reacted[];          // реакції на це повідомлення, якщо задано поле reactions
    on?: Message;         // лише в записі-відповіді реакцією (type "reaction"): повідомлення, на яке відреагували
    emoji?: string;       // і емодзі цієї реакції
}

/** Реакція: емодзі (paid — платна, custom — власний емодзі Telegram), хто відреагував і коли (секунди від 1970 за місцевим часом). Невідомо хто — "", невідомо коли — NaN. */
export interface Reacted { emoji: string; author: string; at: number; }

const CONTENT = new Set(["text", "voice_message", "video_message", "video_file", "sticker", "animation",
    "photo", "file", "poll", "location", "contact", "audio_file", "game", "invoice", "giveaway", "unknown"]);

/**
 * Емодзі: прапори, цифри в рамці, ©®™ лише з U+FE0F і решта Extended_Pictographic разом із кольором шкіри,
 * складеними емодзі та прапорами країн Британії. Той самий набір, що й у tg_to_powerbi.py.
 */
const PICT = "(?![\\u00A9\\u00AE\\u2122])\\p{Extended_Pictographic}[\\uFE0F\\u{1F3FB}-\\u{1F3FF}]*[\\u{E0020}-\\u{E007F}]*";
export const EMOJI = new RegExp("\\p{Regional_Indicator}{2}|[0-9#*]\\uFE0F?\\u20E3|[\\u00A9\\u00AE\\u2122]\\uFE0F|"
    + PICT + "(?:\\u200D" + PICT + ")*", "gu");

/** Один запис для всіх варіантів емодзі: Telegram пише серце то з невидимим U+FE0F, то без нього. */
export function sameEmoji(emoji: string): string {
    const bare = emoji.replace(/\uFE0F/g, "");
    if (bare.endsWith("\u20E3")) return bare.slice(0, -1) + "\uFE0F\u20E3";
    return bare.length === 1 ? bare + "\uFE0F" : bare;     // довжина 1: один символ до U+FFFF
}

export const emojis = (text: string): string[] => (text.match(EMOJI) || []).map(sameEmoji);

/** Рядок "…T…Z" (Power BI віддає дату й час як UTC-момент місцевого часу): читаємо його місцевим часом. */
const zoned = (text: string): Date | null => {
    if (!/\dT\d.*(Z|[+-]\d\d:?\d\d)$/.test(text)) return null;
    const d = new Date(text);
    return isNaN(d.getTime()) ? null : d;
};

const isDate = (v: unknown): v is Date => Object.prototype.toString.call(v) === "[object Date]";

/** Приймає Date або рядок "2026-12-08"; повертає NaN, якщо це не дата. */
export function toDay(value: unknown): number {
    if (isDate(value)) {
        // Power BI може віддати північ за місцевим часом, за UTC або з іншим зсувом:
        // перераховуємо в місцевий час і беремо найближчу північ.
        const local = value.getTime() - value.getTimezoneOffset() * 60000;
        return Math.round(local / 86400000);
    }
    const text = String(value);
    const z = zoned(text);
    if (z) return Math.round((z.getTime() - z.getTimezoneOffset() * 60000) / 86400000);
    const iso = /^(\d{4})-(\d\d)-(\d\d)/.exec(text);
    if (iso) return Date.UTC(+iso[1], +iso[2] - 1, +iso[3]) / 86400000;
    const dotted = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(text);          // 08.12.2026 = день.місяць.рік
    if (dotted) return Date.UTC(+dotted[3], +dotted[2] - 1, +dotted[1]) / 86400000;
    const slashed = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text);        // 12/8/2026 = місяць/день/рік
    return slashed ? Date.UTC(+slashed[3], +slashed[1] - 1, +slashed[2]) / 86400000 : NaN;
}

export function toSeconds(value: unknown): number {
    if (isDate(value)) {
        return value.getHours() * 3600 + value.getMinutes() * 60 + value.getSeconds();
    }
    const z = zoned(String(value));
    if (z) return z.getHours() * 3600 + z.getMinutes() * 60 + z.getSeconds();
    const m = /(\d{1,2}):(\d\d)(?::(\d\d))?/.exec(String(value));
    return m ? +m[1] * 3600 + +m[2] * 60 + +(m[3] || 0) : NaN;
}

/** Лише справжні повідомлення (без службових подій), у хронологічному порядку. */
export function ordered(rows: Message[]): Message[] {
    return rows
        .filter(m => !isNaN(m.day) && !isNaN(m.seconds))
        .sort((a, b) => a.day - b.day || a.seconds - b.seconds || a.id - b.id);
}

export const clean = (rows: Message[]): Message[] => rows.filter(m => CONTENT.has(m.type) && m.author);

export const yearOf = (day: number): number => new Date(day * 86400000).getUTCFullYear();

/** Секунди від 1970-01-01 за місцевим часом. */
const absolute = (m: Message): number => m.day * 86400 + m.seconds;
/** Чи належить день вибраному року; без року підходить будь-який. */
const inYear = (day: number, year?: number): boolean => year === undefined || yearOf(day) === year;

/** Рік за замовчуванням: 2026, а якщо його немає в даних, то останній наявний. */
export const DEFAULT_YEAR = 2026;
export const pickYear = (years: number[], chosen: number | null): number =>
    chosen !== null && years.includes(chosen) ? chosen
        : years.includes(DEFAULT_YEAR) ? DEFAULT_YEAR : Math.max(...years);

/** Перший і останній день, за які є записи. Про дні поза цими межами нічого не відомо. */
export type Bounds = [number, number];
export const bounds = (records: Message[]): Bounds =>
    records.length ? [records[0].day, records[records.length - 1].day] : [0, -1];
export const covered = (day: number, [first, last]: Bounds): boolean => day >= first && day <= last;

// ---------- фільтр за датою ----------
/** Дата без року: 1231 — 31 грудня. Так вибраний період лишається тим самим, коли міняють рік. */
export const monthDay = (day: number): number => {
    const d = new Date(day * 86400000);
    return (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
/** Та сама дата в році year; 29 лютого в невисокосному році стає 28-м. */
export const dayIn = (year: number, value: number): number => {
    const month = Math.floor(value / 100), last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return Date.UTC(year, month - 1, Math.min(value % 100, last)) / 86400000;
};
/** Перший і останній день вибраного періоду, обидва входять. null — без межі з цього боку. */
export const span = (year: number, from: number | null, to: number | null): [number, number] =>
    [dayIn(year, from ?? 101), dayIn(year, to ?? 1231)];

/** 129 -> "2 хв 9 с", 7325 -> "2 год 2 хв". Спершу округлення, щоб не було "1 хв 60 с". */
export function length(seconds: number): string {
    const total = Math.round(seconds), h = Math.floor(total / 3600), m = Math.floor(total / 60) % 60;
    return h ? `${h} год ${m} хв` : m ? `${m} хв ${total % 60} с` : `${total} с`;
}

/** Двоє найактивніших; порядок стабільний (за українською абеткою), щоб кольори не мінялися між роками й не залежали від мови браузера. */
export function mainAuthors(messages: Message[]): string[] {
    return top(count(messages, m => m.author), 2).map(e => e[0]).sort((a, b) => a.localeCompare(b, "uk"));
}

export function count<T>(items: T[], key: (item: T) => string | number): Map<string, number> {
    const result = new Map<string, number>();
    for (const item of items) {
        const k = String(key(item));
        result.set(k, (result.get(k) || 0) + 1);
    }
    return result;
}

export const top = (map: Map<string, number>, n: number): [string, number][] =>
    [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

export interface Day { day: number; total: number; byAuthor: number[]; emojis: [string, number][]; }

/** Усі дні від першого до останнього повідомлення, включно з тихими. */
export function days(messages: Message[], authors: string[]): Day[] {
    if (!messages.length) return [];
    const first = messages[0].day, last = messages[messages.length - 1].day;
    const result: Day[] = [];
    const found: string[][] = [];
    for (let day = first; day <= last; day++) {
        result.push({ day, total: 0, byAuthor: authors.map(() => 0), emojis: [] });
        found.push([]);
    }
    for (const m of messages) {
        const d = result[m.day - first];
        d.total++;
        const i = authors.indexOf(m.author);
        if (i >= 0) d.byAuthor[i]++;
        found[m.day - first].push(...ownEmojis(m));
    }
    for (const r of reactionEmojis(messages)) if (r.day >= first && r.day <= last) found[r.day - first].push(r.emoji);
    result.forEach((d, i) => d.emojis = top(count(found[i], e => e), 5));
    return result;
}

/** Емодзі повідомлення: з тексту й стікера. У пересланому їх вибирав хтось інший, тому воно не рахується. Реакції окремо: reactionEmojis. */
const ownEmojis = (m: Message): string[] =>
    m.forwarded ? [] : [...emojis(m.text), ...(m.sticker ? [sameEmoji(m.sticker)] : [])];

export interface EmojiUse { emoji: string; total: number; counts: number[]; reacted: number; }     // counts: автори й, останньою, решта людей; reacted — скільки з total реакціями

/** Найчастіші емодзі з тексту, стікерів і реакцій (за рівної кількості першим іде те, що з'явилося раніше), а також скільки всього емодзі й скільки різних. */
export function topEmojis(messages: Message[], authors: string[], limit: number): { list: EmojiUse[]; total: number; kinds: number } {
    const found = new Map<string, EmojiUse>();
    let total = 0;
    const add = (emoji: string, author: string, reacted: boolean) => {
        const i = authors.indexOf(author);
        let use = found.get(emoji);
        if (!use) found.set(emoji, use = { emoji, total: 0, counts: new Array<number>(authors.length + 1).fill(0), reacted: 0 });
        use.total++;
        use.counts[i < 0 ? authors.length : i]++;
        if (reacted) use.reacted++;
        total++;
    };
    for (const m of messages) {
        for (const emoji of ownEmojis(m)) add(emoji, m.author, false);
        for (const r of m.reactions || []) if (isEmoji(r.emoji)) add(r.emoji, r.author, true);
    }
    return { list: [...found.values()].sort((a, b) => b.total - a.total).slice(0, limit), total, kinds: found.size };
}

/** [автор][година] = кількість повідомлень */
export function hours(messages: Message[], authors: string[]): number[][] {
    const result = authors.map(() => new Array<number>(24).fill(0));
    for (const m of messages) {
        const i = authors.indexOf(m.author);
        if (i >= 0) result[i][Math.floor(m.seconds / 3600)]++;
    }
    return result;
}

/** Ключ: день * 24 + година. Значення: кількість повідомлень кожного з авторів і, останньою, решти людей. */
export function hourCells(messages: Message[], authors: string[]): Map<number, number[]> {
    const result = new Map<number, number[]>();
    for (const m of messages) {
        const key = m.day * 24 + Math.floor(m.seconds / 3600), i = authors.indexOf(m.author);
        let cell = result.get(key);
        if (!cell) result.set(key, cell = new Array<number>(authors.length + 1).fill(0));
        cell[i < 0 ? authors.length : i]++;
    }
    return result;
}

export interface Week { from: number; to: number; counts: number[]; }     // counts: автори й, останньою, решта людей

/**
 * Тижні з понеділка по неділю, обрізані межами року та даних: сума за всіма тижнями дорівнює кількості
 * повідомлень року. Тижнів, про які немає жодного дня даних, у списку немає. messages — повідомлення цього року.
 */
export function weeks(messages: Message[], authors: string[], year: number, [firstKnown, lastKnown]: Bounds): Week[] {
    const start = Math.max(firstKnown, Date.UTC(year, 0, 1) / 86400000);
    const end = Math.min(lastKnown, Date.UTC(year, 11, 31) / 86400000);
    const monday = (day: number) => day - ((day + 3) % 7 + 7) % 7;
    const result: Week[] = [];
    for (let from = start; from <= end; from = monday(from) + 7)
        result.push({ from, to: Math.min(end, monday(from) + 6), counts: new Array<number>(authors.length + 1).fill(0) });
    for (const m of messages) {
        const week = result[(monday(m.day) - monday(start)) / 7], i = authors.indexOf(m.author);
        if (week) week.counts[i < 0 ? authors.length : i]++;
    }
    return result;
}

export interface Month { size: number; known: number; total: number; counts: number[]; }     // counts: автори й, останньою, решта людей

/** 12 місяців року: size — днів у місяці, known — скільки з них у межах даних. messages — повідомлення цього року. */
export function months(messages: Message[], authors: string[], year: number, [firstKnown, lastKnown]: Bounds): Month[] {
    const result = Array.from({ length: 12 }, (_, m): Month => {
        const from = Date.UTC(year, m, 1) / 86400000, to = Date.UTC(year, m + 1, 1) / 86400000 - 1;
        return { size: to - from + 1, known: Math.max(0, Math.min(to, lastKnown) - Math.max(from, firstKnown) + 1),
            total: 0, counts: new Array<number>(authors.length + 1).fill(0) };
    });
    for (const m of messages) {
        const month = result[new Date(m.day * 86400000).getUTCMonth()], i = authors.indexOf(m.author);
        month.total++;
        month.counts[i < 0 ? authors.length : i]++;
    }
    return result;
}

/** Ділить parts частин пропорційно до counts. Хто має хоч щось, отримує щонайменше одну; сума завжди parts (якщо counts не всі нулі). */
export function split(counts: number[], parts: number): number[] {
    const total = counts.reduce((a, b) => a + b, 0);
    if (!total) return counts.map(() => 0);
    const exact = counts.map(n => parts * n / total), result = exact.map((e, i) => counts[i] ? Math.max(1, Math.floor(e)) : 0);
    for (let rest = parts - result.reduce((a, b) => a + b, 0); rest; rest -= Math.sign(rest)) {
        const gaps = exact.map((e, i) => counts[i] && (rest > 0 || result[i] > 1) ? (e - result[i]) * Math.sign(rest) : -Infinity);
        result[gaps.indexOf(Math.max(...gaps))] += Math.sign(rest);
    }
    return result;
}

/** Місце дати в році з 366 днів: 1 березня має той самий номер (60) і в звичайному, і у високосному році. */
export const LEAP = 2024;
export const slotOf = (day: number): number => {
    const d = new Date(day * 86400000);
    return (Date.UTC(LEAP, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(LEAP, 0, 1)) / 86400000;
};

export interface Growth { year: number; values: (number | null)[]; }     // values[місце дати]; null — поза даними

/** Скільки повідомлень накопичилося від початку кожного року до кожної дати включно. */
export function growth(messages: Message[], years: number[], known: Bounds): Growth[] {
    const perDay = new Map<number, number>();
    for (const m of messages) perDay.set(m.day, (perDay.get(m.day) || 0) + 1);
    return years.map(year => {
        const values = new Array<number | null>(366).fill(null), end = Date.UTC(year, 11, 31) / 86400000;
        let sum = 0;
        for (let day = Date.UTC(year, 0, 1) / 86400000; day <= end; day++) {
            if (!covered(day, known)) continue;
            sum += perDay.get(day) || 0;
            values[slotOf(day)] = sum;
        }
        if (values[59] === null && values[60] !== null) values[59] = values[58];      // 29 лютого у звичайному році
        return { year, values };
    });
}

/** Круглі поділки осі від нуля: крок 1, 2 або 5 із нулями, не більше ніж limit поділок над нулем. */
export function ticks(max: number, limit = 5): number[] {
    let step = 1;
    for (let k = 0; max / step > limit; k++) step = [1, 2, 5][k % 3] * 10 ** Math.floor(k / 3);
    return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
}

export const PAUSE_HOURS = 6;
export const REPLY_BUCKETS: [string, number][] = [["до 1 хв", 60], ["1–5 хв", 300], ["5–30 хв", 1800],
    ["30 хв – 2 год", 7200], ["2–6 год", Infinity]];

export interface PingPong {
    starts: number[];       // [автор] скільки розмов почав
    replies: number[][];    // [автор] час кожної його відповіді в секундах
    reacted: number[];      // [автор] скільки з цих відповідей — реакція
}

/**
 * Нова розмова: тиша понад PAUSE_HOURS. Відповідь: перше повідомлення або реакція (див. withAnswers) після повідомлення
 * співрозмовника в межах розмови; час рахується від його останнього повідомлення. Повідомлення після реакції — не відповідь на неї.
 * messages — весь чат: паузи рахуються й через Новий рік, а рік відбирає вже результат.
 */
export function pingPong(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): PingPong {
    const result: PingPong = { starts: authors.map(() => 0), replies: authors.map(() => []), reacted: authors.map(() => 0) };
    let previous: Message | undefined, written: Message | undefined;
    for (const m of withAnswers(messages, authors, pauseHours)) {
        const i = authors.indexOf(m.author), react = m.type === "reaction";
        if (inYear(m.day, year)) {
            const gap = previous ? absolute(m) - absolute(previous) : Infinity;
            if (react) { result.replies[i].push(gap); result.reacted[i]++; }
            else if (!written || absolute(m) - absolute(written) > pauseHours * 3600) result.starts[i]++;
            else if (previous && previous.author !== m.author && previous.type !== "reaction") result.replies[i].push(gap);
        }
        previous = m;
        if (!react) written = m;
    }
    return result;
}

export function median(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b), middle = Math.floor(sorted.length / 2);
    return !sorted.length ? NaN : sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Адреси: зі схемою, www., пошта, домен зі скісною рискою (t.me/abc). */
const URL = /https?:\/\/\S+|www\.\S+|[\p{L}\p{N}_.+-]+@[\p{L}\p{N}_-]+\.\S+|(?:[a-z0-9-]+\.)+(?:[a-z]{2,}|укр)\/\S*/giu;
const WORD = /[\p{L}\p{N}]+(?:['\u2019\u02BC\u0060\u00B4\u2018\u2032-][\p{L}\p{N}]+)*/gu;
export const withoutLinks = (text: string): string => text.replace(URL, " ").replace(/\s+/g, " ").trim();

/**
 * Дужка-усмішка: «привіт)», «ахах))))», «:)». Це закривна дужка без пари.
 * Нумерація на зразок «1) хліб» усмішкою не вважається.
 */
export function smiles(text: string): boolean {
    let open = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === "(" && !/[:;=]-?$/.test(text.slice(Math.max(0, i - 2), i))) open++;
        if (text[i] !== ")") continue;
        if (open) { open--; continue; }
        const numbered = /(?:^|\s)\d{1,3}$/.test(text.slice(Math.max(0, i - 4), i)) && text[i + 1] !== ")"
            && (i < text.length - 1 || /^\d+\)$/.test(text));
        if (!numbered) return true;
    }
    return false;
}

/** Чи є в повідомленні емоція: стікер, GIF, емодзі, «!» або дужка-усмішка. */
export function emotional(m: Message): boolean {
    if (m.type === "sticker" || m.type === "animation") return true;
    const text = withoutLinks(m.text);
    return text.includes("!") || emojis(text).length > 0 || smiles(text);
}

export interface Writing { words: number; chars: number; textMessages: number; questions: number; exclamations: number; }

export function writing(messages: Message[], authors: string[]): Writing[] {
    const result = authors.map(() => ({ words: 0, chars: 0, textMessages: 0, questions: 0, exclamations: 0 }));
    for (const m of messages) {
        const i = authors.indexOf(m.author);
        if (i < 0 || !m.text || m.forwarded) continue;
        const text = withoutLinks(m.text);
        result[i].words += (text.match(WORD) || []).length;
        result[i].chars += [...text].length;
        result[i].textMessages++;
        if (text.includes("?")) result[i].questions++;
        if (text.includes("!")) result[i].exclamations++;
    }
    return result;
}

export const KINDS = ["Текст", "Голосові", "Стікери", "Фото", "Інше"];
const KIND_INDEX: Record<string, number> = { text: 0, voice_message: 1, sticker: 2, photo: 3 };

/** [автор][місяць 0..11][вид] = кількість */
export function monthlyKinds(messages: Message[], authors: string[]): number[][][] {
    const result = authors.map(() => Array.from({ length: 12 }, () => KINDS.map(() => 0)));
    for (const m of messages) {
        const i = authors.indexOf(m.author);
        if (i >= 0) result[i][new Date(m.day * 86400000).getUTCMonth()][KIND_INDEX[m.type] ?? 4]++;
    }
    return result;
}

/** 129 -> "02:09", 3729 -> "1:02:09" */
export function mmss(seconds: number): string {
    const total = Math.round(seconds), h = Math.floor(total / 3600);
    const two = (n: number) => String(n).padStart(2, "0");
    return (h ? h + ":" : "") + two(Math.floor(total / 60) % 60) + ":" + two(total % 60);
}

export const SPEECH = 900;            // символів тексту за хвилину вголос: спокійна розмова, приблизно 140 слів
export interface Talk { count: number; text: number; voice: number; }      // text і voice — секунди

/** Скільки наговорив кожен з authors, останнім — усі інші. Текст переводимо в час, за який його можна сказати вголос. */
export function talk(messages: Message[], authors: string[]): Talk[] {
    const result = [...authors, ""].map((): Talk => ({ count: 0, text: 0, voice: 0 }));
    for (const m of messages) {
        const i = authors.indexOf(m.author), own = result[i < 0 ? authors.length : i];
        own.count++;
        if (m.type === "voice_message" && m.duration > 0) own.voice += m.duration;
        if (m.text && !m.forwarded) own.text += [...withoutLinks(m.text)].length / SPEECH * 60;
    }
    return result;
}

/**
 * Для кожного дня: хто першим написав зранку (05:00–12:00) і хто останнім увечері/вночі (21:00–05:00).
 * messages — весь чат: вечір 31 грудня може закінчитися вже 1 січня.
 */
export function dayEnds(messages: Message[], authors: string[], year?: number) {
    const first = new Map<number, [number, number]>(), last = new Map<number, [number, number]>();
    for (const m of messages) {       // повідомлення вже впорядковані за часом
        const i = authors.indexOf(m.author);
        if (i < 0) continue;
        const hour = m.seconds / 3600;
        if (hour >= 5 && hour < 12 && !first.has(m.day)) first.set(m.day, [i, m.seconds]);
        if (hour >= 21) last.set(m.day, [i, m.seconds]);
        if (hour < 5) last.set(m.day - 1, [i, m.seconds]);   // ніч належить попередньому вечору
    }
    [first, last].forEach(map => [...map.keys()].forEach(day => { if (!inYear(day, year)) map.delete(day); }));
    return { first, last };
}

export const MORNINGS = 10, NECK_AND_NECK = 3;            // менше ранків — звичного часу немає; різниця до стількох хвилин — нічия
export interface Morning { usual: number; spread: number; at: Map<number, number>; }

/**
 * Перше повідомлення кожного автора між 05:00 і 12:00 за днями року. usual — медіана цього часу в секундах,
 * spread — медіана відхилень від неї: у половині ранків людина пише не далі ніж на стільки від свого звичного часу.
 */
export function mornings(messages: Message[], authors: string[]): Morning[] {
    const found = authors.map(() => new Map<number, number>());
    for (const m of messages) {       // повідомлення вже впорядковані за часом
        const at = found[authors.indexOf(m.author)];
        if (at && m.seconds >= NIGHT_END && m.seconds < 12 * 3600 && !at.has(m.day)) at.set(m.day, m.seconds);
    }
    return found.map(at => {
        const usual = median([...at.values()]);
        return { usual, spread: median([...at.values()].map(s => Math.abs(s - usual))), at };
    });
}

/** [день тижня, пн=0][година] = кількість повідомлень; who = -1 для всіх */
export function weekGrid(messages: Message[], authors: string[], who: number): number[][] {
    const grid = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    for (const m of messages) {
        if (who >= 0 && authors.indexOf(m.author) !== who) continue;
        grid[((m.day + 3) % 7 + 7) % 7][Math.floor(m.seconds / 3600)]++;
    }
    return grid;
}

/** Серії повідомлень, у яких пауза між сусідніми не перевищує maxGap секунд. */
function series(messages: Message[], maxGap: number): Message[][] {
    const result: Message[][] = [];
    let run: Message[] = [];
    for (const m of messages) {
        if (run.length && absolute(m) - absolute(run[run.length - 1]) > maxGap) { result.push(run); run = []; }
        run.push(m);
    }
    if (run.length) result.push(run);
    return result;
}

/** Розмова, а не монолог: щонайменше 3 повідомлення щонайменше двох авторів. */
const isDialog = (run: Message[]): boolean => run.length >= 3 && new Set(run.map(m => m.author)).size >= 2;

export const LIVE_GAP = 300;   // секунд: пауза, більша за яку розриває живий діалог
export interface Dialog { start: Message; count: number; seconds: number; }

/**
 * Живий діалог: розмова, де пауза між сусідніми повідомленнями не перевищує maxGap.
 * Тривалість діалогу = від першого до останнього повідомлення.
 * messages — весь чат. Діалог належить року, у якому почався, а його час — тим дням, коли він тривав,
 * з поділом рівно опівночі. seconds — час саме у вибраному році.
 */
export function liveDialogs(messages: Message[], maxGap = LIVE_GAP, year?: number) {
    const dialogs: Dialog[] = [], perDay = new Map<number, number>();
    for (const run of series(messages, maxGap)) {
        if (!isDialog(run)) continue;
        const from = absolute(run[0]), to = absolute(run[run.length - 1]);
        if (inYear(run[0].day, year)) dialogs.push({ start: run[0], count: run.length, seconds: to - from });
        for (let day = run[0].day; day * 86400 < to; day++) {
            const seconds = Math.min(to, (day + 1) * 86400) - Math.max(from, day * 86400);
            if (inYear(day, year)) perDay.set(day, (perDay.get(day) || 0) + seconds);
        }
    }
    return { dialogs, perDay, seconds: [...perDay.values()].reduce((sum, s) => sum + s, 0) };
}

export interface Journey {
    first: Message;
    last: Message;
    total: number;
    active: number;                                              // днів із повідомленнями
    record: { day: number; count: number };                      // за рівної кількості — раніший день
    streak: { from: number; to: number; size: number };          // найдовша серія днів поспіль із повідомленнями
    silence: { from: Message; to: Message; seconds: number } | null;
    dialog: Dialog | null;
    round: { number: number; message: Message } | null;
}

/** Найбільше число виду 1, 2 або 5 із нулями, не більше за n. */
export function roundBelow(n: number): number {
    let result = 1;
    for (let k = 0; ; k++) {
        const next = [1, 2, 5][k % 3] * 10 ** Math.floor(k / 3);
        if (next > n) return result;
        result = next;
    }
}

/**
 * Головні події року. messages — весь чат: тиша й діалог належать року, у якому почалися, навіть якщо закінчилися
 * вже в наступному. Решта рахується лише за повідомленнями цього року. null — повідомлень за рік немає.
 */
export function journey(messages: Message[], year: number, maxGap = LIVE_GAP): Journey | null {
    const own = messages.filter(m => inYear(m.day, year));
    if (!own.length) return null;
    const perDay = new Map<number, number>();
    own.forEach(m => perDay.set(m.day, (perDay.get(m.day) || 0) + 1));
    let record = { day: own[0].day, count: 0 }, streak = { from: 0, to: 0, size: 0 }, begin = NaN, before = NaN;
    perDay.forEach((count, day) => {       // дні йдуть за порядком, бо повідомлення вже впорядковані
        if (count > record.count) record = { day, count };
        if (day !== before + 1) begin = day;
        before = day;
        if (day - begin + 1 > streak.size) streak = { from: begin, to: day, size: day - begin + 1 };
    });
    let silence: Journey["silence"] = null;
    messages.forEach((to, i) => {
        const from = messages[i - 1];
        if (!from || !inYear(from.day, year)) return;
        const seconds = absolute(to) - absolute(from);
        if (!silence || seconds > silence.seconds) silence = { from, to, seconds };
    });
    const dialog = liveDialogs(messages, maxGap, year).dialogs.reduce<Dialog | null>((a, b) => !a || b.seconds > a.seconds ? b : a, null);
    const number = roundBelow(own.length);
    return { first: own[0], last: own[own.length - 1], total: own.length, active: perDay.size, record, streak, silence, dialog,
        round: number >= 100 ? { number, message: own[number - 1] } : null };
}

export const NIGHT_GAP = 1800;   // секунд
export const NIGHT_END = 5 * 3600;
export interface NightPart { from: number; to: number; }     // секунди від півночі
export interface Night { day: number; parts: NightPart[]; first: Message; last: Message; count: number; seconds: number; }

/**
 * Безсонна ніч дати day: розмова (пауза до maxGap) у проміжку 00:00–05:00 цієї дати.
 * У проміжку має бути щонайменше 3 повідомлення двох авторів. Якщо розмова почалася до півночі,
 * відлік іде від 00:00; якщо триває після 05:00, він закінчується о 05:00.
 * Кілька розмов однієї дати складаються в одну ніч. messages — весь чат.
 */
export function nights(messages: Message[], maxGap = NIGHT_GAP, year?: number): Night[] {
    const result = new Map<number, Night>();
    for (const run of series(messages, maxGap)) {
        const start = run[0], end = run[run.length - 1];
        for (let day = start.day; day <= end.day; day++) {
            if (!inYear(day, year)) continue;
            const inside = run.filter(m => m.day === day && m.seconds < NIGHT_END);
            if (!isDialog(inside)) continue;
            const first = inside[0], last = inside[inside.length - 1];
            const part = {
                from: start.day < day ? 0 : first.seconds,
                to: end.day > day || end.seconds >= NIGHT_END ? NIGHT_END : last.seconds
            };
            const night = result.get(day) || { day, parts: [], first, last, count: 0, seconds: 0 };
            night.parts.push(part);
            night.last = last;
            night.count += inside.length;
            night.seconds += part.to - part.from;
            result.set(day, night);
        }
    }
    return [...result.values()];
}

export interface Item { name: string; counts: number[]; total: number; }     // counts: автори й, останньою, решта людей

const ITEMS: [string, string[]][] = [["Тексти", ["text"]], ["Фото й відео", ["photo", "video_file"]], ["Стікери", ["sticker"]],
    ["Голосові", ["voice_message"]], ["Кружечки", ["video_message"]], ["GIF", ["animation"]]];

/** Рядки чека: кожне повідомлення рівно в одному, тож сума рядків дорівнює кількості повідомлень. Порожніх немає, «Інше» останнє. */
export function receipt(messages: Message[], authors: string[]): Item[] {
    const list = [...ITEMS.map(item => item[0]), "Інше"].map((name): Item => ({ name, counts: new Array<number>(authors.length + 1).fill(0), total: 0 }));
    for (const m of messages) {
        const k = ITEMS.findIndex(item => item[1].includes(m.type)), i = authors.indexOf(m.author);
        const item = list[k < 0 ? ITEMS.length : k];
        item.total++;
        item.counts[i < 0 ? authors.length : i]++;
    }
    const other = list.pop();
    return [...list.sort((a, b) => b.total - a.total), other].filter(item => item.total);
}

export const EVENING_START = 21 * 3600;
export interface Evening { last: Message; late: number; count: number; }     // late — секунд від 21:00 до останнього повідомлення

/**
 * До котрої говорили щовечора: останнє повідомлення між 21:00 і 05:00. Повідомлення до 05:00 належить попередньому вечору.
 * messages — весь чат: вечір 31 грудня може закінчитися вже 1 січня. Вечорів без повідомлень у цьому проміжку в результаті немає.
 * Ніч перед першим днем даних теж не береться: про сам той вечір нічого не відомо.
 */
export function evenings(messages: Message[], year: number, known: Bounds): Map<number, Evening> {
    const result = new Map<number, Evening>();
    for (const m of messages) {       // повідомлення вже впорядковані за часом
        const night = m.seconds < NIGHT_END;
        if (!night && m.seconds < EVENING_START) continue;
        const day = night ? m.day - 1 : m.day;
        if (!inYear(day, year) || !covered(day, known)) continue;
        result.set(day, { last: m, late: absolute(m) - day * 86400 - EVENING_START, count: (result.get(day)?.count || 0) + 1 });
    }
    return result;
}

/** Частини доби. Межі ті самі, що й на інших екранах: ніч — як у «сови» (22:00–05:00), ранок — як у «першим зранку» (05:00–12:00). */
export const DAY_PARTS: { name: string; from: number; to: number }[] = [{ name: "ніч", from: 22, to: 5 }, { name: "ранок", from: 5, to: 12 },
    { name: "день", from: 12, to: 18 }, { name: "вечір", from: 18, to: 22 }];
export const dayPart = (seconds: number): number => {
    const hour = seconds / 3600;
    return hour < 5 || hour >= 22 ? 0 : hour < 12 ? 1 : hour < 18 ? 2 : 3;
};

export interface Around { day: number; from: number; to: number; counts: number[]; mean: number[]; }     // counts — разом за дні from..to, mean — на день

/**
 * Для кожного дня року в межах даних: скільки повідомлень кожного виду було за reach днів до нього, сам день і reach днів після.
 * messages — весь чат, тож на початку січня враховано й кінець грудня. kindOf повертає номер виду від 0, -1 — не рахувати.
 * mean — зважене середнє: що ближчий день, то більше важить (сам день — reach + 1, найдальші — 1), тому лінія плавна.
 * Біля краю даних днів менше: їх видно з from і to.
 */
export function around(messages: Message[], year: number, [firstKnown, lastKnown]: Bounds, reach: number, kinds: number, kindOf: (m: Message) => number): Around[] {
    const start = Math.max(firstKnown, Date.UTC(year, 0, 1) / 86400000), end = Math.min(lastKnown, Date.UTC(year, 11, 31) / 86400000);
    const perDay = new Map<number, number[]>(), result: Around[] = [];
    for (const m of messages) {
        if (m.day < start - reach || m.day > end + reach) continue;
        const kind = kindOf(m);
        if (kind < 0) continue;
        let day = perDay.get(m.day);
        if (!day) perDay.set(m.day, day = new Array<number>(kinds).fill(0));
        day[kind]++;
    }
    for (let day = start; day <= end; day++) {
        const from = Math.max(firstKnown, day - reach), to = Math.min(lastKnown, day + reach), counts = new Array<number>(kinds).fill(0), mean = [...counts];
        let all = 0;
        for (let d = from; d <= to; d++) {
            const weight = reach + 1 - Math.abs(d - day);
            all += weight;
            perDay.get(d)?.forEach((n, i) => { counts[i] += n; mean[i] += weight * n; });
        }
        result.push({ day, from, to, counts, mean: mean.map(v => v / all) });
    }
    return result;
}

/**
 * Наскільки схожі двоє день за днем, у відсотках: сума меншого за кожен день, поділена на суму більшого.
 * 100 — щодня писали порівну, 0 — щодня писав лише хтось один. NaN, якщо жоден не писав.
 */
export function likeness(messages: Message[], [a, b]: string[]): number {
    const perDay = new Map<number, [number, number]>();
    for (const m of messages) {
        if (m.author !== a && m.author !== b) continue;
        const day = perDay.get(m.day) || [0, 0];
        day[m.author === a ? 0 : 1]++;
        perDay.set(m.day, day);
    }
    const list = [...perDay.values()], sum = (pick: (x: number, y: number) => number) => list.reduce((all, [x, y]) => all + pick(x, y), 0);
    return 100 * sum(Math.min) / sum(Math.max);
}

export interface VoiceDay { seconds: number[]; counts: number[]; total: number; }     // автори й, останньою, решта людей

/** Голосові за днями: тривалість і кількість. Кружечки й голосові без тривалості не рахуються, як і на екрані «Голосові». */
export function voiceDays(messages: Message[], authors: string[]): Map<number, VoiceDay> {
    const result = new Map<number, VoiceDay>(), zeros = () => new Array<number>(authors.length + 1).fill(0);
    for (const m of messages) {
        if (m.type !== "voice_message" || !(m.duration > 0)) continue;
        const i = authors.indexOf(m.author), who = i < 0 ? authors.length : i;
        let day = result.get(m.day);
        if (!day) result.set(m.day, day = { seconds: zeros(), counts: zeros(), total: 0 });
        day.seconds[who] += m.duration;
        day.counts[who]++;
        day.total += m.duration;
    }
    return result;
}

/** Найкругліше число в проміжку (from, to]: кратне якомога більшому числу виду 1, 2 або 5 із нулями. NaN, якщо цілих чисел там немає. */
export function roundest(from: number, to: number): number {
    if (!(to >= 1)) return NaN;
    for (let k = 3 * Math.floor(Math.log10(to)) + 2; k >= 0; k--) {
        const step = [1, 2, 5][k % 3] * 10 ** Math.floor(k / 3), candidate = (Math.floor(from / step) + 1) * step;
        if (candidate <= to) return candidate;
    }
    return NaN;
}

const HOUR = 3600;
export const HABIT_MESSAGES = 100, HABIT_DAYS = 14;            // менше даних — відсотка немає
const HABIT_GROUPS = 10;
export interface Habit { hours: number[]; total: number; days: number; score: number; }     // score — передбачуваність 0..100 або NaN

/** Передбачуваність: 100 — завжди та сама година, 0 — усі 24 години однаково часті. 1 − ентропія / ln 24. */
export function predictability(hours: number[]): number {
    const total = hours.reduce((a, b) => a + b, 0), used = hours.filter(n => n);
    if (!total) return NaN;
    // з малої кількості повідомлень ентропія виходить занижена, а людина — передбачуванішою, ніж є: поправка Міллера — Медоу
    const entropy = used.reduce((sum, n) => sum - n / total * Math.log(n / total), 0) + (used.length - 1) / (2 * total);
    return 100 * Math.max(0, 1 - entropy / Math.log(24));
}

/**
 * Наскільки легко вгадати годину, коли людина напише. messages — повідомлення року.
 * easier — кого вгадати легше: -1, якщо різницю може пояснити випадок. Повідомлення однієї розмови стоять поруч, тож похибку
 * рахуємо не за ними, а за днями: десять разів без кожного десятого дня (jackknife).
 */
export function habits(messages: Message[], authors: string[]): { list: Habit[]; easier: number } {
    const groups = authors.map(() => Array.from({ length: HABIT_GROUPS }, () => new Array<number>(24).fill(0))), seen = authors.map(() => new Map<number, number>());
    for (const m of messages) {
        const i = authors.indexOf(m.author);
        if (i < 0) continue;
        let k = seen[i].get(m.day);
        if (k === undefined) seen[i].set(m.day, k = seen[i].size % HABIT_GROUPS);
        groups[i][k][Math.floor(m.seconds / HOUR)]++;
    }
    const without = (i: number, skip: number) => Array.from({ length: 24 }, (_, h) => groups[i].reduce((sum, g, k) => sum + (k === skip ? 0 : g[h]), 0));
    const list = authors.map((_, i): Habit => {
        const hours = without(i, -1), total = hours.reduce((a, b) => a + b, 0), days = seen[i].size;
        return { hours, total, days, score: total >= HABIT_MESSAGES && days >= HABIT_DAYS ? predictability(hours) : NaN };
    });
    if (list.length < 2 || list.some(h => isNaN(h.score))) return { list, easier: -1 };
    const error = authors.map((_, i) => {
        const parts = Array.from({ length: HABIT_GROUPS }, (_, k) => predictability(without(i, k))), mean = parts.reduce((a, b) => a + b, 0) / HABIT_GROUPS;
        return (HABIT_GROUPS - 1) / HABIT_GROUPS * parts.reduce((sum, v) => sum + (v - mean) ** 2, 0);
    });
    const gap = list[0].score - list[1].score;
    return { list, easier: Math.abs(gap) >= 2 && Math.abs(gap) > 2.26 * Math.sqrt(error[0] + error[1]) ? gap > 0 ? 0 : 1 : -1 };     // 2,26 — 5% для десяти груп
}

export const FORECAST_DAYS = 30, FORECAST_MESSAGES = 100;      // менше даних — прогнозу немає
const FORECAST_VOICES = 20;
export interface Target { number: number; day: number; now: number; pace: number; }     // number-не станеться в день day; now — скільки є зараз, pace — на день
export interface Forecast {
    state: "ready" | "short" | "known";                        // short — замало даних, known — наступний рік уже є в даних
    days: number;                                              // днів вибраного року в межах даних
    count: number;                                             // повідомлень у вибраному році
    pace: number;
    total: number;                                             // повідомлень за наступний рік
    messages: Target | null;
    voices: Target | null;
    voiceTotal: number;                                        // голосових за наступний рік
}

/**
 * Прогноз на рік після вибраного: середній темп вибраного року (повідомлень на день даних) продовжено від останнього
 * дня даних. Те, що в наступному році вже написано, береться як є. messages — весь чат.
 */
export function forecast(messages: Message[], year: number, [firstKnown, lastKnown]: Bounds): Forecast {
    const first = (y: number) => Date.UTC(y, 0, 1) / 86400000, next = first(year + 1), end = first(year + 2) - 1;
    const days = Math.max(0, Math.min(next - 1, lastKnown) - Math.max(first(year), firstKnown) + 1);
    const known = Math.min(end, lastKnown) - next + 1, rest = end - Math.max(lastKnown, next - 1);
    const measure = (list: Message[]) => {
        const count = list.filter(m => yearOf(m.day) === year).length, pace = days ? count / days : 0;
        const from = list.length + pace * Math.max(0, next - 1 - lastKnown), to = list.length + pace * (end - lastKnown);
        const number = roundest(from, to);
        const target = isNaN(number) || !pace ? null
            : { number, day: Math.max(next, Math.min(end, lastKnown + Math.ceil((number - list.length) / pace))), now: list.length, pace };
        return { count, pace, target, total: list.filter(m => yearOf(m.day) === year + 1).length + pace * rest };
    };
    const all = measure(messages), voice = measure(messages.filter(m => m.type === "voice_message" && m.duration > 0));
    const state = known >= FORECAST_DAYS ? "known" : days < FORECAST_DAYS || all.count < FORECAST_MESSAGES ? "short" : "ready";
    const ready = state === "ready", loud = ready && voice.count >= FORECAST_VOICES;
    return { state, days, count: all.count, pace: all.pace, total: ready ? all.total : NaN, messages: ready ? all.target : null,
        voices: loud ? voice.target : null, voiceTotal: loud ? voice.total : NaN };
}

export interface Trait { key: string; icon: string; name: string; hint: string; raw: number[]; score: number[]; show: string[]; }

/** Кількість символів коротко, щоб умістилася в таблицю: «125 430 зн.», від мільйона — «1,23 млн зн.». */
const characters = (n: number): string => (n < 1e6 ? n.toLocaleString("uk-UA") : (n / 1e6).toLocaleString("uk-UA", { maximumFractionDigits: 2 }) + " млн") + " зн.";

/**
 * Риси характеру: для кожного показника «бал» = частка від лідера (100 = лідер).
 * messages — весь чат за часом: розмова, що почалася торік, має лишитися цілою.
 */
export function traits(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): Trait[] {
    const rows = messages.filter(m => authors.indexOf(m.author) >= 0);
    const n = authors.length, zeros = () => new Array<number>(n).fill(0);
    const chars = writing(rows.filter(m => inYear(m.day, year)), authors).map(w => w.chars);
    const total = zeros(), photos = zeros(), emotions = zeros(), own = zeros(), night = zeros(), voices = zeros();
    const airtime = zeros(), activeDays = authors.map(() => new Set<number>());
    let first = 0, last = -1;
    for (const m of rows) {
        const i = authors.indexOf(m.author);
        if (!inYear(m.day, year)) continue;
        if (last < 0) first = m.day;
        last = m.day;
        total[i]++;
        activeDays[i].add(m.day);
        if (m.seconds >= 22 * 3600 || m.seconds < 5 * 3600) night[i]++;
        if (m.type === "voice_message" || m.type === "video_message") voices[i]++;
        if (m.type === "voice_message" && m.duration > 0) airtime[i] += m.duration;
        if (m.type === "photo") photos[i]++;
        if (m.forwarded) continue;       // далі лише те, що людина написала сама
        own[i]++;
        if (emotional(m)) emotions[i]++;
    }
    const span = last - first + 1;
    const data = pingPong(rows, authors, pauseHours, year);
    const speed = data.replies.map(times => times.length ? median(times) : NaN);
    const safe = (a: number, b: number) => b ? a / b : 0;
    const pct = (v: number) => v.toFixed(0) + "%";
    const high = (raw: number[]) => { const max = Math.max(...raw, 0); return raw.map(v => max ? 100 * v / max : 0); };
    const result: Trait[] = [];
    const add = (key: string, icon: string, name: string, hint: string, raw: number[], show: (v: number) => string, score?: number[]) =>
        result.push({ key, icon, name, hint, raw, score: score || high(raw), show: raw.map(show) });

    add("write", "📝", "Письменник", "Скільки символів у власних повідомленнях за рік, без посилань і пересланого", chars, characters);
    add("photo", "📸", "Модель", "Скільки фото надіслано за рік", photos, v => v + " фото");
    add("feel", "🥰", "Емоційність", "Скільки зі 100 власних повідомлень мають емодзі, «!», дужку-усмішку, стікер або GIF", authors.map((_, i) => 100 * safe(emotions[i], own[i])), v => v.toFixed(0) + " на 100");
    add("owl", "🦉", "Не сонливість", "Частка повідомлень, написаних з 22:00 до 05:00", authors.map((_, i) => 100 * safe(night[i], total[i])), pct);
    add("voice", "🎙️", "Голосистість", "Частка голосових і кружечків серед усіх повідомлень", authors.map((_, i) => 100 * safe(voices[i], total[i])), pct);
    add("lead", "🚀", "Ініціативність", "Скільки розмов розпочато після паузи понад " + pauseHours + " год", data.starts, v => v + " розмов");
    const fast = speed.map(v => isNaN(v) ? 0 : v);
    const quickest = Math.min(...fast.filter(v => v > 0));
    add("fast", "⚡", "Швидкість відповіді", "Медіана часу відповіді на повідомлення співрозмовника (швидше — більше)", fast,
        v => v ? mmss(Math.round(v)) : "—", fast.map(v => v > 0 ? 100 * quickest / v : 0));
    add("long", "🎧", "Ефірний час", "Скільки разом тривають усі голосові за рік", airtime, v => v ? length(v) : "—");
    add("quiet", "🌙", "Відлюдкуватість", "Скільки днів без жодного повідомлення від цієї людини", authors.map((_, i) => span - activeDays[i].size), v => v + " днів");
    return result;
}

/** Повідомлення лише двох головних авторів: для екранів, де важливо, хто кому відповідає. */
const between = (messages: Message[], authors: string[]): Message[] => messages.filter(m => authors.includes(m.author));

export const TALK_GAP = 1800;          // секунд: довша пауза закінчує розмову на екранах «Осцилограф» і «Паяння»
export const FEW_TALKS = 30;           // менше розмов — висновку немає
export interface Discharge { lives: number[][]; tau: number[]; longer: number; }

/** Через скільки секунд триває вже не більше ніж 1/e (37%) розмов; lives — тривалості за зростанням. */
export const timeConstant = (lives: number[]): number =>
    lives.length ? lives[Math.max(0, Math.ceil(lives.length * (1 - 1 / Math.E) - 1e-9) - 1)] : NaN;

/**
 * Логранговий тест: чи довше тривають розмови a, ніж b. Повертає z: додатне — a довші, |z| ≥ 1,96 — різниця не випадкова (5%).
 * Обидва списки впорядковано за зростанням.
 */
export function logrank(a: number[], b: number[]): number {
    let i = 0, j = 0, over = 0, variance = 0;
    while (i < a.length && j < b.length) {
        const t = Math.min(a[i], b[j]), left = a.length - i, right = b.length - j, all = left + right;
        let da = 0, db = 0;
        while (i < a.length && a[i] === t) { i++; da++; }
        while (j < b.length && b[j] === t) { j++; db++; }
        const d = da + db;
        over += d * left / all - da;
        if (all > 1) variance += d * (left / all) * (right / all) * (all - d) / (all - 1);
    }
    return variance ? over / Math.sqrt(variance) : 0;
}

/**
 * Скільки тривають розмови залежно від того, хто почав. Розмова: паузи до TALK_GAP і хоча б одне повідомлення від кожного.
 * messages — весь чат, розмова належить року, у якому почалася. lives[автор] — тривалості в секундах за зростанням,
 * longer — чиї розмови довші (номер автора), -1 — різниці не видно або розмов замало.
 */
export function discharge(messages: Message[], authors: string[], year?: number): Discharge {
    const lives: number[][] = authors.map(() => []);
    for (const run of series(between(messages, authors), TALK_GAP)) {
        if (!inYear(run[0].day, year) || new Set(run.map(m => m.author)).size < 2) continue;
        lives[authors.indexOf(run[0].author)].push(absolute(run[run.length - 1]) - absolute(run[0]));
    }
    lives.forEach(l => l.sort((x, y) => x - y));
    const z = lives.length === 2 && lives.every(l => l.length >= FEW_TALKS) ? logrank(lives[0], lives[1]) : 0;
    return { lives, tau: lives.map(l => l.length >= FEW_TALKS ? timeConstant(l) : NaN), longer: z >= 1.96 ? 0 : z <= -1.96 ? 1 : -1 };
}

export interface HeartYear { written: number; days: number; streak: number; months: number[]; busiest: number; }

/**
 * «Сердечко»: трохи цифр року. days — дні року, за які є дані (межі known), written — скільки з них писали,
 * streak — найдовша серія днів поспіль із повідомленнями, months — повідомлення по місяцях, busiest — номер
 * найбалакучішого місяця (за рівності раніший) або -1, якщо повідомлень немає. messages — вибраний рік.
 */
export function heartYear(messages: Message[], year: number, known: Bounds): HeartYear {
    const counts = new Map<number, number>(), months = Array(12).fill(0) as number[], list: { day: number; count: number }[] = [];
    for (const m of messages) {
        if (yearOf(m.day) !== year) continue;
        counts.set(m.day, (counts.get(m.day) || 0) + 1);
        months[new Date(m.day * 86400000).getUTCMonth()]++;
    }
    const from = Date.UTC(year, 0, 1) / 86400000, to = Date.UTC(year + 1, 0, 1) / 86400000 - 1;
    for (let day = Math.max(from, known[0]); day <= Math.min(to, known[1]); day++) list.push({ day, count: counts.get(day) || 0 });
    const most = Math.max(...months);
    return { written: list.filter(d => d.count).length, days: list.length, streak: longestRun(list, d => d.count > 0)?.size || 0, months, busiest: most ? months.indexOf(most) : -1 };
}

export const PIECES = ["текст", "голосове", "стікер", "фото", "GIF", "інше"];          // чим пишуть і чим відповідають
export const ANSWERS = [...PIECES, "реакція"];          // відповісти можна й реакцією, а написати реакцію — ні
const PIECE: Record<string, number> = { text: 0, voice_message: 1, sticker: 2, photo: 3, animation: 4 };
export const FEW_ANSWERS = 20;         // менше відповідей у рядку — відсотків немає
export interface Answer { count: number; share: number; usual: number; often: boolean; }          // often — помітно частіше, ніж зазвичай

/**
 * Чим відповідають: [хто відповідає][що прийшло: PIECES][чим відповів: ANSWERS]. Відповідь — перше повідомлення або реакція (див. withAnswers)
 * після останнього повідомлення співрозмовника, якщо пауза не довша за pauseHours. usual — частка цього типу серед усіх відповідей людини.
 * messages — весь чат, відповідь належить року, коли її написано.
 */
export function answers(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): Answer[][][] {
    const counts = authors.map(() => PIECES.map(() => ANSWERS.map(() => 0)));
    const kind = (m: Message) => m.type === "reaction" ? PIECES.length : PIECE[m.type] ?? PIECES.length - 1;
    withAnswers(messages, authors, pauseHours).forEach((m, k, list) => {
        const before = list[k - 1];
        if (!before || before.type === "reaction" || before.author === m.author || !inYear(m.day, year) || absolute(m) - absolute(before) > pauseHours * 3600) return;
        counts[authors.indexOf(m.author)][kind(before)][kind(m)]++;
    });
    const sum = (list: number[]) => list.reduce((x, y) => x + y, 0);
    return counts.map(grid => {
        const all = sum(grid.map(sum));
        return grid.map(line => {
            const total = sum(line);
            return line.map((count, j): Answer => {
                const usual = sum(grid.map(l => l[j])) / Math.max(1, all), expected = total * usual;
                // удвічі частіше й не випадково: відхилення щонайменше 3,5 похибки, бо клітинок багато
                const often = total >= FEW_ANSWERS && count >= 10 && count >= 2 * expected && count - expected >= 3.5 * Math.sqrt(expected * (1 - usual));
                return { count, share: total ? count / total : 0, usual, often };
            });
        });
    });
}

export interface Joint { day: number; count: number; live: boolean; bridge: boolean; }

/**
 * «Паяння»: стан кожного дня року, за який є дані. live — того дня був живий діалог, bridge — розмова (паузи до TALK_GAP)
 * перейшла через північ у наступний день. messages — весь чат.
 */
export function joints(messages: Message[], year: number, known: Bounds, liveGap = LIVE_GAP): Joint[] {
    const counts = new Map<number, number>(), { perDay } = liveDialogs(messages, liveGap, year), bridges = new Set<number>(), result: Joint[] = [];
    messages.forEach(m => counts.set(m.day, (counts.get(m.day) || 0) + 1));
    for (const run of series(messages, TALK_GAP)) {
        if (isDialog(run)) for (let day = run[0].day; day < run[run.length - 1].day; day++) bridges.add(day);
    }
    const from = Date.UTC(year, 0, 1) / 86400000, to = Date.UTC(year + 1, 0, 1) / 86400000 - 1;
    for (let day = Math.max(from, known[0]); day <= Math.min(to, known[1]); day++)
        result.push({ day, count: counts.get(day) || 0, live: perDay.has(day), bridge: bridges.has(day) });
    return result;
}

// ---------- «Чатик» ----------
export const PET_FULL = 66, PET_HUNGRY = 33;          // ситість у відсотках: від 66 ситий, нижче 33 голодний
export const PET_LOSS = 3;             // стільки відсотків забирає година
export const PET_SPARE = 1.5;          // порції звичайного дня вистачає на добу з таким запасом
export interface PetDay { day: number; count: number; level: number; end: number; }     // level — середня ситість за день, end — наприкінці

/**
 * Звірок, якого годують повідомлення: ситість від 0 до 100, щогодини меншає на PET_LOSS і більшає на порцію за кожне повідомлення.
 * Порція своя для кожного року: середній день року дає PET_SPARE × добові втрати, тож і балакучий, і тихий чат мають ситі та голодні дні.
 * messages — весь чат (ситість переходить через Новий рік); година до першого й після останнього повідомлення не рахується.
 */
export function petDays(messages: Message[], year: number, known: Bounds): PetDay[] {
    if (!messages.length) return [];
    const perHour = new Map<number, number>(), perYear = new Map<number, number>(), result: PetDay[] = [];
    const hourOf = (m: Message) => m.day * 24 + Math.floor(m.seconds / 3600);
    for (const m of messages) {
        perHour.set(hourOf(m), (perHour.get(hourOf(m)) || 0) + 1);
        perYear.set(yearOf(m.day), (perYear.get(yearOf(m.day)) || 0) + 1);
    }
    const portion = new Map([...perYear].map(([y, total]): [number, number] => {
        const size = Math.min(known[1], Date.UTC(y, 11, 31) / 86400000) - Math.max(known[0], Date.UTC(y, 0, 1) / 86400000) + 1;
        return [y, PET_SPARE * PET_LOSS * 24 * size / total];
    }));
    const from = hourOf(messages[0]), to = Math.min(hourOf(messages[messages.length - 1]), (Date.UTC(year + 1, 0, 1) / 86400000) * 24 - 1);
    let level = 50, sum = 0, hours = 0, count = 0;
    for (let hour = from; hour <= to; hour++) {
        const day = Math.floor(hour / 24), here = perHour.get(hour) || 0;
        level = Math.max(0, Math.min(100, level - PET_LOSS + here * (portion.get(yearOf(day)) || 0)));
        sum += level; hours++; count += here;
        if (hour === to || hour % 24 === 23) {
            if (yearOf(day) === year) result.push({ day, count, level: sum / hours, end: level });
            sum = hours = count = 0;
        }
    }
    return result;
}

/** Найдовша серія днів поспіль, для яких test правдивий (за рівної довжини перша), або null. */
export function longestRun<T extends { day: number }>(list: T[], test: (item: T) => boolean): { from: number; to: number; size: number } | null {
    let best: { from: number; to: number; size: number } | null = null, size = 0;
    list.forEach((item, i) => {
        size = test(item) ? (size && list[i - 1].day === item.day - 1 ? size + 1 : 1) : 0;
        if (size > (best ? best.size : 0)) best = { from: item.day - size + 1, to: item.day, size };
    });
    return best;
}

// ---------- «Телефон» ----------
export const TALE_MESSAGES = 10;       // коротші розмови надто малі, щоб казати, хто розповідав
export const TALE_SHARE = 2 / 3;       // від такої частки сказаного людина розповідає, а друга слухає
export interface Tale { day: number; seconds: number; count: number; who: number; said: number[]; }      // who: номер автора, 2 — нарівні; said — секунди вголос
export interface Monologue { day: number; seconds: number; who: number; said: number; count: number; }

/** Скільки секунд займає сказане в повідомленні: голосове за тривалістю, свій текст за часом читання вголос (SPEECH). */
const spoken = (m: Message): number => (m.type === "voice_message" && m.duration > 0 ? m.duration : 0)
    + (m.text && !m.forwarded ? [...withoutLinks(m.text)].length / SPEECH * 60 : 0);

/**
 * Хто в розмовах розповідає, а хто слухає. Розмова: паузи до TALK_GAP, від TALE_MESSAGES повідомлень двох головних авторів, пишуть обоє.
 * longest — найдовша розповідь: повідомлення однієї людини поспіль, доки не відповість друга або не мине TALK_GAP.
 * messages — весь чат, розмова належить року, у якому почалася.
 */
export function tales(messages: Message[], authors: string[], year?: number): { list: Tale[]; longest: Monologue | null } {
    const list: Tale[] = [];
    let longest: Monologue | null = null;
    for (const run of series(between(messages, authors), TALK_GAP)) {
        if (!inYear(run[0].day, year)) continue;
        const said = authors.map(() => 0);
        let turn: Monologue | null = null;
        for (const m of run) {
            const who = authors.indexOf(m.author), time = spoken(m);
            said[who] += time;
            if (!turn || turn.who !== who) turn = { day: m.day, seconds: m.seconds, who, said: 0, count: 0 };
            turn.said += time;
            turn.count++;
            if (turn.said > (longest ? longest.said : 0)) longest = { ...turn };
        }
        if (run.length < TALE_MESSAGES || new Set(run.map(m => m.author)).size < 2) continue;
        const all = said.reduce((a, b) => a + b, 0), who = all ? said.findIndex(s => s >= TALE_SHARE * all - 1e-9) : -1;
        list.push({ day: run[0].day, seconds: run[0].seconds, count: run.length, who: who < 0 ? 2 : who, said });
    }
    return { list, longest };
}

/** Чи не випадкова різниця між двома кількостями (5%, нормальне наближення): 0 — перша більша, 1 — друга, -1 — різниці не видно. */
export const ahead = (a: number, b: number): number => a + b && Math.abs(a - b) >= 1.96 * Math.sqrt(a + b) ? (a > b ? 0 : 1) : -1;

// ---------- «Диско-куля» ----------
export interface DanceWeek { from: number; to: number; hours: number[]; total: number; days: number; }       // days — скільки днів тижня в межах даних

/** Усі тижні року (понеділок — неділя, обрізані межами року) і повідомлення кожної години доби. messages — повідомлення цього року. */
export function danceWeeks(messages: Message[], year: number, [firstKnown, lastKnown]: Bounds): DanceWeek[] {
    const start = Date.UTC(year, 0, 1) / 86400000, shift = ((start + 3) % 7 + 7) % 7;          // скільки днів від понеділка до 1 січня
    const result = weeks([], [], year, [start, Date.UTC(year, 11, 31) / 86400000]).map(({ from, to }): DanceWeek => ({
        from, to, hours: new Array<number>(24).fill(0), total: 0, days: Math.max(0, Math.min(to, lastKnown) - Math.max(from, firstKnown) + 1) }));
    for (const m of messages) {
        const week = result[Math.floor((m.day - start + shift) / 7)];
        if (!week) continue;
        week.hours[Math.floor(m.seconds / 3600)]++;
        week.total++;
    }
    return result;
}

// ---------- «Недослухані голосові» ----------
export const TOP_SPEED = 2;            // найбільша швидкість, на якій слухають голосові
export const FEW_VOICES = 20;          // менше голосових із відповіддю — відсотків немає
/** who — хто слухав і відповів; wait — скільки секунд було на прослуховування; level: 0 — не дослухано, 1 — встигнути можна лише прискоривши, 2 — часу вистачало. */
export interface Heard { who: number; voice: Message; reply: Message; wait: number; level: 0 | 1 | 2; }

/**
 * Чи вистачало часу дослухати голосове, перш ніж відповісти. Береться голосове одного автора, після якого одразу пише другий,
 * якщо пауза не довша за pauseHours. Коли відповідь теж голосова або кружечок, її тривалість віднято: увесь цей час її записували.
 * Якщо запис почався ще до того, як прийшло голосове, це не відповідь на нього, і пара не рахується.
 * messages — весь чат, пара належить року голосового.
 */
export function heard(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): Heard[] {
    const result: Heard[] = [], list = withAnswers(messages, authors, pauseHours);          // відповісти можна й реакцією
    list.forEach((voice, k) => {
        const reply = list[k + 1];
        if (voice.type !== "voice_message" || !(voice.duration > 0) || !inYear(voice.day, year) || !reply || reply.author === voice.author) return;
        const gap = absolute(reply) - absolute(voice), recorded = !reply.forwarded && (reply.type === "voice_message" || reply.type === "video_message");
        const wait = gap - (recorded && reply.duration > 0 ? reply.duration : 0);
        if (gap > pauseHours * 3600 || wait < 0) return;
        result.push({ who: authors.indexOf(reply.author), voice, reply, wait, level: listened(voice.duration, wait) });
    });
    return result;
}

/** 0 — не дослухати навіть на швидкості TOP_SPEED, 1 — лише прискоривши, 2 — часу вистачало. */
export const listened = (duration: number, wait: number): 0 | 1 | 2 => wait < duration / TOP_SPEED ? 0 : wait < duration ? 1 : 2;

// ---------- «Сяйво типів» ----------
export const GLOWS = ["voice_message", "photo", "video_message", "animation", "sticker", "file"];
export const GLOW_STEP = 900;          // секунд між сусідніми точками кривої
export const GLOW_FEW = 30;            // стільки повідомлень потрібно: виду за рік — щоб показати криву, усіх поруч із годиною — щоб рахувати частку
/** lift — у скільки разів частіше за звичайне, для кожних чверті години від півночі; null — даних поруч замало. peak — номер найвищої точки, -1 — виразної немає. */
export interface Glow { type: string; total: number; share: number; near: number[]; lift: (number | null)[]; peak: number; }

/**
 * О котрій годині який вид повідомлень помітніший, ніж зазвичай. Частка виду серед повідомлень за годину до і годину після
 * (що ближче, то більша вага) ділиться на його частку за весь рік. Порівнюються частки, тож людна година сама собою нічого не підсвічує.
 * Альбом (фото однієї людини тієї самої секунди) — одне повідомлення. messages — повідомлення одного року.
 */
export function glows(messages: Message[]): { list: Glow[]; around: number[] } {
    const size = 86400 / GLOW_STEP, reach = 3600 / GLOW_STEP, bins = new Map<string, number[]>(), album = new Set<string>();
    const all = new Array<number>(size).fill(0);
    for (const m of messages) {
        if (m.type === "photo") {
            const key = `${absolute(m)} ${m.author}`;
            if (album.has(key)) continue;
            album.add(key);
        }
        const at = Math.round(m.seconds / GLOW_STEP) % size;
        if (!bins.has(m.type)) bins.set(m.type, new Array<number>(size).fill(0));
        (bins.get(m.type) as number[])[at]++;
        all[at]++;
    }
    const nearby = (own: number[]) => own.map((_, i) => {
        let sum = 0;
        for (let k = 1 - reach; k < reach; k++) sum += own[(i + k + size) % size] * (1 - Math.abs(k) / reach);
        return sum;
    });
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0), around = nearby(all), whole = sum(all);
    const list = GLOWS.map((type): Glow => {
        const own = bins.get(type) || all.map(() => 0), total = sum(own), share = total / Math.max(1, whole), near = nearby(own);
        const lift = near.map((n, i) => total < GLOW_FEW || around[i] < GLOW_FEW ? null : n / around[i] / share);
        // вершина має бути не випадкова: щонайменше 3 очікувані повідомлення й відхилення від 3,5 похибки, бо точок багато
        let peak = -1;
        lift.forEach((v, i) => {
            const expected = around[i] * share;
            if (v === null || expected < 3 || near[i] - expected < 3.5 * Math.sqrt(expected * (1 - share))) return;
            if (peak < 0 || v > (lift[peak] as number)) peak = i;
        });
        return { type, total, share, near, lift, peak };
    });
    return { list, around };
}

// ---------- «Консоль запитів» ----------
/** name — як показувати; type — вид повідомлення без тексту, інакше ""; forms — усі написання від найчастішого; counts — за авторами. */
export interface Found { name: string; type: string; forms: string[]; counts: number[]; total: number; }
export const FEW_TEXTS = 20;           // менше текстів за годину — середньої довжини немає
const EDGES = /^[\s.,!?…:;()"'«»*~-]+|[\s.,!?…:;()"'«»*~-]+$/gu;

/** Текст без посилань, емодзі та розділових знаків на краях: «Добраніч!» і «добраніч 🌙» — те саме. */
export const tidy = (text: string): string => withoutLinks(text).replace(EMOJI, " ").replace(/[\u2019\u02BC\u0060\u00B4\u2032]/g, "'").replace(/\s+/g, " ").trim().replace(EDGES, "");

/** Те саме українською й російською, а також різні написання: такі короткі фрази рахуються разом, хоч хто якою мовою пише. */
const TWINS: string[][] = [["добраніч", "на добраніч", "надобраніч", "доброї ночі", "спокойной ночи", "доброй ночи"], ["доброго ранку", "добрий ранок", "доброе утро", "с добрым утром"], ["привіт", "привет"], ["бувай", "пока"],
    ["до зустрічі", "до встречи"], ["дякую", "спасибо"], ["будь ласка", "пожалуйста"], ["вибач", "извини", "прости"], ["так", "да"], ["ні", "нет"], ["ок", "ok", "окей", "оке"], ["добре", "хорошо"], ["гаразд", "ладно"],
    ["домовились", "домовилися", "договорились"], ["звісно", "звичайно", "конечно"], ["зрозуміло", "понятно"], ["зрозуміла", "поняла"], ["зрозумів", "понял"], ["що", "шо", "что"], ["чому", "почему"], ["чекаю", "жду"],
    ["може", "может"], ["мабуть", "наверное"], ["нарешті", "наконец-то", "наконец"], ["клас", "класс"], ["жах", "ужас"], ["смішно", "смешно"], ["цікаво", "интересно"], ["на зв'язку", "на связи"], ["гарного дня", "хорошего дня"], ["не може бути", "не может быть"], ["я вдома", "я дома"]];
const TWIN = new Map(TWINS.flatMap(group => group.map((form): [string, string] => [form, group[0]])));

/** Чи написано все великими літерами; літер щонайменше три. */
export const shouted = (text: string): boolean => (text.match(/\p{L}/gu) || []).length >= 3 && text === text.toUpperCase() && text !== text.toLowerCase();

/** Скільки разів трапилося кожне: найчастіші перші, за рівної кількості — те, що з'явилося раніше. Відповідники з TWINS складено разом. */
function tally(items: { name: string; type?: string; who: number }[], authors: string[]): Found[] {
    const found = new Map<string, Found & { seen: Map<string, number> }>();
    for (const { name, type = "", who } of items) {
        const low = name.toLowerCase(), key = type + "|" + (TWIN.get(low) || low);
        let own = found.get(key);
        if (!own) found.set(key, own = { name, type, forms: [], counts: authors.map(() => 0), total: 0, seen: new Map() });
        own.counts[who]++;
        own.total++;
        own.seen.set(name, (own.seen.get(name) || 0) + 1);
    }
    return [...found.values()].map(({ seen, ...own }) => {
        const forms = [...seen].sort((a, b) => b[1] - a[1]).map(([form]) => form);
        return { ...own, forms, name: forms.slice(0, 2).join(" / ") };
    }).sort((a, b) => b.total - a.total);
}

/** Повідомлення великими літерами від двох авторів, без пересланих. */
export const shouts = (messages: Message[], authors: string[]): Found[] => tally(between(messages, authors).filter(m => !m.forwarded && /\p{Lu}.*\p{Lu}.*\p{Lu}/su.test(m.text))
    .map(m => ({ name: tidy(m.text), who: authors.indexOf(m.author) })).filter(item => shouted(item.name)), authors);

export interface Mirror { hour: number; counts: number[]; total: number; chance: number; }     // chance — скільки було б, якби в кожну хвилину години писали однаково

/** Повідомлення, коли години дорівнюють хвилинам: 11:11, 22:22. Від найчастіших. */
export function mirrors(messages: Message[], authors: string[]): Mirror[] {
    const list = Array.from({ length: 24 }, (_, hour): Mirror => ({ hour, counts: authors.map(() => 0), total: 0, chance: 0 }));
    for (const m of between(messages, authors)) {
        const own = list[Math.floor(m.seconds / 3600)];
        own.chance += 1 / 60;
        if (Math.floor(m.seconds / 60) % 60 !== own.hour) continue;
        own.counts[authors.indexOf(m.author)]++;
        own.total++;
    }
    return list.filter(own => own.total).sort((a, b) => b.total - a.total || a.hour - b.hour);
}

/**
 * Чим закінчуються розмови: останнє повідомлення перед тишею, довшою за TALK_GAP. Після останньої розмови чату тиші ще не видно,
 * тому її пропущено. messages — весь чат, рік відбирає останні повідомлення.
 */
export function lastWords(messages: Message[], authors: string[], year?: number): Found[] {
    const ends = series(between(messages, authors), TALK_GAP).slice(0, -1).map(run => run[run.length - 1]).filter(m => inYear(m.day, year));
    return tally(ends.map(m => {
        const who = authors.indexOf(m.author), text = m.forwarded ? "" : tidy(m.text).toLowerCase();
        if (text) return { name: text, who };
        if (m.type !== "text" || m.forwarded) return { name: "", type: m.type, who };
        const bare = withoutLinks(m.text);          // самі емодзі, розділові знаки або посилання
        return bare ? { name: emojis(bare)[0] || bare, who } : { name: "", type: "link", who };
    }), authors);
}

export interface Lengths { hour: number; counts: number[]; means: number[]; mean: number; total: number; }     // means[автор] — середня довжина або NaN

/** Середня довжина текстових повідомлень двох авторів за годиною доби, без посилань і пересланих. Від найдовших. */
export function textLengths(messages: Message[], authors: string[]): Lengths[] {
    const count = Array.from({ length: 24 }, () => authors.map(() => 0)), sum = Array.from({ length: 24 }, () => authors.map(() => 0));
    for (const m of between(messages, authors)) {
        if (m.type !== "text" || m.forwarded) continue;
        const long = [...withoutLinks(m.text)].length, hour = Math.floor(m.seconds / 3600), who = authors.indexOf(m.author);
        if (!long) continue;
        count[hour][who]++;
        sum[hour][who] += long;
    }
    const add = (list: number[]) => list.reduce((a, b) => a + b, 0);
    return count.map((counts, hour): Lengths => ({ hour, counts, total: add(counts), mean: add(sum[hour]) / add(counts),
        means: counts.map((n, who) => n >= FEW_TEXTS ? sum[hour][who] / n : NaN) }))
        .filter(own => own.total >= FEW_TEXTS).sort((a, b) => b.mean - a.mean);
}

// ---------- «JOIN емодзі» ----------
export const FEW_EMOJI = 5;            // рідші за рік емодзі не показано
export interface Shared { emoji: string; counts: number[]; total: number; }          // counts — за двома авторами

/** Один емодзі для всіх кольорів шкіри й обох статей: 🤷🏻‍♀️ і 🤷‍♂️ — це 🤷, інакше той самий жест рахувався б як два різні. */
const plainEmoji = (emoji: string): string => sameEmoji(emoji.replace(/[\u{1F3FB}-\u{1F3FF}]/gu, "").replace(/\u200D[\u2640\u2642]\uFE0F?$/u, ""));

/** Емодзі двох авторів із тексту, стікерів і реакцій, без пересланих: скільки разів ужив кожен. Лише ті, що трапилися щонайменше least разів. */
export function joined(messages: Message[], authors: string[], least = FEW_EMOJI): Shared[] {
    const found = new Map<string, Shared>();
    const add = (raw: string, author: string) => {
        const emoji = plainEmoji(raw);
        let use = found.get(emoji);
        if (!use) found.set(emoji, use = { emoji, counts: authors.map(() => 0), total: 0 });
        use.counts[authors.indexOf(author)]++;
        use.total++;
    };
    for (const m of between(messages, authors)) for (const raw of ownEmojis(m)) add(raw, m.author);
    for (const r of reactionEmojis(messages)) if (authors.includes(r.author)) add(r.emoji, r.author);
    return [...found.values()].filter(use => use.total >= least).sort((a, b) => b.total - a.total);
}

// ---------- «Одночасний запис» ----------
export const TYPING = 6;               // символів за секунду: швидше на телефоні майже не друкують
export const RACE_GAP = 60;            // секунд: пізніша відповідь не вважається одночасною, хай яка довга
export const FEW_TURNS = 60;           // менше відповідей за годину доби — частки немає
/** chains — повідомлення навперехрест від найдовшого ланцюжка; counts[автор] — скільки разів надіслав, не бачивши чужого; hours[година] — [наосліп, усіх відповідей]. */
export interface Races { chains: Message[][]; counts: number[]; total: number; turns: number; hours: [number, number][]; }

/**
 * Коли обоє друкували водночас: другий надіслав текст швидше, ніж устиг би набрати його після чужого повідомлення навіть зі швидкістю TYPING.
 * Дані мають точність до секунди, тому до паузи додано ще одну. Рахуються лише сусідні тексти двох авторів, без посилань і пересланого,
 * бо їх не набирають. messages — весь чат, пара належить року другого повідомлення, ланцюжок — року першої пари.
 */
export function races(messages: Message[], authors: string[], year?: number): Races {
    const result: Races = { chains: [], counts: authors.map(() => 0), total: 0, turns: 0, hours: Array.from({ length: 24 }, (): [number, number] => [0, 0]) };
    const typed = (m: Message) => m.type === "text" && !m.forwarded && m.text.length > 0 && !m.text.match(URL);
    let chain: Message[] | null = null;
    between(messages, authors).forEach((m, i, list) => {
        const before = list[i - 1], pair = !!before && before.author !== m.author && typed(before) && typed(m), gap = pair ? absolute(m) - absolute(before) : 0;
        const blind = pair && gap <= RACE_GAP && [...m.text].length > TYPING * (gap + 1);
        if (!blind) chain = null;
        if (pair && gap <= TALK_GAP && inYear(m.day, year)) {
            const hour = result.hours[Math.floor(m.seconds / 3600)];
            result.turns++;
            hour[1]++;
            if (blind) { hour[0]++; result.total++; result.counts[authors.indexOf(m.author)]++; }
        }
        if (!blind) return;
        if (chain) chain.push(m);
        else { chain = [before, m]; if (inYear(m.day, year)) result.chains.push(chain); }
    });
    result.chains.sort((a, b) => b.length - a.length);
    return result;
}

// ---------- «Тригери» ----------
export const FEW_REPLIES = 20;         // менше відповідей — медіани немає
export const TRIGGERS = ["question", "shout", "emoji", "photo", "voice", "circle", "sticker", "animation", "link", "short", "long", "series"] as const;
export type TriggerKind = typeof TRIGGERS[number];
export const SHORT_TEXT = 5, LONG_TEXT = 200, SERIES = 3;          // символів у короткому й довгому тексті, повідомлень поспіль
/** counts, medians — за тим, хто відповідає; faster — у скільки разів швидше, ніж зазвичай, NaN — відповідей замало. */
export interface Reaction { kind: TriggerKind; counts: number[]; medians: number[]; faster: number[]; }

/** Ознаки повідомлення, на яке відповіли; run — котре воно поспіль від того самого автора. Слова не важать, лише знаки, довжина й вид, тож мова однакова. */
function traitsOf(m: Message, run: number): TriggerKind[] {
    const text = m.forwarded ? "" : withoutLinks(m.text), long = [...text].length, written = m.type === "text" && !m.forwarded;
    const checks: Record<TriggerKind, boolean> = { question: text.includes("?"), shout: text.includes("!"), emoji: written && emojis(text).length > 0, photo: m.type === "photo", voice: m.type === "voice_message", circle: m.type === "video_message",
        sticker: m.type === "sticker", animation: m.type === "animation", link: !!m.text.match(URL), short: written && long > 0 && long <= SHORT_TEXT, long: long > LONG_TEXT, series: run >= SERIES };
    return TRIGGERS.filter(kind => checks[kind]);
}

/**
 * Скільки чекають на відповідь залежно від того, яким було останнє повідомлення співрозмовника. Час той самий, що й у «Пінг-понзі»:
 * від останнього чужого повідомлення до відповіді, якщо пауза не довша за pauseHours. usual[автор] — його звичайна медіана.
 * messages — весь чат, відповідь належить року, коли її написано. Перші ті, що пришвидшують найбільше.
 */
export function reactions(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): { list: Reaction[]; usual: number[] } {
    const all: number[][] = authors.map(() => []), times = new Map(TRIGGERS.map((kind): [TriggerKind, number[][]] => [kind, authors.map(() => [])]));
    let run = 0, written: Message | undefined;
    withAnswers(messages, authors, pauseHours).forEach((m, i, list) => {          // відповідь реакцією теж відповідь
        const before = list[i - 1], gap = before ? absolute(m) - absolute(before) : Infinity;
        if (before && before.type !== "reaction" && before.author !== m.author && gap <= pauseHours * 3600 && inYear(m.day, year)) {
            const who = authors.indexOf(m.author);
            all[who].push(gap);
            traitsOf(before, run).forEach(kind => (times.get(kind) as number[][])[who].push(gap));
        }
        if (m.type === "reaction") return;          // серію рахуємо лише з повідомлень
        run = written && written.author === m.author && absolute(m) - absolute(written) <= TALK_GAP ? run + 1 : 1;
        written = m;
    });
    const usual = all.map(median);
    const list = TRIGGERS.map((kind): Reaction => {
        const own = times.get(kind) as number[][], medians = own.map(median);
        return { kind, counts: own.map(l => l.length), medians, faster: medians.map((time, who) => own[who].length >= FEW_REPLIES ? Math.max(1, usual[who]) / Math.max(1, time) : NaN) };
    });
    const order = (r: Reaction) => { const known = r.faster.filter(v => !isNaN(v)).map(Math.log); return known.reduce((a, b) => a + b, 0) / known.length; };
    return { list: list.filter(r => r.faster.some(v => !isNaN(v))).sort((a, b) => order(b) - order(a)), usual };
}
// ---------- «Табло років» ----------
export const YEAR_FEW = 100, YEAR_DAYS = 14;          // з меншої кількості повідомлень або днів прикмету року не визначаємо
export const YEAR_MARKS = ["rate", "length", "voice", "voices", "photo", "sticker", "night", "reply"] as const;
export type YearMark = typeof YEAR_MARKS[number];
/** score — ln від того, у скільки разів рік відрізняється від решти років разом; value і rest — самі значення.
 *  «voices» — інакше: рік, коли голосові разом найдовші, value — їхні секунди, rest — секунди найближчого за ним року, score — Infinity. */
export interface YearTag { mark: YearMark; high: boolean; score: number; value: number; rest: number; }
export interface YearRow {
    year: number;           // 0 — усі роки разом
    total: number;
    days: number;           // днів року в межах даних
    voice: number;          // секунд голосових
    reply: number;          // медіана часу відповіді в секундах, NaN — відповідей немає
    nights: number;         // частка ночей, коли хтось писав між 00:00 і 05:00
    marks: Record<YearMark, number>;
    tag: YearTag | null;    // null — рік ні в чому не перший
    enough: boolean;
}

/** Альбом (фото однієї людини тієї самої секунди) — одне повідомлення. */
function oncePerAlbum(messages: Message[]): Message[] {
    const seen = new Set<string>();
    return messages.filter(m => {
        if (m.type !== "photo") return true;
        const key = `${absolute(m)} ${m.author}`;
        return seen.has(key) ? false : !!seen.add(key);
    });
}

/** Час кожної відповіді одного з authors іншому, реакцією теж: [день, хто відповів, секунди]. Пауза понад pauseHours — уже нова розмова. */
function allReplies(messages: Message[], authors: string[], pauseHours: number): [number, number, number][] {
    const list = withAnswers(messages, authors, pauseHours), result: [number, number, number][] = [];
    list.forEach((m, k) => {
        const before = list[k - 1];
        if (!before || before.type === "reaction" || before.author === m.author) return;
        const gap = absolute(m) - absolute(before);
        if (gap <= pauseHours * 3600) result.push([m.day, authors.indexOf(m.author), gap]);
    });
    return result;
}

const shareOf = (messages: Message[], fits: (m: Message) => boolean): number =>
    messages.length ? messages.filter(fits).length / messages.length : 0;
const atNight = (m: Message): boolean => m.seconds >= 22 * 3600 || m.seconds < NIGHT_END;
const stickerOrGif = (m: Message): boolean => m.type === "sticker" || m.type === "animation";
/** Медіана довгого списку: числовий масив сортується в рази швидше за звичайний. */
function middleOf(values: number[]): number {
    const sorted = Float64Array.from(values).sort(), half = sorted.length >> 1;
    return !sorted.length ? NaN : sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

const measured = new WeakMap<Message, number>();
/** Скільки знаків у власному тексті, без посилань; 0 — тексту немає. Екрани про весь чат питають про те саме повідомлення багато разів, тому відповідь пам'ятаємо. */
function textLength(m: Message): number {
    if (m.type !== "text" || m.forwarded) return 0;
    let size = measured.get(m);
    if (size === undefined) measured.set(m, size = [.../[./@]/.test(m.text) ? withoutLinks(m.text) : m.text.replace(/\s+/g, " ").trim()].length);
    return size;
}

/**
 * Усі роки чату поруч, останнім рядком — разом. Прикмета року — те, у чому він перший або останній серед років і найбільше
 * відрізняється від решти років разом. До часток додано по одному відсотку, щоб рідкісний вид не вигравав через дрібницю.
 */
export function yearBoard(messages: Message[], authors: string[], known: Bounds, pauseHours = PAUSE_HOURS): YearRow[] {
    const replies = allReplies(messages, authors, pauseHours), years = [...new Set(messages.map(m => yearOf(m.day)))].sort((a, b) => a - b);
    const row = (year: number, own: Message[], waits: number[], days: number): YearRow => {
        const one = oncePerAlbum(own), long = own.map(textLength).filter(n => n), late = new Set(own.filter(m => m.seconds < NIGHT_END).map(m => m.day));
        const reply = middleOf(waits);
        const voice = own.reduce((sum, m) => sum + (m.type === "voice_message" && m.duration > 0 ? m.duration : 0), 0);
        return { year, total: own.length, days, reply, nights: late.size / days, tag: null, enough: own.length >= YEAR_FEW && days >= YEAR_DAYS, voice,
            marks: { rate: own.length / days, length: middleOf(long), reply, voice: shareOf(one, m => m.type === "voice_message"), voices: voice,
                photo: shareOf(one, m => m.type === "photo"), sticker: shareOf(one, stickerOrGif), night: shareOf(own, atNight) } };
    };
    const span = (year: number) => Math.min(known[1], Date.UTC(year, 11, 31) / 86400000) - Math.max(known[0], Date.UTC(year, 0, 1) / 86400000) + 1;
    const perYear = new Map<number, Message[]>(years.map(year => [year, []])), waits = new Map<number, number[]>(years.map(year => [year, []]));
    messages.forEach(m => (perYear.get(yearOf(m.day)) as Message[]).push(m));
    replies.forEach(([day, , gap]) => (waits.get(yearOf(day)) as number[]).push(gap));
    const list = years.map(year => row(year, perYear.get(year) as Message[], waits.get(year) as number[], span(year)));
    const all = row(0, messages, replies.map(r => r[2]), known[1] - known[0] + 1), able = list.filter(r => r.enough);
    if (able.length > 1) able.forEach(own => {
        const others = able.filter(r => r !== own), rest = row(0, others.flatMap(r => perYear.get(r.year) as Message[]),
            others.flatMap(r => waits.get(r.year) as number[]), others.reduce((sum, r) => sum + r.days, 0));
        YEAR_MARKS.forEach(mark => {
            if (mark === "voices") return;
            const value = own.marks[mark], calm = rest.marks[mark], spare = ["rate", "length", "reply"].includes(mark) ? 0 : 0.01;
            const ratio = Math.log((value + spare) / (calm + spare)), high = ratio > 0;
            const first = others.every(r => high ? r.marks[mark] < value : r.marks[mark] > value);
            // «рік без фото» чи «найменша частка голосових» — не прикмета, а от найтихіший рік чи короткі фрази — так
            if (!first || !isFinite(ratio) || (!high && spare) || Math.abs(ratio) < 0.1) return;
            if (!own.tag || Math.abs(ratio) > own.tag.score) own.tag = { mark, high, score: Math.abs(ratio), value, rest: calm };
        });
    });
    // рік, коли голосові разом найдовші, — «не затикаються», навіть якщо іншим він вирізняється сильніше
    const loudest = Math.max(0, ...able.map(r => r.voice));
    if (able.length > 1 && loudest > 0) able.filter(r => r.voice === loudest).forEach(own =>
        own.tag = { mark: "voices", high: true, score: Infinity, value: own.voice, rest: Math.max(0, ...able.filter(r => r !== own).map(r => r.voice)) });
    return [...list, all];
}
// ---------- «Геологія чату» ----------
export const ERA_MONTHS = 3, ERA_MOST = 8;          // епоха не коротша за три місяці; більше ніж вісім шарів не роздивитися
export const ERA_MARKS = ["rate", "length", "voice", "photo", "sticker", "night", "morning", "reply"] as const;
export type EraMark = typeof ERA_MARKS[number];
export interface EraTag { mark: EraMark; high: boolean; value: number; rest: number; }          // value — в епосі, rest — в усі інші часи
export interface Era {
    from: number; to: number;                    // перший і останній день, обидва входять
    counts: number[];                            // автори й, останньою, решта людей
    tags: EraTag[];                              // чим відрізняється, найпомітніше перше
    fossils: { emoji: string; count: number; rest: number }[];          // емодзі, яких в інші часи майже немає
}
interface Chunk { from: number; to: number; raw: number[]; z: number[]; }

/** Зводить рису до спільної шкали. Звичайні коливання від місяця до місяця важать більше за весь розкид, тож стрибок однієї сталої риси теж помітний. */
function leveled(own: number[]): number[] {
    const n = own.length, mean = own.reduce((a, b) => a + b, 0) / n, whole = own.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
    const jumps = own.slice(1).map((v, i) => Math.abs(v - own[i])), calm = Math.min(whole, (median(jumps) / 0.954) ** 2);
    const unit = Math.sqrt(0.4 * whole + 0.6 * calm);
    return own.map(v => unit > 1e-9 ? (v - mean) / unit : 0);
}

/** Ділить послідовність на відрізки з якомога сталішими рисами. Кожна нова межа має зменшити розкид щонайменше на штраф, тож без змін межі немає. */
export function segments(raw: number[][], shortest = ERA_MONTHS, most = ERA_MOST): [number, number][] {
    const columns = raw.length ? raw[0].map((_, k) => leveled(raw.map(row => row[k]))) : [], list = raw.map((_, i) => columns.map(c => c[i]));
    const n = list.length, width = n ? list[0].length : 0, penalty = 1.1 * width * Math.log(Math.max(2, n));
    if (n < 2 * shortest) return n ? [[0, n]] : [];
    const sums = [new Array<number>(width).fill(0)], squares = [0];
    list.forEach((row, i) => { sums.push(row.map((v, k) => sums[i][k] + v)); squares.push(squares[i] + row.reduce((s, v) => s + v * v, 0)); });
    const cost = (i: number, j: number) => squares[j] - squares[i] - sums[j].reduce((s, v, k) => s + (v - sums[i][k]) ** 2, 0) / (j - i);
    // best[c][j] — найменший розкид перших j місяців, поділених на c відрізків
    const best = [new Array<number>(n + 1).fill(Infinity)], cut: number[][] = [[]];
    best[0][0] = 0;
    for (let c = 1; c <= Math.min(most, Math.floor(n / shortest)); c++) {
        best.push(new Array<number>(n + 1).fill(Infinity)); cut.push([]);
        for (let j = c * shortest; j <= n; j++) for (let i = (c - 1) * shortest; i <= j - shortest; i++) {
            const value = best[c - 1][i] + cost(i, j);
            if (value < best[c][j]) { best[c][j] = value; cut[c][j] = i; }
        }
    }
    let count = 1;
    for (let c = 2; c < best.length; c++) if (best[c][n] + c * penalty < best[count][n] + count * penalty) count = c;
    const result: [number, number][] = [];
    for (let j = n, c = count; c; c--) { result.unshift([cut[c][j], j]); j = cut[c][j]; }
    return result;
}

/**
 * Епохи чату: відрізки, упродовж яких звички сталі. Для кожного місяця рахуємо вісім рис, зводимо їх до спільної шкали й шукаємо найкращий поділ.
 * Місяць, у якому повідомлень мало, підтягнуто до середнього за весь чат, щоб випадковість не робила меж.
 * null — у даних менше ніж шість місяців. messages — весь чат.
 */
export function geology(messages: Message[], authors: string[], known: Bounds, pauseHours = PAUSE_HOURS): Era[] | null {
    const starts = [known[0]];
    for (let d = new Date(known[0] * 86400000), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1; ; m++) {
        const day = Date.UTC(y, m, 1) / 86400000;
        if (day > known[1]) break;
        starts.push(day);
    }
    // обрізані краї, коротші за десять днів, приєднуємо до сусіднього місяця
    if (starts.length > 1 && starts[1] - starts[0] < 10) starts.splice(1, 1);
    if (starts.length > 1 && known[1] - starts[starts.length - 1] + 1 < 10) starts.pop();
    const n = starts.length;
    if (n < 2 * ERA_MONTHS || !messages.length) return null;
    const place = (day: number) => { let i = n - 1; while (starts[i] > day) i--; return i; };

    const one = oncePerAlbum(messages), replies = allReplies(messages, authors, pauseHours), rows = ERA_MARKS.length;
    const PULL = 20, sums = Array.from({ length: n }, () => new Array<number>(rows).fill(0)), sizes = Array.from({ length: n }, () => new Array<number>(rows).fill(0));
    const add = (i: number, k: number, value: number) => { sums[i][k] += value; sizes[i][k]++; };
    const morning = (m: Message) => m.seconds >= NIGHT_END && m.seconds < 12 * 3600;
    const tests: [EraMark, (m: Message) => boolean][] = [["voice", m => m.type === "voice_message"], ["photo", m => m.type === "photo"], ["sticker", stickerOrGif], ["night", atNight], ["morning", morning]];
    let month = -1, last = NaN;
    one.forEach(m => {
        if (m.day !== last) { month = place(m.day); last = m.day; }
        const size = textLength(m);
        if (size) add(month, 1, Math.log(size));
        tests.forEach(([mark, fits]) => add(month, ERA_MARKS.indexOf(mark), fits(m) ? 1 : 0));
    });
    replies.forEach(([day, , gap]) => add(place(day), 7, Math.log(gap + 1)));
    const perMonth = new Array<number>(n).fill(0);
    messages.forEach(m => perMonth[place(m.day)]++);
    const total = (list: number[][], k: number) => list.reduce((s, row) => s + row[k], 0);
    const chunks = starts.map((from, i): Chunk => ({ from, to: i + 1 < n ? starts[i + 1] - 1 : known[1], raw: [], z: [] }));
    ERA_MARKS.forEach((mark, k) => {
        const middle = total(sums, k) / Math.max(1, total(sizes, k));
        const own = chunks.map((c, i) => mark === "rate" ? Math.log((perMonth[i] + 1) / (c.to - c.from + 1)) : (sums[i][k] + PULL * middle) / (sizes[i][k] + PULL));
        const mean = own.reduce((a, b) => a + b, 0) / n, spread = Math.sqrt(own.reduce((s, v) => s + (v - mean) ** 2, 0) / n);
        own.forEach((v, i) => chunks[i].raw.push(v));
        own.forEach((v, i) => chunks[i].z.push(spread > 1e-9 ? (v - mean) / spread : 0));
    });

    // справжні значення: частки, медіани й темп самої епохи та всього іншого часу
    const describe = (list: Message[], single: Message[], waits: number[], days: number): number[] => ERA_MARKS.map(mark => {
        const test = tests.find(t => t[0] === mark);
        return test ? shareOf(single, test[1]) : mark === "rate" ? list.length / days : mark === "length" ? middleOf(list.map(textLength).filter(v => v)) : middleOf(waits);
    });
    const spotted = messages.filter(m => m.sticker || /[^\u0000-\u04FF\u2010-\u2026]/.test(m.text)).flatMap(m => ownEmojis(m).map((emoji): [number, string] => [m.day, emoji]))
        .concat(reactionEmojis(messages).map((r): [number, string] => [r.day, r.emoji])), everywhere = count(spotted, e => e[1]);
    return segments(chunks.map(c => c.raw)).map(([i, j], _, all): Era => {
        const from = chunks[i].from, to = chunks[j - 1].to, inside = (day: number) => day >= from && day <= to;
        const own = messages.filter(m => inside(m.day)), counts = new Array<number>(authors.length + 1).fill(0);
        own.forEach(m => { const who = authors.indexOf(m.author); counts[who < 0 ? authors.length : who]++; });
        let tags: EraTag[] = [];
        if (all.length > 1) {
            const here = describe(own, one.filter(m => inside(m.day)), replies.filter(r => inside(r[0])).map(r => r[2]), to - from + 1);
            const there = describe(messages.filter(m => !inside(m.day)), one.filter(m => !inside(m.day)), replies.filter(r => !inside(r[0])).map(r => r[2]), known[1] - known[0] + 1 - (to - from + 1));
            const gap = ERA_MARKS.map((_mark, k) => chunks.slice(i, j).reduce((s, c) => s + c.z[k], 0) / (j - i));
            // риса годиться, якщо відхилення місяців і справжні значення показують в один бік
            const spare = (mark: EraMark) => ["rate", "length", "reply"].includes(mark) ? 0 : 0.01;
            // помітність: наскільки незвичні місяці епохи й у скільки разів відрізняється саме значення
            const weight = (t: EraTag, k: number) => Math.abs(gap[k]) * (0.5 + Math.min(1.5, Math.abs(Math.log((t.value + spare(t.mark)) / (t.rest + spare(t.mark))))));
            tags = ERA_MARKS.map((mark, k): [number, EraTag, number] => [Math.abs(gap[k]), { mark, high: gap[k] > 0, value: here[k], rest: there[k] }, k])
                .filter(([size, t]) => size > 0.4 && (t.high ? t.value > t.rest : t.value < t.rest)).sort((a, b) => weight(b[1], b[2]) - weight(a[1], a[2])).map(([, t]) => t);
        }
        const mine = count(spotted.filter(e => inside(e[0])), e => e[1]), others = messages.length - own.length;
        const fossils = [...mine].map(([name, size]) => {
            const rest = (everywhere.get(name) as number) - size;
            return { emoji: name, count: size, rest, lift: (size / own.length) / ((rest + 1) / Math.max(1, others)) };
        }).filter(f => all.length > 1 && f.count >= 5 && f.lift >= 3).sort((a, b) => b.lift * Math.sqrt(b.count) - a.lift * Math.sqrt(a.count) || b.count - a.count).slice(0, 3);
        return { from, to, counts, tags, fossils: fossils.map(({ emoji: name, count: size, rest }) => ({ emoji: name, count: size, rest })) };
    });
}
// ---------- «Хто на кого став схожий» ----------
export const DRIFT_FEW = 50;          // стільки повідомлень кожного потрібно, щоб квартал рахувався
export const DRIFT_DAYS = 45;         // і стільки днів кварталу в межах даних
export const HABITS = ["length", "voice", "sticker", "emoji", "burst", "reply"] as const;
export interface Drift {
    quarters: { from: number; to: number; place: [number, number] }[];          // місце кожного: 0 — так на початку писав перший автор, 1 — другий
    first: [number, number]; last: [number, number];                            // перші й останні дні, які порівнюємо
    before: number[][]; after: number[][];                                      // [автор][звичка] на початку і тепер, справжні значення
    now: [number, number];                                                      // місце кожного за останні квартали
    apart: boolean;                                                             // на початку писали по-різному, тож шкала має сенс
}

/**
 * Чи стали двоє авторів писати схожіше. Беремо шість звичок кожного за квартал і шукаємо його місце на прямій між тим,
 * як на початку писав перший автор (0), і тим, як писав другий (1). Скільки хто пише й про що, не важить; слів ми не порівнюємо,
 * тож мова повідомлень теж. null — авторів не двоє або кварталів із досить частим листуванням менше ніж чотири. messages — весь чат.
 */
export function drift(messages: Message[], authors: string[], known: Bounds, pauseHours = PAUSE_HOURS): Drift | null {
    if (authors.length < 2) return null;
    const quarterOf = (day: number) => { const d = new Date(day * 86400000); return d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3); };
    const begin = (q: number) => Date.UTC(Math.floor(q / 4), q % 4 * 3, 1) / 86400000;
    interface Pile { size: number; voice: number; media: number; texts: number; smiley: number; turns: number; lengths: number[]; waits: number[]; }
    const empty = (): Pile => ({ size: 0, voice: 0, media: 0, texts: 0, smiley: 0, turns: 0, lengths: [], waits: [] });
    const piles = new Map<number, [Pile, Pile]>();
    let before: Message | undefined, last: Message | undefined;          // останнє повідомлення й останній запис, реакцію теж
    withAnswers(messages, authors, pauseHours).forEach(m => {
        const q = quarterOf(m.day), who = authors.indexOf(m.author);
        if (!piles.has(q)) piles.set(q, [empty(), empty()]);
        const pile = (piles.get(q) as [Pile, Pile])[who], gap = before ? absolute(m) - absolute(before) : Infinity, other = !!before && before.author !== m.author;
        const answered = !!last && last.type === "reaction";          // після реакції повідомлення — уже не відповідь
        last = m;
        if (m.type === "reaction") { pile.waits.push(gap); return; }          // реакція — відповідь, але не повідомлення
        if (other || gap > pauseHours * 3600) pile.turns++;
        if (other && gap <= pauseHours * 3600 && !answered) pile.waits.push(gap);
        before = m;
        pile.size++;
        if (m.type === "voice_message") pile.voice++;
        if (stickerOrGif(m)) pile.media++;
        const size = textLength(m);
        if (size) { pile.texts++; pile.lengths.push(size); if (ownEmojis(m).length) pile.smiley++; }
    });
    const merge = (list: Pile[]): Pile => list.reduce((sum, p) => ({ size: sum.size + p.size, voice: sum.voice + p.voice, media: sum.media + p.media, texts: sum.texts + p.texts,
        smiley: sum.smiley + p.smiley, turns: sum.turns + p.turns, lengths: sum.lengths.concat(p.lengths), waits: sum.waits.concat(p.waits) }), empty());
    const habits = (p: Pile): number[] => [middleOf(p.lengths), p.voice / p.size, p.media / p.size, p.smiley / Math.max(1, p.texts), p.size / Math.max(1, p.turns), middleOf(p.waits)];
    // довжину, черги й швидкість порівнюємо в скільки разів, а не на скільки
    const scaled = (values: number[]) => values.map((v, k) => k === 0 || k > 3 ? Math.log(v + (k === 5 ? 1 : 0)) : v);

    const list = [...piles].sort((a, b) => a[0] - b[0]).map(([q, pair]) => ({ from: Math.max(known[0], begin(q)), to: Math.min(known[1], begin(q + 1) - 1), pair }))
        .filter(q => q.to - q.from + 1 >= DRIFT_DAYS && q.pair.every(p => p.size >= DRIFT_FEW && p.lengths.length >= 10 && p.waits.length >= 10));
    if (list.length < 4) return null;
    const ends = Math.min(4, Math.floor(list.length / 2)), head = list.slice(0, ends), tail = list.slice(-ends);
    const points = list.map(q => q.pair.map(p => scaled(habits(p))));
    const spread = HABITS.map((_, k) => {
        const values = points.flatMap(pair => pair.map(p => p[k])), mean = values.reduce((a, b) => a + b, 0) / values.length;
        return Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length) || 1;
    });
    const average = (who: number, some: number[][][]) => HABITS.map((_, k) => some.reduce((s, pair) => s + pair[who][k], 0) / some.length / spread[k]);
    const zero = average(0, points.slice(0, ends)), one = average(1, points.slice(0, ends)), axis = one.map((v, k) => v - zero[k]), reach = axis.reduce((s, v) => s + v * v, 0);
    const spot = (p: number[]) => reach ? p.reduce((s, v, k) => s + (v - zero[k]) * axis[k], 0) / reach : 0;
    const quarters = list.map((q, i) => ({ from: q.from, to: q.to, place: [0, 1].map(who => spot(points[i][who].map((v, k) => v / spread[k]))) as [number, number] }));
    // чи відстань на початку більша за те, на скільки місця гуляють від кварталу до кварталу
    const wobble = Math.sqrt(quarters.slice(0, ends).reduce((s, q) => s + q.place[0] ** 2 + (q.place[1] - 1) ** 2, 0) / (2 * ends));
    const now = [0, 1].map(who => spot(average(who, points.slice(-ends)))) as [number, number];
    const summary = (some: typeof list) => [0, 1].map(who => habits(merge(some.map(q => q.pair[who]))));
    return { quarters, now, apart: reach > 1.5 && wobble < 0.5, before: summary(head), after: summary(tail),
        first: [head[0].from, head[ends - 1].to], last: [tail[0].from, tail[ends - 1].to] };
}

// ---------- «Гордість і упередження» ----------
export const HOLD_FROM = 1, HOLD_TO = 24;          // годин: коротша пауза ще не мовчання; крива малюється до доби
export const FEW_HOLDS = 20;           // менше таких мовчань — висновку про людину немає
export const FEW_DAYS = 30;            // менше днів — перше враження не порівнюємо
/** hours — скільки тривало мовчання; broke — чи озвалася знову та сама людина (інакше першою відповіла друга, і скільки ще мовчала б перша, невідомо). */
export interface Hold { hours: number; broke: boolean; }
/** curve — [година, частка мовчань, які на той час ще тривали б]; half — коли лишається половина (NaN, якщо до цього не дійшло). */
export interface Restraint { holds: Hold[]; curve: [number, number][]; half: number; }

/**
 * Крива Каплана — Маєра. Мовчання, яке перервав співрозмовник, не викидаємо і не рахуємо як витриману гордість:
 * воно лишається серед тих, що тривають, рівно доти, доки справді тривало.
 */
export function survival(holds: Hold[]): [number, number][] {
    const list = [...holds].sort((a, b) => a.hours - b.hours), curve: [number, number][] = [[HOLD_FROM, 1]];
    let left = list.length, share = 1;
    for (let i = 0; i < list.length;) {
        const hours = list[i].hours;
        let broke = 0, gone = 0;
        while (i < list.length && list[i].hours === hours) { broke += list[i].broke ? 1 : 0; gone++; i++; }
        if (broke) curve.push([hours, share *= 1 - broke / left]);
        left -= gone;
    }
    return curve;
}

/** Частка мовчань, які тривали б довше за hours. */
export const lasting = (curve: [number, number][], hours: number): number => curve.reduce((share, [at, next]) => at <= hours ? next : share, 1);

/** Логранговий тест для кривих survival: z ≥ 1,96 — a мовчить довше, ніж b, і це не випадковість (5%), z ≤ −1,96 — навпаки. */
export function prouder(a: Hold[], b: Hold[]): number {
    const all = [...a.map(h => ({ ...h, first: 1 })), ...b.map(h => ({ ...h, first: 0 }))].sort((x, y) => x.hours - y.hours);
    let left = a.length, right = b.length, over = 0, variance = 0;
    for (let i = 0; i < all.length;) {
        const hours = all[i].hours, n = left + right;
        let d = 0, own = 0, gone = 0, goneOwn = 0;
        while (i < all.length && all[i].hours === hours) { const h = all[i++]; gone++; goneOwn += h.first; if (h.broke) { d++; own += h.first; } }
        over += d * left / n - own;
        if (n > 1) variance += d * (left / n) * (right / n) * (n - d) / (n - 1);
        left -= goneOwn;
        right -= gone - goneOwn;
    }
    return variance ? over / Math.sqrt(variance) : 0;
}

/**
 * Гордість: останнє слово лишилося за людиною, і понад HOLD_FROM годин ніхто не пише. Скільки вона мовчить, перш ніж озватися знову?
 * messages — весь чат, мовчання належить року, у якому почалося.
 */
export function restraint(messages: Message[], authors: string[], year?: number): Restraint[] {
    const holds: Hold[][] = authors.map(() => []);
    between(messages, authors).forEach((m, k, list) => {
        const next = list[k + 1];
        if (!next || !inYear(m.day, year)) return;
        const hours = (absolute(next) - absolute(m)) / 3600;
        if (hours > HOLD_FROM) holds[authors.indexOf(m.author)].push({ hours, broke: next.author === m.author });
    });
    return holds.map((own): Restraint => {
        const curve = survival(own), half = curve.find(([, share]) => share <= 0.5 + 1e-9);
        return { holds: own, curve, half: half ? half[0] : NaN };
    });
}

/** first — повідомлень за першу годину дня, rest — за решту дня; hint і fact: 0 — тихо, 1 — звичайно, 2 — жваво. */
export interface Impression { day: number; first: number; rest: number; hint: number; fact: number; wrong: number; }

/**
 * Упередження: чи можна за першою годиною дня вгадати решту. День іде від 05:00 до 05:00, перша година — від першого повідомлення.
 * Дні року впорядковано й поділено на три частини: третина найтихіших, звичайні, третина найжвавіших; однакові дні завжди в одній частині.
 * wrong — наскільки помилилося перше враження, від −1 (обіцяло жвавий день, вийшов найтихіший) до 1. chance — скільки збігів було б навмання.
 * messages — весь чат, рахуються всі учасники. Останній день даних не береться: він ще не скінчився.
 */
export function impressions(messages: Message[], year: number): { days: Impression[]; flow: number[][]; right: number; chance: number } {
    const START = 5 * 3600, list: { day: number; from: number; first: number; rest: number }[] = [];
    for (const m of messages) {
        const at = absolute(m), day = Math.floor((at - START) / 86400);
        let last = list[list.length - 1];
        if (!last || last.day !== day) list.push(last = { day, from: at, first: 0, rest: 0 });
        if (at < last.from + 3600) last.first++; else last.rest++;
    }
    list.pop();
    const own = list.filter(d => yearOf(d.day) === year), places = (values: number[]) => {
        const sorted = [...values].sort((a, b) => a - b), at = new Map<number, number>();
        for (let i = 0; i < sorted.length;) {
            let j = i;
            while (j + 1 < sorted.length && sorted[j + 1] === sorted[i]) j++;
            at.set(sorted[i], ((i + j) / 2 + 0.5) / sorted.length);
            i = j + 1;
        }
        return values.map(v => at.get(v) as number);
    };
    const hints = places(own.map(d => d.first)), facts = places(own.map(d => d.rest)), third = (place: number) => Math.min(2, Math.floor(place * 3 + 1e-9));
    const result = own.map((d, i): Impression => ({ day: d.day, first: d.first, rest: d.rest, hint: third(hints[i]), fact: third(facts[i]), wrong: facts[i] - hints[i] }));
    const flow = [0, 1, 2].map(hint => [0, 1, 2].map(fact => result.filter(d => d.hint === hint && d.fact === fact).length)), n = Math.max(1, result.length);
    const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
    return { days: result, flow, right: sum([0, 1, 2].map(i => flow[i][i])) / n, chance: sum([0, 1, 2].map(i => sum(flow[i]) / n * sum(flow.map(line => line[i])) / n)) };
}

// ---------- «Поштою 1813 року» ----------
export const POST_DAYS = 2;            // днів у дорозі: припущення для Англії часів роману
export const POST_START = Date.UTC(1813, 0, 28) / 86400000;          // день, коли вийшла друком «Гордість і упередження»
/** Події, повз які проїжджає пошта: дата й два короткі рядки. Перші важливіші: якщо всім не вистачає місця, лишаються вони. */
export const MILESTONES: { day: number; lines: [string, string] }[] = [
    { day: POST_START, lines: ["виходить", "роман"] },
    { day: Date.UTC(1840, 4, 1) / 86400000, lines: ["перша поштова", "марка"] },
    { day: Date.UTC(1876, 2, 7) / 86400000, lines: ["патент", "на телефон"] },
    { day: Date.UTC(2013, 7, 14) / 86400000, lines: ["з'являється", "Telegram"] },
    { day: Date.UTC(1969, 6, 20) / 86400000, lines: ["людина", "на Місяці"] },
    { day: Date.UTC(1903, 11, 17) / 86400000, lines: ["перший політ", "літака"] },
    { day: Date.UTC(1991, 7, 24) / 86400000, lines: ["незалежність", "України"] },
    { day: Date.UTC(1825, 8, 27) / 86400000, lines: ["перша парова", "залізниця"] },
    { day: Date.UTC(1889, 2, 31) / 86400000, lines: ["відкрито", "Ейфелеву вежу"] },
    { day: Date.UTC(1863, 0, 10) / 86400000, lines: ["перше метро", "в Лондоні"] },
    { day: Date.UTC(1927, 4, 21) / 86400000, lines: ["переліт через", "Атлантику"] },
    { day: Date.UTC(1953, 4, 29) / 86400000, lines: ["люди", "на Евересті"] },
    { day: Date.UTC(1851, 4, 1) / 86400000, lines: ["Всесвітня", "виставка"] },
    { day: Date.UTC(1911, 11, 14) / 86400000, lines: ["Південний", "полюс"] },
    { day: Date.UTC(1939, 8, 1) / 86400000, lines: ["друга світова", "війна"] }
];
export interface Letter { who: number; day: number; seconds: number; count: number; }

/**
 * Розмова паперовими листами: один лист — усі повідомлення людини поспіль, доки не відповість друга. Відповідь пишуть, коли лист прийшов,
 * тому дорога кожного листа додається до попередніх. messages — весь чат, лист належить року свого першого повідомлення.
 */
export function posted(messages: Message[], authors: string[], year?: number): Letter[] {
    const result: Letter[] = [];
    for (const m of between(messages, authors)) {
        const who = authors.indexOf(m.author), last = result[result.length - 1];
        if (last && last.who === who) last.count++;
        else result.push({ who, day: m.day, seconds: m.seconds, count: 1 });
    }
    return result.filter(l => inYear(l.day, year));
}

/** День, коли надійшов би n-й лист (від 1). */
export const delivered = (n: number): number => POST_START + n * POST_DAYS;

// ---------- «Бал розмов» ----------
export const DANCES = ["Рил", "Менует", "Соло за фортепіано", "Бесіда біля стіни"];
export const MONTH_TALKS = 8;          // менше розмов за місяць — у програмі балу риска
/** pace — повідомлень за хвилину; step — частка сусідніх повідомлень, між якими змінився автор; kind — номер у DANCES. */
export interface Dance { day: number; seconds: number; count: number; time: number; pace: number; step: number; kind: number; }

/**
 * Кожна розмова — танець. Розмова: паузи до TALK_GAP, від TALE_MESSAGES повідомлень двох головних авторів, пишуть обоє;
 * альбом (фото й відео тієї самої секунди) — одне повідомлення. Швидко чи повільно і по черзі чи ні вирішують медіани всього чату,
 * тому роки можна порівнювати між собою. messages — весь чат, розмова належить року, у якому почалася.
 */
export function dances(messages: Message[], authors: string[], year?: number): { list: Dance[]; pace: number; step: number } {
    const picture = (m: Message) => m.type === "photo" || m.type === "video_file", all: Dance[] = [];
    for (const run of series(between(messages, authors), TALK_GAP)) {
        const talk = run.filter((m, i) => { const last = run[i - 1]; return !last || !picture(m) || !picture(last) || last.author !== m.author || absolute(last) !== absolute(m); });
        if (talk.length < TALE_MESSAGES || new Set(talk.map(m => m.author)).size < 2) continue;
        const time = absolute(talk[talk.length - 1]) - absolute(talk[0]), turns = talk.filter((m, i) => i && m.author !== talk[i - 1].author).length;
        all.push({ day: talk[0].day, seconds: talk[0].seconds, count: talk.length, time, pace: (talk.length - 1) / Math.max(0.5, time / 60), step: turns / (talk.length - 1), kind: 0 });
    }
    const pace = median(all.map(d => d.pace)), step = median(all.map(d => d.step));
    all.forEach(d => { d.kind = (d.pace >= pace ? 0 : 1) + (d.step >= step ? 0 : 2); });
    return { list: all.filter(d => inYear(d.day, year)), pace, step };
}

/** Частка кожного танцю серед розмов. */
export const partOf = (list: Dance[]): number[] => DANCES.map((_, kind) => list.length ? list.filter(d => d.kind === kind).length / list.length : 0);

/** Чим вирізнявся кожен місяць: танець, частка якого найбільше разів перевищила звичну за рік. −1 — розмов замало. */
export function programme(list: Dance[]): { kind: number; share: number; count: number }[] {
    const usual = partOf(list);
    return Array.from({ length: 12 }, (_, month) => {
        const own = list.filter(d => new Date(d.day * 86400000).getUTCMonth() === month), share = partOf(own);
        if (own.length < MONTH_TALKS) return { kind: -1, share: 0, count: own.length };
        const times = share.map((s, k) => usual[k] ? s / usual[k] : 0), kind = times.indexOf(Math.max(...times));
        return { kind, share: share[kind], count: own.length };
    });
}

// ---------- «Повня» ----------
export const DUSK = 18 * 3600;         // ніч на екрані «Повня» — від 18:00 до 05:00, вона належить дню, у якому почалася
export const MOON_MONTH = 29.530588853;
export const MOON_NIGHTS = 90;         // менше ночей у даних — висновку немає
export const MOON_SHIFTS = Array.from({ length: 24 }, (_, i) => i + 3);         // на стільки ночей зсуваємо повню, щоб перевірити, чи різниця не випадкова

/** Фаза Місяця на північ після дня day (UTC): 0 — новий, 0,5 — повня. Ряд Міуса, похибка до години-двох. */
export function moonPhase(day: number): number {
    const t = (day + 1 + 2440587.5 - 2451545) / 36525, sin = (degrees: number) => Math.sin(degrees * Math.PI / 180);
    const d = 297.8501921 + 445267.1114034 * t, sun = 357.5291092 + 35999.0502909 * t, moon = 134.9633964 + 477198.8675055 * t;
    const angle = d + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * d - moon) + 0.658 * sin(2 * d) + 0.214 * sin(2 * moon) + 0.11 * sin(d);
    return (angle / 360 % 1 + 1) % 1;
}

/** offset — скільки ночей від найближчої повні: -1, 0 і 1 — сама повня; counts — автори й, останньою, решта людей. */
export interface MoonNight { day: number; offset: number; counts: number[]; total: number; }
export interface FullMoon { day: number; nights: MoonNight[]; mean: number; }
export interface Tide { nights: MoonNight[]; full: number; usual: number; stronger: number; shifts: number[]; moons: FullMoon[]; }

/**
 * Чи пишуть у повню інакше. Повня — три ночі: найближча до повного місяця й по одній до та після.
 * Беруться ночі вибраного року, після яких у даних є ще хоча б день: інакше ніч могла б бути неповною.
 * shifts — різниця (повня мінус решта) для несправжніх повень, зсунутих на MOON_SHIFTS ночей; stronger — скільки з них не менші за справжню.
 * messages — весь чат.
 */
export function moonTide(messages: Message[], authors: string[], year: number, known: Bounds): Tide {
    const start = Date.UTC(year, 0, 1) / 86400000, end = Date.UTC(year, 11, 31) / 86400000;
    const away = (day: number) => Math.abs(moonPhase(day) - 0.5), peaks: number[] = [];
    for (let day = start - 32; day <= end + 32; day++) if (away(day) < 0.1 && away(day) <= away(day - 1) && away(day) < away(day + 1)) peaks.push(day);
    const list: MoonNight[] = [], place = new Map<number, MoonNight>();
    for (let day = start; day <= end; day++) {
        if (!covered(day, known) || !covered(day + 1, known)) continue;
        const near = peaks.reduce((a, b) => Math.abs(b - day) < Math.abs(a - day) ? b : a);
        const night = { day, offset: day - near, counts: new Array<number>(authors.length + 1).fill(0), total: 0 };
        list.push(night);
        place.set(day, night);
    }
    for (const m of messages) {
        if (m.seconds >= NIGHT_END && m.seconds < DUSK) continue;
        const night = place.get(m.seconds < NIGHT_END ? m.day - 1 : m.day);
        if (!night) continue;
        const who = authors.indexOf(m.author);
        night.counts[who < 0 ? authors.length : who]++;
        night.total++;
    }
    const mean = (own: MoonNight[]) => own.length ? own.reduce((sum, n) => sum + n.total, 0) / own.length : 0;
    const means = (shift: number): [number, number] => {
        const lit = (k: number) => Math.abs(list[(k + shift) % list.length].offset) <= 1;
        return [mean(list.filter((_, k) => lit(k))), mean(list.filter((_, k) => !lit(k)))];
    };
    const [full, usual] = means(0), shifts = list.length >= MOON_NIGHTS ? MOON_SHIFTS.map(s => { const [a, b] = means(s); return a - b; }) : [];
    const moons = peaks.map(day => ({ day, nights: list.filter(n => n.day - n.offset === day && Math.abs(n.offset) <= 1), mean: 0 })).filter(m => m.nights.length && inYear(m.day, year));
    moons.forEach(m => { m.mean = mean(m.nights); });
    return { nights: list, full, usual, shifts, stronger: shifts.filter(d => Math.abs(d) >= Math.abs(full - usual) - 1e-9).length, moons };
}

// ---------- «Зілля довгої розмови» ----------
export const BREWS = ["ask", "voice", "photo", "sticker", "link", "evening", "morning", "weekend"] as const;         // з чого може початися розмова
export type Brew = typeof BREWS[number];
export const FEW_BREWS = 20;           // менше розмов — відсотка немає
export const BREW_SURE = 3;            // похибок: слабші відхилення надто схожі на випадок, бо порівнюється багато початків
export interface Potion { what: Brew[]; total: number; long: number; share: number; sure: number; }         // sure — відхилення від звичайного в похибках
export interface Cellar { potions: Potion[]; best: Potion | null; total: number; long: number; usual: number; size: number; }

/** Які складники має початок розмови: що це за повідомлення й коли воно прийшло. */
export function brewed(m: Message): Brew[] {
    const text = m.forwarded ? "" : m.text || "", what: Brew[] = [];
    if (withoutLinks(text).includes("?")) what.push("ask");
    if (m.type === "voice_message") what.push("voice");
    if (m.type === "photo" || m.type === "video_file") what.push("photo");
    if (m.type === "sticker" || m.type === "animation") what.push("sticker");
    if (text.replace(URL, "") !== text) what.push("link");
    if (m.seconds >= EVENING_START || m.seconds < NIGHT_END) what.push("evening");
    if (m.seconds >= NIGHT_END && m.seconds < 9 * 3600) what.push("morning");
    if (((m.day + 3) % 7 + 7) % 7 > 4) what.push("weekend");
    return what;
}

/**
 * Які розмови виходять довгими залежно від першого повідомлення. Розмова: паузи до TALK_GAP, пишуть обоє головних авторів, альбом — одне повідомлення.
 * Довга — від size повідомлень; size добирається так, щоб довгою була щонайбільше третина розмов року.
 * best — пара складників, після якої довгих розмов найбільше; null — жодна не відрізняється від звичайного напевно.
 * messages — весь чат, розмова належить року, у якому почалася.
 */
export function cellar(messages: Message[], authors: string[], year?: number): Cellar {
    const picture = (m: Message) => m.type === "photo" || m.type === "video_file", talks: { what: Set<Brew>; size: number }[] = [];
    for (const run of series(between(messages, authors), TALK_GAP)) {
        if (!inYear(run[0].day, year) || new Set(run.map(m => m.author)).size < 2) continue;
        const size = run.filter((m, k) => !(k && picture(m) && picture(run[k - 1]) && m.author === run[k - 1].author && absolute(m) === absolute(run[k - 1]))).length;
        talks.push({ what: new Set(brewed(run[0])), size });
    }
    const sizes = talks.map(t => t.size).sort((a, b) => b - a), size = talks.length ? sizes[Math.floor(talks.length / 3)] + 1 : 0;
    const total = talks.length, long = talks.filter(t => t.size >= size).length, usual = total ? long / total : 0;
    const brew = (what: Brew[]): Potion => {
        const own = talks.filter(t => what.every(w => t.what.has(w))), hits = own.filter(t => t.size >= size).length, n = own.length;
        const spread = Math.sqrt(n * usual * (1 - usual) * (total > 1 ? (total - n) / (total - 1) : 0));
        return { what, total: n, long: hits, share: n ? hits / n : 0, sure: spread ? (hits - n * usual) / spread : 0 };
    };
    const pairs = BREWS.flatMap((a, i) => BREWS.slice(i + 1).map(b => brew([a, b]))).filter(p => p.total >= FEW_BREWS && p.sure >= BREW_SURE);
    return { potions: BREWS.map(b => brew([b])), best: pairs.length ? pairs.reduce((a, b) => b.share > a.share ? b : a) : null, total, long, usual, size };
}

// ---------- «Економічне диво» ----------
export const ECONOMY_DAYS = 7;         // місяць, у якому відомо менше днів, у ряд не входить: темп з кількох днів був би випадковим
/** rates — повідомлень за день у кожному місяці (null — місяць поза даними), byAuthor — те саме для кожного автора; growth — темп до попереднього місяця, %. */
export interface Economy { rates: (number | null)[]; byAuthor: (number | null)[][]; growth: (number | null)[]; base: number; recessions: [number, number][]; boom: [number, number] | null; monthly: number | null; known: number[]; }

/**
 * «ВВП чату»: повідомлень за день, тож місяці різної довжини й неповні місяці порівнюються чесно. Індекс — відносно першого місяця з даними (base).
 * Рецесія — щонайменше два місяці спаду поспіль; boom — найдовша серія місяців зростання (від двох). monthly — середній темп за місяць між першим і останнім місяцем, %.
 * messages — повідомлення вибраного року.
 */
export function economy(messages: Message[], authors: string[], year: number, known: Bounds): Economy {
    const list = months(messages, authors, year, known), ok = list.map(m => m.known >= ECONOMY_DAYS);
    const rates = list.map((m, i) => ok[i] ? m.total / m.known : null);
    const byAuthor = authors.map((_, a) => list.map((m, i) => ok[i] ? m.counts[a] / m.known : null));
    const growth = rates.map((r, i) => i && r !== null && rates[i - 1] ? 100 * (r / (rates[i - 1] as number) - 1) : null);
    const runs = (test: (g: number) => boolean, least: number): [number, number][] => {
        const found: [number, number][] = [];
        for (let i = 0; i < 12; i++) {
            if (growth[i] === null || !test(growth[i] as number)) continue;
            let end = i;
            while (end + 1 < 12 && growth[end + 1] !== null && test(growth[end + 1] as number)) end++;
            if (end - i + 1 >= least) found.push([i, end]);
            i = end;
        }
        return found;
    };
    const base = rates.findIndex(r => r !== null && r > 0), last = rates.reduce((at: number, r, i) => r !== null && r > 0 ? i : at, -1);
    const booms = runs(g => g > 0, 2), boom = booms.reduce((best: [number, number] | null, run) => !best || run[1] - run[0] >= best[1] - best[0] ? run : best, null);
    const monthly = base >= 0 && last > base ? 100 * (Math.pow((rates[last] as number) / (rates[base] as number), 1 / (last - base)) - 1) : null;
    return { rates, byAuthor, growth, base, recessions: runs(g => g < 0, 2), boom, monthly, known: list.map(m => m.known) };
}

// ---------- Бестіарій ----------
export const BEASTS = ["echo", "night", "wake", "flood", "long", "cross"] as const;          // шість вигаданих істот, кожна — звичка з часу, типу, тривалості чи довжини
export type Beast = typeof BEASTS[number];
export const FLOOD_RUN = 5, FLOOD_GAP = 60;          // Ревун: стільки повідомлень поспіль від однієї людини, кожне до хвилини після попереднього
export const CROSS_GAP = 10;          // Перехрестень: обоє написали з різницею до 10 секунд, тобто розминулися
export const ECHO_GAP = 600;          // Відлунь: відповідь тим самим форматом до 10 хвилин
export const NIGHT_FROM = 3600, NIGHT_TO = 5 * 3600;          // Недоспань: повідомлення з 01:00 до 05:00
export const LONG_VOICE = 120, LONG_CHARS = 500;          // Довгосув: голосове від 2 хвилин або власний текст від 500 знаків
export const WAKE_SILENCE = 8 * 3600;          // Будило: перше повідомлення після 8 годин тиші
export interface Sighting {
    beast: Beast;
    count: number;
    by: number[];          // скільки разів кожен із головних авторів
    last: number;          // день, коли істота з'явилася востаннє; -1 — не з'являлася
    record: number;          // Ревун: найдовша серія; Недоспань: найбільше за одну ніч; Відлунь: найдовший ланцюжок; Довгосув: найдовше голосове, с; Будило: найдовша тиша, с
    chars: number;          // Довгосув: найдовший текст, знаків
    kind: string;          // Відлунь: тип повідомлень у найдовшому ланцюжку
}

/**
 * «Бестіарій»: скільки разів за рік з'являлася кожна істота. Лише двоє головних авторів, переслане не рахується, альбом (фото й відео однієї людини тієї самої секунди) — одне повідомлення.
 * Слова не потрібні, тож мова чату не має значення. Подія належить року свого повідомлення; попереднє може бути з минулого року.
 */
export function bestiary(messages: Message[], authors: string[], year?: number): Sighting[] {
    const seen = new Map<Beast, Sighting>(BEASTS.map(beast => [beast, { beast, count: 0, by: authors.map(() => 0), last: -1, record: 0, chars: 0, kind: "" }]));
    const see = (beast: Beast, m: Message) => { const s = seen.get(beast) as Sighting; s.count++; s.by[authors.indexOf(m.author)]++; s.last = m.day; return s; };
    const picture = (m: Message) => m.type === "photo" || m.type === "video_file", nightly = new Map<number, number>();
    let prev: Message | null = null, run = 0, chain = 0;
    for (const m of between(messages, authors)) {
        if (m.forwarded) continue;
        if (prev && picture(m) && picture(prev) && m.author === prev.author && absolute(m) === absolute(prev)) continue;
        const gap = prev ? absolute(m) - absolute(prev) : Infinity, other = !!prev && prev.author !== m.author, mine = inYear(m.day, year);
        run = prev && !other && gap <= FLOOD_GAP ? run + 1 : 1;
        const echo = !!prev && other && prev.type === m.type && m.type !== "text" && gap <= ECHO_GAP;
        chain = echo ? (chain || 1) + 1 : 0;
        prev = m;
        if (!mine) continue;
        if (run === FLOOD_RUN) see("flood", m);
        if (run >= FLOOD_RUN) { const s = seen.get("flood") as Sighting; s.record = Math.max(s.record, run); }
        if (other && gap <= CROSS_GAP) see("cross", m);
        if (m.seconds >= NIGHT_FROM && m.seconds < NIGHT_TO) { const n = (nightly.get(m.day) || 0) + 1, s = see("night", m); nightly.set(m.day, n); s.record = Math.max(s.record, n); }
        if (echo) { const s = see("echo", m); if (chain > s.record) { s.record = chain; s.kind = m.type; } }
        const chars = m.type === "text" ? [...m.text].length : 0;
        if ((m.type === "voice_message" && m.duration >= LONG_VOICE) || chars >= LONG_CHARS) {
            const s = see("long", m);
            if (m.type === "voice_message") s.record = Math.max(s.record, m.duration); else s.chars = Math.max(s.chars, chars);
        }
        if (gap >= WAKE_SILENCE && gap < Infinity) { const s = see("wake", m); s.record = Math.max(s.record, gap); }
    }
    return BEASTS.map(beast => seen.get(beast) as Sighting);
}

// ---------- «Маскрюг» ----------
export const FEW_POURS = 30;           // менше повідомлень за місяць чи в людини — відсотка немає
const LAUGH = /^(?:а?[хx][аaеыиі]){2,}[хx]?$|^(?:ha){2,}h?$|^l+o+l+$|^лол$|^ржу$/u;
const FOAM_WORD = /[\p{L}\p{N}]+(?:['’ʼ-]\p{L}+)*/gu;
export interface Pour { foam: number; total: number; }
export interface Mugs { by: Pour[]; months: Pour[]; tops: string[][]; year: Pour; }

/**
 * Піна — те, що підтримує розмову без змісту: стікер, GIF, повідомлення лише з емодзі чи знаків, сміх («ахах», «хаха», «лол»)
 * і текст з одного-двох слів без запитання. Однаково для української й російської: рахуються слова, а не їхній зміст. Решта — пиво, разом із голосовими, фото й відео.
 */
export function foamy(m: Message): boolean {
    if (m.type === "sticker" || m.type === "animation") return true;
    if (m.type !== "text") return false;
    const text = withoutLinks(m.text || ""), words = text.match(FOAM_WORD) || [];
    if (!words.length) return true;
    if (LAUGH.test(words.join("").toLowerCase())) return true;
    return words.length <= 2 && !text.includes("?");
}

/** Частка піни в кожного з головних авторів і за місяцями (лише вони, без пересланого). tops — найчастіша піна кожного. messages — повідомлення вибраного року. */
export function mugs(messages: Message[], authors: string[]): Mugs {
    const by = authors.map((): Pour => ({ foam: 0, total: 0 })), months = Array.from({ length: 12 }, (): Pour => ({ foam: 0, total: 0 })), year = { foam: 0, total: 0 };
    const kinds = authors.map(() => new Map<string, number>());
    for (const m of messages) {
        const who = authors.indexOf(m.author);
        if (who < 0 || m.forwarded) continue;
        const froth = foamy(m), month = months[new Date(m.day * 86400000).getUTCMonth()];
        [by[who], month, year].forEach(p => { p.total++; if (froth) p.foam++; });
        if (!froth) continue;
        const name = m.type === "sticker" ? "стікери" : m.type === "animation" ? "GIF" : tidy(m.text).toLowerCase() || m.text.trim();
        kinds[who].set(name, (kinds[who].get(name) || 0) + 1);
    }
    return { by, months, year, tops: kinds.map(k => [...k].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name)) };
}

/** Чи напевно різняться дві частки: z-тест для двох пропорцій, межа 1,96. */
export function differs(a: Pour, b: Pour): boolean {
    if (!a.total || !b.total) return false;
    const p = (a.foam + b.foam) / (a.total + b.total), spread = Math.sqrt(p * (1 - p) * (1 / a.total + 1 / b.total));
    return spread > 0 && Math.abs(a.foam / a.total - b.foam / b.total) / spread >= 1.96;
}

// ---------- «Кельнський собор» ----------
export const FEW_WORDS = 1000;         // менше слів у когось — словники на однаковому обсязі не порівнюються
const LEXEME = /\p{L}+(?:['-]\p{L}+)*/gu;
/** size — різних словоформ за рік; written — скільки слів написано; added — нових для людини слів у кожному місяці; curve — [написано, різних] через рівні кроки. */
export interface Tower { size: number; written: number; added: number[]; curve: [number, number][]; atEqual: number; }

/** Словоформи тексту малими літерами: «Каву» й «каву» — одне слово, «кава» й «каву» — різні. Посилання, емодзі й цифри не слова. */
export const lexemes = (text: string): string[] => withoutLinks(text).toLowerCase().replace(/[\u2019\u02BC\u0060\u00B4\u2032]/g, "'").match(LEXEME) || [];

/**
 * Словник кожного з головних авторів за вибраний рік, українською й російською разом, без пересланого. equal — спільний обсяг (кратний тисячі),
 * на якому порівнюють словники: хто більше пише, той і різних слів має більше, тож чесно рахувати на однаковій кількості написаного. 0 — замало слів.
 */
export function cathedral(messages: Message[], authors: string[]): { towers: Tower[]; equal: number } {
    const runs = authors.map(() => ({ seen: new Set<string>(), added: Array(12).fill(0) as number[], written: 0, marks: [] as [number, number][] }));
    for (const m of messages) {
        const who = authors.indexOf(m.author);
        if (who < 0 || m.forwarded || !m.text) continue;
        const run = runs[who], month = new Date(m.day * 86400000).getUTCMonth();
        for (const word of lexemes(m.text)) {
            run.written++;
            if (!run.seen.has(word)) { run.seen.add(word); run.added[month]++; }
            run.marks.push([run.written, run.seen.size]);
        }
    }
    const least = Math.min(...runs.map(r => r.written)), equal = runs.length > 1 && least >= FEW_WORDS ? Math.floor(least / 1000) * 1000 : 0;
    const towers = runs.map(r => {
        const step = Math.max(1, Math.ceil(r.marks.length / 150)), curve = r.marks.filter((_, k) => k % step === step - 1 || k === r.marks.length - 1);
        return { size: r.seen.size, written: r.written, added: r.added, curve, atEqual: equal ? r.marks[equal - 1][1] : 0 };
    });
    return { towers, equal };
}

// ---------- «Спіраль років» ----------
export const RITE_LIFT = 1.7, RITE_FEW = 10, RITE_YEARS = 3, RITE_SHARE = 0.6, RITE_NEAR = 14, RITE_MOST = 3;
export interface RiteYear { day: number; count: number; usual: number; }          // usual — медіана сусідніх днів
export interface Rite { month: number; date: number; years: RiteYear[]; hot: number; lift: number; }          // month 0..11; hot — скільки років день був жвавіший
export interface Season { month: number; years: number; of: number; }          // місяць 0..11, скільки років він був першим, із-поміж скількох
export interface Spiral { counts: number[]; usual: number[]; rites: Rite[]; busiest: Season | null; quietest: Season | null; }

/**
 * Усі дні чату по колу року. usual — медіана кількості повідомлень за RITE_NEAR днів до й після (у межах даних), тож свято порівнюється зі своєю порою.
 * Традиція — дата календаря, яка щонайменше RITE_YEARS років мала RITE_FEW повідомлень і в RITE_LIFT раза більше за usual, і так було
 * щонайменше в RITE_SHARE років, коли ця дата є в даних. Сусідні дати (до двох днів) — одна традиція. lift — середнє геометричне за всі ці роки.
 * null — менше ніж рік даних. messages — весь чат.
 */
export function spiral(messages: Message[], known: Bounds): Spiral | null {
    const size = known[1] - known[0] + 1;
    if (size < 365) return null;
    const counts = new Array<number>(size).fill(0);
    messages.forEach(m => { if (covered(m.day, known)) counts[m.day - known[0]]++; });
    const usual = counts.map((_, i) => {
        const near: number[] = [];
        for (let k = -RITE_NEAR; k <= RITE_NEAR; k++) if (k && i + k >= 0 && i + k < size) near.push(counts[i + k]);
        return median(near);
    });
    const dates = new Map<number, RiteYear[]>();
    counts.forEach((count, i) => { const key = monthDay(known[0] + i); if (!dates.has(key)) dates.set(key, []); (dates.get(key) as RiteYear[]).push({ day: known[0] + i, count, usual: usual[i] }); });
    const strong = (y: RiteYear) => y.count >= RITE_FEW && y.count >= RITE_LIFT * Math.max(1, y.usual);
    const turn = (r: Rite) => r.month * 31 + r.date;
    const rites = [...dates].map(([key, years]): Rite => ({ month: Math.floor(key / 100) - 1, date: key % 100, years, hot: years.filter(strong).length,
        lift: Math.exp(years.reduce((s, y) => s + Math.log(Math.max(0.2, y.count / Math.max(1, y.usual))), 0) / years.length) }))
        .filter(r => r.hot >= RITE_YEARS && r.hot >= RITE_SHARE * r.years.length).sort((a, b) => b.hot - a.hot || b.lift - a.lift)
        .filter((r, i, all) => !all.slice(0, i).some(o => Math.min(Math.abs(turn(o) - turn(r)), 372 - Math.abs(turn(o) - turn(r))) <= 2)).slice(0, RITE_MOST);
    // пора року: який місяць найчастіше найжвавіший і найтихіший, серед років, де є щонайменше шість місяців по 20 днів даних
    const first = yearOf(known[0]), last = yearOf(known[1]), top = new Array<number>(12).fill(0), low = new Array<number>(12).fill(0);
    let of = 0;
    for (let year = first; year <= last; year++) {
        const rates = Array.from({ length: 12 }, (_, month) => {
            const from = Math.max(known[0], Date.UTC(year, month, 1) / 86400000), to = Math.min(known[1], Date.UTC(year, month + 1, 1) / 86400000 - 1);
            return to - from + 1 >= 20 ? counts.slice(from - known[0], to - known[0] + 1).reduce((a, b) => a + b, 0) / (to - from + 1) : NaN;
        }), able = rates.filter(r => !isNaN(r));
        if (able.length < 6 || !Math.max(...able)) continue;
        of++;
        top[rates.indexOf(Math.max(...able))]++;
        low[rates.indexOf(Math.min(...able))]++;
    }
    const pick = (list: number[]): Season | null => { const most = Math.max(...list); return of >= 2 && most >= 2 ? { month: list.indexOf(most), years: most, of } : null; };
    return { counts, usual, rites, busiest: pick(top), quietest: pick(low) };
}

// ---------- «Часто чи довго» ----------
export const PACE_DAYS = 45, PACE_FEW = 20;          // квартал рахується, коли є 45 його днів і 20 розмов; рік — 30 днів і 20 розмов
export interface PaceSpan { year: number; quarter: number; from: number; to: number; days: number; talks: number; perDay: number; minutes: number; size: number; }          // quarter -1 — увесь рік
export interface Pace { quarters: PaceSpan[]; years: PaceSpan[]; }

/**
 * Скільки розмов на день і скільки триває звичайна, поквартально й по роках. Розмова — повідомлення двох головних авторів із паузами до TALK_GAP,
 * де пишуть обоє; належить кварталу, у якому почалася. minutes — медіана тривалості від першого до останнього повідомлення, size — медіана кількості повідомлень.
 * null — один автор або менше ніж чотири квартали з досить даними. messages — весь чат.
 */
export function talkPace(messages: Message[], authors: string[], known: Bounds): Pace | null {
    if (authors.length < 2) return null;
    const talks = series(between(messages, authors), TALK_GAP).filter(run => new Set(run.map(m => m.author)).size > 1);
    const span = (year: number, quarter: number, fromDay: number, toDay: number): PaceSpan => {
        const from = Math.max(known[0], fromDay), to = Math.min(known[1], toDay), own = talks.filter(run => run[0].day >= from && run[0].day <= to), days = Math.max(0, to - from + 1);
        return { year, quarter, from, to, days, talks: own.length, perDay: days ? own.length / days : 0,
            minutes: median(own.map(run => (absolute(run[run.length - 1]) - absolute(run[0])) / 60)), size: median(own.map(run => run.length)) };
    };
    const quarters: PaceSpan[] = [], years: PaceSpan[] = [];
    for (let year = yearOf(known[0]); year <= yearOf(known[1]); year++) {
        const whole = span(year, -1, Date.UTC(year, 0, 1) / 86400000, Date.UTC(year + 1, 0, 1) / 86400000 - 1);
        if (whole.days >= 30 && whole.talks >= PACE_FEW) years.push(whole);
        for (let q = 0; q < 4; q++) {
            const part = span(year, q, Date.UTC(year, 3 * q, 1) / 86400000, Date.UTC(year, 3 * q + 3, 1) / 86400000 - 1);
            if (part.days >= PACE_DAYS && part.talks >= PACE_FEW) quarters.push(part);
        }
    }
    return quarters.length >= 4 ? { quarters, years } : null;
}

// ---------- «Без голосових» ----------
export const HUSH_TOP = 4;          // стільки найдовших періодів показано для кожного
export interface Hush { from: number; to: number; days: number; span: number; messages: number; counts: number[]; first: boolean; open: boolean; ended: Message | null; }
export interface HushLane { who: number; active: number; voiced: number; runs: Hush[]; marks: { day: number; voice: boolean }[]; chance: number; }

/**
 * Найдовші періоди без голосових: серії днів листування поспіль, у які не було жодного голосового. who — номер автора, -1 — обоє разом.
 * День листування — день, коли ця людина (для «разом» — будь-хто з двох) щось написала; дні, коли мовчали, серію не переривають і не подовжують.
 * span — календарних днів від першого до останнього дня серії. first — серія почалася до першого голосового, open — триває досі, ended — голосове, що її перервало.
 * chance — найдовша серія, якої варто чекати, якби дні з голосовими випадали навмання з тією самою частотою (наближення Шиллінга).
 * Лише голосові повідомлення (voice_message), кружечки не рахуються. messages — весь чат, відсортований за часом.
 */
export function silences(messages: Message[], authors: string[]): HushLane[] {
    const own = messages.filter(m => authors.includes(m.author));
    return (authors.length > 1 ? [-1, ...authors.map((_, i) => i)] : [0]).map(who => {
        const list = who < 0 ? own : own.filter(m => m.author === authors[who]), byDay = new Map<number, Message[]>();
        list.forEach(m => { const day = byDay.get(m.day); if (day) day.push(m); else byDay.set(m.day, [m]); });
        const marks = [...byDay.keys()].sort((a, b) => a - b).map(day => ({ day, voice: byDay.get(day)!.some(m => m.type === "voice_message") }));
        const runs: Hush[] = [];
        let run: Hush | null = null, heard = false;
        marks.forEach(({ day, voice }) => {
            if (voice) {
                if (run) { run.ended = byDay.get(day)!.filter(m => m.type === "voice_message").sort((a, b) => a.seconds - b.seconds)[0]; runs.push(run); run = null; }
                heard = true;
                return;
            }
            const said = byDay.get(day)!;
            if (!run) run = { from: day, to: day, days: 0, span: 0, messages: 0, counts: authors.map(() => 0), first: !heard, open: false, ended: null };
            run.to = day;
            run.days++;
            run.messages += said.length;
            said.forEach(m => run!.counts[authors.indexOf(m.author)]++);
        });
        if (run) { (run as Hush).open = true; runs.push(run); }
        runs.forEach(r => r.span = r.to - r.from + 1);
        runs.sort((a, b) => b.days - a.days || b.messages - a.messages || a.from - b.from);
        const voiced = marks.filter(m => m.voice).length, active = marks.length, q = active ? (active - voiced) / active : 0;
        const chance = q > 0 && q < 1 ? Math.max(0, Math.log(active * (1 - q)) / Math.log(1 / q) + 0.5772 / Math.log(1 / q) - 0.5) : 0;
        return { who, active, voiced, runs, marks, chance };
    });
}

// ---------- Реакції ----------
/** Клітинка reactions зі скрипта експорту: JSON-список [реакція, автор, дата, час]. Порожня чи зіпсована клітинка — жодної реакції. */
export function readReactions(value: unknown): Reacted[] {
    if (value === null || value === undefined || value === "") return [];
    let list: unknown;
    try { list = JSON.parse(String(value)); } catch { return []; }
    if (!Array.isArray(list)) return [];
    return list.filter(Array.isArray).map(([emoji, author, date, time]): Reacted => {
        const name = String(emoji ?? ""), day = toDay(date ?? ""), seconds = toSeconds(time ?? "");
        return { emoji: name === "paid" || name === "custom" ? name : sameEmoji(name), author: String(author ?? ""), at: date && time && !isNaN(day) && !isNaN(seconds) ? day * 86400 + seconds : NaN };
    }).filter(r => r.emoji);
}

const isEmoji = (emoji: string): boolean => emoji !== "paid" && emoji !== "custom";          // платна реакція й власний емодзі Telegram — не емодзі з набору
export interface Reacting { author: string; day: number; emoji: string; }
const reacting = new WeakMap<Message[], Reacting[]>();
/** Емодзі реакцій на ці повідомлення: хто поставив і якого дня (невідомо коли — день повідомлення). Без платних і власних емодзі. */
export function reactionEmojis(messages: Message[]): Reacting[] {
    let list = reacting.get(messages);
    if (!list) reacting.set(messages, list = messages.flatMap(m => (m.reactions || []).filter(r => isEmoji(r.emoji))
        .map((r): Reacting => ({ author: r.author, day: isNaN(r.at) ? m.day : Math.floor(r.at / 86400), emoji: r.emoji }))));
    return list;
}

const timelines = new WeakMap<Message[], Map<string, Message[]>>();
/**
 * Повідомлення двох головних авторів разом із відповідями реакцією. Відповідь реакцією — перша реакція одного з двох на повідомлення
 * другого, поставлена, поки воно ще останнє серед їхніх повідомлень (до реакції той, хто відреагував, нічого не написав), не пізніше
 * ніж за pauseHours годин. Запис стоїть одразу після повідомлення: type "reaction", автор — хто відреагував, час реакції, on — повідомлення,
 * emoji — реакція. Реакції без часу не беруться. Без поля reactions — ті самі повідомлення, що й between.
 */
export function withAnswers(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS): Message[] {
    const key = `${authors.join("\u0000")}\u0001${pauseHours}`;
    let byKey = timelines.get(messages);
    if (!byKey) timelines.set(messages, byKey = new Map());
    const known = byKey.get(key);
    if (known) return known;
    const list = between(messages, authors), result: Message[] = [];
    list.forEach((m, k) => {
        result.push(m);
        if (!m.reactions || !m.reactions.length) return;
        const start = absolute(m), until = k + 1 < list.length ? absolute(list[k + 1]) : Infinity, seen = new Set<string>();
        m.reactions.filter(r => !isNaN(r.at) && r.author !== m.author && authors.includes(r.author) && r.at >= start && r.at < until && r.at - start <= pauseHours * 3600)
            .sort((a, b) => a.at - b.at).forEach(r => {
                if (seen.has(r.author)) return;
                seen.add(r.author);
                const day = Math.floor(r.at / 86400);
                result.push({ id: m.id, day, seconds: r.at - day * 86400, author: r.author, type: "reaction", duration: 0, text: "", on: m, emoji: r.emoji });
            });
    });
    byKey.set(key, result);
    return result;
}

export const REACTION_TYPES = ["text", "voice_message", "photo", "sticker", "animation", "video_message", "video_file"];
/** Реакція одного з двох головних авторів на повідомлення другого. who — хто відреагував; at — NaN, якщо Telegram не записав час. */
export interface Given { message: Message; who: number; emoji: string; at: number; }

/** Реакції двох головних авторів одне одному на повідомлення вибраного року; свої реакції на власні повідомлення не рахуються. */
export function given(messages: Message[], authors: string[], year?: number): Given[] {
    const result: Given[] = [];
    between(messages, authors).forEach(message => {
        if (!inYear(message.day, year)) return;
        (message.reactions || []).forEach(r => {
            const who = authors.indexOf(r.author);
            if (who >= 0 && r.author !== message.author) result.push({ message, who, emoji: r.emoji, at: r.at });
        });
    });
    return result;
}

// ---------- «Реакція замість слів» ----------
export const WORDLESS = 1800, FEW_REACTIONS = 10;          // секунд без слів після реакції; з меншої кількості реакцій частку не рахуємо
export interface TypeShare { type: string; counts: number[]; silent: number[]; }
export interface Wordless { counts: number[]; silent: number[]; types: TypeShare[]; endings: number[]; talks: number; }

/**
 * Реакція «без слів»: той, хто відреагував, не писав між повідомленням і реакцією, а після реакції WORDLESS секунд нічого не написав.
 * counts, silent — за тим, хто реагує (silent — скільки з них без слів). Розмова — повідомлення двох головних авторів із паузами до pauseHours
 * годин, щонайменше три й від обох; закінчується реакцією, коли на останню репліку відповіли реакцією без слів. Розмова належить року останньої репліки.
 * null — один автор. messages — весь чат.
 */
export function wordless(messages: Message[], authors: string[], pauseHours = PAUSE_HOURS, year?: number): Wordless | null {
    if (authors.length < 2) return null;
    const list = between(messages, authors), place = new Map(list.map((m, i): [Message, number] => [m, i]));
    // наступне повідомлення кожного автора після i-го
    const next = authors.map(name => { const after = new Array<number>(list.length + 1).fill(Infinity); for (let i = list.length - 1; i >= 0; i--) after[i] = list[i].author === name ? absolute(list[i]) : after[i + 1]; return after; });
    const quiet = new Set<Given>();
    const all = given(messages, authors, year).filter(g => !isNaN(g.at));
    all.forEach(g => {
        const words = next[g.who][(place.get(g.message) as number) + 1];
        if (!(words < g.at) && words - Math.max(g.at, absolute(g.message)) > WORDLESS) quiet.add(g);
    });
    const tally = (own: Given[]) => [0, 1].map(who => own.filter(g => g.who === who).length);
    const types = REACTION_TYPES.map(type => { const own = all.filter(g => g.message.type === type); return { type, counts: tally(own), silent: tally(own.filter(g => quiet.has(g))) }; });
    const talks = series(list, pauseHours * 3600).filter(run => run.length >= 3 && new Set(run.map(m => m.author)).size > 1 && inYear(run[run.length - 1].day, year));
    const endings = [0, 0], ended = new Map([...quiet].map((g): [Message, Given] => [g.message, g]));
    talks.forEach(run => { const end = ended.get(run[run.length - 1]); if (end) endings[end.who]++; });
    return { counts: tally(all), silent: tally(all.filter(g => quiet.has(g))), types, endings, talks: talks.length };
}

// ---------- «Мова реакцій» ----------
export const FEW_MEANING = 20, FEW_ON_TYPE = 8, MEANING_LIFT = 1.2;          // емодзі з меншої кількості реакцій не тлумачимо; тип із меншої кількості не вибираємо; менше перевищення — не значення
export interface Lift { type: string; count: number; times: number; }
export interface Meaning { emoji: string; count: number; byWho: number[]; lifts: Lift[]; best: Lift | null; }

/**
 * На що емодзі ставлять частіше, ніж реакції загалом: частка типу серед реакцій цим емодзі, поділена на частку типу серед усіх реакцій.
 * best — тип із найбільшим перевищенням (щонайменше FEW_ON_TYPE реакцій і щонайменше MEANING_LIFT), null — ставлять на все приблизно однаково.
 * Рахуються реакції на типи з REACTION_TYPES. Найчастіші емодзі першими.
 */
export function meanings(messages: Message[], authors: string[], year?: number): Meaning[] {
    const all = given(messages, authors, year).filter(g => REACTION_TYPES.includes(g.message.type));
    const share = (own: Given[], type: string) => own.filter(g => g.message.type === type).length / own.length;
    return top(count(all, g => g.emoji), 99).filter(([, n]) => n >= FEW_MEANING).map(([emoji, n]): Meaning => {
        const own = all.filter(g => g.emoji === emoji);
        const lifts = REACTION_TYPES.map(type => { const many = own.filter(g => g.message.type === type).length; return { type, count: many, times: many ? share(own, type) / share(all, type) : 0 }; });
        const best = lifts.filter(l => l.count >= FEW_ON_TYPE && l.times >= MEANING_LIFT).sort((a, b) => b.times - a.times)[0] || null;
        return { emoji, count: n, byWho: [0, 1].map(who => own.filter(g => g.who === who).length), lifts, best };
    });
}

// ---------- «Секундомір реакцій» ----------
export const LATE_REACTION = 7 * 86400, FEW_FASTEST = 20;          // реакція з минулого — через тиждень і пізніше; емодзі з меншої кількості реакцій у перегоні не беруть
export interface Speed { delays: number[][]; medians: number[]; minute: number[]; late: number[]; fastest: { emoji: string; median: number; count: number }[]; record: { given: Given; delay: number } | null; }

/** Скільки секунд минає від повідомлення до реакції (щонайменше 1). Лише реакції з відомим часом. null — один автор. */
export function reactionSpeed(messages: Message[], authors: string[], year?: number): Speed | null {
    if (authors.length < 2) return null;
    const timed = given(messages, authors, year).filter(g => !isNaN(g.at)).map(g => ({ g, delay: Math.max(1, g.at - absolute(g.message)) }));
    const delays = [0, 1].map(who => timed.filter(t => t.g.who === who).map(t => t.delay));
    const fastest = top(count(timed, t => t.g.emoji), 99).filter(([, n]) => n >= FEW_FASTEST)
        .map(([emoji, n]) => ({ emoji, count: n, median: median(timed.filter(t => t.g.emoji === emoji).map(t => t.delay)) })).sort((a, b) => a.median - b.median);
    const longest = timed.reduce<{ g: Given; delay: number } | null>((best, t) => !best || t.delay > best.delay ? t : best, null);
    return { delays, medians: delays.map(median), minute: delays.map(v => v.length ? v.filter(d => d <= 60).length / v.length : 0), late: delays.map(v => v.filter(d => d >= LATE_REACTION).length),
        fastest, record: longest && longest.delay >= LATE_REACTION ? { given: longest.g, delay: longest.delay } : null };
}
