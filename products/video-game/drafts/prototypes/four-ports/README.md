# Четыре порта / Four ports

**GAME-FOUR-PORTS-001 · v0.1.4 · draft · 2026-12-31**

[Единый расчёт / Integrated run](../simulation/README.md) · общий расчёт потерь при перевозке по воде / shared waterborne loss calculation. SRC-AY-SIMULATION · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Архитектура / Architecture](../../technical-architecture/oc-simulator-v0-1.md) · [Интерфейс / Player UI](index.html) · [Персонаж / Journey](journey.js) · [Рейс / Voyage](engine.js) · [Проверки / Tests](test.js)

## Проба одного путешествия

Откройте локальный index.html в современном браузере. Оставьте оба файла JavaScript рядом. Сервер, доступ в сеть и пакеты не нужны. Игровая проба на русском. Один герой должен застать судно в C. Сеанс начинается в конторе в 08:00 первых суток. Действия занимают время. Обновление страницы начинает новую партию.

- Сравните два пути. Останьтесь на дежурстве до следующего выпуска и разверните карту. В отдельной партии купите билет, дойдите до вокзала и отправляйтесь поездом. Лист конторы с собой взять нельзя.
- В поезде можно проспать передачу и остановку. На стоянке купите газету, оставьте её непрочитанной и сравните личные сведения с содержанием карманной карты. Затем прочтите и отдельно нанесите отметку.
- На узловой станции есть платный телеграф. На перрон нужно выйти и успеть вернуться в вагон. Ответ ждёт на конечной станции. Квитанция подтверждает оплату запроса. Она не раскрывает ответ.
- На набережной нужно осмотреть рейд. Если придётся ждать, ещё раз посмотрите на причал. У трапа вахтенный заново проверит возможность посадки. Проба завершается при посадке, пропуске пересадки или исчерпании доступных действий.

## One journey

Open the local index.html in a modern browser with both JavaScript files beside it. No server, network or packages are required. The player interface is in Russian. One traveller wants to catch the vessel at C. The session begins at the office at 08:00 on the first day. Actions take time. Reloading starts a new session.

- Compare staying on duty for tomorrow's map with buying a ticket, walking to the station and taking the train in a separate playthrough. The office sheet stays behind.
- You can sleep through the broadcast and intermediate stop. Buy a paper at the stop and leave it unread. Compare personal knowledge and the pocket map. Read and then mark the map as separate actions.
- The junction has a paid telegraph. Step onto the platform and reboard before departure. Collect the reply at the destination. The receipt confirms payment without disclosing the reply.
- At the quay, look out over the roadstead. If necessary, wait and inspect the berth again. Boarding requires a fresh check at the gangway. The trial ends upon boarding, missing the connection or exhausting available actions.

## Условные параметры / Synthetic fixture

| Порт / Port | Км от A / km from A | Обработка, мин / Service min | Зерно, т / Grain t | Топливо, кг / Bunker kg | Доставка в контору, мин / Report lag min |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 0 | 360 | +100 | 600 | 60 |
| B | 72 | 120 | −40 | 900 | 180 |
| C | 216 | 120 | +20 | 1080 | 300 |
| D | 432 | 120 | −80 | 0 | 180 |

Все числа условны. Перемещение в одном измерении по 200 м/мин, расход 1 кг/мин только на ходу. В конце обработки одновременно проводятся погрузка, выгрузка и бункеровка, затем уходит донесение. Партии AB, AD, CD имеют массу 40, 60 и 20 т. Ненаблюдаемые суда не требуют графики. В основной поездке причал C занят до 10:00 вторых суток. Ход судна и остановки поезда независимы.

All figures are synthetic. Motion is one-dimensional at 200 m/min, consuming 1 kg/min only under way. Service completion commits all transfers and bunkering, then sends a report. Lots AB, AD and CD weigh 40, 60 and 20 t. Unobserved vessels require no graphics. In the player journey the berth at C is occupied until 10:00 on day two. The train timetable is independent of the vessel.

День 1 начинается в 00:00. Сводка в 08:00 учитывает доставленные к этому моменту сообщения, включая ровно 08:00. Позднее старое донесение не вытесняет более новое наблюдение. Для редакции действует отдельная задержка в три часа. Приёмник доступен в вагоне для одного выпуска в 22:00, газета D2 поступает на узловой в 06:00. Стоянка длится 20 минут. Запрос доходит до порта за 20 минут после оплаты, ответ ещё через 120 минут поступает на конечную. Цены, набор средств связи, маршрут и служебный пропуск служат условиями проверки. Историческая дата и наличие этих средств в конкретном поезде требуют отдельного обоснования.

Day one starts at 00:00. The 08:00 office edition includes messages delivered by that time, including exactly 08:00. An older observation arriving late cannot displace a newer one. Press dispatches take three hours. The carriage receiver carries one bulletin at 22:00. The D2 paper reaches the junction at 06:00. The stop lasts 20 minutes. A paid inquiry reaches the port in 20 minutes, with a further 120 minutes for the reply to reach the terminus. Prices, channels, route and pass are test conditions. Their historical availability on any particular train is unverified.

## Проверка вне игры / Outside play

Разработчики отдельно открывают [audit.html](audit.html). Переключение сценариев, осмотр условной единицы груза AD/13 и доступ к фактам существуют только в этой лаборатории. Каждый вариант восстанавливается от начала до выбранного момента. В автоматическом режиме наблюдение включено на интервалах [930, 1020) и [1910, 1930) минут. В самой поездке запрос детализации возникает при осмотре и посадке. Два интерфейса не передают друг другу сведения или состояние.

Developers open [audit.html](audit.html) separately. Changing scenarios, inspecting a one-tonne unit AD/13 and seeing world facts belong exclusively to this laboratory. Each variant replays up to the requested instant. Automatic observation windows are [930, 1020) and [1910, 1930) minutes. In the journey, observation and boarding request detail. The two interfaces share no session or information.

Из корня репозитория / From the repository root, Node.js 22+

```sh
node --test products/video-game/drafts/prototypes/four-ports/test.js
```

В каждом из четырёх сценариев проверяется 5 101 момент времени с шагом в минуту, отдельные переходы у событий, сохранение пломбы после ста циклов, местный доступ и отсутствие утечек через интерфейс. Это проверка конечной модели. Режимы используют общую логику портов. Независимые контрольные числа заданы в тестах. Нет постоянного сохранения, сети NPC, многопользовательского сервера и исторической калибровки.

Tests cover 5,101 minute boundaries in four scenarios, event boundaries, a seal retained over 100 cycles, local access and interface leaks. This is a finite model. Modes share port logic. Tests include independent reference values. No persistent saves, NPC network, multiplayer server or historical calibration.

**Происхождение / Provenance.** SRC-AY-OBSERVER · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · сценарий, код, оформление, тесты и перевод / fixture, code, UI, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Права проекта / Project rights](../../../../../LICENSE).

<a id="material"></a>

## Баржа в экономике 1911 года / A barge in the 1911 economy

[Связь с потоками / Adapter](material.js) · [Реестр / Register](registry.js) · [Сеть / Network](../../../../../tools/maps/world/README.md) · [Проверки / Checks](material.test.js) · [Архив / Archive tests](registry.test.js)

Из корня репозитория / From the repository root

```sh
python -S -m tools.maps world
node --test tools/maps/world/test.js products/video-game/drafts/prototypes/four-ports/*test.js
```

Откройте **`build/maps/world/voyage-1911.html`** без сети. Файл material.html в исходниках служит шаблоном. Выберите гибель V1 и передвигайте дату. Сравните судьбу сведений при трёх вариантах пути свидетеля. Повторите без обратной почты. В режиме «Статистика» можно менять вероятность и начальное число. Ведомость и суточные массивы нужны авторам только на время сравнения. Они не поступают герою.

Open **`build/maps/world/voyage-1911.html`** offline. The source material.html is a template. Lose V1 and move the date slider. Compare the three witness cases. Repeat without return mail. Statistical mode accepts a probability and a seed. This Russian-language report and its daily arrays are temporary diagnostics for authors. They supply no information to the character.

| Этап / Stage | Что проверяем / Check |
| --- | --- |
| 1 мая / May | Казань → Нижний Новгород, 375 км за 4 суток. 38 т зерна из рассчитанной отправки. Два судна по 19 т, на каждое приходится 71,25 из 142,5 кг топлива. / Kazan → Nizhny Novgorod, 375 km in four days. A computed dispatch of 38 t grain, two hulls with 19 t each and 71.25 kg apiece of the 142.5 kg fuel issue. |
| 2 мая / May | После суток поминутного расчёта 19 т V1 возвращаются в общую поставку. Повторного списания нет. / After one day of minute steps, V1 returns 19 t to the shared shipment with no second debit. |
| 3 мая / May | Одна проверка риска на середине пути. После гибели груза бронь остаётся до назначенного срока. / One risk check at midpoint. A booking survives an unseen loss until the scheduled appointment. |
| 5 мая / May | При гибели одной баржи склад принимает 19 т вместо 38. Запас зерна к вечеру 270,45 т против 289,45 т. / With one casualty, 19 t arrive instead of 38. Closing stocks are 270.45 t versus 289.45 t. |
| 7 мая / May | Без потерь остаётся 270 т, с одной потерей 251 т, с двумя 232 т. / Stocks are 270 t with no loss, 251 t with one casualty and 232 t with two. |
| 31 декабря / December | При одной потере и работающей почте из Казани отправлено за год дополнительно 19 т зерна. Остаток там на 19 т меньше. Неудовлетворённый спрос на зерно в Нижнем не вырос. / With return mail, one loss leads to 19 t of extra annual grain shipments from Kazan and 19 t less stock there. Unmet grain demand in Nizhny Novgorod did not increase. |

<a id="signals"></a>

### Как доходит известие / How news travels

Здесь сохраняется исходное правило принятия показаний. [Цена показаний](../information/README.md) использует тот же рейс с отдельной проверкой лжи, ошибки, молчания, доверия и последующих возражений.

This report retains the original rule for accepting testimony. [The cost of testimony](../information/README.md) uses the same voyage to test lies, error, silence, trust and later challenges.

[Носители / Carriers](signals.js) · [Заказы / Orders](../../../../../tools/maps/world/flow.js) · [Проверки / Checks](material.test.js)

Таблица относится к условному майскому рейсу. График согласован заранее. Суда на одном направлении идут вне видимости друг друга. Для каждой потерянной баржи в опыте с выжившими есть свой очевидец. Устное свидетельство может остановиться на любом участке.

The May run uses an agreed schedule. Vessels sharing a route travel out of sight of one another. Each casualty in a survivor trial has its own witness. Transmission can stop at any link.

| Дата / May | Доступный факт или действие / Local observation or action |
| --- | --- |
| 1 | Казань записывает выход. В Нижнем есть график. / Kazan records departure. Nizhny has the schedule. |
| 3 | Крушение. Никто на берегу ещё не получил показаний. / Wreck. No testimony has reached a shore office. |
| 5 | Приёмщик видит недопоставку и при наличии почты отправляет заявку на недостающий тоннаж. / The receiving clerk sees a shortfall and can post an order for that quantity. |
| 6 | В варианте с дорогой очевидец проходит 60 км за трое суток. На станции записывают показания. / In the road case a survivor walks 60 km in three days. A postal station records the account. |
| 8 | Курьер приносит показания в Нижний. Отдельно заявка от 5 мая доходит до Казани по железной дороге. / A courier brings testimony to Nizhny. Independently, the 5 May order reaches Kazan by rail. |
| 11–13 | Копия показаний приходит в Казань 11-го. Посыльный передаёт её владельцу 12-го. По правилам опыта он принимает показания и списывает судно. 13-го страховщик получает заявление. / Testimony reaches Kazan on the 11th. A messenger brings it to the owner on the 12th. The owner accepts it and removes the vessel under the trial policy. The insurer receives a filing on the 13th. |
| 13–19 | При одной потере и доставленной заявке первая дополнительная партия отправляется 13-го, прибывает 17-го. Остатки в Нижнем сравниваются с контролем 19-го. / For one loss with a delivered order, the first extra load leaves on the 13th and arrives on the 17th. Stock in Nizhny catches up on the 19th. |

В другом варианте до контакта 240 км. На двухсотом километре носитель погибает. Порты и обе организации получают ровно те же сведения, что в прогоне без очевидцев. Почта может доставить заказ на зерно независимо от этого исхода. Без обратной почты показания, дошедшие до Нижнего, там и остаются. В отдельном зимнем тесте порт X записывает выход 19 января. Это проверка распространения сведений, судоходство на Волге зимой из неё не следует.

In the other walking case first contact is 240 km away. The carrier dies at kilometre 200. Both ports and both organisations have exactly the same information as with no witness. The grain order can travel independently. Without return mail, testimony reaching Nizhny stays there. A separate winter test records departure from X on 19 January. It checks information propagation and makes no claim about winter navigation on the Volga.

### Условия проверки

- У V1 общий с четырьмя портами механизм раскрытия трюма и сохранения исключений. Это отдельный опыт с одним участком и собственной шкалой времени. Данные берутся из профиля `nodes` после сборки модели. Расчёт требует двух равных целочисленных долей в тоннах. Закрытая линия, исчезнувший маршрут или недостаточный груз для пломбы приводят к отказу.
- В контроле весь рейс ведёт суточный расчёт. В подробном варианте V1 ведётся отдельно до потери или приёмки. В третьем варианте она сворачивается 2 мая. Во всех трёх пломба по запросу требует краткого осмотра. Сверяем годовые расчёты со всеми суточными массивами, приёмку и следы. Без аварий результат дополнительно сверяется с исходной сетью без выделения.
- Если вероятность гибели на проходе равна $p$, число потерь в группе из $n$ одинаково подверженных риску судов имеет биномиальное распределение при независимых исходах. Генератор пропускает серии уцелевших судов по геометрическому распределению. Порядок судов задан заранее. Район в пробе равен одному речному участку. Повторение исхода зависит от начального числа, участка и даты отправки. Историческая частота неизвестна.
- Условная компания F1 принимает два судна на баланс в начале опыта. Будущая пропускная способность задана извне при допущении о резерве судов. Страховщик открывает дело при получении заявления по застрахованному грузу. Тариф, деньги и срок выплаты не моделируются. Выданное топливо уже списано.
- Книга на 1 000 записей закрывается по заполнении. Проверка охватывает 1914–1916 годы независимо от опыта 1911 года. При внешнем архивировании синхронный обработчик должен подтвердить сохранение тома или сообщить об ошибке. В памяти остаются статусы, открытая книга и данные для её восстановления. Без обработчика тома остаются в памяти. Повтор закрытого номера пропускается без чтения архива. Постоянное хранилище не подключено.

### Trial conditions

- V1 shares the hold expansion and exception mechanism with Four Ports. This is a separate single-leg experiment with its own clock. The compiled `nodes` profile supplies the data. Two equal whole-tonne shares are required. Closed or missing routes and loads too small for a requested seal fail explicitly.
- The daily solver controls the entire reference shipment. The detailed run separates V1 until loss or receipt. The adaptive run rejoins it on 2 May. Requesting a seal requires a brief inspection in every mode. Compare annual results including daily arrays, receipt and surviving traces. Without casualties also check against the original network with no extraction.
- With independent passage risk $p$ for each of $n$ equally exposed vessels, the loss count is binomial. The sampler skips geometric runs of survivors in fixed vessel order. One river leg represents the district here. Replay uses the seed, leg and departure date. The historical rate is unknown.
- Synthetic owner F1 admits both vessels at the start. Future capacity is exogenous, assuming spare hulls. The insurer opens a claim upon receiving a filing for covered cargo. There is no pricing, cash or settlement model. Issued fuel stays debited.
- A volume closes after 1,000 entries. The 1914–1916 test is separate from the 1911 voyage. An external synchronous sink must persist the volume or signal failure. Keep statuses, the open volume and its recovery data in memory. Without a sink the archive stays in memory. Replaying a sealed position skips it without consulting the archive. No persistent store is connected.

**Происхождение / Provenance.** SRC-AY-FLEET · SRC-AY-CARRIERS · SRC-AY-TESTIMONY · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · опыт, реализация, проверка и перевод / experiment, implementation, checks and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #29](https://github.com/alexanderyashin/48-24/tree/ae504359c3291d63d48436e63eeca310fecf5c3c).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [four-ports](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [audit.html](audit.html) — `audit.html`.
- [engine.js](engine.js) — `engine.js`.
- [index.html](index.html) — `index.html`.
- [journey.js](journey.js) — `journey.js`.
- [material.html](material.html) — `material.html`.
- [material.js](material.js) — `material.js`.
- [material.test.js](material.test.js) — `material.test.js`.
- [registry.js](registry.js) — `registry.js`.
- [registry.test.js](registry.test.js) — `registry.test.js`.
- [risk.js](risk.js) — `risk.js`.
- [signals.js](signals.js) — `signals.js`.
- [test.js](test.js) — `test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/four-ports`

<!-- NAVIGATION:END -->
