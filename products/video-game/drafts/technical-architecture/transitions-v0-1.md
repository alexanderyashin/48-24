---
id: "PRODUCT-VIDEO-GAME-009"
title: "Переходы между уровнями и расчёт 1911–1941 / Transitions between levels and the 1911–1941 run"
status: "draft"
version: "0.1.2"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN029"]
supersedes: []
source: "SRC-AY-CONTROL, SRC-AY-IDENTITY, SRC-AY-TRANSITIONS, PRODUCT-VIDEO-GAME-003 v0.1.4, PRODUCT-VIDEO-GAME-008 v0.1.2, GAME-TRANSITIONS-001 v0.1.1, material-1911-v1 · world-demo-01"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, код, сценарные допущения, проверки и перевод / architecture, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Как получить частный случай из общего потока / Resolving one case from a flow

[Русский](#ru) · [English](#en) · [Пять ступеней / Five levels](observer-v0-1.md) · [Макрорежим / Macro mode](world-simulation-v0-1.md) · [Опыт / Trial](../prototypes/transitions/README.md)

<a id="ru"></a>

## Русский

**Что должно оказаться перед наблюдателем сейчас?** Из месячного итога «здесь прошло 30 составов» это узнать невозможно. Все тридцать могли пройти до его пробуждения. Те же тридцать могли пройти после. Чтобы решить, что он встретит, достаточно сохранить различие между этими вариантами ровно в той мере, в какой оно уже имело последствия.

### Три вида сведений

| Что есть у симулятора | Что делать при повышении детализации |
| --- | --- |
| Зафиксированный факт. Владелец, исполненный заказ, повреждение, ранее наблюдавшийся состав | Сохранить идентичность и ограничение, пока от них зависит результат. Сообщение о событии подтверждает существование сообщения. Оно может быть ложным |
| Взаимозаменяемые единицы внутри потока. Известны участок, интервал, количество, тип, объём и условия | Выбрать совместимое распределение незаданных деталей. Повторный взгляд в том же мире даёт тот же результат |
| Сведения, для которых нет ни опоры, ни принятой модели | Оставить неизвестными. В авторском расчёте показать, какое различие нужно добавить или какое допущение выбрать |

У конкретного объекта может быть постоянная личность без положения в пространстве. Судно находится в собственности фирмы и должно вернуться из ремонта в четверг. Оба факта совместимы с отсутствием траектории. И наоборот, у увиденного встречного состава может быть длина и скорость, пока его владелец наблюдателю неизвестен.

### Переход на текущий момент

1. **Определить вопрос.** Место на сети, время или интервал, признак и требуемая [ступень](observer-v0-1.md#ru). При смене внимания перепроверяются только изменившиеся связи. Во время авторского прогона без героя обычный потребитель результата — следующий экономический процесс.
2. **Найти потоки.** Выбрать по индексу участка и признака записи, пересекающие время наблюдения. Отсутствие подходящих записей означает пустоту только при известной полноте покрытия.
3. **Выполнить ограничения.** Зафиксированные участники занимают соответствующие места внутри количества группы. Недоступные ресурсы исключены её условиями. Рассогласование требует разделить группу или уточнить данные. Если свидетель видел состав на предыдущей станции, его нельзя одновременно выделить на двух несовместимых путях.
4. **Достроить только необходимое.** Из оставшихся возможностей выбрать один совместимый вариант, устойчивый по ключу мира, потока и месту в нём. Время запроса выбирает интервал для чтения. Число запросов и их порядок не участвуют в выборе варианта. Если объект в интервал не попадает, сцена вполне может остаться пустой.
5. **Свернуть.** Чтение оставляет экономику прежней. Для действия выделить участника из общего объёма, применить действие один раз и вернуть его в прежнюю группу или в другую с новыми условиями. Мелкие состояния освободить. Сохранять только фактические следы и ещё действующие исключения.

Переход возможен сразу между любыми двумя ступенями. Для поддержания сцены на ступени 4 действуют её собственные локальные законы. При повторном раскрытии обязательны последствия прошлого взаимодействия. За пропущенные годы не требуется создавать биографии всех участников.

### Минимальная реализация

Для одного места контакта заданы окно [начало, конец), число N, масса M в кг, длительность контакта, постоянное смещение и отдельные явные привязки. Проба делит окно на N равных целочисленных интервалов. Остаток минут свободен. В каждом интервале помещается один контакт. Привязка явно задаёт момент и идентификатор. В свободном интервале момент задаётся формулой по смещению и порядковому номеру. Анонимный номер обозначает долю отправки. Личность машины из него не следует.

Для запроса на одну минуту достаточно деления с округлением вниз, затем одной проверки границ контакта. Масса одной доли равна целой части M/N, первым M mod N долям добавляется по килограмму. Поэтому раскрытие одной доли не требует обхода остальных. В тесте на миллион долей проверена одна. Для широкого окна работа пропорциональна числу пересечённых интервалов плюс поиск подходящих групп.

Это специально выбранная простая гипотеза о ритме потока. Она подходит для проверки переходов. Для групп с очередями, пачками отправок, запретами по времени или несколькими связанными участками потребуется другая модель размещения. Сейчас противоречивая привязка вызывает отказ. Для последовательных рейсов одного судна [реестр объектов](identity-v0-1.md) проверяет стыковку портов и занятость. Построение полного расписания и перестройка связанных назначений при задержке остаются открытыми задачами.

### Что нельзя потерять при свёртке

| Процесс | Достаточная для поставленного вопроса запись | Когда группу разделить |
| --- | --- | --- |
| Владение транспортом | Владелец, тип, линия, число, доступная мощность, состояние износа, срок ремонта, налоговая база | Одинаковый тоннаж принадлежит разным плательщикам или часть парка простаивает |
| Сырьё и производство | Площадка, товар, свободный и занятый запас, рецепт, мощность, выпуск и срок | Две партии поступают на разные заводы либо в разные сроки |
| Торговля | Товар, местное предложение, заявки, ожидаемые поставки, цена и дата | Дефицит одного узла скрыт избытком другого. Страновая цена годится для сводки, но снабжение проверяется по месту |
| Климат, границы, союзы | Период действия, затронутые узлы и связи, доступные мощности, сборы и членство | Меняется доступность пути, плательщик или ставка. Переход территории не перемещает её запасы |

Признак нужен тогда, когда две одинаковые после свёртки ситуации требуют разных следующих решений или дают разные существенные итоги. Например, средний износ не позволит узнать, сколько судов встанет в ремонт завтра. Достаточно групп по сроку ремонта. Индивидуальные машинные журналы для этой задачи избыточны.

### Два масштаба проверки

Для материальной части действует равенство **остаток в группе + выделено + перенесено = исходная масса** в момент разделения. По завершении обработки у каждой доли один получатель. Равенство проверяется также для количества. Для модели OC существенны совпадение следующего состояния и доступных действий при одинаковом воздействии, а также последствия на всём выбранном горизонте. Совпадения итоговой суммы за 30 лет недостаточно.

[Прогон 1911–1941](../prototypes/transitions/README.md) сравнивает все 360 месячных срезов и сохраняемое состояние на 1 января 1941 года. При 359 раскрытиях без вмешательства они совпали. Задержка одной партии на месяц уменьшила мартовскую поставку руды на 19 606 кг и увеличила апрельскую на столько же. Запас позволил сохранить мартовский выпуск стали. Схождение поздних итогов не отменяет мартовского различия.

Границы здесь задаются сценарием. Индекс цены и правила вступления в союзы — проверочные допущения. Политические решения, биржевые сделки, климатическая модель и переход от сети узлов к геометрии политической карты требуют самостоятельных предметных моделей. Опыт проверяет механизм связи между ними и не устанавливает историю мира.

[Исторический контроль](historical-control-v0-1.md) использует ещё 12 месяцев того же кода. Сохранение баланса при смене масштаба и совпадение с измеренной историей проверяются раздельно.

<a id="en"></a>

## English

**What should be present when the observer looks?** A monthly count of 30 passing trains cannot answer this. All thirty could have passed before the observer woke. The same thirty could have passed afterwards. The engine needs to preserve the distinction to the extent that it already had consequences.

### Three kinds of information

| What the simulation has | What refinement does |
| --- | --- |
| An established fact. An owner, an executed order, damage or a previously observed train | Retain identity and constraints while they affect results. A report establishes that a report exists. It can be false |
| Interchangeable units within a flow of known section, time window, count, type, quantity and terms | Choose a compatible distribution for unspecified details. Repeated observation in the same world gives the same answer |
| No anchor or adopted model | Leave the value unknown. Tell authors which distinction or assumption is missing |

An object can have lasting identity without a position. A company owns a vessel due back from repair on Thursday. Both facts are compatible with no trajectory. Conversely, an approaching train can have length and speed while its owner remains unknown to the observer.

### Resolving the present moment

1. **Define the question.** A network location, time or interval, property and required [level](observer-v0-1.md#en). A change of attention affects only the changed connections. In an author run without a character, the next economic process is a typical consumer.
2. **Find flows.** Use the section and property index to select records overlapping the observation. No match implies absence only under known complete coverage.
3. **Apply constraints.** Known participants occupy places within the group count. Its terms exclude unavailable resources. Inconsistency requires splitting the group or refining the data. A train observed at a previous station cannot simultaneously be assigned to incompatible paths.
4. **Complete only the required part.** Choose an admissible placement stable by world, flow and rank. Query time selects an interval. Query count and order never affect placement. A scene can be empty.
5. **Fold back.** Reading preserves economic state. For an action, withdraw the member from its group, apply the action once and return the member to the same group or another with changed terms. Release fine state. Retain actual traces and outstanding exceptions.

Any two levels can be connected directly. A level 4 scene uses its own local laws while active. Reopening respects consequences of earlier interactions. Skipped years need no private biographies for all participants.

### Minimal implementation

For one contact location the trial takes a half-open time window, count N, mass M in kg, contact duration, stable phase and sparse explicit anchors. Divide the window into N equal integer cells. Any trailing minutes remain free. Each cell contains one contact. An anchor sets its time and identifier. An unpinned time follows from the phase and rank. An anonymous rank identifies a share of the dispatch without identifying a permanent vehicle.

A one-minute query takes one floor division and a check of the contact boundaries. Each member gets floor(M/N) kg, with one extra kilogram for the first M mod N members. Resolving one share requires no scan of its peers. A test with one million shares inspected one candidate. A wider window costs work proportional to the overlapping cells plus candidate group lookup.

This is a simple timing hypothesis for testing transitions. Queues, bursts, blackout periods and linked sections would require another placement model. The implementation rejects conflicting pins. For consecutive legs of one vessel the [object registry](identity-v0-1.md) checks matching ports and occupancy. Full timetabling and reassignment after a delay remain open.

### Distinctions to keep

| Process | Sufficient record for the question | When to split |
| --- | --- | --- |
| Transport ownership | Owner, type, line, count, available capacity, wear class, repair deadline and tax base | Equal tonnage belongs to different taxpayers or some capacity is unavailable |
| Materials and production | Site, product, free and committed stock, recipe, capacity, output and deadline | Deliveries have different recipients or due dates |
| Trade | Product, local supply, orders, inbound stock, price and date | A local shortage is concealed by surplus elsewhere. A national summary cannot determine local availability |
| Climate, borders and alliances | Effective period, affected nodes and links, capacities, levies and membership | Route access, taxpayer or rate changes. A territory changing hands does not move its stock |

Keep a distinction if two situations that would fold to the same summary need different next decisions or produce different significant results. Mean wear cannot tell how many vessels enter repair tomorrow. Groups by repair deadline suffice without individual engine logs.

### Two checks at different scales

At extraction, **pooled + held + deferred = initial mass**. Each share goes to a single destination on settlement. Count must also balance. For OC the relevant criteria include equal next states and admissible actions under equal inputs, together with the consequences throughout the chosen horizon. A matching thirty-year total alone is insufficient.

The [1911–1941 run](../prototypes/transitions/README.md) compares 360 monthly snapshots and the state saved on 1 January 1941. All matched after 359 non-intervening refinements. A one-month delay reduced March ore receipts by 19,606 kg and increased April receipts by the same amount. Inventory sustained March steel output. Later convergence does not erase the March difference.

Borders are scenario inputs. The price index and membership rules are trial assumptions. Political decisions, exchange trading, a climate model and the geographic boundaries of a political map require separate domain models. This experiment tests connections between processes and establishes no world history.

The [historical check](historical-control-v0-1.md) runs another 12 months with the same code. Conservation under changes of resolution and agreement with historical observations are assessed separately.
