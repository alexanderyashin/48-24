---
id: "PRODUCT-VIDEO-GAME-015"
title: "Эндогенные производственные мощности / Endogenous production capacity"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-SIMULATION, PRODUCT-VIDEO-GAME-003 v0.1.4, PRODUCT-VIDEO-GAME-014 v0.1.0, GAME-SIMULATION-001 v0.1.0, GAME-TRANSITIONS-001 v0.1.2, GAME-FOUR-PORTS-001 v0.1.4, GAME-IDENTITY-001 v0.1.1, GAME-DISCOVERY-001 v0.1.1, GAME-DIFFUSION-001 v0.1.1, SRC-IISI-1983"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · модель, реализация, проверка и перевод / model, implementation, checks and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Где возникнет следующая тонна мощности? / Where will the next tonne of capacity appear?

[Русский](#ru) · [English](#en) · [Запуск / Run](../prototypes/simulation/README.md) · [Макрорежим / Macro mode](world-simulation-v0-1.md) · [Контроль / Control](historical-control-v0-1.md) · [Основание / Base #40](https://github.com/alexanderyashin/48-24/tree/a5026000072848d93872099ea33bf61b2800b5a2)

<a id="ru"></a>

## Русский

### Одна хозяйственная сеть

В [месячном расчёте](../prototypes/transitions/horizon.js) входной список заводов нужен один раз. В январе 1911 года реестр получает 22 предприятия. Каждый следующий месяц действующие записи определяют, где и сколько можно произвести. Изменить мощность можно через ввод объекта, расширение, физическое ограничение или закрытие. Отдельной таблицы требуемого выпуска будущих лет у решателя нет.

Пример из базового расчёта. В мае 1911 года в Нижнем Новгороде начинается опыт. В июле приходит описание из Рура, местная группа к этому времени уже проверяет собственный результат. В мае 1912 года начинает выпуск новый завод I28. В августе и ноябре предприятие I12 прибавляет по 500 кг/сут. Ему по-прежнему принадлежат прежние остатки, касса и обязательства. В других условиях даты и получатели средств меняются. Точные числа и названия здесь служат для повторения опыта.

### Порядок месяца

1. Очередь доставляет партии к сроку. Для воды можно задать риск на каждую долю до 20 т. [Общий расчёт риска](../prototypes/four-ports/risk.js) пропускает группы благополучных исходов. Бронь сохраняется до срока поставки, склад получает уцелевшую часть. Недостача видна месту получения. Причина потери остаётся в авторской диагностике.
2. [Часы, архив и сообщения](../prototypes/simulation/signals.js) доставляют сведения. Дефицит из прошлого месяца может дать предложение только после доставки и принятия. Рынок может приписать себе двойной объём. Получатель может игнорировать рынок. При адресном запросе выделяется одна доля отправки Гавр — Рур. Простой осмотр сохраняет расчёт. Вмешательство задерживает долю на месяц. Ответ клерка сообщает суммарное поступление руды в Рур за следующий месяц и приходит с задержкой.
3. [Промышленность](../prototypes/simulation/industry.js) вводит готовые проекты, покупает материалы для следующих, оплачивает опыты, содержание и ремонт. Приоритет перед конечным потреблением и порядок обработки предприятий внутри узла заданы явно. Их влияние надо проверять при калибровке.
4. Домохозяйства и заводы берут товары с тех же складов. Выпуск ограничен доступной мощностью, заказами и местом хранения, наличными, углём и вторым сырьём. На тонну стали требуется 1,3 т руды и 0,75 т угля. На тонну машин — 1,2 т стали и 0,18 т угля. Это рецепты условного входа. Местные индексы цен реагируют на потребность и предложение. Перевозки расходуют уголь и используют существующие правила сезонности, ремонта транспорта, сборов и объединений.
5. [Счета](../prototypes/simulation/accounts.js) признают выручку по первой отгрузке или использованию выпуска в данном узле. Себестоимость уходит с наиболее ранней партией. Прибыль равна выручке за вычетом себестоимости проданного, содержания и обслуживания. Полученный груз уже оплачен. Поступления от оставшихся партий закрытой фирмы возвращаются в местный фонд. Часть положительной прибыли выводится в пределах кассы.
6. В конце месяца фирма с тремя месяцами неполной оплаты содержания и непокрытой задолженностью закрывается, если её собственное расширение не начато и не зарезервировано. Выбывшая мощность исчезает со следующего месяца. Известные возможности конкурируют за деньги и людей. Сведения о новых дефицитах отправляются на будущее.

### Как принимается решение

[Предложение](../prototypes/proposals/proposals.js) требует сообщений о нехватке в два разных месяца. Для стали учитывается в том числе нехватка сырья по обеспеченному заказу машиностроителя. Проверяем наличие угля, руды либо стали или местного поставщика, а также свободный персонал. Условный предел занятости узла равен начальной мощности плюс 4 т/сут. Одновременно узел ведёт один проект или опыт.

Объём ожидаемых месячных продаж ограничен меньшим из двух последних дефицитов и 28 днями дополнительной мощности. [Выбор](../prototypes/identity/growth.js) максимизирует положительный остаток за 12 месяцев при сегодняшних ценах после переменных затрат, содержания, оборудования и материалов. При равенстве выигрывает более дешёвый вариант. Прогноз не гарантирует заказов.

| Решение | Деньги | Уголь, сталь, машины в кг | Ввод после закупки |
| --- | --- | --- | --- |
| Расширить на 500 кг/сут, сохранить ID, максимум дважды | Касса фирмы, 50 000 | 100, 500, 150 | Через 3 месяца |
| Открыть на 1 000 кг/сут с новым ID | Фонд узла, 180 000 и 250 000 оборотных | 300, 1 500, 350 | Через 6 месяцев |

Деньги резервируются при выборе. Материалы приобретаются по фактической цене единым комплектом. Запрос снабжения попадает в спрос. Если комплект подорожал сверх остатка или к седьмому месяцу не собран, резерв возвращается. При вводе нового предприятия оборотные переходят ему. После каждых 1 800 эквивалентных суток работы требуется ремонт. На тонну суточной мощности уходит 150 кг машин и 10 000 денежных единиц плюс стоимость деталей. В месяц ремонта доступно 50%, за каждый просроченный интервал теряется 10 процентных пунктов доступности.

Модернизация выпуска машин требует местного навыка. [Совместная доступность](../prototypes/discovery/opportunity.js) места и исполнителей открывает опыт. Две группы сравнивают настройку калибра на разных партиях. [Воспроизводимость](../prototypes/discovery/discovery.js) разрешает отправить описание по связям поставки машин. Каждый оплаченный опыт расходует 100 кг стали и 20 кг угля. Получатель тоже проводит [местные пробы](../prototypes/diffusion/transfer.js). Нужны четыре успешные партии подряд. На тех же изделиях проверяются передача смены и продажа через посредника. Две успешные передачи сокращают стройку на месяц. Две подтверждённые продажи снижают стоимость нового машиностроительного предприятия до 150 000. Неоплаченный счёт остаётся требованием.

### Что проверяется

За каждый месяц по каждому товару начальный остаток со всеми перевозками плюс источники и выпуск равен конечному остатку с перевозками плюс сырьё, конечное потребление, вложения, опыты, обслуживание, топливо и потери. Кассы, местные фонды, резервы и общий расчётный счёт сохраняют сумму. Общий счёт объединяет покупателей, поставщиков первичных ресурсов, труд и получателей дивидендов. Транспортные сборы влияют на потоки отдельно. Внешний спрос, бюджеты покупателей и банковский кредит пока не моделируются совместно.

Для 1912–1941 при индексе 1911 = 100 взвешенная абсолютная ошибка по стали составляет 42,97% для #40, 39,15% при тех же новых финансах без инвестиций и 26,29% в базовом опыте. Направление значимого изменения совпало лишь в 1 из 24 случаев. С 1929 по 1932 год расчёт даёт −0,29% при −58,03% в [ряду сравнения](../prototypes/control/README.md#sources). Ряд уже известен разработчикам. Это повторная диагностика на знакомых данных. Параметры, масштабы и гипотезы требуют независимой проверки.

Работает один промышленный расчёт на 19 узлах и 41 связи. Отдельные сцены поездки, страховки и показаний свидетеля, минутный телефонный разговор, конкурс на Днепре и лаборатория лампы остаются самостоятельными проверками. Нет переноса частного кода OC/Lean, полной игры, эндогенного изменения границ, рынков труда и кредита или реконструкции мировой экономики. Новые заводы добавляют производственные связи в действующих узлах. Сеть маршрутов фиксирована. Сценарий не вводит развилку Столыпина и не меняет канон.

<a id="en"></a>

## English

### One economic network

The [monthly solver](../prototypes/transitions/horizon.js) reads the initial plant list once. In January 1911 the register takes in 22 firms. Each month active records determine where production can take place and how much is possible. Commissioning, expansion, physical constraints and closure change capacity. No table of future production targets enters the solver.

In the default run a trial begins in Nizhny Novgorod in May 1911. The local team is already checking its own result when a description arrives from the Ruhr in July. A new plant I28 starts production in May 1912. I12 adds 500 kg/day in August and again in November, retaining its inventory claims, cash and obligations. Different conditions change dates and beneficiaries. Names and values here help reproduce the experiment.

### Monthly sequence

1. The queue delivers shipments on their due dates. On water, risk can apply per share of up to 20 t. The [shared risk routine](../prototypes/four-ports/risk.js) skips runs of successful passages. The full booking stands until due. Only surviving cargo enters storage. The destination sees the shortfall. Its cause stays in author diagnostics.
2. [Clock, archive and mail](../prototypes/simulation/signals.js) deliver information. An earlier shortage can motivate a proposal only after receipt and acceptance. The market can double the stated shortage. The recipient may distrust the market. An addressed inquiry distinguishes one share at the Le Havre–Ruhr departure gate. Inspection leaves the calculation unchanged. An intervention holds one share for a month. The clerk reports total ore arriving in the Ruhr the following month, with a return delay.
3. [Industry](../prototypes/simulation/industry.js) commissions completed projects, buys kits for others and pays for trials, upkeep and service. Project priority over final consumption and the within-site order of plants are explicit assumptions to test during calibration.
4. Consumers and plants draw from the same inventories. Availability, orders and storage room, cash, coal and a second input limit production. Each tonne of steel requires 1.3 t of ore and 0.75 t of coal. Each tonne of machinery takes 1.2 t of steel and 0.18 t of coal. These recipes come from the synthetic fixture. Local price indices respond to requirements and supply. Shipments burn coal and retain seasonality, fleet service, levy and association rules.
5. [Accounts](../prototypes/simulation/accounts.js) recognise sales at first dispatch or local use. Cost follows the oldest lot. Profit deducts sold cost, upkeep and service from sales. Received shipments are already paid. Proceeds from a closed firm's remaining lots return to the site fund. Dividends draw on positive profit up to available cash.
6. At month end a firm with three months of incomplete upkeep payments and uncovered arrears closes unless it has an expansion reserved or underway. Its capacity leaves next month. Known opportunities compete for funds and staff. New shortages produce messages for later.

### Investment decisions

A [proposal](../prototypes/proposals/proposals.js) requires shortages reported for two distinct months. Missing steel for a funded machinery order counts. Check for coal, ore or steel or a local steel supplier and spare staff. The site workforce ceiling equals initial capacity plus 4 t/day. A site can handle one project or study at a time.

Expected monthly sales are capped by the smaller of the last two gaps and 28 days of additional capacity. [Selection](../prototypes/identity/growth.js) maximises positive twelve-month surplus at current prices after variable costs, upkeep, equipment and materials. The cheaper bid wins ties. Forecast sales are not guaranteed.

| Decision | Funding | Coal, steel, machines in kg | Delivery after purchase |
| --- | --- | --- | --- |
| Add 500 kg/day with the same ID, twice at most | Firm cash, 50,000 | 100, 500, 150 | 3 months |
| Open 1,000 kg/day under a new ID | Site fund, 180,000 plus 250,000 working capital | 300, 1,500, 350 | 6 months |

The winner reserves cash. Materials enter demand and must be purchased as a complete kit at current prices. If repricing makes the kit unaffordable or the seventh month begins without it, the reserve returns. Working capital goes to the new firm on commissioning. Every 1,800 equivalent full-load days, service consumes 150 kg of machinery per tonne of daily capacity and costs 10,000 monetary units per tonne/day plus those parts. Service leaves half capacity available that month. Each overdue interval cuts availability by ten percentage points.

Machinery upgrades require local skill. [Overlapping access](../prototypes/discovery/opportunity.js) to facilities and people opens a study. Two teams compare gauge settings on separate batches. [Replication](../prototypes/discovery/discovery.js) allows a description to travel along machinery supply links. Each paid trial consumes 100 kg of steel and 20 kg of coal. Recipients also perform [local trials](../prototypes/diffusion/transfer.js). Four successive good batches qualify production. Shift handover and consignment tests use the same pieces. Two successful handovers shorten construction by one month. Two verified sales reduce the new machinery plant cost to 150,000. An unpaid invoice remains a receivable.

### Checks and limits

For each commodity each month, opening inventory including transit plus sources and output equals closing inventory including transit plus manufacturing inputs, final use, projects, trials, maintenance, fuel and losses. Cash, site funds, escrow and clearing balances conserve their total. Clearing pools buyers, primary suppliers, labour and dividend recipients. Transport levies affect flows separately. External demand, buyer budgets and bank credit have no joint model yet.

For 1912–1941, with 1911 indexed to 100, steel WAPE is 42.97% in #40, 39.15% with the new accounts and investment disabled, and 26.29% by default. Only 1 of 24 material annual moves matches. Over 1929–1932 the model gives −0.29% against −58.03% in the [reference series](../prototypes/control/README.md#sources). Developers have seen the observations. This is a repeat diagnostic on familiar data. Parameters, scales and assumptions require independent checks.

A single industrial run covers 19 sites and 41 links. The journey, insurance and witness scenes, minute-level phone call, Dnieper tender and lamp laboratory retain separate tests. The implementation excludes private OC/Lean code, a full game, endogenous borders, labour and credit markets and a reconstruction of the world economy. New plants introduce production relationships at existing sites. Transport routes stay fixed. The run introduces no Stolypin divergence or canon change.
