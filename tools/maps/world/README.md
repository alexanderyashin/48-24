# Карта материальных потоков / Material flow map

[Атлас / Atlas](../../../art/maps/drafts/atlas/README.md) · [Проверочная сеть / Test network](../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Проверки / CI](../../../.github/workflows/world.yml)

## Запуск / Run

```sh
python -m tools.maps world
```

RU · Python 3.11+ собирает переносимый `build/maps/world/world.html`. Откройте в браузере без сети. Сброс даёт исходное состояние А. Выберите параметр, объект, процент и период для варианта Б. Правка сразу участвует в расчёте. Закрепляйте только для комбинаций. При пересечении множители перемножаются (предел 5). Карта показывает Б − А за год по территории. Выберите узел или маршрут для подробностей. Скачайте таблицу CSV и гипотезу JSON для повторения. Локальная история зависит от настроек браузера и пути файла.

EN · Python 3.11+ builds a self-contained `build/maps/world/world.html`. Open it offline. Reset to A, then choose a variable, location, percentage and inclusive dates for B. Preview changes already count. Pin them to combine. Overlapping multipliers stack up to 5. The map shows annual B − A by territory. Click nodes and routes for details. Download the active table as CSV and hypotheses as JSON to replay. Browser history depends on storage settings and file location. UI and sample labels currently use Russian.

```sh
node build/maps/world/server.cjs
```

RU · Необязательно. Для постоянного журнала запустите Node.js 24 или `start.cmd` с установленным Node.js 24, откройте http://127.0.0.1:4824. Только для одного локального пользователя. Запись по кнопке в `~/.4824/hypotheses.sqlite`. Две таблицы хранят параметры и итоги по узлам и товарам. История показывает последние 40 вариантов той же версии. Версия учитывает контур, сеть и код ядра. При передаче сохраняйте также HTML этой версии.

EN · Optional single-user loopback service with Node.js 24. Use the command above or start.cmd on Windows, then open http://127.0.0.1:4824. Explicit saves write a transaction to `~/.4824/hypotheses.sqlite` (hypothesis and balances). GET /api/history lists the latest 40 entries matching geometry, dataset and engine hash. Preserve the matching HTML alongside JSON. POST /api/run accepts JSON with changes. POST /api/save additionally requires a label.

```json
{"label":"Tyne","changes":[{"kind":"supply","id":"tyne","item":1,"from":50,"to":230,"factor":0}]}
```

## Границы модели / Model boundary

RU · 1911 — дата картографической основы. Все хозяйственные значения, маршруты и привязки условны. Нет данных за пределами 19 узлов в 16 территориях. Сеть агрегирована и независима от детального калькулятора Поволжья. Порядок товаров фиксирован (зерно, уголь, руда, сталь, машины). Сутки и индексы с нуля. Объёмы в тоннах, потоки и мощности в т/сут., топливо в кг угольного эквивалента на т·км с пересчётом в тонны. Суммарный дефицит измеряет массу неудовлетворённого конечного спроса. Его нельзя интерпретировать как стоимость или ущерб.

1. Принять грузы, пополнить запасы, удовлетворить спрос без переноса недопоставок.
2. Выполнить рецепты в порядке записи с учётом сырья и мощностей. Выпуск сразу доступен.
3. Отправлять по приоритету строк маршрутов и товаров до целевого запаса за вычетом остатка и груза в пути. Резерв товара на отправке — двое суток местного спроса. Списание топлива из угля в пункте отправки отдельно. Сезон влияет на новые отправки. Бронируется базовая разгрузка в день прибытия. Изменение погрузки влияет на свободную мощность отправителя после брони. Модель не меняет срок уже отправленного груза.
4. Проверить баланс каждого товара по сети за сутки с учётом перевозок и по каждому узлу за год. Выпуск и расход по рецептам учитываются отдельно. Выбор маршрутов задан, оптимизации цен и парка нет.

EN · The map dates to 1911. All economic inputs, links and assignments are synthetic. Areas outside the 19 nodes in 16 territories have unknown effects. This aggregate network is independent of the detailed Volga calculator. Zero-based days and items (grain, coal, ore, steel, machinery). Quantities in tonnes, rates in t/day. Daily order is arrival, exogenous supply, final demand with lost sales, input-limited recipes in file order, then priority dispatch in route and commodity order. Ship to target net of inventory and incoming cargo subject to a two-day local demand reserve. Charge transport separately in coal at origin (kg equivalent per tonne-km). Apply seasonal capacity on dispatch. Reserve base unloading slots on arrival. Handling edits affect outgoing capacity after reservations. Existing shipments stay on schedule. Check network commodity balances daily including transit and node balances at year end. Unmet tonnes are neither monetary losses nor a welfare metric. No fleet or price clearing.

## Классификатор 1911 / 1911 classifier

[Деревья материалов и процессов / Material and process trees](../../../world/economy/drafts/resources-and-supply/classifier-1911.csv) · [Режимы и источники / Plans and reading list](../../../world/economy/drafts/resources-and-supply/technology-1911.json) · [SQL](classifier.sql) · [Сборка / Compiler](classifier.py)

RU · В карте откройте «Классификатор». Поиск по коду и названиям на обоих языках. Фильтры по разделу, глубине, участию в расчёте. Кнопки в карточке ведут от сырья к переделу и от передела к продукту. В режиме «С чугуном и коксом» выберите «Кокс Рура», затем «По процессам» и «Запасы по группам». Уточняйте территорию и глубину сводки независимо. CSV выгружает выбранную таблицу.

EN · Open the map's «Классификатор» for ID and bilingual search. Filter by branch, depth or activation. Follow the links between materials, processes and products. Select «Кокс Рура» for the detailed test, then «По процессам» (gross output by process) or «Запасы по группам» (stocks by class). Set the perimeter and reporting depth separately. CSV exports the selected table.

| Глубина / Depth | Материалы / Materials | Процессы / Processes |
|---|---|---|
| 1 | Энергия и топливо / Fuels and energy | Чёрная металлургия / Iron and steel |
| 2 | Уголь / Coal | Производство чугуна и железа / Ironmaking |
| 3 | Битуминозный уголь / Bituminous coal | Доменная плавка / Blast furnace smelting |
| 4 | Коксующийся уголь / Coking coal | Коксовая домна / Coke blast furnace |

RU · Это две независимые иерархии. В первой редакции 252 кода материалов (197 конечных) и 166 кодов процессов (124 конечных). Глубина ветвей различается. В CSV каждая строка имеет постоянный id, один parent или пустой корень, названия ru и en. Родитель идёт раньше детей. Для процесса inputs и outputs содержат разделённые пробелом коды материалов. Это выборочные связи. Пустой вход означает, что он не описан. Связь не разрешает взаимозаменяемость и не задаёт норму. Несколько выходов могут означать сопутствующую продукцию. Текущий решатель использует только рецепты с одним основным выходом.

EN · Two independent trees. First edition includes 252 material codes (197 leaves) and 166 process codes (124 leaves). Branches vary in depth. Stable id, one earlier parent or blank for a root, ru and en names. Process inputs and outputs list space-separated material IDs. The links are partial, with blank inputs left unspecified. No automatic substitution or yields. Multiple outputs may include co-products. The current numerical solver uses one primary output per recipe.

RU · У материала unit задаёт единицу. Поддержаны т, кг, м², м³, кВт·ч, штуки, головы и пары. У группы с разными единицами поле пустое. В численный баланс входят только тонны. Код группы в исходной статистике остаётся на известном уровне даже при запросе более глубокой детализации. Дочерние доли не генерируются. В одном расчёте запрещено учитывать родителя и потомка одновременно. В отчёте по операциям суммируется валовой выпуск переделов с промежуточной продукцией. Для оценки доступности готового продукта используйте его отдельный баланс.

EN · Material unit codes cover t, kg, m2, m3, kWh, pc, head and pair. Mixed-unit groups have a blank unit. Only tonnes enter the current mass solver. Aggregate observations stay at the most detailed known level. No implied splits, no concurrent parent and child in the active set. Process totals are gross throughput including intermediates. Use a single product balance for availability.

### Численные планы / Numerical plans

RU · География и технология задаются отдельно. Для каждой сети nodes, mixed и territories существуют три варианта. Существующие идентификаторы профилей и сохранения #25 и #26 сохранены. Например, `mixed-iron` — смешанная география с отдельным чугуном, `nodes-full` — отдельные узлы с коксом и чугуном. Новые версии учитывают контрольную сумму классификатора. В API передавайте составной код в параметре profile. Инструментальная схема SQLite версии 2 расширяет исходное ядро commodity через active_material. Справочник, нормы и результаты экспериментов хранятся отдельно.

EN · Each geography (nodes, mixed, territories) supports three technology plans. Original profile IDs and compatible #25 and #26 saves remain available. Pass a combined ID as the API profile, e.g. `mixed-iron` or `nodes-full`. New versions include the classifier digest. SQLite schema v2 extends the original commodity model through active_material. Vocabulary, numerical coefficients and experiment results are distinct.

| Режим / Plan | Активные материалы / Active goods | Явные этапы / Explicit steps |
|---|---:|---|
| base | 5 | Сводный выпуск стали → машины / Aggregate steel → machinery |
| iron | 6 | Чугун → сталь → машины / Pig iron → steel → machinery |
| full | 7 | Кокс → чугун → сталь → машины / Coke → pig iron → steel → machinery |

RU · Тестовые коэффициенты специально согласованы с #25. На 1 т стали требуется 1,05 т чугуна и 0,12 т угля, на 1 т чугуна — 1,3/1,05 т руды и 0,45 т кокса. Кокс требует 4/3 т угля на тонну. Исключение промежуточных стадий даёт те же 1,3 т руды и 0,75 т угля на тонну стали. Промежуточные мощности пропорциональны номинальной мощности выпуска стали. Выпуск одной стадии доступен следующей в те же сутки. При остановке последующей стадии сырьё может накапливаться. Начальные запасы кокса и чугуна равны нулю, перевозки между узлами для них не определены. Качество руды и угля считается подходящим. Флюсы, побочные продукты и специальные виды топлива требуют отдельных данных. Баланс проверяется по каждому товару, полного химического баланса здесь нет.

EN · Synthetic coefficients match #25. One tonne of steel needs 1.05 t pig iron and 0.12 t coal. Each tonne of pig iron needs 1.3/1.05 t ore and 0.45 t coke. Coke requires 4/3 t coal per tonne. Collapsing the intermediate stages gives 1.3 t ore and 0.75 t coal per tonne of steel. Intermediate capacities scale with nominal steel capacity. Same-day production is available downstream. Upstream stock can accumulate during outages. Coke and pig iron start at zero and stay local. Suitable ore and coal grades are assumed. Fluxes, by-products and fuel distinctions require additional data. Conservation checks cover each inventory, with no full chemical balance.

### Источники и границы / Evidence and scope

RU · Это проектный справочник для среза 1911 года. Поле context ведёт к тематическому источнику в reading, включая тома X и XI американской переписи 1910 года за 1909 год, статистику торговли России и статьи Britannica 1911. Например, Iron and Steel описывает домну, Coke — коксование, Flour — помол. Деревья и связи предложены для проекта. Тематическая ссылка не удостоверяет каждый подвид, доступность технологии в конкретной стране или величину коэффициента. Иностранная статистика не перенесена на российские узлы. Подтверждённые региональные факты подключайте через источники и наблюдения модели.

EN · This project vocabulary targets 1911. The context key resolves to topical reading, including US census volumes X and XI for 1909, Russian trade statistics and the 1911 Britannica entries Iron and Steel, Coke and Flour. Groupings and links are project choices. A topic reference cannot establish each subtype, local availability or a numerical coefficient. Foreign output figures are not assigned to Russian nodes. Attach sourced regional evidence through the observation model.

```sql
SELECT * FROM class WHERE parent='coal';
SELECT * FROM process_link WHERE material='pig';
SELECT * FROM process_input WHERE profile='nodes-full' AND node='ruhr';
SELECT * FROM material_level WHERE profile='nodes-full' AND depth=2;
SELECT * FROM process_level WHERE profile='mixed-iron' AND depth=3;
```

```sh
python -m tools.maps world
python -m unittest discover -s tools/tests -p 'test_material*.py'
node --test tools/maps/world/test.js
node tools/maps/world/bench.js 1 101 nodes-full
```

## Единая модель 1911 / Common 1911 model

[Состав модели / Configuration](../../../world/economy/drafts/resources-and-supply/model-1911.json) · [Схема / Schema](schema.sql) · [Сборка / Compiler](model.py) · [Сводки / Accounts](accounts.js) · [Проверки / Tests](../../tests/test_material.py)

RU · Команда сборки создаёт также `build/maps/world/material-1911.sqlite` (воспроизводимый снимок входов) и `networks.json` (входы решателя). Файлы сборки заменяются. Изменения вносите в отслеживаемые JSON. Собственный журнал экспериментов хранится отдельно. Базовые данные взяты из теста #25. Вся геометрия идёт из проверенного слоя атласа. Его идентификаторы обозначают территории на дату снимка. 16 из 171 территории содержат узлы, охват каждой частичный. Пример не задаёт реальные балансы стран.

EN · The build also writes `build/maps/world/material-1911.sqlite` (a reproducible input snapshot) and `networks.json` (solver payload). Edit the tracked JSON, as rebuilds replace generated files. The experiment journal is separate. All economic quantities come from the #25 test case. The verified atlas defines the territory IDs for this edition. Only 16 of 171 territories have any nodes, with partial coverage in each. These are synthetic inputs.

| Сущности / Entities | Содержание / Meaning |
|---|---|
| edition, source | Интервал [начало, конец), контрольные суммы геометрии и входов, источник и статус / Half-open validity, geometry and input digests, citation and evidence status |
| place, descendants, coverage | Мир → территория → экономический район при наличии → узел. Координаты узла в градусах / World → territory → optional economic region → node. Node lon/lat in degrees |
| commodity, metric | Стабильный код товара, семейство, единица показателя и правило времени / Stable item code, family, metric unit and time rule |
| observation | Место × товар × показатель × интервал × источник × роль. Оценка с нижней и верхней границами / Place × item × metric × interval × source × role. Optional range |
| terminal, plant, ingredient | Обработка, производственная мощность в т/сут., расход входа на т выпуска / Handling, capacity in t/day and tonnes per tonne of product |
| route, cargo, season | Направление, приоритет, транспорт, топливо, срок, грузы, 12 коэффициентов / Directed link, priority, mode, fuel, delay, cargo and 12 factors |
| profile, membership, pooled_inputs, projected_routes | Расчётное разбиение, состав групп, суммарные входы и внутренние линии / Solver partition, membership, summed inputs and internal edges |
| reconciliation | Сверка контрольного итога с охваченными узлами / Compare full-period controls with covered nodes |

### Детализация / Resolution

RU · В «Балансе» меняется граница отчёта. Можно выбрать всю сеть, территорию, район и узел без изменения расчёта. Начальный запас + приток + выпуск + прибытия извне = конечный запас + потребление + затраты на выпуск + топливо + отправки наружу + внутренний груз в пути на конец года. Начальный груз в пути в этой редакции равен нулю. Ввоз учитывается на прибытии, вывоз при отправке. В таблице территорий «получено» и «отправлено» означают оборот всех плеч. Вкладка месяцев суммирует ежедневный дефицит и выпуск машин, запасы не суммируются.

EN · The balance report changes the accounting boundary while keeping the calculation fixed. Select network, territory, available region or node. Opening stock + supply + production + external arrivals = closing stock + final use + recipe inputs + fuel + external dispatch + internal cargo in transit at close. Opening transit is zero in this edition. Territory throughput columns include all legs. The monthly tab sums daily shortages and machinery output, never snapshots.

| Расчёт / Solver | Склад / Inventory | Узлы / Nodes | Линии / Links |
|---|---|---:|---:|
| nodes | Раздельные склады / Individual nodes | 19 | 41 |
| mixed | Объединены Казань и Нижний Новгород / One shared Volga pool, other nodes separate | 18 | 38 |
| territories | Один склад на охваченную территорию / One pool per covered territory | 16 | 36 |

RU · Для своего смешанного расчёта добавьте в profiles запись с уникальным id, name и pools, например `["volga"]`. Указывайте непересекающиеся ID районов и территорий. Остальные узлы остаются подробными. При объединении склады, цели запасов, потоки и однотипные мощности складываются. Внешние линии сохраняют очерёдность, исходные километры, лимиты, сроки, сезон и топливо. Внутренние перевозки мгновенны и бесплатны. Положение общей точки схематично. Несовместимые рецепты, перекрытия и перенос шока исчезнувшей линии отклоняются. Интерфейс позволяет сравнить эффект Б − А с подробным вариантом по тому же вмешательству. Сравнение недоступно для шока, заданного только на общем складе. Сохранения различают версии расчётных сетей. API принимает `?profile=mixed` у run, save и history. Без параметра выбран nodes.

EN · Add a profile with unique id, name and a list of disjoint region or territory IDs in pools, e.g. `["volga"]`. Nodes outside pools stay detailed. Inventory, targets, rates and compatible capacities add up. External links retain dispatch order, kilometres, limits, lags, seasons and fuel rates. Internal transport becomes instantaneous and free. Pool markers are schematic. Incompatible recipes, overlaps and interventions on removed links fail explicitly. Compare B − A against the same shock on individual nodes when targets still exist. A pooled-only shock requires a separate allocation rule. Each profile has versioned saves. API run, save and history take `?profile=mixed` and default to nodes.

### Как добавлять данные / Data entry

RU · В sources регистрируются код, тип и точная ссылка на издание, страницу или строку. Для новых данных доступны observed, estimate и assumption. Сначала добавьте запись в controls. Границы low и high необязательны, amount может быть null. Известный ноль хранится числом. Пример ниже синтетический. Период до 1 января 1912 года исключает эту дату. Полный итог территории никогда не прибавляется к дочерним данным. Разница в reconciliation может указывать на неполный охват. Она не распределяется автоматически.

EN · Register a source code, type and exact citation including page or row in sources. Use observed, estimate or assumption. Enter a control first. Optional low and high bound an estimate. A null amount is unknown, zero is explicit. The synthetic example ends immediately before 1 January 1912. Parent controls never enter additive inputs. Reconciliation gaps may reflect partial coverage and remain unallocated.

```json
{"place":"RUS","item":"coal","metric":"supply","from":"1911-01-01","until":"1912-01-01","amount":70,"low":65,"high":75,"unit":"t/day","source":"plan"}
```

RU · Для принятого входа укажите в overrides одно значение на узел, товар и показатель за весь горизонт. Исходная цифра останется контрольной. initial и target задаются в тоннах, supply и demand в т/сут. Годовой объём, например feed в тоннах, требует явного профиля поставок перед применением. Короткие наблюдения, интервалы неопределённости и производственные итоги пока только хранятся. Шаг решателя — сутки. Цены, население, собственность предприятий, загрузка отдельных машин и научная калибровка остаются открытыми задачами.

EN · Use overrides for one accepted, full-horizon leaf value per node, item and metric. The previous value becomes a control. initial and target are tonnes, supply and demand are t/day. Annual totals such as feed in tonnes require explicit timing assumptions before use. Short observations, uncertainty bounds and observed output totals are stored for later work. Solver step is one day. Prices, population, ownership, individual vehicles and historical validation remain open.

```sql
SELECT * FROM coverage WHERE level='territory' AND modelled_nodes=0;
SELECT * FROM pooled_inputs WHERE profile='mixed' AND pool='volga' AND item='coal';
SELECT * FROM projected_routes WHERE profile='territories' AND internal=1;
SELECT * FROM reconciliation;
```

```sh
python -m tools.maps world
python -m unittest discover -s tools/tests -p test_material.py
node --test tools/maps/world/test.js
node tools/maps/world/bench.js 1 101 mixed
```

RU · Поменяйте mixed на nodes или territories для сопоставления. В одном прогоне из 101 повторения на профиль медианы равны 3,78 мс (nodes), 3,97 мс (mixed), 3,88 мс (territories). На этой сети устойчивое ускорение не установлено. Проверяйте и исходное значение, и эффект вмешательства.

EN · Substitute nodes or territories for mixed. One run of 101 samples per profile yielded medians of 3.78 ms (nodes), 3.97 ms (mixed), 3.88 ms (territories). No clear speedup on this small network. Check both the baseline and intervention effect.

## Скорость и проверка / Performance and tests

```sh
node --test tools/maps/world/test.js
node tools/maps/world/bench.js 1 31
node tools/maps/world/bench.js 10 31
node tools/maps/world/bench.js 50 21
```

| Узлы / Nodes | Линии / Links | Медиана / Median ms | p95 ms | Peak RSS MiB |
|---:|---:|---:|---:|---:|
|19|41|3.22|9.38|63.7|
|190|410|26.95|69.43|81.6|
|950|2050|226.56|358.48|94.2|

RU · Один замер на Linux, AMD EPYC 9V74, Node 24.24.0. После четырёх прогревов, 365 суток, пять товаров, без графики, диска и подробных суточных массивов. Память всего процесса. Для нагрузки использованы независимые копии сети. Геометрия остаётся вне цикла. Далее нужны подтверждённые балансы за один год, интервалы неопределённости, сопоставление с наблюдаемыми перевозками и тест единой связной сети с выбором обходных путей.

EN · One Linux run on AMD EPYC 9V74, Node 24.24.0, four warmups, 365 days, five goods, compact output, no rendering or disk I/O. Peak memory includes the runtime. Load tests replicate isolated networks. Geometry stays outside the loop. Next steps are sourced reference balances, uncertainty ranges, validation against observed flows and a connected rerouting benchmark.

Draft · 2026-12-30 · ChatGPT Codex · Проверка человеком ожидается / human review pending, Alexander Yashin.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../README.md) › [tools](../../README.md) › [maps](../README.md) › [world](README.md)

[По задаче / By task](../../../studio/NAVIGATION.md) · [Карта / Map](../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../templates/README.md)

### Файлы рядом / Files here

- [__init__.py](__init__.py) — `__init__.py`.
- [accounts.js](accounts.js) — `accounts.js`.
- [bench.js](bench.js) — `bench.js`.
- [catalog.js](catalog.js) — `catalog.js`.
- [classifier.py](classifier.py) — `classifier.py`.
- [classifier.sql](classifier.sql) — `classifier.sql`.
- [client.js](client.js) — `client.js`.
- [flow.js](flow.js) — `flow.js`.
- [model.py](model.py) — `model.py`.
- [schema.sql](schema.sql) — `schema.sql`.
- [screen.html](screen.html) — `screen.html`.
- [server.cjs](server.cjs) — `server.cjs`.
- [test.js](test.js) — `test.js`.

Контекст для ИИ / AI reading list: `python tools/navigate.py context tools/maps/world`

<!-- NAVIGATION:END -->
