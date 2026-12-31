---
id: "PRODUCT-VIDEO-GAME-019"
title: "Собственность, наследование и семейные предприятия / Ownership, inheritance and family firms"
status: "draft"
version: "0.1.0"
owner: "alexanderyashin"
reviewers: []
updated: "2026-12-31"
canon_refs: ["CAN001", "CAN002", "CAN015", "CAN029"]
supersedes: []
source: "SRC-AY-PROPERTY, PRODUCT-VIDEO-GAME-018 v0.1.0, PRODUCT-VIDEO-GAME-017 v0.1.0, PRODUCT-VIDEO-GAME-016 v0.1.0, GAME-SIMULATION-001 v0.5.0, SRC-IISI-1983"
ai_assistance: "ChatGPT (Codex, GPT-6) · 2026-12-31 · проект, реализация, тесты и перевод / design, programming, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin."
---

# Что остаётся после смерти владельца? / What survives an owner's death?

[Русский](#ru) · [English](#en) · [Запуск и результаты / Run and results](../prototypes/simulation/README.md) · [Реестр / Register](../prototypes/simulation/property.js) · [Тесты / Tests](../prototypes/simulation/property.test.js) · [База / Base #44](https://github.com/alexanderyashin/48-24/tree/288f5b8265e44e163b3ab41f03b0a01999225057)

<a id="ru"></a>

## Русский

В декабре 1927 года один из владельцев завода I8 в Генуе умирает. Его пакет из 3 333 долей делят три ветви семьи. У каждой появляется по 1 111 долей. Два других владельца сохраняют 3 334 и 3 333. У завода по-прежнему один заём с остатком 5 000. За месяц он погашает 1 250 основного долга и выпускает 15 186 кг продукции. Пять владельцев получают 26 276 единиц. Это воспроизводимый пример из условной сети world-demo-01. Он ничего не утверждает о конкретном предприятии или наследственном праве Италии.

### Кто наследует

В [семейной модели](family-v0-1.md) 556 групп начинали со 100 хозяйств каждая. У группы общий бюджет и распределение людей по возрастам. В начале опыта отмечаем одного представителя в возрасте 48–72 лет. Если по уже рассчитанной смертности в его возрастной ячейке умирает человек, первым выбывает отмеченный владелец. В общей ячейке 80+ старший выбывает первым. Этот способ отбора завышает риск для отмеченных людей. Отдельной жеребьёвки смерти и дополнительных умерших нет.

Ключ держателя содержит группу происхождения и год рождения. Если в той же ячейке после смерти отмечают другого человека, он получает новый порядковый номер. Счётчик замены нужен только до выхода ячейки из возраста отбора. Один человек может держать несколько пакетов. Кроме представителя сохраняются только актуальные держатели прав. Деньги и личные долги учитываются на уровне группы.

На старте условно связываем до трёх соседних ветвей в порядке первоначального реестра одного узла. Отдельно связываются рабочие, земледельцы и все остальные группы. Сначала проверяем свою ветвь, затем другие ветви в том же месте. Пассажиры в пути могут передать имущество только внутри своей группы. У каждой ветви выбираем старшего доступного человека 17–35 лет, который моложе умершего минимум на 16 лет. Предел получателей задаёт `heirs`. Все смерти месяца известны до раздела. Если подходящих людей нет, имущество остаётся у группы под ключом `@pool`. Поиск преемника для таких прав в этой версии прекращается. Если преемник нашёлся только в другой ветви, оставшийся счёт исходной группы также переходит под её собственную опеку.

### Как сводятся счета

1. В начале месяца после демографии фиксируем все требования на исходные остатки. В случае смерти представителя берём `estatePct` процентов наличных, вклада и каждой позиции личного долга с округлением вниз. По умолчанию это 1%. При смерти другого держателя переходят только его именные права. Полученное в этом месяце повторно в этом же месяце не делится.
2. Каждый актив и каждую позицию долга делим поровну в целых единицах. Остаток по единице получают первые ветви. Долю своей ветви возвращаем в её же бюджет. Наследство и компенсация за выкуп не входят в доход. Общая сумма денег, вкладов и банковских требований при разделе сохраняется.
3. Право землепользования ограничивает число занятых на собственном участке. На старте у каждой группы земледельцев 160 условных единиц. Перераспределение сохраняет их сумму по узлу. Уже выполненная работа остаётся в очереди урожая. Новые права действуют на следующую закладку. Выращенное для себя зерно сокращает рыночное предложение.
4. После раздела банк обслуживает те же договоры. Получателю могут достаться позиции по нескольким кредитам. У каждого договора сохраняются номер, месяц выдачи, ставка и размер взноса. Проценты и взнос округляются один раз по договору, затем распределяются по остатку. У каждой позиции сохраняется её счётчик просрочек. Третья подряд недоплата основного взноса списывает остаток этой позиции за счёт капитала банка и на год закрывает должнику новый кредит. Невыплаченные проценты не капитализируются.

В апреле 1911 года в Галифаксе из остатка 25 527 по D52 переходят 255. До взноса ветви получают обязательства 128 и 127. После взноса по тому же договору остаются 22 975 у прежней группы и 116 и 115 в наследованных позициях. Равенство для каждого месяца имеет вид `openingInherited + passedDebt − repassedDebt = inheritedPaid + inheritedLost + inheritedBalance`. Повторный переход меняет должников без выдачи новой ссуды.

### Кто управляет заводом

За каждым действующим заводом сохраняется прежний идентификатор из реестра. При открытии завод получает 10 000 долей. Их первоначальный держатель выбирается из местных предпринимателей по номеру завода. Финансирование новых заводов остаётся за фондом узла и банком. Первичное назначение владельца условно и не моделирует покупку за его счёт. Модернизация сохраняет состав владельцев. Закрытие гасит все доли.

Наследники получают права на будущие выплаты по пакету. Оборудование, сырьё, люди, касса, заказ на расширение и корпоративные обязательства остаются у предприятия. Обычные дивиденды и разрешённые выплаты излишков распределяются отдельно по текущим долям. При `compact=true` совладельцы всегда согласны рассмотреть расширение и выплатить свободный остаток. Без соглашения для этого нужен один держатель строго более половины долей. Остальные условия выдачи кредита, спроса, наличия кадров и материалов продолжают действовать. Выпуск, ремонт, зарплаты, обычные дивиденды и начатые работы продолжаются и без большинства. Даже при полном согласии неплатёжеспособный завод может закрыться.

При `buyout=true` первая ветвь после раздела пробует купить все остальные части только что переданного пакета. Цена единицы равна округлённой вверх величине `(касса + 100 × мощность − неоплаченные накладные расходы − основной долг) / 10 000`, минимум единица. Это условная оценка. Платит группа из своей наличности, деньги поступают продавцам. Если денег мало, весь раздел остаётся в силе. Старая собственность других ветвей сохраняется. Пакеты обрабатываются в порядке реестра по очереди выбытия держателей.

### Пределы опыта

Это авторский расчёт с условными родственными связями и общими бюджетами. Нет индивидуальных родословных, завещаний, супружеских долей, отказа от наследства, предела ответственности стоимостью наследства, налогов на переход, рыночных торгов и разбирательств. Для удалённых родственников потребуется отдельное уведомление и оформление через существующую модель связи. Данные событий и реестров предназначены автору. Они не дают герою знания о смерти в другом городе. Сохранение содержит действующие права, остатки и счётчики. Подробный отчёт можно отбросить.

<a id="en"></a>

## English

In December 1927 one holder of plant I8 in Genoa dies. Three branches inherit 1,111 shares each out of a block of 3,333. The two other holders retain 3,334 and 3,333 shares. The firm still owes 5,000 on one loan. During the month it repays 1,250 of principal and produces 15,186 kg. Five holders receive a combined 26,276 units. This is a reproducible example from the synthetic world-demo-01 network. It makes no claim about an actual plant or Italian law.

### Successors

The [household model](family-v0-1.md) starts with 556 groups of 100 households. Each has a shared budget and age counts. Tag one representative aged 48–72 in each group. When the existing mortality calculation removes someone from the same age cell, the tagged adult goes first. In the pooled 80+ cell the oldest tag goes first. This rule overstates risk to tagged adults. It adds no separate mortality draw or deaths.

The holder key includes the group of origin and birth year. A new adult tagged in the same cell after a death gets a fresh ordinal. The counter expires when the cell ages out of eligibility. One person can hold multiple blocks. Beyond the representative only current title holders are tracked. Personal accounts and debts remain pooled by group.

At startup link up to three neighbouring branches in initial register order at the same origin. Workers, farmers and all remaining groups form separate circles. Try the home branch first, then other branches present locally. Travellers can transfer within their own group only. Choose the oldest available adult aged 17–35 in each branch, at least 16 years younger than the deceased. The `heirs` limit applies. Determine all deaths first. Without a successor, the group retains the undivided estate under `@pool`. Such rights have no further succession search in this release. If only a different branch can supply an heir, the original group retains its remaining account in its own custody.

### Settlement

1. After demographic changes, freeze all opening claims. On a representative's death take `estatePct` percent of cash, deposits and each outstanding position, rounded down separately. The default is 1%. Other holders transfer only their named rights. Receipts cannot pass through a second estate this month.
2. Divide each asset and liability equally in integer units. Allocate the remainder one unit at a time in branch order. Return the home branch's portion to its own account. Exclude inheritance and buyout payments from income. Settlement conserves cash, deposits and bank claims.
3. Land use rights limit the number working on subsistence plots. Each farming group starts with 160 synthetic units. Transfers preserve site totals. Completed work stays in the harvest queue. The next planting uses updated limits. Home harvest reduces market supply.
4. Service the original contracts after division. One heir may owe parts of multiple loans. Each contract retains its ID, origination month, rate and instalment. Round fees and principal once per loan and allocate by balance. Each position keeps its missed payment count. A third consecutive short principal payment writes off that position's balance against bank equity and bars the debtor from new credit for a year. Unpaid interest does not compound.

In Halifax in April 1911, 255 out of 25,527 outstanding on D52 passes as 128 and 127. After service the original position stands at 22,975 and the two inherited positions at 116 and 115. Every month `openingInherited + passedDebt − repassedDebt = inheritedPaid + inheritedLost + inheritedBalance`. A repeat transfer changes debtors without new lending.

### Control of a plant

An active plant retains its registry identity. At opening, assign its 10,000 shares to a local entrepreneur selected by plant number. The site fund and bank still finance new plants. This initial allocation is synthetic and involves no founder purchase. Upgrades keep ownership intact. Closure extinguishes shares.

Heirs acquire future payouts on the block. The plant retains equipment, inputs, staff, cash, existing expansion orders and corporate obligations. Ordinary dividends and eligible surplus distributions are apportioned separately to current holders. Under `compact=true` co-owners always agree to consider expansion and release eligible surplus. Without a pact this requires one holder with strictly more than half the shares. Credit, demand, staffing and material constraints still apply. Production, maintenance, wages, ordinary dividends and committed work continue without a majority. Even unanimous owners can lose an insolvent plant.

Under `buyout=true` the first branch attempts to buy the other newly inherited portions of this block. Price per share is the ceiling of `(cash + 100 × capacity − overhead arrears − principal) / 10,000`, at least one unit. This is a synthetic valuation. The buying group pays sellers in cash. Insufficient funds leave the split intact. Other pre-existing stakes are unchanged. Process holders in departure order and their blocks in register order.

### Scope

This author experiment uses synthetic kin links and pooled budgets. It omits individual genealogies, wills, marital shares, renunciation, liability caps tied to estate value, inheritance taxation, market auctions and litigation. Remote succession would require notice and settlement through existing communications. The register and event report are author diagnostics. They give the player no information about distant deaths. A save holds current rights, balances and counters. The detailed report can be discarded.
