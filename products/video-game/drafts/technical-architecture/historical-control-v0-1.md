---
id: "PRODUCT-VIDEO-GAME-014"
title: "Исторический контроль 1911–1941 / Historical control 1911–1941"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-CONTROL, PRODUCT-VIDEO-GAME-003 v0.1.4, PRODUCT-VIDEO-GAME-009 v0.1.2, PRODUCT-VIDEO-GAME-013 v0.1.0, GAME-TRANSITIONS-001 v0.1.1, GAME-CONTROL-001 v0.1.0, SRC-IISI-1983, SRC-IISI-1978, SRC-CA-STEEL-1956"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · проект проверки, сверка рядов, программирование, тесты и перевод / design, data checks, implementation, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Можно ли доверять исторической развилке? / Can we trust a historical divergence?

[Русский](#ru) · [English](#en) · [Запуск и источники / Run and sources](../prototypes/control/README.md) · [Код / Code](../prototypes/control/control.js) · [Симулятор / Simulator](world-simulation-v0-1.md)

<a id="ru"></a>

## Русский

**Два мира могут выплавить одинаковое количество стали в 1932 году. Один потерял половину заказов, другой за десять лет почти не изменился. При следующем заказе у них окажутся разные свободные мощности, долги и рабочие.** В духе OC проверяем различия, способные изменить последующие действия. Одного совпавшего числа для этого мало.

Черновик для авторов и разработчиков. [Основа после #39](https://github.com/alexanderyashin/48-24/tree/b23446e1a343eaec0a54bb10b3fb60749b667d32) и [статус решений](../../../../studio/registers/decisions.csv) сохранены. Исторический контроль ведём отдельно от игровой ветви. Правила применения описаны ниже. Работающий опыт охватывает один показатель и две разные постановки.

### Что исполняется сегодня

| Вопрос | Код и граница результата |
| --- | --- |
| Есть ли расчёт запасов и перевозок? | [Суточная сеть](../../../../tools/maps/world/flow.js) и [месячный расчёт](../prototypes/transitions/horizon.js) выполняют разные приближения. В этой проверке выбран месячный расчёт с условной [сетью](../../../../world/economy/drafts/resources-and-supply/flow-example.json). |
| Считаются ли все механики одновременно? | Нет. [Предложения](../prototypes/proposals/README.md), [передача опыта](../prototypes/diffusion/README.md) и [открытия](../prototypes/discovery/README.md) имеют самостоятельные опыты. В последнем сроки и затраты вычисляются, качественный ответ лампы задан. Эти опыты не создают автоматически новые мощности в месячной сети. |
| Где в коде убрали развилку? | Месячная сеть не содержит политика или покушения. Не запускаем сюжет с выжившим Столыпиным и не навязываем сети пробные засуху, изменение границы или задержку. Обе политические биографии сейчас дали бы один и тот же расчёт. Эффект личности пока не измерим. |
| Насколько сеть похожа на мир? | 19 узлов, 41 линия, пять товаров и условные коэффициенты. Сумму выпуска стали на этих узлах можно сопоставить с миром лишь как диагностический индекс. Сопоставимость абсолютных объёмов, состава стали и географии не установлена. |

### Протокол для следующих версий

1. **Зафиксировать начало.** Сохранить ревизию кода, исходный срез, единицы, территориальные границы, обязательства, перевозки в пути и происходящие до сентября 1911 года события. В исторической ветви сохранить реальный исход покушения. Удалить весь набор зависимых авторских вмешательств. Ветвь с выжившим Столыпиным имеет общий срез до события. Отдельно записывать каждое последующее вмешательство.
2. **Заранее определить, что считаем известным.** Для каждой проверки отметить вход, условие эксперимента, оцениваемый выход, данные для подбора коэффициентов и пропуски. Например, если закрытие границы подано на вход, можно проверять недопоставку и обходной путь. Дата закрытия перестаёт быть достижением модели. Если дана фактическая выплавка чугуна, получаем условную оценку стали. Сведения авторов из будущего остаются недоступными участникам.
3. **Сначала посчитать, затем открыть ответы.** Зафиксировать расчёт, не заглядывая в таблицу наблюдаемых результатов. Сверить единицы, календарь, запасы на дату и потоки за период. При изменении границ вести параллельно постоянную географию и отчётность соответствующего года. Разрыв покрытия показывать явно. В этой версии неполный ряд отклоняется. Нулём заменять пропуски нельзя.
4. **Разделить виды проверки.** Для автономного прогона фиксировать только начальное состояние, допустимые внешние условия и правила. Для условного воспроизведения подать известное возмущение и сравнить передачу последствий. Для технической проверки требовать баланса и совпадения состояния после восстановления. [Смена детализации](transitions-v0-1.md) сама по себе не должна ни сдвигать цены, ни добавлять участников. Прохождение одной проверки не засчитывать за другую.
5. **Проверять путь.** Для каждого ряда сравнивать уровни, систематическое отклонение, переломы, глубину спада и время возврата. Сравнить хотя бы с сохранением исходного уровня и проверить чувствительность к выбору первого года. Для событий отдельно считать преждевременные, пропущенные и ложные срабатывания. Задать допустимые интервалы до оценки с учётом точности источника. Проверять, что совпали и предшествующие изменения. Отгрузка без металла нарушает баланс даже при точном годовом итоге.
6. **Отделить разработку от итоговой проверки.** Открытые исторические данные этого опыта уже просмотрены. При доработке они служат для диагностики и регрессии. На следующем цикле до подбора параметров отложить целые периоды, регионы и показатели. При случайных событиях заранее фиксировать наборы начальных состояний генератора, сравнивать распределения и доли попаданий в интервалы. Один удачный прогон ничего не говорит о частоте исхода.
7. **Найти первую причину.** По первой ошибке пройти от выпуска к спросу, мощности, занятости, остаткам, доступности сырья и пути доставки. Проверить каждую версию отдельным опытом с изменением одного входа. Зафиксировать, что могло бы её опровергнуть. Не ставить календарный множитель ради совпадения с таблицей. Если исторические данные противоречат друг другу, сохранять версии и различия охвата.

### Что считать проверенным

В [первом прогоне](../prototypes/control/README.md) полный 1941 год включён. Совпадение по уровню в 1932 году соседствует с пропущенным спадом. Выше расчётного предела сети лежат десять годовых индексов при базе 1911 года. При базе 1912 года таких лет три. Первый год сильно зависит от заполнения складов. Конкретный вывод устойчив к обеим базам — сеть не передаёт исторические колебания. Для выводов о мировой динамике стали её использовать рано.

Дальнейшие проверки требуют отдельных измерений. Для региона нужны выпуск, ввоз, вывоз и запасы в одних границах. Для цены нужны один сорт, базис поставки, валюта и сопоставимая покупательная способность. Для [изобретения](discovery-v0-1.md) сравнивать отдельно опыт, публикацию, коммерческую партию и долю освоивших способ. Для союза — состав, дату вступления, выход и изменение торговых связей. Ни один из этих рядов здесь не оценён.

Предлагаем допускать **конкретный вывод** в пределах проверенного масштаба, когда соблюдены балансы, сопоставимо покрытие, есть преимущество перед заранее выбранным простым прогнозом на отложенных данных, пройдены проверки важных переломов и устойчивости. Для каждой другой области сохранять свой статус. Дату отдельного решения человека допустимо оставить неопределённой даже при хорошем воспроизведении отрасли.

После проверки сравнивать пары расчётов с общими начальными условиями и совпадающими независимыми возмущениями. Сдвиг равен разнице между альтернативным и историческим расчётом. Отдельно показывать ошибку исторического расчёта относительно наблюдений и разброс пар. Если предполагаемый эффект тонет в этих неопределённостях, направление или величину оставляем открытыми. Состоявшиеся факты в игровой ветви не стираются для улучшения совпадения.

<a id="en"></a>

## English

**Two economies can make the same amount of steel in 1932. One lost half its orders while the other barely changed for a decade. Their spare capacity, debt and workforce can differ when a new order arrives.** In OC terms, test distinctions that change subsequent actions. A match on one observation is insufficient.

Draft for authors and developers. Preserve the [post-#39 baseline](https://github.com/alexanderyashin/48-24/tree/b23446e1a343eaec0a54bb10b3fb60749b667d32) and [decision statuses](../../../../studio/registers/decisions.csv). The historical control stays outside the game branch. The protocol below extends beyond the executable trial, which covers one indicator under two different designs.

### Executable scope today

| Question | Code and limit |
| --- | --- |
| Are stocks and shipments computed? | The [daily network](../../../../tools/maps/world/flow.js) and [monthly solver](../prototypes/transitions/horizon.js) implement different approximations. This test runs the monthly solver with a [synthetic network](../../../../world/economy/drafts/resources-and-supply/flow-example.json). |
| Do all mechanisms run together? | No. [Proposals](../prototypes/proposals/README.md), [diffusion](../prototypes/diffusion/README.md) and [discovery](../prototypes/discovery/README.md) have separate trials. The latter computes expenses and timing with a predefined qualitative lamp response. They do not automatically add capacity to the monthly network. |
| Where is the divergence removed? | The monthly network contains no politician or assassination. We do not run the survival scenario or impose a toy drought, border change or delay. Either political biography would currently produce identical figures. The personal effect remains unmeasured. |
| How representative is the network? | 19 nodes, 41 lanes, five goods and hypothetical coefficients. Comparing aggregate steel output with world production is a diagnostic shape check only. Absolute scale, steel definition and geographical coverage have no established correspondence. |

### Protocol for later versions

1. **Freeze the starting point.** Keep the code revision, snapshot, units, borders, obligations, shipments in transit and events before September 1911. Preserve the historical outcome of the assassination in the historical branch. Remove all dependent author interventions. The survival branch shares the pre-event snapshot. Record each subsequent intervention separately.
2. **Specify known information up front.** Label inputs, imposed conditions, targets, fitting data and gaps. If a border closure is supplied, assess lost deliveries and rerouting. The closure date earns no credit. Observed pig iron supports a conditional steel estimate. Actors cannot access the authors’ future information.
3. **Run before opening the answers.** Persist the calculation before reading targets. Reconcile units, calendars, point-in-time stocks and period flows. When borders change, report fixed geography alongside contemporary reporting units. Expose coverage gaps. This version rejects incomplete series and never substitutes zero.
4. **Separate test types.** Autonomous runs freeze starting conditions, admissible external inputs and rules. Conditional runs supply a shock and assess propagation. Engineering tests enforce conservation and equality after resuming. [Resolution changes](transitions-v0-1.md) alone must preserve prices and participants. Success in one test earns no credit in another.
5. **Test trajectories.** Check levels, signed bias, turning points, depth and recovery. Compare against at least a constant starting level and vary the anchor. Count early, missed and false events separately. Set tolerances in advance with source precision in mind. Check precursors too. Shipment without metal fails conservation even with a correct annual total.
6. **Separate development from final assessment.** The trial’s public reference series have already been inspected. They are now diagnostic and regression data. Reserve entire periods, regions and indicators before fitting the next model. For stochastic events, preselect random seeds, compare distributions and interval coverage. A single successful run says little about frequency.
7. **Trace the first discrepancy.** Follow output back to demand, capacity, employment, stocks, input access and transport. Isolate one input per diagnostic experiment and record what could refute the explanation. Avoid calendar multipliers fitted to the answer sheet. Preserve conflicting source versions and their scopes.

### What qualifies as tested

The [initial run](../prototypes/control/README.md) includes all of 1941. The close 1932 level conceals a missed contraction. Ten observed annual indices exceed the network bound with 1911 as base. Three exceed it with 1912 as base. Initial inventory accumulation affects the first year. The network misses the historical swings under both conventions. It cannot yet support claims about global steel dynamics.

Other tests need distinct measurements. A region requires output, imports, exports and stocks within matched boundaries. Prices require matched grades, delivery terms, currency and purchasing power. For [inventions](discovery-v0-1.md), separate experimental results, publication, commercial batches and adoption shares. For an alliance, check membership, entry, exit and changes in trade links. None of these series are scored here.

Qualify **a particular claim** within its tested scope when balances hold, coverage matches, performance improves on a preselected simple forecast on withheld data, and material turns and sensitivity checks pass. Other domains keep independent statuses. An individual decision date can remain unresolved even if sectoral behaviour is reproduced well.

Then compare paired runs from shared initial conditions with matched independent shocks. The shift is the difference between alternative and historical simulations. Report the historical residual against observations and the spread of paired effects separately. Leave sign or magnitude open when uncertainty obscures the proposed effect. Never erase established events in the game branch to improve fit.
