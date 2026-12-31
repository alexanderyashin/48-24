# Контроль выпуска стали 1911–1941 / Steel output check 1911–1941

**GAME-CONTROL-001 · v0.1.0 · draft · 2026-12-31**

[Назначение и границы / Design and limits](../../technical-architecture/historical-control-v0-1.md) · [Месячный расчёт / Monthly solver](../transitions/horizon.js) · [Оценка / Evaluation](control.js) · [Запуск / Runner](run.js) · [Тесты / Tests](control.test.js)

## Запуск / Run

Из корня с Node.js 22+ и для сборки с Python 3.11+ / From the root with Node.js 22+ and Python 3.11+ for the build

```sh
node products/video-game/drafts/prototypes/control/run.js
node products/video-game/drafts/prototypes/control/run.js --predict
node products/video-game/drafts/prototypes/control/run.js --json
node --test products/video-game/drafts/prototypes/control/*test.js
python -S -m tools.maps world
```

RU · Первый вызов печатает сводку. Второй рассчитывает сеть и условную канадскую оценку без чтения [ответов](observations.json). Третий печатает оба расчёта и результаты оценки. Откройте `build/maps/world/control-1911-1941.html` без сети. Сравните 1929, 1932, 1936 и 1941 годы ползунком. Смените период оценки и язык, перейдите к Канаде. Выгрузка JSON совпадает с данными третьего вызова. Панель заново исполняет JavaScript в браузере.

EN · The first command prints a summary. The second runs the network and the conditional Canadian comparator without reading the [answer sheet](observations.json). The third prints both calculations and scores. Open `build/maps/world/control-1911-1941.html` offline. Select English. Compare 1929, 1932, 1936 and 1941 with the slider. Switch scoring period and scope. The JSON export matches the third command. The browser executes the model locally.

<a id="sources"></a>

## Источники и охват / Sources and coverage

* [International Iron and Steel Institute, Steel Statistical Yearbook 1983, table 1, p. 1 · SRC-IISI-1983](https://worldsteel.org/wp-content/uploads/Steel-Statistical-Yearbook-1983.pdf#page=7). Мировая выплавка сырой стали в миллионах метрических тонн, 1911–1941 / World crude steel output in million metric tonnes, 1911–1941.
* [IISI, A Handbook of World Steel Statistics, 1978, table 1, p. 1 · SRC-IISI-1978](https://worldsteel.org/wp-content/uploads/A-handbook-of-world-steel-statistics-1978-2.pdf#page=8). Сверка всех 31 значений. Издания одного института согласуются в этом интервале и не дают независимых измерений / All 31 values agree across these two editions by the same institution. They are not independent measurements.
* [The Bank of Nova Scotia, The Canadian Primary Iron and Steel Industry, October 1956, table 9, p. 68 · SRC-CA-STEEL-1956](https://publications.gc.ca/collections/collection_2020/bcp-pco/Z1-1955-2-41/Z1-1955-2-41-15-eng.pdf#page=76). Канада, чугун, слитки и прямые стальные отливки в тысячах коротких тонн. Годы 1906–1910 для отношения сумм, 1911–1941 для условного расчёта / Canada, pig iron and steel ingots plus direct steel castings in thousand net tons. Fit the ratio of sums on 1906–1910 and estimate conditionally for 1911–1941.

RU · Это ретроспективные агрегаты. Числа перепроверяются по указанным печатным таблицам. Точность записи составляет 0,1 млн т и 1 тыс. коротких тонн соответственно. Погрешность обследований неизвестна. [Условия](conditions.json) содержат канадскую предысторию и известную выплавку чугуна. Сведения о выплавке стали с 1911 года лежат только в таблице ответов. Записи источников не передаются персонажам. Анализ использует уже просмотренные данные, поэтому независимая проверка на отложенной выборке ещё предстоит.

EN · These retrospective aggregates can be checked against the printed tables. Display precision is 0.1 Mt and 1 thousand net tons respectively. Survey uncertainty is unknown. [Conditions](conditions.json) contain Canadian prehistory and observed pig iron. Steel observations from 1911 onward are confined to the answer sheet. Actors receive none of this information. The series have already been inspected and independent validation remains pending.

## Два расчёта / Two calculations

RU · [Сеть](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) с 19 узлами и 41 линией выполняет 372 месяца в режиме `macro`, спрос 100%, без пробной засухи, смены границы и задержки. Последний месяц — декабрь 1941 года. Первые 360 месяцев совпадают с исходным вызовом. За каждый год суммируем выпуск стали на заводах в кг, избегая повторного счёта при перевозке. Для сопоставления формы делим каждый ряд на собственное значение 1911 года и умножаем на 100. Год основания исключён из оценки. Это условная сеть с неполным охватом и агрегированным товаром. Масштабировать её тонны на весь мир оснований нет.

EN · The [network](../../../../../world/economy/drafts/resources-and-supply/flow-example.json) has 19 nodes and 41 routes. Run 372 months in `macro` at 100% demand without illustrative drought, border change or delay. The last month is December 1941. The first 360 months match the original run. Sum annual steel production at plants in kg, avoiding double counting freight. Divide each series by its own 1911 value and multiply by 100. Exclude the base year from scoring. The synthetic network has partial coverage and an aggregate good. No expansion of fixture tonnage to world volume is warranted.

RU · Канадская проверка отдельно умножает наблюдаемый выпуск чугуна каждого года на 3512 / 3439. Это отношение суммы выпуска стали к сумме выпуска чугуна за пять лет перед 1911 годом. Оно не является материальным выходом из тонны чугуна. Лом, импорт, экспорт, прочее потребление и запасы не разложены. Простой ориентир сохраняет выпуск стали 1910 года, 822 тыс. коротких тонн. Данные Канады не меняют расчёт сети.

EN · The Canadian comparator separately multiplies each observed annual pig iron value by 3512 / 3439, the ratio of five-year steel and pig iron totals before 1911. This is a statistical association. It cannot measure physical yield without scrap, imports, exports, other uses and stocks. The flat benchmark retains 1910 steel output of 822 thousand net tons. No Canadian observation changes the network run.

## Проверка / Evaluation

| Проверка / Check | Сеть и мир / Network vs world | Канада с чугуном / Canada given pig iron |
| --- | ---: | ---: |
| Период / Scored years | 1912–1941 | 1911–1941 |
| Ошибка WAPE / WAPE | 42.97% | 25.06% |
| Постоянный уровень / Flat WAPE | 34.76% | 36.69% |
| Смещение / Signed bias | −42.39% | −24.21% |
| Совпавшие изменения / Material moves matched | 0 / 24 | 24 / 29 |
| Ложные сигналы / False alarms | 0 | 1 |
| Факт за 1929–1932 / Observed change | −58.03% | −75.37% |
| Расчёт за 1929–1932 / Computed change | +0.32% | −86.69% |
| Возврат к 1929, факт / Observed recovery | 1936 | 1937 |
| Возврат, расчёт / Computed recovery | Нет спада / No decline | 1940 |

RU · WAPE равна сумме модулей годовых отклонений, делённой на сумму наблюдений. Смещение сохраняет знак отклонения «расчёт минус факт». Оба значения выражены в процентах. Для соседних лет внутри выбранного интервала засчитываем совпадение направления, когда обе серии изменились как минимум на 5% в одну сторону. При движении только в расчёте регистрируем ложный сигнал. Порог 5% — допущение для диагностики, не точность источника. Возврат после спада измеряем первым годом после 1932 с выпуском не ниже 1929. Пропуски, повторы дат и несовместимые единицы блокируют сравнение.

EN · WAPE divides total absolute annual errors by total observed output. Bias retains the sign of computed minus observed differences. Both are percentages. For adjacent years within the window, count a hit when both move at least 5% in the same direction. A qualifying move in the estimate alone is a false alarm. The illustrative 5% threshold is unrelated to source precision. Recovery after a fall is the first year after 1932 at or above 1929 output. Missing observations, duplicate dates and incompatible units block scoring.

### Почему есть предел / Why the bound exists

RU · Только выпуск машин расходует сталь. Для каждого узла обозначим через T целевой запас стали, через N наибольшую потребность при 31 дне полной загрузки. Хранимый и заказанный объём вместе не превышает максимума из исходного остатка, 3T + N при производстве и T + 1,6N при перевозке с округлением решателя. Поступление перемещает груз из пути на склад. Отправка уменьшает остаток отправителя. Сумма пределов по узлам даёт 2 827 200 кг. Годовой выпуск равен расходу плюс изменению совокупного остатка. Его заведомо завышенная граница равна максимально возможному расходу на машины за каждый месяц плюс весь предел хранения. Она составляет 16 405 200 кг за обычный год. В расчёте сети базовый выпуск 1911 года равен 10 251 409 кг. При фиксированной базе исторические индексы выше предела в десяти годах начиная с 1927-го. Это свойство конкретной постановки.

EN · Only machinery consumes steel. Let T be a node’s steel stock target and N its maximum need in a 31-day month at full capacity. Stock plus incoming bookings is bounded by the maximum of opening stock, 3T + N for production and T + 1.6N for freight, with solver rounding. Receipt moves in-transit cargo to stock. Dispatch decreases the sender’s stock. Summing node bounds gives 2,827,200 kg. Annual output equals use plus the change in combined inventory. A loose upper bound sums maximum monthly machinery consumption and the full storage allowance, or 16,405,200 kg in a common year. The fixture produced 10,251,409 kg in 1911. With that base fixed, the observed index exceeds the bound in ten years starting in 1927. The result is specific to this fixture.

RU · Принимая за базу 1912 год, получаем за 1913–1941 годы WAPE 26,76% против 26,83% у постоянного уровня. За пределом остаются 1939–1941 годы. Перемены по-прежнему пропущены. Это проверка чувствительности к накоплению запасов в начале расчёта. Выбор лучшей базы после просмотра данных не исправляет модель.

EN · Rebasing to 1912 gives 26.76% WAPE versus 26.83% for a flat line in 1913–1941. Years 1939–1941 remain above the bound. The swings are still missed. This checks sensitivity to initial stock accumulation. Selecting a better anchor after inspecting the data cannot repair the model.

**Происхождение / Provenance.** SRC-AY-CONTROL · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · разработка проверки, сверка данных, код, тесты и перевод / design, data checks, code, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #39](https://github.com/alexanderyashin/48-24/tree/b23446e1a343eaec0a54bb10b3fb60749b667d32) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [control](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [conditions.json](conditions.json) — `conditions.json`.
- [control.js](control.js) — `control.js`.
- [control.test.js](control.test.js) — `control.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [observations.json](observations.json) — `observations.json`.
- [run.js](run.js) — `run.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/control`

<!-- NAVIGATION:END -->
