# Картографическая мастерская / Map studio

[Карта материальных потоков / Material flow map](../../../../tools/maps/world/README.md) · `python -m tools.maps world` · тестовые данные / synthetic data

[Калькулятор снабжения / Supply calculator](../../../../products/video-game/drafts/prototypes/logistics/README.md) · `python -m tools.maps logistics`

[Карта 1911 / Map](world-1911.geojson) · [Слои / Layers](catalog.json) · [Инструменты / Tools](../../../../tools/maps/README.md) · [Атлас / Atlas](../world-1911.md) · [География / Geography](../../../../world/geography/README.md)

**ART-MAP-WORLD-1911 · v0.2.0 · 1911-01-01 · draft**

## Открыть карту

Из корня репозитория запустите команду ниже и откройте полученный файл `build/maps/viewer.html` в браузере. Нужен только Python 3.11+. Можно также открыть [просмотрщик](../../../../tools/maps/viewer.html) с диска и выбрать `world-1911.geojson` вручную. Этот способ показывает политический слой.

```sh
python -m tools.maps preview
```

В автономном файле работают выбор территории, поиск, группировка владений, масштабирование, подписи, контурный и цветной режимы, переключатели озёр и рек, сохранение PNG. Для сравнения дат соберите профиль demo по [инструкции](../../../../tools/maps/README.md).

| Профиль / Profile | Содержание / Contents | Статус / Evidence |
| --- | --- | --- |
| baseline | 171 территория и 287 озёр / 171 territories and 287 lakes | Политическая реконструкция и современные озёра / Political reconstruction and modern lakes |
| hydro | baseline + 148 речных объектов / river features | Современная гидрография / Modern hydrography |
| demo | hydro + породы, узлы, линии и изменение границы / rock unit, nodes, links and border change | Вымышленные примеры 1911–1913 для тестов / Fictional 1911–1913 test cases |

Срез охватывает мир на обзорном уровне. Берега современные. Антарктида и часть островов пропущены. Часть владений объединена, границы в спорных районах приблизительны. Код affiliation служит для раскраски. Юридический статус и особые случаи отражают status и note_ru. Проверки геометрии и 81 [контрольная точка](probes.txt) помогают заметить регрессии. Историческая точность по регионам ещё требует проверки. Сюжетные отклонения ведём в отдельном сценарии.

## Open the map

Run the command above from the repository root with Python 3.11+ and open `build/maps/viewer.html` locally. Alternatively open the [viewer template](../../../../tools/maps/viewer.html) and select the political GeoJSON manually. The offline preview includes search, affiliation filtering, zoom, labels, outlines, colours, lake and river toggles and PNG export. UI and working feature descriptions are currently Russian. Use the demo profile for time controls.

This world overview uses modern shorelines. Antarctica and some islands are omitted. Some possessions are grouped and contested borders are approximate. Affiliation sets the display group. See status and note_ru for qualifications. Geometry checks and 81 [landmarks](probes.txt) catch regressions. Regional historical review is pending. Keep fictional divergences in separate scenarios.

## Геометрия и источники / Geometry and sources

[Архивы и SHA-256 / Inputs and SHA-256](inputs.json) · [Условия Natural Earth / Terms](https://www.naturalearthdata.com/about/terms-of-use/) · [Реестр / Register](../../../../legal/THIRD_PARTY_ASSETS.csv)

Natural Earth 1:50m. Для суши и провинций взяты Map Units и Admin 1 версии 5.1.1. [Таблица группировки](reconstruction.txt) и [код](../../../../tools/maps/reconstruct.py) описывают деления и объединения полигонов. Озёра и реки взяты из физических слоёв 5.0.0, отобраны классы Lake и River с scalerank ≤ 4 и упрощены линии. Издатель разрешает коммерческое использование исходных данных. [Лицензия проекта](../../../../LICENSE) относится к собственному содержанию 48/24.

Natural Earth 1:50m Map Units and Admin 1 v5.1.1 supply the land geometry. The [group table](reconstruction.txt) and [code](../../../../tools/maps/reconstruct.py) describe splits and unions. Simplified lakes and rivers use the Lake and River classes of the v5.0.0 physical layers with scalerank ≤ 4. The publisher permits commercial use of its data. Project contributions remain subject to the [project licence](../../../../LICENSE).

Исторические ориентиры используются для сверки фактов. Сканы и чужие исторические векторы в поставку не входят. Ссылки также записаны в metadata.references. / Historical references inform factual checks. No scans or third-party historical vectors ship here. The same links are in metadata.references.

- Maps ETC, 1910 — [Мир / World](https://etc.usf.edu/maps/pages/7600/7661/7661.pdf) · [Европа / Europe](https://etc.usf.edu/maps/pages/2100/2149/2149.htm) · [Балканы / Balkans](https://etc.usf.edu/maps/pages/1900/1929/1929b.pdf) · [Азия / Asia](https://etc.usf.edu/maps/pages/7200/7294/7294.pdf) · [Африка / Africa](https://etc.usf.edu/maps/pages/7200/7299/7299.htm) · [Южная Америка / South America](https://etc.usf.edu/maps/pages/2100/2130/2130.htm).
- Office of the Historian — [Корея / Korea](https://history.state.gov/historicaldocuments/frus1910/d705) · [Марокко / Morocco](https://history.state.gov/countries/morocco/recognition) · [Портсмут / Portsmouth](https://history.state.gov/milestones/1899-1913/portsmouth-treaty).

Ответственный за проверку / Review owner — Александр Яшин / Alexander Yashin. OpenAI Codex, 2026-12-30 · реконструкция, инструменты и проверки / reconstruction, tooling and tests. Ручные правки и утверждение не зафиксированы / No recorded manual edits or approval.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../../../README.md) › [art](../../../README.md) › [maps](../../README.md) › [drafts](../README.md) › [atlas](README.md)

[По задаче / By task](../../../../studio/NAVIGATION.md) · [Карта / Map](../../../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../../../templates/README.md)

**Разработка / Drafts:** новые материалы начинают здесь; согласование отдельно. / Start new material here; approval is a separate decision.

[drafts](../README.md) · [canon](../../canon/README.md) · [archive](../../archive/README.md)

### Файлы рядом / Files here

- [catalog.json](catalog.json) — `catalog.json`.
- [inputs.json](inputs.json) — `inputs.json`.
- [lakes.geojson](lakes.geojson) — `lakes.geojson`.
- [probes.txt](probes.txt) — `probes.txt`.
- [reconstruction.txt](reconstruction.txt) — `reconstruction.txt`.
- [rivers.geojson](rivers.geojson) — `rivers.geojson`.
- [test-changes.geojson](test-changes.geojson) — `test-changes.geojson`.
- [test-geology.geojson](test-geology.geojson) — `test-geology.geojson`.
- [test-places.geojson](test-places.geojson) — `test-places.geojson`.
- [test-transport.geojson](test-transport.geojson) — `test-transport.geojson`.
- [world-1911.geojson](world-1911.geojson) — `world-1911.geojson`.

### Подходящие формы / Relevant forms

[3d-production-spec.md](../../../../templates/3d-production-spec.md) · [physical-behavior-spec.md](../../../../templates/physical-behavior-spec.md) · [engine-asset.example.json](../../../../templates/engine-asset.example.json)

Контекст для ИИ / AI reading list: `python tools/navigate.py context art/maps/drafts/atlas`

<!-- NAVIGATION:END -->
