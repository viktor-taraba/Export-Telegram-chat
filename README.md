# Telegram → Power BI

Перетворює JSON-експорт одного чату Telegram на 4 CSV-таблиці. Потрібен лише Python 3.9+. Дані обробляються локально.

## Запуск

1. Telegram Desktop → чат → ⋮ → Експорт історії чату → формат JSON.
2. `python tg_to_powerbi.py result.json`
3. Результат з'явиться в папці `powerbi_data`.

## Таблиці

| Таблиця | Колонки |
|---|---|
| `messages` | message_id, date, time, author, type, duration_seconds, text |
| `reactions` | message_id, date, time, author, reaction |
| `emojis` | message_id, date, time, author, emoji |
| `words` | message_id, date, time, author, word |

- У `reactions` автор, дата й час стосуються реакції. Вони порожні, якщо Telegram не вказав, хто відреагував.
- `duration_seconds` заповнена для голосових, відеоповідомлень і відеофайлів (у секундах).
- В `emojis` входять емодзі з тексту та стікерів.
- Перенесення рядків у тексті замінені пробілами.

## Power BI

1. Отримати дані → Text/CSV → вибрати файл, кодування UTF-8 → Load.
2. Зв'язки: `messages[message_id]` → `reactions`, `emojis`, `words` (один до багатьох).

## Приватність

CSV містять особисте листування. Не викладайте їх і `result.json` у відкритий доступ.
