---
id: "PRODUCT-VIDEO-GAME-016"
title: "Платёжеспособный спрос и денежный оборот / Effective demand and money circulation"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-DEMAND, PRODUCT-VIDEO-GAME-015 v0.1.0, PRODUCT-VIDEO-GAME-014 v0.1.0, GAME-SIMULATION-001 v0.2.0, GAME-TRANSITIONS-001 v0.1.3, SRC-IISI-1983"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, реализация, тесты и перевод / design, programming, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Может ли покупатель заплатить? / Can the buyer pay?

[Русский](#ru) · [English](#en) · [Запуск / Run](../prototypes/simulation/README.md) · [Деньги / Money](../prototypes/simulation/circuit.js) · [Счета / Accounts](../prototypes/simulation/accounts.js) · [Проверки / Tests](../prototypes/simulation/circuit.test.js) · [Мощности / Capacity](simulation-v0-1.md) · [База / Base #41](https://github.com/alexanderyashin/48-24/tree/f67665cc00b87f07af6150e738a00226c589de13)

<a id="ru"></a>

## Русский

Рабочий эксперимент для авторов мира и разработчиков симулятора. Вход world-demo-01 задаёт 19 узлов, 41 маршрут и пять товаров. Сохраняем 372 месячных шага с января 1911 по декабрь 1941 года без развилки. Цены, деньги и параметры условны. Сюжет и канон не меняются.

### Три величины для одного товара

В 1912 году в базовом опыте семьи хотели получить 13 453 317 кг машин. Из этого количества 8 270 627 кг не были обеспечены деньгами. Заказать можно было 5 182 690 кг. Из них 298 127 кг отсутствовали в нужном месте и в нужный месяц. Со складов ушло 4 884 563 кг.

Потребность зависит от входной корзины, длины месяца и цены. Реальный бюджет ограничивает заказ. Местный запас ограничивает продажу. Необеспеченная часть потребности остаётся в авторском отчёте. В цену, снабжение и сообщения о неудовлетворённом конечном спросе попадает только обеспеченная заявка. Например, у пустого магазина с неплатёжеспособными соседями нет основания сообщать о пропущенной продаже. Если склад пуст, кредит на неполученный товар не выдаётся.

### В какой последовательности движутся деньги

1. У каждого узла один совокупный сектор семей. Стартовая наличность по умолчанию равна стоимости 30 дней исходной корзины. Сначала семьи обслуживают старый долг. При нехватке денег они могут изъять доступные старые вклады. Из остатка предыдущего дохода они откладывают 12%. Доход текущего месяца станет доступен для покупок в следующем месяце.
2. При недостатке наличности на покупки можно снять до одной шестой оставшегося старого вклада в пределах кассы банка. Входной порядок товаров задаёт приоритет. Зерно и уголь идут перед машинами. Деньги списываются по ценам начала месяца за фактически выданные килограммы. Невостребованная сумма остаётся у покупателя.
3. Общая торговая организация ведёт сырьё и перепродажу, авансирует отправку заводской продукции из конечной кассы. Её начальный оборотный фонд равен стоимости 30 дней корзин всей сети. Производитель получает выручку при первом местном использовании или отгрузке с учётом очереди партий. Приёмка и перепродажа ранее оплаченного товара второй выручки производителю не дают.
4. Оплаченные содержание, труд по фактическому выпуску, работы по стройке, обслуживанию и испытаниям дают доход семьям соответствующего узла. Платёж за материальную часть идёт через склады и торговлю. Заём на стройку остаётся в резерве до закупки. Покупка комплекта, оплата работ и передача оборотных средств при вводе — разные операции.
5. У действующих предприятий остаётся заданная доля положительной прибыли после расходов и оплаченных процентов. По умолчанию это 70%. Если нет долга, недоимки и собственного проекта, дополнительно распределяется накопленная прибыль в пределах кассы сверх резерва. Резерв равен 320 единицам на кг суточной мощности и ещё 50 000 на расширение. Избыток местного фонда над стартовой суммой тоже получает группа владельцев. Эта гипотеза отключается через `sweep=false`.
6. Торговля распределяет только избыток кассы над первоначальным оборотным фондом. 75% идут в оплату труда с весом по добыче, сбору сырья и базовому потреблению зерна. Остаток, дополнительные выплаты предприятий и прибыль банка сверх начального капитала идут владельцам с весом по исходной потребности узла в зерне. Обычные дивиденды предприятий выплачиваются в их узле. Получается грубая модель распределённого владения. Закрытая сеть сохраняет деньги и при убытке торговой организации.

### Банк и риск

Один банк начинает с 4 млн собственных средств. Новая выдача требует привлечённых вкладов. После выдачи в кассе должно оставаться не менее 20% вкладов, портфель ограничен 80% вкладов и четырьмя капиталами. При сжатии вкладов или потере капитала доступный лимит может стать нулевым. Существующий долг при этом сохраняется. Платежи идут из наличных. Вклады учитываются как требования к банку. Проценты по вкладам в этом опыте нулевые.

| Контракт | Условие выдачи | Обслуживание |
| --- | --- | --- |
| Семья, машины | Один договор, заём ограничен удвоенным остатком после резервирования средств на товары первой необходимости, первый взнос по долгу в пределах 10% прошлого дохода | До 12 равных долей основного долга с округлением вверх, последняя меньше. Списание со следующего месяца |
| Завод или новый проект | До 60% резерва при выигрыше заявки. Прогнозный годовой остаток до процентов покрывает 18 первых ежемесячных платежей. В рейтинг заложены 12 месяцев процентов на начальную сумму | Во время ожидания и стройки платежей нет. Отмена возвращает банку весь аванс до возврата собственных средств. При вводе контракт переходит предприятию, первая из 24 долей платится при закрытии того же месяца |

По умолчанию годовая ставка 12%. Каждый платёж сначала покрывает проценты на остаток за месяц с округлением вверх, затем основной долг. Неоплаченные проценты не капитализируются. Пропущенная доля продлевает срок. После трёх неполных взносов подряд или при закрытии должника остаток списывается с капитала банка. После списания этот заёмщик не получает новый кредит следующие 12 месяцев. Пауза выдачи на год по параметру `freeze` не отменяет сбор платежей. По умолчанию паузы нет.

### Проверки и границы

В конце каждого месяца сверяются кассы семей, предприятий, местных фондов, банка, торговли и проектные резервы. Их сумма постоянна. Касса банка плюс остаток ссуд равны вкладам плюс капиталу. Сумма договоров совпадает с портфелем, вклады сверяются по узлам. Погашение и отмена уменьшают долг. Списание не создаёт денег. Закрытие товарных балансов отдельно сверяет продажи, переработку, потери и перевозки.

[Контроль стали](historical-control-v0-1.md) использует знакомый ряд только после расчёта. WAPE за 1912–1941 при индексе 1911 = 100 выросла с 26,29% в #41 до 56,87%. Из 24 существенных изменений совпало одно. За 1929–1932 получено +1,07% при −58,03% в ряду сравнения. Гипотеза не прошла историческую проверку. Сценарий с накоплением излишков в кассах даёт близкую глубину спада на этом интервале и WAPE около 90% за весь период. Одно совпадение не оправдывает выбор этого режима.

Модель агрегирует семьи и конечные покупки машин. Она пока не различает личное и хозяйственное использование оборудования, отраслевые группы доходов, занятость и безработицу. Сырьё поступает по прежней функции предложения. Издержки транспорта в угле учтены физически, условные сборы меняют заявки без отдельного казначейства. Одна расчётная единица, один банк, фиксированная денежная база, общий торговый посредник и порядок обхода узлов — проверяемые упрощения. Следующая проверка требует независимых бюджетов, зарплат, цен и структуры конечного использования по узлам.

<a id="en"></a>

## English

An author and developer experiment. The world-demo-01 fixture defines 19 sites, 41 routes and five goods. The run covers 372 monthly steps from January 1911 through December 1941 without the divergence. Prices, money and parameters are synthetic. Story and canon stay unchanged.

### Three quantities for one good

In the default 1912 experiment households wanted 13,453,317 kg of machinery. They could not afford 8,270,627 kg. Funded orders reached 5,182,690 kg. Of those, 298,127 kg were unavailable in the right place and month. Stores released 4,884,563 kg.

The input basket, calendar and price determine wants. Budgets limit orders. Local stock limits sales. Unaffordable demand remains in author diagnostics. Only funded final orders affect prices, procurement and reported shortages. An empty shop surrounded by penniless customers has no evidence of a lost sale. An undelivered item draws no household loan.

### Monthly circulation

1. Each site has one aggregate household sector. Opening cash defaults to 30 days of the initial basket. Families first service old debt, drawing on available prior deposits if necessary. They save 12% of remaining prior income. Current earnings become spendable next month.
2. A shopping shortfall allows withdrawal of up to one sixth of remaining prior deposits, limited by bank cash. Goods follow fixture priority. Grain and coal come before machinery. Only delivered kilograms are paid at opening prices. Unspent balances remain with households.
3. A trading cooperative pools primary supply and resale and advances industrial shipments from finite cash. Its opening float equals the network's thirty-day basket. Producers receive payment at first local use or dispatch in lot order. Receipt and resale of paid goods generate no second payment to producers.
4. Paid upkeep, production labour, construction, service and trials generate local household earnings. Materials settle through stores and trade. Project borrowing stays in escrow until procurement. Kit purchase, construction pay and working capital at commissioning are separate transactions.
5. Active firms retain a chosen share of positive profit after expenses and paid interest, 70% by default. Firms free of debt, arrears and own expansion projects also release accumulated earnings up to cash above a reserve of 320 units per kg of daily capacity plus 50,000 for expansion. Excess site funds over the opening amount also go to owners. Use `sweep=false` to disable these additional distributions.
6. Only trading cash above the initial float is distributed. Labour receives 75% weighted by primary output and baseline grain demand. The rest, additional firm distributions and bank earnings above starting capital go to owners weighted by baseline grain demand. Ordinary plant dividends stay local. This approximates dispersed ownership. A trading loss also preserves total network cash.

### Bank and risk

One bank starts with 4 million equity. Lending requires deposits. Origination leaves at least 20% of deposits in cash and caps loans at 80% of deposits and four times equity. Deposit outflows or capital losses can eliminate new lending capacity. Existing claims persist. Cash settles payments. Deposits are claims on the bank and pay no interest in this experiment.

| Contract | Origination | Servicing |
| --- | --- | --- |
| Household machinery | One contract, capped at twice remaining funds after reserving essentials. First scheduled payment within 10% of prior income | Up to 12 principal slices rounded up with a smaller final remainder. Collection starts next month |
| Plant or entry | Up to 60% of escrow at award. Annual surplus before interest covers 18 times the first monthly payment. Ranking charges twelve months of interest on original principal | No payments while waiting or building. Cancellation repays the advance before refunding owner cash. The commissioned firm takes the loan and pays the first of 24 slices that month |

The annual rate defaults to 12%. Payments cover rounded-up monthly interest on remaining principal first, then principal. Unpaid interest does not compound. Missed principal extends the term. Three consecutive incomplete instalments or closure write off remaining principal against bank equity. The borrower then loses access for the next twelve months. An optional one-year `freeze` halts new lending while collections continue. It is off by default.

### Checks and limits

Cash held by households, plants, site funds, the bank and the trader plus escrow remains constant each month. Bank cash plus loans equals deposits plus equity. Outstanding contracts reconcile to the loan book. Site balances reconcile to deposits. Repayment and cancellation reduce debt. Write-offs create no cash. Independent material accounts cover sales, transformation, losses and transit.

The [steel check](historical-control-v0-1.md) uses familiar observations only after simulation. With 1911 = 100, WAPE over 1912–1941 rises from 26.29% in #41 to 56.87%. One of 24 material moves matches. Over 1929–1932 the run yields +1.07% against −58.03% observed. The hypothesis fails historical validation. Keeping surplus in tills gives a similar decline in that interval but around 90% WAPE overall. One match cannot justify selecting that mode.

The model pools households and final machinery purchases. It has no separation of personal and business equipment use, income classes, employment or unemployment. Primary supply follows the previous rule. Transport coal is physical, while levies affect orders without a separate treasury. A single unit of account, one bank, fixed monetary base, shared trading intermediary and site iteration order are assumptions to test. The next comparison needs independent budgets, wages, prices and final-use composition by site.
