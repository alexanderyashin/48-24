---
id: "PRODUCT-VIDEO-GAME-004"
title: "Единый симулятор 48/24 · Наблюдение и действие / Observation and action"
status: "draft"
version: "0.1.7"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-30"
canon_refs: ["CAN001", "CAN011", "CAN013", "CAN029"]
supersedes: []
source: "SRC-AY-LIGHTCONE, SRC-AY-CONE, SRC-AY-INQUIRY, SRC-AY-CLOCK, SRC-AY-TESTIMONY, SRC-AY-CARRIERS, SRC-AY-FLEET, SRC-AY-OBSERVER, SRC-OC-R6, PRODUCT-VIDEO-GAME-002 v0.1.1 and PRODUCT-VIDEO-GAME-003 v0.1.2"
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

Наличие пути связи означает, что герой вправе им воспользоваться при соответствующих условиях. Доступный телефон сам по себе не повышает детализацию ни одного порта. При [адресном запросе](inquiry-v0-1.md#ru) исполнитель сначала проверяет местный источник. Если для ответа требуется осмотр, выделяются конкретный рейс и возможные препятствия на его пути.

### Такты

[Планировщик и архив](clock-v0-1.md#ru) разделяют время прихода, обработку рабочей записи, отправку сведений и выпуск карты. При отсутствии изменений и сроков у процесса нет следующего такта. Визит, поручение или конфликт за ресурс могут потребовать досрочной обработки в конкретном месте. Закрытая книга меняется только по адресованному сигналу.

### Границы компонентов

| Компонент | Состояние и ответственность |
| --- | --- |
| Сценарий и календарь | Версии правил и исходных данных, дата, ветвь, внешние воздействия, порядок одновременных событий. В ветви один текущий мир. Прошлое доступно по сохранившимся следам |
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

**Меняется сама математика.** У далёкой баржи есть адрес на сети перевозок — участок X → Y и отправление. Положение на реке, скорость и текущее состояние можно оставить неопределёнными. Время мира при этом идёт. Порт X выдал партию, порт Y пока её не получил. В балансе груз исключён из обоих доступных запасов. Обязательство по доставке остаётся открытым. Движок учитывает переход X → Y без создания тела на реке.

«Световой конус» героя здесь обозначает область, в которой конкретные различия могут повлиять на его действия или стать доступны наблюдению в рассматриваемый срок. Важны уже действующие связи в обе стороны, время поездки, сообщения и исполнения. Потенциальная возможность когда-нибудь позвонить оставляет дальний порт в обычном режиме. Сюжет может заранее потребовать определённых различий, например встречи двух судов. Другие процессы мира сохраняют собственные обязательства и сроки независимо от героя.

В [модели светового конуса](observer-v0-1.md#ru) у каждого признака своё расписание. Для суточного баланса достаточно оборота группы. Разовое поручение проверить присутствие баржи в порту добавляет одно вычисление на момент проверки. Соседние рейсы сохраняют свою частоту.

| Какой вопрос стал существенным | Достаточная модель для участка |
| --- | --- |
| Сколько груза придёт в Y к каждой дате? | Группа однородных отправок. Распределение по срокам и потерям. Индивидуальных объектов на карте нет |
| Пришла ли конкретная Б-17? | Идентификатор рейса и один исход участка. Приход через 5–7 суток либо потеря с вероятностью $p$. При осмотре возможна местная очередь. Положение на реке не вычисляется |
| Успеет ли судно с таким грузом пройти до шторма? | Для затронутого участка учесть массу, зависимость скорости от нагрузки, погоду и изменение риска. Когда достаточно времени и вероятности, геометрия не нужна |
| Возможна ли встреча с пиратами или героем? | У затронутых участников нужны согласованные во времени траектории и условия видимости или контакта. Пересечение линий в разные часы встречи не даёт |

Точность выбирается отдельно для каждого участка. На цепочке A → B → C → D можно свернуть A → B и C → D до исходов, а B → C считать подробно. Формула $s_0+v(t-t_0)$ в [опыте четырёх портов](../prototypes/four-ports/README.md) относится к уровню с кинематикой. Даже однократное вычисление такой координаты избыточно для дальнего участка.

**Граница переключения.** Из срока прихода нельзя вывести, где судно было вчера. Для беседы в Y достаточно проверить результат в Y. Если в B уже известно о предстоящем перехвате, выбираем подробный закон до выхода из B. Если новая причина появилась после отправления, временно выделяем только связанный остаток. Начинать геометрию можно с доступной опоры при соблюдении уже зафиксированных сроков, балансов, встреч и показаний в их собственном смысле. Когда данных для единственной позиции нет, сохраняем неопределённость. Новое подлинное вмешательство может изменить только будущие последствия. Сам запрос прежний исход не переигрывает.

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

[Рейс 1–5 мая](../prototypes/four-ports/README.md#material) использует фактическую отгрузку из [условной сети](../../../../tools/maps/world/README.md) на уровне узлов. Казань отправляет 38 т зерна. За V1 закреплено 19 т, другие 19 т ведёт общий расчёт. При свёртке обе доли вновь занимают одну ячейку ожидаемой поставки. Срок, очередь, груз в пути и уже выданное топливо сохраняются. Открытие трюма ничего не добавляет на склад. Если укрупнение территории убрало путь между складами, выделить рейс из такого представления нельзя. Причина показана в [опыте на Волге](world-simulation-v0-1.md#experiment).

### Для кого существенна разница

Сравним две ветви. В одной 3 мая затонула V1, в другой V2. У судов один владелец, по 19 т одинакового зерна, одинаковый срок и условия страхования. На V1 опечатана тринадцатая тонна.

| Кто задаёт вопрос | Погибла V1 | Погибла V2 |
| --- | --- | --- |
| Склад в Нижнем Новгороде, приёмка 5 мая | 19 т | 19 т |
| Снабжение города, остаток 7 мая | 251 т | 251 т |
| Судовладелец без показаний | Обе на балансе | Обе на балансе |
| Страховщик без заявления | Нет требования | Нет требования |
| Владелец после доставки и принятия показаний | Снял V1 | Снял V2 |
| Физическая судьба единицы S7 в расчёте автора | Утрачена | Доставлена |

**Взаимозаменяемость задаётся отдельно для каждого расчёта.** Склад ведёт одну величину. Для страховщика и получателя сохраняем адресуемое исключение. Если погибло последнее доступное судно, груз уникален, задет свидетель, возникло препятствие в фарватере или запас упал ниже порога остановки завода, пересчитываем зависимые процессы. Расстояние до игрока само по себе не даёт разрешения погасить последствия.

### Кто может знать о событии

**Правило действует для всех участников мира.** Только движку доступно полное физическое состояние. Порт, министерство, страховая компания, редакция, NPC и герой действуют на основании своих наблюдений и полученных сообщений. Даже внутри одного учреждения у каждого служащего должен быть доступ к нужному документу. В первом опыте каждый адресат представлен одной канцелярией.

19 января в порту X записали выход судна. На середине пути оно затонуло. На складе Y может быть заранее согласованный срок поставки. К этому сроку кладовщик видит пустой причал и вправе заказать недостающее. Причину отсутствия судна он установить по пустому причалу не может. Если графика у него нет, даже просрочка требует другого основания. В X остаётся строка об отправлении.

Устное свидетельство движется вместе с человеком. Пока тот идёт через зимний лес, предел его пути, запас сил и возможность встречи существенны для расчёта даже в тысячах километров от игрока. Если он погиб на двухсотом километре до первого контакта и ничего не оставил, его сведения исчезли. Если раньше он успел рассказать о крушении или оставить записку, у сведений появился новый носитель. Находка обломков позднее стала бы новым наблюдением со своей датой и пределами достоверности.

Разделяем четыре момента. Событие меняет физику. Наблюдение создаёт свидетельство у конкретного носителя. Доставка создаёт доступ к свидетельству у адресата. Решение адресата меняет документ, обязательство или действие. Каждый переход может не состояться. Судно физически непригодно к следующему рейсу с момента гибели. Владелец по-прежнему может отдать ему неисполнимый приказ. Мгновенный отказ интерфейса со ссылкой на крушение выдал бы скрытый факт.

**Критерий для OC.** Сравниваем два прогона для конкретного адресата до первого различающего местного наблюдения или сообщения. При одинаковых исходных сведениях, правилах, локальной случайности и входящих сигналах его записи и решения должны совпадать, даже когда физические исходы уже различны. Проверяем также косвенные каналы. Скрытая потеря не может заранее освободить бронь причала, изменить заказ поставщику, подсветить карту или открыть страховое дело. Реальное отсутствие груза меняет местный запас при приёмке, даже если причина так и осталась неизвестной.

[Опыт с носителями](../prototypes/four-ports/README.md#signals) проверяет этот критерий для двух портов, владельца и страховщика. Сроки и принятие показаний служат параметрами пробы. В [модели распространения сведений](information-v0-1.md#ru) проверяются ложь, ошибка, недоверие, копии и конфликт показаний. Открыты обучение доверию, поиск пропавших и административное списание по сроку. Последнее создало бы запись о решении учреждения с собственной датой и основанием.

### Когда хватает статистики

Для удалённой группы проверяем, успевает ли кто-либо из действующих наблюдателей различить суда или повлиять на исход до следующего события. Объединяем только совместимые рейсы с учётом района, срока, загрузки, пригодности судов и обязательств. При появлении нового приказа или наблюдения выделяем затронутую долю до исполнения. Случившаяся авария остаётся в силе при любом изменении детализации.

Для случайного шага с одной и той же доступной командой $u$ и любым различимым множеством исходов $B$ требуем

$$
C(x)=C(y) \quad\Longrightarrow\quad
\Pr[C(F_u(x))\in B]=\Pr[C(F_u(y))\in B].
$$

В исход включаем существенные события внутри шага. Если совместный шторм топит несколько судов, равенства средних потерь недостаточно. Понадобится общий фактор риска. В опыте с грузом риск независим для каждого прохода. В [опыте с запросом](inquiry-v0-1.md#ru) для группы задано число потерь, поэтому судьбы её участников зависимы. Сравнение при одинаковом начальном числе проверяет реализацию на выбранных входах. Общую эквивалентность распределений оно не доказывает.

### Как долго существует прошлое

После события остаются изменённые запасы и мощности, незавершённые обязательства, материальные последствия и реально возникшие свидетельства. У каждого есть носитель и условие прекращения. Открытое требование живёт до урегулирования, затонувший корпус на фарватере влияет на проход до расчистки, запись в закрытой книге существует, пока сохранилась книга. Когда исход больше ничего не меняет и ни у кого нет свидетельства, подробности можно удалить. При последующем обращении ответ «неизвестно» допустим. Генерировать задним числом содержание отсутствующего документа нельзя.

Судовладелец ведёт отдельный реестр. На тысячной записи том закрывается по фактическим датам и передаётся в архив. Новый том продолжает учёт с текущими статусами. Приём, снятие с баланса, уход в ремонт и возврат из него исчерпывают действия этой пробы. Ни рейсов, ни ссылок на судовые журналы там нет. Даже существование архивного тома не даёт пассажиру доступа к нему.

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

An available link permits a character to act under the right conditions. A working phone alone raises no port's resolution. An [addressed inquiry](inquiry-v0-1.md#en) starts with the clerk checking a local source. When inspection is required the calculation isolates the specific voyage and possible obstacles along its path.

### Cadence

[Scheduling and archives](clock-v0-1.md#en) distinguish arrival, processing a working entry, dispatch and map publication. A process with no changes or deadlines has no next tick. A visit, order or resource conflict can require earlier local processing. Only an addressed signal can affect a closed volume.

### Component boundaries

| Component | State and responsibility |
| --- | --- |
| Scenario and clock | Rule and data versions, date, branch, external inputs and ordering of simultaneous events. One current world per branch. Surviving traces determine what can be recovered |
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

**The mathematical model changes.** A distant barge has a transport network address consisting of leg X → Y and a dispatch. River position, speed and current condition can remain unresolved. World time still elapses. Port X has released a consignment and port Y has yet to receive it. Neither port can use the cargo, and the delivery obligation remains open. The engine accounts for X → Y without instantiating a body on the river.

The character's “light cone” denotes the region where distinctions can affect actions or be observed within the relevant horizon. Consider active links in either direction and the time needed for travel, communication and execution. Merely having a telephone leaves distant ports on their normal schedule. A story may require preserving a distinction in advance, such as a future encounter. Other processes retain their own deadlines and obligations independently of the character.

In the [observer cone model](observer-v0-1.md#en) each property has its own schedule. Group turnover suffices for daily accounting. One order to check for a barge in port adds one evaluation at inspection time. Other voyages retain their own cadence.

| Consequential question | Sufficient model for the leg |
| --- | --- |
| How much cargo reaches Y by each date? | Homogeneous dispatch grouped by delivery dates and losses. No individual map entities |
| Has Б-17 arrived? | One voyage identity and leg outcome. Arrival after 5–7 days or loss with probability $p$. A local inspection may require a berth queue. No river position is computed |
| Can a vessel with this load pass before a storm? | Include load, its effect on speed, weather and changed risk for the affected leg. Omit geometry if time and risk suffice |
| Can pirates or the character encounter it? | Time-aligned trajectories and visibility or contact conditions for the participants. Lines crossing at different times do not produce an encounter |

Choose the model per leg. On A → B → C → D the outer two legs can be endpoint transitions while B → C uses a detailed model. The law $s_0+v(t-t_0)$ in the [four-port experiment](../prototypes/four-ports/README.md) belongs to a kinematic model. Even a single such position calculation is unnecessary on a distant leg.

**Switching boundary.** An arrival date cannot determine yesterday's location. An inquiry at Y may need only an outcome at Y. If an interception is known in B, enable the detailed law before departure from B. If a new reason arises after departure, isolate only the affected remainder. Start geometry from an available anchor subject to established times, balances, encounters and testimony in their appropriate sense. Where a location cannot be established, retain uncertainty. A genuine intervention can change future consequences only. An inquiry alone cannot reroll an outcome.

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
| Changed conditions | A revised order or route closure invalidates obsolete future events by version. Preserve committed effects and recompute the affected portion |

A projection can be irreversible. Tonnage alone cannot identify a sealed unit. In the experiment the lot ID and the individual seal survive disposal of the detailed array. Interchangeable units expand using stable numbers. Loss or sale of part of a lot would require more records.

### What the experiment measures

In one comparison a captain stopped for two hours. With a free berth at C, completion moved back two hours. With an occupied berth, waiting decreased and completion stayed the same. The second intervention disappears from a report of completion time alone. An encounter en route or arrival at the roadstead still differs. **Assessing individual agency requires specifying whose outcome we compare and over what interval.**

The [experiment and tests](../prototypes/four-ports/README.md) implement a limited route, local actions, delayed information and two calculation methods. They apply public OC criteria. No Lean or external Logion runtime is integrated. Agreement on one finite model carries no general accuracy guarantee.

### Boundary with the shared economy

The [1–5 May voyage](../prototypes/four-ports/README.md#material) uses an actual dispatch from the synthetic [node network](../../../../tools/maps/world/README.md). Kazan ships 38 t of grain. V1 takes custody of 19 t and the general calculation handles the other 19 t. Folding returns both shares to the same arrival cell. Time, priority, cargo in transit and fuel already issued stay accounted for. Opening a hold adds nothing to inventory. A spatial projection that drops the route cannot supply this dispatch. See the [Volga experiment](world-simulation-v0-1.md#experiment).

### Who can tell the difference

In two branches either V1 or V2 sinks on 3 May. The vessels share an owner, deadline and insurance terms and each carries 19 t of equivalent grain. The thirteenth tonne on V1 has a seal.

| Recipient | V1 lost | V2 lost |
| --- | --- | --- |
| Nizhny Novgorod warehouse, 5 May delivery | 19 t | 19 t |
| City supply, 7 May closing stock | 251 t | 251 t |
| Owner without testimony | Both on the books | Both on the books |
| Insurer without a filing | No claim | No claim |
| Owner after delivery and acceptance of testimony | V1 removed | V2 removed |
| Physical outcome for unit S7 in the author report | Lost | Delivered |

**Interchangeability depends on the calculation.** The warehouse needs one quantity. The insurer and consignee need an identifiable exception. Recompute dependencies if the last available hull is lost, the cargo is unique, a witness is affected, the wreck blocks navigation or stocks fall below a plant shutdown threshold. Distance from the player alone cannot suppress consequences.

### Who can know an event occurred

**This rule applies to everyone in the world.** Only the engine has full physical state. A port, ministry, insurer, newsroom, NPC or player character acts on local observations and received messages. Even within an institution, a clerk needs access to the relevant document. The first experiment models each recipient as one office.

On 19 January port X records departure. The vessel sinks halfway. Warehouse Y may have an agreed delivery date. At that deadline a clerk sees an empty berth and can order the shortfall. The empty berth cannot establish a cause. Without a timetable, even declaring a delay requires other grounds. The departure entry remains in X.

Spoken testimony travels with its witness. While a survivor walks through a winter forest, range, endurance and possible encounters matter even thousands of kilometres from the player. If the person dies at kilometre 200 before any contact and leaves no evidence, the information dies too. An earlier conversation or written note would give it a new carrier. Finding wreckage later would be a new observation with its own date and evidential limits.

Distinguish four moments. An event alters physical state. Observation creates evidence on a specific carrier. Delivery gives a recipient access. The recipient's decision changes a document, obligation or action. Any link can fail. The vessel is physically unavailable from the instant it sinks. An unaware owner can still issue an impossible order. An immediate interface rejection citing the wreck would leak a hidden fact.

**OC criterion.** Compare two runs for a given recipient up to the first distinguishing local observation or delivered message. Given identical initial knowledge, rules, local random inputs and incoming signals, their records and decisions must match even when physical outcomes already differ. Test indirect channels too. A hidden loss cannot pre-emptively free a berth, change a supplier order, highlight a map or open an insurance case. Actual missing cargo affects local stock at receipt even if the cause never becomes known.

The [carrier experiment](../prototypes/four-ports/README.md#signals) checks this criterion for two ports, the owner and the insurer. Timing and testimony acceptance are fixture assumptions. The [information model](information-v0-1.md#en) tests lies, mistakes, distrust, copies and conflicting testimony. Trust learning, search and administrative write-off after a deadline remain open. Such a write-off would record an institutional decision with its own date and grounds.

### When statistics suffice

Check whether an active observer can distinguish or affect the vessels before the next event. Group compatible passages by district, timing, load, fitness and obligations. Extract the affected share before acting on a new order or observation. Resolution changes cannot undo a casualty.

For a random step, the same enabled command $u$ and every distinguishable outcome set $B$, require

$$
C(x)=C(y) \quad\Longrightarrow\quad
\Pr[C(F_u(x))\in B]=\Pr[C(F_u(y))\in B].
$$

Include relevant events within the step. Equal mean losses are insufficient when one storm can sink several vessels. A common risk factor would be needed. The material experiment uses independent passage risk. In the [inquiry experiment](inquiry-v0-1.md#en) a group has a fixed loss count, so outcomes are dependent. Matching seeded runs checks selected inputs. It cannot prove general distributional equivalence.

### How long the past survives

Keep the resulting balances and capacities, open obligations, physical effects and evidence actually created. Each has a carrier and a lifetime. A claim stays open until settlement, a wreck obstructs traffic until clearance, and an archived entry survives as long as its volume does. Discard details when they have no remaining consequences or evidence. A subsequent query may return “unknown”. Never fabricate a missing document retrospectively.

The owner's separate register closes each volume on its thousandth entry with the actual date range. Current statuses carry over. The experiment supports admission, removal, dispatch for repair and return to service. The register contains no voyages or links to ship logs. The existence of an archive gives a passenger no automatic access.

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
