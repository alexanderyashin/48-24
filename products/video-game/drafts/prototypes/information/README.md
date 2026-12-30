# Цена показаний / The cost of testimony

**GAME-INFORMATION-001 · v0.1.0 · draft · 2026-12-30**

[Архитектура / Architecture](../../technical-architecture/information-v0-1.md) · [Ядро / Kernel](information.js) · [Рейс / Voyage](../four-ports/README.md#signals) · [Передача / Relay](../four-ports/signals.js) · [Ведомость / Report](lab.js) · [Проверки / Tests](information.test.js)

## Запуск / Run

Из корня репозитория, Python 3.11+ и Node.js 22+ / From the repository root with Python 3.11+ and Node.js 22+

```sh
python -S -m tools.maps world
node --test products/video-game/drafts/prototypes/information/*test.js products/video-game/drafts/prototypes/four-ports/*test.js
```

Откройте `build/maps/world/hearing-1911.html` без сети. [lab.html](lab.html) служит шаблоном. Это авторская проверка на русском. Условия и даты выбраны для сравнения. 3 мая на одном участке затонула V1. V2 прошла мимо и 5 мая разгрузилась. У владельца в Казани нет прямого доступа к приёмным книгам Нижнего Новгорода.

Open `build/maps/world/hearing-1911.html` offline. [lab.html](lab.html) is a template. This Russian-language author experiment uses synthetic settings and dates. On 3 May V1 sank. V2 passed and unloaded on 5 May. The Kazan owner has no direct access to Nizhny Novgorod's receiving records.

| Опыт / Trial | Наблюдение / Check |
| --- | --- |
| На 12 мая переключите ложь и ошибку. / Compare lie and mistake on 12 May. | Отличается только частное состояние свидетеля. Владелец получает сообщение о V2. Порт находит противоречие и пересылает текст без своей книги. / Only the witness's private state differs. The owner hears about V2. The port notices a conflict and forwards the text without its ledger. |
| Оставьте ложь, доверие и связь. / Keep the lie, trust and return mail. | 12-го списана V2, 13-го поступает заявление. Показания с маяка вызывают пересмотр 15-го. Страховщик получает уведомление 16-го. / V2 is removed on the 12th. The filing arrives on the 13th. The keeper's account triggers review on the 15th. The insurer hears of the dispute on the 16th. |
| Выберите правду и требование подтверждения. / Choose truth and corroboration. | 14-го есть три экземпляра одного сообщения. При включённом маяке 15-го появляется второй источник и списывается V1. / Three copies of one account exist on the 14th. With the keeper enabled, a second source arrives on the 15th and V1 is removed. |
| Отключите маяк, выберите правду и недоверие. / Disable the keeper, choose truth and distrust. | V1 остаётся на балансе. / V1 remains on the books. |
| Отключите обратную почту. / Disable return mail. | В порту могут быть оба свидетельства. До владельца не доходит ни одно. / The receiving port may have both statements. Neither reaches the owner. |

## Устройство / Implementation

RU · Общее ядро работает с вопросами, имеющими два возможных ответа. Оно не знает о судах. Канал соединяет две стороны и задаёт длительность пути или отсутствие доставки. Входящая почта требует чтения. Точная пересылка сохраняет указанное авторство. Читатель может объединять зависимые источники, отвергать свидетельство или требовать несколько подтверждений. Неподписанное сообщение не замыкает число подтверждений. Автоматической проверки подписей нет.

EN · The kernel handles binary propositions without vessel-specific rules. A directed link supplies travel time or fails to deliver. Mail must be read. Forwarding preserves visible attribution. Readers can group dependent sources, discount testimony or require corroboration. An unsigned message cannot meet a confirmation threshold. Authentication is outside the experiment.

RU · Опыт использует грузопоток 1911 года. Показания очевидца идут через станцию, порт и обратную железнодорожную почту. Из Казани к владельцу ведут три пути с задержками одни, двое и трое суток. При включённом втором наблюдении смотритель видит гибель V1 и проход V2. Его выписка идёт в Нижний восемь суток, далее той же почтой и с посыльным. Канцелярии открывают почту в день доставки. Владелец читает все поступившие к решению документы. При конфликте откладывает новые списания по делу. Извещение о споре, как и заявление, требует одних суток на доставку. Игровая поездка и карманная карта не имеют доступа к ведомости.

EN · The experiment uses the 1911 freight simulation. The witness account travels via a postal station, port and return rail service. Three paths from Kazan to the owner take one, two and three days. If enabled, the keeper sees both the loss of V1 and V2 passing. An extract takes eight days to Nizhny and then travels by the same mail and messenger. Clerks open mail on receipt. The owner considers all documents delivered that day and freezes new write-offs in a disputed case. A filing and a notice of dispute each take one day to deliver. The player journey and pocket map have no access to the report.

**Происхождение / Provenance.** SRC-AY-TESTIMONY · Александр Яшин / Alexander Yashin · ChatGPT (Codex, GPT-6) · 2026-12-30 · архитектура, код, сценарий, проверки и перевод / architecture, code, fixture, tests and translation. Проверяет Александр Яшин / Review owner Alexander Yashin. [Основа / Baseline #30](https://github.com/alexanderyashin/48-24/tree/3b9186ca7a76d901a93ea9a6f8a4a398846c35ba) · [Права проекта / Project rights](../../../../../LICENSE).

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../../README.md) › [products](../../../../README.md) › [video-game](../../../README.md) › [drafts](../../README.md) › [prototypes](../README.md) › [information](README.md)

[По задаче / By task](../../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../../README.md) · [canon](../../../canon/README.md) · [archive](../../../archive/README.md)

### Файлы рядом / Files here

- [information.js](information.js) — `information.js`.
- [information.test.js](information.test.js) — `information.test.js`.
- [lab.html](lab.html) — `lab.html`.
- [lab.js](lab.js) — `lab.js`.

### Подходящие формы / Relevant forms

[adaptation.md](../../../../../templates/adaptation.md) · [engine-implementation-profile.md](../../../../../templates/engine-implementation-profile.md)

Контекст для ИИ / AI reading list: `python tools/navigate.py context products/video-game/drafts/prototypes/information`

<!-- NAVIGATION:END -->
