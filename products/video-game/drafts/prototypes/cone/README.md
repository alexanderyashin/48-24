# Баржа в порту? / Is the barge in port?

**GAME-CONE-001 · v0.1.0 · draft · 2026-12-30**

[Архитектура / Design](../../technical-architecture/observer-v0-1.md) · [Часы / Clock](../clock/README.md) · [Поручения / Tasks](observation.js) · [Индекс / Index](index.js) · [Опыт / Trial](lab.js) · [Исходы / Outcomes](../inquiry/slots.js) · [Связь / Communication](../information/README.md)

## Запуск / Run

Из корня репозитория с Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/cone/*test.js
```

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

**Происхождение / Provenance.** SRC-AY-LIGHTCONE · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #33](https://github.com/alexanderyashin/48-24/tree/3a3b40a766b8fc76a264d42e2d3d56bfd9cfa91f) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [cone](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [index.js](index.js) — `index.js`.
- [index.test.js](index.test.js) — `index.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [lab.js](lab.js) — `lab.js`.
- [lab.test.js](lab.test.js) — `lab.test.js`.
- [observation.js](observation.js) — `observation.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/cone`

<!-- NAVIGATION:END -->
