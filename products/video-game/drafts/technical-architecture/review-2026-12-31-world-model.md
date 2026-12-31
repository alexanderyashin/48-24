---
id: "PRODUCT-VIDEO-GAME-018"
title: "Проверка модели мира и экономического симулятора / World model and economic simulator review"
status: "draft"
version: "0.1.0"
owner: "ivan-konyushkov"
reviewers: ["alexanderyashin"]
updated: "2026-12-31"
canon_refs: []
supersedes: []
source: "PM-IVAN-CRITICAL-01; current main-branch technical architecture and prototype documentation, inspected 2026-12-31"
ai_assistance: "ChatGPT (GPT-6.2) · 2026-12-31 · independent architecture review and recommendations; no code or canon changes"
---

# Проверка модели мира и экономического симулятора / World model and economic simulator review

[Русский](#ru) · [English](#en) · [Обсуждение / Discussion](../../../../production/planning/drafts/project-management/sessions/2026-12-31-critical-world-model.md) · [Архитектура мира / World simulation](world-simulation-v0-1.md) · [Экономический прототип / Prototype](../prototypes/simulation/README.md)

**Статус:** независимое редакционно-техническое ревью текущего состояния main на 31.12.2026. Это не выбор игрового движка, не проверка всей кодовой базы и не подтверждение исторической точности.

<a id="ru"></a>

## Русский

### Краткий вывод

У проекта уже есть не просто идея калькулятора, а работающий набор связанных экспериментов: промышленная мощность, денежный оборот, спрос, банковский кредит, труд, миграция, семейное хозяйство и демография. Это серьёзная основа для дальнейшей разработки.

Но **сейчас это исследовательский прототип, а не достоверная модель экономики 48/24**. Сам репозиторий это признаёт. Параметры и сеть условны; историческое воспроизведение остаётся слабым; политические механизмы федерации и война ещё не моделируются. Поэтому результаты полезны для поиска противоречий и тестирования механик, но пока не могут служить доказательством того, что страна действительно могла прийти к заданному состоянию в 1941 году.

### Что уже существует

По текущим материалам main:

- Один условный мир world-demo-01: **19 узлов, 41 маршрут, пять товаров**.
- Месячный прогон на **372 шага**, с января 1911 по декабрь 1941 года.
- Эндогенное изменение промышленной мощности: открытие, расширение, ремонт, ограничение и закрытие предприятий.
- Учёт запасов, грузов в пути, производственных рецептов, потребления, топлива, потерь и местных цен.
- Отдельные модели денежных средств домохозяйств и предприятий, накоплений, долгов, кредитования и банка.
- Рынок труда, найм, безработица, объявления, миграция и пересечение границ.
- Семейное хозяйство, демография, зерно, помощь и подработки.
- Контроль материальных и денежных балансов, тесты переходов, сохранение контрольной точки и повторный запуск.
- Архитектурное разделение ядра симуляции, предметных моделей и игрового представления. Предложение использовать механики OC остаётся гипотезой интеграции; внешнее ядро не подключено. Конкретный игровой движок не выбран.

Это уже позволяет проверять локальные причинные цепочки, но ещё не описывает всю экономику, политику и войну.

### Что говорят текущие результаты

В документации интегрированного прототипа GAME-SIMULATION-001 v0.4.0 базовый опыт даёт:

| Показатель | Результат модели |
| --- | ---: |
| Население в декабре 1941 года | 205 097 |
| Рабочая сила | 55 520 |
| Занятые | 37 750 |
| Безработица | 32,01 % |
| Непокрытая доля годового минимума зерна | 2,37 % |
| WAPE по контрольному ряду стали, 1912–1941 | 83,51 % |
| Действующие предприятия к концу 1941 года | 6 |

В том же опыте за период 1911–1941 модель насчитывает 154 004 рождения и 115 707 смертей. Эти значения — **выход условной модели, а не оценки населения или демографии альтернативной России**.

Особенно важна ошибка по стали: **WAPE 83,51 %**. Это не небольшая погрешность калибровки. Документация прямо отмечает, что модель по-прежнему плохо воспроизводит историю и требует независимой проверки демографии и доступа к продовольствию. Сопоставление с одним агрегированным рядом стали — лишь диагностический тест формы динамики: география, охват, определения и абсолютный масштаб сети не соответствуют установленной исторической базе.

Балансовая проверка отвечает на вопрос «не потеряли ли мы товар или деньги внутри заданных правил?». Она не отвечает на вопрос «правильно ли заданы сами правила?».

### Сильные стороны, которые стоит сохранить

1. **Разделение исторического контроля и альтернативного сценария.** Сначала нужно уметь воспроизводить исходную историю без развилки, затем менять одно условие и объяснять разницу.
2. **Единая идентичность объектов и обязательств.** Груз, предприятие, договор, человек и сообщение не должны исчезать при смене масштаба расчёта.
3. **Балансовые инварианты.** Тонны, деньги, запасы, долги и грузы в пути должны сходиться по каждой операции и периоду.
4. **Воспроизводимость.** Версия правил, входные параметры, случайное зерно, порядок событий и контрольные точки должны позволять повторить прогон.
5. **Разделение ядра и визуализации.** Экономика не должна зависеть от того, открыт ли кадр или находится ли игрок рядом с заводом.
6. **Различие знания автора и знания персонажа.** Расчёт может знать о дефиците или приказе; персонаж узнаёт об этом только после получения сведений.

### Главные пробелы относительно разговора

| Требование мира | Состояние в текущем симуляторе | Что требуется добавить |
| --- | --- | --- |
| Парламентская республика и федеральное устройство | Не моделируются как политические агенты и институты | Парламент, федеральный центр, региональные власти, правовые полномочия и сроки решений |
| Региональная взаимозависимость | Есть маршруты, товарные потоки и условные объединения | Владение, договоры, кредитные связи, коалиции, зависимость от соседей и личные сети |
| Перераспределение центра | Нет полноценного федерального бюджета | Налоги, сборы, трансферты, целевые кредиты, субсидии, государственные заказы и межрегиональные фонды |
| Принятие и исполнение закона | Нет различия между принятием нормы и её исполнением | Состояния: принято, опубликовано, профинансировано, исполнено, обойдено, сорвано; цена и задержка каждого перехода |
| Санкции против влиятельных людей | Нет политического механизма давления на владельцев | Лицензии, доступ к рынкам и кредиту, проверки, суд, арест, конфискация и неформальное давление — с разными основаниями и последствиями |
| Война и мобилизация | Военный спрос и комплектование не входят в интегрированный прогон | Люди, транспорт, топливо, вооружение, снабжение, потери мощности, мобилизационные заказы и демобилизация |
| Технологические бассейны | Есть диффузия знаний и производственные связи, но не военное перемещение оборудования | Перемещение машин, специалистов, топлива и ремонтных возможностей между регионами |
| Механизация Столыпина | Нет модели организма, установки и её обслуживания | Живой мозг, поддерживаемые функции, энергопотребление, стоимость, надёжность, ремонт, специалисты и зависимость от снабжения |

### Что я рекомендую сделать дальше

#### 1. Зафиксировать историческую контрольную модель

Не начинать с альтернативной России. Сначала выбрать ограниченный набор исторических показателей и доказать, что модель способна хотя бы в разумных пределах воспроизводить их без вмешательства авторов.

Минимальный набор для проверки:

- добыча угля и руды, производство чугуна и стали;
- выпуск машин и ключевых промышленных товаров;
- численность населения и рабочей силы;
- заработки, цены и доступность базовой продовольственной корзины;
- железнодорожные и речные перевозки, их пропускная способность и сезонность;
- импорт, экспорт и движение капитала там, где доступны данные.

Для каждого ряда нужны единицы, территория, методика учёта, годы покрытия и источник. Нельзя сравнивать мировую выплавку стали с условной сетью российских округов и затем считать совпадение доказанной исторической калибровкой.

#### 2. Развести данные и допущения

Каждый параметр должен иметь один из явных типов:

- historical-observation — непосредственно наблюдавшиеся данные;
- derived-estimate — расчётная оценка из источников;
- author-assumption — авторское условие альтернативного мира;
- experimental-parameter — временное число для проверки механики.

У параметра должны быть единица, территория, период, источник, диапазон неопределённости и версия. Условные числа из world-demo-01 не должны незаметно превращаться в «исторические нормы».

#### 3. Добавить политико-финансовый слой федерации

Это самый важный пробел относительно созвона. Регион и центр нужно моделировать не как абстрактные уровни карты, а как самостоятельных участников с ресурсами и интересами.

Минимальные сущности:

- федеральный бюджет и бюджеты регионов;
- налоги, сборы, пошлины, займы и трансферты;
- собственники, предприятия и группы влияния;
- федеральные и региональные заказы;
- лицензии, доступ к рынкам, инфраструктуре и кредиту;
- обязательства, договоры и коалиции между регионами.

Для каждой общеимперской нормы необходимо отдельно считать юридическое принятие, финансирование, фактическое исполнение и реакцию региона. Регион может подписать документ, получить деньги, выполнить часть требований и задержать остальное. Это не бинарный переключатель «лоялен / мятежен».

#### 4. Только после этого вводить военную мобилизацию

Финляндия пока не должна становиться готовым стартовым сценарием. Сначала нужна карта и хронология. Затем военная модель может включать:

- источник личного состава и мотивацию людей;
- перемещение рекрутов и добровольцев между регионами;
- стоимость набора, снабжения и содержания;
- изъятие транспорта, топлива, машин и специалистов из гражданской экономики;
- влияние мобилизации на выпуск, цены, занятость и семейные бюджеты;
- перенос техники и ремонтных практик между технологическими бассейнами;
- обратное влияние войны на централизацию и переговорную силу регионов.

Так можно проверить, действительно ли война способна вызвать описанное в разговоре смешение технологий и временное усиление центра.

#### 5. Отдельно описать механику Столыпина

Новый ответ о живом мозге позволяет сузить модель. Не нужно моделировать перенос сознания в компьютер. Нужна система жизнеобеспечения конкретного организма и механизированного тела:

- какие функции мозга и организма сохраняются;
- что заменено и что поддерживается внешней установкой;
- источник и непрерывность энергоснабжения;
- стоимость создания, эксплуатации и ремонта;
- необходимые материалы, специалисты и инфраструктура;
- отказ, повреждение, обслуживание и зависимость от персонала.

Потеря кисти и тяжёлая травма груди должны стать частью причинной биографии, а не декоративной предысторией. При этом технология не должна нарушать физические законы или автоматически становиться массовой.

#### 6. Ввести строгие критерии приёмки

Модель можно считать полезной для мироустройства, если:

1. Один и тот же набор входов даёт воспроизводимый результат.
2. Все материальные и денежные балансы сходятся.
3. Исторический контроль проверен на нескольких независимых показателях, а не на одной стали.
4. Результат устойчив к небольшим изменениям условных параметров либо явно показывает, где он неустойчив.
5. Каждая альтернативная развилка представлена как отдельное изменение с прослеживаемыми последствиями.
6. Исторические данные, авторские гипотезы и экспериментальные числа видны раздельно.
7. Выход симулятора не объявляется каноном без отдельного решения авторов.

### Что не следует делать сейчас

- Не выбирать игровой движок только потому, что уже есть расчётный прототип.
- Не подключать внешнее ядро OC, пока не проверены интерфейс, лицензия, воспроизводимость и реальные преимущества на одном и том же тесте.
- Не строить военную кампанию в Финляндии до карты, хронологии и базового экономического контроля.
- Не подгонять коэффициенты под один исторический ряд.
- Не объявлять 32 % безработицы, 205 тыс. населения или шесть предприятий «правдой мира»: это лишь результат текущих условных входов.
- Не переносить результаты симуляции в канон автоматически.

### Очередность следующей работы

1. **Калибровка:** определить набор исторических рядов и территориальный охват модели.
2. **Федеральная экономика:** добавить бюджеты, налоги, трансферты, кредиты и региональные переговоры.
3. **Мобилизация:** связать военный спрос, миграцию, логистику и перемещение техники с гражданской экономикой.
4. **Столыпин:** оформить медицинскую и энергетическую модель его механизации.
5. **Сценарии:** только после проверки базы сравнивать альтернативные варианты и последствия для 1941 года.

Эта последовательность не означает, что все пять слоёв нужно сразу реализовать в коде. Сначала нужны спецификации и небольшие проверяемые опыты, затем интеграция.

---

<a id="en"></a>

## English

### Executive assessment

The project now has more than an idea for a calculator. It has a working set of connected experiments covering industrial capacity, money circulation, demand, bank lending, labour, migration, household economy and demography. This is a serious foundation.

However, **it is still a research prototype, not a reliable model of the 48/24 economy**. The repository says so itself. Inputs and the network are synthetic, historical reproduction remains weak, and the federation’s political mechanisms and war are not yet modelled. The results are useful for finding contradictions and testing mechanics, but they cannot yet prove that the country could reach the proposed state by 1941.

### What exists

The current main branch contains:

- One synthetic world, world-demo-01: **19 nodes, 41 routes and five goods**.
- A monthly run of **372 steps**, from January 1911 through December 1941.
- Endogenous industrial capacity: commissioning, expansion, maintenance, constraints and closure.
- Stocks, shipments in transit, production recipes, consumption, fuel, losses and local prices.
- Separate models for household and firm cash, savings, debt, credit and a bank.
- Labour-market rules, hiring, unemployment, vacancy notices, migration and border crossing.
- Household economy, demography, grain, aid and side jobs.
- Material and monetary balance checks, transition tests, checkpoints and restart support.
- An architectural separation between the simulation core, domain models and game presentation. OC integration remains a hypothesis; no external core is connected. No specific game engine has been selected.

This can test local causal chains, but it does not yet describe the entire economy, political system or war.

### What the current results say

The integrated GAME-SIMULATION-001 v0.4.0 baseline reports:

| Model output | Result |
| --- | ---: |
| Population in December 1941 | 205,097 |
| Labour force | 55,520 |
| Employed | 37,750 |
| Unemployment | 32.01% |
| Unmet share of annual minimum grain | 2.37% |
| Steel WAPE against the reference series, 1912–1941 | 83.51% |
| Active plants at the end of 1941 | 6 |

The same 1911–1941 run records 154,004 births and 115,707 deaths. These are **outputs of a synthetic model, not demographic estimates for an alternative Russia**.

The steel error is particularly important: **83.51% WAPE**. This is not a small calibration discrepancy. The documentation explicitly says the model still reproduces history poorly and requires independent validation of demography and food access. Comparison with one aggregate steel series is only a diagnostic shape check: the network’s geography, coverage, definitions and absolute scale have no established correspondence to the historical reference.

A balance check answers, “Did we lose goods or money under the rules we wrote?” It does not answer, “Did we write the right rules?”

### Strengths worth preserving

1. **Separate historical control and alternative scenario.** First reproduce the baseline without author interventions; then change one condition and explain the difference.
2. **Stable identity for objects and obligations.** Cargo, firms, contracts, people and messages must survive changes in simulation scale.
3. **Balance invariants.** Tonnes, money, stocks, debt and cargo in transit must reconcile at each operation and period.
4. **Reproducibility.** Rule versions, inputs, random seeds, event ordering and checkpoints must allow a run to be repeated.
5. **Separate core and rendering.** The economy should not depend on whether a scene is visible or the player is near a factory.
6. **Separate author knowledge from character knowledge.** The simulation may know of a shortage or order; a character learns it only after receiving information.

### Main gaps relative to the discussion

| World requirement | Current simulator state | What needs to be added |
| --- | --- | --- |
| Parliamentary republic and federal structure | Not modelled as political agents and institutions | Parliament, federal centre, regional authorities, legal powers and decision delays |
| Regional interdependence | Routes, goods flows and synthetic associations exist | Ownership, contracts, credit ties, coalitions, dependence on neighbours and personal networks |
| Central redistribution | No full federal budget | Taxes, levies, transfers, targeted loans, subsidies, public procurement and interregional funds |
| Law adoption and enforcement | No distinction between adopting a rule and enforcing it | States for adopted, published, funded, implemented, bypassed and obstructed rules, with cost and delay |
| Sanctions against influential people | No political pressure model for owners | Licences, market and credit access, inspections, courts, arrest, confiscation and informal pressure, each with distinct grounds and consequences |
| War and mobilisation | Military demand and recruitment are not part of the integrated run | People, transport, fuel, weapons, supplies, capacity loss, mobilisation orders and demobilisation |
| Technology basins | Knowledge diffusion and production links exist, but wartime equipment movement does not | Movement of machines, specialists, fuel and repair capacity between regions |
| Stolypin’s mechanisation | No body, life-support or maintenance model | Living brain, supported functions, energy use, cost, reliability, maintenance, specialists and supply dependence |

### Recommended next steps

#### 1. Establish a historical control model

Do not start with alternative Russia. First select a limited set of historical indicators and show that the model can reproduce them within reasonable bounds without author intervention.

Minimum validation set:

- Coal and ore extraction, pig iron and steel output.
- Machinery and other key industrial production.
- Population and labour force.
- Earnings, prices and access to a basic food basket.
- Rail and river freight, capacity and seasonality.
- Imports, exports and capital flows where data are available.

Each series needs units, geography, accounting method, coverage years and source. Comparing world steel output with a synthetic network of Russian districts cannot be treated as proof of historical calibration.

#### 2. Separate evidence from assumptions

Every parameter should have an explicit type:

- historical-observation — directly observed data;
- derived-estimate — an estimate calculated from sources;
- author-assumption — an alternative-world author condition;
- experimental-parameter — a temporary value for testing mechanics.

Each parameter needs units, territory, period, source, uncertainty range and version. Synthetic values in world-demo-01 must not silently become “historical norms”.

#### 3. Add a political and fiscal layer for the federation

This is the largest gap relative to the meeting. The centre and regions must be modelled as independent actors with resources and interests, not as abstract map levels.

Minimum entities:

- Federal and regional budgets.
- Taxes, excises, duties, loans and transfers.
- Owners, firms and influence groups.
- Federal and regional procurement.
- Licences, market access, infrastructure and credit.
- Obligations, contracts and regional coalitions.

For every empire-wide rule, calculate legal adoption, funding, actual implementation and regional response separately. A region may sign, receive funding, implement part of a rule and delay the rest. Loyalty is not a binary switch.

#### 4. Add military mobilisation only after that

Finland should not yet become a ready-made starting scenario. The map and chronology come first. A later military model could include:

- Recruitment sources and people’s motivations.
- Movement of recruits and volunteers between regions.
- Recruitment, supply and maintenance costs.
- Diversion of transport, fuel, machinery and specialists from civilian production.
- Effects of mobilisation on output, prices, employment and household budgets.
- Transfer of equipment and repair practices between technology basins.
- The war’s feedback on centralisation and regional bargaining power.

This would test whether war can actually cause the technological mixture and temporary strengthening of the centre described in the meeting.

#### 5. Model Stolypin’s mechanisation separately

The new answer about the living brain narrows the problem. There is no need to model consciousness uploaded to a computer. The required model is a life-support system for a specific organism and mechanised body:

- Which brain and bodily functions remain.
- What is replaced and what is sustained externally.
- Energy source and continuity of supply.
- Creation, operating and maintenance costs.
- Materials, specialists and infrastructure.
- Failure, damage, service and dependence on staff.

The lost hand and severe chest injury should be part of the causal biography, not decorative backstory. The technology must obey physical laws and must not automatically become mass-market.

#### 6. Introduce strict acceptance gates

The model becomes useful for worldbuilding when:

1. Identical inputs produce reproducible outputs.
2. All material and monetary balances reconcile.
3. Historical control is tested against several independent indicators, not steel alone.
4. Results are robust to small parameter changes or clearly expose instability.
5. Each alternative divergence is a separate, traceable change.
6. Historical data, author hypotheses and experimental values remain distinguishable.
7. Simulation output never becomes canon without a separate author decision.

### What not to do yet

- Do not select a game engine merely because a calculation prototype exists.
- Do not integrate external OC code until interface, licence, reproducibility and actual benefits have been tested against the same benchmark.
- Do not build a Finland campaign before the map, chronology and economic baseline exist.
- Do not tune coefficients to one historical series.
- Do not call 32% unemployment, a population of 205,000 or six firms “world facts”; these are outputs of the current synthetic inputs.
- Do not transfer simulation results into canon automatically.

### Recommended order of work

1. **Calibration:** define historical series and the model’s geographical coverage.
2. **Federal economy:** add budgets, taxes, transfers, credit and regional bargaining.
3. **Mobilisation:** connect military demand, migration, logistics and equipment movement to the civilian economy.
4. **Stolypin:** specify the medical and energy model for his mechanisation.
5. **Scenarios:** only after the baseline is checked, compare alternatives and consequences for 1941.

This does not mean all five layers should be coded at once. Start with specifications and small reproducible experiments, then integrate them.
