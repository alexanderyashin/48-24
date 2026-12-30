# Баржа в порту? / Is the barge in port?

**GAME-CONE-001 · v0.1.2 · draft · 2026-12-30**

[Архитектура / Design](../../technical-architecture/observer-v0-1.md) · [Часы / Clock](../clock/README.md) · [Поручения / Tasks](observation.js) · [Индекс / Index](index.js) · [Опыт / Trial](lab.js) · [Исходы / Outcomes](../inquiry/slots.js) · [Связь / Communication](../information/README.md)

## Запуск / Run

Из корня репозитория с Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/cone/*test.js
```

<a id="detail"></a>

## Пять ступеней / Five levels

RU · Откройте `build/maps/world/detail-1911.html`. В [модели](detail.js) нет ручного выбора уровня. Действия героя меняют расчёт текущего участка. Для простоты подробный шаг в примерах равен минуте. Панель доступна автору, её показания не передаются игроку.

EN · Open `build/maps/world/detail-1911.html`. The [model](detail.js) has no manual level switch. Character actions change the computation on the current section. Detailed steps last one minute in these examples. The panel is an author diagnostic and does not transmit its readings to the player.

| Пример / Example | Ступени / Levels | Что проверить / Acceptance |
| --- | --- | --- |
| Самара / Samara | 0 | Один суточный итог для океанской линии, ноль местных операций / One daily ocean shipping total, zero local operations |
| Запрос / Inquiry | 1 → 2 → 0 | Один факт, без расчёта дока / One fact, no dock procedure |
| Докер / Dockworker | 4 → 3 → 4 → 0 | Счётчик подробных шагов останавливается, сделанная запись сохраняется / Detailed steps stop, an existing entry survives |
| Пассажир / Passenger | 4 → 1 → 4 | За восемь часов сна нет траекторий. На 08:02 позиции обоих поездов совпадают с непрерывным расчётом / No trajectories during eight hours of sleep. At 08:02 the positions of both trains match the continuous run |

RU · [Тесты](detail.test.js) сравнивают 4 вызова подробной модели с 483 при непрерывном наблюдении. Это счётчики для прямого перегона с заданным расписанием и двумя возможными встречами. Портовая смена использует фиксированные этапы одной операции. Общая сеть железных дорог и свободное управление погрузкой в этот опыт не входят.

EN · [Tests](detail.test.js) compare 4 detailed calls against 483 under continuous observation. These counts apply to a straight section with a fixed timetable and two potential encounters. The port shift uses fixed stages of one operation. A full railway network and interactive cargo handling are outside this trial.

## Частота проверок / Check frequency

RU · Откройте `build/maps/world/cone-1911.html` без сети. Русская панель для авторов показывает сведения героя отдельно от расчётов движка. Выберите 18:00 и меняйте поручение в одном и том же мире. Каждый сдвиг ползунка повторяет опыт до нужной минуты. Счётчики относятся к одному прогону. В симуляторе часы идут только вперёд.

EN · Open `build/maps/world/cone-1911.html` offline. The Russian-language author panel separates character knowledge from engine counts. Select 18:00 and change the order within the same world. Moving the slider replays the trial up to the selected minute. Counts cover one run. The simulation clock only moves forward.

| Поручение / Order | Проверок присутствия / Presence checks | Выделено рейсов / Voyages resolved | Суточных расчётов / Daily batches |
| --- | ---: | ---: | ---: |
| Телефон доступен / Line available | 0 | 0 | 1 |
| Запрос не дошёл / Undelivered | 0 | 0 | 1 |
| Проверить раз / One visit | 1 | 1 | 1 |
| Каждые пять минут с 10:10 до 11:00 / Every five minutes in [10:10, 11:00) | 10 | 1 | 1 |
| Ответ потерян / Lost reply | 1 | 1 | 1 |

## Условия и проверка / Fixture and acceptance

RU · Условный поток в 1 000 одинаковых по условиям рейсов из А в Б отправлен 1 мая в 10:17. По 330 приходов через пять, шесть и семь суток, ещё 10 потерь. Стоянка длится 30 минут. На 7 мая достаточно одной записи группы. В 18:00 учтены 330 приходов и 330 уходов. Движок не проверяет тысячу отдельных судов. Эти параметры выбраны для теста, исторических данных здесь нет.

EN · A synthetic cohort of 1,000 equivalent voyages leaves A for B at 10:17 on 1 May. There are 330 arrivals each after five, six and seven days, plus 10 losses. Stays last 30 minutes. On 7 May a single group record suffices. At 18:00 the accounts include 330 arrivals and 330 departures without checking a thousand vessels individually. These are test parameters with no historical calibration.

- RU · В мире 1 звонок в 10:00 достигает порта в 10:02. В 10:17 отдельной работы нет. В 10:20 служащий устанавливает присутствие. Результат доходит до героя в 10:27. В 18:00 герой всё ещё знает только о 10:20.
- EN · In world 1 the 10:00 call reaches the port at 10:02. No individual work occurs at 10:17. The clerk establishes presence at 10:20. The character learns this at 10:27. At 18:00 the report still describes 10:20.
- RU · При дежурстве в 10:45 баржа ещё в порту, в 10:50 уже ушла. В 10:52 герой получает положительный ответ за 10:45. При разовом поручении этих проверок нет. Миры 2 и 3 дают одинаковое отсутствие во всех проверках, хотя судно в одном придёт завтра, а в другом погибло.
- EN · On watch the vessel is present at 10:45 and absent at 10:50. At 10:52 the character receives the positive 10:45 report. A single visit omits these checks. Worlds 2 and 3 give identical absences throughout, despite arrival tomorrow in one and loss in the other.

RU · Отдельные тесты совмещают задания по остатку зерна, отменяют частые проверки и проверяют выбор одной записи среди 10 000 посторонних. Производительность мировой экономики здесь не измерялась.

EN · Separate tests combine grain stock tasks, cancel frequent checks and select one record among 10,000 unrelated entries. The trial does not benchmark the world economy.

<a id="ports"></a>

## Порты мира / World ports

[Переход и обмен / Transit and exchange](ports.js) · [Проверки / Tests](ports.test.js) · [Расписание / Schedule](../../technical-architecture/clock-v0-1.md)

RU · Вторая автономная страница той же сборки — `build/maps/world/ports-1911.html`. Предельный случай для расписания. В 600 портов одновременно приходит по 100 судов с одинаковыми условиями. Одна строка на порт. Время в пути X = 6 суток, ожидание Z = 2 часа, обработка Y = 4 часа. В 00:00 суда входят в порт, в 06:00 выходят. За судно передано на склад 12 т зерна и принято 8 т угля из его собственного резерва. Итого 720 000 т и 480 000 т соответственно.

EN · Open the second offline page from the same build at `build/maps/world/ports-1911.html`. A scheduling stress case sends 100 equivalent vessels to each of 600 ports simultaneously, one record per port. Travel X = 6 days, waiting Z = 2 hours and handling Y = 4 hours. Ships enter at midnight and leave at 06:00. Each hands over 12 t of grain and takes on 8 t of coal from its own reservation. Totals are 720,000 t and 480,000 t respectively.

| Разных сроков за сутки / Daily offsets | Максимум портов за минуту / Peak ports per minute | Зарегистрировано судов / Vessels registered |
| ---: | ---: | ---: |
| 1 | 600 | 60 000 |
| 24 | 25 | 60 000 |
| 96 | 7 | 60 000 |
| 288 | 3 | 60 000 |
| 1 440 | 1 | 60 000 |

RU · Для каждого порта остаётся одна регистрация в сутки при наличии работы. Сравниваются два запуска очереди на одних и тех же записях. Итог по грузам вычисляется отдельно на конец суток для контроля. Это оценка распределения работы во времени. Она не измеряет затраты процессора и не доказывает производительность при мировой торговле. Параметры условны, один заход без отказов, выделенный запас на группу. Подбор групп по историческим данным остаётся отдельной задачей.

EN · Each port still registers once a day when work is due. Two schedules run against the same records. The cargo audit is a separate end-of-day projection. This measures the distribution of jobs over time. CPU cost and world trade performance remain unmeasured. Synthetic inputs cover a single visit without failures and dedicated stock per group. Grouping historical inputs remains separate work.

**Происхождение / Provenance.** SRC-AY-LOD, SRC-AY-LIGHTCONE, SRC-AY-PORT-GROUPS · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #33](https://github.com/alexanderyashin/48-24/tree/3a3b40a766b8fc76a264d42e2d3d56bfd9cfa91f) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [cone](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [detail.html](detail.html) — `detail.html`.
- [detail.js](detail.js) — `detail.js`.
- [detail.test.js](detail.test.js) — `detail.test.js`.
- [index.js](index.js) — `index.js`.
- [index.test.js](index.test.js) — `index.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [lab.js](lab.js) — `lab.js`.
- [lab.test.js](lab.test.js) — `lab.test.js`.
- [observation.js](observation.js) — `observation.js`.
- [ports.html](ports.html) — `ports.html`.
- [ports.js](ports.js) — `ports.js`.
- [ports.test.js](ports.test.js) — `ports.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/cone`

<!-- NAVIGATION:END -->
