# От потока к одной партии / From a flow to a single lot

**GAME-TRANSITIONS-001 · v0.1.5 · draft · 2026-12-31**

[Семейное хозяйство / Households](../../technical-architecture/family-v0-1.md) · Домашний урожай и рыночное предложение ограничены одним местным потенциалом по зерну. Режим #43 доступен через `family=false` / Home harvest and market supply share a single local grain ceiling. Set `family=false` for #43. SRC-AY-FAMILY · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Занятость / Employment](../../technical-architecture/labour-v0-1.md) · При планировании потребности в сырье учитываем, сколько дней могут отработать нанятые бригады. Режим #42 доступен через `labour=false` / Input planning uses the days that hired crews can work. Set `labour=false` for #42. SRC-AY-LABOUR · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Платёжеспособный спрос / Effective demand](../../technical-architecture/demand-v0-1.md) · Заказы ограничены средствами покупателя в новом режиме. Версия #41 доступна через `money=false` / The new mode limits orders by buyer funds. Use `money=false` for #41. SRC-AY-DEMAND · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Единый расчёт / Integrated run](../simulation/README.md) · месячный расчёт с подключаемым производственным реестром / monthly solver with an optional industrial register. SRC-AY-SIMULATION · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Архитектура / Design](../../technical-architecture/transitions-v0-1.md) · [Переходы / Transitions](transition.js) · [Расчёт / Solver](horizon.js) · [Вход / Inputs](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Сборка / Build](../../../../../tools/maps/world/README.md)

## Запуск / Run

Из корня репозитория с Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/transitions/*test.js
```

RU · Откройте `build/maps/world/horizon-1911-1941.html` без сети. Русская панель для авторов сравнивает общий поток, выделение с возвратом и задержку. Основу дают 19 узлов и 41 линия условной сети 1911 года. Период с 01.01.1911 до 01.01.1941, правая граница исключена. В пробе нет исторических оценок или решений о каноне.

EN · Open `build/maps/world/horizon-1911-1941.html` offline. The Russian-language author panel compares aggregate flow, extraction with return, and delay. Inputs come from 19 nodes and 41 lines of the synthetic 1911 network. The period is 1 January 1911 through 1 January 1941 exclusive. No historical estimates or canon decisions are implied.

RU · В версии 0.1.1 [расчёт](horizon.js) принимает также явную границу `until:372` для [исторического контроля](../control/README.md) за весь 1941 год. Исходная панель и вызов по умолчанию сохраняют границу 360. SRC-AY-CONTROL · 2026-12-31 · ChatGPT (Codex, GPT-6) · проверяет Александр Яшин.

EN · In 0.1.1 the [solver](horizon.js) also accepts an explicit `until:372` for the [historical check](../control/README.md) including all of 1941. The original panel and default call retain the 360-month endpoint. SRC-AY-CONTROL · 2026-12-31 · ChatGPT (Codex, GPT-6) · review owner Alexander Yashin.

## Что проверить / Acceptance

| Действие / Action | Результат / Result |
| --- | --- |
| Выделить и вернуть / Extract and return | 359 выделений, равны все 360 месячных срезов и состояние на 1941 год / 359 extractions, all 360 monthly summaries and the 1941 checkpoint match |
| 1 февраля 1911, выход из Гавра / 1 February 1911, Le Havre departure gate | 01:23 пусто, 01:24 партия 1, 01:34 пусто / 01:23 empty, 01:24 lot 1, 01:34 empty |
| Задержать на месяц / Delay one month | Из 568 560 кг отправки 548 954 кг доходят в марте, 19 606 кг переходят на апрель / Of 568,560 kg dispatched, 548,954 kg arrive in March and 19,606 kg shift to April |
| Засуха, спрос 100 %, февраль 1921 / Drought, 100% demand, February 1921 | Индекс зерна в Нижнем Новгороде 111 → 196 / Local grain index in Nizhny Novgorod 111 → 196 |
| Новая граница с января 1926 / Boundary change in January 1926 | Новая юрисдикция состоит из двух узлов Волги. Индекс страны равен региональному / The new jurisdiction contains both Volga nodes. Country and regional indices coincide |

RU · [Тесты перехода](transition.test.js) проверяют пустой интервал, явные привязки, совпадение перекрывающихся наблюдений, запрет двойного выделения и повторной проводки. Два разных потока могут использовать одинаковые местные номера. Общая координация личности между потоками ещё не реализована. [Тесты расчёта](horizon.test.js) сравнивают непрерывный прогон с остановкой и восстановлением после 2, 121, 180 и 359 месяцев. Контрольная точка содержит текущие запасы, цены, принадлежность, оценки членства, группы транспорта и ожидаемые поступления. Она предназначена для того же кода и набора исходных данных.

EN · [Transition tests](transition.test.js) exercise empty intervals, explicit pins, overlapping observations, double extraction and duplicate posting. Distinct flows can reuse local identifiers. Cross-flow identity coordination remains open. [Solver tests](horizon.test.js) compare a continuous run with save and resume after 2, 121, 180 and 359 months. The checkpoint holds current stock, prices, jurisdiction, membership scores, fleet groups and outstanding deliveries. It assumes the same code and inputs.

## Допущения опыта / Trial assumptions

RU · Месячное приближение использует исходные рецепты и связи, отдельно от суточного расчёта карты. Товары — зерно, уголь, руда, сталь и машины. Изготовление отдельных деталей включено в последний рецепт. Все проводки в целых килограммах. После каждого месяца проверяются неотрицательность, баланс по каждому товару с учётом производства, потребления и топлива, совпадение груза в пути с очередью поставок.

EN · The monthly approximation uses the input recipes and links independently of the daily map solver. Goods are grain, coal, ore, steel and machinery. Component fabrication is included in the last recipe. All postings use integer kilograms. Monthly checks enforce nonnegative stock, balances by product including production, consumption and fuel, and agreement between cargo in transit and delivery bookings.

1. RU · Принять грузы, пополнить запас, удовлетворить конечный спрос и выполнить рецепты в порядке записи. Месячная мощность зависит от дней месяца. Спрос, добыча и производственный план реагируют на предыдущую цену. Выпуск ограничен входами и свободным местом до трёх целевых запасов плюс потребность месяца за вычетом ожидаемых грузов.
   EN · Receive shipments, replenish stock, serve final demand and run recipes in input order. Monthly capacity depends on calendar days. Demand, extraction and production plans respond to the previous price. Production is limited by inputs and room up to three target stocks plus monthly needs, accounting for expected deliveries.
2. RU · Целевой индекс равен 100 × (потребность + 1 т) / (предложение + 1 т) в пределах 35–300. Новый индекс содержит 60 % прежнего и 40 % целевого. Регион и страна агрегируют цены с весом потребности. Это упрощённые индексы дефицита. Стакана заявок, расчётов деньгами и конкурирующих бирж здесь нет.
   EN · Target index is 100 × (need + 1 t) / (offer + 1 t) clipped to 35–300. The next index blends 60% previous and 40% target. Regional and national indices weight local prices by need. These are scarcity indices. Order books, cash settlement and competing exchanges are outside the trial.
3. RU · Отправлять по очереди линий до заданного запаса назначения с учётом пути, сезонной мощности и топлива. Срок округлён вверх до целых периодов по 30 суток с минимумом в один месяц. Перевозчик условно задан отправителем и видом транспорта. Линия накапливает износ по загрузке. За 24 эквивалента полной загрузки следует один месяц работы на половине мощности. Сбор за перевозку через границу учитывается на линии в условных единицах за тонну. Это упрощение налогов на транспорт.
   EN · Dispatch in route order towards destination targets subject to inbound cargo, seasonal capacity and fuel. Travel is rounded up in 30-day units with at least one monthly period. Origin and mode define a synthetic carrier. Each line accumulates wear by utilisation. After 24 full-load equivalents a month at half capacity follows. A border levy is charged to the line in trial units per tonne. This approximates transport taxes.
4. RU · Связь с Волгой и отгрузки руды, стали или машин дают баллы для двух отдельных союзов. За активный месяц +1, за пустой −1, диапазон 0–6, членство от 3. Скидка на будущие перевозки между членами уменьшает условный сбор с 0,10 на 0,05 для региона и на 0,03 для промышленности. Засуха оставляет 25 % местного поступления зерна и 40 % речной мощности на Волге. Перенос двух узлов в юрисдикцию V меняет состав индекса и сборы. Эти искусственные воздействия можно выключить.
   EN · Volga contact and shipments of ore, steel or machinery score for two separate associations. An active month adds one, an idle month subtracts one. Scores range from 0 to 6, membership starts at 3. Joint membership lowers the future levy of 0.10 by 0.05 for the region and 0.03 for industry. Drought leaves 25% of local grain supply and 40% of Volga river capacity. Assigning two nodes to jurisdiction V changes index membership and levies. Both synthetic shocks can be disabled.

RU · Для опыта с выделением взята первая доля каждой ненулевой месячной отправки руды Гавр → Рур. Предел 20 т на долю, контакт 10 минут. У вмешательства меняется только срок получения первой доли первой отправки. Отсутствие сведений о конкретном составе не мешает рассчитать поставку. Сценарий не оценивает стоимость моделирования всех транспортных средств мира.

EN · The refinement trial takes the first share of each nonempty monthly ore dispatch from Le Havre to the Ruhr. Shares are capped at 20 t with a 10-minute contact. The intervention changes only the receipt date of the first share of the first dispatch. The delivery can be calculated without knowing which particular train carried it. The trial does not benchmark every vehicle in the world.

**Происхождение / Provenance.** SRC-AY-TRANSITIONS · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, код, сценарные допущения, проверки и перевод / design, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #34](https://github.com/alexanderyashin/48-24/tree/6ad81869a8731c25beec7ad4186f36f64899922c) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [transitions](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [horizon.js](horizon.js) — `horizon.js`.
- [horizon.test.js](horizon.test.js) — `horizon.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [transition.js](transition.js) — `transition.js`.
- [transition.test.js](transition.test.js) — `transition.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/transitions`

<!-- NAVIGATION:END -->
