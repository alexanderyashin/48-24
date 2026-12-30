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
- [bench.js](bench.js) — `bench.js`.
- [client.js](client.js) — `client.js`.
- [flow.js](flow.js) — `flow.js`.
- [screen.html](screen.html) — `screen.html`.
- [server.cjs](server.cjs) — `server.cjs`.
- [test.js](test.js) — `test.js`.

Контекст для ИИ / AI reading list: `python tools/navigate.py context tools/maps/world`

<!-- NAVIGATION:END -->
