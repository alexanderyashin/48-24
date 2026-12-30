# Инструменты карт / Map tools

[Карта материальных потоков / Material flow map](world/README.md) · `python -m tools.maps world` · тестовые данные / synthetic data

[Калькулятор снабжения / Supply calculator](../../products/video-game/drafts/prototypes/logistics/README.md) · `python -m tools.maps logistics`

[Данные и просмотр / Data and preview](../../art/maps/drafts/atlas/README.md) · [Каталог / Catalogue](../../art/maps/drafts/atlas/catalog.json) · [Печать / Print](../publications.md) · [CI](../../.github/workflows/atlas.yml)

## Быстрый старт / Quick start

Из корня репозитория / From the repository root

```sh
python -m tools.maps preview
```

Откройте / Open `build/maps/viewer.html`. Python 3.11+, без сети и дополнительных пакетов / offline, standard library only.

### Рабочее окружение / Full workspace

Windows, PowerShell, Python 3.12

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r tools/maps/requirements.txt
.\.venv\Scripts\python.exe -m tools.maps doctor
```

Далее используйте Python окружения. Для SVG и растров установите системную Cairo, для видео нужен FFmpeg с libvpx-vp9, для издательского PDF нужен XeLaTeX. Вариант установки с системными библиотеками через conda-forge представлен в [environment.yml](environment.yml). Для повторения реконструкции используйте проверенные версии из [requirements.txt](requirements.txt).

Use the environment's Python below. Install native Cairo for artwork, FFmpeg with libvpx-vp9 for video and XeLaTeX for publishing. The alternative conda-forge environment includes native dependencies. For reconstruction use the tested [Python versions](requirements.txt). Install QGIS Desktop separately with its own Python.

```sh
conda env create -f tools/maps/environment.yml
conda activate maps4824
python -m tools.maps doctor
```

### Сборка / Build

```sh
python -m tools.maps check
python -m unittest discover -s tools/tests -p test_maps.py -v
python -m tools.maps build --profile hydro --targets web,geojson,gis,game,svg,png,pdf
python -m tools.maps build --profile demo --date 1911 --until 1913 --targets all --width 1920
python tools/build.py all --offline
```

По умолчанию build собирает baseline в web и geojson. Каждый профиль и диапазон дат получает свой каталог в `build/maps/`. Внутри лежат manifest.json с контрольными суммами, автономный просмотрщик и каталоги дат. Повторный запуск заменяет весь набор целей этого периода. Ручные изменения блокируют замену. Работайте в копии. В CI забирайте архивы maps-1911-hydro и atlas-1911. Примеры demo в них не включены.

Build defaults to baseline with web and geojson. Each profile and range gets its own directory in `build/maps/`. It contains a checksummed manifest, the standalone viewer and dated subdirectories. Rebuilding replaces the complete set of targets for that range. Changed files block replacement. Edit a copy. The CI artifacts maps-1911-hydro and atlas-1911 exclude demo data.

| Цель / Target | Результат / Output | Применение / Use |
| --- | --- | --- |
| web | viewer.html | Локальный просмотр и сравнение дат / Local viewing and date comparison |
| geojson | *.geojson | Датированные слои / Dated layers in WGS84 |
| gis | atlas.gpkg | Редактирование в QGIS / Editing in QGIS |
| game | game.json | Полигоны, общие границы, транспортный граф / Meshes, shared boundaries and transport graph |
| svg | map.svg | Группы по слоям и объектам / Layer and feature groups |
| png | overlay.png | Прозрачная подложка 2:1 для монтажа / Transparent 2:1 compositing asset |
| video | frame.png, atlas.webm | VP9, 24 fps, секунда на срез / One second per snapshot |
| pdf | map.pdf | Проверка слоёв на одном листе / Single-sheet layer proof |
| tools/build.py | build/atlas-1911 | Два листа с подписями RU и EN / Two labelled sheets per language |

### Редактирование и импорт / Edit and import

Скопируйте папку профиля вместе с manifest.json. Последнюю команду первого блока выполняйте в Python из поставки QGIS 3.40. Полученный atlas.qgs хранит относительные ссылки на atlas.gpkg. Переносите оба файла вместе. Можно сразу открыть GeoPackage в QGIS.

Copy the profile folder including manifest.json. Run the last line of the first block with the Python shipped by QGIS 3.40. Keep the styled atlas.qgs and its relative atlas.gpkg together. Opening the GeoPackage directly also works.

```powershell
Copy-Item -Recurse build/maps/hydro-1911-01-01 build/edit-hydro
python tools/maps/qgis_project.py build/edit-hydro/1911-01-01
```

```sh
python -m tools.maps import build/edit-hydro/1911-01-01/atlas.gpkg --layer rivers
python -m tools.maps import local-cache/geology.tif --classes
```

GeoPandas, Pyogrio и GDAL читают вектор и переводят координаты в WGS84. Rasterio векторизует классы первого канала с маской NoData. Для растра задайте CRS и целочисленные категории до 16 бит, до 8 млн пикселей и 50 тысяч полигонов. Непрерывные поля высот сначала классифицируйте в QGIS. Каждый импорт перезаписывает `build/maps/import.geojson`. До переноса в каталог проверьте стабильные строковые ID, названия, источник и лицензию. Отдельно проверяйте поля после экспорта из ГИС.

GeoPandas, Pyogrio and GDAL reproject vector files to WGS84. Rasterio polygonizes integer classes in band one respecting NoData. Use a known CRS, up to 16-bit integers, 8 million pixels and 50,000 polygons. Classify continuous elevation data in QGIS first. Each import overwrites `build/maps/import.geojson`. Check persistent string IDs, names, attributes after GIS conversion, provenance and licence before promoting a layer.

### Добавление слоя / Add a layer

1. Сохраните GeoJSON FeatureCollection рядом с каталогом. Один тип геометрии на слой, допустимы Multi-формы. Координаты идут в порядке долгота, широта. Разрежьте переходы через 180°. Укажите свойства name_ru, name_en и при необходимости fill в формате #RRGGBB.
2. В catalog.json добавьте запись по образцу rivers с уникальным id, kind, ru, en, цветом, evidence, source, terms, rights и sha256. Получить сумму можно командой `Get-FileHash -Algorithm SHA256 <файл>` в PowerShell. Запишите её строчными буквами. Для стороннего материала заполните [реестр](../../legal/THIRD_PARTY_ASSETS.csv). Проверка полей не заменяет проверку разрешений.
3. Включите id в layers нужного профиля в порядке от фона к переднему плану. Политика обязательна. Опциональное поле role позволяет подставить собственные данные вместо тестовых, например id rail1911 с role transport. На роль допускается один слой в профиле.
4. Проверьте происхождение слоя, запустите check, затем соберите и осмотрите нужные форматы. В Git храните проверенные исходники и рецепт. Локальные архивы и сборки остаются вне Git.

1. Store a GeoJSON FeatureCollection beside the catalogue. Use one geometry family per layer including Multi variants. Supply longitude then latitude and split antimeridian crossings. Supply name_ru, name_en and optional #RRGGBB fill.
2. Follow the rivers entry with a unique id, kind, ru, en, colour, evidence, source, terms, rights and lowercase SHA-256. Record third-party terms in the [register](../../legal/THIRD_PARTY_ASSETS.csv). Schema checks cannot establish clearance.
3. List layer IDs in draw order from background to foreground. Politics is required. Optional role lets a new layer such as rail1911 act as transport. Use each role once per profile.
4. Review provenance, run check, build and inspect the target outputs. Commit reviewed sources and recipes. Keep downloaded archives and output folders local.

### Время, сценарии и игра / Time, scenarios and game

Интервалы включают from и исключают until. Даты в формате YYYY-MM-DD. Для CLI год означает 1 января. Диапазон сборки включает обе крайние даты, каждое 1 января и моменты изменений. Сценарий перекрывает common для того же ID на время действия записи. Пересечение интервалов одного ID внутри сценария считается ошибкой.

Копируйте структуру [события](../../art/maps/drafts/atlas/test-changes.geojson) в отдельный слой с role changes. Для реальной хронологии укажите в профиле through, последнюю проверенную дату. В каждой записи нужны from, reason, reference и op. upsert заменяет объект целиком, remove требует null вместо геометрии. При переносе границы измените обе соседние территории одновременно. Добавьте контрольные точки и проверьте зазоры визуально. В текущей истории доступно только 1 января 1911 года. Для вымышленного мира регистрируйте отдельный сценарий и evidence scenario.

Модуль mapbox-earcut разбивает каждый полигон с отверстиями на треугольники и проверяет площадь. Вершины записаны в градусах, север сверху, индексы с нуля локальны для объекта. shared_edges содержит соседей по общему отрезку в плоской развёртке. Стык ±180° обрабатывает потребитель. NetworkX строит неориентированный граф по start и end с привязкой к точкам places. Это промежуточный формат для адаптера игрового движка. Длины и время в пути нужно рассчитывать отдельно.

Intervals include from and exclude until. Use YYYY-MM-DD. A CLI year means January 1. The build includes both range endpoints, January boundaries and change dates. A scenario overrides common for the same ID while active. Intervals for one ID in one scenario cannot overlap.

Follow the [example event](../../art/maps/drafts/atlas/test-changes.geojson) in a separate layer with role changes. Set through to the last verified date for non-test profiles. Include from, reason, reference and op. An upsert replaces the full feature. A remove requires null geometry. Change both neighbours together and inspect for gaps. Add landmark checks. History currently covers January 1, 1911 only. Use a separate scenario with scenario evidence for fiction.

Mapbox Earcut triangulates polygons including holes with area checks. Coordinates are degrees, north up, zero-based indices per feature. Shared edges describe planar segment neighbours. Consumers handle the ±180° seam. NetworkX links transport start and end IDs to places in an undirected graph. Game JSON is an interchange format. The engine adapter must supply routing costs and distances.

### Восстановление исходников / Reconstruct inputs

```sh
python -m tools.maps fetch
python -m tools.maps reconstruct
python -m tools.maps hydro
```

Только fetch обращается к сети. Он проверяет архивы по [списку](../../art/maps/drafts/atlas/inputs.json) и хранит их в local-cache/maps. Издатель может заменить файл по прежнему адресу. При несовпадении суммы найдите архив той же версии. Результаты пишутся в build/maps. Сверяйте SHA-256 и геометрию перед обновлением исходников. Версия GEOS может влиять на порядок вершин. Проверки CI используют сохранённые слои.

Only fetch uses the network in this sequence. It verifies the [archives](../../art/maps/drafts/atlas/inputs.json) in local-cache/maps. If the publisher replaces an archive, recover the matching version. Outputs go to build/maps. Compare hashes and geometry before updating sources. GEOS versions may change vertex order. CI uses the checked-in layers.

OpenAI Codex · 2026-12-30 · ART-MAP-WORLD-1911 · Ответственный за проверку / Review owner — Alexander Yashin.

<!-- NAVIGATION:START -->
## Навигация / Navigation

> Автоматический указатель; текст раздела выше редактируется вручную. / Generated links; edit the section text above normally.

[Главная / Home](../../README.md) › [tools](../README.md) › [maps](README.md)

[По задаче / By task](../../studio/NAVIGATION.md) · [Карта / Map](../../studio/REPOSITORY_MAP.md) · [Материалы / Content](../../studio/CONTENT_CATALOG.md) · [Шаблоны / Templates](../../templates/README.md)

### Подразделы / Subfolders

- [Карта материальных потоков / Material flow map](world/README.md) — `world/`.

### Файлы рядом / Files here

- [__init__.py](__init__.py) — `__init__.py`.
- [__main__.py](__main__.py) — `__main__.py`.
- [core.py](core.py) — `core.py`.
- [environment.yml](environment.yml) — `environment.yml`.
- [export.py](export.py) — `export.py`.
- [ingest.py](ingest.py) — `ingest.py`.
- [logistics.py](logistics.py) — `logistics.py`.
- [qgis_project.py](qgis_project.py) — `qgis_project.py`.
- [reconstruct.py](reconstruct.py) — `reconstruct.py`.
- [requirements.txt](requirements.txt) — `requirements.txt`.
- [viewer.html](viewer.html) — `viewer.html`.

Контекст для ИИ / AI reading list: `python tools/navigate.py context tools/maps`

<!-- NAVIGATION:END -->
