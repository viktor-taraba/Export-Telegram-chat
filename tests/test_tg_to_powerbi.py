"""Запуск з кореня репозиторію:  python -m unittest discover -s tests"""
import csv
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.dont_write_bytecode = True
import tg_to_powerbi as tg  # noqa: E402

SCRIPT = ROOT / "tg_to_powerbi.py"
DAY = "2026-01-05T10:00:00"


def msg(**fields):
    return {"id": 1, "type": "message", "date": DAY, "from": "Аня", "text": "", **fields}


def one(**fields):
    return tg.process([msg(**fields)])


def emojis(text):
    return [r["emoji"] for r in one(text=text)["emojis"]]


def words(text, entities=None):
    extra = {"text_entities": entities} if entities is not None else {}
    return [r["word"] for r in one(text=text, **extra)["words"]]


class Emojis(unittest.TestCase):
    def test_symbols_from_spec(self):
        self.assertEqual(len(emojis("🆗 🆘 ▶️ ‼️ 1️⃣")), 5)
        self.assertEqual(emojis("✓ ♪ ⌘ © ™ 123 #"), [])
        self.assertEqual(emojis("©\ufe0f"), ["©\ufe0f"])

    def test_heart_is_one_value_everywhere(self):
        t = tg.process([
            msg(text="❤ ❤\ufe0f"),
            msg(media_type="sticker", sticker_emoji="❤", file="s"),
            msg(text="так", reactions=[{"type": "emoji", "emoji": "❤", "count": 1},
                                       {"type": "emoji", "emoji": "❤\ufe0f", "count": 1}])])
        self.assertEqual({r["emoji"] for r in t["emojis"]} | {r["reaction"] for r in t["reactions"]}, {"❤\ufe0f"})
        self.assertEqual(t["messages"][1]["sticker_emoji"], "❤\ufe0f")

    def test_compound_emoji_stay_whole(self):
        for e in ("👨\u200d👩\u200d👧", "👍🏻", "🇺🇦", "1\ufe0f\u20e3", "🏴\U000e0067\U000e0062\U000e0065\U000e006e\U000e0067\U000e007f"):
            self.assertEqual(emojis(e + e), [e, e])
        self.assertEqual(emojis("🏳\ufe0f\u200d🌈"), emojis("🏳\u200d🌈"))


class Words(unittest.TestCase):
    def test_entities_that_are_not_words(self):
        parts = [{"type": "plain", "text": "Глянь "}, {"type": "link", "text": "rozetka.com.ua"},
                 {"type": "plain", "text": " або "}, {"type": "mention", "text": "@some_user"},
                 {"type": "plain", "text": " "}, {"type": "phone", "text": "+380 44 123 45 67"},
                 {"type": "plain", "text": " "}, {"type": "email", "text": "a@b.com"},
                 {"type": "bot_command", "text": "/start"},
                 {"type": "text_link", "text": "отут", "href": "https://x.example/a"},
                 {"type": "plain", "text": " "}, {"type": "hashtag", "text": "#літо"}]
        self.assertEqual(words(parts, parts), ["глянь", "або", "отут", "літо"])

    def test_old_export_without_entities(self):
        self.assertEqual(words(["Глянь ", {"type": "link", "text": "rozetka.com.ua"}, " потім"]), ["глянь", "потім"])
        self.assertEqual(words("Глянь https://a.example/b t.me/abc потім"), ["глянь", "потім"])

    def test_bold_part_of_a_word(self):
        parts = [{"type": "bold", "text": "Су"}, {"type": "plain", "text": "пер"}]
        self.assertEqual(words(parts, parts), ["супер"])

    def test_apostrophes(self):
        self.assertEqual(set(words("п'ять п’ять пʼять п`ять п´ять п‘ять п′ять")), {"п'ять"})
        self.assertEqual(words("'будь-що'"), ["будь-що"])


class Types(unittest.TestCase):
    def kind(self, **f):
        return one(**f)["messages"][0]["type"]

    def test_types(self):
        self.assertEqual(self.kind(game_title="x"), "game")
        self.assertEqual(self.kind(invoice_information={}), "invoice")
        self.assertEqual(self.kind(giveaway_information={}), "giveaway")
        self.assertEqual(self.kind(photo="p.jpg", text="підпис"), "photo")
        self.assertEqual(self.kind(text="привіт"), "text")
        self.assertEqual(self.kind(), "unknown")

    def test_calls(self):
        call = {"type": "service", "action": "phone_call", "actor": "Аня"}
        self.assertEqual(one(**call, duration_seconds=65)["messages"][0]["duration_seconds"], 65)
        self.assertIsNone(one(**call, discard_reason="missed")["messages"][0]["duration_seconds"])
        self.assertIsNone(one(media_type="audio_file", duration_seconds=200)["messages"][0]["duration_seconds"])

    def test_forwarded(self):
        self.assertEqual(one(text="а", forwarded_from="Канал")["messages"][0]["is_forwarded"], 1)
        self.assertEqual(one(text="а", forwarded_from=None)["messages"][0]["is_forwarded"], 1)   # автор прихований
        self.assertEqual(one(text="а")["messages"][0]["is_forwarded"], 0)

    def test_reactions(self):
        t = one(text="а", reactions=[
            {"type": "paid", "count": 2}, {"type": "custom_emoji", "document_id": "x", "count": 1},
            {"type": "emoji", "emoji": "🔥", "count": 2, "recent": [{"from": "Боря", "date": DAY}]}])
        self.assertEqual([(x["reaction"], x["author"]) for x in t["reactions"]],
                         [("paid", ""), ("paid", ""), ("custom", ""), ("🔥", "Боря"), ("🔥", "")])
        cell = json.loads(t["messages"][0]["reactions"])         # ті самі реакції в колонці messages
        self.assertEqual(cell, [[x["reaction"], x["author"], x["date"], x["time"]] for x in t["reactions"]])
        self.assertEqual(cell[3], ["🔥", "Боря", "2026-01-05", "10:00:00"])

    def test_reactions_cell_empty_and_same_heart(self):
        self.assertEqual(one(text="а")["messages"][0]["reactions"], "")
        t = one(text="а", reactions=[{"type": "emoji", "emoji": "❤", "count": 1, "recent": [{"from": "Боря", "date": DAY}]}])
        self.assertEqual(json.loads(t["messages"][0]["reactions"])[0][0], "❤\ufe0f")


class Run(unittest.TestCase):
    def run_script(self, content):
        with tempfile.TemporaryDirectory() as d:
            if content is not None:
                Path(d, "result.json").write_bytes(content)
            p = subprocess.run([sys.executable, "-X", "utf8", str(SCRIPT), "result.json"], cwd=d, capture_output=True, encoding="utf-8")
            out = Path(d, "powerbi_data", "messages.csv")
            rows = None
            if out.exists():
                with out.open(encoding="utf-8-sig", newline="") as f:
                    rows = list(csv.reader(f))
            return p, rows

    def test_columns(self):
        p, rows = self.run_script(json.dumps({"messages": [msg(text="рядок\nдва")]}).encode())
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertEqual(rows[0], ["message_id", "date", "time", "author", "type", "duration_seconds", "text",
                                   "is_forwarded", "sticker_emoji", "reactions"])
        self.assertEqual(rows[1], ["1", "2026-01-05", "10:00:00", "Аня", "text", "", "рядок два", "0", "", ""])

    def test_fragment(self):
        p, rows = self.run_script((json.dumps(msg(text="а")) + "]}").encode())
        self.assertEqual((p.returncode, len(rows)), (0, 2), p.stderr)

    def test_bad_files(self):
        whole = json.dumps({"messages": [msg(text="а")]}).encode()
        cases = {"немає": None, "порожній": b"", "пробіли": b" \n", "обірваний": whole[:-20], "не JSON": b"<html>",
                 "інший JSON": b"[1, 2]", "увесь акаунт": b'{"chats": {}}', "UTF-16": "{}".encode("utf-16"),
                 "messages не список": b'{"messages": 5}'}
        for name, content in cases.items():
            with self.subTest(name):
                p, rows = self.run_script(content)
                self.assertEqual(p.returncode, 1)
                self.assertIsNone(rows)
                self.assertNotIn("Traceback", p.stderr)
                self.assertEqual(len(p.stderr.strip().splitlines()), 1)


if __name__ == "__main__":
    unittest.main()
