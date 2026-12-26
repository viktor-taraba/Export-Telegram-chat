# Telegram → Power BI

Перетворює JSON-експорт одного чату Telegram на 4 CSV-таблиці. Потрібен лише Python 3.9+. Дані обробляються локально.

## Запуск

1. Telegram Desktop → чат → ⋮ → Експорт історії чату → формат JSON.
2. `python tg_to_powerbi.py result.json`
3. Результат з'явиться в папці `powerbi_data`.

## Таблиці

| Таблиця | Колонки |
|---|---|
| `messages` | message_id, date, time, author, type, duration_seconds, text, is_forwarded, sticker_emoji |
| `reactions` | message_id, date, time, author, reaction |
| `emojis` | message_id, date, time, author, emoji |
| `words` | message_id, date, time, author, word |

- У `reactions` автор, дата й час стосуються реакції. Вони порожні, якщо Telegram не вказав, хто відреагував. Платна реакція (зірки) має назву `paid`, власний емодзі Telegram має назву `custom`.
- `duration_seconds` заповнена для голосових, відеоповідомлень, відеофайлів і дзвінків (у секундах). У пропущених дзвінків вона порожня.
- `is_forwarded`: 1 для пересланих повідомлень, 0 для решти. Слова й емодзі з пересланого лишаються в `words` і `emojis`; відфільтрувати їх можна через зв'язок із `messages`.
- `sticker_emoji`: емодзі, до якого прив'язаний стікер.
- `type`: крім звичайних типів, є `game`, `invoice` і `giveaway`. Тип `unknown` означає, що скрипт не впізнав повідомлення і тексту в ньому немає.
- В `emojis` входять емодзі з тексту та стікерів. Однакові емодзі завжди записані однаково, навіть якщо Telegram зберіг їх по-різному (❤).
- У `words` немає посилань, пошти, телефонів, згадок `@user` і команд ботів. Апостроф завжди `'`.
- Перенесення рядків у тексті замінені пробілами.

## Power BI

1. Отримати дані → Text/CSV → вибрати файл, кодування UTF-8 → Load.
2. Зв'язки: `messages[message_id]` → `reactions`, `emojis`, `words` (один до багатьох).

### Якщо звіт уже зібраний на старих CSV

- У `messages` було 7 колонок, стало 9. Відкрий Перетворити дані → запит `messages` → крок Source і заміни `Columns=7` на `Columns=9`. Перші сім колонок ті самі й у тому ж порядку.
- Суми за `duration_seconds` тепер містять і дзвінки. Якщо потрібні лише голосові, фільтруй за `type`.
- Фільтри за конкретним емодзі (наприклад, ❤) вибери ще раз: запис емодзі міг змінитися.

## Візуал «Наш рік у чаті»

Власний візуал Power BI для таблиці `messages`.

- `NashRikUChati.pbiviz`: готовий файл для імпорту в Power BI Desktop.
- `chatStory/`: код візуалу, автотести й опис екранів та розрахунків ([README](chatStory/README.md)).
- `NashRikUChati-source.zip`: той самий код архівом.

## Тести

Скрипт: `python -m unittest discover -s tests`. Візуал: `npm install` і `npm test` у папці `chatStory`.

## Приватність

CSV містять особисте листування. Не викладайте їх і `result.json` у відкритий доступ.
