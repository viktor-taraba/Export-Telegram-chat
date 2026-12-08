#!/usr/bin/env python3
"""
Експорт чату Telegram (JSON) -> таблиці CSV для Power BI.

Запуск:
    python tg_to_powerbi.py result.json
    python tg_to_powerbi.py result.json -o powerbi_data --session-gap 6

Потрібен лише Python 3.9+, без сторонніх бібліотек. Нічого нікуди не надсилає.
"""
import argparse
import csv
import json
import re
import sys
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

WEEKDAYS = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота", "Неділя"]
MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень",
          "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"]

# Емодзі разом із тоном шкіри, ZWJ-послідовностями та прапорами
_BASE = "[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u2300-\u23FF]"
_MOD = "[\uFE0F\U0001F3FB-\U0001F3FF]*"
EMOJI_RE = re.compile(
    f"[\U0001F1E6-\U0001F1FF]{{2}}|[0-9#*]\uFE0F?\u20E3|{_BASE}{_MOD}(?:\u200D{_BASE}{_MOD})*"
)
WORD_RE = re.compile(r"[^\W_]+(?:['’ʼ\-][^\W_]+)*")
URL_RE = re.compile(r"https?://\S+|www\.\S+")
LAUGH_RE = re.compile(r"\b(?:(?:ах|ха|хах|хі|хи|ах[ах]){2,}[ах]*|a?(?:ha){2,}h?|lol|лол)\b", re.I)


# ---------------------------------------------------------------- читання
def load_chats(path: Path):
    raw = path.read_text(encoding="utf-8-sig").strip()
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as first_error:
        # фрагмент експорту: "{повідомлення}, {повідомлення} ] }"
        try:
            data = json.loads('{"messages":[' + raw)
        except json.JSONDecodeError:
            sys.exit(f"Не вдалося прочитати JSON: {first_error}")
        print("Увага: це фрагмент експорту, назва та id чату відсутні.")

    if isinstance(data, list):
        return [{"messages": data}]
    if "messages" in data:
        return [data]
    chats = []  # повний експорт акаунта
    for section in ("chats", "left_chats"):
        chats += data.get(section, {}).get("list", [])
    if not chats:
        sys.exit("У файлі немає повідомлень.")
    return chats


# ---------------------------------------------------------------- допоміжне
def parse_dt(value):
    return datetime.fromisoformat(value) if value else None


def fmt(dt):
    return dt.strftime("%Y-%m-%d %H:%M:%S") if dt else None


def plain_text(value):
    if isinstance(value, str):
        return value
    if isinstance(value, list):
        return "".join(p if isinstance(p, str) else p.get("text", "") for p in value)
    return ""


def flatten(obj, prefix=""):
    """Вкладені об'єкти -> окремі колонки, списки -> JSON-рядок."""
    out = {}
    for key, value in obj.items():
        name = f"{prefix}{key}"
        if isinstance(value, dict):
            out.update(flatten(value, name + "_"))
        elif isinstance(value, list):
            out[name] = json.dumps(value, ensure_ascii=False)
        else:
            out[name] = value
    return out


def category(m):
    if m.get("type") == "service":
        return "service"
    if m.get("media_type"):
        return m["media_type"]          # voice_message, sticker, animation, video_message...
    if "photo" in m:
        return "photo"
    for key, name in (("file", "file"), ("poll", "poll"), ("location_information", "location"),
                      ("contact_information", "contact")):
        if key in m:
            return name
    return "text"


def language(text):
    """Груба евристика за унікальними літерами."""
    low = text.lower()
    uk = len(re.findall("[іїєґ]", low))
    ru = len(re.findall("[ыэъё]", low))
    if uk > ru:
        return "uk"
    if ru > uk:
        return "ru"
    if re.search("[а-я]", low):
        return "cyrillic_unknown"
    if re.search("[a-z]", low):
        return "latin"
    return None


def day_part(hour):
    return ["Ніч", "Ранок", "День", "Вечір"][hour // 6]


# ---------------------------------------------------------------- обробка
def process(chats, session_gap_hours):
    t = {name: [] for name in ("messages", "reactions", "text_entities", "emojis", "words",
                               "poll_answers", "chats", "participants", "calendar")}
    people = {}
    all_dates = []
    gap = timedelta(hours=session_gap_hours)
    session_id = 0

    for chat in chats:
        chat_id = chat.get("id", 0)
        t["chats"].append({"chat_id": chat_id,
                           **flatten({k: v for k, v in chat.items() if k not in ("messages", "id")})})
        msgs = sorted(chat.get("messages", []),
                      key=lambda m: (int(m.get("date_unixtime", 0)), m.get("date", ""), m.get("id", 0)))
        by_id = {m["id"]: m for m in msgs}
        reply_counts = Counter(m.get("reply_to_message_id") for m in msgs)
        prev = None          # попереднє не службове повідомлення
        series_id, series_pos = 0, 0

        for m in msgs:
            key = f"{chat_id}_{m['id']}"
            dt = parse_dt(m.get("date"))
            all_dates.append(dt.date())
            service = m.get("type") == "service"
            author = m.get("actor") if service else m.get("from")
            author_id = m.get("actor_id") if service else m.get("from_id")
            if author_id:
                people[author_id] = author or people.get(author_id)
            text = plain_text(m.get("text", ""))
            no_urls = URL_RE.sub(" ", text)
            words = WORD_RE.findall(no_urls)
            emojis = EMOJI_RE.findall(text)
            cat = category(m)

            # реакції
            reaction_total, reaction_times = 0, set()
            for r in m.get("reactions", []):
                count = r.get("count", 0)
                reaction_total += count
                symbol = r.get("emoji") or r.get("document_id") or r.get("type")
                recent = r.get("recent", [])
                base = {"message_key": key, "message_id": m["id"], "chat_id": chat_id,
                        "reaction_type": r.get("type"), "reaction": symbol,
                        "message_author_id": author_id}
                for who in recent:
                    when = parse_dt(who.get("date"))
                    reaction_times.add(who.get("date"))
                    if who.get("from_id"):
                        people.setdefault(who["from_id"], who.get("from"))
                    t["reactions"].append({
                        **base, "reactor": who.get("from"), "reactor_id": who.get("from_id"),
                        "reaction_datetime": fmt(when),
                        "seconds_after_message": int((when - dt).total_seconds()) if when else None,
                        "quantity": 1})
                if count > len(recent):  # Telegram не завжди каже, хто саме відреагував
                    t["reactions"].append({**base, "quantity": count - len(recent)})

            # сесії, серії, швидкість відповіді
            new_session = series_start = False
            since_prev = response_seconds = None
            if not service:
                if prev:
                    since_prev = int((dt - prev["dt"]).total_seconds())
                new_session = prev is None or dt - prev["dt"] > gap
                if new_session:
                    session_id += 1
                series_start = new_session or prev["author_id"] != author_id
                if series_start:
                    series_id, series_pos = series_id + 1, 0
                    if not new_session:
                        response_seconds = since_prev
                series_pos += 1
                prev = {"dt": dt, "author_id": author_id}

            replied = by_id.get(m.get("reply_to_message_id"))
            edited = m.get("edited")

            row = {
                "message_key": key, "message_id": m["id"], "chat_id": chat_id,
                "type": m.get("type"), "category": cat,
                "author": author, "author_id": author_id,
                "datetime": fmt(dt), "date_only": dt.date().isoformat(),
                "time_only": dt.strftime("%H:%M:%S"), "year": dt.year, "month": dt.month,
                "hour": dt.hour, "minute": dt.minute, "weekday_num": dt.weekday() + 1,
                "weekday": WEEKDAYS[dt.weekday()], "day_part": day_part(dt.hour),
                "text_plain": text,
                "language_guess": language(no_urls),
                "char_count": len(text), "word_count": len(words), "emoji_count": len(emojis),
                "bracket_smile_count": sum(len(x) for x in re.findall(r"\){2,}|(?<=[\w!?.]) ?\)+$", text)
                                           if x.count("(") == 0),
                "sad_bracket_count": sum(len(x.strip()) for x in re.findall(r"\({2,}|(?<=[\w!?.])\($", text)),
                "laugh_word_count": len(LAUGH_RE.findall(text)),
                "question_flag": int("?" in no_urls), "exclamation_flag": int("!" in text),
                "link_count": len(URL_RE.findall(text)),
                "is_reply": int("reply_to_message_id" in m),
                "replied_author": (replied or {}).get("from"),
                "replied_category": category(replied) if replied else None,
                "seconds_to_reply": int((dt - parse_dt(replied["date"])).total_seconds()) if replied else None,
                "replies_received": reply_counts.get(m["id"], 0),
                "is_forwarded": int("forwarded_from" in m),
                "is_edited_field": int(bool(edited)),
                # Telegram ставить "edited" і тоді, коли хтось лише поставив реакцію
                "is_probably_real_edit": int(bool(edited) and edited not in reaction_times),
                "reaction_count": reaction_total,
                "voice_seconds": m.get("duration_seconds") if cat == "voice_message" else None,
                "video_note_seconds": m.get("duration_seconds") if cat == "video_message" else None,
                "call_seconds": m.get("duration_seconds") if m.get("action") == "phone_call" else None,
                "seconds_since_previous": since_prev,
                "response_seconds": response_seconds,
                "session_id": None if service else session_id,
                "is_session_start": int(new_session),
                "series_id": None if service else f"{chat_id}_{series_id}",
                "position_in_series": None if service else series_pos,
                "is_series_start": int(series_start),
            }
            # УСІ оригінальні поля (і невідомі наперед), плюс сирий JSON
            for name, value in flatten({k: v for k, v in m.items()
                                        if k not in ("id", "type", "text", "text_entities", "reactions")}).items():
                row[f"src_{name}"] = value
            row["src_text"] = (m["text"] if isinstance(m.get("text"), str)
                               else json.dumps(m.get("text"), ensure_ascii=False))
            row["raw_json"] = json.dumps(m, ensure_ascii=False)
            t["messages"].append(row)

            link = {"message_key": key, "message_id": m["id"], "chat_id": chat_id, "author_id": author_id}
            for i, e in enumerate(m.get("text_entities", []), 1):
                t["text_entities"].append({**link, "position": i, **flatten(e, "entity_")})
            for i, e in enumerate(emojis, 1):
                t["emojis"].append({**link, "position": i, "emoji": e, "source": "text"})
            if m.get("sticker_emoji"):
                t["emojis"].append({**link, "position": 1, "emoji": m["sticker_emoji"], "source": "sticker"})
            for i, w in enumerate(words, 1):
                w = w.lower().replace("’", "'").replace("ʼ", "'")
                t["words"].append({**link, "position": i, "word": w, "word_length": len(w)})
            for i, a in enumerate(m.get("poll", {}).get("answers", []), 1):
                t["poll_answers"].append({**link, "question": plain_text(m["poll"].get("question")),
                                          "position": i, **flatten({**a, "text": plain_text(a.get("text"))})})

    t["participants"] = [{"author_id": k, "name": v} for k, v in people.items()]

    if all_dates:
        day, last = min(all_dates), max(all_dates)
        while day <= last:  # суцільний календар, включно з днями мовчання
            t["calendar"].append({
                "date": day.isoformat(), "year": day.year, "quarter": (day.month - 1) // 3 + 1,
                "month": day.month, "month_name": MONTHS[day.month - 1],
                "year_month": day.strftime("%Y-%m"), "iso_year": day.isocalendar()[0],
                "iso_week": day.isocalendar()[1], "day": day.day, "weekday_num": day.weekday() + 1,
                "weekday": WEEKDAYS[day.weekday()], "is_weekend": int(day.weekday() >= 5)})
            day += timedelta(days=1)
    return t


# ---------------------------------------------------------------- запис
TEXT_COLUMNS = {"message_key", "series_id", "author_id", "reactor_id", "message_author_id",
                "src_from_id", "src_actor_id"}


def column_type(name, values):
    present = [v for v in values if v not in (None, "")]
    if name in TEXT_COLUMNS or not present:
        return "type text"
    if name in ("date", "date_only") and all(re.fullmatch(r"\d{4}-\d\d-\d\d", str(v)) for v in present):
        return "type date"
    if name == "time_only":
        return "type time"
    if all(isinstance(v, str) and re.fullmatch(r"\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d", v) for v in present):
        return "type datetime"
    if all(type(v) is int for v in present):
        return "Int64.Type"
    if all(type(v) in (int, float) for v in present):
        return "type number"
    return "type text"


def write_tables(tables, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    queries = []
    for name, rows in tables.items():
        if not rows:
            continue
        columns = list(dict.fromkeys(k for r in rows for k in r))
        path = out / f"{name}.csv"
        with path.open("w", encoding="utf-8-sig", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=columns)
            writer.writeheader()
            writer.writerows(rows)

        types = ",\n        ".join(
            f'{{"{c}", {column_type(c, [r.get(c) for r in rows])}}}' for c in columns)
        location = str(path.resolve()).replace('"', '""')
        queries.append(f'''// ===================== {name} =====================
let
    Source = Csv.Document(File.Contents("{location}"),
        [Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars = true]),
    Blanks = Table.ReplaceValue(Headers, "", null, Replacer.ReplaceValue, Table.ColumnNames(Headers)),
    Typed = Table.TransformColumnTypes(Blanks, {{
        {types}
    }}, "en-US")
in
    Typed
''')
        print(f"  {name + '.csv':22} {len(rows):>9} рядків, {len(columns)} колонок")
    (out / "power_query.txt").write_text("\n".join(queries), encoding="utf-8-sig")


def main():
    parser = argparse.ArgumentParser(description="Telegram JSON -> CSV для Power BI")
    parser.add_argument("input", type=Path, help="result.json з експорту Telegram")
    parser.add_argument("-o", "--out", type=Path, default=Path("powerbi_data"))
    parser.add_argument("--session-gap", type=float, default=6,
                        help="пауза в годинах, після якої починається нова розмова (типово 6)")
    args = parser.parse_args()

    tables = process(load_chats(args.input), args.session_gap)
    write_tables(tables, args.out)
    print(f"Готово: {args.out.resolve()}")


if __name__ == "__main__":
    main()
