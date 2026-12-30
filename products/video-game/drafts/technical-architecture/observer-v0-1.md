---
id: "PRODUCT-VIDEO-GAME-008"
title: "Световой конус героя и частота расчёта / The character’s light cone and calculation cadence"
status: "draft"
version: "0.1.2"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-LOD, SRC-AY-PORT-GROUPS, SRC-AY-LIGHTCONE, SRC-AY-CONE, PRODUCT-VIDEO-GAME-004 v0.1.8, PRODUCT-VIDEO-GAME-006 v0.1.4, PRODUCT-VIDEO-GAME-007 v0.1.1, GAME-CONE-001 v0.1.2"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Световой конус героя и пять механик расчёта / The character’s light cone and five simulation models

[Русский](#ru) · [English](#en) · [Симулятор / Simulator](oc-simulator-v0-1.md) · [Такты / Cadence](clock-v0-1.md) · [Зависимости / Dependencies](inquiry-v0-1.md) · [Опыт / Experiment](../prototypes/cone/README.md)

<a id="ru"></a>

## Русский

**Положение героя и его действия выбирают механику расчёта.** Единые часы позволяют совместить результаты разных моделей. Там, где связь с героем слабая или проходит через много посредников, мир живёт по статистике. Усложнение начинается только на участке, который герой действительно наблюдает или на который влияет.

### Пять ступеней детализации

| Ступень | Что поддерживает движок | Когда считать |
| --- | --- | --- |
| 0 · Статистика | Распределение сроков и потерь, суммарный поток товаров и судов. Отдельных судов нет | Редкими группами в разное время для разных портов. В опыте раз в сутки |
| 1 · Переход | Участок А → Б, срок, простой исход и груз. Траектории нет | На границе этапа, при пробуждении или другом внешнем сигнале |
| 2 · Проверка | Один факт об одном рейсе, например присутствие в порту | На момент реальной проверки. Повтор только по новому основанию |
| 3 · Работа участка | Текущее задание, очередь работ, начало и конец операции без отдельных движений | При смене операции или действия героя |
| 4 · Непосредственное наблюдение | Локальные участники, их движения и отдельные действия | Частыми шагами, пока герой наблюдает или действует. В пробе шаг равен минуте |

Ступени можно перескакивать. Движок реагирует на изменение связи с героем. Он снимает прежний такт, оставляет значимые последствия и получает нужное состояние на текущий момент. Подробные правила низшим ступеням не передаются. При переходе наверх пропущенные такты не воспроизводятся.

**Рабочий в Самаре.** Рейсы из Англии в Америку остаются на ступени 0. До Самары со временем может дойти изменение цены. Для этого достаточно сводного изменения поставок. Весь путь отдельных кораблей от такой связи в расчёте не возникает.

**Докер.** В своей смене у причала он работает на ступени 4. Здесь есть конкретное судно, регистрация, причал, лоцман, погрузка и выгрузка. Отвернулся к другой работе — для прежнего причала достаточно текущей операции на ступени 3. Смена закончилась, связь оборвалась — остаётся общий поток. Уже переданный груз и сделанные записи сохраняются. Соседние порты всё это время могут работать на ступени 0.

**Пассажир.** Взгляд в окно раскрывает на ступени 4 собственный состав и встречные поезда только на наблюдаемом участке. У них есть длина, голова и хвост. Во сне у пассажира остаётся поездка на ступени 1. Встречные существуют в расписании дальних переходов, в локальной сцене поездов нет. При новом взгляде из окна движок сразу создаёт положение на текущий момент по доступным опорным данным. Мировое время за время сна шло обычным ходом.

### Разовая проверка

**Герой своим действием задаёт движку, на какой момент понадобится ответ.** Представим, что баржа зашла в порт в 10:17 и вышла в 10:47. Суточный расчёт учтёт один приход и один уход. Если за весь день никому не понадобилось устанавливать присутствие именно этой баржи, движок может ни разу не вычислить её индивидуальное состояние. В частности, ему не надо обнаруживать её вход в 10:17.

Один звонок меняет дело. Служащий добрался до места в 10:20. Теперь движку нужно установить, была ли баржа в порту **в 10:20**. Для этого достаточно одного вычисления. За три минуты с момента входа, за двадцать минут с момента звонка и за шесть суток с момента отправления не требуется проигрывать пропущенные такты.

Это смысл **обратной причинности расчёта**. Потребность в ответе определяет, какие различия в предшествующем процессе вообще придётся вычислить и с каким шагом. Передача поручения, действия людей и последствия в мире идут вперёд. Если исход уже следует из материального баланса, установленных событий или устойчивого выбора для этого рейса, частота запросов его не меняет.

### Как найти баржу без координат на реке

1. У группы есть адрес на сети перевозок. Известны направление А → Б, отправление, допустимые сроки и правило потерь. У отдельного рейса есть ключ внутри группы. Положение на реке, скорость и текущее состояние можно оставить неопределёнными. Адрес не доказывает, что судно до сих пор идёт или вообще уцелело.
2. Запрос доходит до исполнителя по существующему каналу. Служащий создаёт задание на проверку конкретного признака в определённом месте и в срок, когда он сможет это сделать. Телефон в конторе, просмотр старой ведомости или потерянное поручение такой проверки не создают.
3. По порту назначения, признаку и ключу отправки движок находит одну запись группы. Известное окно возможного присутствия позволяет отбросить невозможный вариант. Пересечение окон означает лишь необходимость проверки. Отсутствие самих данных о пути оставляет ответ открытым.
4. В момент проверки движок определяет один согласованный с группой исход перехода. В этом опыте ответ положителен при `вход ≤ момент проверки < выход`. При гибели входа нет. Отсутствие в порту одинаково совместимо с задержкой, уходом и гибелью. Из него нельзя узнать причину.

### Как считать дальний порт

**Сначала выбираем простейшую достаточную математику, затем назначаем сроки её вызова.** Редко запускать подробную симуляцию каждого судна всё ещё дорого. Для однородной группы в дальнем порту хватает одной записи.

| Поле | Смысл |
| --- | --- |
| Участок, время отхода, число судов | Адрес и размер группы |
| X | Время перехода до следующего порта |
| Z | Суммарное ожидание в порту |
| Y | Обслуживание после ожидания. Полная стоянка равна Z + Y |
| Выгрузка Б, погрузка А | Товар и количество на одно судно. Для А нужен обеспеченный запас |

Отход плюс X даёт вход, вход плюс Z — начало обслуживания, ещё Y — выход. Если портовые данные уже содержат полную стоянку, второй раз добавлять Z нельзя. Удалённая модель не заводит отдельных процессов назначения причала, вызова лоцмана и работы грузчиков. Их совокупное влияние входит в Z и Y. Потери или разные сроки пути могут разделить отправку на несколько групп по [правилу перехода](inquiry-v0-1.md).

На выходе одной операцией на группу передаём Б со всех судов на склад, А из выделенного запаса на суда. Следующий участок получает время выхода и новый груз. Между границами нет промежуточных движений товара. В опыте запас закреплён за группой заранее. Дефицит на дальнем уровне можно выразить общим сокращением отгрузки. Порядок выдачи отдельных партий возникает только в местной модели.

Присутствие проверяется сравнением времени с границами даже тогда, когда судно ждёт. Вопрос о присутствии сам по себе не запускает подробную работу порта. При выделении одного судна для самостоятельного действия его долю надо исключить из группового расчёта до раздельной проводки. Простое чтение этого не требует. Сравнение группы со ста отдельными судами в тесте даёт одинаковые массы и число присутствующих до и после каждой границы.

### Граница конуса

Для планировщика единица работы — **место, объект, признак и требуемый момент**. Для склада можно так же проверять, остался ли свободный запас в определённой партии зерна. Конус вычисляется по уже действующим связям. Нет обхода всех объектов с проверкой расстояния до героя.

| Основание | Что появляется в расписании |
| --- | --- |
| Есть суточный оборот порта | Один статистический расчёт по изменившейся группе |
| Есть возможность поинтересоваться | Дополнительных заданий нет |
| Исполнитель принял поручение разово проверить присутствие | Один срок проверки. После него остаётся доставка результата |
| Исполнитель действительно дежурит | Следующий срок по частоте дежурства. После отмены или последнего срока остаются только прочие действующие задания |
| Два задания требуют один и тот же факт на одну минуту | Одно вычисление. Каждый исполнитель отдельно передаёт или удерживает своё сообщение |
| Наступил срок выгрузки, оплаты или иного обязательства | Фоновая сводка учитывает результат по простой модели |

Моменты расчёта образуют объединение сроков. Их нельзя заменять самым частым шагом на весь порт. При отмене одного задания ближайший срок определяется по оставшимся. При изменении маршрута или полномочий исполнителя нужно отменить устаревшие задания и заново определить затронутые сроки. В опыте маршрут постоянен.

### Проверка на значимые различия OC

Суточного итога достаточно для вопроса об обороте. Один и тот же итог допускает как присутствие, так и отсутствие конкретной баржи в 10:20. Поэтому сохраняем способ восстановить согласованный исход по ключу, пока это различие может понадобиться. Временное выделение рейса для чтения даёт вклад, **уже включённый** в группу. Оно не создаёт вторую поставку. После последней проверки можно забыть временный расчёт. Датированное сообщение остаётся у своего носителя.

Проверяем три условия. При добавлении наблюдения не меняются прежние ответы на те же моменты и суточный баланс. До доставки различающего сообщения герой получает одинаковые сведения при разных скрытых исходах. При отсутствии адресных заданий нет индивидуальных тактов. Это проверяемые критерии конкретной модели, без общей гарантии для произвольной экономики.

### Пределы опыта

В [опыте](../prototypes/cone/README.md) взяты один день, однородная группа, один заход и фиксированная стоянка без очереди. Нахождение в порту отличается от занятия конкретного причала в [предыдущем опыте](inquiry-v0-1.md). Наблюдатель здесь может достоверно установить присутствие в границах порта. При иных правах и источниках проверяются только доступные ему признаки.

На каждый активный ключ поставлен один ближайший сигнал. Для его выбора просматриваются действующие задания этого ключа. Адресный поиск в индексе читает одну запись группы. Запрос без ключа может потребовать весь раздел по месту и признаку. Масштабирование на крупные порты, изменение маршрутов, пропускную способность исполнителей и взаимодействие с очередями предстоит измерить. Игра и внешний движок OC здесь не соединены.

<a id="en"></a>

## English

**The character’s situation and actions select the computational model.** One clock keeps results from different models in sync. Where the connection to the character is weak or highly indirect, statistics suffice. More complex mechanics begin only in the area the character actually observes or affects.

### Five levels of detail

| Level | State maintained | When to compute |
| --- | --- | --- |
| 0 · Statistics | Duration and loss distributions, aggregate cargo and vessel flows. No individual ships | Infrequent batches staggered by port, daily in this trial |
| 1 · Passage | Leg A → B, deadline, simple outcome and cargo. No trajectory | Stage boundary, waking or another external signal |
| 2 · Check | One fact about a particular voyage, such as port presence | At inspection time. Repetition requires another active reason |
| 3 · Local work | Current assignment, sequence of jobs and operation boundaries without individual motions | When the operation or character activity changes |
| 4 · Direct observation | Local participants, their movements and individual actions | Frequent steps while observing or acting. One minute in this trial |

Levels can be skipped. When the connection changes, the engine cancels the previous tick, retains significant consequences and obtains the required state at the current time. Lower levels do not inherit detailed rules. Refinement never replays missed ticks.

**Factory worker in Samara.** Shipping from England to America stays at level 0. An eventual price change can reach Samara through aggregate supply. That connection alone creates no individual ocean voyages.

**Dockworker.** Work at the quay during the character’s shift uses level 4. There is a specific ship, registration, berth, pilot, loading and unloading. Turning to another task reduces the previous quay to its current operation at level 3. Once the shift and connection end, the port returns to aggregate traffic. Transferred goods and existing entries survive. Other ports can remain at level 0 throughout.

**Passenger.** Looking through the window brings the passenger’s own train and passing trains on that section to level 4. Each has a length, front and rear. During sleep only the journey remains at level 1. Other services retain their coarse timetable connections, with no trains in the local scene. A new look creates current positions directly from available anchors. World time has continued at its usual pace.

### One-time check

**The character’s action determines the time for which an answer is needed.** Suppose a barge enters port at 10:17 and leaves at 10:47. Daily accounting includes one entry and one exit. If nobody needs to establish the presence of that particular barge all day, the engine can avoid computing its individual state altogether. In particular it need not detect the entry at 10:17.

A single call changes this. A clerk reaches the site at 10:20. The engine now needs to establish whether the barge was in port **at 10:20**. One evaluation suffices. There is no need to replay the three minutes since entry, the twenty minutes since the call or the six days since departure.

This is **reverse causality in computation**. The requested answer determines which distinctions in the preceding process need to be evaluated and at what interval. Messages, actions and consequences in the world move forward. Changing request frequency preserves outcomes constrained by material accounts, established events or a stable choice for this voyage.

### Locating a barge without a river position

1. A group has a transport network address. The direction A → B, departure, possible durations and loss rule are available. Each voyage has a key within the group. Position, speed and current condition can remain unresolved. The address proves neither continued travel nor survival.
2. An order reaches an executor along an existing channel. The clerk schedules a specific check at the place and time it can be performed. An available telephone, consulting an old register or an undelivered order creates no such check.
3. Destination, property and dispatch key locate one group record. A known window of possible presence can rule out an impossible visit. Overlap only calls for a check. Missing route data leaves the answer open.
4. At inspection the engine resolves one passage outcome consistent with the group. Here the answer is positive when `entry ≤ inspection < exit`. A loss has no entry. Delay, departure and loss can all produce absence. The reason remains unknown to the clerk.

### Computing a distant port

**Choose the simplest sufficient mathematics first, then decide when to run it.** Even infrequent detailed simulation of every vessel can be expensive. A homogeneous group in a distant port needs one record.

| Field | Meaning |
| --- | --- |
| Leg, departure time, vessel count | Address and size of the group |
| X | Travel time to the next port |
| Z | Total waiting time in port |
| Y | Handling after the wait. Total stay is Z + Y |
| Unload B, load A | Product and quantity per vessel. A requires secured stock |

Departure plus X gives entry. Entry plus Z gives the start of handling, with exit Y later. If an input already includes the full stay, avoid adding Z twice. The distant model folds berth assignment, pilotage and dock labour into Z and Y. Losses and different durations may split a dispatch into groups under the [passage rule](inquiry-v0-1.md).

At exit one group operation hands B over to the warehouse and moves A from the group's dedicated stock onto the vessels. Exit time and the new cargo feed the next leg. There are no intermediate goods movements between boundaries. The fixture assumes stock allocated in advance. A distant shortage can reduce aggregate shipments. Only the local model needs a dispatch order for individual lots.

A time comparison establishes port presence including the wait. A presence inquiry alone requires no detailed port operations. An independent action on one vessel requires removing its share before posting a separate transaction. Reading does not. The test compares one group against a hundred individual vessels for equal masses and presence counts across the boundaries.

### Boundary of the cone

The scheduler works with **place, object, property and required time**. For a warehouse the question might be whether a specific grain lot has any unreserved stock. Active connections determine the cone. The scheduler need not measure every object's distance to the character.

| Reason | Scheduled work |
| --- | --- |
| The port handles traffic today | One statistical calculation for the changed group |
| A question could be asked | No additional work |
| A clerk accepts a one-time request | One inspection deadline. Only delivery remains afterwards |
| A clerk is actually on watch | Next deadline at the agreed interval. Cancellation or expiry leaves only the remaining jobs |
| Two tasks require the same fact at the same minute | One evaluation. Each executor independently relays or withholds the result |
| Unloading, payment or another obligation is due | The background summary accounts for the result under the simple model |

Calculation times are the union of deadlines. Applying the shortest interval to the whole port would overschedule it. Cancelling one job recomputes the next deadline from those remaining. A change of route or authority requires stale jobs to be cancelled and affected deadlines to be reconsidered. The route in the fixture is fixed.

### OC test for significant distinctions

The daily total suffices for turnover. The same total permits both presence and absence at 10:20 for a particular barge. Retain the ability to recover a consistent outcome by key while this distinction may matter. A temporary read resolves a contribution **already included** in the group. There is no second delivery. After the last check the temporary calculation can be dropped. A dated message stays with its holder.

We test three conditions. Adding an observation preserves answers at previously sampled times and the daily balance. Until a distinguishing message arrives, different hidden outcomes give the character identical information. Without addressed tasks there are no individual ticks. These are criteria for this model, with no general guarantee for arbitrary economies.

### Scope

The [experiment](../prototypes/cone/README.md) covers one day, a homogeneous group, a single visit and a fixed stay without queuing. Port presence differs from occupying a specific berth in the [preceding experiment](inquiry-v0-1.md). Here the observer can reliably determine presence within port limits. Other access rights or sources would restrict which properties can be checked.

One next alarm is scheduled per active key. Selecting it scans the active jobs for that key. Named lookup examines one group record. A query without a key may require the whole place and property bucket. Scaling to busy ports, route changes, staffing limits and interactions with queues remain to be tested. No external OC runtime is integrated.
