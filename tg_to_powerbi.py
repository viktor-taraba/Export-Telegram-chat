#!/usr/bin/env python3
"""
Експорт чату Telegram (JSON) -> 4 CSV для Power BI:
messages, reactions, emojis, words.

Запуск:  python tg_to_powerbi.py result.json
"""
import csv
import json
import re
import sys
from pathlib import Path

OUT = Path("powerbi_data")
TIMED_TYPES = {"voice_message", "video_message", "video_file", "phone_call"}

# Властивість Unicode 17 Extended_Pictographic (без знаків ©, ® і ™): той самий набір, що й у візуалі.
# Модуль re її не знає, тому діапазони записано тут. Згенеровано в Node через /\p{Extended_Pictographic}/u.
PICTOGRAPHS = """
203c 2049 2139 2194-2199 21a9-21aa 231a-231b 2328 23cf 23e9-23f3 23f8-23fa 24c2 25aa-25ab 25b6
25c0 25fb-25fe 2600-2604 260e 2611 2614-2615 2618 261d 2620 2622-2623 2626 262a 262e-262f
2638-263a 2640 2642 2648-2653 265f-2660 2663 2665-2666 2668 267b 267e-267f 2692-2697 2699
269b-269c 26a0-26a1 26a7 26aa-26ab 26b0-26b1 26bd-26be 26c4-26c5 26c8 26ce-26cf 26d1 26d3-26d4
26e9-26ea 26f0-26f5 26f7-26fa 26fd 2702 2705 2708-270d 270f 2712 2714 2716 271d 2721 2728
2733-2734 2744 2747 274c 274e 2753-2755 2757 2763-2764 2795-2797 27a1 27b0 27bf 2934-2935
2b05-2b07 2b1b-2b1c 2b50 2b55 3030 303d 3297 3299 1f004 1f02c-1f02f 1f094-1f09f 1f0af-1f0b0
1f0c0 1f0cf-1f0d0 1f0f6-1f0ff 1f170-1f171 1f17e-1f17f 1f18e 1f191-1f19a 1f1ae-1f1e5 1f201-1f20f
1f21a 1f22f 1f232-1f23a 1f23c-1f23f 1f249-1f25f 1f266-1f321 1f324-1f393 1f396-1f397 1f399-1f39b
1f39e-1f3f0 1f3f3-1f3f5 1f3f7-1f3fa 1f400-1f4fd 1f4ff-1f53d 1f549-1f54e 1f550-1f567 1f56f-1f570
1f573-1f57a 1f587 1f58a-1f58d 1f590 1f595-1f596 1f5a4-1f5a5 1f5a8 1f5b1-1f5b2 1f5bc 1f5c2-1f5c4
1f5d1-1f5d3 1f5dc-1f5de 1f5e1 1f5e3 1f5e8 1f5ef 1f5f3 1f5fa-1f64f 1f680-1f6c5 1f6cb-1f6d2
1f6d5-1f6e5 1f6e9 1f6eb-1f6f0 1f6f3-1f6ff 1f7da-1f7ff 1f80c-1f80f 1f848-1f84f 1f85a-1f85f
1f888-1f88f 1f8ae-1f8af 1f8bc-1f8bf 1f8c2-1f8cf 1f8d9-1f8ff 1f90c-1f93a 1f93c-1f945 1f947-1f9ff
1fa58-1fa5f 1fa6e-1faff 1fc00-1fffd
"""
_PICT = "[" + "".join("-".join(chr(int(code, 16)) for code in item.split("-")) for item in PICTOGRAPHS.split()) + "]"
_MOD = "[\uFE0F\U0001F3FB-\U0001F3FF]*[\U000E0020-\U000E007F]*"      # варіант, колір шкіри, прапори країн Британії
EMOJI_RE = re.compile(
    "[\U0001F1E6-\U0001F1FF]{2}"                   # прапори
    "|[0-9#*]\uFE0F?\u20E3"                       # цифри в рамці
    "|[\u00A9\u00AE\u2122]\uFE0F"               # ©, ®, ™ лише у вигляді емодзі
    f"|{_PICT}{_MOD}(?:\u200D{_PICT}{_MOD})*"
)

APOSTROPHES = "'\u2019\u02BC\u0060\u00B4\u2018\u2032"
WORD_RE = re.compile(rf"[^\W_]+(?:[{APOSTROPHES}\-][^\W_]+)*")
APOSTROPHE_RE = re.compile(f"[{APOSTROPHES}]")
# адреси: зі схемою, www., пошта, домен зі скісною рискою (t.me/abc)
URL_RE = re.compile(r"https?://\S+|www\.\S+|[\w.+-]+@[\w-]+\.\S+|(?:[a-z0-9-]+\.)+(?:[a-z]{2,}|укр)/\S*", re.IGNORECASE)
NOT_WORDS = {"link", "email", "phone", "mention", "bot_command"}      # частини тексту, які не є словами


def load_messages(path):
    try:
        raw = path.read_text(encoding="utf-8-sig").strip()
    except FileNotFoundError:
        sys.exit(f"Файл {path} не знайдено.")
    except UnicodeDecodeError:
        sys.exit("Файл не схожий на експорт Telegram: це не текст у кодуванні UTF-8.")
    if not raw:
        sys.exit("Файл порожній. Зроби експорт чату ще раз.")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as whole:
        try:
            data = json.loads('{"messages":[' + raw)  # фрагмент експорту
        except json.JSONDecodeError as part:
            sys.exit(f"Файл обірваний або пошкоджений (рядок {max(whole.lineno, part.lineno)}). Зроби експорт ще раз.")
    if not isinstance(data, dict) or not isinstance(data.get("messages"), list):
        sys.exit("Потрібен експорт одного чату (у файлі немає списку messages).")
    return data["messages"]


def one_line(value):
    """Текст одним рядком: перенесення рядків ламають імпорт CSV у Power BI."""
    if isinstance(value, list):
        value = "".join(p if isinstance(p, str) else p.get("text", "") for p in value)
    return re.sub(r"\s+", " ", value or "").strip()


def message_type(m):
    if m.get("type") == "service":
        return m.get("action", "service")
    if m.get("media_type"):
        return m["media_type"]
    for key, name in (("game_title", "game"), ("invoice_information", "invoice"), ("giveaway_information", "giveaway"),
                      ("photo", "photo"), ("file", "file"), ("poll", "poll"),
                      ("location_information", "location"), ("contact_information", "contact")):
        if key in m:
            return name
    return "text" if one_line(m.get("text")) else "unknown"


def split_datetime(value):
    date, _, time = (value or "").partition("T")
    return {"date": date, "time": time}


def same_emoji(emoji):
    """Один запис для всіх варіантів: Telegram пише серце то з невидимим U+FE0F, то без нього."""
    bare = emoji.replace("\uFE0F", "")
    if bare.endswith("\u20E3"):
        return bare[:-1] + "\uFE0F\u20E3"
    return bare + "\uFE0F" if len(bare) == 1 and bare <= "\uFFFF" else bare


def words(m):
    """Слова без посилань, адрес, телефонів, згадок і команд. Telegram сам позначає їх у text_entities."""
    parts = m.get("text_entities") or m.get("text") or ""
    if isinstance(parts, list):
        parts = "".join(p if isinstance(p, str) else " " if p.get("type") in NOT_WORDS else p.get("text", "")
                        for p in parts)
    return [APOSTROPHE_RE.sub("'", w.lower()) for w in WORD_RE.findall(URL_RE.sub(" ", parts))]


def reaction_name(r):
    return "paid" if r.get("type") == "paid" else same_emoji(r["emoji"]) if r.get("emoji") else "custom"


def reactions_cell(given):
    """Реакції повідомлення однією клітинкою для візуалу: JSON-список [реакція, автор, дата, час], порожньо без реакцій."""
    if not given:
        return ""
    return json.dumps([[r["reaction"], r["author"], r["date"], r["time"]] for r in given], ensure_ascii=False, separators=(",", ":"))


def process(source):
    tables = {"messages": [], "reactions": [], "emojis": [], "words": []}
    for m in source:
        author = one_line(m.get("from") or m.get("actor"))
        text = one_line(m.get("text"))
        base = {"message_id": m["id"], **split_datetime(m.get("date")), "author": author}
        sticker = same_emoji(m.get("sticker_emoji") or "")

        given = []
        for r in m.get("reactions", []):
            known = r.get("recent", [])
            # якщо Telegram не вказав, хто відреагував, автор і дата порожні
            unknown = [{}] * max(r.get("count", 0) - len(known), 0)
            for who in known + unknown:
                given.append({"message_id": m["id"], **split_datetime(who.get("date")),
                              "author": one_line(who.get("from")), "reaction": reaction_name(r)})
        tables["reactions"] += given

        kind = message_type(m)
        duration = m.get("duration_seconds") if kind in TIMED_TYPES else None
        tables["messages"].append({**base, "type": kind, "duration_seconds": duration, "text": text,
                                   "is_forwarded": int("forwarded_from" in m), "sticker_emoji": sticker,
                                   "reactions": reactions_cell(given)})

        found = [same_emoji(e) for e in EMOJI_RE.findall(text)]
        if sticker:
            found.append(sticker)
        tables["emojis"] += [{**base, "emoji": e} for e in found]
        tables["words"] += [{**base, "word": w} for w in words(m)]
    return tables


def main():
    if len(sys.argv) != 2:
        sys.exit("Запуск: python tg_to_powerbi.py result.json")
    tables = process(load_messages(Path(sys.argv[1])))
    OUT.mkdir(exist_ok=True)
    columns = {
        "messages": ["message_id", "date", "time", "author", "type", "duration_seconds", "text",
                     "is_forwarded", "sticker_emoji", "reactions"],     # нові колонки лише в кінець
        "reactions": ["message_id", "date", "time", "author", "reaction"],
        "emojis": ["message_id", "date", "time", "author", "emoji"],
        "words": ["message_id", "date", "time", "author", "word"],
    }
    for name, rows in tables.items():
        with (OUT / f"{name}.csv").open("w", encoding="utf-8-sig", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=columns[name])
            writer.writeheader()
            writer.writerows(rows)
        print(f"{name}.csv: {len(rows)} рядків")
    print(f"Готово: {OUT.resolve()}")


if __name__ == "__main__":
    main()
