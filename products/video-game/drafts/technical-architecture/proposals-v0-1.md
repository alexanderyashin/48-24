---
id: "PRODUCT-VIDEO-GAME-011"
title: "Откуда берутся проекты, объекты и связи / How projects, objects and links arise"
status: "draft"
version: "0.1.1"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN029"]
supersedes: []
source: "SRC-AY-DIFFUSION, SRC-AY-PROPOSALS, PRODUCT-VIDEO-GAME-005 v0.1.0, PRODUCT-VIDEO-GAME-010 v0.1.1, GAME-PROPOSALS-001 v0.1.0, SRC-ESBE-RAIL, SRC-IEU-KRYVYI, SRC-IEU-DONETS, SRC-IEU-KAMIANSKE, SRC-IEU-DMK, SRC-IEU-DNIPRO"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, подбор источников, код, сценарные допущения, проверки и перевод / architecture, source selection, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Откуда берутся проекты, объекты и связи / How projects, objects and links arise

[Русский](#ru) · [English](#en) · [Сведения и доверие / Evidence and trust](information-v0-1.md) · [Идентичность / Identity](identity-v0-1.md) · [Стенд и источники / Trial and sources](../prototypes/proposals/README.md)

<a id="ru"></a>

## Русский

**Один и тот же срыв поставки даёт разным людям разные идеи.** Купец вспоминает, у кого лежит готовая партия. Инженер знает, как изготовить детали. Управляющий может поставить вторую смену. Для железной дороги это повод предложить регулярный рейс. Все четверо могут пропустить возможность. Физически выгодное место может просто не попасть в поле зрения ни одного из них.

### Земля, наследие, сведения

Используем реальную Землю. Геология задаёт возможные месторождения. Выявленность, доступность разработке с данной техникой, права на добычу, действующие копи, свободный запас и осведомлённость покупателя устанавливаются по отдельности. Разведка меняет знание. Ввод шахты меняет возможности добычи. Выработка меняет остаток.

Существовавшие до развилки в 1911 году предприятия, пути, технологии, поселения и договоры наследуются по историческим свидетельствам с датой, местом и масштабом. Унаследованный завод не проходит повторные торги за собственное возникновение. Если не хватает факта, оставляем пробел. Числа для эксперимента помечаем отдельно. Более позднее исследование может подтвердить старое геологическое строение. Статистика будущей добычи не даёт ни запаса в 1911 году, ни знания предпринимателю. Наследие до развилки общее для всех вариантов. Альтернативные изменения должны иметь явное основание в сценарии или следовать из расчёта.

| Уровень записи | Пример | На что даёт право |
| --- | --- | --- |
| Физическая основа | Криворожский железорудный бассейн и уголь Донбасса | Проверять достижимость подходящего сырья |
| Унаследованная сеть | Железнодорожный доступ, заводы в Каменском и Екатеринославе | Учитывать уже существующих возможных поставщиков |
| Знание участника | Письмо агента об одном из заводов | Рассмотреть место, если адресат прочитал письмо и доверяет источнику |
| Проект участника | Запрос сметы местного производства | Потратить деньги и время на проверку |
| Обязательство | Согласованные условия и обеспеченный заказ | Однократно закрепить деньги и ресурсы |
| Выполненная работа | Завершение стройки и ввод | Выдать номер завода, добавить производственную связь, затем провести поставку |

Исторические свидетельства и их границы перечислены [в описании района](../prototypes/proposals/README.md#sources). Они не подтверждают участников и сделки опыта.

### Как появляется замысел

В терминах OC два состояния различимы для участника, если изменяется доступное ему действие. Например, письмо может открыть возможность запросить смету при прежних запасах на складе. Занятый металл может лишить проект осуществимости до того, как его инициатор об этом узнает. Движок хранит отдельно действующие связи мира, известные участнику связи и рассматриваемые им варианты.

1. **Кто заметил изменение.** Адресат получил и принял сведения о нехватке, убытке, излишке, новой технике, снижении тарифа или решении властей. Непрочитанное письмо остаётся в конторе. Участником может быть человек, предприятие или группа с одинаковой реакцией.
2. **Что ему выгодно изменить.** Превратить наблюдение в конкретную разницу между желаемым и доступным результатом. Например, нужны четыре партии к сроку, привычный поставщик дважды подвёл. Ещё одна копия первой жалобы не создаёт второго срыва.
3. **Какие способы он знает.** По желаемому результату найти известные способы его получить. Покупка требует продавца. Производство требует технологии, материалов, площадки и людей. Сначала достаточно основания проверить недостающие условия. Неизвестная цена порождает запрос. Неверное сообщение может породить расходы.
4. **Почему здесь.** Подставить в требования известные участнику контакты и места. Для завода деталей это может быть ближайший доступный поставщик металла. Владельцу действующей площадки доступно ещё и расширение. При отсутствии подходящей связи возможны поиск посредника, разведка или отказ. Неизвестные участнику места не участвуют в сравнении смет.
5. **Почему сейчас.** Последнее дошедшее сведение замыкает условия замысла. Отдельно проверяются цена получения недостающих сведений, срок, возможность профинансировать исполнение и конкуренты. Идея может опередить заказ. Правильная идея может опоздать к торгам.
6. **Что родилось.** Смета, заявка, обязательство, стройка и действующий завод имеют разные последствия. При исполнении заново проверяем фактические ресурсы. Проигравший проект не создаёт мощности. Возникшие долги, траты и полученные сведения переживают отказ.

Вариант задаётся участником, потребностью, способом и местом. Повторное сообщение обновляет основания уже рассматриваемого варианта. Связь производства требует совместного наличия входов. В расчёте нового завода это местный поставщик, энергия, работники и участок. До ввода такая связь существует только в замысле. После ввода её результат может стать входом для других производств. Другие участники узнают о нём через наблюдаемые последствия и сообщения.

### Как избежать перебора мира

Для расчёта 1911–1941 предлагаем хранить привязки от сообщения или изменившегося местного условия к заинтересованным участникам, от требуемого продукта к известным способам и от нужного входа к известным поставщикам. При адресном событии проверять соседние варианты. Новая заводская мощность может изменить закупки поставщика, а его предложение меняет следующий местный выбор. Срок ответа или истечения предложения сам становится событием. Пустые промежутки пропускаются.

Вдали от героя допустима одна запись для множества однотипных хозяйств с общим набором сведений, способов, доступного капитала и сроков. Если один владелец получил отдельное письмо, право на участок или индивидуальную кредитную линию, выделяем его перед следующим различающимся решением. Общий заказ при этом остаётся один. Частота наблюдения героем не определяет, придумал ли кто-то проект на другом конце страны.

Отдельный [опыт с передачей навыков](diffusion-v0-1.md) проверяет, когда известный способ можно применить своими силами. Для производства деталей готовность местной команды служит входом контрольных торгов.

### Что уже проверяется

[Опыт](../prototypes/proposals/README.md) использует доставку сообщений, две разные профессиональные реакции, платную проверку, конкуренцию за один заказ и реестр объектов. Появление завода, место, победитель и отсутствие сделки вычисляются. Срыв определяется по остатку при отгрузке. На вход подаются две прежние потребности, пополнение склада и решение объявить торги. Два срыва — проверочная гипотеза поведения одного инженера. Стоимость, сроки и объёмы в опыте условны.

Для следующей проверки нужны события из самих хозяйственных операций. Например, взять отгрузки непосредственно из расчёта сети и вернуть результат первой поставки нового завода в следующие закупки. Общий поиск технологий, выбор между ремонтом, расширением и строительством на множестве рынков, кадастр площадок и измерение производительности на всей планете остаются открытыми задачами.

<a id="en"></a>

## English

**The same failed delivery suggests different projects to different people.** A merchant remembers a stocked supplier. An engineer knows how to make the parts. A manager can add a shift. A railway may propose a regular service. All four can miss the opportunity. A profitable location may never come to anyone's attention.

### Earth, inheritance and information

Use the real Earth. Geology constrains possible deposits. Discovery, feasibility with available technology, extraction rights, operating mines, uncommitted stock and buyer awareness require separate evidence. Exploration changes knowledge. Commissioning a mine changes extraction capacity. Extraction changes remaining reserves.

Facilities, routes, technologies, settlements and agreements existing before the divergence in 1911 are inherited from dated, geographically scoped historical evidence. An existing mill never has to compete for its own creation again. Leave gaps unknown. Label experimental values separately. Later research may establish ancient geology. Future production figures cannot supply either a 1911 inventory or an entrepreneur's knowledge. All alternatives share the same inheritance up to the divergence. Subsequent changes require an explicit scenario premise or a simulated cause.

| Record | Example | What it enables |
| --- | --- | --- |
| Physical setting | Kryvyi Rih iron ore and Donbas coal | Investigate access to suitable inputs |
| Inherited network | Rail access and mills in Kamianske and Katerynoslav | Recognise potential suppliers already there |
| Actor knowledge | Agent's letter about one mill | Consider the location if the recipient reads and trusts the letter |
| Private project | Request a local production estimate | Spend time and money checking it |
| Commitment | Agreed terms and funded order | Reserve money and resources once |
| Completed work | Building and commissioning | Issue a plant ID, add the production link, then deliver |

The [district notes](../prototypes/proposals/README.md#sources) describe the evidence and its limits. They do not establish the trial's participants or transactions.

### How an idea forms

In OC terms, two states are distinguishable to an actor if an available action changes. A letter can enable a quote request while stocks stay unchanged. A competing claim on metal can make a project impossible before the initiator hears about it. Keep actual world links, known links and proposed links separate.

1. **Who noticed.** A recipient accepts evidence about a shortage, loss, surplus, technology, tariff cut or government decision. Unread mail stays in the office. The actor can be a person, a firm or a group with the same response.
2. **What to change.** Turn the observation into a gap between a desired and an available result. Four lots are needed by a deadline and the usual supplier has failed twice. A copy of the first complaint adds no second incident.
3. **Which means are known.** Look up known ways of obtaining the desired output. Purchase needs a seller. Production needs a method, material, a site and workers. A reason to investigate missing conditions can suffice initially. Unknown prices motivate enquiries. False reports can cause real expenditure.
4. **Why here.** Bind known places and contacts to the requirements. A parts maker may start with a reachable metal supplier. An incumbent may also expand. With no suitable link, seek an intermediary, prospect or abstain. Places the actor has never heard of are absent from its comparison.
5. **Why now.** The last piece of evidence completes the idea's prerequisites. Evaluate investigation costs, timing, finance and competition separately. An idea can precede an order and a sound bid can arrive too late.
6. **What came into existence.** Estimates, bids, commitments, construction and an operating plant have distinct consequences. Verify actual resources again on execution. Losing proposals create no capacity. Incurred debt, expenses and acquired knowledge can survive rejection.

An actor, need, method and place identify an option. A repeat report updates the evidence for that option. A production link requires joint inputs. For the new plant these are a local supplier, energy, labour and a plot. Until commissioning this link is provisional. Afterwards the output may enable further production. Other actors learn through observable effects and messages.

### Avoiding a world scan

For 1911–1941 runs we propose indexing signals and local changes by interested actors, products by known methods and inputs by known suppliers. Reconsider adjacent options on an addressed event. New capacity can change a supplier's sales, which in turn affect local choices. Replies and expiry dates are events. Skip empty intervals.

Away from the player, group firms when they share evidence, methods, available capital and deadlines. A private letter, land right or credit line can split a firm out before its next distinct decision. One shared order remains one order. Player observation frequency does not decide whether a distant business conceived a project.

A separate [transfer trial](diffusion-v0-1.md) tests when an actor can apply a known method independently. For parts, the local team’s current readiness becomes an input to a control tender.

### Tested scope

The [trial](../prototypes/proposals/README.md) uses message delivery, two professional responses, paid enquiries, competition for one order and the object registry. Construction, location, winning bid and failure to trade are computed. Dispatch stock determines shortages. Two prior requests, replenishment and tender publication are inputs. Two failures are one engineer's illustrative rule. Prices, quantities and durations are assumptions.

Next, derive signals from economic operations. Feed in dispatches from the network calculation and let new plant deliveries alter subsequent purchasing. General technology search, repair versus expansion versus entry across many markets, cadastral sites and worldwide performance remain open.
