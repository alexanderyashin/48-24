---
id: "PRODUCT-VIDEO-GAME-003"
title: "Расчёт мира и макрорежим / World simulation and macro mode"
status: "draft"
version: "0.1.4"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN029"]
supersedes: []
source: "SRC-AY-TRANSITIONS, SRC-AY-CONE, SRC-AY-FLEET, SRC-AY-OBSERVER, SRC-AY-LIVING, SRC-OC-R6, PRODUCT-VIDEO-GAME-002 v0.1.1, material-1911-v1 · world-demo-01"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · связь с тридцатилетним прогоном / link to thirty-year trial. ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектурная гипотеза, численный пример и перевод / architecture proposal, numerical example and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Расчёт мира и макрорежим / World simulation and macro mode

[Русский](#ru) · [English](#en) · [Опыт / Experiment](#experiment) · [OC](#oc) · [Концепция / Concept](../living-world-v0-1.md)

<a id="ru"></a>

## Один расчёт для авторов и игроков

[Переходы между уровнями](transitions-v0-1.md#ru) проверяются на периоде от начала 1911 до начала 1941 года. В [опыте](../prototypes/transitions/README.md) одна и та же группа может давать статистику, отдельную проверку и участника местной сцены. Для авторского прогона без наблюдения расчёт ведётся по узлам, товарам и линиям без траекторий.

[Следующий шаг · Архитектура единого симулятора](oc-simulator-v0-1.md). Авторское сравнение сценариев доступно в отдельном инструменте разработки. В игре один человек перемещается физически. Укрупнение расчёта и раскрытие деталей выполняет ядро.

**Предложение Александра.** Исследовать применение научного движка на основе механик Ontology of Continua (OC), рассматриваемых также для Logion, к расчёту альтернативной истории и самой игре. Для 48/24 особенно важен переход к макромасштабу. Здесь описана проверяемая гипотеза интеграции. Состояние разработки внешнего движка, доступность интерфейса и условия его использования не установлены.

**Практическое разделение.** Ядро моделирует мир и может работать без графики. Предметные модели 48/24 задают правила производства, перевозки, договоров, связи и поведения. Игровая часть отвечает за ввод, камеру, звук, визуализацию и локальное физическое взаимодействие. Если локальная физика определила повреждение судна, ядро принимает одно событие с последствиями для рейса. Второй расчёт того же повреждения в фоне исключается.

| Кто действует | Что видит | Что может изменить |
| --- | --- | --- |
| Автор, исследующий развилку | Исходные данные, неопределённость, журнал причин и итогов | Ответвить сценарий от сохранённой даты, изменить одно условие, сравнить сроки, потери и распределение последствий |
| Персонаж на месте | Свои наблюдения, полученные сообщения и документы | Лично договориться, передать письмо или осмотреть доступное место |
| Тот же персонаж в макрорежиме | Сводки доступных организаций с датами и источниками | В пределах должности изменить приоритеты, выделить кредит или послать приказ. Исполнение занимает время и может сорваться |

Возможный авторский опыт начинается с 1911 года. Когда пойдёт первая руда с нового рудника, если взять рельсы с другой стройки? Повторить расчёт без изъятия. Установить, где задержка возникла в каждом случае и кто о ней узнал. В игре тот же выбор проходит через смету, полномочия, согласие исполнителей и перевозку. Год начала партии остаётся открытым. Результат прогона описывает последствия допущений и сам по себе не меняет канон.

### Три разных операции над масштабом

1. **Изменить вид.** Рассмотреть уже нанесённую отметку на бумаге или свести строки доступной ведомости. Результат расчёта от этого не меняется. Меняется доступная человеку информация, если он совершил действие, например лично проверил причал.
2. **Изменить полномочия.** Назначение, поручение или покупка предприятия дают дополнительные законные действия и источники сведений. Должность можно потерять, пока последствия старых приказов продолжаются.
3. **Укрупнить вычисления.** Заменить группу объектов совокупным состоянием. Такое сокращение требует отдельного обоснования для конкретных вопросов, допустимых действий и интервала времени. Скорость обоих вариантов нужно измерить.

### Где пригодится OC

**Достаточность для нескольких задач.** По [модели OC](#oc) можно определить, какие различия надо сохранить для всех действующих задач. Балансу нужны тонны, поставке нужны место и время, сделке нужны владелец, резерв и право подписи. Для расследования может понадобиться, кто видел передачу. Сведения, сохранённые ядром, по-прежнему могут быть недоступны игроку.

**Достаточность для следующего шага.** Пусть $x$ и $y$ обозначают детальные состояния, $\pi$ — способ их свёртки, $F_u$ — один детерминированный шаг при одинаковом внешнем воздействии $u$. Для точного автономного перехода между сводными состояниями проверяется условие динамической замкнутости.

$$
\pi(x)=\pi(y) \quad\Longrightarrow\quad \pi(F_u(x))=\pi(F_u(y)).
$$

Для фиксированного шага условие необходимо и достаточно на образе проекции. В предлагаемом применении его нужно проверить для каждого допустимого воздействия на рассматриваемых состояниях. Доступность самого действия и нужные результаты тоже должны определяться свёрткой. Если в одной ситуации приказ допустим, а в другой нет, различие уже потеряно. Для случайной динамики сравнение с одной и той же последовательностью событий полезно при отладке. Общего доказательства для распределений оно не даёт.

**Баланс открытой системы.** Для выбранной величины отдельно записываем внутреннее изменение и обмен с окружением. По одному конечному остатку причины не восстановить. Модели 48/24 должны задать единицы, законы, приоритеты, границы и данные. Ни одна из этих формальных проверок не предсказывает исторические цены или поведение людей без предметной модели.

При контрпримере следует сохранить недостающее различие, продолжить подробный расчёт или явно объявить приближение с измеренной ошибкой и областью применения. До исполнения договора, доставки письма или приёмки груза сохраняются их идентичность, состояние и существенные условия. Из общего тоннажа нельзя восстановить подлинную биографию отдельной баржи.

### Как связать разные скорости

Предлагается единое время событий при разной частоте расчёта. Материальный баланс можно подводить за сутки, для дальнего участка [учитывать только срок прихода или потерю](oc-simulator-v0-1.md#ru) без координат, физику контакта считать малыми шагами. Если в 14:32 перекрывается путь, пересматриваются зависимые события до следующего суточного итога. Для одновременных приказов задать воспроизводимый порядок и исключить двойной расход одного запаса. Медленный ход часов сам по себе не гарантирует производительности.

Временная диагностика для сопоставления двух прогонов ограничена выбранным интервалом. В мире сохраняются [последствия и свидетельства](oc-simulator-v0-1.md#ru). Диагностика включает версию правил и данных, начальное состояние, внешние события, приказы, время и порядок исполнения, ID объектов, основания изменений, отправку и получение сообщений. Сопоставлять нужно также события, которые были отменены или не состоялись. Расчёт от карты мира до региона, города, района, улицы и контакта сохраняет адресуемыми отдельные объекты, от которых зависят действующие обязательства, даже за пределами кадра.

### Что ещё предстоит проверить

- При одинаковых входах смена камеры или открытие отчёта сохраняют баланс, грузы в пути, сроки и результат приказов. Отдельно проверить, что личное наблюдение может исправить сведения персонажа, не переписав прошлое.
- Сравнить макрорасчёт с подробным при закрытии пути, резервировании груза и получении двух конкурирующих приказов. Проверить обе стороны перехода и повтор после загрузки. Исключить продажу одной партии дважды.
- Проверить, меняется ли результат при неизменном запасе и ином праве распоряжения. Установить, какие резервы, очереди и участки пути приходится сохранять. Одно удачное сравнение ещё не устанавливает замкнутость.
- Измерить память, стоимость игрового дня и задержку реакции на локальное действие при росте сети. Отдельно оценить, выдержит ли авторский расчёт десятилетия. Правила общие, требуемые скорости разные.

В исходной модели доступны суточные материальные потоки и несколько вариантов детализации. Индивидуальные суда, сообщения, владельцы, NPC и игровое исполнение приказов здесь только предложены. Импорт ресурсов потребует [контракта данных](../../../../studio/ENGINE_DATA_CONTRACT.md), [проверки 3D](../../../../studio/3D_READINESS_GATES.md) и [проверки физики](../../../../studio/PHYSICS_GOVERNANCE.md). Внешние исходники, адаптер и игровой движок в этот черновик не входят.

<a id="en"></a>

## One simulation for authors and players

[Transitions between levels](transitions-v0-1.md#en) are tested from the start of 1911 to the start of 1941. In the [trial](../prototypes/transitions/README.md) one group can provide an aggregate, a specific answer or a participant in a local scene. An unobserved author run uses nodes, goods and lines without trajectories.

[Next step · Unified simulator architecture](oc-simulator-v0-1.md#en). Authors compare scenarios in a separate development tool. In play one person travels physically. The core handles all changes of computational detail.

**Alexander's proposal.** Explore using a scientific engine based on Ontology of Continua (OC) mechanics also under consideration for Logion to simulate alternative history and run the game. The move to macro scale is especially relevant to 48/24. This note proposes a testable integration hypothesis. The external engine's implementation status, interface availability and terms of use remain unverified.

**Proposed responsibilities.** The core simulates the world and can run without graphics. The 48/24 domain models supply the rules for production, transport, contracts, communications and behaviour. The game handles input, camera, sound, rendering and local physical interaction. When local physics determines damage to a vessel, the core accepts one event with consequences for the voyage. Background processing must avoid calculating the same damage again.

| Actor | Available information | Power to intervene |
| --- | --- | --- |
| Author exploring a divergence | Inputs, uncertainty, records of causes and outcomes | Branch from a saved date, vary one condition and compare timing, losses and who bears them |
| Character on the ground | Personal observations, received messages and documents | Negotiate in person, deliver a letter or inspect an accessible location |
| The same character in macro mode | Reports from accessible organisations, dated and sourced | Within a mandate, change priorities, extend credit or issue an order. Execution takes time and may fail |

One author experiment could begin in 1911. When will the first ore leave a new mine if rails are diverted from another construction site? Run the comparison without diverting rails. Locate the delay in each case and find out who heard about it. In play, the same choice depends on budgets, authority, cooperation and freight. The start year for a playthrough is open. Simulation results describe the consequences of assumptions and carry no automatic canon authority.

### Three operations involving scale

1. **Change the view.** Examine an existing mark on paper or summarise entries in a ledger at hand. The simulation result stays the same. A character can learn something by taking action, such as inspecting the wharf in person.
2. **Change authority.** Appointment, delegation or buying a business can open new actions and information sources. The character can lose office while old orders still take effect.
3. **Reduce computational detail.** Replace a group of objects with aggregate state. Justify the reduction for particular questions, admissible actions and time intervals. Measure the performance of both approaches.

### Where OC can help

**Sufficiency for multiple tasks.** Use the [joint observation model](#oc) to list distinctions that must survive together. Accounts need tonnes, deliveries need place and time, and contracts need ownership, reservations and signing authority. An investigation may need the identity of a witness to a handover. The core can preserve facts the player cannot yet access.

**Sufficiency for the next step.** Let $x$ and $y$ denote detailed states, $\pi$ their projection and $F_u$ one deterministic step under the same external input $u$. An exact autonomous transition between aggregate states requires dynamic closure.

$$
\pi(x)=\pi(y) \quad\Longrightarrow\quad \pi(F_u(x))=\pi(F_u(y)).
$$

For a fixed step this condition is necessary and sufficient on the image of the projection. The proposed application checks it for each admissible input over the states under consideration. Action availability and required outputs must also be determined by the projection. If only one of two indistinguishable states permits an order, a necessary distinction is already missing. For random dynamics, matching event sequences helps with debugging. This alone proves no general distributional result.

**Open-system balance.** Record internal change and exchanges with the environment separately for the quantity under study. A closing stock alone cannot identify its causes. The 48/24 models must supply units, laws, priorities, boundaries and data. Formal checks alone cannot predict historical prices or human behaviour.

A counterexample calls for retaining a missing distinction, continuing detailed simulation or explicitly specifying an approximation with measured error and a domain of use. Keep the identities, states and relevant terms of contracts, dispatched letters and cargo until fulfilment or receipt. Aggregate tonnage cannot reconstruct the actual history of a particular barge.

### Coordinating different rates

The proposed event clock supports several update rates. Material accounts may close daily, a distant leg can [resolve to an arrival date or a loss](oc-simulator-v0-1.md#en) without coordinates and contact physics may use small steps. A route closure at 14:32 requires revisiting dependent events before the next daily close. Give simultaneous orders a reproducible order of execution and prevent double allocation. A slow clock alone offers no performance guarantee.

Limit diagnostic traces to the comparison interval. The world retains [consequences and evidence](oc-simulator-v0-1.md#en). To compare runs, record the rule and data versions, starting state, external events, orders, timing and execution order, object IDs, reasons for changes, dispatch and receipt of messages. Also compare cancelled and failed events. When moving from world to region, city, district, street and physical contact, keep individual objects identifiable wherever outstanding obligations depend on them, even off screen.

### Further tests

- With identical inputs, changing camera or opening a report should preserve balances, freight in transit, deadlines and order outcomes. Test separately that personal observation can correct a character's information without rewriting the past.
- Compare macro and detailed calculations for a route closure, reserved cargo and two competing orders. Check both directions of the transition and replay after loading. Prevent a double sale.
- Hold stock constant and vary the right to dispose of it. Determine which reservations, queues and sections of the route must survive. One matching case cannot establish closure.
- Measure memory, cost per game day and latency of local actions as the network grows. Separately assess whether authors can simulate decades. The rules are shared, the required speeds differ.

The baseline supports daily material flows and several levels of detail. Individual vessels, messages, owners, NPCs and in-game order execution are proposals. Future asset import requires the [data contract](../../../../studio/ENGINE_DATA_CONTRACT.md), [3D checks](../../../../studio/3D_READINESS_GATES.md) and [physics checks](../../../../studio/PHYSICS_GOVERNANCE.md). The draft includes no external engine source, adapter or game engine.

<a id="experiment"></a>

## Опыт на Волге / Volga experiment

**Что проверено.** В [модели 1911 года](../../../../world/economy/drafts/resources-and-supply/model-1911.json) на [срезе 82751e7](https://github.com/alexanderyashin/48-24/tree/82751e731aee5a1ad6d8afadb46d826622213ad3) использована [условная сеть](../../../../world/economy/drafts/resources-and-supply/flow-example.json). Дата первых суток — 1 января 1911 года по календарю модели. Вариант А использует исходные запасы Нижнего Новгорода и Казани. В варианте Б все 189 т зерна изначально находятся в Казани. Это два начальных состояния, перевозки между ними нет. Для каждого заново собраны профили [отдельных и объединённых складов](../../../../tools/maps/world/README.md). Показан один день, все числа в тоннах. Историческая точность чисел не предполагается.

**What was checked.** The [1911 model](../../../../world/economy/drafts/resources-and-supply/model-1911.json) at [82751e7](https://github.com/alexanderyashin/48-24/tree/82751e731aee5a1ad6d8afadb46d826622213ad3) uses a [synthetic network](../../../../world/economy/drafts/resources-and-supply/flow-example.json). The first day on its calendar is 1 January 1911. A uses the original stocks in Nizhny Novgorod and Kazan. B starts with all 189 tonnes of grain in Kazan. These are separate initial conditions with no shipment between them. The [individual and pooled profiles](../../../../tools/maps/world/README.md) were rebuilt for each. All figures below are tonnes for one day. They carry no historical estimate.

| Вариант / Case | Расчёт / Profile | Потреблено / Used | Дефицит / Shortfall | Вывезено за пределы района / Sent out | В пути внутри / Internal transit | На складах к концу суток / Closing stock |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| А · 119 + 70 | `nodes` | 27 | 0 | 13 | 7 | 202 |
| А · 119 + 70 | `mixed` | 27 | 0 | 13 | 0 | 209 |
| Б · 0 + 189 | `nodes` | 16 | 11 | 0 | 7 | 226 |
| Б · 0 + 189 | `mixed` | 27 | 0 | 13 | 0 | 209 |

В обоих случаях за сутки добавляется 60 т, из них 6 т в Нижнем Новгороде при местном спросе 17 т. В Б недостающие 11 т не успевают прибыть. Объединение складов даёт два идентичных входа `mixed`. Первая строка и третья показывают, что у соответствующих подробных состояний уже через сутки различаются потребление и вывоз. Остатки также расходятся, даже если добавить внутренний груз в пути. Баланс массы во всех четырёх строках сходится. **Для этих решений местонахождение зерна существенно.** Можно продолжать показывать сводку по Волге, сохраняя раздельные склады в расчёте. Объединённый склад остаётся самостоятельным допущением о мгновенной доступности запасов.

Both cases add 60 t during the day, including 6 t in Nizhny Novgorod against local demand of 17 t. In B, the missing 11 t cannot arrive in time. Pooling yields identical `mixed` inputs. Rows one and three show different consumption and outbound dispatches after one day in the corresponding detailed states. Closing stocks also differ even after adding internal transit. Mass balances in all four runs. **These decisions depend on where the grain is.** A Volga summary can still report across separate simulated warehouses. Pooling remains a distinct assumption of instant access to inventory.

<details>
<summary>Повторить из корня репозитория в Python с Node.js 24 / Reproduce from the repository root with Python and Node.js 24</summary>

```python
import json, sqlite3, subprocess
from contextlib import closing
from tools.maps.core import DATA, load, digest
from tools.maps.world import EXAMPLE, SOURCE
from tools.maps.world.model import compile_models

layer = DATA / "world-1911.geojson"
names = {f["id"]: f["properties"]["name_ru"] for f in load(layer)["features"]}
spec = load(EXAMPLE.with_name("model-1911.json"))
engine = (SOURCE / "flow.js").read_text(encoding="utf-8")
js = """
const { compile } = require("./tools/maps/world/flow.js")
const { balances } = require("./tools/maps/world/accounts.js")
const s = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
s.days = 1
const m = compile(s)
const ids = m.ids.has("volga") ? ["volga"] : ["nng", "kzn"]
const g = balances(s, m, m.run(), ids.map(id => m.ids.get(id)))[0]
if (g.opening !== 189 || g.feed !== 60 || g.error !== 0) throw Error("balance")
console.log(JSON.stringify([g.used, g.lost, g.exports, g.internalTransit, g.stock]))
"""
rows = []
pools = []
for initial in [(119, 70), (0, 189)]:
    raw = load(EXAMPLE)
    nodes = {n["id"]: n for n in raw["nodes"]}
    nodes["nng"]["initial"][0], nodes["kzn"]["initial"][0] = initial
    with closing(sqlite3.connect(":memory:")) as db:
        models = compile_models(db, spec, raw, names, digest(layer), engine)
    pools.append(models["mixed"]["s"])
    for key in ("nodes", "mixed"):
        data = json.dumps(models[key]["s"]).encode()
        row = json.loads(subprocess.check_output(["node", "-e", js], input=data))
        rows.append(row)
        print(initial, key, row)
assert pools[0] == pools[1]
assert rows == [[27, 0, 13, 7, 202], [27, 0, 13, 0, 209],
                [16, 11, 0, 7, 226], [27, 0, 13, 0, 209]]
```

</details>

<a id="oc"></a>

## Формальное основание / Formal basis

Alexander Yashin · [Ontology of Continua, formal-source edition, kernel-r6](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/README.md) · 2026-10-11 · `5dcf5331a5f186f8b6ae53618843749706828bac`

- [MultiTaskOpticJoin](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/OCKIndividuationMSpaceComposition/MultiTaskOpticJoin.lean#L9-L65) · Различия для нескольких задач / Distinctions for multiple tasks.
- [DynamicObservationQuotient](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/OCKIndividuationMSpaceComposition/DynamicObservationQuotient.lean#L42-L75) · Замкнутость детерминированного шага / Closure of a deterministic step.
- [OpenDiscreteDynamics](https://github.com/alexanderyashin/ontology-of-continua-core-main/blob/5dcf5331a5f186f8b6ae53618843749706828bac/formal/oc/OCKIndividuationMSpaceComposition/OpenDiscreteDynamics.lean#L12-L58) · Баланс скалярной величины / Scalar balance.

Проверены тексты модулей. Lean здесь не собирался. Численный опыт выполнен на решателе 48/24 без подключения OC и Logion. Он выявляет потерю информации при конкретном укрупнении. Применимость общего движка ещё предстоит проверить.

The module texts were inspected. Lean was not built here. The numerical experiment ran on the 48/24 solver without OC or Logion integration. It identifies information loss under a particular aggregation. Applicability of the shared engine remains to be tested.
