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
TIMED_TYPES = {"voice_message", "video_message", "video_file"}

_BASE = "[\U0001F300-\U0001FAFF☀-➿⬀-⯿⌀-⏿]"
_MOD = "[️\U0001F3FB-\U0001F3FF]*"
EMOJI_RE = re.compile(
    f"[\U0001F1E6-\U0001F1FF]{{2}}|[0-9#*]️?⃣|{_BASE}{_MOD}(?:‍{_BASE}{_MOD})*"
)
WORD_RE = re.compile(r"[^\W_]+(?:['’ʼ\-][^\W_]+)*")
URL_RE = re.compile(r"https?://\S+|www\.\S+")


def load_messages(path):
    raw = path.read_text(encoding="utf-8-sig").strip()
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        data = json.loads('{"messages":[' + raw)  # фрагмент експорту
    if "messages" not in data:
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
    for key in ("photo", "file", "poll"):
        if key in m:
            return key
    if "location_information" in m:
        return "location"
    if "contact_information" in m:
        return "contact"
    return "text"


def split_datetime(value):
    date, _, time = (value or "").partition("T")
    return {"date": date, "time": time}


def process(source):
    tables = {"messages": [], "reactions": [], "emojis": [], "words": []}
    for m in source:
        author = one_line(m.get("from") or m.get("actor"))
        text = one_line(m.get("text"))
        base = {"message_id": m["id"], **split_datetime(m.get("date")), "author": author}

        kind = message_type(m)
        duration = m.get("duration_seconds") if kind in TIMED_TYPES else None
        tables["messages"].append({**base, "type": kind, "duration_seconds": duration, "text": text})

        found = EMOJI_RE.findall(text)
        if m.get("sticker_emoji"):
            found.append(m["sticker_emoji"])
        tables["emojis"] += [{**base, "emoji": e} for e in found]

        tables["words"] += [{**base, "word": w.lower().replace("’", "'").replace("ʼ", "'")}
                            for w in WORD_RE.findall(URL_RE.sub(" ", text))]

        for r in m.get("reactions", []):
            reaction = r.get("emoji") or "custom"
            known = r.get("recent", [])
            # якщо Telegram не вказав, хто відреагував, автор і дата порожні
            unknown = [{}] * max(r.get("count", 0) - len(known), 0)
            for who in known + unknown:
                tables["reactions"].append({
                    "message_id": m["id"], **split_datetime(who.get("date")),
                    "author": one_line(who.get("from")), "reaction": reaction})
    return tables


def main():
    if len(sys.argv) != 2:
        sys.exit("Запуск: python tg_to_powerbi.py result.json")
    tables = process(load_messages(Path(sys.argv[1])))
    OUT.mkdir(exist_ok=True)
    columns = {
        "messages": ["message_id", "date", "time", "author", "type", "duration_seconds", "text"],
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
