# От опыта к изобретению / From experiment to invention

**GAME-DISCOVERY-001 · v0.1.1 · draft · 2026-12-31**

[Единый расчёт / Integrated run](../simulation/README.md) · проверка воспроизводимости на другой партии другой группой / replication on a second batch by a second team. SRC-AY-SIMULATION · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Архитектура / Design](../../technical-architecture/discovery-v0-1.md) · [Предпосылки / Prerequisites](opportunity.js) · [Опыт / Trial](discovery.js) · [Тесты / Tests](discovery.test.js) · [Сборка / Build](../../../../../tools/maps/world/README.md)

## Запуск / Run

Из корня с Python 3.11+ и Node.js 22+ / From the root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/discovery/*test.js
```

RU · Откройте `build/maps/world/discovery-1911.html` без сети. Переключатель языка сохраняет состояние опыта. Сравните заказ станций с местным. Перенесите поставку проволоки на март 1913 года. Верните февраль 1912 года, займите вторую группу и выберите «Сразу собрать образец». Затем закрепите декабрь, распустите коллектив и проверьте дату прежней поставки. Скачайте декабрьский срез, откройте другой сценарий и загрузите файл для продолжения. Январское решение можно выбрать заново.

EN · Open `build/maps/world/discovery-1911.html` offline. Select English to switch languages without changing the trial. Compare the stations and local briefs. Move wire delivery to March 1913. Restore February 1912, make the second group busy and choose “Сразу собрать образец” (build directly). Seal December, disband the team and check the previous delivery. Download the December snapshot, start a separate scenario and reload the file to try a different January decision.

<a id="sources"></a>

## Историческая опора / Historical reference

* [Arthur A. Bright, Jr., The Electric-Lamp Industry, 1949, ch. XII, pp. 319–323 · SRC-BRIGHT-1949](https://homepages.hass.rpi.edu/simonk/pdf/bright1949.pdf#page=173) — почернение колбы, конкурирующие эффекты газового наполнения, более раннее применение спиралей, провисание и первые крупные азотные лампы на рынке США в 1913 году / blackening, competing effects of gas filling, earlier coiling, sag and first large nitrogen lamps on the US market in 1913.
* [Irving Langmuir, Incandescent electric lamp, US 1 180 159 · SRC-LANGMUIR-1913](https://patents.google.com/patent/US1180159A/en) — описание связи газа, материала и формы нити с потерями. Заявка 19 апреля 1913 года, публикация 18 апреля 1916 года / description of gas, material, geometry and losses. Filed 19 April 1913, published 18 April 1916.

RU · Это свидетельства реализуемости в конкретных условиях. Отличаем датировку продажи в США от датировки изобретения и местной продажи в условной ветви. Текст патента не попадает в мастерскую. Предложенная проверка с двумя группами иллюстрирует логику различения гипотез. Исторический протокол лаборатории не реконструировался.

EN · These sources support feasibility under particular conditions. Distinguish the US market date, the invention date and a hypothetical local sale. The patent text never reaches the workshop. The proposed two-team test illustrates discrimination between hypotheses. It makes no claim to reconstruct the historical laboratory protocol.

## Сценарий / Scenario

RU · Отсчёт в месяцах с сентября 1911 года. Смету закрывают в декабре 1914 года. Из общего фонда в 20 условных единиц на работы выделяют 17 в декабре 1911 года, 14 в июле 1912 года либо 6 в декабре 1911 года. Остальное резервируют на ремонт. Нельзя тратить один бюджет дважды. Неизрасходованная смета остаётся отдельной строкой. Партии проволоки хватает на всю программу. Одна площадка с питанием, осушкой, азотом, стеклодувом, откачкой, навивкой и испытаниями задана условно. Отсутствие проволоки блокирует конкретную программу, а не физику ламп вообще.

EN · Months since September 1911. Programme closes in December 1914. Of 20 illustrative units, allocate 17 in December 1911, 14 in July 1912 or 6 in December 1911. Reserve the rest for repairs and account separately for unspent funds. Wire covers the whole programme. The hypothetical site includes power, drying, nitrogen, glass work, evacuation, winding and tests. Missing wire blocks this particular programme only.

| Операция / Action | Месяцы / Months | Расход / Cost |
| --- | ---: | ---: |
| Проверка откачки или проба с азотом / Evacuation or nitrogen trial | 3 | 2 |
| Сравнение форм / Shape comparison | 2 | 2 |
| Независимое повторение / Independent repeat | 2 | 2 |
| Образец, каждая попытка / Each prototype attempt | 4 | 3 |
| Пробная партия / Pilot batch | 5 | 4 |
| Приёмка и поставка / Acceptance and delivery | 2 | 1 |

RU · Сначала собираем свободные интервалы на месте и решаем задачу назначения. Слоты заняты на всём интервале от начала включительно до конца исключительно. Одна единица не закрывает две одновременные роли. Перебираем начало окна и даты поступления средств. Между этими датами доступность может только сокращаться. Пустой список недостающих ролей при блокировке означает несовместимость сроков или мощностей. Вся процедура применяется к малой группе кандидатов. В мировой модели нужны внешний учёт резервов и выбор конкурирующих проектов.

EN · Use local free intervals and match distinct units to simultaneous roles. Occupancy includes the start and excludes the end. Consider the window opening and arrivals. Availability can only shrink between them. A blocked route with no missing role implies a timing or capacity conflict. Apply this to a small candidate set. Global reservations and competing project selection require a separate host.

RU · Сценарий задаёт качественный исход для подходящих условий. Недостаточная точность оставляет вопрос открытым. Ремесленник может подобрать работающую форму без измерения теплопотерь. Экономичность и ресурс проверяются отдельно от объяснения. Затраты, сроки, решение людей, исход приёмки и устранение провисания со второй попытки условны. При подтверждении лаборатория отправляет соседу только вывод через [сеть сообщений](../information/information.js) с задержкой в два месяца. Письмо не создаёт [умения](../diffusion/README.md).

EN · The fixture supplies a qualitative response under suitable conditions. Poor resolution leaves the question open. A craftsperson can find a working shape without measuring heat loss. Performance and life are checked separately from explanation. Spending, durations, decisions, acceptance and second-attempt sag correction are hypothetical. A confirmed finding triggers a claim via the [message network](../information/information.js) with a two-month delay. The letter confers no [competence](../diffusion/README.md).

## Контроль / Checks

| Вариант / Case | Ожидается / Expected |
| --- | --- |
| Исходные условия / Defaults | Повтор в сентябре 1912, образец в январе 1913, поставка в августе 1913 против января 1914. Ремонт получает 3 против 6 / Repeat Sep 1912, sample Jan 1913, delivery Aug 1913 versus Jan 1914. Repairs get 3 versus 6 |
| Проволока в марте 1913 / Wire in Mar 1913 | Обе поставки в сентябре 1914 / Both deliveries Sep 1914 |
| Приоритет ремонта / Repair priority | В исследовательском варианте есть подтверждение, на образец денег нет / Study confirms the effect but cannot fund a sample |
| Роспуск в январе 1915 / Disband in Jan 1915 | Умение цеха теряется. Даты и расходы сохранены / Capability lost. Dates and expenses preserved |

RU · Сравниваем два заказа при 3 вариантах снабжения × 3 решениях руководителя × 2 уровнях точности × 2 вариантах занятости второй группы × 2 исходах навивки. Из 72 пар в 9 поставка раньше на пять месяцев, в 9 сроки равны, в 1 поставка состоялась только у станций, в 53 её нет в обеих ветвях. В сетке есть дубли по несущественным условиям. Это проверка чувствительности. Нельзя оценивать по ней вероятность, мировой приоритет или максимальный исторический сдвиг.

EN · Pair the two orders across 3 supply cases × 3 decisions × 2 measurement resolutions × 2 independent team schedules × 2 winding outcomes. Of 72 pairs, 9 advance delivery by five months, 9 tie, 1 delivers to stations only and 53 have no delivery. Inactive factors can duplicate outcomes. This sensitivity check cannot establish probability, world priority or a maximum historical shift.

RU · Срез версии 1 содержит условия, события, остатки и свидетельства по декабрь включительно. При чтении сверяем весь файл с повторным расчётом этой версии. Несовместимый файл отклоняем. Это проверка согласованности, без установления авторства. Для истории мира отдельно нужны постоянное хранение ветвей, калибровка, баланс материалов и обратная связь с рынками. Прототип не выполняет инженерный расчёт P2, интеграцию OC или глобальный прогон до 1941 года.

EN · Version 1 snapshots contain the plan, events, balances and observations through December. Loading compares the complete record with replay under this version and rejects incompatible records. This tests consistency only. Durable world branches, calibration, material accounting and market feedback remain open. No P2 engineering, OC integration or global run to 1941 is claimed.

**Происхождение / Provenance.** SRC-AY-DISCOVERY · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, подбор источников, код, сценарные допущения, проверки и перевод / design, sources, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #38](https://github.com/alexanderyashin/48-24/tree/8400018b53925ae6bd341786335b8f9d75dfe053) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [discovery](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [discovery.js](discovery.js) — `discovery.js`.
- [discovery.test.js](discovery.test.js) — `discovery.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [opportunity.js](opportunity.js) — `opportunity.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/discovery`

<!-- NAVIGATION:END -->
