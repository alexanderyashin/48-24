# Спрос, деньги и производство 1911–1941 / Demand, money and production 1911–1941

**GAME-SIMULATION-001 · v0.2.0 · draft · 2026-12-31**

[Денежный оборот / Circulation](../../technical-architecture/demand-v0-1.md) · [Модель / Model](circuit.js) · [Проверки / Checks](circuit.test.js) · [Мощности / Capacity](../../technical-architecture/simulation-v0-1.md) · [Вход / Fixture](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Интерфейс / API](simulator.js) · [Запуск / Runner](run.js) · [Тесты / Tests](simulation.test.js) · [Источники наблюдений / Observation sources](../control/README.md#sources)

## Запуск / Run

Из корня с Node.js 22+ и для сборки с Python 3.11+ / From the root with Node.js 22+ and Python 3.11+ for the offline build

```sh
node products/video-game/drafts/prototypes/simulation/run.js
node products/video-game/drafts/prototypes/simulation/run.js --options '{"credit":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"freeze":216}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"sweep":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"money":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"cut":120,"after":0}'
node products/video-game/drafts/prototypes/simulation/run.js --predict
node products/video-game/drafts/prototypes/simulation/run.js --json
node --test products/video-game/drafts/prototypes/simulation/*test.js
python -S -m tools.maps world
```

RU · Откройте `build/maps/world/simulation-1911-1941.html` без сети. Начните с 1912 года. Посмотрите, какая часть потребности в машинах обеспечена деньгами и что удалось купить. На графике пунктир переключает одно условие — кредит или инвестиции. В таблице ниже сверьте остаток семей, портфель ссуд и баланс банка. Найдите в Казани кредит в марте 1911 года, а затем ввод I26 и списание долга. Измените ставку и проследите судьбу проекта заново.

EN · Open `build/maps/world/simulation-1911-1941.html` offline and select English. Start in 1912. Compare machinery wants, affordable orders and deliveries. The dashed line toggles one factor, credit or investment. Reconcile household cash, outstanding loans and bank balances below. Look up Kazan’s project loan in March 1911, then I26 commissioning and default. Change the rate and follow the project again.

RU · Обычный вызов печатает сводку. `--predict` работает без чтения исторического ряда. `--json` печатает настройки, расчёт и оценку, как кнопка JSON. Данные оценки добавляются после завершения сети. Фиксированный контроль #40 всегда использует свои исходные настройки. Его нельзя считать парным опытом на изменённых условиях.

EN · The default command prints a summary. `--predict` never opens the historical series. `--json` prints options, output and report, matching the JSON button. The reference series enters evaluation after the network finishes. Fixed control #40 always uses its original inputs. Only the dashed curve matches changes in scenario conditions.

RU · Версия 0.2 ведёт месячные счета в `series[].industry.money`, местные бюджеты в `industry.sites[].market` и договоры в `checkpoint.industry`. Годовые поля в `report.rows` суммируют потоки и берут остатки за декабрь. Доходы и расходы даны в условных единицах. Для машин `wants`, `orders` и `bought` даны в кг. В `shortage` входят только необслуженные платёжеспособные заказы. Отчёт и выгрузка JSON относятся к выбранному варианту. Пунктир рассчитывается отдельно.

EN · Version 0.2 reports monthly accounts under `series[].industry.money`, local budgets under `industry.sites[].market` and contracts under `checkpoint.industry`. Annual fields in `report.rows` sum flows and take December balances. Money is synthetic. Machinery `wants`, `orders` and `bought` are kilograms. Only unfilled funded orders enter `shortage`. The report and JSON export describe the selected case. The dashed run is separate.

## Сохранение / Restart

```sh
node products/video-game/drafts/prototypes/simulation/run.js --until 6 --checkpoint > build/state.json
node products/video-game/drafts/prototypes/simulation/run.js --resume build/state.json --predict
```

RU · После сборки каталога `build` первый вызов сохраняет состояние после июня 1911 года. Для перенаправления вывода нужна кодировка UTF-8. Используйте собственное доверенное сохранение той же версии и того же входа. Второй вызов возвращает оставшиеся месяцы без оценки. При работе через API объедините массивы `series` без повторения границы. `Simulator.run(world, options, {until, resume})` возвращает `checkpoint`, `until` исключается. События выходного отчёта служат автору. Сохранение обходится без журнала событий и без прежних рядов.

EN · Once the build directory exists, the first command saves state after June 1911. Use UTF-8 redirection and a trusted checkpoint with the same code and inputs. The second returns the remaining months without scoring. In the API, concatenate the segments’ `series` without overlap. `Simulator.run(world, options, {until, resume})` returns a `checkpoint`. The upper endpoint is exclusive. Events are author diagnostics. The save requires neither the report log nor the earlier series.

| Параметр / Option | Значение по умолчанию / Default | Назначение / Meaning |
| --- | ---: | --- |
| money | true | false воспроизводит исходный режим #41. Старые сохранения продолжаются в нём / false reproduces #41. Old saves continue under their own rules |
| wealth | 100 | Наличные семей на старте, 0–300% стоимости корзины за 30 дней / Starting household cash, 0–300% of a 30-day basket |
| saving, rate | 12, 12 | Доля сбережений 0–100%, годовая ставка по займам 0–60% / Saving share 0–100%, annual loan rate 0–60% |
| credit, sweep | true | Новые займы и распределение накопленных излишков / New loans and distribution of idle surplus |
| freeze | null | Месяц начала годовой паузы выдачи ссуд, 0–371. Январь 1929 = 216 / First month of a 12-month lending pause, 0–371. January 1929 = 216 |
| demand, retention | 100, 70 | Потребность в машинах 50–200%, удержание прибыли 0–100% / Machinery wants 50–200%, profit retained 0–100% |
| fund | 1500000 | Начальный фонд каждого узла 0–10 млн / Opening site fund 0–10 million |
| invest, research, share, pays | true | Новые проекты, испытания, передача описаний, оплата дилером / New projects, trials, sharing descriptions, dealer payment |
| delay, read, trust, inflate | 1, true, true, false | Почта 1–12 мес., чтение, доверие к рынку, двукратное завышение дефицита / Mail 1–12 months, reading, trusting markets, overstating shortages twofold |
| risk, seed | 0, 1911 | Потеря доли водной перевозки в промилле 0–1000, целое зерно 0–2147483647 / Loss per waterborne share in parts per thousand 0–1000, integer seed 0–2147483647 |
| cut, after | null, 50 | С указанного месяца 0–371 заменить спрос на машины на 0–200% от исходного / Replace final machinery demand from month 0–371 with 0–200% of original |
| ask, intervene | null, false | Месяц 0–370 для запроса, задержать первую долю руды на месяц при наличии отправки / Inquiry month 0–370, hold first ore share one month if dispatched |
| dry, change | false | Заданные извне засуха и граница из [месячной модели](../transitions/README.md) / Exogenous drought and border from the [monthly model](../transitions/README.md) |

## Контрольные результаты / Reproduction targets

Условная сеть world-demo-01, 372 месяца / Synthetic world-demo-01, 372 months

| Вариант / Case | Осталось / Active | Покупки семей 1941 / Household spending 1941 | Сталь 1941, кг / Steel 1941, kg | WAPE 1912–1941 |
| --- | ---: | ---: | ---: | ---: |
| Базовый / Default | 11 | 260 515 772 | 5 216 239 | 56.87% |
| credit=false | 11 | 228 263 272 | 4 219 134 | 60.22% |
| sweep=false | 4 | 72 006 086 | 162 958 | 90.19% |
| freeze=216 | 11 | 259 899 392 | 5 275 918 | 56.82% |

### Предыдущий контроль #41 / Previous control #41

Только при `money=false`, включая все строки ниже. Здесь сохранена версия 0.1 с заданным спросом / Only with `money=false` for every row below. These are version 0.1 reference cases with exogenous orders.

| Вариант / Case | Ввод / Open | Расширения / Expand | Закрытия / Close | Осталось / Active | Сталь 1941, кг / Steel 1941, kg |
| --- | ---: | ---: | ---: | ---: | ---: |
| Базовый / Default | 18 | 23 | 16 | 24 | 11 551 250 |
| invest=false | 0 | 0 | 4 | 18 | 8 637 922 |
| retention=0 | 21 | 12 | 30 | 13 | 7 833 132 |
| cut=120, after=0 | 18 | 21 | 29 | 11 | 0 |

RU · В последней строке исчезают только конечные заказы на машины. Нулевой выпуск стали возникает внутри этой маленькой сети с ограниченным набором потребителей. Начальные мощности по стали и машинам составляют 80 и 31 т/сут, конечные в базовом случае — 65,5 и 45. Разделяйте установленную мощность, доступную после износа и фактический выпуск. В `industry` поле `capacity` включает ввод в начале месяца, `usable` учитывает ремонт, `removed` вычитается при закрытии месяца. Порядок товаров в массивах — зерно, уголь, руда, сталь, машины. Массы в кг, мощности в кг/сут.

EN · The last case removes only final machinery orders. Steel production vanishes within this small network with few uses for steel. Steel and machinery start at 80 and 31 t/day and end at 65.5 and 45 in the default case. Separate installed capacity, availability after wear and realised output. In `industry`, `capacity` includes commissioning at the start of the month, `usable` reflects maintenance, and `removed` leaves at month end. Arrays list grain, coal, ore, steel and machinery, in kg or kg/day.

SRC-AY-DEMAND · SRC-AY-SIMULATION · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, программирование, тесты и перевод / design, programming, tests and translation. Проверка автором ожидается / Pending author review.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [simulation](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [accounts.js](accounts.js) — `accounts.js`.
- [circuit.js](circuit.js) — `circuit.js`.
- [circuit.test.js](circuit.test.js) — `circuit.test.js`.
- [industry.js](industry.js) — `industry.js`.
- [lab.html](lab.html) — `lab.html`.
- [run.js](run.js) — `run.js`.
- [signals.js](signals.js) — `signals.js`.
- [simulation.test.js](simulation.test.js) — `simulation.test.js`.
- [simulator.js](simulator.js) — `simulator.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/simulation`

<!-- NAVIGATION:END -->
