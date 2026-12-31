---
id: "PRODUCT-VIDEO-GAME-010"
title: "Идентичность объектов и рост хозяйственной сети / Object identity and economic network growth"
status: "draft"
version: "0.1.1"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN029"]
supersedes: []
source: "SRC-AY-PROPOSALS, SRC-AY-IDENTITY, PRODUCT-VIDEO-GAME-009 v0.1.1, PRODUCT-VIDEO-GAME-008 v0.1.2, GAME-IDENTITY-001 v0.1.0"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, код, сценарные допущения, проверки и перевод / architecture, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Идентичность объектов и рост хозяйственной сети / Object identity and economic network growth

[Русский](#ru) · [English](#en) · [Переходы / Transitions](transitions-v0-1.md) · [Световой конус / Observer cone](observer-v0-1.md) · [Опыт / Trial](../prototypes/identity/README.md)

<a id="ru"></a>

## Русский

**Два района выпускают по семь единиц стали. Можно ли считать их одинаковыми?** В первом один завод мощностью семь. Во втором два по четыре. Завтра приходит восьмой заказ. При достаточном снабжении второй район может принять его сразу. Первому придётся изменить производство, найти поставщика или отказаться. Даже при равной мощности решение о вложении зависит от того, на чьём счёте остались деньги.

### Что переживает свёртку

В терминах OC проверяем, какие различия нужны для следующего действия. Сначала задаём объект, вопрос, допустимые воздействия и горизонт. Для прогноза налога нужно знать плательщика. Для поставки иногда достаточно массы и срока. Для предъявления претензии к конкретному перевозчику потребуется сохранить отдельную связь. Повышение детализации не даёт права придумывать такую связь задним числом.

| Что изменилось | Что продолжает существовать | Что записать |
| --- | --- | --- |
| Увидели часть потока и снова свернули | Отправка и ранее различимые участники | Состав группы уже включает выделенную долю. Время, масса и подтверждённая привязка входят в остаток |
| Пароход сменил линию, прошёл ремонт или продан | Судно | Обновить занятость, износ или владельца. Сохранить ссылку на судно |
| Владелец расширил завод на прежней площадке | Производственная площадка | Изменить мощность и версию. Компания, место и оборудование могут иметь собственные сроки жизни |
| Купили акции двух заводов | Обе площадки | Меняется контроль. Объединение счетов в отчёте сохраняет обе площадки |
| Один завод действительно разобран на два самостоятельных или два заменены одним | Происхождение мощностей | Закрыть предшественников. Выдать новые номера и связать их с прежними. Сумма переданной мощности сходится |
| Завод снесён и на месте построен одноимённый | Место | Закрыть прежний завод и зарегистрировать новый. Название и адрес недостаточны для продолжения |
| Поселение выросло, появился мост | Прежнее поселение и оба берега | Обновить численность. Выдать номер сооружению. Открыть путь с указанием, от какого сооружения он зависит |

**Критерий продолжения.** Нужны действующий предшественник, разрешённое для его типа событие и основание считать, что он сохраняется целиком. В опыте таким основанием служит явная операция над актуальной версией. Тождество не устанавливается сравнением описаний. При спорном происхождении сохраняем неопределённость. Ложное свидетельство может изменить представление игрока, но само по себе не меняет владельца в расчёте.

**Граница номера.** Номер локален для одной истории. При сравнении независимых прогонов к нему нужен ключ прогона и общий исходный срез. Совпадение I2 в двух вариантах не доказывает тождество. Внутри истории номер не переиспользуется даже после закрытия. Версия защищает от повторного применения старого распоряжения. Удалять последние свидетельства происхождения можно лишь после проверки оставшихся ссылок. В опыте закрытые записи остаются.

### Когда возникает отдельное судно

Место в партии действительно на одном перегоне. При обычном просмотре безымянная доля остаётся безымянной. Первое достаточное основание выделяет судно **внутри** этой доли с прежней массой и временем. Начало отдельного учёта не задаёт дату постройки. Если известно, что это уже учтённое судно, дальнейший рейс резервируется по имеющейся ссылке. Подбор похожего судна запрещён.

На линии А–Б это может быть вторая доля, на линии Б–В первая. До выдачи следующего назначения проверяются порт, владелец, грузоподъёмность и занятость от отправления до конца окна назначения. Стыковка на самой границе разрешена. Последний записанный порт относится к моменту освобождения. Запрос о промежуточном времени не превращает будущий порт в текущие координаты. Когда окно прошло, его можно удалить и оставить только состояние для следующего назначения. Маршрут не требует траектории.

### Как растёт сеть

У действия в динамическом гиперграфе несколько обязательных входов. Например, для расширения нужны тот же действующий завод, доступный путь, сырая руда, энергия, работники, оплачиваемая часть заказа и деньги именно его владельца. Часть входов расходуется, часть задаёт предел на период, часть только подтверждает доступ. Строительство меняет набор будущих действий.

1. Собрать доступные поставки и платёжеспособные заказы. Рассчитать выпуск на уже введённых мощностях. Перечислить доходы и отделить изъятые дивиденды.
2. По полученному состоянию проверить предпосылки проектов. Участник может получить отказ, даже если на уровне страны достаточно сырья и денег.
3. Сравнить допустимые вложения и ожидание. Указать, кто выбирает, чего он добивается и за какой срок. Район в опыте сравнивает сборы с мостом и без него. Инвесторы считают дополнительную прибыль. При обязательной поставке сначала пришлось бы проверить достижимость объёма к сроку.
4. Закрепить ресурсы за выбранным проектом один раз. В конце периода провести ввод, образование или смену связей. Новая мощность работает со следующего периода. Полученные в пробном расчёте объекты не переходят в выбранный мир.
5. Для следующего решения сохранить действующие объекты, счета, доступные пути, заказы и ограничения. Перечень проигравших заявок в опыте нужен только автору для объяснения результата.

Обратная связь замыкается через время. Мост даёт доступ к руде. Сбыт стали открывает возможность построить завод деталей. Тот предъявляет заказ на сталь. Его поставщик может расшириться на накопленные деньги. Если первого оплаченного спроса нет, условные будущие заказы двух ещё не построенных предприятий не запускают друг друга. Сам факт появления заказа не гарантирует, что его удастся исполнить.

Вопрос о том, кто вообще заметит возможность вложения, разбирается [отдельно](proposals-v0-1.md). Там проверяются реальные унаследованные связи и условные решения после развилки.

### Граница расчёта

Для прогона 1911–1941 предлагаем хранить группы взаимозаменяемых единиц и отдельные ссылки там, где различие уже влияет на решение. Пересматривать локальные проекты при изменении нужного входа или наступлении срока. Например, ввод моста меняет доступность конкретных направлений. Дальше пересчёт идёт по изменившимся поставкам и заказам. Глубина наблюдения игроком влияет на детализацию работы. Экономическое следствие сохраняется и при отсутствии игрока.

[Стенд](../prototypes/identity/README.md) проверяет один условный район и две линии. Реализованы заданные операции и локальный выбор из конечного набора. Общий поиск по мировой сети, срок строительства по стадиям, распределение долгов и контрактов при реорганизации, отмена связанных рейсов и согласование противоречивых свидетельств остаются открытыми. Сравнение нескольких прогонов даёт проверку примеров. Формального доказательства эквивалентности всех уровней и исторической калибровки здесь нет.

<a id="en"></a>

## English

**Two districts each deliver seven units of steel. Can we treat them as equivalent?** One has a single mill rated at seven, the other has two rated at four each. Tomorrow an eighth order arrives. With sufficient inputs, the second district can take it immediately. The first must change production, source elsewhere or decline. Even with equal capacity, investment depends on who kept the cash.

### What survives aggregation

In OC terms, ask which distinctions the next action requires. Fix the object, question, possible interventions and horizon. Tax forecasts need the taxpayer. A shipment may need only mass and due date. A claim against a particular carrier needs a specific link. Refinement cannot establish that link retroactively without evidence.

| Change | Continuity | Record |
| --- | --- | --- |
| Inspect part of a flow and fold it back | Dispatch and previously distinguished participants | The share is already in the group. Retain time, mass and established anchors |
| Vessel changes line, undergoes repairs or is sold | Vessel | Update commitments, wear or owner while preserving its reference |
| An owner expands a mill on its site | Production facility | Change capacity and revision. Company, land and equipment can have separate lifetimes |
| Someone acquires shares in two mills | Both facilities | Control changes. A consolidated report preserves both facilities |
| One whole plant actually becomes two independent plants, or two are replaced by one | Origin of capacity | Retire the predecessors. Link fresh IDs to their parents and balance the transferred capacity |
| A mill is demolished and a namesake built there | Site | Close the old mill and register the new one. Name and address alone cannot establish continuity |
| A settlement grows and a bridge opens | Settlement and both banks | Revise population. Identify the structure and open a route dependent on it |

**Continuation test.** Require a live predecessor, an event permitted for its type and evidence that the whole object continues. The trial uses an explicit operation against the current revision. Similar descriptions cannot establish identity. Leave disputed origin unresolved. A false report can change the player's beliefs without transferring ownership in the simulation.

**Scope of an ID.** IDs belong to one history. Comparing independent runs requires a run key and a common starting state. Two instances of I2 in separate trials prove nothing about continuity. Within one history an ID stays reserved even after closure. Revisions reject stale instructions. Before discarding the last lineage evidence, check for surviving references. The trial retains retired records.

### When a vessel becomes distinct

Rank applies to one leg. Ordinary inspection leaves an anonymous share anonymous. Sufficient new evidence can distinguish a vessel **inside** that share while preserving time and cargo. First registration does not date construction. If it is a known vessel, reserve its next voyage by reference. Never pick a lookalike.

It can occupy the second share on A–B and the first on B–C. Before accepting its next booking, check port, owner, load capacity and occupancy from departure through the destination window. Adjacent half-open intervals are allowed. The recorded endpoint applies upon release. An earlier query cannot treat that future port as present coordinates. Expired windows may be discarded, retaining the state needed for the next booking. No trajectory is required.

### How the network grows

An action in a dynamic hypergraph has several required inputs. Expansion can require a particular operating mill, a route, ore, power, workers, funded orders and its owner's cash. Some inputs are consumed, some impose a per-period limit, others establish access. Building changes the set of future actions.

1. Collect reachable supply and funded orders. Produce on commissioned capacity. Pay earnings and separate distributed dividends.
2. Evaluate project requirements against the resulting state. A project can fail even if aggregate national stocks and funds are sufficient.
3. Compare eligible investments with waiting. Specify the decision maker, objective and horizon. The district compares toll receipts with and without a bridge. Investors estimate incremental profit. A mandatory delivery would first require checking whether the volume could reach its destination on time.
4. Reserve the chosen project's inputs once. Commission, create or change links at period end. New capacity operates next period. Discarded forecasts cannot issue objects into the selected world.
5. Retain active objects, accounts, routes, orders and constraints for the next decision. Losing bids appear only for the author's inspection.

Feedback takes time. The bridge gives access to ore. Steel sales enable a parts plant. That buyer places an order for steel. The supplier can reinvest its savings. Without initial funded demand, two prospective plants cannot bootstrap each other with hypothetical orders. An actual order may still go unfilled.

[A separate trial](proposals-v0-1.md) asks who notices an opportunity to invest. It combines real inherited connections with hypothetical decisions after the divergence.

### Scope

For 1911–1941 runs we propose to group interchangeable units and keep individual references wherever distinctions already affect a decision. Reconsider local projects when an input changes or a deadline arrives. A new bridge changes specific routes. Recalculation then follows changed deliveries and orders. Player observation controls detail. Economic consequences persist without an observer.

The [trial](../prototypes/identity/README.md) tests one synthetic district and two lines with explicit operations and a finite local choice. Worldwide search, staged construction, reassignment of debts and contracts on restructuring, linked cancellations and conflicting evidence remain open. Sample runs provide regressions. General equivalence across levels and historical calibration remain unproven.
