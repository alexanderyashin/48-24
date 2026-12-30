# Такты порта / Port cadence

**GAME-CLOCK-001 · v0.1.1 · draft · 2026-12-30**

[Архитектура / Architecture](../../technical-architecture/clock-v0-1.md) · [Часы / Clock](clock.js) · [Архив / Archive](archive.js) · [Порт / Port](port.js) · [Связь / Transmission](../information/information.js)

## Запуск / Run

Из корня репозитория с Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/clock/*test.js
```

RU · Откройте `build/maps/world/clock-1911.html` без сети. [lab.html](lab.html) служит шаблоном. Это авторская проба на русском для команды игры. На одном условном дне сравниваем, сколько работы можно отложить без потери значимых для действия различий. Перемещение ползунка заново вычисляет выбранный опыт. У героя такого обзора и перемотки времени нет.

EN · Open `build/maps/world/clock-1911.html` offline. [lab.html](lab.html) is a template. This Russian-language author experiment for the game team measures how much processing can be deferred on a synthetic day while preserving distinctions that affect action. Moving the slider runs a fresh comparison. The character has no such overview or time control.

| Опыт / Trial | Проверка / Check |
| --- | --- |
| 5 мая, 10:30. Сравните дальний порт и визит. / 5 May, 10:30. Compare distant port and visit. | Б-1 пришла в 10:17. При визите регистрация уже обработана. Б-2 ещё не прибыла. / The first arrival at 10:17 has already been processed during the visit. There is no arrival for the second vessel yet. |
| Дальний порт, сводка на 10:30. / Distant port, report due at 10:30. | Первая телеграмма доходит в 12:30. До выпуска карта старая. / The first wire arrives at 12:30. The sheet stays unchanged until publication. |
| 18:00, без поручения. / 18:00, no order. | Одна, две или три обработки, один и тот же закрытый том. / One, two or three batches, identical sealed volume. |
| 6 мая, 08:00. Отключите линию. / 6 May, 08:00. Disable the line. | Записи остаются в порту. Старая карта сохраняется. / Port records survive. The old map remains. |

## Интерфейс / Interface

```js
const Clock = require("./clock");
const Port = require("./port");
const live = Port.create({ clock: Clock.live({ start: 480 }), mode: "visit" });
const replay = Port.create({ mode: "visit" });
replay.clock.advanceTo(630);
console.log(replay.inspect());
```

RU · Пример для Node.js из этой папки. Первый порт действительно ждёт назначенных минут. Второй использует отдельные часы для проверок. В живом режиме одна минута равна 60 000 мс монотонного времени. Очередь хранит только ожидающие действия. Одновременно действует максимум один таймер на часы. При опоздании вызова разбираются только наступившие сигналы в порядке времени, фазы и постановки. В одной минуте сначала обрабатываются входы, затем регистрация и закрытие, доставка и выпуск. Из обработчика на ту же минуту можно назначить лишь следующую по порядку фазу или более позднюю.

EN · Run from this directory in Node.js. The first port actually waits for its deadlines. The second uses separate test time. One live minute is 60,000 ms of monotonic time. The queue retains only pending actions and uses at most one timer per clock. Late callbacks process only due signals in time, phase and insertion order. Inputs precede registration and closing, then delivery and publication. A handler can enqueue work for the same minute only in a later phase.

RU · `attention(key, level)` добавляет местное основание для более частого расчёта, `null` снимает его. `request(at)` задаёт срок уже полученного поручения. `revise(id, eta)` меняет будущий подход или отменяет его при `null`. `inspect()` показывает автору также план и счётчики. В счётчик вызовов входят исполненные обработчики очереди. Он не включает чтение автором, сортировку входов, стоимость строк внутри пачки или отрисовку. Данные в памяти ограничены одной сменой. Линия и задержка в пределах опыта постоянны. Для сравнения приняты независимые подходы без очереди за причал.

EN · `attention(key, level)` asserts a local demand for finer processing and `null` releases it. `request(at)` sets a deadline for an order already received. `revise(id, eta)` changes a future approach or cancels it with `null`. Author-only `inspect()` includes the plan and counters. The callback count covers executed queue handlers. It excludes author reads, input sorting, individual rows within a batch and rendering. The in-memory case covers one shift with a fixed line state and delay. Approaches are independent with no berth contention.

**Происхождение / Provenance.** SRC-AY-CLOCK · SRC-AY-CONE · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / architecture, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #31](https://github.com/alexanderyashin/48-24/tree/f33da27740b44bef57a9b15d8007ecbdec5261e2) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [clock](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [archive.js](archive.js) — `archive.js`.
- [archive.test.js](archive.test.js) — `archive.test.js`.
- [clock.js](clock.js) — `clock.js`.
- [clock.test.js](clock.test.js) — `clock.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [port.js](port.js) — `port.js`.
- [port.test.js](port.test.js) — `port.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/clock`

<!-- NAVIGATION:END -->
