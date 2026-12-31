---
id: "PRODUCT-VIDEO-GAME-017"
title: "Экономические агенты, занятость и миграция / Economic agents, employment and migration"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-LABOUR, PRODUCT-VIDEO-GAME-016 v0.1.0, PRODUCT-VIDEO-GAME-015 v0.1.0, GAME-SIMULATION-001 v0.3.0, GAME-TRANSITIONS-001 v0.1.4, SRC-IISI-1983"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, реализация, тесты и перевод / design, programming, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Где семья найдёт заработок? / Where will the family earn a living?

[Русский](#ru) · [English](#en) · [Запуск и результаты / Run and results](../prototypes/simulation/README.md) · [Наём / Hiring](../prototypes/simulation/labour.js) · [Платежи / Payments](../prototypes/simulation/circuit.js) · [Тесты / Tests](../prototypes/simulation/labour.test.js) · [Денежный оборот / Circulation](demand-v0-1.md) · [База / Base #42](https://github.com/alexanderyashin/48-24/tree/b214d56c26aabeac15b706f6286d8fd0a0bcbd04)

<a id="ru"></a>

## Русский

Авторский эксперимент на условной сети world-demo-01. В 19 узлах сохраняем 41 маршрут, пять товаров и один месячный расчёт с января 1911 по декабрь 1941 года без развилки. Проверяем, может ли потеря заработка изменить выпуск через расходы семьи, а сведения о вакансии изменить население другого узла. Все параметры ниже предложены для проверки. Исторический ряд стали читается только после прогона. Канон не меняется.

### Кто принимает решения

Одна запись объединяет 100 семей с одним потенциальным работником и двумя иждивенцами в каждой. Ключ задают место происхождения, роль и порядковый номер. Адрес меняется отдельно. За группой сохраняются наличные, вклад, долг, запрет на новый кредит, срок поиска и число поездок. В сохранение входят действующие договоры, объявления в пути и текущие поездки. Годовые итоги и журналы событий остаются у автора.

Число групп в узле равно удвоенной исходной суточной потребности в зерне в тоннах с округлением, минимум восемь. Это способ задать масштаб теста. Начальные деньги узла из #42 делятся пропорционально весам. Норма накопления умножается на коэффициент роли с потолком 100%. Заказы на машины распределяются по отдельному весу. Зерно и уголь зависят от числа живущих здесь семей.

| Роль | Группы | Источник дохода | Деньги | Накопление | Машины |
| --- | ---: | --- | ---: | ---: | ---: |
| Рабочие | 223 | Оклад и сдельный заработок завода либо доля местных работ | 3 | 0,5 | 1 |
| Сельские производители | 206 | Доля кооперативного дохода | 4 | 0,8 | 6 |
| Служащие | 67 | Обслуживание и учёт | 5 | 1 | 2 |
| Предприниматели | 31 | Доля прибыли местных заводов и торговли | 9 | 1,5 | 12 |
| Владельцы капитала | 29 | Распределённые излишки и доход банка | 12 | 2 | 4 |

На рынке найма участвуют рабочие. Производители, служащие и предприниматели пока постоянно заняты, даже при нулевой выплате. Владельцы капитала, иждивенцы и пассажиры исключены из рабочей силы. Безработный здесь — местный рабочий без места. Считаем и тех, кто отклонил ставку. Длительный поиск в отчёте начинается с шести месяцев. Время в пути приостанавливает счётчик. При найме срок обнуляется.

### Как проходит месяц

1. Прибывают пассажиры и сообщения. Банк обслуживает долг даже во время поездки. Семьи откладывают часть предыдущего дохода. Текущая выручка семьи идёт на покупки со следующего месяца.
2. Завод оценивает загрузку по прошлой цене и серии убытков. Желаемые бригады — мощность в кг/сут × загрузка / 1 000 с округлением вверх. Свободные деньги после старых обязательств и постоянных затрат ограничивают число ставок. За бригаду металлург предлагает 14 500, машиностроитель 16 500 условных единиц с поправкой на сценарий и местный индекс. Вакансии поднимают индекс на пять пунктов, избыток рабочих снижает на три, границы 75–160.
3. Торговля и погрузка набирают людей по прошлым покупкам и заявкам на отправку. Их объявленная доля дохода ориентируется на прошлые выплаты. Фактический заработок зависит от остатка кооператива. Первыми нанимают предлагающие больше. При равной ставке внутри предприятия преимущество у прежней бригады, затем у дольше ищущих. Минимум за месяц снижается с 20% стоимости зерна и угля на группу до 10% по два пункта за месяц поиска. Это условная граница согласия на гарантированную часть дохода.
4. Завод платит оклад, а фактический выпуск даёт сдельную доплату. Бригада обеспечивает до 1 000 кг/сут. Простой, ремонт, нехватка сырья и денег дополнительно ограничивают выпуск. На отправку доступно 20 т на исходную группу плюс 300 т на дополнительную бригаду погрузки за месяц. При оценке расширения учитываем свободных рабочих и занятых в торговле. При наличии входящего пути и жилья можно планировать ещё одну внешнюю бригаду. До её найма выпуск остаётся ограниченным.
5. После местного найма и до покупок семьи без места выбирают поездку по доставленным объявлениям. Списание проезда пополняет кассу перевозок в общем торговом расчёте. Покупки делят дефицитный товар пропорционально оплаченным возможностям каждой группы. При закрытии завода оставшиеся бригады теряют работу в конце месяца. Неплатёжеспособное предприятие может прекратить наём раньше закрытия.

### Как переезжают

По входящему пути без авиации в обратную сторону отправляется объявление о лучшей незакрытой ставке. Срок почты увеличивается на дополнительные полные месячные шаги маршрута. Есть только одна попытка выехать по этому объявлению в месяц получения. Одно место могут одновременно рекламировать соседям. Работодатель никому его не резервирует.

По умолчанию после двух месяцев поиска нужны прочитанное сообщение, открытый по сезону прямой путь, допустимая граница, свободное жильё и деньги. Стоимость поездки группы равна 1 500 плюс километры с поправкой тарифа. После вычета трети цены проезда месячная ставка должна покрывать минимум семьи по месту отправления. Семья может снять вклад в пределах наличности банка. Идут сначала более высокие предложения и более долгие поиски.

За месяц дорога пропускает одну группу в заданном направлении. Жильё занимают с покупки билета. Дорога занимает число дней по маршруту, делённое на 30 с округлением вверх, минимум месяц. Пассажиры не покупают местные товары и не получают зарплату. По прибытии участвуют в общем найме. При закрытии каждого месяца сверяем деньги, договоры, людей, рабочие места и материалы.

### Что видно в расчёте

Группа `lehavre/worker/10` работала на I5 до марта 1911 года. В апреле исчез заработок. В мае после двух месяцев поиска группа заплатила 2 155 за путь в Рур с частичным снятием вклада. В июне I3 принял её на работу. Группа `shanghai/worker/1` в апреле приехала в Кобе и сразу места не получила. Группа `rio/worker/8` переехала дважды. Поэтому 4 500 выездов в пересчёте на людей соответствуют 4 200 разным людям.

В январе 1911 года остаются 2 400 вакансий. В декабре их уже нет. С 1912 года в базовом опыте не остаётся незанятых ставок после местного найма. Бесплатный билет или расширение запаса жилья до 100% отдельно не возвращают поток. При половинном окладе часть рабочих отклоняет предложения, и переезды продолжаются до 1929 года. В этом варианте плохие условия порождают в том числе повторные и безуспешные поездки.

Сталь воспроизводится хуже #42. В этой сети сжимаются занятость, покупки и загрузка. У каждого узла всего один вид доступного наёмного труда. Нет изменения численности по возрасту, сезонной сельской занятости, перехода между профессиями, строительства жилья, расходов в пути, помощи родных, отдельных региональных банков и местных прав на переселение. Требуется раздельно проверить структуру населения, доли оплаты труда и физический спрос по наблюдениям. По стали нельзя подтвердить или опровергнуть безработицу.

<a id="en"></a>

## English

This author experiment uses world-demo-01, a synthetic network of 19 sites, 41 routes and five goods. One calendar runs monthly from January 1911 through December 1941 without divergence. Can lost earnings change output via family purchases? Can news of a job change the population of another site? Parameters below are hypotheses for testing. Historical steel observations enter after the run. Canon is unchanged.

### Who makes decisions

Each record represents 100 families with one potential earner and two dependants each. The key combines origin, role and sequence number. Residence changes independently. Cash, savings, loan, credit ban, search duration and trip count follow the group. Saves include current contracts, outstanding notices and journeys. Annual aggregates and event logs are author diagnostics.

A site starts with twice its daily grain demand in tonnes, rounded to whole groups with a minimum of eight. This sets the scale of the test. Weights split the same opening cash as #42. Role multipliers adjust the saving rate up to 100%. Machinery orders have their own weights. Grain and coal needs follow resident family counts.

| Role | Groups | Income source | Cash | Saving | Machinery |
| --- | ---: | --- | ---: | ---: | ---: |
| Workers | 223 | Plant base and piece pay or a share of local work | 3 | 0.5 | 1 |
| Farmers | 206 | Cooperative receipts | 4 | 0.8 | 6 |
| Clerks | 67 | Services and accounts | 5 | 1 | 2 |
| Entrepreneurs | 31 | Local plant and trade profits | 9 | 1.5 | 12 |
| Capital owners | 29 | Distributed surpluses and bank earnings | 12 | 2 | 4 |

Workers compete for jobs. Farmers, clerks and entrepreneurs remain occupied even when payouts are zero. Owners, dependants and passengers are outside the labour force. A resident worker without a job counts as unemployed, including those declining an offer. The long-term reporting threshold is six months. Travel pauses the search counter. Hiring resets it.

### Monthly sequence

1. Passengers and messages arrive. The bank collects payments even in transit. Families save part of past income. Current earnings enter the next month's shopping budget.
2. Plants estimate load using the previous price and loss streak. Desired crews equal kg/day capacity times load divided by 1,000, rounded up. Cash after arrears and fixed expenses limits offers. A steel crew costs 14,500 and a machinery crew 16,500 synthetic units before scenario and site adjustments. Vacancies raise the local index by five points, excess labour lowers it by three. Bounds are 75–160.
3. Trade and handling recruit against previous sales and shipment requests. Their quoted share reflects past receipts. Actual pay depends on cooperative proceeds. Higher offers go first. Within a bid, incumbents get priority followed by the longest search. The minimum starts at 20% of a group's monthly grain and fuel basket and falls by two points per search month to 10%. This is an experimental acceptance threshold for base pay.
4. Plants pay base wages and later piece rates on realised output. A crew supports up to 1,000 kg/day. Maintenance, idle time, inputs and cash can bind further. Monthly dispatch capacity is 20 t per initial group plus 300 t per extra handling crew. An expansion considers idle and trade workers and may plan one additional outside crew if housing and an inbound route exist. Production still requires an actual hire.
5. After local matching and before shopping, jobless families can act on delivered offers. Fares go to the common trade account. Scarce stock is shared in proportion to funded orders. Plant closure releases any remaining crews at month end. Insolvent plants can shed workers before closure.

### Moving

An incoming non-air link carries a notice back to the origin at the best unfilled wage. Mail delay includes any additional travel steps beyond one month. Each notice permits one departure attempt upon receipt. Multiple neighbours can hear about the same opening. Nobody has a guaranteed job.

By default, two search months, a read notice, a seasonally open direct route, a permitted border, housing and cash are required. The group fare is 1,500 plus distance in km, scaled by the fare setting. Monthly pay net of one third of the fare must cover the origin reservation wage. Deposits are available up to bank liquidity. Higher bids and longer searches go first.

One group per directed route can leave each month. Buying a ticket reserves housing. Travel takes route days divided by 30 rounded up, at least one month. Travellers neither buy locally nor draw wages. On arrival they join regular matching. Monthly checks reconcile cash, contracts, people, jobs and materials.

### Reading the results

Group `lehavre/worker/10` worked at I5 through March 1911. Its earnings vanished in April. In May after two months of search the group paid 2,155 to reach the Ruhr, drawing on deposits. I3 hired it in June. Group `shanghai/worker/1` reached Kobe in April without securing an immediate job. Group `rio/worker/8` moved twice. This gives 4,500 person-moves for 4,200 distinct people across all groups.

January 1911 ends with 2,400 vacancies. December has none. From 1912 the default run leaves no vacancies after local matching. Free travel or a 100% housing buffer alone fails to restart migration. Halving base pay leads to rejected offers and continued moves through 1929, including repeated journeys and failures.

The steel fit deteriorates relative to #42. Employment, purchases and utilisation shrink. Each site has a single hired labour category. The model omits ageing, vital events, seasonal farm work, occupational changes, housing construction, travel consumption, family support, regional banks and local settlement rights. Population, wage shares and physical demand need separate empirical checks. Steel alone cannot validate unemployment.
