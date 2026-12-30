---
id: "PRODUCT-VIDEO-GAME-006"
title: "Такты единого симулятора / Simulation cadence"
status: "draft"
version: "0.1.3"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-PORT-GROUPS, SRC-AY-CONE, SRC-AY-INQUIRY, SRC-AY-CLOCK, PRODUCT-VIDEO-GAME-004 v0.1.7, PRODUCT-VIDEO-GAME-005 v0.1.0, GAME-CLOCK-001 v0.1.1"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Такты единого симулятора / Simulation cadence

[Русский](#ru) · [English](#en) · [Единый симулятор / Unified simulator](oc-simulator-v0-1.md) · [Передача сведений / Communication](information-v0-1.md) · [Такты порта / Port experiment](../prototypes/clock/README.md)

<a id="ru"></a>

## Русский

**У мира одно время. У каждого процесса свой следующий повод для расчёта.** Дальний переход может занимать три недели без единого промежуточного вызова и без положения судна на реке. За это время человек успеет сменить работу. Архив за эти три недели может вообще не получить ни одного сигнала.

Тактом здесь называем обработку изменений в конкретном процессе. Время идёт и между тактами. Частота кадров, частота регистрации в порту и периодичность выпуска карт независимы.

### Чему требуются часы

| Состояние | Что остаётся между обращениями | Что возобновляет расчёт |
| --- | --- | --- |
| Здание, закрытая книга, запас без расхода | Последнее состояние | Адресованное воздействие. Для чтения достаточно открыть доступный экземпляр |
| Дальний переход | Исход между портами или объём по датам, потери, обязательства | Приёмка, срок или адресный запрос. Координата на участке отсутствует |
| Участок с кинематикой | Положение и время отсчёта, закон движения, граница его применимости | Подход, пересечение, изменение условий или доступное наблюдение. Положение вычисляется на требуемый момент |
| Убывание запаса при известном расходе | Остаток, скорость расхода, срок исчерпания | Поставка, новый режим или достижение порога. Даже дальний завод может встать в полдень |
| Независимые приходы | Упорядоченные подходы и граница уже обработанной части | Ближайшая непустая регистрация, обязательство или вмешательство |
| Контакт в сцене | Участники, положение, текущие действия | Следующее различимое взаимодействие. Мелкий шаг ограничен участниками сцены |
| Сообщение в пути | Экземпляр, канал, адресат, следующий участок | Доставка, утрата, смена маршрута. Тишина сама по себе не сообщает причину |

Сроки тоже могут менять мир. Если договор допускает претензию после трёх суток просрочки, о сроке помнит сторона договора. Архив её бумаг по ночам договоры не перечитывает. Если возникла опасность пожара, рассчитывается соответствующий процесс. Поражённый архив получает конкретное воздействие.

### Как выбрать ближайший такт

1. Определить обычную точность по текущим действиям, действующим обязательствам и взаимодействиям. Одна лишь доступность канала связи не меняет частоту. [Звонок в порт](inquiry-v0-1.md#ru) уточняет только зависимости поручения, которое дошло до исполнителя. Удалённый пост без интереса для сюжета может вести суточную ведомость. Связанный с делом участок требует более частых решений. Доступный причал требует расчёта до ближайшего действия. Один посетитель не повышает частоту расчёта всей губернии.
2. У каждого действующего основания свой срок или требуемый шаг. Брать самый ранний из непустой обработки, конца применимости расчёта, возможного взаимодействия и обязательного действия. При отсутствии оснований оставить процесс без назначенного такта. Входящий сигнал может прервать ожидание.
3. В срок обработать только наступившие изменения. На дальнем плане обычный приход, запись, закрытие ведомости и отправка могут быть одной автоматической процедурой. При детализации разделить её **перед первым выбором**, который может изменить исход. Писарь может ошибиться, задержать бумагу или получить запрет на отправку. Там, где эти различия важны, их требуется сохранить и вдали.
4. На повышении детализации довести состояние до текущего момента. Не менять прошлые решения, даты и уже отправленные документы. При снижении снять только завершившееся основание. Сохранить вещество, обязательства, очередь, доступные действия, носители сведений и ещё не исполненные сигналы.
5. Если условия изменились, заменить прежний срок. Отмена ожидаемого прихода в физическом расчёте не сообщает о гибели судна конторе. У неё может оставаться собственный срок ожидания.

Эти правила задают архитектуру. В пробе основания переданы явно. Визит означает, что герой уже добрался до порта и имеет доступ к регистрации. Срочная сводка заказана заранее и поручение уже находится у писаря. Выбор режима на авторском экране не посылает команду из поезда.

### Разнести работу портов по суткам

Суточная частота допускает разные часы регистрации. Каждый порт один раз получает свою минуту суток по единому времени симулятора. В его ведомость входят приходы после предыдущего срока и вплоть до текущего срока включительно. Если приход опоздал на минуту, его зарегистрируют в следующие сутки с исходным временем прихода. Пустая дата не будит порт. Для каждой очереди достаточно одного сигнала на ближайшую непустую дату.

В [опыте с портами](../prototypes/cone/README.md#ports) делим сутки на S равных частей и распределяем P портов между ними. Для порядкового номера i от нуля минута равна `floor(i × S / P) × (1440 / S)`. S делит 1440. Распределение рассчитываем при настройке и сохраняем. Новый порт можно поместить в наименее загруженную допустимую минуту без переноса чужих сроков.

Если регистрацию можно отложить, а груз нужен в 06:00, движение груза всё равно относится к 06:00. Вход, выход, регистрация и доставка выписки имеют собственные времена. Если по правилам конкретного порта до регистрации разгрузка запрещена, этот срок уже влияет на экономику. Его нельзя подбирать произвольно ради выравнивания нагрузки. В таком случае разносить можно только независимую вычислительную работу с соблюдением сроков.

При равной работе на порт пик не выше `ceil(P / S)` обработок за минуту. Число обработок за полные сутки сохраняется. В большой гавани тысячи неоднородных групп могут оказаться дороже целой сети пристаней. Для такого случая потребуется балансировка по оценке стоимости, например по числу изменившихся групп.

### Один день в порту

Три судна приходят 5 мая в 10:17, 10:43 и 16:05. В отсутствие срочного поручения получаем следующие **моменты обработки рабочей записи**.

| Условия | Б-1 | Б-2 | Б-3 | Непустые обработки | Все вызовы к 18:00 |
| --- | --- | --- | --- | ---: | ---: |
| Дальний порт | 18:00 | 18:00 | 18:00 | 1 | 1 |
| По часам | 11:00 | 11:00 | 17:00 | 2 | 3 |
| По минутам | 10:17 | 10:43 | 16:05 | 3 | 4 |
| Герой в порту с 10:30 до 11:00 | 10:30 | 10:43 | 18:00 | 3 | 4 |

Последняя строка включает вход и выход героя. В 10:30 уже можно установить приход Б-1 в 10:17. Б-2 ещё не прибыла. В 11:00 герой уходит, и порт может ждать до вечера. Если к этому часу остаётся другое основание для подробного расчёта, оно продолжает действовать.

- В 18:00 закрывается одна и та же ведомость с тремя исходными временами прихода. Порт отправляет выписку. Если действовало поручение на 10:30, первая телеграмма уходит тогда с одной строкой. Вечером уходят две оставшиеся строки.
- При исправной линии контора получает и по местному правилу сразу читает телеграммы через два часа после отправки. Лист меняют в 08:00 следующего утра при наличии новых сведений. Поступившее ровно к выпуску учитывается. Минута опоздания переносит сообщение на следующий выпуск. Обрыв линии оставляет запись в порту и старый лист в конторе.
- Время приёма пачки вычислителем служит авторской диагностике. Если для спора понадобится именно время подписи писаря, это отдельное действие мира со своим сроком и документом. Момент группового расчёта не годится в качестве подписи.

### Архив

Рабочая ведомость принадлежит порту. Сигнал `seal` с адресом, ID, временем, обозначением тома и строками передаёт закрытую копию в архив. Сигнал `addendum` оставляет датированное дополнение к существующему тому. Предыдущий снимок сохраняет своё содержимое. Повтор сигнала не создаёт вторую запись. Иное содержание под занятым ID отклоняется. Чужой адрес ничего не меняет.

У архива нет планового пробуждения. Чтение не изменяет книгу. Уведомлять контору должен отправитель по существующему каналу. Поправка к местному тому не перепечатывает старую газету, не правит доставленную телеграмму и не оставляет отметку в карманной карте героя. Очередь расчёта освобождает исполненные события. В мире остаются их последствия и сохранившиеся носители.

### Проверка свёртки по OC

Для заданных наблюдений, допустимых вмешательств и сроков сравниваем подробный и укрупнённый расчёты на **каждой границе возможного действия**. Должны совпасть доступные действия, относящиеся к ним величины, сведения у каждой стороны и уже назначенные внешние последствия. Внутренние вызовы могут различаться.

Пусть у двух барж один причал. Первая занимает его до полудня. У второй в 11:00 истекает срок разгрузки. Вечером обе разгружены. Сумма тонн совпадает даже при потере очереди и штрафа. Поэтому занятость причала и срок разбивают интервал заранее. Если затронуто одно судно, выделяем его и связанные с ним ресурсы. Остальные независимые подходы можно оставить в суточной группе.

Проба проверяет независимые подходы, пересмотр ещё не наступившего прихода, визит, поручение, регистрацию, архив и передачу сведений. Время и задержки условны. Конкуренция за один причал проверяется в [отдельной пробе](../prototypes/inquiry/README.md). Ручной выбор писаря, непрерывная физика сцены, автоматический вывод связей по всей экономике и восстановление после остановки процесса остаются открытыми. Сравнение числа вызовов не измеряет ускорение процессора. Формального доказательства или интеграции с исполняемым ядром OC и Logion нет.

<a id="en"></a>

## English

**The world has one timeline. Each process has its own next reason to run.** A distant transfer can take three weeks without an intervening engine call or any vessel position on the river. A person might change jobs in that time. An archive might receive no signals at all.

A tick handles changes in one process. Time elapses between ticks. Rendering, registration at the port and map publication have independent rates.

### What needs a clock

| State | Retained between calls | Next reason to compute |
| --- | --- | --- |
| Building, closed volume, stock with no consumption | Last state | Addressed effect. Access to an available copy suffices for reading |
| Distant leg | Port outcome or totals by date, losses, obligations | Receipt, deadline or addressed inquiry. No position on the leg |
| Leg with kinematics | Position and reference time, motion law and its limit | Approach, crossing, changed conditions or reachable observation. Evaluate position at the required time |
| Steady stock consumption | Balance, rate, depletion deadline | Supply, changed rate or threshold. A distant factory can still stop at noon |
| Independent arrivals | Ordered approaches and the end of the processed prefix | Next nonempty registration, obligation or intervention |
| Local encounter | Participants, positions and actions | Next distinguishable interaction. Fine steps are local to the participants |
| Message in transit | Copy, route, recipient and next leg | Delivery, loss or rerouting. Silence alone gives no explanation |

Deadlines can change the world. If a contract permits a claim after three days of delay, the contracting party tracks the deadline. The archive does no nightly rereading. A fire risk belongs to the relevant physical process. Affected archives receive a specific impact.

### Choosing the next tick

1. Set ordinary resolution from current actions, obligations and interactions. Mere link availability leaves the rate unchanged. [Calling the port](inquiry-v0-1.md#en) refines only dependencies of an order that reached the clerk. A distant post with no plot involvement can file daily. A shipment implicated in a decision can require more frequent attention. A reachable berth needs resolution down to the next action. One visitor need not change the rate of the entire province.
2. Each active reason has its own deadline or required step. Take the earliest nonempty routine operation, limit of the current model, possible interaction or required action. Leave a process unscheduled when none exists. An incoming signal can interrupt the wait.
3. At the deadline handle only elapsed changes. In the background, ordinary arrival, entry, closing and dispatch can run automatically together. Split the procedure **before the first consequential choice**. A clerk could make a mistake, hold a document or receive an order stopping dispatch. Preserve such distinctions at a distance whenever they matter.
4. On refinement bring the process up to the present. Preserve past decisions, dates and dispatched documents. On reduction release only the expired demand. Retain material balances, obligations, queues, enabled actions, carriers and outstanding signals.
5. Replace the forecast when conditions change. Cancelling a projected arrival in the physical model tells the office nothing about a loss. Its own deadline may remain in force.

These are design rules. The experiment supplies explicit triggers. A visit assumes the character has travelled to the port and has access to registration. The urgent request is already in the clerk's hands. Changing author settings sends no orders from a train.

### Spreading port work over the day

Daily registration permits different hours. Each port gets a fixed minute of the shared simulation day. Its return covers arrivals strictly after the previous cutoff through the current cutoff inclusive. A vessel one minute late is registered the next day with its original arrival time. Empty dates never wake a port. One pending alarm per port queue suffices for the next non-empty date.

The [port experiment](../prototypes/cone/README.md#ports) divides a day into S equal slots for P ports. For zero-based ordinal i the minute is `floor(i × S / P) × (1440 / S)` with S dividing 1440. Allocate once and retain the assignment. A new port can take the least loaded eligible minute without shifting existing deadlines.

If reporting can wait and cargo is due at 06:00, its transfer still takes effect at 06:00. Entry, exit, registration and delivery of a return have distinct times. Where unloading legally or operationally requires prior registration, the cutoff affects the economy. It cannot be changed arbitrarily for load balancing. Only independent work within its deadlines can be spread in that case.

For equal work per port the peak is at most `ceil(P / S)` registrations per minute. Total daily registrations remain unchanged. A harbour handling thousands of diverse groups may cost more than an entire network of small ports. Such cases call for balancing by estimated cost, for example the number of changed groups.

### One day in port

Three vessels arrive on 5 May at 10:17, 10:43 and 16:05. With no urgent request the **working entries are processed** as follows.

| Setting | Б-1 | Б-2 | Б-3 | Nonempty batches | All callbacks by 18:00 |
| --- | --- | --- | --- | ---: | ---: |
| Distant port | 18:00 | 18:00 | 18:00 | 1 | 1 |
| Hourly | 11:00 | 11:00 | 17:00 | 2 | 3 |
| By the minute | 10:17 | 10:43 | 16:05 | 3 | 4 |
| Visit from 10:30 to 11:00 | 10:30 | 10:43 | 18:00 | 3 | 4 |

The last row includes entering and leaving the port. At 10:30 the first arrival at 10:17 can already be established. There is no arrival for the second vessel yet. At 11:00 the visitor leaves and the port can wait until evening. Other active demands for greater detail would remain in force.

- At 18:00 all modes close an identical record with the three original arrival times. The port sends an extract. If an urgent report was due at 10:30, a telegram carrying the first entry left then. The evening telegram carries the remaining two.
- With a working line the office receives each telegram two hours after dispatch and local policy opens it immediately. New information prompts a fresh sheet at 08:00 the following morning. Delivery exactly at press time qualifies. A minute late means waiting until the next edition. A failed link leaves the record at the port and the old sheet at the office.
- Batch processing time is an author diagnostic. A dispute over a clerk's signature would require a distinct action, deadline and document. A batch timestamp cannot substitute for that signature.

### Archive

The port owns its working register. An addressed `seal` signal with an ID, time, volume and rows transfers a closed copy to the archive. An `addendum` signal appends a dated note to an existing volume. An earlier snapshot keeps its content. An exact replay adds nothing. Reusing an ID with different content fails. A different destination has no effect.

The archive has no scheduled wake. Reading leaves the book unchanged. A sender must notify the office through an available channel. A local amendment cannot reprint an old newspaper, edit a delivered telegram or mark the traveller's pocket map. The queue releases executed events. Their consequences and surviving carriers remain.

### Checking reduction against OC criteria

For declared observations, admissible interventions and deadlines, compare fine and coarse calculations at **every possible action boundary**. Enabled actions, relevant quantities, information available to each party and committed external consequences must agree. Internal callback counts can differ.

Consider two barges sharing one berth. The first occupies it until noon. The second has an unloading deadline of 11:00. Both finish by evening. Daily tonnage can match after losing the queue and the penalty. Berth occupancy and the deadline therefore split the interval in advance. Isolate the affected vessel and the resources it shares. Independent approaches can stay in the daily group.

The trial covers independent approaches, revisions to future arrivals, a visit, a standing order, registration, archiving and communication. Dates and delays are synthetic. A [separate experiment](../prototypes/inquiry/README.md) tests contention at one berth. Manual clerk decisions, continuous scene physics, automatic economy-wide dependency discovery and recovery after shutdown remain open. Callback counts do not measure processor speedup. There is no formal proof or OC or Logion runtime integration.
