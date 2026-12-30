# Калькулятор снабжения / Supply calculator

**GAME-LOGISTICS-001 · v0.1.0 · draft · 2026-12-30**

[Карты / Maps](../../../../../art/maps/drafts/atlas/README.md) · [Инструменты / Tools](../../../../../tools/maps/README.md) · [Сценарий / Scenario](volga.json) · [Модель / Model](engine.js) · [Проверки / Tests](test.js)

## Запуск / Run

```sh
python -m tools.maps logistics
node --test products/video-game/drafts/prototypes/logistics/test.js
python -m tools.maps logistics --snapshot 1941-06-09
```

Первая команда из корня создаёт автономный `build/maps/logistics/calculator.html`. Нужен Python 3.11+. Для расчёта в браузере больше ничего устанавливать не требуется. Вторая и третья команды используют Node.js 22+ без npm. В папке даты появятся калькулятор, report.json с суточным журналом и два географических слоя places.geojson и transport.geojson для QGIS. Для своей модели добавьте `--scenario local-cache/model.json`. Выход получит отдельный каталог с частью SHA-256 входа.

The first command packs a self-contained HTML file using Python 3.11+ from the repository root. Open it in a modern browser. Tests and batch export use Node.js 22+ without npm packages. The dated directory includes the calculator, a daily JSON ledger and separate WGS84 point and line layers for QGIS. Use `--scenario local-cache/model.json` for a separate, content-keyed build.

## Что можно проверить

- Выберите линию или узел на карте. Меняйте парк, скорость, полезную нагрузку, тариф, нормы расхода, склад, суточный приток, потребление и рецепт завода. Изменения пересчитывают весь горизонт с начальных остатков. Скрытие линии меняет только вид карты.
- Задайте партию и срок. Для линии со свободным парком рассчитываются минимальный парк, число рейсов в выбранном расписании, топливо, стоимость и самый короткий срок с текущим парком. Поле запаса ресурса ограничивает загрузку выбранного графика. Вкладка «Узел» отдельно задаёт реальные для сценария запасы.
- Раскройте «Подобрать парк по спросу всей сети». Перебор от нуля до заданной границы проверяет каждый целый вариант машины, состава или каравана. Результат — первый парк выбранной линии, при котором сеть закрывает нужную долю спроса за весь период. Остальные параметры фиксированы. При недостижимости показан лучший проверенный результат.
- На вкладке «Условия» измените календарь или закройте участок на интервал. Даты начала включены, даты окончания исключены. Постоянные окна задаются месяцем и днём. События имеют полную дату. Совпадающие ограничения берут минимум. Пресеты заменяют текущие правки. Сохраните свой JSON перед переключением.
- Внизу переключайте суточные рейсы, склады и баланс периода. CSV содержит суточные итоги. GeoJSON сохраняет видимый по времени срез всей сети, включая скрытые линии. Отчёт показывает фрахт в условных единицах, без двойного начисления стоимости горючего.

## How to explore

- Pick a node or line on the map. Edit vehicle count, speed, payload, tariff, fuel rates, depot handling, daily inflows, stocks, demand and factory recipes. Changes restart the simulated period. Layer visibility only affects rendering.
- Enter mass and deadline to find the minimum free fleet, scheduled trips, fuel, tariff and earliest possible delivery with the current fleet. The fuel ceiling applies to that schedule. Node inventories govern the separate network calculation.
- The network sizing panel sweeps integer fleet counts on one line, holding the rest fixed, until the mass-weighted demand target is met. If infeasible, it reports the best tested value. No monotonic response is assumed.
- Change annual month-day windows or close a service for a dated interval. Starts are inclusive, ends exclusive. Overlaps use the lowest multiplier. Save custom JSON before switching presets. The browser UI is currently Russian.
- Daily trips and stocks, period balances, CSV summaries and a network GeoJSON snapshot are available. Freight is a tariff in model currency. Fuel use is reported separately in mass units.

## Механика / Mechanics

1. Утром прибывают грузы и освобождается вернувшийся парк. Затем поступают внешние ресурсы, удовлетворяется местный спрос, срабатывают рецепты производства в порядке записи. Дефицит дня считается потерей. Производительность ограничивается самым дефицитным компонентом.
2. Отправки обрабатываются в порядке edges. Заявка равна положительной разнице между целевым запасом, складом и грузом в пути. Доступный тоннаж делится между разрешёнными грузами пропорционально обеспеченной заявке. Каждая линия имеет собственный парк, возвращающийся пустым. Встречные линии имеют отдельные парки. Есть общий суточный предел погрузки и разгрузки узла. На дату прибытия резервируется разгрузка.
3. D — длина ломаной по сфере в километрах или введённое расстояние km. Сутки хода в одну сторону T = ceil(D / kmDay). Принятие груза через T + terminalDays, оборот через 2T + terminalDays. Берётся наименьшая доля полезной нагрузки за весь оборот. Нулевое окно на обратном пути также запрещает выход. Погодные ограничения известны заранее.
4. На старте списывается топливо в тоннах по формуле D × (2 × число рейсов × emptyKgKm + масса груза × loadKgTkm) / 1000. Фураж учитывается так же, отдельным ресурсом. Грузооборот равен сумме тонн на каждом плече, умноженных на километры. Тариф начисляется при отправке. Груз за концом горизонта остаётся в пути.
5. По каждому товару ежедневно проверяется равенство начального запаса, притока и выпуска сумме остатка, груза в пути, потребления, производственных затрат и затрат перевозчиков. Покрытие спроса — потреблённые тонны, делённые на запрошенные. Нехватка в цехе отражается в выпуске. Обратная задача одной линии использует динамическое программирование по дням с выбором ждать или отправить. Сетевой расчёт использует приоритеты диспетчера. Глобальный минимум издержек не предполагается.

Daily order is arrivals and fleet returns, local supplies, final demand, recipes limited by their scarcest input, then departures in edge order. Lost daily demand is recorded. Replenishment targets subtract stock and inbound loads. Available cargo requests share payload proportionally. Fleets are dedicated to directed services with empty returns. Handling is shared across departures and reserved arrivals. A reverse service has its own fleet.

Distance D is spherical polyline length in km or a manual override. One-way travel T rounds D / kmDay up. Arrival takes T + terminalDays. Turnaround takes 2T + terminalDays. The worst known payload restriction over the round trip applies. Departure deducts D × (2 × trips × emptyKgKm + tonnes × loadKgTkm) / 1000 tonnes from the origin. Freight and tonne-km accrue per departing leg. Pending loads stay in transit at horizon end.

Per commodity, initial stocks plus supply and output equal final stocks, in-transit cargo, consumption, recipe inputs and transport use. This is checked daily. Service is final demand met by mass. Production shortages reduce output. An isolated service uses a wait-or-dispatch dynamic programme. Network dispatch follows explicit priorities without global cost optimisation.

## Границы применимости / Scope

Техническая проба для авторов и разработчиков. Условное Поволжье 1941 года, 5 узлов, 11 линий, 7 товаров. Цифры, трассы, станции, операторы и сроки условны. Современный контур Волги основан на [Natural Earth](../../../../../art/maps/drafts/atlas/inputs.json), rivers-422. Политика 1911 года не экстраполирована. Сеть не восстанавливает реальные маршруты 1941 года. Для мировой модели нужны региональные наборы, цены и тарифы, калибровка движения и мощностей. Груз делим. Ограничения объёма, износ, неожиданные аварии в пути, порча и формирование рыночных цен пока отсутствуют.

Technical prototype for editors and developers. Synthetic 1941 Volga case with 5 nodes, 11 directed services and 7 commodities. Figures, routes, stations, operators and dates are illustrative. River geometry uses modern Natural Earth rivers-422. No political extrapolation from 1911. World coverage requires calibrated regional inputs, prices, tariffs and operating data. Divisible goods, no volumetric constraints, wear, surprise en-route failures, spoilage or endogenous pricing.

[WORLD-GEOGRAPHY-001](../../../../../world/geography/drafts/geography-and-logistics-v0-1.md) · [WORLD-ECONOMY-001](../../../../../world/economy/drafts/economy-and-infrastructure-v0-1.md) · [WLD-IVAN-REGIONS-1941 v0.5.0](https://github.com/alexanderyashin/48-24/blob/6ff69bf8e85f8e197b95bcbd51af80a950dad8b2/world/economy/drafts/resources-and-supply/regional-markets-1941.md) · [ART-MAP-WORLD-1911](../../../../../art/maps/drafts/world-1911.md) · [Лицензия / Licence](../../../../../LICENSE).

Александр Яшин / Alexander Yashin — постановка задачи и проверка / direction and review owner. OpenAI Codex, 2026-12-30 — реализация, примеры, проверки / implementation, fixtures, tests. Канон и игровой движок не утверждаются. / No canon or engine decision.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [logistics](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [app.js](app.js) — `app.js`.
- [batch.js](batch.js) — `batch.js`.
- [engine.js](engine.js) — `engine.js`.
- [index.html](index.html) — `index.html`.
- [test.js](test.js) — `test.js`.
- [view.js](view.js) — `view.js`.
- [volga.json](volga.json) — `volga.json`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/logistics`

<!-- NAVIGATION:END -->
