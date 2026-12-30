---
id: "PRODUCT-VIDEO-GAME-002"
title: "48/24 · Жизнь в непрерывном мире / Life in a continuous world"
status: "draft"
version: "0.1.1"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN012", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-OBSERVER, SRC-AY-LIVING · Концепция, переданная Александром Яшиным, и его уточнения / Concept supplied by Alexander Yashin and his design directions"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · развитие примеров, редактура и рабочий перевод / example development, editing and draft translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# 48/24 · Жизнь в непрерывном мире / Life in a continuous world

[Русский](#ru) · [English](#en) · [Расчёт мира и OC / World simulation and OC](technical-architecture/world-simulation-v0-1.md)

<a id="ru"></a>

## Концепция компьютерной игры

**Пока вы спите, груз идёт.** Вы наняли судно три недели назад. С тех пор дважды сменился покупатель, пришло письмо от страхового общества, квартирная хозяйка потребовала денег, а вы всё ещё не знаете, успеет ли судно к сроку. Сегодня у вас свободный вечер. Потратить его на поездку к пристани или поверить последней телеграмме?

Игрок проживает жизнь человека в работающей цивилизации. Жанр определяется тем, чем занят персонаж. Мир продолжает меняться, когда человек закрывает контору, уходит из города или теряет возможность влиять на события. За три недели рейса он успеет прожить три недели собственной жизни.

**Статус.** Это черновик для обсуждения соавторами. Александр предложил рассмотреть общее научное ядро и макрорежим. По его указанию маклерская контора остаётся примером. Профессия героя, первый прототип, камера по умолчанию, движок и порядок производства открыты. Варианты сцен и испытаний ниже развивают исходный замысел.

### Один человек в одном месте

В партии у игрока один персонаж. Перечень профессий ниже показывает разные возможные биографии. У приказчика, машиниста и капитана остаётся собственная воля. Поручение капитану не даёт возможности видеть его глазами или действовать его руками.

Чтобы застать судно, нужно купить билет, добраться до вокзала, сесть в поезд, доехать до станции, дойти до порта, дождаться судна и получить допуск на борт. Можно опоздать на поезд или разминуться с судном. Между станциями герой находится в вагоне. У него есть при себе только то, что он взял с собой или получил по пути.

[Архитектура наблюдения и доступа](technical-architecture/oc-simulator-v0-1.md) · [Проба «Четыре порта»](prototypes/four-ports/README.md)

### Чем занят игрок

| Действие | Как в это играть | Что останется в мире |
| --- | --- | --- |
| Торговать или управлять заводом | Экономическая стратегия. Сравнить предложения, связать закупку с кредитом, найти сырьё, смену и транспорт | Деньги заняты, склад зарезервирован, другому заказу может не хватить топлива |
| Разбирать почту, расследовать происшествие, вести переговоры на приёме | Текстовый квест, детектив, социальная ролевая игра. Сопоставить свидетельства, выбрать адресата и формулировку, проверить алиби | Подписанное письмо, свидетели, доверие и сведения у конкретных людей |
| Жить на жалованье | Снимать жильё, есть, отдыхать, ходить на свидания, играть в карты, делать ставки на спорт | Расходы, долги, знакомства, усталость и время до работы |
| Разойтись с уличной компанией, драться или выйти на дуэль | Переговоры, бегство, рукопашная схватка или стрельба от первого лица | Травма, потерянный кошелёк, показания, пропущенная встреча |
| Лететь на дирижабле | Пассажир исследует замкнутое пространство, член экипажа ведёт судно с учётом погоды и топлива | Меняется время прибытия людей, почты и груза этого же рейса |
| Командовать полком или возглавлять ведомство | Тактика и большая стратегия. Распределять людей и имущество через приказы | Исполнители получают распоряжения, занимают пути и расходуют запасы |

У каждой деятельности своя глубина. Можно провести целую игровую сессию за одним торговым столом. Можно годами оставаться врачом или машинистом. Игроку не приходится по очереди проходить все жанры ради доступа к следующему.

### Как решение возвращается к человеку

Игрок замечает потребность или возможность, собирает доступные сведения, принимает обязательство, действует сам либо поручает дело другому. Пока распоряжение в пути, он занимается другими делами. Позже приходит ответ или обнаруживается последствие. Иногда результат приходится восстанавливать по косвенным признакам. Успевать всюду невозможно, поэтому отказ от дела тоже меняет ход событий.

**Один пример из Петербурга.** У маклера есть стол, часы, сейф, карта, газета, книга сделок и две стопки писем.

1. Торг за зерно длится несколько часов. Один покупатель готов заплатить сразу, если ему уступят в цене. Другой даёт больше, но требует поставки к определённому дню. Кредит нужен ещё и для второй сделки. Маклер выбирает срок и принимает риск.
2. Утром приходит телеграмма о том, что баржа села на мель. Взять срочную замену, договориться об отсрочке или заплатить за проверку? Маклер даёт агенту поручение купить другую партию. Агент исполнит его вечером, если раньше не получит отмену.
3. На набережной маклер узнаёт свою баржу на буксире. Она снова на ходу. Сохранился ли груз, он с берега не видит. Пока отмена ещё может дойти вовремя, он успеет либо добежать до телеграфа, либо расспросить капитана.
4. На Думской к нему пристают трое. Отдать кошелёк, бежать или драться? Он выигрывает драку, но городовой задерживает его для показаний. Срок отмены проходит.
5. Утром агент подтверждает вторую покупку. Если первое зерно цело, придётся срочно найти ещё одного покупателя или договариваться с банком. Если груз испорчен, задержка могла спасти сделку.

Уличная компания могла ничего не знать о зерне. Две независимые истории связал один вечер. Ещё утром маклер мог поручить приказчику проверить в порту состояние груза и покупать замену только после подтверждения ущерба. Ни драка, ни разорение не обязательны.

### Что знает персонаж

Для каждого важного сообщения различаем событие, момент наблюдения, отправку, доставку и прочтение. Баржа могла сняться с мели ещё до того, как маклер распечатал правдивое извещение о посадке. В конторе раз в день наносят на карту сведения, поступившие именно туда. Кораблики на листе неподвижны. Конторская карта остаётся в конторе.

В поезде можно купить газету и не прочесть её, проспать радиосводку или на оборудованной станции заплатить за телеграмму. Выпуск газеты, покупка, чтение и ручная отметка на карманной карте — четыре отдельных события. Новость известна после чтения, бумага меняется только от нанесённой пометки. Личная встреча на пристани тоже требует присутствия и наблюдения.

Письму нужны адресат и перевозчик, телеграмме нужны линия и оператор. Газета, осведомитель, сеть корреспондентов, разведка и доступ к ведомственной отчётности приобретают самостоятельную ценность. Почтовый служащий, журналист и следователь узнают о том же событии каждый своим путём.

### Рост через делегирование и макрорежим

Сначала у человека есть собственные руки и один рабочий день. Часы позволяют точнее назначать встречи, извозчик экономит дорогу, посыльный отвозит письмо, пока хозяин занят. Секретарь разбирает почту. Приказчик вправе заключить сделку в пределах поручения. Затем появляются контора, представительства, управляющие, банк или государственная должность. У каждого исполнителя свои сведения, способности, интересы и пределы полномочий.

Макрорежим даёт возможность за тем же столом принимать решения для целого предприятия, региона или страны. Владелец может потребовать книги своей фирмы и изучить их, когда их принесут. Министр получает отчёты разных дат и может потребовать проверку. Уменьшая масштаб карты, игрок сохраняет те же полномочия и доступ к сведениям.

Предположим, ведомство даёт руднику приоритет на перевозку. Распоряжение доходит до начальника дороги. Тот снимает вагоны с другого заказа. На станции остаются ящики с оборудованием. Через неделю министерство получает отчёт о срыве выпуска на заводе. В обратную сторону десятки местных отказов меняют доступную мощность дороги. Можно проследить, какое решение повлияло на историю, сколько оно стоило и кто заплатил. Насколько далеко отдельная партия вправе отойти от линии эпоса, предстоит решить.

Центральный вопрос 48/24 можно проверить на последствиях собственных поступков. Если игрок сорвал поставку, завод может встать. А может найти другого поставщика. Тогда изменятся цена, получатель прибыли или судьба конкурента. Устойчивость большой исторической линии должна объясняться тем, кто и за чей счёт сумел заменить выпавшее звено.

### Время, пространство и производство

Удар занимает доли секунды, драка минуты, торг часы, рейс недели, стройка годы. У всех процессов общий календарь. Открытая книга сделок не останавливает движение судов. Передача денег, приказа или груза меняет одно и то же состояние во всех представлениях. Смена детализации происходит внутри расчёта. Положение героя меняется только в ходе его собственной поездки или перемещения.

Масштаб времени 1:1 стоит испытать буквально. Три недели составляют 504 часа. Если мир замирает при выходе, при двух часах игры в день рейс займёт 252 дня. Если он идёт непрерывно, нужна возможность оставлять полномочия, пределы расходов и инструкции на случай отсутствия. Для одиночной игры можно проверить общее ускорение до оговорённого события с прерыванием по доступному герою сигналу. Режим сна персонажа, пауза игрока и закрытие приложения требуют отдельных решений.

Возможный путь разработки начинается с карты и потоков, затем добавляет собственность, договоры, переписку и персонажей. Одна доступная изнутри локация даёт закрытый квест. Связанные интерьеры и улицы позволяют выйти в город, добавить физическое взаимодействие, бой от первого лица и открытый мир. Управление организациями можно испытывать на карте ещё до появления улиц. Общие карточки объектов и исходники для видео пригодятся при подготовке игровых моделей. Для них отдельно проверяются масштаб, коллизии, взаимодействия и импорт.

### Что проверить до выбора первого прототипа

- Интересна ли одна профессия на протяжении полной сессии? Меняют ли новые сведения решение, даже если игрок ни разу не покинул комнату?
- Можно ли изменить исход через другую деятельность без специально написанной связи между двумя заданиями?
- Можно ли по документам и личным наблюдениям восстановить причину проигрыша? Даёт ли поручение реальное преимущество при следующей попытке?
- Когда герой уходит из конторы, сохраняются ли местонахождение груза, обязательства и сроки? Какова цена расчёта при росте мира?

Проверить эти механики можно в конторе, в экспедиции или на станции. Для выбора нужны сравнимые пробы. [Техническое приложение](technical-architecture/world-simulation-v0-1.md) разбирает границы макрорасчёта на действующей модели зерновых запасов.

<a id="en"></a>

## Video game concept

**While you sleep, the cargo keeps moving.** Three weeks ago you chartered a vessel. Since then the buyer has changed twice, the insurer has written to you and your landlady has asked for her money. You still do not know whether the vessel will arrive on time. You have the evening free. Go down to the wharf or trust the last telegram?

The player lives one person's life in a working civilisation. What the character does determines the genre. The world keeps changing when the character closes the office, leaves town or loses the power to intervene. A three-week voyage leaves three weeks in which to live a life.

**Status.** A draft for the coauthors to discuss. Alexander suggested exploring a shared scientific simulation core and a macro mode. At his request the brokerage remains an example. The character's profession, first prototype, default camera, engine and production order remain open. The scenes and tests below develop the initial idea.

### One person in one place

A playthrough follows one character. The careers below describe possible lives. Clerks, train drivers and captains retain their own agency. Sending a captain instructions gives the player neither the captain’s eyes nor control of the captain’s actions.

To meet a vessel, buy a ticket, reach the station, board the train, travel to the destination, walk to the port, wait for the vessel and secure permission to board. The traveller can miss the train or the vessel. Between stations the character is inside the carriage with only what they carried or acquired along the way.

[Observation and access architecture](technical-architecture/oc-simulator-v0-1.md#en) · [Four ports experiment](prototypes/four-ports/README.md)

### What the player does

| Activity | How it plays | What persists |
| --- | --- | --- |
| Trade or run a factory | Economic strategy. Compare offers, arrange credit for a purchase, secure materials, a shift crew and transport | Cash is tied up, storage is booked and another order may run short of fuel |
| Read mail, investigate an incident or negotiate at a reception | Text adventure, detective work and social role-playing. Compare accounts, choose a recipient and wording, check an alibi | A signed letter, witnesses, trust and knowledge held by particular people |
| Live on a salary | Rent a room, eat, rest, go on dates, play cards or bet on sport | Expenses, debts, acquaintances, fatigue and time left before work |
| Talk your way out of trouble, fight or face a duel | Negotiation, flight, hand-to-hand combat or first-person shooting | An injury, a lost wallet, a witness statement, a missed appointment |
| Travel by airship | A passenger explores a confined space. A crew member navigates with weather and fuel in mind | A revised arrival time for the people, mail and freight aboard that flight |
| Command a regiment or head a ministry | Tactics and grand strategy. Allocate people and resources through orders | Subordinates receive instructions, occupy routes and consume supplies |

Each activity has room for mastery. One trading desk can occupy a whole session. A player may spend years as a doctor or locomotive driver. No prescribed tour of genres is required.

### How a decision comes back to the player

The player notices a need or an opportunity, gathers what information is available, makes a commitment and acts or delegates. While the order travels, life goes on. A reply arrives later or a consequence surfaces, sometimes visible only through indirect evidence. Time is scarce, so passing up an opportunity also changes what follows.

**One example in St Petersburg.** A broker has a desk, a clock, a safe, a map, a newspaper, a ledger and two piles of letters.

1. Negotiating a grain price takes several hours. One buyer pays cash at a discount. Another pays more for delivery by a fixed date. The broker also needs credit for a second deal. He accepts the deadline and the risk.
2. A morning telegram reports that the barge has run aground. Buy replacement grain, negotiate an extension or pay to check the report? The broker instructs an agent to buy another lot. The agent will execute that evening unless a cancellation arrives first.
3. On the embankment the broker recognises his barge under tow. It is moving again. He cannot tell from shore whether the cargo survived. He has time to reach the telegraph office or to question the skipper before the cancellation deadline.
4. Three men confront him on Dumskaya Street. Hand over his wallet, run or fight? He wins the fight, but a constable keeps him to take a statement. The deadline passes.
5. The agent confirms the second purchase the next morning. If the first cargo survived, the broker must quickly find another buyer or negotiate with the bank. If the grain spoiled, the delay may have saved the deal.

The men in the street may know nothing about grain. Two independent stories shared one evening. Earlier delegation could have changed the outcome. That morning the broker could have instructed a clerk to check with the port and buy replacement grain only upon confirmation of damage. Both the fight and bankruptcy are avoidable.

### What the character knows

For each important message, distinguish the event, observation, dispatch, delivery and reading. The barge may have floated free before the broker opened an accurate report of the grounding. The office prepares a static map once a day from reports received there. The ships on the sheet stay put. The map stays at the office.

A traveller can buy a paper without reading it, sleep through the radio bulletin or pay for a telegram at an equipped station. Publication, purchase, reading and marking a pocket map are four separate events. Reading conveys the news. Only a deliberate mark changes the paper. A first-hand sighting at the wharf requires presence and observation.

A letter needs a recipient and a carrier. A telegram needs a line and an operator. Newspapers, informants, correspondents, intelligence work and access to official reports acquire value. A postal clerk, a reporter and an investigator each learn about the same event through different channels.

### Progression through delegation and macro mode

At first, a person has two hands and one working day. A watch makes appointments more precise, a cab saves travel time and a messenger delivers a letter while the employer is busy. A secretary sorts mail. A clerk can close a deal within a mandate. Later come offices, representatives, managers, a bank or a public post. Each agent has their own information, abilities, interests and limits of authority.

At the same desk, macro mode allows strategic play at the scale of a business, region or country. An owner can request the books and study them once delivered. A minister receives reports of different dates and can order an inspection. When the player zooms out, authority and access to information stay the same.

Suppose a ministry gives a mine transport priority. The instruction reaches a railway manager who diverts wagons from another order. Crates of equipment sit idle at the station. A week later, the ministry sees a factory miss its production target. In the other direction, dozens of local refusals change the railway's available capacity. Players can trace which decision changed history, how much it cost and who paid. How far an individual playthrough may diverge from the epic remains open.

Players can explore the central question of 48/24 through the consequences of their actions. A factory may stop when a player disrupts a delivery. It may also find another supplier, changing the price, the beneficiary or the fate of a competitor. If the wider course of history holds, players should be able to trace who replaced the missing link and at whose expense.

### Time, space and production

A blow takes a fraction of a second, a fight minutes, trading hours, a voyage weeks and construction years. All processes share a calendar. Ships keep moving while the ledger is open. Transferring funds, sending an order or handing over cargo affects a single state across all views. Changes in simulation detail are internal. The character changes location only through movement and travel.

A literal 1:1 clock deserves a trial. Three weeks is 504 hours. If the world stops on exit, at two hours of play a day the voyage takes 252 days. If it runs continuously, players need ways to leave mandates, spending limits and standing instructions. In single-player, test advancing the whole world to an agreed event, interrupted by a signal the character can receive. Character sleep, pausing play and closing the application require separate decisions.

One possible development path begins with the map and flows, then adds ownership, contracts, correspondence and characters. One accessible interior supports a contained adventure. Linked interiors and streets open up the city, physical interaction, first-person combat and an open world. Organisational play can be tested on a map before streets exist. Shared object records and video production sources can inform game assets. Scale, collision, interactions and import need separate checks.

### What to test before choosing the first prototype

- Does one profession hold attention for a full session? Can fresh information change a decision even if the player never leaves the room?
- Can an unrelated activity change the outcome without a scripted link between two quests?
- Can the player reconstruct a loss from documents and first-hand observations? Does delegation provide a tangible advantage on a second attempt?
- When the character leaves the office, do cargo locations, commitments and deadlines persist? How does simulation cost grow with the world?

An office, expedition or station could all serve as examples. Comparable trials should inform the choice. The [technical note](technical-architecture/world-simulation-v0-1.md#en) explores the limits of macro simulation with the existing grain model.

## Паспорт адаптации / Adaptation record

| Поле / Field | Значение / Value |
| --- | --- |
| Продукт / Product | [PRODUCT-VIDEO-GAME-001](starting-package-v0-1.md) · Концепция / Concept PRODUCT-VIDEO-GAME-002 v0.1.1 · Александр Яшин / Alexander Yashin |
| Формат и аудитория / Format and audience | Компьютерная игра для любителей ролевых симуляций и стратегии. Документ для соавторов и разработчиков. / Video game for players drawn to role-playing simulations and strategy. This document is for coauthors and developers. |
| Общая основа / Shared baseline | [48/24 · 4d7e192](https://github.com/alexanderyashin/48-24/tree/4d7e1927902aa37f8f9b5bf83c62a5fb38a3034a) · Рабочий срез после #28. Утверждённой версии игрового канона и согласованных отклонений пока нет. / Working snapshot after #28. No approved game canon baseline or agreed departures yet. |
| Зависимости / Dependencies | [SPOT 0.1](../../../world/world-bible/drafts/spot-0-1-import.md) · CAN001, CAN011, CAN012, CAN013 отмечены в источнике как консенсус, CAN029 в совместной разработке. [Статусы](../../../studio/registers/decisions.csv) сохранены. / Source consensus for CAN001, CAN011, CAN012 and CAN013, joint development for CAN029. Source statuses preserved. |
| Открытые вопросы / Open questions | [DIV001, DIV002, GAP021, GAP028, GAP031, GAP040, GAP045](../../../studio/registers/open-questions.csv) · Формат, аудитория, воздушный транспорт, владение, торговля, снабжение и быт. Дата начала игры не задана. / Format, audience, air transport, ownership, trade, supply and daily life. No game start date selected. |
| Комплект и проверка / Package and review | Черновики и изолированная проба поездки. Выбор первой производственной версии, приёмка авторами и выпуск открыты. / Drafts and an isolated journey experiment. Production scope, coauthor acceptance and release are pending. |
