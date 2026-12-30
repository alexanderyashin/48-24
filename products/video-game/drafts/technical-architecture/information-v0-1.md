---
id: "PRODUCT-VIDEO-GAME-005"
title: "Распространение информации, доверие и действие / Information, trust and action"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-TESTIMONY, SRC-AY-CARRIERS, PRODUCT-VIDEO-GAME-004 v0.1.3, GAME-FOUR-PORTS-001 v0.1.3"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, опыт, проверки и перевод / architecture, experiment, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Кому и почему поверят / Who will be believed and why

[Русский](#ru) · [English](#en) · [Единый симулятор / Unified simulator](oc-simulator-v0-1.md) · [Цена показаний / Testimony experiment](../prototypes/information/README.md)

<a id="ru"></a>

## Русский

3 мая затонула V1. 5 мая в Нижнем Новгороде разгрузили V2. 6 мая на почтовой станции человек заявил, что затонула V2. Запись об этих словах вполне достоверна. Утверждение о судне ложно. Вопрос, солгал ли человек, остаётся открытым для того, кто прочёл запись.

**Факт высказывания, содержание высказывания и отношение к нему адресата — три разных предмета учёта.** Истинность сообщения можно проверять при авторском сравнении. Мир получает доступ к основаниям для суждения через наблюдения и носители.

### Единица расчёта

Для каждого утверждения нужны предмет, признак, место или контекст, время, к которому оно относится, и заявленное значение. В пробе вопрос имеет два значения. Например, «полная гибель V2 на данном участке 3 мая». Номер судна без рейса и даты недостаточен. У одного документа может быть несколько утверждений. «V1 затонула» само по себе ничего не сообщает о судьбе V2.

| Переход | Минимальное различие | Пример |
| --- | --- | --- |
| Событие → восприятие | Какие признаки различимы с данного места, в какой момент и с какой погрешностью | В тумане виден корпус, номер неразборчив |
| Восприятие → представление | Что человек понял, запомнил и считает верным | Перепутал номера, уверен в V2 |
| Представление → высказывание | Что готов сообщить, кому и с какой целью | Помнит V1, называет V2 или молчит |
| Высказывание → экземпляр | Текст, заявленный источник, редакция, носитель | Писарь записал слова, редактор сократил их |
| Экземпляр → доступ | Отправитель, адресат, путь, отправка и приход | Донесение в поезде, другой экземпляр на столе |
| Доступ → ознакомление | Время чтения, слышимость, язык, полномочия | Телеграмма доставлена, адресат спит |
| Ознакомление → суждение | Какие основания человек признаёт, чему они противоречат | Порт располагает местной записью о разгрузке |
| Суждение → решение | Полномочие, срок, цена промедления и ошибки, требуемые подтверждения | Начать поиск можно раньше, чем списать имущество |
| Решение → последствия | Исполнение, новый документ, следующее сообщение | Владелец ошибочно списал V2. Страховщик ещё ничего не получил |

Ветвление возможно на каждом шаге. Человек вправе переслать слова, которым не верит, скрыть истинное наблюдение или выдумать событие без наблюдения. При пересказе возможны изменение смысла, утрата ссылки и ложная атрибуция. Молчание, утрата носителя и запоздание до первого различимого следа могут давать одинаковые входы адресату.

### Правила адресата

- Свидетель сам различает то, во что верит, и то, что собирается сообщить. Для сознательного обмана важно намерение ввести другого в заблуждение. Можно пытаться солгать и случайно сказать правду. В опыте автор задаёт поведение явно.
- Читателю доступны только прочитанный текст и видимые признаки его происхождения. Он может доверять смотрителю в вопросах навигации и не доверять ему же в вопросах цен. Ошибка в одном деле не является глобальным изменением репутации для всего мира. Пересмотр доверия требует новых местных оснований.
- Для одного вопроса сохраняем отдельно основания за и против. Нет сведений, источник отвергнут, есть поддержка, есть опровержение и есть конфликт — разные состояния. Отказ поверить в гибель судна не доказывает его спасения.
- Доверие и право действовать разделены. Чиновник может считать свидетельство убедительным и ждать второй подписи. Другой может сам сомневаться и переслать показания по долгу службы. Принятое ложное сообщение создаёт реальные приказы, затраты и записи.
- Сверяемся с доступным свидетельством. В данном опыте прибытие распознанной V2 опровергает её полную гибель на этом рейсе. Отсутствие V1 объясняется также задержкой или сменой маршрута. Получатель копии показаний не получает автоматически портовую книгу.
- Исправление само проходит путь. Обновляется только мнение того, до кого оно дошло и кто принял его во внимание. Отправленная ранее бумага остаётся в пути. Ранее совершённая операция требует отдельного решения о пересмотре.

### Передача и повторение

Один носитель может породить много других. При точной передаче сохраняется видимая ссылка на первоисточник. При изменении содержания возникает новое высказывание. Адресат может признать две газеты зависимыми от одного корреспондента, ошибиться в этом или вообще не знать, откуда взята заметка. Движок не исправляет его догадку по скрытой родословной текста.

В первой реализации каждый канал задаёт направление и положительное время переноса либо отсутствие доставки. Приём, чтение и дальнейшая отправка разделены. Повторный выпуск с той же ссылкой влияет на число экземпляров. Для подтверждения требуются разные признанные группы источников. Это условное правило ведомства. Люди могут принимать повторение за убедительность. Такое поведение задаётся отдельно.

### Что разрешает свёртка OC

Пусть местная память адресата равна $K$, доступное новому чтению сообщение равно $m$, а $U$ обновляет память. Для представления $C$ и выбранных вопросов и действий $Q$ требуем

$$
Q(C(K))=Q(K), \qquad C(U(K,m))=\bar U(C(K),m).
$$

Проверка распространяется на допустимые изменения правил доверия, если они входят в задачу. Скрытые обстоятельства, с которыми адресат не мог соприкоснуться, не входят в его $U$. Для мира они могут остаться существенными. Совравший свидетель способен позднее сознаться. Ошибившийся может узнать знакомый корпус. До такого контакта одинаковые слова и внешние признаки должны давать адресату одинаковые основания.

**Контрпример.** В двух конторах по одному подтверждению. В первой оно от очевидца, во второй от смотрителя. Приходит та же выписка с маяка. Первая контора теперь располагает двумя источниками, вторая по-прежнему одним. Если хранить только число, следующий шаг уже не определён.

- В прототипе для одного вопроса и даты хранится последняя видимая редакция от каждого указанного источника и оба возможных знака утверждения в ней. Старый повтор не отменяет поправку. Подсчёт экземпляров ведётся отдельно. Это достаточно для реализованных запросов к содержанию. Для экспертизы бумаги, подписей и мотивов понадобятся сами носители и другие данные.
- При дальнейшем укрупнении населения объединять можно людей с одинаково значимыми сведениями, правилами реакции и возможностями передачи. Тираж, число прочитавших, поверивших и совершивших действие — четыре разных счётчика. Повторная аудитория не прибавляется целиком к охвату. Человека с единственным экземпляром или возможностью отдать приказ выделяем до контакта. Массовое распространение в этой версии ещё не рассчитано.
- Удалять можно детали, от которых больше не зависят действия, существующие документы, воспоминания и возможные последующие встречи. Состояние почты живёт до передачи или утраты. В реестре остаётся датированная операция. Авторская таблица на 16 дней нужна для проверки.

### Граница первой реализации

[Рабочий пример](../prototypes/information/README.md) включает четыре варианта речи, пересылку, копии, второе наблюдение, разные правила доверия, конфликт, спор по записи и задержанное уведомление страховщика. Отдельная проверка берёт сообщение о закрытии моста. Мотивы и сроки выбраны автором опыта. Пока нет обучения доверию, автоматической проверки подлинности, вероятностной модели ошибок, общего расчёта аудитории, разрешения спора или выплаты. Критерии OC применены к конечной модели. Формального доказательства и подключения среды Lean или Logion нет.

<a id="en"></a>

## English

V1 sank on 3 May. On 5 May the quay at Nizhny Novgorod unloaded V2. On 6 May a man at a postal station said V2 had sunk. A clerk could record the man's words accurately. The claim about the hull is false. Whether he lied remains open to a reader of the record.

**The act of speaking, the proposition expressed and the recipient's judgment are separate objects of account.** Authors can evaluate truth in a comparison. Participants obtain grounds for judgment through observations and carriers.

### Unit of calculation

A proposition needs a subject, predicate, place or context, time of reference and asserted value. The experiment uses binary questions such as total loss of V2 on this passage on 3 May. A hull number alone is insufficient. One document can express several claims. The sinking of V1 alone says nothing about V2.

| Transition | Minimum distinction | Example |
| --- | --- | --- |
| Event → perception | Features distinguishable from a location, time and error | A hull in fog with an illegible number |
| Perception → belief | What the person understood, remembers and takes to be true | Confusing the numbers and believing it was V2 |
| Belief → utterance | What to tell whom and for what purpose | Remembering V1 but naming V2 or staying silent |
| Utterance → copy | Wording, attributed source, edition and carrier | A clerk writes it down, an editor abridges it |
| Copy → access | Sender, recipient, path, dispatch and arrival | One copy on a train and another on a desk |
| Access → attention | Reading time, audibility, language and authority | A telegram arrives while the recipient sleeps |
| Attention → judgment | Admissible grounds and counterevidence | A local unloading record |
| Judgment → decision | Authority, deadlines, costs of delay and error, required corroboration | Search can start before a write-off |
| Decision → consequences | Execution, new records and further communications | The owner removes V2 in error before the insurer hears anything |

Every step can branch. A person may pass on a distrusted message, conceal an observation or fabricate an incident without observing one. Retelling can distort content, lose citations or invent attribution. Silence, loss of a carrier and late arrival may give a recipient the same inputs until some distinguishable trace appears.

### Recipient rules

- A witness distinguishes private belief from what they intend to say. Intent to deceive matters. An attempted lie can accidentally be true. The author sets the behaviour explicitly here.
- A reader sees the text and visible evidence of provenance. They can trust a lighthouse keeper on navigation and distrust the same person on prices. An error in one case cannot update reputation everywhere. Revising trust requires local grounds.
- Keep support and opposition separate for each question. No information, rejected testimony, support, refutation and conflict are distinct states. Refusing to believe a sinking does not establish survival.
- Trust and authority to act are distinct. A clerk may find testimony persuasive and wait for a second signature. Another may doubt a report and still be obliged to forward it. An accepted falsehood produces real orders, costs and records.
- Check available evidence. In this experiment a positively identified V2 arriving contradicts total loss on this passage. Delay or diversion could explain V1's absence. A copy of testimony does not automatically include the quay ledger.
- A correction must travel too. Only readers who receive and consider it can revise their views. Earlier papers remain in transit. Earlier actions require separate review.

### Transmission and repetition

A carrier can produce many others. Exact forwarding preserves the visible citation. Changed content is a new utterance. A reader can recognise that two papers use one correspondent, infer that incorrectly or have no idea where a report came from. The engine cannot use hidden lineage to correct that reader's guess.

In this version a directed channel has a positive transit time or fails to deliver. Receipt, reading and onward transmission are distinct. Reprints with the same citation count as extra copies. Corroboration requires distinct recognised source groups. This is a trial office rule. People can also find repetition persuasive, which would require a separate behaviour rule.

### OC reduction

Let $K$ be a recipient's local memory, $m$ a message available to read and $U$ the memory update. For representation $C$ and the selected queries and actions $Q$, require

$$
Q(C(K))=Q(K), \qquad C(U(K,m))=\bar U(C(K),m).
$$

Include admissible changes of trust rules if the task requires them. Hidden circumstances beyond the recipient's reach cannot enter their $U$. They can still matter to the world. A liar might later confess. A mistaken witness might recognise a familiar hull. Until such contact, identical public words and cues must give the recipient identical grounds.

**Counterexample.** Two offices each hold one confirmation. The first is from a survivor and the second from the keeper. Both receive the same lighthouse extract. The first office now has two sources, the second still has one. A count alone fails to determine the next step.

- For each question and date the prototype retains the latest visible revision per attributed source and both possible polarities within that revision. An old reprint cannot undo a correction. Document counts are separate. This suffices for implemented content queries. Examining paper, signatures or motives requires the carriers and further data.
- Future population aggregation may group people with equivalent relevant information, responses and transmission opportunities. Circulation, readers, believers and actors are four different counts. Repeat audiences cannot be added wholesale to reach. Extract a person holding a unique copy or authority to issue an order before contact. Mass diffusion has not been simulated here.
- Discard details when no action, surviving document, memory or possible later encounter depends on them. Mail persists until delivery or loss. The register keeps a dated transaction. The 16-day author table is a diagnostic.

### First implementation boundary

The [working example](../prototypes/information/README.md) covers four speech choices, forwarding, copies, a second observation, different trust rules, conflict, a disputed entry and delayed insurer notification. A separate test uses a bridge closure. Motives and timing are synthetic. Trust learning, authentication, probabilistic errors, population diffusion, dispute resolution and payment remain open. OC criteria are applied to a finite model without a formal proof or a Lean or Logion runtime connection.
