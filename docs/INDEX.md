# Що зроблено, що далі

Курс: інтерактивні вправи за **Beste Freunde A1 Leseheft «Geheimnis im Hotel»** (Hueber, Urs Luger).
11 розділів, вправи 1–27. Матеріал німецькою; український переклад спливає на наведення (hover).

## Розділи — усі готові ✅

| Kapitel | Назва | Вправи | Тип |
|---------|-------|--------|-----|
| 1 | Laura kommt | 1, 2 | Wortigel, correct |
| 2 | Im Eiscafé | 3, 4 | input |
| 3 | Freitagmorgen im Hotel | 5, 6, 7 | cloze, match, quiz |
| 4 | Die Goldmünzen | 8, 9 | order (Lösungswort ZEITUNG), open |
| 5 | Clarissa | 10, 11, 12 | cloze, multi, match |
| 6 | Moritz spielt Gitarre | 13, 14 | input, choose |
| 7 | Zweimal 25 000 Euro | 15, 16, 17 | open, cloze, whosaid |
| 8 | Die Ausstellung | 18, 19 | match, input |
| 9 | Kati | 20, 21, 22 | open, truefalse, anagram |
| 10 | Opa Breuer und der Safe | 23, 24 | choose, whosaid |
| 11 | Die E-Mail | 25, 26, 27 | open, choose, open |

У кінці **кожного** розділу — `verbtrainer` (неправильні дієслова, Präteritum + Perfekt).
Усі вправи перевіряються окремо кнопкою «Prüfen ✓».

## Типи блоків (рушій)

`correct` (закресли слово + впиши правильне) · `wortigel` · `cloze` · `match` · `truefalse` ·
`whosaid` · `anagram` · `choose` (a/b) · `quiz` · `multi` · `order` · `input` · `open` · `verbtrainer`
плюс текст: `text` · `story` · `idea` · `summary` · `terms` · `image` · `fold`.

Ховер-переклад: `js/glossary.js` (німецьке слово → укр.), `glossify()` у рушії підкреслює відомі
слова пунктиром, переклад спливає при наведенні.

Дієслова тренажера: `js/verbs.js` (50 неправильних дієслів зі старої Anki-колоди). Рушій ділить їх
порівну між розділами (`verbsForChapter`); поле `ex` — речення зі світу книги з Perfekt.

## Перевірка

```
cd course
node tools/check.js
```

Chrome CDP: рендер усіх розділів, перевірка кнопкою (input, correct, choose, quiz, match, order,
verbtrainer + поділ дієслів порівну), ховер-глоси без обрізання тултіпа, чиста консоль.

## Можливі доробки

* Wortsuche (вправа 5) зараз подана як `cloze`; за бажання — окремий блок пошуку слів у сітці літер.
* Доповнювати `glossary.js` новими словами, якщо Ліза щось не розуміє.
* Відкриті вправи (9, 15, 20, 25, 27) — самоперевірка зі взірцем; за бажання додати більше опор.
