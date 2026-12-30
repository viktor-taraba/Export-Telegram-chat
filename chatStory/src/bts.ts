import { Message, mainAuthors, smiles, withoutLinks, yearOf } from "./stats";

/**
 * «BTS»: сім звичок із чату, по одній на кожного учасника гурту. Образи учасників — те, якими їх жартома уявляють фанати.
 * У чаті двоє можуть писати різними мовами, тому списки слів мають українські й російські відповідники парами,
 * а решта міряється тим, що від мови не залежить: довжиною, розділовими знаками, буквами, типами повідомлень.
 */
export const SHORT_VOICE = 15;         // секунд: до стількох голосове вважається короткою відповіддю (вибір Viktor'а 30.12); Telegram дає цілі секунди
export interface Member { name: string; habit: string; image: string; fans: string; measure: string; unit: string; }
export const MEMBERS: Member[] = [
    { name: "RM", habit: "міркує вголос", image: "вдумливий лідер із книжкою", unit: "зі 100", fans: "Фанати знають його як вдумливого читача, що гарно говорить", measure: "Розгорнутих міркувань зі 100 повідомлень («бо», «якщо», «думаю»; «потому что», «если»)" },
    { name: "Jin", habit: "смішить", image: "король татових жартів", unit: "зі 100", fans: "Фанати люблять його татові жарти", measure: "Скільки зі 100 реплік розсмішили співрозмовника" },
    { name: "SUGA", habit: "небагатослівно", image: "кілька сухих слів, і все сказано", unit: "зі 100", fans: "Фанати люблять його короткі сухі репліки", measure: `Коротких відповідей зі 100 текстових і голосових: текст з одного-двох спокійних слів або голосове до ${SHORT_VOICE} секунд` },
    { name: "j-hope", habit: "гучна радість", image: "сонечко гурту, яке чути здалеку", unit: "зі 100", fans: "Фанати звуть його сонечком: найгучніший і найенергійніший", measure: "Повідомлень із «!», КАПСОМ чи «урааа» зі 100" },
    { name: "Jimin", habit: "регоче", image: "від сміху падає зі стільця", unit: "зі 100", fans: "Фанати жартують, що від сміху він падає зі стільця", measure: "Повідомлень зі сміхом зі 100" },
    { name: "V", habit: "свої слова", image: "вигадав слово, і його підхопили всі", unit: "зі 100", fans: "Він вигадав «borahae», і слово підхопили всі", measure: "Скільки зі 100 нових спільних слів прозвучали від цієї людини вперше" },
    { name: "Jung Kook", habit: "вміє все", image: "золотий макне, якому вдається все", unit: "виду", fans: "Його звуть золотим макне, бо він уміє все", measure: "Різних видів повідомлень на кожні 50" }
];
const [WHY, JOKE, , LOUD, LAUGH, WORDS, KINDS] = MEMBERS.map((_, i) => i);
export const TERSE = 2;                // SUGA

export const THOUGHT_WORDS = 8;        // коротші повідомлення міркуванням не вважаються, навіть із «думаю»
export const FEW_TEXTS = 50;           // менше текстів, реплік або сміху за період — числа немає
const FEW_TURNS = 30, FEW_NEW = 15;    // реплік, на які відповіли; нових спільних слів
const PIECE = 50;                      // «вміє все»: порція повідомлень
const ANSWER = 300;                    // секунд: сміх, що прийшов пізніше, до репліки вже не стосується
const WARM = 60;                       // днів від початку чату: звичайні слова ще тільки збираються, новими їх не рахуємо
const LEAST_SPREAD = 0.08;             // частка середнього: менших коливань не віримо, інакше дрібниця здавалася б великою

const LETTERS = /\p{L}+(?:['\u2019\u02BC-]\p{L}+)*/gu, FACE = /\p{Extended_Pictographic}/u;
const FUNNY = /[\u{1F602}\u{1F923}\u{1F639}\u{1F606}]/u;
const whole = (list: string): RegExp => new RegExp(`(?:^|[^\\p{L}'\u2019])(?:${list.replace(/ /g, "\\s+")})(?![\\p{L}'\u2019])`, "iu");
/** Українською | російською: кожне поняття є обома мовами. */
const REASONS = whole([
    "бо|тому що|через те що|оскільки|адже", "потому что|так как|тк|т\\.к|из-за того что|поскольку|ведь",
    "тому|отже|виходить|значить", "поэтому|потому|получается|значит|итак",
    "якщо|якби|хоча|тобто", "если|хотя|то есть|тоесть",
    "думаю|гадаю|вважаю|розумію", "считаю|полагаю|понимаю",
    "здається|мабуть|напевно|певно|можливо", "кажется|наверное|наверно|видимо|возможно",
    "наприклад|насправді", "например|на самом деле"
].join("|"));
/** «два дні тому» й «к тому же» — не міркування. */
const AGO = /(?:^|[^\p{L}])(?:(?:рок|рік|місяц|тижд|тижн|дн|день|годин|хвилин|секунд|раз|давно|трохи)\p{L}*\s+тому|тому\s+назад|к\s+тому|тому\s+же)(?!\p{L})/giu;

/** Чи сміх саме слово: «ахах», «хпхпхп», «хехе», «хі-хі», «лол», «ржу». Однаково для обох мов. */
export function chuckle(word: string): boolean {
    if (/^(?:лол|кек|lol|lmao|ржу|ржака|регочу|ору+|угар)$/i.test(word)) return true;
    if (!/[хx]/i.test(word)) return false;
    const w = word.toLowerCase().replace(/-/g, "").replace(/x/g, "х").replace(/a/g, "а");
    return /^[ахпвъз]{3,}$/.test(w) && /х.*х/.test(w) || /^(?:х[еэиії]){2,}х?$|^х[еэиії]х$/.test(w);
}
const wordsOf = (text: string): string[] => text.match(LETTERS) || [];
export const laughing = (text: string, words = wordsOf(text)): boolean => FUNNY.test(text) || /\){3,}/.test(text) || words.some(chuckle);
/** «!», слово КАПСОМ від чотирьох літер або розтягнуте «урааа»; сміх сюди не входить, а «ммм» і «эээ» — це роздуми. */
export const shouting = (text: string, words = wordsOf(text)): boolean => text.includes("!") || words.some(w => !chuckle(w)
    && (/^[\u0400-\u04FF'\u2019-]{4,}$/.test(w) && w === w.toUpperCase() && w !== w.toLowerCase() || /([\u0400-\u04FF])\1\1/i.test(w) && !/^[мэе]+$/i.test(w)));
export const reasoning = (text: string, words = wordsOf(text)): boolean => words.length >= THOUGHT_WORDS && REASONS.test(text.replace(AGO, " "));

/**
 * Одне слово в українському й російському написанні: «кринжовий» і «кринжовый», «мемолог» і «мемологом» дають той самий ключ.
 * Літери зведено до спільних, закінчення відкинуто. Різні слова («понеділок» і «понедельник») різними й лишаються.
 */
export function shared(word: string): string {
    let w = word.toLowerCase().replace(/['\u2019\u02BCьъ-]/g, "").replace(/[іїый]/g, "и").replace(/[єэё]/g, "е").replace(/ґ/g, "г");
    w = w.replace(/([аеиоуюя])[мхв]([аеиоуюя]*)$/, "$1$2");
    while (w.length > 4 && /[аеиоуюя]$/.test(w)) w = w.slice(0, -1);
    return w;
}

export interface Catch { who: number; day: number; word: string; caught: number; times: number; }     // word — як написано вперше; caught — день, коли підхопив другий
/**
 * Слова, які один сказав першим, а другий іншого дня підхопив. Щоб балакучіший не вигравав сам собою,
 * щомісяця беремо порівну слів від обох: текст того, хто написав більше, рівномірно проріджуємо.
 */
export function catching(rows: Message[], authors: string[], words: string[][]): Catch[] {
    const size = new Map<number, number[]>(), long = words.map(list => list.filter(w => w.length > 3 && !chuckle(w)));
    rows.forEach((m, i) => {
        const s = size.get(monthOf(m.day)) || [0, 0];
        s[authors.indexOf(m.author)] += long[i].length;
        size.set(monthOf(m.day), s);
    });
    const seen = new Map<string, string>(), keyOf = (word: string): string => {
        let key = seen.get(word);
        if (key === undefined) seen.set(word, key = shared(word));
        return key;
    };
    const first = new Map<string, Catch>(), result: Catch[] = [], due = [0, 0];
    rows.forEach((m, i) => {
        if (!long[i].length) return;
        const who = authors.indexOf(m.author), s = size.get(monthOf(m.day)), part = Math.min(1, s[1 - who] / s[who]);
        const keys = long[i].map(keyOf);
        keys.forEach(key => { const old = first.get(key); if (old && old.caught && old.who !== who) old.times++; });
        due[who] += part * long[i].length;
        if (part < 1 && due[who] < long[i].length) return;
        due[who] = Math.max(0, due[who] - long[i].length);
        keys.forEach((key, k) => {
            const old = first.get(key);
            if (!old) { if (key.length > 3) first.set(key, { who, day: m.day, word: long[i][k].toLowerCase(), caught: 0, times: 0 }); }
            else if (!old.caught && old.who !== who && m.day > old.day) {
                old.caught = m.day;
                old.times = 1;
                if (old.day >= rows[0].day + WARM) result.push(old);
            }
        });
    });
    return result;
}

export const monthOf = (day: number): number => { const d = new Date(day * 86400000); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
export interface Part { count: number; values: number[]; score: number[]; member: number; }       // за рік або місяць; NaN — замало даних; member -1 — невідомо хто
export interface Proof { text: string; day: number; size: number; }
/** brief — коротких голосових за рік у кожного автора (SUGA). */
export interface Casting { usual: { mean: number; spread: number }[]; years: Map<number, Part>[]; months: Map<number, Part>[]; proofs: Map<number, (Proof | null)[]>[]; brief: Map<number, number>[]; }

interface Tally { count: number; texts: number; said: number; own: number; sums: number[]; turns: number; fresh: number; pieces: number; run: string[]; }

/** Порівняння кожного з двох авторів зі звичайним місяцем їхнього чату. rows — увесь чат за часом. */
export function casting(messages: Message[], authors: string[] = mainAuthors(messages)): Casting {
    const rows = messages.filter(m => authors.includes(m.author)), tallies = [0, 1].map(() => [0, 1].map(() => new Map<number, Tally>()));     // [рік | місяць][автор]
    const proofs: Map<number, (Proof | null)[]>[] = [new Map(), new Map()], short = [new Map<number, Map<string, number>>(), new Map<number, Map<string, number>>()];
    const both = (who: number, day: number): Tally[] => [yearOf(day), monthOf(day)].map((key, i) => {
        let t = tallies[i][who].get(key);
        if (!t) tallies[i][who].set(key, t = { count: 0, texts: 0, said: 0, own: 0, sums: MEMBERS.map(() => 0), turns: 0, fresh: 0, pieces: 0, run: [] });
        return t;
    });
    const prove = (who: number, trait: number, m: Message, size: number, text = m.text) => {
        const year = yearOf(m.day), list = proofs[who].get(year) || MEMBERS.map((): Proof | null => null);
        if (!list[trait] || size > list[trait].size) list[trait] = { text, day: m.day, size };
        proofs[who].set(year, list);
    };
    const brief = [new Map<number, number>(), new Map<number, number>()];
    const words: string[][] = [];
    let previous: Message | null = null, answered: Message | null = null;          // answered — остання репліка, на яку вже відповіли
    rows.forEach(m => {
        const who = authors.indexOf(m.author), places = both(who, m.day), own = !m.forwarded, text = own && m.text ? withoutLinks(m.text) : "", list = wordsOf(text);
        const funny = own && (laughing(text, list) || FUNNY.test(m.sticker || ""));
        words.push(list);
        places.forEach(t => t.count++);
        if (own && (text || m.sticker)) places.forEach(t => { t.own++; if (funny) t.sums[LAUGH]++; });
        if (funny) prove(who, LAUGH, m, (text.match(/[хx]/gi) || []).length + 2 * (text.match(new RegExp(FUNNY, "gu")) || []).length, text);
        // SUGA: коротка відповідь — текст з одного-двох спокійних слів або коротке голосове; тон голосу невідомий, тому тут лише тривалість
        const voice = own && m.type === "voice_message" && m.duration > 0;
        if (voice) {
            const quick = m.duration <= SHORT_VOICE;
            places.forEach(t => { t.said++; if (quick) t.sums[TERSE]++; });
            if (quick) brief[who].set(yearOf(m.day), (brief[who].get(yearOf(m.day)) || 0) + 1);
        }
        if (text) {
            const loud = shouting(text, list), why = reasoning(text, list), terse = !voice && !funny && !loud && list.length > 0 && list.length < 3 && !FACE.test(text) && !smiles(text);
            places.forEach(t => { t.texts++; if (!voice) t.said++; if (why) t.sums[WHY]++; if (loud) t.sums[LOUD]++; if (terse) t.sums[TERSE]++; });
            if (why) prove(who, WHY, m, list.length, text);
            if (loud) prove(who, LOUD, m, 3 * (text.match(/!/g) || []).length + (text.match(/[А-ЯЁІЇЄҐ]/g) || []).length, text);
            if (terse) {
                const year = yearOf(m.day), said = short[who].get(year) || new Map<string, number>(), key = list.join(" ").toLowerCase();
                said.set(key, (said.get(key) || 0) + 1);
                short[who].set(year, said);
            }
        }
        // перше повідомлення у відповідь: чи розсмішила репліка
        if (previous && previous.author !== m.author && previous !== answered && (m.day - previous.day) * 86400 + m.seconds - previous.seconds <= ANSWER) {
            const joker = previous, giggle = funny;
            if (!joker.forwarded) both(1 - who, joker.day).forEach(t => { t.turns++; if (giggle) t.sums[JOKE]++; });
            if (giggle && !joker.forwarded && joker.text && joker.type === "text") prove(1 - who, JOKE, joker, 1 + (text.match(/[хx]/gi) || []).length + 2 * (text.match(new RegExp(FUNNY, "gu")) || []).length, withoutLinks(joker.text));
            answered = joker;
        }
        // альбом — одне повідомлення
        if (!(previous && previous.author === m.author && previous.type === m.type && m.type !== "text" && previous.day === m.day && previous.seconds === m.seconds)) places.forEach(t => {
            t.run.push(m.type);
            if (t.run.length < PIECE) return;
            t.sums[KINDS] += new Set(t.run).size;
            t.pieces++;
            t.run = [];
        });
        previous = m;
    });
    catching(rows, authors, words).forEach(c => {
        both(c.who, c.day).forEach(t => { t.sums[WORDS]++; t.fresh++; });
        both(1 - c.who, c.day).forEach(t => t.fresh++);
        prove(c.who, WORDS, { day: c.day } as Message, c.times, c.word);
    });
    short.forEach((years, who) => years.forEach((said, year) => {
        const [text, size] = [...said].reduce((a, b) => b[1] > a[1] ? b : a), list = proofs[who].get(year) || MEMBERS.map((): Proof | null => null);
        list[TERSE] = { text, day: 0, size };
        proofs[who].set(year, list);
    }));

    const share = (a: number, b: number, few: number) => b >= few ? 100 * a / b : NaN;
    const values = (t: Tally): number[] => t.sums.map((sum, i) => i === JOKE ? share(sum, t.turns, FEW_TURNS) : i === LAUGH ? share(sum, t.own, FEW_TEXTS) : i === TERSE ? share(sum, t.said, FEW_TEXTS)
        : i === WORDS ? share(sum, t.fresh, FEW_NEW) : i === KINDS ? (t.pieces ? sum / t.pieces : NaN) : share(sum, t.texts, FEW_TEXTS));
    const raw = tallies.map(period => period.map(map => new Map([...map].map(([key, t]) => [key, { count: t.count, values: values(t) }]))));
    // звичайний місяць: середнє двох авторів; коливання — з місяця в місяць у тієї самої людини
    const usual = MEMBERS.map((_, i) => {
        const lists = raw[1].map(map => [...map.values()].map(p => p.values[i]).filter(v => !isNaN(v))).filter(list => list.length);
        const means = lists.map(list => list.reduce((a, b) => a + b, 0) / list.length), mean = means.reduce((a, b) => a + b, 0) / means.length;
        const free = lists.reduce((sum, list) => sum + list.length - 1, 0), squares = lists.reduce((sum, list, k) => sum + list.reduce((a, v) => a + (v - means[k]) ** 2, 0), 0);
        return { mean, spread: Math.max(free ? Math.sqrt(squares / free) : 0, LEAST_SPREAD * mean) };
    });
    const judge = (map: Map<number, { count: number; values: number[] }>): Map<number, Part> => new Map([...map].map(([key, p]) => {
        const score = p.values.map((v, i) => usual[i].spread > 0 ? (v - usual[i].mean) / usual[i].spread : v - usual[i].mean);
        const known = score.filter(s => !isNaN(s)).length;
        return [key, { ...p, score, member: known < 4 ? -1 : score.reduce((best, s, i) => !isNaN(s) && (best < 0 || s > score[best]) ? i : best, -1) }];
    }));
    return { usual, years: raw[0].map(judge), months: raw[1].map(judge), proofs, brief };
}
