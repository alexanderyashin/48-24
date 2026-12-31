---
id: "PRODUCT-VIDEO-GAME-018"
title: "Воспроизводство населения и семейное хозяйство / Population renewal and household economy"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-FAMILY, PRODUCT-VIDEO-GAME-017 v0.1.0, PRODUCT-VIDEO-GAME-016 v0.1.0, GAME-SIMULATION-001 v0.4.0, GAME-TRANSITIONS-001 v0.1.5, SRC-IISI-1983"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, реализация, тесты и перевод / design, programming, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Чем живёт семья после потери работы? / How does a family survive job loss?

[Русский](#ru) · [English](#en) · [Запуск и результаты / Run and results](../prototypes/simulation/README.md) · [Семья / Family](../prototypes/simulation/family.js) · [Наём / Hiring](../prototypes/simulation/labour.js) · [Деньги / Money](../prototypes/simulation/circuit.js) · [Тесты / Tests](../prototypes/simulation/family.test.js) · [База / Base #43](https://github.com/alexanderyashin/48-24/tree/3a8e915030a54103ff6f9e2472d40ac2dd2ef352)

<a id="ru"></a>

## Русский

Рабочий эксперимент для авторов мира и разработчиков симулятора. В той же сети world-demo-01 с 19 узлами, 41 маршрутом и пятью товарами с января 1911 по декабрь 1941 года проверяем две связи. Чем дольше длится поиск работы, тем больше времени семья может отдать участку. Если еды всё же мало, в следующем месяце меньше взрослых могут работать. Все нормы ниже условны. Исторический ряд стали читается только после расчёта. Канон и реальная география не меняются.

### Кто живёт в одной записи

Сохраняются 556 ключей групп из [рынка труда](labour-v0-1.md), пять ролей, счета и обязательства. На старте в каждой группе 100 семей и 300 человек. Среди них 90 детей, 168 взрослых рабочего возраста и 42 человека старшей группы. В дальнейшем число людей меняется. Семьи внутри группы делят деньги, продовольствие и основной трудовой договор. При переселении едут вместе. Жильё пока учитывается местами для групп.

В сохранении у каждой группы 81 ячейка по году рождения, последняя объединяет старшие поколения. В январе группы сдвигаются на год. Родившиеся в 1911 году впервые входят в рабочий возраст в январе 1928 года, когда у всех прошёл шестнадцатый день рождения. После полного шестидесятого года выходят из него. Переход по возрасту не гарантирует найм.

Смерти рассчитываются ежемесячно с переносом дробного остатка отдельно по четырём возрастным группам. Базовые годовые коэффициенты на тысячу равны 90 для родившихся в текущем году, 9 для остальных детей, 10 для взрослых и 65 для старших. За каждый пункт накопленного дефицита добавляется 3. Внутри группы списание идёт поочерёдно по непустым годам рождения. Это детерминированное приближение для проверки механики.

Число рождений зависит от численности поколений с индексами 19–40 девять месяцев назад. Базовый коэффициент равен 100 в год на тысячу человек этой группы. Отдельных полов и браков пока нет. Для первых девяти месяцев используется начальная численность этих поколений. Считаем рождения и смерти до прибытия пассажиров. В пути они учитываются отдельно. При повторном переезде в число уникальных мигрантов добавляются только выжившие, родившиеся после прежнего переезда.

### Месяц хозяйства

1. **Работа.** Накопленный дефицит от 0 до 12 уменьшает доступное число взрослых на долю от 0 до 1/2. Из оставшихся 60% с округлением вниз образуют основную бригаду. У владельцев капитала эта доля остаётся вне рынка найма. Прочие взрослые могут подрабатывать и вести хозяйство. Оклад бригады, предел выпуска и погрузка зависят от фактического числа работников. Вакансии по-прежнему объявляют на стандартные бригады по 100 мест. Нанимают группу целиком, если хватает кассы.
2. **Пережить потерю заработка.** Текущий доход можно потратить со следующего месяца. Семья обслуживает долг и расходует наличные. Начиная с третьего месяца поиска можно изъять до трети старого вклада на текущий заказ вместо одной шестой. При продолжающемся поиске приостанавливаются новые накопления. Наличные банка остаются пределом снятия.
3. **Второй заработок.** С третьего месяца поиска до половины свободных взрослых могут выполнять разовые услуги. В этом же узле другие семьи выделяют до 10% доступной кассы сверх резерва в четыре условные единицы на килограмм своей минимальной корзины. Месяц подработки одного взрослого стоит 100 единиц. Покупатель платит ровно то, что получил исполнитель. Работа другого члена семьи не прерывает основной поиск. В статистике основного найма подработки показаны отдельно.
4. **Участок.** Половина свободных после услуг взрослых может обрабатывать участок. В сельском хозяйстве также участвует основная бригада. У безработных рабочих добавляется 35% основной бригады, с шестого месяца — 80%. Урожай зависит от труда три месяца назад, сезона и полушария. В начале опыта запасов и незавершённых посадок нет. Один участник даёт заявку на 14 кг, умноженные на сезонный коэффициент 1–6. Лимит всех участков узла равен 45% его текущего потенциала по зерну с учётом погоды и цены. Потенциал задан за вычетом семян. Семьи делят лимит пропорционально заявкам. Полученный урожай исключается из предложения рынку до отгрузок и продаж.
5. **Запас и взаимопомощь.** Ежемесячная порча — 1% запаса с округлением вниз. Семья увозит остаток с собой и теряет вложения в старый участок. В дороге живёт из запаса. В узле сначала учтены свой урожай и покупки, затем соседи пропорционально делят излишек сверх двух месячных минимумов между семьями с нехваткой. Дальние склады и будущие поступления недоступны.
6. **Питание и восстановление.** Минимум зерна за день для ребёнка, взрослого и старшего задан как 0,4, 0,6 и 0,5 кг соответственно. Из запаса покрывается минимум. По возможности перед дополнительным потреблением оставляют ещё один минимум. Если дефицит превысил 10%, показатель нехватки растёт на единицу, иначе убывает на единицу. Он влияет на доступный труд и смертность со следующего месяца. Вклад в будущие рождения умножается на (24 − показатель) / 24 до постановки в очередь на девять месяцев.

### Проверка

- Население узла на конец месяца равно начальному плюс рождения и прибытия за вычетом смертей и выездов. В глобальном балансе учитываются пассажиры.
- Зерно на начало плюс собственный урожай, покупки, полученная помощь и привезённые запасы равно остатку, съеденному, испорченному, переданному и увезённому. Суммарная помощь не меняет ни массу, ни кассу.
- Выплаты за разовые услуги уравновешиваются расходами семей того же узла. В общий денежный баланс не поступают новые деньги.
- В феврале 1912 года `halifax/worker/1` ищет место шестой месяц. На подработках заработано 3 300. В марте группа получает основную работу в торговле и погрузке. В декабре 1941 года `ruhr/worker/1` получает с участка 1 442 кг, покупает 2 200 и принимает от соседей 1 931. До минимума 6 368 кг не хватает 795 кг.

В сравнении без трёх способов поддержки падают и занятость, и процент безработицы. Рабочая сила сокращается быстрее числа занятых. Вместе с ней меняются рождения, смерти и спрос. Это результат выбранных правил. Для исторической проверки нужны отдельные данные по возрасту, питанию, хозяйствам, труду и смертности. Пока не моделируются образование новых семей, раздел имущества, конкретное родство, доступ к земле по праву, разные продукты питания, пенсии и пособия. Сельские производители, служащие и предприниматели по-прежнему считаются занятыми в пределах основной бригады независимо от дохода. Режимы #43, #42 и #41 сохранены для сравнения.

<a id="en"></a>

## English

An author and developer experiment on world-demo-01, with 19 sites, 41 routes and five goods, from January 1911 through December 1941. Longer searches can release more time for home production. Inadequate food can leave fewer adults available to work next month. All parameters are test assumptions. Historical steel observations enter only after the run. Canon and real geography are unchanged.

### Unit of account

The 556 group keys, five roles, accounts and obligations from the [labour market](labour-v0-1.md) persist. Initially each group holds 100 families and 300 people, including 90 children, 168 working-age adults and 42 older people. Headcount changes. Families within a group pool money, food and a primary work contract. They move together. Housing still counts group slots.

Each group stores 81 birth-year cells with older generations pooled in the last one. They advance in January. Children born in 1911 first enter working age in January 1928 after all have turned sixteen. They leave after their sixtieth birthday year. Entry does not guarantee a job.

Monthly deaths carry fractional remainders for four age bands. Annual rates per thousand are 90 for births in the current calendar year, 9 for other children, 10 for adults and 65 for elders. Each point of accumulated shortage adds 3. Losses rotate through non-empty birth years within each band. This deterministic approximation tests the mechanism.

Births depend on cohorts indexed 19–40 nine months earlier. The default annual rate is 100 per thousand members of these cohorts. Sex and marriage are not modelled. The initial age structure supplies the first nine months. Births and deaths precede arrivals, with passengers accounted for separately. On repeat moves only surviving people born since the previous move are added to the cumulative count of distinct migrants.

### Monthly household decisions

1. **Work.** A shortage score of 0–12 removes up to half of working-age adults from availability. A primary crew comprises 60% of the remainder rounded down. The corresponding share of capital owners remains outside hiring. Other adults can do side work and farm. Base wages, production limits and handling depend on actual workers. Vacancies still use standard 100-person crews. Whole groups are hired subject to cash.
2. **Lost earnings.** Current income becomes spendable next month. Families service debts and spend cash. From the third search month they may withdraw up to one third of mature deposits for orders instead of one sixth. Ongoing search suspends new saving. Bank liquidity still limits withdrawals.
3. **Second earners.** From the third search month up to half of other available adults may take temporary service work. Other households at the same site offer up to 10% of available cash above a reserve of four units per kg of their minimum basket. A month of side work costs 100 units per adult. Buyers pay exactly what providers earn. Secondary work leaves the primary search running and is recorded separately from regular employment.
4. **Plots.** Half of the other adults remaining after services can cultivate land. Farmers also use their primary crew. Jobless workers add 35% of the primary crew, rising to 80% after six months. Output reflects labour three months earlier, season and hemisphere. Initial stores and planting queues are empty. Each participant claims 14 kg times a seasonal factor of 1–6. Total retention is capped at 45% of local grain potential after weather and price adjustments, net of seed. Claims share that limit proportionally. Retained output leaves market supply before dispatch or sale.
5. **Storage and aid.** Monthly spoilage is 1% rounded down. Families take food with them but forfeit unfinished planting. Travellers eat from stores. After harvest and purchases, neighbours distribute surplus above two monthly minima proportionally to local unmet minima. Remote stock and future arrivals are unavailable.
6. **Food and recovery.** Daily grain minima are 0.4, 0.6 and 0.5 kg for a child, adult and elder respectively. After covering the minimum, households reserve another minimum where possible before discretionary consumption. A gap above 10% raises the shortage score by one, otherwise it falls by one. It affects labour availability and deaths from the next month. Exposure for future births is multiplied by (24 − score) / 24 before entering the nine-month queue.

### Verification

- Closing population equals opening population plus births and arrivals less deaths and departures. World totals include travellers.
- Opening grain plus harvest, purchases, aid received and stores carried in equals closing stock plus consumption, spoilage, aid given and stores carried out. Sharing adds neither grain nor cash.
- Side work earnings are matched by household outlays at the same site. The monetary circuit receives no new cash.
- In February 1912 `halifax/worker/1` has searched for six months and earns 3,300 from services. In March it obtains regular work in trade and handling. In December 1941 `ruhr/worker/1` harvests 1,442 kg, buys 2,200 and receives 1,931 from neighbours. It falls 795 kg short of its 6,368 kg minimum.

Switching off all three forms of support reduces both employment and the unemployment rate. The labour force shrinks faster than employment. Births, deaths and demand change as well. This outcome depends on the specified rules. Historical evaluation needs independent demographic, diet, household, labour and mortality data. Family formation, inheritance, specific kin relations, land rights, diverse diets, pensions and benefits remain open. Farmers, clerks and entrepreneurs still count as employed up to primary crew size regardless of income. Modes #43, #42 and #41 remain available for comparison.
