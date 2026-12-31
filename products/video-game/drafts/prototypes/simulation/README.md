# Занятость и производство 1911–1941 / Employment and production 1911–1941

**GAME-SIMULATION-001 · v0.3.0 · draft · 2026-12-31**

[Рынок труда / Labour market](../../technical-architecture/labour-v0-1.md) · [Наём / Hiring](labour.js) · [Проверки найма / Labour tests](labour.test.js) · [Денежный оборот / Circulation](../../technical-architecture/demand-v0-1.md) · [Модель / Model](circuit.js) · [Проверки / Checks](circuit.test.js) · [Мощности / Capacity](../../technical-architecture/simulation-v0-1.md) · [Вход / Fixture](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Интерфейс / API](simulator.js) · [Запуск / Runner](run.js) · [Тесты / Tests](simulation.test.js) · [Источники наблюдений / Observation sources](../control/README.md#sources)

## Запуск / Run

Из корня с Node.js 22+ и для сборки с Python 3.11+ / From the root with Node.js 22+ and Python 3.11+ for the offline build

```sh
node products/video-game/drafts/prototypes/simulation/run.js
node products/video-game/drafts/prototypes/simulation/run.js --options '{"migration":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"delay":4}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"wage":50}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"labour":false}'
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

RU · Откройте `build/maps/world/simulation-1911-1941.html` без сети. В 1911 году разверните пути групп, затем помесячный наём. Почему в декабре нет вакансий, если в январе их было 2 400? Сравните судьбу рабочих из Гавра и Шанхая. Увеличьте срок почты и сопоставьте трудоустройство по приезде. Пунктир на графике меняет только одно условие — миграцию, кредит или инвестиции. Внизу видны бюджеты, банк и история предприятий выбранного узла.

EN · Open `build/maps/world/simulation-1911-1941.html` offline and select English. In 1911 expand the journeys and monthly hiring tables. Why are there no vacancies in December after 2,400 in January? Compare workers from Le Havre and Shanghai. Increase mail delay and compare hiring on arrival. The dashed run changes just migration, credit or investment. Inspect budgets, bank balances and the selected site's plant records below.

RU · Обычный вызов печатает сводку. `--predict` работает без чтения исторического ряда. `--json` печатает настройки, расчёт и оценку, как кнопка JSON. Данные оценки добавляются после завершения сети. Фиксированный контроль #40 всегда использует свои исходные настройки. Его нельзя считать парным опытом на изменённых условиях.

EN · The default command prints a summary. `--predict` never opens the historical series. `--json` prints options, output and report, matching the JSON button. The reference series enters evaluation after the network finishes. Fixed control #40 always uses its original inputs. Only the dashed curve matches changes in scenario conditions.

RU · Версия 0.3 ведёт месячные счета в `series[].industry.money`, местные бюджеты в `industry.sites[].market` и договоры в `checkpoint.industry`. Годовые поля в `report.rows` суммируют потоки и берут остатки за декабрь. Доходы и расходы даны в условных единицах. Для машин `wants`, `orders` и `bought` даны в кг. В `shortage` входят только необслуженные платёжеспособные заказы. Отчёт и выгрузка JSON относятся к выбранному варианту. Пунктир рассчитывается отдельно.

EN · Version 0.3 reports monthly accounts under `series[].industry.money`, local budgets under `industry.sites[].market` and contracts under `checkpoint.industry`. Annual fields in `report.rows` sum flows and take December balances. Money is synthetic. Machinery `wants`, `orders` and `bought` are kilograms. Only unfilled funded orders enter `shortage`. The report and JSON export describe the selected case. The dashed run is separate.

RU · Помесячно смотрите `industry.labour` и `industry.sites[].labour`. В `checkpoint.industry.money.homes` ключ группы постоянен. `industry.labour.notices` в сохранении содержит недоставленные объявления. В отчёте `departed` и `arrived` считают людей с повторами, `migrants` — разных людей с начала расчёта. `placed` и `stale` учитывают только соискателей в месяц прибытия. `payroll` — заводские оклады без сдельных выплат. `groups` содержит доход и покупки за период и остатки к концу периода.

EN · Read monthly `industry.labour` and `industry.sites[].labour`. Each group keeps its key in `checkpoint.industry.money.homes`. Saved `industry.labour.notices` holds undelivered offers. Reported `departed` and `arrived` include repeats, while `migrants` counts distinct people since the start. Only jobseekers on arrival enter `placed` and `stale`. The `payroll` measure is plant base pay before piece rates. In `groups`, income and purchases cover the period and balances refer to the end of the period.

## Сохранение / Restart

```sh
node products/video-game/drafts/prototypes/simulation/run.js --until 6 --checkpoint > build/state.json
node products/video-game/drafts/prototypes/simulation/run.js --resume build/state.json --predict
```

RU · После сборки каталога `build` первый вызов сохраняет состояние после июня 1911 года. Для перенаправления вывода нужна кодировка UTF-8. Используйте собственное доверенное сохранение той же версии и того же входа. Второй вызов возвращает оставшиеся месяцы без оценки. При работе через API объедините массивы `series` без повторения границы. `Simulator.run(world, options, {until, resume})` возвращает `checkpoint`, `until` исключается. События выходного отчёта служат автору. Сохранение обходится без журнала событий и без прежних рядов.

EN · Once the build directory exists, the first command saves state after June 1911. Use UTF-8 redirection and a trusted checkpoint with the same code and inputs. The second returns the remaining months without scoring. In the API, concatenate the segments’ `series` without overlap. `Simulator.run(world, options, {until, resume})` returns a `checkpoint`. The upper endpoint is exclusive. Events are author diagnostics. The save requires neither the report log nor the earlier series.

| Параметр / Option | Значение по умолчанию / Default | Назначение / Meaning |
| --- | ---: | --- |
| labour | true | false возвращает общий бюджет узла #42 при money=true / false restores the #42 pooled site account with money=true |
| migration, crossBorder | true, true | Переезды и пересечение границ в текущем месяце / Migration and crossing current borders |
| wage | 100 | Базовый оклад заводов 50–200% / Plant base pay 50–200% |
| search | 2 | Минимальный поиск перед отъездом 1–24 месяца / Minimum search before moving, 1–24 months |
| housing, fare | 20, 100 | Дополнительное жильё 0–100%, множитель тарифа 0–500% / Housing buffer 0–100%, fare scale 0–500% |
| money | true | false воспроизводит исходный режим #41. Старые сохранения продолжаются в нём / false reproduces #41. Old saves continue under their own rules |
| wealth | 100 | Наличные семей на старте, 0–300% стоимости корзины за 30 дней / Starting household cash, 0–300% of a 30-day basket |
| saving, rate | 12, 12 | База сбережений 0–100% с поправкой на роль, годовая ставка по займам 0–60% / Saving base 0–100% with a role multiplier, annual loan rate 0–60% |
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

### Наём и переезды / Hiring and migration

Условная сеть world-demo-01, 372 месяца. Движение за весь срок, безработица и выпуск стали за 1941 год / Synthetic world-demo-01, 372 months. Moves and hiring on arrival cover the entire run. Jobless rates are for December 1941, steel is annual 1941 output.

| Сценарий / Case | Выезды / Person-moves | Люди / Distinct | Сразу наняты / Hired | Без места / Missed | Безработица / Jobless | Сталь, кг / Steel, kg | WAPE 1912–1941 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Базовый / Default | 4 500 | 4 200 | 1 100 | 400 | 40.61% | 112 191 | 89.75% |
| migration=false | 0 | 0 | 0 | 0 | 41.18% | 174 698 | 90.34% |
| crossBorder=false | 300 | 300 | 100 | 0 | 39.85% | 199 461 | 90.25% |
| delay=4 | 5 700 | 5 400 | 900 | 1 000 | 41.18% | 119 547 | 89.84% |
| wage=50 | 28 500 | 13 500 | 5 200 | 4 300 | 39.47% | 381 693 | 84.17% |

RU · Из 166 800 человек в декабре 1911 года в рабочую силу входят 52 700. Безработных 12 100, из них 7 300 ищут от полугода. В декабре 1941 года безработных 21 400. В базовом случае все переезды приходятся на 1911 год. При `delay=4` меняется доставка всех сообщений. Ошибка по стали выросла против #42. Согласованность балансов не доказывает историческое правдоподобие.

EN · Of 166,800 people, 52,700 are in the December 1911 labour force. Of 12,100 unemployed, 7,300 have searched for at least six months. December 1941 records 21,400 unemployed. All default journeys occur in 1911. The `delay=4` scenario changes all mail. Steel error rises relative to #42. Balanced accounts alone cannot establish historical validity.

### Предыдущий контроль #42 / Previous control #42

Во всех строках этой таблицы `labour=false` / Use `labour=false` in every row of this table.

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

SRC-AY-LABOUR · SRC-AY-DEMAND · SRC-AY-SIMULATION · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, программирование, тесты и перевод / design, programming, tests and translation. Проверка автором ожидается / Pending author review.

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
- [labour.js](labour.js) — `labour.js`.
- [labour.test.js](labour.test.js) — `labour.test.js`.
- [run.js](run.js) — `run.js`.
- [signals.js](signals.js) — `signals.js`.
- [simulation.test.js](simulation.test.js) — `simulation.test.js`.
- [simulator.js](simulator.js) — `simulator.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/simulation`

<!-- NAVIGATION:END -->
