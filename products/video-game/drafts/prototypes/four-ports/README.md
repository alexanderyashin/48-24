# Четыре порта / Four ports

**GAME-FOUR-PORTS-001 · v0.1.0 · draft · 2026-12-30**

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
- [test.js](test.js) — `test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/four-ports`

<!-- NAVIGATION:END -->
