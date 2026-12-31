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

### Промышленность и инвестиции / Industry and investment

[Месячный симулятор 1911–1941 / Monthly simulator 1911–1941](../../../products/video-game/drafts/prototypes/simulation/README.md) · `simulation-1911-1941.html`

RU · Проследите раздел земли, личного кредита и долей завода. Сравните соглашение совладельцев, выкуп и передачу одному наследнику. Проверьте питание, смену поколений и занятость при разных условиях доступа к участкам, помощи соседей и подработкам. Сверьте бюджет семей, баланс банка, выдачу оборудования и судьбу завода. Сеть и суммы условны.

EN · Trace a division of land, personal loans and plant shares. Compare a family pact, buyouts and sole succession. Check food supply, generational change and employment with varying access to plots, local aid and side work. Reconcile family budgets, bank balances, equipment purchases and plant histories. The network and amounts are synthetic.

### Исторический контроль / Historical control

[Выпуск стали / Steel output](../../../products/video-game/drafts/prototypes/control/README.md) · `build/maps/world/control-1911-1941.html`

RU · Панель выполняет 372 месяца расчёта на условной сети и сравнивает форму ряда с наблюдениями. Канадский пример получает известный выпуск чугуна отдельно. Оба расчёта и оценки можно выгрузить в JSON. Те же данные выводит `node products/video-game/drafts/prototypes/control/run.js --json`.

EN · Run 372 months on the synthetic network and compare trajectory shape against observations. The separate Canadian estimate receives actual pig iron output. The panel exports both runs and scores to JSON. Use `node products/video-game/drafts/prototypes/control/run.js --json` for the same data.

### Возникновение знаний / Discovery

[От опыта к изобретению / From experiment to invention](../../../products/video-game/drafts/prototypes/discovery/README.md) · `build/maps/world/discovery-1911.html`

RU · Сопоставьте два заказа при одинаковых условиях снабжения. Проверьте, что останется от опыта после роспуска группы. Сценарий изолирован от общего баланса карты.

EN · Compare two orders with identical supply assumptions. Check what survives the breakup of the team. The trial is isolated from the map's ledger.

### Передача опыта / Transfer of know-how

[После отъезда мастера / After the expert leaves](../../../products/video-game/drafts/prototypes/diffusion/README.md) · `build/maps/world/diffusion-1911.html`

RU · Три отдельных опыта. Проверяются выпуск деталей, передача смены и продажа через посредника. Успешная демонстрация, самостоятельное повторение и готовность к новому заказу учитываются раздельно.

EN · Three separate experiments test parts, shift handover and consignment. The model tracks demonstration, independent repetition and current readiness separately.

### От сообщения к проекту / From message to project

[Почему здесь и сейчас / Why here and now](../../../products/video-game/drafts/prototypes/proposals/README.md) · `build/maps/world/proposals-1911.html`

RU · Исторические сведения о двух промышленных центрах Приднепровья отделены от условных сигналов, заявок и решений после развилки. Данные не подменяют сеть материального расчёта.

EN · Historical evidence about two industrial centres on the Dnieper is kept separate from hypothetical signals, bids and decisions after the divergence. The material simulation network remains unchanged.

### Идентичность и инвестиции / Identity and investment

[Завод и переправа / Mill and crossing](../../../products/video-game/drafts/prototypes/identity/README.md) · `build/maps/world/identity-1911.html`

RU · Отдельный условный район. Сравнение двух вариантов строительства моста и доступных вложений в производство. Объекты сохраняют свои номера при изменениях. К данным карты опыт ничего не добавляет.

EN · A separate synthetic district. Compare scenarios with and without a bridge, then examine industrial investments. Objects retain their IDs across changes. This trial leaves the map data unchanged.

### Выделение груза / Shipment custody

[Переходы между уровнями и расчёт 1911–1941 / Transitions and 1911–1941 run](../../../products/video-game/drafts/prototypes/transitions/README.md) · `build/maps/world/horizon-1911-1941.html`

[Пять ступеней детализации / Five levels of detail](../../../products/video-game/drafts/prototypes/cone/README.md#detail) · `build/maps/world/detail-1911.html`

[Суточная регистрация в портах / Daily port registration](../../../products/video-game/drafts/prototypes/cone/README.md#ports) · `build/maps/world/ports-1911.html`

[Световой конус / Observer cone](../../../products/video-game/drafts/prototypes/cone/README.md) · `build/maps/world/cone-1911.html`

[Звонок в порт / Calling the port](../../../products/video-game/drafts/prototypes/inquiry/README.md) · `build/maps/world/inquiry-1911.html`

[Такты порта / Port cadence](../../../products/video-game/drafts/prototypes/clock/README.md) · `build/maps/world/clock-1911.html`

[Цена показаний / The cost of testimony](../../../products/video-game/drafts/prototypes/information/README.md) · `build/maps/world/hearing-1911.html`

[Баржа V1 / Barge V1](../../../products/video-game/drafts/prototypes/four-ports/README.md#material) · `build/maps/world/voyage-1911.html`

RU · Третий параметр `run(changes, detail, legs)` задаёт исполнителей по линии, товару и суткам отправки. После выбора количества `open` получает условия перевозки и возвращает функцию суток. Она сообщает массу в отдельном расчёте и накопленную необратимую потерю. Обе доли в пути входят в единую бронь. К приёмке отдельная доля должна вернуться. Для внутренних линий в пути остаётся отправленное за вычетом принятого и потерь `cargoLoss`. На границе учитывается фактический ввоз или вывоз. Показатель `stats.lost` по-прежнему означает неудовлетворённый спрос.

EN · The optional third parameter of `run(changes, detail, legs)` assigns executors by link, commodity and dispatch day. Once quantity is known, `open` receives the contract and returns a daily function reporting separate custody and cumulative irreversible loss. Both shares remain reserved together. The separate share must rejoin by receipt. On internal links, transit equals dispatches less receipts and `cargoLoss`. Boundary crossings use actual imports or exports. `stats.lost` still means unmet demand.

RU · При наличии выделенных рейсов исходная модель сначала рассчитывает согласованный график по объявленным параметрам без аварий. В исполнении отправитель использует собственные ресурсы, свой график и доставленные заявки. Физическая потеря меняет баланс, но не снимает бронь до срока. В назначенный день порт сравнивает приёмку с заявленным объёмом. При наличии обратной линии `orderVia` заявка на недостающую массу идёт по ней обычное число суток. Закрытие в день отправки блокирует письмо. Пересылка после сбоя не моделируется. Для свободной мощности причала допускается один заранее назначенный поставщик замены. Без выделения остаётся исходный расчёт плановых потоков.

EN · With selected legs the original solver first computes a timetable from announced inputs without casualties. During execution a sender uses local resources, agreed bookings and delivered orders. Physical loss changes mass but leaves the appointment in place until due. On the scheduled day the receiver compares intake with the booking. An optional reverse link `orderVia` carries a shortfall order with its normal travel time. Closure on the posting day blocks delivery. There is no retry. A single designated replacement supplier can use spare receiving capacity. Without selected legs the original planning calculation is unchanged.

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
- [client.js](client.js) — `client.js`.
- [flow.js](flow.js) — `flow.js`.
- [model.py](model.py) — `model.py`.
- [schema.sql](schema.sql) — `schema.sql`.
- [screen.html](screen.html) — `screen.html`.
- [server.cjs](server.cjs) — `server.cjs`.
- [test.js](test.js) — `test.js`.

Контекст для ИИ / AI reading list: `python tools/navigate.py context tools/maps/world`

<!-- NAVIGATION:END -->
