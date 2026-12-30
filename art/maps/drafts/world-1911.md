---
id: "ART-MAP-WORLD-1911"
title: "Политическая карта мира / Political map of the world · 1911"
status: draft
version: "0.2.0"
owner: alexanderyashin
updated: "2026-12-30"
source: "Natural Earth 5.1.1, Tarr & McMurry 1910, Ward et al. 1912"
ai_assistance: "OpenAI Codex, 2026-12-30. Сборка и реконструкция, правки человека не зафиксированы / Build and reconstruction, no human edits recorded."
---
# Политическая карта мира / Political map of the world

## world.ru
### Политическая карта мира
Обзорная реконструкция · Равновеликая проекция Equal Earth · Сетка 30°
### Как читать карту
Общий цвет связывает державу с её владениями, доминионами и зонами управления. Степень зависимости различалась. Остальные страны подписаны выборочно.
### Восточная Азия
Корея уже входит в Японскую империю. В Китае ещё правит династия Цин. Внешняя Монголия показана до провозглашения независимости в декабре.
### Северная Африка
Триполитания и Киренаика остаются османскими владениями. Итальянское вторжение начнётся осенью. Цвет Египта показывает британский контроль при османском сюзеренитете.

## europe.ru
### Европа и прилегающие земли
Обзорная реконструкция · Азимутальная равновеликая проекция Ламберта · Сетка 5°
### Центральная Европа
Эльзас и часть Лотарингии входят в Германскую империю. На востоке показан раздел польских земель между Германией, Австро-Венгрией и Россией.
### Балканы
Босния и Герцеговина уже включены в Австро-Венгрию. Сербия и Черногория самостоятельны. Османские владения пока выходят к Адриатике.
### Север и восток
Финляндия входит в Российскую империю на правах великого княжества. На Скандинавском полуострове Норвегия и Швеция уже разделены.

## world.en
### Political map of the world
Overview reconstruction · Equal Earth projection · 30° graticule
### Reading the map
A common colour links a power with its possessions, dominions and areas under its administration. Their legal status varied. Other states are labelled selectively.
### East Asia
Korea has already been annexed by Japan. The Qing dynasty still rules China. Outer Mongolia is shown before its declaration of independence in December.
### North Africa
Tripolitania and Cyrenaica remain Ottoman possessions. Italy will invade in the autumn. Egypt’s colour indicates British control under Ottoman suzerainty.

## europe.en
### Europe and neighbouring lands
Overview reconstruction · Lambert azimuthal equal-area projection · 5° graticule
### Central Europe
Alsace and part of Lorraine belong to the German Empire. Further east, the map shows the division of Polish lands between Germany, Austria-Hungary and Russia.
### The Balkans
Austria-Hungary has already annexed Bosnia and Herzegovina. Serbia and Montenegro are independent. Ottoman territory still reaches the Adriatic.
### North and east
Finland is a grand duchy within the Russian Empire. Norway and Sweden on the Scandinavian Peninsula are now separate kingdoms.

## Источники и пределы / Sources and limits

**0.2 · [Рабочая карта / Working map](atlas/world-1911.geojson)** · [Слои, даты и источники / Layers, dates and sources](atlas/README.md) · [Инструменты / Tools](../../../tools/maps/README.md)

Для печати используем ту же геометрию, что и для просмотра и игры. Палитра и подписи относятся к изданию. Ниже сохранена история предыдущего варианта для сравнения через `--legacy`.

Print uses the same political geometry as the viewer and game exports. Palette and labels are editorial. The following notes describe the earlier comparison build available through `--legacy`.

### 0.1 · Первая проба / First proof

[Территории и палитра / Territories and colours](world-1911.csv) · [Маски поправок / Editorial masks](world-1911.json) · [Подписи / Labels](world-1911-labels.csv) · [Сборка / Build](../../../tools/publications.md) · [География / Geography](../../../world/geography/README.md)

Это черновая реконструкция для проверки издательской сборки. Современные контуры Natural Earth сгруппированы по политической принадлежности, затем к отдельным территориям применены приближённые маски. Особым цветом отмечены в том числе Крит, Новые Гебриды и части Аравии. Антарктида исключена. Внутренние границы колоний не проведены. Особенно условны Аравия, Центральная Азия, Балканы, Африка и острова. Сохраняются современные участки границ. Нужна историческая проверка перед игровым применением. Ответственный за проверку — Александр Яшин.

Draft reconstruction for testing the publishing pipeline. Modern Natural Earth units are grouped by political affiliation and selectively split using approximate masks. Special areas include Crete, the New Hebrides and parts of Arabia. Antarctica is excluded. Internal colonial borders are omitted. Arabia, Central Asia, the Balkans, Africa and islands are particularly approximate. Some modern boundaries remain. Historical review by Alexander Yashin is pending before game use.

- [Natural Earth 1:50m, v5.1.2](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_countries.geojson) — единственная внешняя геометрия / sole external geometry, [public domain](https://www.naturalearthdata.com/about/terms-of-use/).
- [Ward, Prothero & Leathes, The Cambridge Modern History Atlas, 1912, The World 1910](https://maps.lib.utexas.edu/maps/historical/ward_1912.html) и / and [W. R. Shepherd, Historical Atlas, Europe, 1911](https://commons.wikimedia.org/wiki/File:C._1911_Europe.jpg) — исторические ориентиры, без копирования изображений / historical references, no image reuse.
- [Корея / Korea, 1910](https://worldjpn.net/documents/texts/pw/19100829.D1E.html) · [Ливия / Libya, 1911](https://www.cambridge.org/core/books/history-of-modern-libya/83CEF8FC8ED364E5946C40A3AC54E008/listing).
- [Монголия / Mongolia, 1911](https://montsame.mn/en/article/today-marks-the-113th-anniversary-of-the-restoration-of-inde) · [Добруджа / Dobruja](https://www.historicalyearbook.ro/wp-content/volumes/hy_2012/05-tudorancea.pdf).
