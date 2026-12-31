# После отъезда мастера / After the expert leaves

**GAME-DIFFUSION-001 · v0.1.1 · draft · 2026-12-31**

[Единый расчёт / Integrated run](../simulation/README.md) · проверка повторного локального успеха / test for repeated local success. SRC-AY-SIMULATION · ChatGPT (Codex, GPT-6) · 2026-12-31 · код и перевод / code and translation.

[Архитектура / Design](../../technical-architecture/diffusion-v0-1.md) · [Передача / Transfer](transfer.js) · [Испытания / Methods](methods.js) · [Тесты / Tests](transfer.test.js) · [Сборка / Build](../../../../../tools/maps/world/README.md)

## Запуск / Run

Из корня с Python 3.11+ и Node.js 22+ / From the root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/diffusion/*test.js
```

RU · Откройте `build/maps/world/diffusion-1911.html` без сети. Сравните «Показ» и «Обучение» в периодах 5, 7 и 9. Затем выберите уход сотрудника в периоде 14 и включите подготовку замены. В режиме «Инструкция» проверьте эффект разбора ошибок. Русская панель для авторов показывает сразу обе принимающие стороны.

EN · Open `build/maps/world/diffusion-1911.html` offline. Compare “Показ” (demonstration) and “Обучение” (training) in periods 5, 7 and 9. Try staff departure at 14 with and without a trained substitute. In “Инструкция” (manual) toggle local diagnosis. The Russian-language author panel shows both recipients.

<a id="sources"></a>

## Историческая опора / Historical reference

Когда создавался Днепровский завод в Каменском, вместе с оборудованием из Варшавы приехали рабочие, инженеры и служащие. Перевод подразделений происходил поэтапно. / During the establishment of the Dnipro plant in Kamianske, workers, engineers and administrative staff moved from Warsaw along with equipment. Departments moved in stages.

- [И. Т. Лисевич, 1993 · SRC-LISEVYCH-1993](https://history.org.ua/JournALL/Preprint/1993/8.pdf#page=13) — состав переехавшей части коллектива / composition of the transferred workforce.
- [А. Слоневский, 2009 · SRC-SLONEVSKY-2009](https://lib.kam.gov.ua/sites/libdndz/files/files/Ignatius_Jasiukowicz_Name_in_history.pdf#page=12) — перемещение оборудования и последовательность переноса / equipment and sequence of relocation.

RU · Это пример разных носителей опыта до 1911 года. Сценарий ниже вымышлен и относится к периоду после развилки. Источники не устанавливают поездку мастера из Каменского в Екатеринослав, договоры сторон, результаты испытаний или цены. [Историческая основа района](../proposals/README.md#sources) остаётся прежней.

EN · This illustrates different carriers before 1911. The trial is a fictional post-divergence example. The sources establish no expert visit from Kamianske to Katerynoslav, contracts, results or costs in the trial. The [regional baseline](../proposals/README.md#sources) remains unchanged.

## Сценарий / Scenario

| Период / Period | Вариант с обучением / Training path |
| --- | --- |
| 1–3 | Статья поступает первому предприятию, копия второму. Отдельный запрос приносит инструкцию первому / First firm receives the article, its neighbour a copy. A separate request brings the first firm a guide |
| 4–5 | Приезжий специалист выполняет пробу и передаёт местную настройку / Guest performs a trial and teaches the local setting |
| 6–9 | Гость вернулся. Два самостоятельных результата дают основание принять способ. Отправляется местная инструкция / Guest has returned. Two independent passes qualify the operator. Local instructions are sent |
| 10–13 | Можно подготовить замену на том же предприятии за счёт двух дополнительных проб / A substitute can qualify at the same firm through two more trials |
| 11–16 | Сосед проверяет полученное описание, обнаруживает расхождение, вносит поправку и дважды повторяет работу / The neighbour tests the guide, identifies a mismatch, adjusts and repeats twice |
| 14–16 | Возможен уход сотрудника либо перерыв с восстановлением прежних условий / Optional staff loss or interruption followed by restoration |

RU · У каждого получателя исходно 32 условные денежные единицы. Начальные средства первого можно менять. Статья бесплатна. Запрос инструкции стоит 1, организация поездки 4, оба вместе 5. В случае срыва поездки эти расходы остаются. Разбор неудачи стоит 1. Успех гостя не входит в счёт местных проб. При отсутствии ожидаемой пользы от повтора неизменный опыт останавливается. У исполнителя до трёх проб, включая показ. Сменщик проверяется отдельно. Пересланная статья сохраняет источник. [Почта](../information/information.js) переносит только явно отправленные сведения.

EN · Each recipient starts with 32 arbitrary money units. The first budget is adjustable. An article is free. A guide request costs 1, arranging travel costs 4 and both cost 5. An interrupted trip leaves sunk expenses. Diagnostic work costs 1. Guest results do not count for local qualification. Identical retries stop if no improvement is expected. Allow up to three trials including a demonstration. Test a substitute separately. A forwarded article preserves its publisher. [Mail](../information/information.js) carries only explicitly transmitted information.

| Проверка / Test | Условная механика / Trial assumptions |
| --- | --- |
| Детали / Parts | Проба за 3. Условные отклонения −1, 0, 0, 1 плюс местное смещение минус поправка. Каждая деталь должна уложиться в ±1. По среднему отклонению можно исправить настройку / Cost 3. Deviations −1, 0, 0, 1 plus local offset less correction. Each must lie within ±1. Mean error permits adjustment |
| Смены / Shifts | Проба за 1. Четыре задания, каждая запись должна встречаться ровно один раз. Важно, сколько фактически завершила первая смена / Cost 1. Four jobs, each required exactly once. What the first shift actually completed matters |
| Реализация / Consignment | Проба за 8. Четыре изделия двух размеров. За каждую продажу причитается 3. Нужно продать все четыре и получить минимум 8 деньгами. Непроданные товары и долги остаются на учёте / Cost 8. Four items in two sizes. Each sale earns 3. All four must sell and at least 8 must arrive in cash. Track unsold stock and receivables |

RU · Пробы начинаются по событию и завершаются через период. Нужны местный калибр, полномочия менять порядок смен или согласие посредника соответственно. Отдельно проверяются возможность поездки, доверие, средства на новый цикл и занят ли исполнитель. Наличие подтверждения не гарантирует готовность прямо сейчас.

EN · Trials start on an event and finish one period later. The respective prerequisites are a local gauge, authority to change handovers or a willing intermediary. Travel, trust, cash for the next cycle and current availability are separate checks. Qualification alone does not guarantee immediate readiness.

## Контрольный заказ / Control order

RU · Только для деталей повторяется [расчёт заявок](../proposals/proposals.js) с отдельным бюджетом и одним местным контактом в Екатеринославе. Проверяется исход торгов при текущей готовности команды. До подтверждения или после ухода единственного исполнителя выигрывает закупка со склада за 44. С готовой командой побеждает производство за 40. Никакие деньги или изделия второго расчёта не возвращаются на стенд. Результат не доказывает окупаемость обучения.

EN · Only the parts case reruns the [bid model](../proposals/proposals.js) with its own budget and one local lead in Katerynoslav, conditional on current readiness. Before qualification or after the sole operator leaves, stock procurement wins at 44. With a ready crew, fabrication wins at 40. No money or output from this comparison enters the learning trial. This is not a return-on-training estimate.

**Происхождение / Provenance.** SRC-AY-DIFFUSION · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-31 · архитектура, подбор источников, код, сценарные допущения, проверки и перевод / design, source selection, code, scenario assumptions, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #37](https://github.com/alexanderyashin/48-24/tree/b9f3532170f6582ea045b200b404feeec5355a8d) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [diffusion](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [lab.html](lab.html) — `lab.html`.
- [methods.js](methods.js) — `methods.js`.
- [transfer.js](transfer.js) — `transfer.js`.
- [transfer.test.js](transfer.test.js) — `transfer.test.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/diffusion`

<!-- NAVIGATION:END -->
