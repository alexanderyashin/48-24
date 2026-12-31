# Завод и переправа / Mill and crossing

**GAME-IDENTITY-001 · v0.1.1 · draft · 2026-12-31**

[Единый расчёт / Integrated run](../simulation/README.md) · выбор выгодной доступной заявки / selection of a feasible profitable bid. SRC-AY-SIMULATION · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Архитектура / Design](../../technical-architecture/identity-v0-1.md) · [Реестр / Registry](registry.js) · [Вложения / Investment](growth.js) · [Поток / Flow](../transitions/transition.js) · [Сборка / Build](../../../../../tools/maps/world/README.md)

## Запуск / Run

Из корня с Python 3.11+ и Node.js 22+ / From the root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/identity/*test.js
```

RU · Откройте `build/maps/world/identity-1911.html` без сети. Русская панель для авторов показывает итог восьмого периода и решение в выбранном периоде. Попробуйте период 4 и затем 5. Ниже можно закрепить судно в отправке. Все числа условны. «1911» указывает на серию опытов. Пример не изменяет карту или историю мира.

EN · Open `build/maps/world/identity-1911.html` offline. The Russian author panel shows the outcome in period eight and the decision in the selected period. Try periods 4 and 5, then anchor a vessel in the separate dispatch example. All figures are synthetic. “1911” identifies the series. The example leaves the map and world history unchanged.

## Сравнение / Comparison

| Условие / Input | Решение / Decision | Сталь в периоде 8, выпуск из заказа / Steel in period 8, output of order |
| --- | --- | --- |
| Базовый / Default | I2 растёт с 4 до 7, стоимость 12 / I2 expands from 4 to 7 at a cost of 12 | 7 / 7 |
| Дивиденды 100% / Distribute all profit | B строит I5 за 24. I2 сохраняется / B builds I5 for 24. I2 remains | 7 / 7 |
| То же, у B нет денег / Same, B has no cash | Оба предложения отклонены / Both bids fail | 4 / 7 |
| Бюджет на детали 64, срок 4 / Parts budget 64, horizon 4 | B выигрывает 40 против 36 при модернизации / B wins 40 against 36 for expansion | 8 / 8 |
| Бюджет на сталь 20 / Direct steel budget 20 | Две продажи не оправдывают запуск. Мост не строят / Two sales cannot justify entry. No bridge | 0 / 2 |

## Модель / Model

RU · Один рудник и площадка на разных берегах. Из восьми периодов первый отведён решению о мосте. Сравнить два независимых прогона при одинаковых условиях. Сперва нужны 8 денег казны, два комплекта и два свободных работника. При невозможности стройки оценка отсутствует. Иначе нужен положительный прирост сборов за вычетом 8. Сбор равен 1 за единицу руды. По мосту проходят до 8 единиц за период. В базе 36 перевозок дают 28 чистого прироста.

EN · A mine and a site occupy opposite banks. The first of eight periods includes the bridge decision. Compare two independent runs with the same inputs. Construction requires 8 public funds, two kits and two available workers. Infeasibility leaves the valuation absent. Otherwise incremental tolls must exceed 8. One unit of ore pays 1. The bridge can carry 8 per period. The default 36 crossings yield 28 net.

| Параметр / Parameter | Правило / Rule |
| --- | --- |
| Сталь / Steel | 1 руда + 1 энергия. Цена 10, затраты 6 со сбором / 1 ore + 1 power. Price 10, cost 6 including toll |
| Детали / Parts | 1 сталь + 1 энергия. Цена 16 / 1 steel + 1 power. Price 16 |
| Первичный спрос / Initial demand | Бюджеты 40 и 48 за период. До 4 единиц каждого товара / Budgets 40 and 48 per period. Up to 4 units of each |
| Стартовые деньги / Initial capital | A 24, B 24, C 18. Каждому металлургу доступна одна площадка / A 24, B 24, C 18. One mill permit per steel investor |
| Новый завод стали / New mill | Цена 24, 2 рабочих места, мощность 4. Нужно от 3 продаж с маржой от 3 / Cost 24, 2 jobs, capacity 4. Requires at least 3 sales with margin of at least 3 |
| Расширение / Expansion | Однократно за 12, ещё 1 место и 3 мощности / Once for 12, adding 1 job and 3 capacity |
| Завод деталей / Parts plant | Цена 18, 2 места. Нужен уже продающий местный поставщик / Cost 18, 2 jobs. Requires a local supplier already making sales |
| Поселение / Settlement | От двух переселенцев, предел по занятости, жилью и пайкам. Остальные работники приезжают / At least two settlers, capped by jobs, beds and food. Others commute |

RU · Сначала прямой заказ на сталь, затем детали. Мощности работают в порядке ввода. Прямые покупатели и покупатели деталей пополняют бюджеты извне каждый период. Сырьё, энергия и пайки заданы как доступные объёмы за период. Владелец C рассчитывает на будущую поставку и рискует простоем. Он получает деньги только за выпущенные детали. Каждый инвестор оценивает дополнительный сбыт за скользящий срок (по умолчанию три периода) при сегодняшних ценах и заказах. Единственная бригада берёт проект с наибольшим положительным результатом после вложений. При равенстве выбирается меньшая сумма вложений, затем порядок заявок A, B, расширения и C. Это проверочная гипотеза о выборе проектов. В периоде 4 у A уже 32, на расширение нужно 12. Дополнительный результат равен 3 × 4 × 3 − 12 = 24. У B он равен 12.

EN · Direct steel orders precede parts. Mills supply in commissioning order. Outside buyers renew their budgets each period. Ore, power and food are per-period limits. Investor C expects supply and risks idle capacity. Only delivered parts earn money. Investors forecast incremental sales at current prices and orders over a rolling term of three periods by default. A single crew takes the highest positive gain after investment. Ties prefer less capital, then bid order A, B, expansions and C. This selection rule is a test hypothesis. In period 4 A holds 32 and needs 12 to expand. Incremental gain is 3 × 4 × 3 − 12 = 24. B would earn 12.

## Границы и проверки / Limits and checks

RU · `registry.js` хранит текущее состояние различимых объектов, закрытые номера, ссылки на предшественников и ещё нужные окна. Для рейса после назначения хранится конечная точка с датой освобождения. Привязка новой единицы через `distinguish` применяется только при первом выделении. Уже известные суда назначаются в `book` по номеру и версии в хронологическом порядке. Ключ окна уникален на активном горизонте. Окно допускает только чтение после назначения. Контрольные точки считаются доверенными. В тесте на миллион долей одна привязка требует одну запись. Переупаковка окна зависит от числа закреплённых ссылок. Перестройка указателей района в семи сценариях после каждого периода сохраняет всю последовательность предложений и решений. Диагностическая история не участвует в восстановлении. Опыт не измеряет скорость прогона всей планеты и не решает задачу мирового равновесия.

EN · `registry.js` stores current distinguished objects, retired IDs, parent links and remaining windows. A booked leg records the endpoint and release time. Use `distinguish` only for first identification. Known vessels enter `book` by ID and revision in chronological order. A window key is unique within the active horizon. The booking exposes read-only inspection. Checkpoints are trusted. A million shares need one record for one anchor. Rebuilding the window depends on the number of pins. Rebuilding district indexes after every period in seven scenarios preserves the entire sequence of bids and choices. Diagnostic history plays no part in restoration. The trial does not benchmark the globe or solve for world equilibrium.

**Происхождение / Provenance.** SRC-AY-IDENTITY · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, код, сценарные допущения, проверки и перевод / design, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #35](https://github.com/alexanderyashin/48-24/tree/0b552e2fbffad6aa09d2a4d2436397ce8146264d) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [identity](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [growth.js](growth.js) — `growth.js`.
- [growth.test.js](growth.test.js) — `growth.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [registry.js](registry.js) — `registry.js`.
- [registry.test.js](registry.test.js) — `registry.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/identity`

<!-- NAVIGATION:END -->
