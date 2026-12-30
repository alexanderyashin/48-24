---
id: "PRODUCT-VIDEO-GAME-007"
title: "Адресный запрос и зависимости рейса / Addressed inquiry and voyage dependencies"
status: "draft"
version: "0.1.1"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-CONE, SRC-AY-INQUIRY, PRODUCT-VIDEO-GAME-004 v0.1.6, PRODUCT-VIDEO-GAME-005 v0.1.0, PRODUCT-VIDEO-GAME-006 v0.1.2, GAME-INQUIRY-001 v0.1.1"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / design, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Как найти нужную баржу / Finding the relevant barge

[Русский](#ru) · [English](#en) · [Симулятор / Simulator](oc-simulator-v0-1.md) · [Такты / Cadence](clock-v0-1.md) · [Сведения / Information](information-v0-1.md) · [Звонок в порт / Experiment](../prototypes/inquiry/README.md)

<a id="ru"></a>

## Русский

**Возможность позвонить в порт не создаёт работы для порта.** Звонок запускает передачу вопроса. Когда запрос доходит до исполнителя, тот выбирает доступный источник. Только необходимость установить конкретный физический признак даёт повод уточнять исход перехода.

Отсюда следуют два пути с разными направлениями. Поручение идёт вперёд от героя до исполнителя. Расчёт у исполнителя идёт от требуемого наблюдения назад к достаточным исходным данным. Обратный звонок снова идёт вперёд во времени. Только он доносит ответ до героя.

### Как выбрать зависимости

Запрос на уровне мира содержит адресата, предмет, вопрос, доступный способ ответа и срок ожидания. Для расчёта нужны однозначный рейс на данном участке, место, проверяемый признак, источник и момент проверки. Бортовой номер достаточен только внутри опыта с одной сменой и одним заходом. Если подходят два рейса, требуется уточнение.

| Что случилось | Какой расчёт требуется | Где остановиться |
| --- | --- | --- |
| Есть телефон и справочник | Никакого расчёта рейсов | Пока человек не позвонит |
| Человек попросил узнать о приходе | Передать поручение в конкретный порт | Если запрос не дошёл, порт не начинает проверку |
| Служащий получил вопрос | По местному правилу открыть последнюю доступную ведомость | Найдена строка. Сообщить содержание и дату документа |
| Строки нет | При общем вопросе сходить к причалу. При вопросе только о журнале сообщить отсутствие строки | Пустая строка не доказывает отсутствия судна |
| Служащий идёт к причалу | Выделить названный рейс на участке после последней надёжной фиксации. Учесть срок проверки | Если к осмотру прихода нет, очередь не требуется |
| Судно уже подошло к порту | Проверить занятость его причала на нужном интервале | Готовое расписание фактической занятости либо граница, за которую не может тянуться очередь |
| Служащий осмотрел причал | Зафиксировать видимое ему состояние и время, освободить лишние подробности | К телефону он несёт результат осмотра. Дальнейшее движение этот результат не правит |

Каждая предметная модель задаёт, из чего получается её выход. Ответ на вопрос о журнале зависит от экземпляра и доступа. Положение у причала зависит от подхода, правил очереди и обслуживания. Движок выбирает конкретные входы по ключам и интервалам, которые обнаружились **при исполнении**. Список всех возможных телефонных разговоров ему не нужен.

### Почему иногда приходится выделить две баржи

Для модели с одним местом у причала заранее известны назначение, самое раннее и самое позднее возможное время подхода каждого рейса и длительность обслуживания. Индекс строится по причалу и ранней границе. Разрешать случайные задержки для этого не требуется.

Пусть $u$ — верхняя граница времени освобождения причала предыдущей группой, $l_i$ и $r_i$ — границы подхода, $s_i$ — длительность обслуживания. Если $l_i \ge u$, предыдущая очередь уже не может задержать новое судно. Начинаем отдельную группу. После каждого включения обновляем безопасную оценку $u \leftarrow \max(u,r_i)+s_i$. Сюда входит возможное ожидание за другими судами.

На запрос берём группу данного причала и исключаем заведомо более поздние подходы. У оставшихся кандидатов проверяем действительные времена. В порядке прихода, при равенстве по устойчивому рангу, каждое предшествующее судно освобождает причал в $\max(t_{a},t_{f})+s_i$, где $t_a$ — время его подхода, $t_f$ — время освобождения места перед ним. Занятость длится от начала обслуживания включительно до освобождения исключительно.

Одно судно могло уйти до осмотра, успев задержать второе, а то задержало третье. Поэтому проверка только одновременного присутствия ошибочна. При длинной общей очереди может понадобиться весь связанный участок. Граница гарантирует достаточность, минимальное число кандидатов не гарантируется. Если в индекс не внесены все возможные конкуренты, безопасной свёртки нет.

### Что означает «суперпозиция»

В дальнем режиме траектории вообще нет. [Сложность модели](oc-simulator-v0-1.md#ru) выбирается по значимым последствиям. Сохраняются версия мира и участка, последний надёжно установленный физический факт, принадлежность к группе, устойчивый ранг, распределение допустимых исходов и обязательные исключения. Официальная запись в общем случае устанавливает содержание документа. Чтобы использовать её как физическую опору, требуются дополнительные основания.

На участке X → Y для отдельного рейса достаточно одного устойчивого случайного числа $u$ от нуля включительно до единицы исключительно. При $u < p$ переход заканчивается потерей и приход в Y отсутствует. Оставшийся интервал делится поровну между сроками 5, 6 и 7 суток. Гибель не создаёт координаты, точной минуты катастрофы, свидетеля или телеграммы.

Для большой группы в опыте используется приближение с фиксированными долями. Из 1 000 рейсов при риске 1 % получаются 330 приходов через пять суток, 330 через шесть, 330 через семь и 10 потерь. Округление остатка отдаёт предпочтение более ранним датам. Для одновременной отправки одинакового груза в один порт достаточно трёх дат приёмки и итога потерь. Обращение по имени использует устойчивую перестановку рангов, без обхода остальных судов и без второго розыгрыша. Эти два способа — альтернативы для разных задач. Фиксированная квота не воспроизводит дисперсию числа независимых аварий.

- Если две баржи дали один ранний и один поздний приход, два независимых броска могут дать два ранних. Выдача свободных исходов по очереди звонков тоже ошибочна. Тогда первым звонком игрок назначает раннюю баржу.
- Физически закреплённые исходы заранее занимают соответствующие доли. Противоречие с квотой требует разбора. Изменять уже разыгранный мир новым вариантом нельзя. При смене модели или состава группы нужно сохранить обязательные исходы и прежние идентификаторы.
- При выделении вычитаем единицу из её категории, при последнем освобождении возвращаем. Два одновременных обращения к одному рейсу делят одну единицу. Пересчёт по тому же ключу и на то же время даёт тот же ответ. Повторный осмотр позже может дать другой ответ.
- Если рейс уже изменил баланс груза, обязательство, движение другого судна или сохранившееся свидетельство, эти последствия обязательны. Развёртывание не проводит поставку второй раз. В пробе проверяется баланс числа рейсов по исходам. Материальный баланс из [опыта с грузом](../prototypes/four-ports/README.md#material) здесь не проводится.

### Точная граница ответа

7 мая в 10:00 герой спрашивает про Б-17. В 10:02 служащий принимает поручение. В 10:04 герой слышит обещание перезвонить. В 10:08 в ведомости на 10:00 нет строки. В 10:20 служащий осматривает причал, в 10:25 возвращается к телефону, в 10:27 герой слышит ответ.

В первом варианте мира Б-17 вышла 1 мая в 10:17. По расчёту переход занимает шесть суток, приход 7 мая в 10:17. При отдельном причале служащий её видит. При общем причале Б-18 обслуживается с 09:55 до 10:25. Служащий сообщает «В 10:20 не видел Б-17 у причала». В момент получения ответа Б-17 уже стоит там. Слова верны и успели устареть.

При риске 1 % в варианте 3 приход Б-17 назначен на 8 мая, в варианте 40 она потеряна. В обоих случаях 7 мая служащий даст тот же ответ, что и при занятом причале.

При обрыве связи герой знает только, что ответ не пришёл к согласованному сроку. Здесь служащий добросовестен. Ложь, ошибка и доверие относятся к [отдельным переходам](information-v0-1.md#ru). Время ожидания задают дорога, работа и связь. Стоимость вычисления не меняет показания, длительность поручения или доступные герою кнопки.

### Граница применения

Для OC сравниваем укрупнённое и полное исполнение на том же входе и в той же ветви мира. Важны ответ источника на момент проверки, доступное герою к каждому сроку, очереди и остатки. Внутренний объём работы может различаться. Любой фактический сигнал, в том числе от другого персонажа, и любое уже действующее обязательство могут потребовать собственного уточнения без участия героя.

Проба ограничена одной линией, одной сменой, двумя адресуемыми рейсами внутри группы и очередью без обгона. Сведения о подходах и правилах неизменны внутри варианта. Погодные поля, зависимость скорости от нагрузки и пересечения с пиратами описаны как условия для более подробной модели. В этой пробе они не реализованы. Для общего движка при изменении маршрута во время проверки потребуется повторно проверить затронутый интервал. Несколько последовательных ресурсов, взаимные блокировки, неоднозначные имена, сохранение мира между сеансами и автоматическое извлечение зависимостей из всей экономики остаются открытыми. Проверка конечной модели не даёт общего доказательства.

<a id="en"></a>

## English

**Having the means to telephone a port creates no work at that port.** A call starts transmission of a question. Upon receipt the clerk selects an accessible source. A need to establish a specific physical property can trigger a calculation of the passage outcome.

Two paths have different directions. The order travels forward from the player character to the clerk. At the clerk, calculation works backwards from the requested observation to sufficient inputs. The return call travels forward in time again. Only that call conveys the answer to the character.

### Selecting dependencies

An in-world request has an addressee, subject, question, permitted method and waiting deadline. Calculation requires an unambiguous voyage on this leg, place, property, source and observation time. A hull number suffices only within this single-shift, single-visit fixture. Two matching voyages would require clarification.

| Trigger | Work required | Stopping condition |
| --- | --- | --- |
| A phone and a directory are available | No voyage processing | Until someone calls |
| Someone asks about arrival | Route the request to the addressed port | If it never arrives the port has no task |
| A clerk gets the question | Local policy checks the latest accessible register | A matching row can be reported with the document date |
| No row | For a general question walk to the quay. For a register-only request report the missing entry | A missing row cannot prove that the vessel is absent |
| The clerk walks to the berth | Isolate the named voyage since its last reliable anchor. Use the inspection deadline | Skip the queue if there is no arrival by inspection |
| The vessel has reached the port | Resolve occupancy of its berth over the relevant interval | An adequate actual occupancy schedule or a boundary that no queue can cross |
| The clerk inspects the berth | Record what was visible and when, release unnecessary detail | The clerk carries that observation back. Later motion cannot edit it |

Each domain model declares how it obtains an output. A register question depends on a copy and access. Being alongside depends on approach, queuing rules and service. The engine selects actual inputs from keys and intervals encountered **during execution**. Enumerating possible telephone conversations is unnecessary.

### Why some inquiries require two barges

For a single berth, assignment, earliest and latest possible arrivals and service durations are available in advance. Index calls by berth and earliest bound. No individual outcomes are required for indexing.

Let $u$ bound the previous group's latest release, $l_i$ and $r_i$ bound the next arrival, and $s_i$ be its service time. If $l_i \ge u$ the previous queue cannot delay this vessel. Start a new group. After each inclusion update the conservative bound $u \leftarrow \max(u,r_i)+s_i$. It covers possible waits behind earlier vessels.

On demand, select the berth group and skip arrivals certain to be later. Resolve actual times for the remaining candidates. In arrival order, breaking ties by stable rank, each predecessor releases the berth at $\max(t_{arrival},t_{free})+s_i$. The service interval includes its start and excludes its end.

A vessel gone before inspection may have delayed a second one that delayed a third. Testing only simultaneous presence fails here. An uninterrupted queue may require its entire connected segment. The bound is conservative and does not guarantee the minimum candidate count. Safe reduction requires an index covering all possible contenders.

### Meaning of “superposition”

There is no trajectory at all in the distant model. [Model complexity](oc-simulator-v0-1.md#en) depends on which consequences matter. Retain the world and leg version, last reliable physical anchor, cohort membership, stable rank, outcome distribution and binding exceptions. An official record establishes what was written. Using it as physical evidence requires separate grounds.

For one independent X → Y leg a single stable uniform variate $u$ in the half-open unit interval suffices. If $u < p$, the leg ends in loss with no arrival at Y. Divide the remaining interval equally among 5, 6 and 7 days. A loss generates no position, precise sinking time, witness or telegram.

The group experiment uses a fixed-share approximation. With 1,000 voyages and 1% risk, 330 arrive after five days, 330 after six, 330 after seven and ten are lost. Any remainder goes to earlier dates first. A simultaneous dispatch with a common payload and destination needs only three receipt dates and a loss total. Named inquiries use a stable permutation of ranks without traversing the rest or drawing a second time. These two methods are alternatives for different tasks. A fixed quota cannot reproduce the variance of independent casualty counts.

- Suppose two vessels contributed one early and one late arrival. Independent draws might yield two early arrivals. Taking outcomes in call order would let the first call select which vessel was early.
- Already established physical outcomes consume their quotas first. An impossible quota requires investigation. Changing the world variant cannot repair a running world. Model or membership changes require preserving binding outcomes and prior identities.
- Extraction subtracts one unit from its category. Final release returns it. Concurrent probes of the same voyage share one unit. The same key and instant give the same answer. A later inspection may find a change.
- Preserve consequences already affecting cargo balances, obligations, another vessel's motion or surviving evidence. Refinement cannot deliver cargo again. This experiment balances voyage counts by outcome. The [cargo experiment](../prototypes/four-ports/README.md#material) handles material balances separately.

### Precisely what the reply says

At 10:00 on 7 May the character asks about Б-17. The order reaches the clerk at 10:02. At 10:04 the character hears a promise to call back. At 10:08 the clerk finds no entry in the 10:00 register. Inspection takes place at 10:20, the clerk returns to the telephone at 10:25 and the reply arrives at 10:27.

In variant one, Б-17 left on 1 May at 10:17 with a six-day outcome. It arrived on 7 May at 10:17. At a separate berth the clerk sees it. At a shared berth Б-18 is served from 09:55 to 10:25. The clerk reports “I did not see Б-17 at the berth at 10:20.” By the time the reply arrives Б-17 is alongside. The clerk's true statement is already out of date.

At 1% risk Б-17 is due on 8 May in variant 3 and lost in variant 40. On 7 May the clerk gives the same answer in both cases as at the busy berth.

With a broken return link the character knows only that no reply arrived by the agreed deadline. This clerk is honest. Deception, error and trust are [separate transitions](information-v0-1.md#en). Travel, work and communication determine elapsed time. Computation cost cannot change testimony, task duration or player controls.

### Scope

Under OC criteria compare coarse and full execution with identical inputs in the same world branch. Compare the source's answer at inspection, information available by each deadline, queues and balances. Internal work can differ. Actual signals from other characters and obligations already in force may require independent refinement without player input.

The trial covers one line, one shift, two addressable voyages in a cohort and a single FIFO berth per call. Approach data and rules stay fixed within a variant. Weather fields, speed under load and pirate encounters are specified for higher resolution and are outside this implementation. A route change during a check would require revalidating the affected interval. Chains of resources, deadlocks, ambiguous names, persistence across sessions and automatic discovery throughout the economy remain open. Testing a finite model gives no general proof.
