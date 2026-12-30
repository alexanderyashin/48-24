# Издательская сборка 48/24 / Publishing pipeline

[Карточка атласа / Atlas record](../art/maps/drafts/world-1911.md) · [Python](build.py) · [LaTeX](atlas.tex) · [CI](../.github/workflows/atlas.yml)

## Русский

Принцип SPOT действует на уровне отдельных фактов и объектов. Автор меняет исходную запись один раз. Сборщик выбирает нужную версию, язык и состав издания. Статус материала сохраняется. Экспорт и включение в книгу не утверждают канон.

| Слой | Содержимое |
| --- | --- |
| Авторские материалы | Markdown для текстов, TXT для необработанных записей, CSV для реестров, JSON для структуры и связей. Общие ID связывают представления. |
| Специализированные исходники | Геометрия GeoJSON, векторные оригиналы SVG, библиография BibTeX. Внешние наборы фиксируются по версии, правам и контрольной сумме. |
| Сборка | Python проверяет входы, собирает тематические данные, применяет шаблон и пишет промежуточный LaTeX. XeLaTeX создаёт PDF. В Git хранится шаблон. |
| Производные | Временные файлы в build/ можно восстановить. Для следующих изданий возможны профили YAML, HTML/вики, EPUB и игровой экспорт из тех же записей. |

**Первый профиль** охватывает только 1 января 1911 года. Сборка выпускает два листа A3 для каждого языка, промежуточные векторные карты и общий GeoJSON. Профили других дат, форматов и отбор по канону пока не реализованы.

### Как изменить карту

1. В [CSV](../art/maps/drafts/world-1911.csv) каждая строка задаёт политическую группу, цвет sRGB и исходные коды ADM0_A3. Например, KOR относится к JP. Для смены принадлежности перенесите код между строками. Разные правовые статусы внутри группы обобщены.
2. Если переходит часть территории, измените [JSON](../art/maps/drafts/world-1911.json). Каждая маска содержит название, исходный код, целевую группу и точки в порядке долгота, широта (WGS84). Маски вырезаются по очереди из остатка исходной территории. Поле legend задаёт порядок 16 образцов.
3. [Подписи](../art/maps/drafts/world-1911-labels.csv) привязаны к листу и координатам. Для города укажите city, для прочих подписей area. В [Markdown](../art/maps/drafts/world-1911.md) у каждого раздела второго уровня вида world.ru четыре подзаголовка третьего уровня с обычным текстом под каждым. Первый задаёт заголовок и подзаголовок листа, три остальных — пояснения. Вложенная разметка не разбирается.
4. Соберите оба языка и проверьте подписи и границы на листах. В [тесты](tests/test_atlas.py) добавляйте координаты для защиты согласованных поправок. Контрольные точки не подтверждают всю линию границы.

## English

SPOT applies to individual facts and objects. Edit each source record once. The builder selects the edition, language and material, preserving editorial status. Exporting a draft does not approve canon.

| Layer | Contents |
| --- | --- |
| Authoring | Markdown prose, raw TXT, CSV registers, JSON structure and relationships. Stable IDs link different views. |
| Specialised sources | GeoJSON geometry, SVG originals and BibTeX references. Record the version, rights and checksum of external data. |
| Build | Python validates inputs, assembles data and generates intermediate LaTeX from a tracked template. XeLaTeX produces the PDF. |
| Outputs | Files under build/ are replaceable. Future editions may use YAML profiles, HTML/wiki, EPUB and game exports from the same records. |

**The first profile** covers 1 January 1911 only. Each language gets two A3 sheets and intermediate vector maps. Both share one GeoJSON. Other dates, formats and canon filtering are future work.

### Editing the map

1. The [CSV](../art/maps/drafts/world-1911.csv) defines each political group, sRGB colour and source ADM0_A3 codes. Move a code between rows to change its assignment. For example, KOR belongs to JP. Legal arrangements within each group vary.
2. To reassign part of a unit, edit the [JSON](../art/maps/drafts/world-1911.json). Each mask lists a name, source code, target group and WGS84 longitude/latitude pairs. Cuts use the remainder of the source unit in sequence. The legend field orders 16 swatches.
3. [Labels](../art/maps/drafts/world-1911-labels.csv) use sheet coordinates, with city for a marker or area for plain text. Each level-two section such as world.en in the [Markdown](../art/maps/drafts/world-1911.md) has four level-three headings with plain text. The first pair gives the title and subtitle, the rest are explanatory notes. Inline markup is literal.
4. Build both languages and inspect labels and boundaries. Add coordinates to the [tests](tests/test_atlas.py) to preserve reviewed corrections. Point checks cannot verify entire boundaries.

## Запуск / Running the build

Python 3.11+, XeLaTeX, DejaVu Sans & Serif, Cairo. Windows — через WSL Ubuntu / on Windows use Ubuntu under WSL. Ubuntu 24.04:

```bash
sudo apt-get update
sudo apt-get install -y python3-venv texlive-xetex fonts-dejavu-core libcairo2 poppler-utils
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r tools/atlas-requirements.txt
python tools/build.py all
python tools/build.py atlas --year 1911 --lang ru --offline
python tools/build.py atlas --year 1911 --lang en --offline
python -m unittest discover -s tools/tests -v
```

Первый запуск скачивает Natural Earth 5.1.2 и проверяет SHA-256. Для автономной сборки заранее положите [исходный файл](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson) в `local-cache/ne-50m-v5.1.2.geojson`. Несовпадение хеша останавливает сборку. При обновлении данных пересмотрите коды, маски и права. Одинаковое содержимое не гарантирует совпадения байтов PDF на разных машинах.

The first run downloads Natural Earth 5.1.2 and verifies SHA-256. For offline use, place the [original file](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson) at `local-cache/ne-50m-v5.1.2.geojson`. A checksum mismatch stops the build. Review codes, masks and rights before a data upgrade. Equivalent content may produce different PDF bytes on different machines.

| Результат / Output | Путь / Path |
| --- | --- |
| RU | `build/atlas-1911/ru/atlas-1911-ru.pdf` |
| EN | `build/atlas-1911/en/atlas-1911-en.pdf` |
| Геометрия / Geometry | `build/atlas-1911/world-1911.geojson` |
| Вёрстка и карты / Typesetting and maps | `build/atlas-1911/{ru,en}/` — .tex, .svg, world.pdf, europe.pdf |

CI запускается при изменениях исходников атласа в PR или main и вручную. Артефакт atlas-1911 хранится 14 дней. Публикация релиза требует отдельного решения.

CI runs on atlas changes in PRs or main and on manual dispatch. The atlas-1911 artifact is retained for 14 days. A release requires a separate decision.
