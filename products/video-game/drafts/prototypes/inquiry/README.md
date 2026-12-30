# Звонок в порт / Calling the port

**GAME-INQUIRY-001 · v0.1.1 · draft · 2026-12-30**

[Архитектура / Design](../../technical-architecture/inquiry-v0-1.md) · [Запрос / Inquiry](inquiry.js) · [Очередь / Queue](traffic.js) · [Исходы участка / Passage outcomes](slots.js) · [Часы / Clock](../clock/README.md) · [Передача / Transmission](../information/README.md)

## Запуск / Run

Из корня репозитория с Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/inquiry/*test.js
```

RU · Откройте `build/maps/world/inquiry-1911.html` без сети. [lab.html](lab.html) служит шаблоном. Это авторская проба на русском для команды игры. Задайте вопрос и переходите к следующему сигналу до ответа. Для нового опыта с тем же вариантом мира выберите «Начать заново». Время, рейсы и задержки условны.

EN · Open `build/maps/world/inquiry-1911.html` offline. [lab.html](lab.html) is a template. This is a Russian-language author experiment for the game team. Place a call and step through the signals until a reply. Use «Начать заново» to restart the same world variant. Times, voyages and delays are synthetic.

| Вариант 1, первый звонок / Variant 1, first call | Результат / Outcome | Рейсов выделено / Distinct voyages resolved |
| --- | --- | ---: |
| Телефон доступен / Line available | Нет поручения / No task | 0 |
| Пришла ли Б-18? / Has Б-18 arrived? | В 10:12 ответ по журналу на 10:00 / At 10:12 the 10:00 record is reported | 0 |
| Б-17, только журнал / Б-17, register only | Строки нет / No entry | 0 |
| Пришла ли Б-17? / Has Б-17 arrived? | В 10:27 сообщают об осмотре в 10:20 / At 10:27 the 10:20 sighting is reported | 1 |
| Б-17, общий причал / Б-17, shared berth | В 10:20 видна только Б-18, к ответу место заняла Б-17 / Only Б-18 is alongside at 10:20. Б-17 has berthed by the reply | 2 |

RU · При риске 1 % сравните варианты 3 и 40. В первом Б-17 прибудет завтра. Во втором она погибла. Служащий в обоих случаях не видит её у причала. Движок не строит траекторию и не назначает место гибели. Обрыв обратной связи оставляет у героя только обещание и истечение срока. При повторном звонке в той же смене мир продолжает жить.

EN · At 1% risk compare variants 3 and 40. In the first Б-17 arrives tomorrow. In the second it is lost. In both cases the clerk sees no such vessel at the berth. The engine constructs no trajectory and assigns no wreck location. A broken return link leaves only the promise and elapsed deadline with the caller. Repeated calls within one shift let the world continue.

## Дальний участок / Distant leg

RU · Одиночный рейс даёт дату либо потерю. Для группы с одинаковым риском используем фиксированные доли. Условные 1 % означают ровно 10 потерь из тысячи. Риск задаётся с шагом в одну тысячную. Вопрос о конкретном судне извлекает уже согласованный с группой исход.

EN · A standalone voyage resolves to a date or loss. The cohort approximation uses fixed shares for equal risk. A synthetic 1% rate assigns exactly 10 losses per thousand. The group risk increment is one per thousand. Named inquiries retrieve outcomes consistent with the group.

```js
const Passage = require("./slots");
const arrival = Passage.single({ departed: 617, risk: 0.01, draw: 0.5 });
const group = Passage.create({ seed: 1, risk: 0.01 });
const schedule = group.batch({ departed: 617, tonnes: 19 });
```

RU · Независимые примеры. Для одиночного рейса передаём одно сохранённое число на участок. Для одновременной отправки одинаковых партий в один порт достаточно трёх дат приёмки. В примере на каждую приходится 6 270 т, ещё 190 т потеряно. Итог потерь доступен движку. Контора узнаёт о них через отдельные сведения. В телефонном опыте время отправки у двух рейсов различается, поэтому для них используем индивидуальные даты из той же схемы распределения.

EN · These are separate examples. Supply one stable variate per standalone leg. For a simultaneous homogeneous dispatch to one port, three receipt dates suffice. Each accounts for 6,270 t and another 190 t are lost. The engine has the loss total. The office requires separate evidence. The two voyages in the phone experiment have different departure times and use individual dates from the same allocation scheme.

## Границы интерфейса / Interface boundaries

- `Inquiry.create({clock}).phone` — `call(id, source)`, `player()`. Источники / methods — `arrival` (по умолчанию, журнал и при необходимости осмотр / default, register then inspection if needed), `journal`, `quay`.
- `Inquiry.create({clock}).inspect()` и / and `Inquiry.openLine()` — только для автора / author only. Счётчик разных рейсов хранит только ID, последний ответ заменяет предыдущий. / The distinct counter retains IDs only. The latest reply replaces the previous one.
- `SimulationClock.live({start:600})` — реальное время, минута за минуту, один таймер при наличии работы. / Real time with one timer while work is pending.
- `PassageSlots` — один фиксированный набор из 1 000 рейсов. Перестановка позиций проверяет сохранение квот. Случайные процессы всей экономики здесь не калибруются. / One fixed 1,000-voyage cohort. The slot permutation tests quota conservation. Economy-wide stochastic processes remain uncalibrated.
- `BerthTraffic` — индекс создаётся из маршрутов, исход рейса уточняется по запросу. Сверка с полным расчётом в [тестах](traffic.test.js). / The index uses routes, outcomes resolve on demand. See the [full replay comparison](traffic.test.js).

**Происхождение / Provenance.** SRC-AY-INQUIRY · SRC-AY-CONE · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #32](https://github.com/alexanderyashin/48-24/tree/590cd7a4bf6b0842386fb396caf87578278a4d6b) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [inquiry](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [inquiry.js](inquiry.js) — `inquiry.js`.
- [inquiry.test.js](inquiry.test.js) — `inquiry.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [slots.js](slots.js) — `slots.js`.
- [slots.test.js](slots.test.js) — `slots.test.js`.
- [traffic.js](traffic.js) — `traffic.js`.
- [traffic.test.js](traffic.test.js) — `traffic.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/inquiry`

<!-- NAVIGATION:END -->
