---
id: "PRODUCT-VIDEO-GAME-004"
title: "Единый симулятор 48/24 · Наблюдение и действие / Observation and action"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-OBSERVER, SRC-OC-R6, PRODUCT-VIDEO-GAME-002 and PRODUCT-VIDEO-GAME-003 v0.1.1"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, проба, проверки и перевод / architecture, experiment, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Единый симулятор 48/24 / Unified simulator

[Русский](#ru) · [English](#en) · [OC](#oc) · [Четыре порта / Four ports](../prototypes/four-ports/README.md) · [Концепция / Concept](../living-world-v0-1.md)

<a id="ru"></a>

## Один человек в одном мире

**Утром второго дня контора знает об отходе из B. У пассажира в кармане может оставаться отметка A. Баржа уже в C.** Все три утверждения совместимы. У каждого есть собственный носитель и момент времени. По листу из конторы нельзя восстанавливать текущее состояние баржи.

Александр задал границу игрового опыта. У игрока одно тело, одно местоположение и доступные там средства. Жанр меняется вместе с занятием человека. Если министр в вагоне, его должность сохраняется, а кабинет остаётся в столице. Управление страной из поезда зависит от того, кого он взял с собой, какие бумаги захватил и где можно передать распоряжение. Стратегия возникает через организацию и связь. Управление другой личностью не передаётся игроку.

### Дистанция до наблюдателя

Для каждого объекта и человека нужны как минимум три отдельных ответа.

| Вопрос | От чего зависит ответ | Баржа |
| --- | --- | --- |
| Когда человек сможет оказаться рядом? | Реальный маршрут, расписание, билет, деньги, пересадка, доступ | Вагон движется мимо порта. До остановки выйти нельзя |
| Когда он сможет что-то узнать? | Наблюдатель, канал, адрес, доступ к носителю, внимание | Телеграмма пришла на вокзал, но путешественник ещё не предъявил квитанцию |
| Когда он сможет изменить происходящее? | Полномочие, стоимость, исполнитель, время передачи и исполнения | Далёкий хозяин может успеть отменить погрузку. Человек за оградой причала может только смотреть |

Удобная мера для каждого пути — время до первого достижимого события. При отсутствии пути оно бесконечно в пределах рассматриваемого сценария. Для задач с дедлайном важна достижимость **до срока**. Два соседних объекта могут быть недоступны друг другу, а два удалённых порта связаны телеграфом. Отсутствие зрителя позволяет убрать графику. Обязательства перед складом, заводом и другими людьми по-прежнему действуют.

### Границы компонентов

| Компонент | Состояние и ответственность |
| --- | --- |
| Сценарий и календарь | Версии правил и исходных данных, дата, ветвь, внешние воздействия, порядок одновременных событий. Один журнал состоявшихся изменений на ветвь |
| Объекты и предметные модели | ID человека, судна, партии и документа, расположение и вложенность, права, запасы, процессы, очереди, договоры. Каждую величину изменяет один ответственный расчёт |
| Планировщик | Ближайшая граница применимости текущего закона движения, следующая заявка или наблюдение. Новое воздействие прерывает расчёт соответствующего объекта |
| Выбор детализации | Собирает требования активных наблюдателей, обязательств и возможных взаимодействий. Для каждой задачи выбирает достаточное представление, хранит различимые исключения |
| Средства сообщения | Порождают свидетельства с источником и датой, физически доставляют их определённому получателю. По сроку закрытия выпуска составляют неизменяемые экземпляры документов |
| Персонаж | Положение, деньги, вещи, прочитанное, увиденное, услышанное, личные записи. Получает перечень попыток, доступных отсюда. Результат попытки определяется при исполнении |
| Среда авторов | Сравнивает ветви, воспроизводит причины и проверяет укрупнение. Отдельная точка входа для разработчиков, недоступная герою |

И передача сведений, и исполнение действий занимают время.

1. Порт фиксирует отход, отправляет донесение. Оператор доставляет его по адресу. Редактор отбирает поступившие к сроку донесения. Для конторы носитель — статичный лист издания, для газеты — экземпляр тиража.
2. У человека может быть доступ к экземпляру, сам экземпляр в руках, знание его содержания или собственная копия сведений. Каждое последующее состояние требует события. Сон, покупка и течение суток не заменяют чтение. Ранее сделанная пометка переживает выход из конторы.
3. Человек отдаёт приказ, оплачивает передачу или отправляется в путь сам. На месте проверяются маршрут, наличие адресата, право и фактическая возможность исполнить действие. Отправленная команда может опоздать. О результате предстоит узнать отдельно.

**Правило интерфейса.** Два мира с одной доступной персонажу историей дают одинаковые тексты, метки, подсказки, кнопки и сигналы пробуждения. Возможность попытаться подойти к трапу зависит от того, что видел герой. Возможность подняться на борт зависит ещё и от того, осталось ли судно у причала к моменту проверки пропуска. Если судно ушло, это выясняется у трапа. Нельзя выдать этот факт исчезнувшей кнопкой ещё в вагоне.

### Переключение расчёта

Для удалённого рейса достаточно четырёх записей заходов и трёх участков. В заходе хранятся вход, очередь, доступ к причалу, партии на погрузку и выгрузку, бункеровка и выход. На участке достаточно начальной координаты вдоль пути, момента отсчёта, скорости, остатка топлива и нормы расхода. До ближайшего нарушения условий положение равно $s_0+v(t-t_0)$. Раскрытие геометрии берега или палубы для этого не требуется. Расчёт может продвинуться на несколько часов за одну операцию, сохранив полную длительность рейса в мире.

**Три независимых выбора.** Для одной баржи допустимы подробный учёт груза, одномерное движение и полное отсутствие графики. Конторская карта остаётся неподвижной при любом выборе. Достаточность нужно проверять отдельно для движения, товарного учёта, людей, связи и изображения.

**Условие сохранения различий.** До свёртки фиксируем интервал, получателей последствий, допустимые действия и существенные результаты. Включаем отложенные обязательства за границей интервала. Обозначим через $C$ сохраняемую сводку вместе с исключениями, через $E$ раскрытие, через $Q$ совместные ответы для всех объявленных задач. Требуем

$$
Q(E(C(x)))=Q(x).
$$

Для каждого допустимого воздействия $u$ и шага до ближайшей границы дополнительно требуется

$$
C(F_u(x))=G_u(C(x)).
$$

Здесь $F_u$ — подробный переход, $G_u$ — укрупнённый. Проверяем также совпадение допустимых действий и следов событий внутри шага. Две траектории могут прийти в один порт одновременно, а по дороге только одна из них встретит свидетеля. Если равенство не обеспечено, оставляем различие в исключениях, дробим участок или сохраняем подробный расчёт. Для неизвестных будущих вопросов гарантии нет.

| Момент | Действие ядра |
| --- | --- |
| До взаимодействия | Довести состояние до момента контакта, обработав более ранние события. Проверить, что контакт достижим для того же человека, с теми же вещами и правами |
| Раскрытие | Взять тот же ID, партию, обязательства, отметки и оставшиеся сроки. Раскрывать только требуемые свойства. Не восстанавливать утраченное свидетельство догадкой |
| Подробный режим | Одно состояние на всех наблюдателей. Зафиксировать новые различия, например пломбу на единице AD/13. Не повторять операцию фоновым расчётом |
| Свёртка | Снять только завершённые запросы. После последнего сверить балансы, идентичность, доступные действия и будущие события. Сохранить исключения вместе с их носителями и продолжить с того же времени |
| Изменение условий | При смене приказа или закрытии пути отменить устаревшее будущее событие по версии, сохранить уже исполненное и пересчитать затронутую часть |

Проекция сама по себе может быть необратимой. Один тоннаж не определяет, на какой единице стоит пломба. В пробе ядро хранит номер партии и отметку отдельной единицы даже после освобождения подробного массива. Обычные взаимозаменяемые единицы разворачиваются по стабильным номерам. Отдельная потеря или продажа части партии потребует дополнительных записей.

### Что измеряет проба

В одном опыте капитан остановился на два часа. При свободном причале C рейс закончился двумя часами позже. При занятом причале сократилось ожидание и срок окончания не изменился. Если смотреть только на конечную дату, во втором случае вмешательство незаметно. Если проверять возможность встречи в пути или время прибытия к рейду, различие существенно. **Вопрос о роли человека требует указать, чью судьбу и на каком отрезке мы сравниваем.**

[Проба и проверки](../prototypes/four-ports/README.md) реализуют ограниченный маршрут, локальные действия, доставку сведений и два способа счёта. Это применение критериев публичной OC. Lean и внешние исполняемые модули Logion не подключены. Совпадение для одной конечной модели не даёт общей гарантии точности.

### Граница с общей экономикой

Следующая проверка — выделить из [суточной модели](../../../../tools/maps/world/README.md) одну конкретную перевозку. В начале выделения снять её массу, топливо и бронь мощностей с агрегированного учёта и передать единственному исполнителю рейса. В суточном отчёте учитывать её как груз в пути, при приёмке вернуть на склад ровно один раз. Идентификатор события нужен для защиты от повторного зачисления. Общий склад из [опыта на Волге](world-simulation-v0-1.md#experiment) допустим лишь при доказанной для задачи взаимозаменяемости мест хранения.

Для общей реализации ещё предстоит проверить произвольные маршруты, конкуренцию за причал, ошибки и противоречия источников, сохранение и загрузку, синхронизацию случайных событий, масштаб сети и предел ожидания при раскрытии. Действия в пробе продвигают единое время дискретно. Выбор темпа реальной игры и режима при выходе открыт.

<a id="en"></a>

## One person in one world

**On the second morning the office knows of departure from B. The traveller's pocket map may still show A. The barge is already at C.** All three statements are compatible. Each has a carrier and a time. An office sheet cannot recover the current state of a barge.

Alexander defined the boundary of play. A player has one body, one location and the means available there. Genre follows activity. A minister on a train keeps the office of state while the desk stays in the capital. Governing from a carriage depends on who came along, which papers the minister brought and where instructions can be sent. Strategic play emerges through organisation and communication. The player never takes control of another person.

### Distance from the observer

Each object and person require at least three separate answers.

| Question | Dependencies | Barge example |
| --- | --- | --- |
| When can the person get close? | Actual route, timetable, ticket, funds, transfers and access | The carriage passes the port. The traveller cannot leave until a stop |
| When can the person learn something? | Witness, channel, address, access to the medium and attention | The reply has reached the station. The traveller has yet to present the receipt |
| When can the person change the outcome? | Authority, cost, agent, transmission and execution time | A distant owner may cancel loading in time. A bystander behind a fence can only watch |

A useful measure for each path is the time to its first reachable event. If there is no path this is infinite within the scenario. For a deadline, reachability **before the deadline** matters. Adjacent objects may be inaccessible to each other while distant ports share a telegraph connection. An absent viewer allows rendering to stop. Obligations to a warehouse, factory or other people persist.

### Component boundaries

| Component | State and responsibility |
| --- | --- |
| Scenario and clock | Rule and data versions, date, branch, external inputs and ordering of simultaneous events. One history of committed changes per branch |
| Entities and domain models | Person, vessel, lot and document IDs, location and containment, rights, stocks, processes, queues and contracts. One calculation owns each quantity |
| Scheduler | Next limit of validity of a motion law, request or observation. A new intervention interrupts the affected object's calculation |
| Resolution selection | Combines active observers' needs, obligations and possible interactions. Chooses a sufficient representation per task and retains distinct exceptions |
| Communications | Generates dated, attributed reports and delivers them to specified recipients. Creates immutable document editions at publication cutoffs |
| Character | Location, money, possessions, things read, seen and heard, private notes. Receives the attempts available here. The outcome is decided at execution |
| Author environment | Compares branches, reconstructs causes and checks aggregation. A separate developer entry point outside the character's reach |

Communications and actions both take time.

1. A port records a departure and sends a report. An operator delivers it to an address. An editor selects reports received by the cutoff. The office gets a static sheet and the reader a particular copy of the newspaper.
2. Having access to a copy, holding it, knowing its contents and having personal notes are distinct states reached by events. Sleep, purchase and the passage of a day convey no automatic knowledge of the text. A pencil mark survives leaving the office.
3. The person issues an order, pays for transmission or travels in person. Route, recipient, authority and feasibility are checked where execution occurs. An order may arrive too late. Its outcome must be learned separately.

**Interface rule.** Two worlds with identical histories accessible to the character produce identical text, marks, hints, buttons and wake-up signals. A previous sighting allows an attempt to reach the gangway. Actual boarding also depends on the vessel still being alongside when the pass is checked. If the vessel has left, the traveller learns that at the gangway. A disappearing button in the carriage would leak the fact.

### Changing computational resolution

A distant voyage needs four port calls and three legs. A call records arrival, queue, berth access, consignments to load and unload, bunkering and departure. A leg needs an initial route coordinate, reference time, speed, fuel stock and consumption rate. Until those conditions change, position is $s_0+v(t-t_0)$. Shore and deck geometry can stay dormant. A single calculation can span several hours while preserving the full elapsed voyage time.

**Independent choices.** One vessel can have detailed cargo accounts, one-dimensional motion and no graphics. The office map stays still in all three cases. Assess movement, goods, people, communications and rendering separately.

**Preserving distinctions.** Before reducing detail, declare the interval, recipients of consequences, admissible actions and required outputs. Include pending obligations beyond the interval. Let $C$ denote the saved aggregate plus exceptions, $E$ its expansion and $Q$ the joint answers for all declared tasks. Require

$$
Q(E(C(x)))=Q(x).
$$

For every admissible input $u$ and step to the next boundary also require

$$
C(F_u(x))=G_u(C(x)).
$$

Here $F_u$ is the detailed transition and $G_u$ the aggregate transition. Check enabled actions and event traces within the step as well. Two vessels can arrive at the same time while only one passes a witness en route. If equivalence is uncertain, keep an exception, split the interval or retain detailed computation. Unknown future questions have no prior guarantee.

| Boundary | Core operation |
| --- | --- |
| Before interaction | Advance to contact, processing earlier events. Check reachability for the same person with the same possessions and rights |
| Expansion | Reuse IDs, consignments, commitments, marks and outstanding deadlines. Expand only what is needed. Never invent missing evidence |
| Detailed operation | One state shared by all observers. Record new distinctions, such as a seal on unit AD/13. Suppress duplicate background processing |
| Reduction | Release only completed requests. After the last one, reconcile balances, identities, available actions and pending events. Keep exceptions with their carriers and continue at the same time |
| Changed conditions | A revised order or route closure invalidates obsolete future events by version. Preserve committed history and recompute the affected portion |

A projection can be irreversible. Tonnage alone cannot identify a sealed unit. In the experiment the lot ID and the individual seal survive disposal of the detailed array. Interchangeable units expand using stable numbers. Loss or sale of part of a lot would require more records.

### What the experiment measures

In one comparison a captain stopped for two hours. With a free berth at C, completion moved back two hours. With an occupied berth, waiting decreased and completion stayed the same. The second intervention disappears from a report of completion time alone. An encounter en route or arrival at the roadstead still differs. **Assessing individual agency requires specifying whose outcome we compare and over what interval.**

The [experiment and tests](../prototypes/four-ports/README.md) implement a limited route, local actions, delayed information and two calculation methods. They apply public OC criteria. No Lean or external Logion runtime is integrated. Agreement on one finite model carries no general accuracy guarantee.

### Boundary with the shared economy

The next test is to extract one shipment from the [daily model](../../../../tools/maps/world/README.md). Transfer its mass, fuel and capacity reservations from aggregate control to a single voyage executor. The daily report should include it in transit and credit it to the receiving warehouse exactly once on acceptance. Use an event ID to prevent duplicate credits. The shared warehouse in the [Volga experiment](world-simulation-v0-1.md#experiment) requires demonstrated interchangeability of storage locations for the task.

Further work covers arbitrary routes, competition for berths, conflicting or erroneous reports, save and restore, random event synchronisation, network scale and expansion latency. Actions in the experiment advance a shared clock in discrete steps. The live game's pace and offline policy remain open.

<a id="oc"></a>

## Основание и границы / Basis and scope

[48/24 · #28 · 4d7e192](https://github.com/alexanderyashin/48-24/tree/4d7e1927902aa37f8f9b5bf83c62a5fb38a3034a) · [PRODUCT-VIDEO-GAME-003](world-simulation-v0-1.md#oc) · Alexander Yashin, Ontology of Continua, kernel-r6, 2026-10-11.

| Формальный источник / Formal source | Применение в 48/24 / Application to 48/24 |
| --- | --- |
| [StableProjectionWorldModel](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/packages/oc_minimal_obligation_spine/OCMinimalObligationSpine/StableProjectionWorldModel.lean#L62-L149) | Совместимость наблюдений с одним миром и единственность восстановления требуют разных проверок. / Compatibility with one world and uniqueness of reconstruction require separate checks. |
| [ObservableDemandPressure](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/packages/oc_minimal_obligation_spine/OCMinimalObligationSpine/ObservableDemandPressure.lean#L9-L104) | Правило допустимости слияния последствий для получателя задаётся до выбора способа хранения. / Fix the recipient's rule for merging effects before choosing a representation. |
| [Stitching](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/packages/oc_projection_causality_identity/OCProjectionCausalityIdentity/Stitching.lean#L29-L139) | Станция с двумя несвязанными платформами может дать ложную пересадку в укрупнённой сети. Требуется непрерывный путь одного человека. Расписание и билеты проверяются отдельно. / Merging disconnected platforms into one station can create a false transfer. Require a continuous path for the same person, then check timetables and tickets separately. |
| [MultiTaskOpticJoin, DynamicObservationQuotient, OpenDiscreteDynamics](world-simulation-v0-1.md#oc) | Совместные различия, согласованность детерминированного шага и баланс открытой системы. / Joint distinctions, consistency of a deterministic step and open-system balance. |

Привязка этих результатов к персонажам, документам и расписанию — проектное предложение. Используются открытые формулировки и собственная реализация примера. Решения по канону, научная калибровка и утверждение игрового движка остаются открытыми.

The mapping to characters, documents and schedules is a design proposal using public statements and an original implementation of the example. Canon decisions, scientific calibration and engine selection remain open.
