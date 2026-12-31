# Собственность и межпоколенческая передача капитала 1911–1941 / Ownership and intergenerational capital transfers 1911–1941

**GAME-SIMULATION-001 · v0.5.0 · draft · 2026-12-31**

[Собственность / Ownership](../../technical-architecture/property-v0-1.md) · [Реестр / Register](property.js) · [Тесты наследования / Succession tests](property.test.js) · [Воспроизводство / Renewal](../../technical-architecture/family-v0-1.md) · [Семья / Household](family.js) · [Тесты семей / Family tests](family.test.js) · [Рынок труда / Labour market](../../technical-architecture/labour-v0-1.md) · [Наём / Hiring](labour.js) · [Проверки найма / Labour tests](labour.test.js) · [Денежный оборот / Circulation](../../technical-architecture/demand-v0-1.md) · [Модель / Model](circuit.js) · [Проверки / Checks](circuit.test.js) · [Мощности / Capacity](../../technical-architecture/simulation-v0-1.md) · [Вход / Fixture](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) · [Интерфейс / API](simulator.js) · [Запуск / Runner](run.js) · [Тесты / Tests](simulation.test.js) · [Источники наблюдений / Observation sources](../control/README.md#sources)

## Запуск / Run

Из корня с Node.js 22+ и для сборки с Python 3.11+ / From the root with Node.js 22+ and Python 3.11+ for the offline build

```sh
node products/video-game/drafts/prototypes/simulation/run.js
node products/video-game/drafts/prototypes/simulation/run.js --options '{"compact":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"compact":false,"buyout":true}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"heirs":1}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"estatePct":20}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"property":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"plots":false,"aid":false,"oddJobs":false}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"fertility":0}'
node products/video-game/drafts/prototypes/simulation/run.js --options '{"family":false}'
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

RU · Откройте `build/maps/world/simulation-1911-1941.html` без сети. В разделе имущества за декабрь 1927 года выберите I8 в Генуе. В таблице виден унаследованный пакет, ниже раскрывается полный список владельцев после расчётов. Для личного кредита выберите 1911 год и фильтр «Личные долги», затем апрель в Галифаксе. В 1941 году сравните число заводов и выпуск стали. По умолчанию пунктир отключает семейное соглашение. График и таблица сравнения рассчитывают оба варианта, остальные карточки показывают выбранный сценарий. Справочные значения ошибок #41–#44 взяты из контрольных прогонов версий.

EN · Open `build/maps/world/simulation-1911-1941.html` offline and select English. Under division of property select Genoa I8 in December 1927. The table shows the inherited block. Expand the owners list to see all holdings after settlement. For personal credit choose 1911, filter by personal debt and select April in Halifax. Compare plant counts and steel output in 1941. By default the dashed line disables the family pact. The plot and comparison table compute both scenarios. Other panels show the selected run. Reference errors for #41–#44 are recorded release controls.

RU · Обычный вызов печатает сводку. `--predict` работает без чтения исторического ряда. `--json` печатает настройки, расчёт и оценку, как кнопка JSON. Данные оценки добавляются после завершения сети. Фиксированный контроль #40 всегда использует свои исходные настройки. Его нельзя считать парным опытом на изменённых условиях.

EN · The default command prints a summary. `--predict` never opens the historical series. `--json` prints options, output and report, matching the JSON button. The reference series enters evaluation after the network finishes. Fixed control #40 always uses its original inputs. Only the dashed curve matches changes in scenario conditions.

RU · Версия 0.5 ведёт месячные счета в `series[].industry.money`, местные бюджеты в `industry.sites[].market` и договоры в `checkpoint.industry`. Годовые поля в `report.rows` суммируют потоки и берут остатки за декабрь. Доходы и расходы даны в условных единицах. Для машин `wants`, `orders` и `bought` даны в кг. В `shortage` входят только необслуженные платёжеспособные заказы. Отчёт и выгрузка JSON относятся к выбранному варианту. Пунктир рассчитывается отдельно.

EN · Version 0.5 reports monthly accounts under `series[].industry.money`, local budgets under `industry.sites[].market` and contracts under `checkpoint.industry`. Annual fields in `report.rows` sum flows and take December balances. Money is synthetic. Machinery `wants`, `orders` and `bought` are kilograms. Only unfilled funded orders enter `shortage`. The report and JSON export describe the selected case. The dashed run is separate.

RU · Помесячно смотрите `industry.labour` и `industry.sites[].labour`. В `checkpoint.industry.money.homes` ключ группы постоянен. `industry.labour.notices` в сохранении содержит недоставленные объявления. В отчёте `departed` и `arrived` считают людей с повторами, `migrants` — разных людей с начала расчёта. `placed` и `stale` учитывают только соискателей в месяц прибытия. `payroll` — заводские оклады без сдельных выплат. `groups` содержит доход и покупки за период и остатки к концу периода.

EN · Read monthly `industry.labour` and `industry.sites[].labour`. Each group keeps its key in `checkpoint.industry.money.homes`. Saved `industry.labour.notices` holds undelivered offers. Reported `departed` and `arrived` include repeats, while `migrants` counts distinct people since the start. Only jobseekers on arrival enter `placed` and `stale`. The `payroll` measure is plant base pay before piece rates. In `groups`, income and purchases cover the period and balances refer to the end of the period.

RU · В `industry.family` и `industry.sites[].family` учитываются демография, зерно и работа других взрослых. В `family.transit` собран баланс пассажиров. В месячном `family.trace` показана первая группа рабочих каждого исходного узла. Это диагностика автора. Сохранение держит текущее состояние в `checkpoint.industry.money.homes[key].kin`, общие итоги — в `checkpoint.industry.family`. В отчёте `grainBought` — купленное зерно, `bought` — купленные машины. `earned` — внутренняя оплата услуг с равным расходом другой семьи. `unfit` — взрослые, временно потерявшие возможность работать. Долгий поиск учитывается по группе основной бригады.

EN · `industry.family` and `industry.sites[].family` cover demography, grain and secondary work. `family.transit` balances passengers. Monthly `family.trace` samples the first worker group of each origin for author inspection. Saves retain current state in `checkpoint.industry.money.homes[key].kin` and totals in `checkpoint.industry.family`. In annual rows `grainBought` is grain purchased, `bought` is machinery. Side work `earned` has an equal expense in another household. `unfit` counts adults temporarily unable to work. Long searches refer to the primary crew as a group.

RU · `industry.events` с типом `estate` показывает доли до выкупа, разбиение личных долгов и кредит завода перед платежом. В `industry.property.plants` видно состояние после расчётов за месяц. В `checkpoint.industry.property` сохраняются представители, связи ветвей, счётчики замены, земля, доли и действующие личные договоры. Для сохранений версий #41–#44 используется прежний режим без назначения прав задним числом.

EN · In `industry.events`, an `estate` records the division before buyouts, personal debt allocation and outstanding plant credit before payment. Inspect `industry.property.plants` after monthly settlement. The save keeps representatives, kin links, replacement counters, land, equity and active personal contracts in `checkpoint.industry.property`. Saves from #41–#44 continue in their original modes without retrospective title allocation.

## Сохранение / Restart

```sh
node products/video-game/drafts/prototypes/simulation/run.js --until 6 --checkpoint > build/state.json
node products/video-game/drafts/prototypes/simulation/run.js --resume build/state.json --predict
```

RU · После сборки каталога `build` первый вызов сохраняет состояние после июня 1911 года. Для перенаправления вывода нужна кодировка UTF-8. Используйте собственное доверенное сохранение той же версии и того же входа. Второй вызов возвращает оставшиеся месяцы без оценки. При работе через API объедините массивы `series` без повторения границы. `Simulator.run(world, options, {until, resume})` возвращает `checkpoint`, `until` исключается. События выходного отчёта служат автору. Сохранение обходится без журнала событий и без прежних рядов.

EN · Once the build directory exists, the first command saves state after June 1911. Use UTF-8 redirection and a trusted checkpoint with the same code and inputs. The second returns the remaining months without scoring. In the API, concatenate the segments’ `series` without overlap. `Simulator.run(world, options, {until, resume})` returns a `checkpoint`. The upper endpoint is exclusive. Events are author diagnostics. The save requires neither the report log nor the earlier series.

| Параметр / Option | Значение по умолчанию / Default | Назначение / Meaning |
| --- | ---: | --- |
| property | true | false возвращает #44 при family=true. Требует включённых семей / false restores #44 with family=true. Requires the family model |
| heirs | 3 | До 1–3 ветвей на наследство / Maximum of 1–3 branches per estate |
| estatePct | 1 | Доля денег и личного долга представителя, 1–100% / Representative’s share of pooled balances and personal debt, 1–100% |
| compact | true | Согласие на расширение и выплату излишков без единоличного большинства / Pact permits expansion and surplus release without a single majority holder |
| buyout | false | Попытка выкупа из наличных первой ветви / Attempt buyout with the first branch’s cash |
| family | true | false сохраняет фиксированный состав групп #43. Требует labour=true и money=true для включения / false keeps fixed #43 groups. Requires labour=true and money=true to enable |
| fertility | 100 | Рождений на 1 000 в расчётной возрастной группе за год, 0–180 / Annual births per 1,000 in the model's reproductive band, 0–180 |
| plots, aid, oddJobs | true | Домашний урожай, передача зерна и подработки / Home harvest, grain sharing and side work |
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

### Передача капитала / Transfer of capital

RU · Передачи пакетов и выкупы за 372 месяца. Один завод может передаваться неоднократно. Число действующих заводов, совладение и отсутствие полномочий одобрить расширение даны за декабрь 1941 года. Сталь за весь 1941 год. WAPE сравнивает индексы мировой выплавки стали за 1912–1941 годы при базе 1911 = 100.

EN · Transfers and buyouts over 372 months. One plant can change hands several times. Active, co-owned and blocked plant counts refer to December 1941. Steel covers 1941. WAPE compares annual world steel indices over 1912–1941 with 1911 = 100.

| Вариант / Case | Пакеты / Transfers | Выкуп / Buyouts | Работают / Active | Совладение / Shared | Блокировка / Blocked | Сталь, кг / Steel, kg | WAPE |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Соглашение / Default pact | 29 | 0 | 6 | 6 | 0 | 914 527 | 83.92% |
| compact=false | 25 | 0 | 7 | 7 | 7 | 545 234 | 88.28% |
| compact=false, buyout=true | 26 | 5 | 5 | 4 | 4 | 629 113 | 88.32% |
| heirs=1 | 16 | 0 | 5 | 0 | 0 | 700 020 | 85.41% |
| estatePct=20 | 29 | 0 | 6 | 6 | 0 | 978 391 | 83.68% |
| property=false (#44) | — | — | 6 | — | — | 1 043 556 | 83.51% |

RU · Из 1 220 случаев базового прогона 1 060 дали нескольких получателей, 138 остались под опекой, 22 получили одного преемника. Передано 1 138 226 единиц денег и вкладов и 50 769 прав землепользования с повторами. Из 16 749 переданного долга одна единица сменила должника повторно. Погашено 16 505, потеряно банком 23, осталось 220. В сценарии выкупа на 5 сделок ушло 4 104 034 единицы. В 21 случае средств не хватило. Соглашение затрагивает и инвестиции, и распределение излишков. Разница выпуска отражает оба эффекта и последующие изменения в сети. Ошибка базового варианта выросла относительно #44 на 0,41 процентного пункта. Историческая точность остаётся низкой.

EN · Of 1,220 default settlements, 1,060 involved multiple recipients, 138 went into custody and 22 had one successor. Cash and deposits of 1,138,226 and 50,769 land units passed including repeats. One unit of the 16,749 transferred principal passed twice. Heirs repaid 16,505, the bank lost 23 and 220 remained. In the buyout scenario 5 deals cost 4,104,034 units. Another 21 lacked funding. The pact affects both investment and surplus distribution. Output differences reflect both channels and subsequent network responses. The default error rose by 0.41 percentage points from #44. Historical fit remains poor.

### Предыдущий контроль #44 / Previous control #44

Во всех строках этой таблицы `property=false` / Use `property=false` in every row of this table.

RU · Население и занятость за декабрь 1941 года. Нехватка — доля непокрытого годового минимума зерна за 1941 год по всем группам. Последняя колонка сравнивает индекс выпуска стали с контрольным рядом 1912–1941 годов.

EN · Population and work refer to December 1941. The gap is the unmet fraction of annual minimum grain across groups in 1941. The last column compares the steel index with the 1912–1941 reference.

| Вариант / Case | Население / Population | Рабочая сила / Labour force | Заняты / Employed | Безработица / Jobless | Нехватка / Gap | WAPE |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Базовый / Default | 205 097 | 55 520 | 37 750 | 32.01% | 2.37% | 83.51% |
| plots=false | 201 113 | 53 263 | 36 095 | 32.23% | 3.85% | 84.85% |
| aid=false | 173 029 | 44 253 | 36 665 | 17.15% | 9.90% | 83.71% |
| oddJobs=false | 197 907 | 52 289 | 35 333 | 32.43% | 5.21% | 87.25% |
| plots=false, aid=false, oddJobs=false | 154 647 | 38 528 | 33 686 | 12.57% | 23.80% | 87.49% |
| fertility=0 | 79 387 | 31 695 | 20 609 | 34.98% | 0.05% | 86.05% |

RU · С января 1911 года до конца 1941 года в базовом опыте родились 154 004, умерли 115 707 человек. В рабочий возраст вошли 95 595 человек, вышли 51 078. Первый год открывают 166 800 человек. На конец 1941 года действуют шесть предприятий. По сравнению с #43 ошибка по стали снизилась, однако модель по-прежнему плохо воспроизводит историю. Нужна независимая проверка демографии и доступа к еде.

EN · In the default run from January 1911 to December 1941 there are 154,004 births and 115,707 deaths. Working age gains 95,595 entrants and loses 51,078 to ageing. The initial population is 166,800. Six plants remain at the end of 1941. Steel error declines relative to #43 but historical fit remains poor. Demography and food access need independent validation.

### Предыдущий контроль #43 / Previous control #43

Во всех строках этой таблицы `family=false` / Use `family=false` in every row of this table.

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

SRC-AY-PROPERTY · SRC-AY-FAMILY · SRC-AY-LABOUR · SRC-AY-DEMAND · SRC-AY-SIMULATION · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, программирование, тесты и перевод / design, programming, tests and translation. Проверка автором ожидается / Pending author review.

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
- [family.js](family.js) — `family.js`.
- [family.test.js](family.test.js) — `family.test.js`.
- [industry.js](industry.js) — `industry.js`.
- [lab.html](lab.html) — `lab.html`.
- [labour.js](labour.js) — `labour.js`.
- [labour.test.js](labour.test.js) — `labour.test.js`.
- [property.js](property.js) — `property.js`.
- [property.test.js](property.test.js) — `property.test.js`.
- [run.js](run.js) — `run.js`.
- [signals.js](signals.js) — `signals.js`.
- [simulation.test.js](simulation.test.js) — `simulation.test.js`.
- [simulator.js](simulator.js) — `simulator.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/simulation`

<!-- NAVIGATION:END -->
