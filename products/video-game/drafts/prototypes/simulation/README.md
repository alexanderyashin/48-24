# Промышленность и инвестиции 1911–1941 / Industry and investment 1911–1941

**GAME-SIMULATION-001 · v0.1.0 · draft · 2026-12-31**

[Механика / Design](../../technical-architecture/simulation-v0-1.md) · [Вход / Fixture](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Интерфейс / API](simulator.js) · [Запуск / Runner](run.js) · [Тесты / Tests](simulation.test.js) · [Источники наблюдений / Observation sources](../control/README.md#sources)

## Запуск / Run

Из корня с Node.js 22+ и для сборки с Python 3.11+ / From the root with Node.js 22+ and Python 3.11+ for the offline build

```sh
node products/video-game/drafts/prototypes/simulation/run.js
node products/video-game/drafts/prototypes/simulation/run.js --options '{"invest":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"cut":120,"after":0}'
node products/video-game/drafts/prototypes/simulation/run.js --predict
node products/video-game/drafts/prototypes/simulation/run.js --json
node --test products/video-game/drafts/prototypes/simulation/*test.js
python -S -m tools.maps world
```

RU · Откройте `build/maps/world/simulation-1911-1941.html` без сети. Смените показатель со стали на мощности машиностроения. Выберите 1912 год, Нижний Новгород, события за год. Найдите два расширения I12 и ввод отдельного I28. Переключите выплату прибыли. Сравните идентификаторы, выпуск и прибыль. На графике пунктир даёт повторный расчёт с теми же условиями и запретом новых проектов. Содержание, ремонт и закрытие продолжаются.

EN · Open `build/maps/world/simulation-1911-1941.html` offline and select English. Switch from steel to machinery capacity. Select 1912, Nizhny Novgorod, selected year only. Find two expansions of I12 and the opening of a separate I28. Switch to profit payout. Compare IDs, output and profit. The dashed curve reruns the same conditions with new projects disabled. Upkeep, repairs and closures still apply.

RU · Обычный вызов печатает сводку. `--predict` работает без чтения исторического ряда. `--json` печатает настройки, расчёт и оценку, как кнопка JSON. Данные оценки добавляются после завершения сети. Фиксированный контроль #40 всегда использует свои исходные настройки. Его нельзя считать парным опытом на изменённых условиях.

EN · The default command prints a summary. `--predict` never opens the historical series. `--json` prints options, output and report, matching the JSON button. The reference series enters evaluation after the network finishes. Fixed control #40 always uses its original inputs. Only the dashed curve matches changes in scenario conditions.

## Сохранение / Restart

```sh
node products/video-game/drafts/prototypes/simulation/run.js --until 6 --checkpoint > build/state.json
node products/video-game/drafts/prototypes/simulation/run.js --resume build/state.json --predict
```

RU · После сборки каталога `build` первый вызов сохраняет состояние после июня 1911 года. Для перенаправления вывода нужна кодировка UTF-8. Используйте собственное доверенное сохранение той же версии и того же входа. Второй вызов возвращает оставшиеся месяцы без оценки. При работе через API объедините массивы `series` без повторения границы. `Simulator.run(world, options, {until, resume})` возвращает `checkpoint`, `until` исключается. События выходного отчёта служат автору. Сохранение обходится без журнала событий и без прежних рядов.

EN · Once the build directory exists, the first command saves state after June 1911. Use UTF-8 redirection and a trusted checkpoint with the same code and inputs. The second returns the remaining months without scoring. In the API, concatenate the segments’ `series` without overlap. `Simulator.run(world, options, {until, resume})` returns a `checkpoint`. The upper endpoint is exclusive. Events are author diagnostics. The save requires neither the report log nor the earlier series.

| Параметр / Option | Значение по умолчанию / Default | Назначение / Meaning |
| --- | ---: | --- |
| demand, retention | 100, 70 | Конечный спрос на машины 50–200%, удержание прибыли 0–100% / Final machinery orders 50–200%, profit retained 0–100% |
| fund | 1500000 | Начальный фонд каждого узла 0–10 млн / Opening site fund 0–10 million |
| invest, research, share, pays | true | Новые проекты, испытания, передача описаний, оплата дилером / New projects, trials, sharing descriptions, dealer payment |
| delay, read, trust, inflate | 1, true, true, false | Почта 1–12 мес., чтение, доверие к рынку, двукратное завышение дефицита / Mail 1–12 months, reading, trusting markets, overstating shortages twofold |
| risk, seed | 0, 1911 | Потеря доли водной перевозки в промилле 0–1000, целое зерно 0–2147483647 / Loss per waterborne share in parts per thousand 0–1000, integer seed 0–2147483647 |
| cut, after | null, 50 | С указанного месяца 0–371 заменить спрос на машины на 0–200% от исходного / Replace final machinery demand from month 0–371 with 0–200% of original |
| ask, intervene | null, false | Месяц 0–370 для запроса, задержать первую долю руды на месяц при наличии отправки / Inquiry month 0–370, hold first ore share one month if dispatched |
| dry, change | false | Заданные извне засуха и граница из [месячной модели](../transitions/README.md) / Exogenous drought and border from the [monthly model](../transitions/README.md) |

## Контрольные результаты / Reproduction targets

Условная сеть world-demo-01, 372 месяца / Synthetic world-demo-01, 372 months

| Вариант / Case | Ввод / Open | Расширения / Expand | Закрытия / Close | Осталось / Active | Сталь 1941, кг / Steel 1941, kg |
| --- | ---: | ---: | ---: | ---: | ---: |
| Базовый / Default | 18 | 23 | 16 | 24 | 11 551 250 |
| invest=false | 0 | 0 | 4 | 18 | 8 637 922 |
| retention=0 | 21 | 12 | 30 | 13 | 7 833 132 |
| cut=120, after=0 | 18 | 21 | 29 | 11 | 0 |

RU · В последней строке исчезают только конечные заказы на машины. Нулевой выпуск стали возникает внутри этой маленькой сети с ограниченным набором потребителей. Начальные мощности по стали и машинам составляют 80 и 31 т/сут, конечные в базовом случае — 65,5 и 45. Разделяйте установленную мощность, доступную после износа и фактический выпуск. В `industry` поле `capacity` включает ввод в начале месяца, `usable` учитывает ремонт, `removed` вычитается при закрытии месяца. Порядок товаров в массивах — зерно, уголь, руда, сталь, машины. Массы в кг, мощности в кг/сут.

EN · The last case removes only final machinery orders. Steel production vanishes within this small network with few uses for steel. Steel and machinery start at 80 and 31 t/day and end at 65.5 and 45 in the default case. Separate installed capacity, availability after wear and realised output. In `industry`, `capacity` includes commissioning at the start of the month, `usable` reflects maintenance, and `removed` leaves at month end. Arrays list grain, coal, ore, steel and machinery, in kg or kg/day.

SRC-AY-SIMULATION · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, программирование, тесты и перевод / design, programming, tests and translation. Проверка автором ожидается / Pending author review.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [simulation](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [accounts.js](accounts.js) — `accounts.js`.
- [industry.js](industry.js) — `industry.js`.
- [lab.html](lab.html) — `lab.html`.
- [run.js](run.js) — `run.js`.
- [signals.js](signals.js) — `signals.js`.
- [simulation.test.js](simulation.test.js) — `simulation.test.js`.
- [simulator.js](simulator.js) — `simulator.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/simulation`

<!-- NAVIGATION:END -->
