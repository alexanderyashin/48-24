# Почему здесь и сейчас / Why here and now

**GAME-PROPOSALS-001 · v0.1.0 · draft · 2026-12-31**

[Архитектура / Design](../../technical-architecture/proposals-v0-1.md) · [Район / Region](region.js) · [Расчёт / Solver](proposals.js) · [Проверки / Tests](proposals.test.js) · [Сборка / Build](../../../../../tools/maps/world/README.md)

## Запуск / Run

Из корня с Python 3.11+ и Node.js 22+ / From the root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/proposals/*test.js
```

RU · Откройте `build/maps/world/proposals-1911.html` без сети. Сначала нажмите «Только факты». Затем выберите базовый вариант и периоды 3, 5, 8, 11 и 12. Русскоязычный стенд показывает автору сразу несколько участников. Герою общая картина недоступна.

EN · Open `build/maps/world/proposals-1911.html` offline. Start with “Только факты” (facts only). Then choose the baseline and periods 3, 5, 8, 11 and 12. The Russian-language panel gives the author a cross-actor view unavailable to the player character.

<a id="sources"></a>

## Что было до развилки / What existed before the divergence

| Источник / Reference | Объём свидетельства / Scope |
| --- | --- |
| [Kryvyi Rih Iron-ore Basin](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CK%5CR%5CKryvyiRihIron6oreBasin.htm) | Криворожская руда и промышленная разработка в XIX веке / Kryvyi Rih ore and commercial mining in the 19th century |
| [Donets Basin](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CO%5CDonetsBasin.htm) | Геология угольного бассейна. Для коксования подходит лишь часть углей / Coal geology. Only some grades are suitable for coking |
| [Kamianske](https://www.encyclopediaofukraine.com/display.asp?linkpath=pagesKAKamianske) · [Dnipro Metallurgical Complex](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CN%5CDniproMetallurgicalComplex.htm) | Каменское, доступ по железной дороге к обоим бассейнам, Днепровский завод 1887–1889 годов / Kamianske, rail access to both basins and the Dnipro plant built in 1887–1889 |
| [Dnipro](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CN%5CDnipro.htm) | Екатеринослав, промышленное развитие, открытие Александровского завода Брянского общества в 1887 году / Katerynoslav, industrial development and the 1887 opening of the Briansk company's Alexander plant |
| [ЭСБЕ, т. XIа, с. 580–581, 1894](https://ru.wikisource.org/wiki/ЭСБЕ/Екатерининская_железная_дорога) | Свидетельство эпохи о снабжении заводов Екатеринослава, направлениях перевозок и грузах дороги / Period account of supply to Katerynoslav mills, traffic directions and railway cargo |

Перевозки по всей Екатерининской железной дороге, тыс. пудов. Из таблицы ЭСБЕ, три строки / Railway-wide freight in thousands of poods. Three rows from the 1894 table.

| Груз / Cargo | 1888 | 1891 |
| --- | ---: | ---: |
| Руда / Ore | 9 620 | 26 967 |
| Каменный уголь / Coal | 25 571 | 62 762 |
| Рельсы и другие железные изделия / Rails and other iron goods | 823 | 4 278 |

RU · Единица места — промышленный населённый пункт. Связи показывают доступ по сети. Трасса, отдельный участок земли, свободные вагоны, запасы и цены 1911 года из этих источников не выводятся. Год открытия дороги в справочных статьях расходится. Для опыта достаточно подтверждённого существования путей к моменту развилки. Данные позднейших лет не подставляются в 1911 год. Датированные объёмы не используются в расчёте ставок.

EN · Locations are industrial settlements. Links indicate network access. The sources do not establish exact alignments, land parcels, spare wagons, stocks or 1911 prices. Reference accounts differ on the railway's opening year. This test needs only confirmed access by the divergence. No later figures are backfilled to 1911. Historical freight totals never determine trial bids.

## Условная задача после развилки / Hypothetical post-divergence task

RU · Все участники, деловые связи, величины и интервалы ниже предложены для проверки. Исторические предприятия выступают возможными поставщиками. Сведений о реальности именно этих сделок нет. Период 0 — начало опыта после развилки. Время относительное. Суммы в условных единицах.

EN · Actors, commercial ties, values and durations below are test assumptions. Historical plants are possible suppliers. No evidence is claimed for these particular transactions. Period 0 begins after the divergence. Time is relative and money is in arbitrary units.

| Период / Period | Базовый прогон / Baseline |
| --- | --- |
| 0, 2 | На две заявки по 4 у привычного поставщика сначала 2 партии, затем ещё 1. Два разных срыва / Two calls for 4 each. The regular supplier starts with 2 lots and receives 1 more. Two distinct shortfalls |
| 1–3 | Инженер читает две жалобы и получает два контакта. Платит по 1 за проверку каждого / The engineer reads two complaints, receives two leads and pays 1 to investigate each |
| 4–5 | Покупатель объявляет новый заказ на 4 партии. Получены сметы. Торговый дом проверяет склад / A new order for 4 is announced. Estimates arrive. The merchant checks stock |
| 6–8 | Заявки доходят до покупателя. В конце периода 8 один договор получает резерв / Bids reach the buyer. One contract is funded at the end of period 8 |
| 11–12 | При победе строительства возникает завод и связь производства. Поставка оплачивается в периоде 12 / A winning construction bid produces a plant and a production link. Delivery is settled in period 12 |

RU · На завод нужны участок, 2 работника, 4 единицы энергии и 4 партии металла. В смете 12 на ввод и по 4 на партию плюс перевозка, в Каменском 1 за партию, в Екатеринославе 2. Закупка готовых деталей обходится в 10 за партию. Каждая заявка включает надбавку 4 на весь заказ. Доход от будущих заказов в расчёт не входит. Инженер имеет 44, торговый дом 45, заказчик 48. Проверка занимает два периода с возвратом ответа, заявка идёт один. Взаимоисключающие заявки одного участника допускаются на один неделимый заказ. При равной цене учитывается время получения и затем стабильный ключ заявки. Продавец покрывает затраты из собственных средств. Покупатель резервирует сумму под расчёт при поставке. На проигравшие площадки ресурс не списывается.

EN · Building requires a plot, 2 workers, 4 energy units and 4 metal lots. Commissioning costs 12 and each lot costs 4 plus freight of 1 in Kamianske or 2 in Katerynoslav. Ready-made parts cost 10 per lot. Each bidder adds 4 for the entire order. Future orders are excluded. The engineer holds 44, merchant 45 and buyer 48. Enquiry and reply take two periods, bid transmission one. A bidder may submit mutually exclusive options for one indivisible order. Price ties prefer earlier receipt, then stable bid key. The supplier funds its costs. The buyer escrows payment until delivery. Losing options reserve no resources.

## Проверить / Try

| Изменение / Change | Итог / Result |
| --- | --- |
| Базовый / Default | Новый завод в Каменском, цена 36 против 40 и 44 / New plant in Kamianske, price 36 against 40 and 44 |
| Письмо из Каменского в периоде 5 или 6 / Kamianske lead read in period 5 or 6 | В 5 ещё успевает, в 6 побеждает Екатеринослав за 40 / Period 5 still works. At 6 Katerynoslav wins for 40 |
| Пополнение до 4, копия вместо новой жалобы или нет навыка / Replenish by 4, repeat the first report or remove the skill | Покупка со склада за 44, нового завода нет / Stock purchase at 44, no new plant |
| Отменить объявление торгов / Omit tender publication | Два замысла, две оплаченные проверки, договоров нет / Two ideas, two paid checks and no contracts |
| Снять предложение металла перед торгами / Withdraw metal before award | Первая заявка теряет обеспечение, побеждает вторая / The first bid loses its backing and the second wins |
| Бюджет 35 / Budget 35 | Сделки нет / No deal |

RU · [Доставка и память](../information/information.js) отвечают за письма. Обмен сметами и заявками задан отдельными задержками. Для одного товара и одного заказчика дата срыва различает прежние накладные. При расширении нужны идентификаторы накладных. [Реестр](../identity/registry.js) выдаёт номер при вводе нового предприятия. В существующей сети сохраняются исторические ключи. Для стенда применена простая очередь событий и повтор прогона до выбранного среза. Стенд не меняет исторические слои, не ведёт общий рынок и не измеряет стоимость мировой симуляции.

EN · [Delivery and memory](../information/information.js) handle letters. Separate delays model estimates and bids. For one product and buyer the incident date distinguishes two prior invoices. Extension requires invoice IDs. The [registry](../identity/registry.js) issues a new plant ID on commissioning. Existing network keys remain stable. The panel uses a small event queue and replays to the selected cut. It leaves historical layers unchanged and supplies neither a general market nor a world-scale benchmark.

**Происхождение / Provenance.** SRC-AY-PROPOSALS · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, подбор источников, код, сценарные допущения, проверки и перевод / design, source selection, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #36](https://github.com/alexanderyashin/48-24/tree/60b84ad332bce1ff2a65c884284cbabea260c372) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [proposals](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [lab.html](lab.html) — `lab.html`.
- [proposals.js](proposals.js) — `proposals.js`.
- [proposals.test.js](proposals.test.js) — `proposals.test.js`.
- [region.js](region.js) — `region.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/proposals`

<!-- NAVIGATION:END -->
