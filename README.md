# Telegram → Power BI

Скрипт `tg_to_powerbi.py` перетворює JSON-експорт чату Telegram на набір пов'язаних CSV-таблиць для Power BI.

Потрібен лише Python 3.9+, сторонні бібліотеки не потрібні. Дані обробляються локально й нікуди не надсилаються.

## 1. Експорт чату

1. Відкрийте чат у Telegram Desktop.
2. ⋮ → **Експорт історії чату**.
3. Формат: **Machine-readable JSON**, період: увесь.
4. Медіафайли потрібні, лише якщо ви хочете аналізувати їх окремо. Для скрипта достатньо `result.json`.

## 2. Запуск

```bash
python tg_to_powerbi.py result.json
```

| Параметр | Призначення | Типово |
|---|---|---|
| `input` | шлях до JSON | обов'язковий |
| `-o`, `--out` | папка для результату | `powerbi_data` |
| `--session-gap` | пауза в годинах, після якої починається нова розмова | `6` |

Приклад:

```bash
python tg_to_powerbi.py result.json -o report_data --session-gap 4
```

Підтримуються експорт одного чату, повний експорт акаунта та фрагмент списку повідомлень, що закінчується на `] }`.

## 3. Імпорт у Power BI

1. **Отримати дані** → **Пустий запит** → **Розширений редактор**.
2. Відкрийте `powerbi_data/power_query.txt` і скопіюйте блок однієї таблиці (від `let` до кінця `Typed`).
3. Назвіть запит так само, як таблицю.
4. Повторіть для решти таблиць і натисніть **Закрити й застосувати**.

У запитах записані повні шляхи до CSV. Якщо перенесете папку, запустіть скрипт ще раз і оновіть шляхи.

## 4. Таблиці

Порожні таблиці не створюються.

| Файл | Один рядок — це |
|---|---|
| `messages.csv` | повідомлення або службова подія |
| `reactions.csv` | реакція (кількість у `quantity`) |
| `emojis.csv` | емодзі з тексту або стікера (`source`) |
| `words.csv` | слово (посилання виключені) |
| `text_entities.csv` | фрагмент тексту з типом: звичайний, посилання тощо |
| `poll_answers.csv` | варіант відповіді в опитуванні |
| `participants.csv` | учасник |
| `calendar.csv` | день у межах періоду |
| `chats.csv` | чат |

### Зв'язки (один → багато)

| Від | До |
|---|---|
| `messages[message_key]` | `reactions`, `emojis`, `words`, `text_entities`, `poll_answers` |
| `calendar[date]` | `messages[date_only]` |
| `participants[author_id]` | `messages[author_id]` |
| `chats[chat_id]` | `messages[chat_id]` |

Для аналізу «хто ставив реакції» використовуйте `reactions[reactor]`.

## 5. Основні колонки `messages`

| Колонка | Значення |
|---|---|
| `category` | text, voice_message, sticker, photo, animation, service тощо |
| `datetime`, `date_only`, `hour`, `weekday`, `day_part` | коли надіслано (час із поля `date` експорту) |
| `text_plain` | текст одним рядком |
| `char_count`, `word_count`, `emoji_count`, `link_count` | розмір і вміст |
| `bracket_smile_count`, `sad_bracket_count` | дужки-смайлики `)` та `(` |
| `laugh_word_count` | «хаха», «ахах», «lol» тощо |
| `language_guess` | uk, ru, latin, cyrillic_unknown або порожньо |
| `is_reply`, `replied_author`, `seconds_to_reply` | явні відповіді на повідомлення |
| `response_seconds` | пауза перед відповіддю співрозмовника в межах розмови |
| `session_id`, `is_session_start` | розмова та хто її почав |
| `series_id`, `position_in_series` | кілька повідомлень поспіль від одного автора |
| `voice_seconds`, `video_note_seconds`, `call_seconds` | тривалості |
| `is_probably_real_edit` | редагування, не пов'язане з видимою реакцією |
| `src_*` | оригінальні поля експорту (вкладені розгорнуті) |
| `raw_json` | повне оригінальне повідомлення |

## 6. Приклади мір DAX

```DAX
Повідомлень = CALCULATE(COUNTROWS(messages), messages[type] = "message")

Годин голосових = DIVIDE(SUM(messages[voice_seconds]), 3600)

Медіана відповіді, хв = DIVIDE(MEDIAN(messages[response_seconds]), 60)

Розпочатих розмов = SUM(messages[is_session_start])

Реакцій = SUM(reactions[quantity])
```

## 7. Обмеження

- Мова, сміх, дужки та справжні редагування визначаються евристично, тому можливі помилки.
- Зміст голосових, фото та відео не аналізується.
- Видалених повідомлень в експорті немає.
- `raw_json` і довгі тексти можуть обрізатися, якщо відкрити CSV в Excel (ліміт комірки 32 767 символів).

## 8. Приватність

CSV містять усе листування. Не викладайте їх у відкритий доступ. Перед публікацією звіту в Power BI Service приберіть `raw_json`, `src_text`, `text_plain` та таблиці `words` і `text_entities`, якщо тексти там не потрібні.
