"""Reproduce the v0.2 authoring snapshot / Восстановление исходной версии 0.2."""

import json
from collections import defaultdict

import geopandas as G
import shapely as S
from shapely import Polygon
from shapely import box as B

from .core import DATA, ROOT, digest, safe_output


def reconstruct():
    raw = {}
    for record in json.loads((DATA / "inputs.json").read_text(encoding="utf-8"))[:2]:
        path = ROOT / "local-cache/maps" / record["name"]
        if not path.is_file() or digest(path) != record["sha256"]:
            raise ValueError(f"Missing or changed input: {path}")
        raw[record["id"]] = G.read_file(path)
    ne = raw["land"].set_index("GU_A3").geometry
    adm = raw["provinces"].set_index("iso_3166_2").geometry

    def U(geos):
        return S.union_all(list(geos), grid_size=0.00000001)

    def polygons(g):
        if g.geom_type == "Polygon":
            if not g.is_empty:
                yield g
        elif hasattr(g, "geoms"):
            for part in g.geoms:
                yield from polygons(part)

    def tidy(p):
        p = S.set_precision(p, 0.00000001)
        if p.geom_type in ("Polygon", "MultiPolygon"):
            return p
        return U(polygons(p))

    p = {}
    rows = {}
    origin = {}
    history = defaultdict(list)
    used = set()
    for line in (DATA / "reconstruction.txt").read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        key, group, status, refs, ru, *note = line.split("|")
        keys = refs.split() if refs != "-" else []
        assert not used.intersection(keys) and key not in rows
        used.update(keys)
        rows[key] = {
            "id": key,
            "date": "1911-01-01",
            "name_ru": ru,
            "affiliation": group,
            "status": status,
            "note_ru": " ".join(note),
        }
        origin[key] = set(keys)
        p[key] = tidy(U(ne[k] for k in keys))
    assert set(ne.index) - used == {"ATA", "ATF", "HMD"}

    def mask(seq):
        b = Polygon(seq)
        assert b.is_valid, str(seq)
        return b

    def shift(a, b, region, note):
        if type(region) == list:
            region = mask(region)
        part = tidy(p[a].intersection(region))
        assert part.area > 1e-6, (a, b, note)
        p[a] = tidy(p[a].difference(part))
        p[b] = tidy(p[b].union(part))
        for k in [a, b]:
            history[k].append(note)
        origin[b].update(origin[a])

    # Projection-independent edits, coordinates in longitude and latitude.
    # North America
    for dest, code in [("NFL", "CA-NL")]:
        shift("CAN" if dest == "NFL" else "USA", dest, tidy(adm[code]), code)
    shift(
        "USA",
        "ALA",
        U(g for g in polygons(p["USA"]) if g.centroid.y > 50),
        "Alaska and Aleutians",
    )
    shift(
        "USA",
        "HAW",
        U(g for g in polygons(p["USA"]) if g.centroid.y < 24.5 and g.centroid.x < -150),
        "Hawaii",
    )
    # Russia and East Asia
    shift("RUS", "GER", tidy(adm["RU-KGD"]), "East Prussia")
    shift("RUS", "QIN", tidy(adm["RU-TY"]), "Uriankhai")
    shift(
        "RUS",
        "KAR",
        tidy(adm["RU-SAK"]).intersection(B(140, 45, 144.95, 50)),
        "Sakhalin 50N",
    )
    shift(
        "RUS",
        "JPN",
        U(
            q
            for q in polygons(p["RUS"])
            if 145.3 < q.centroid.x < 156.7 and 43 < q.centroid.y < 50.96 and q.area < 2
        ),
        "Kuril chain",
    )
    shift(
        "RUS",
        "FIN",
        [
            (26, 60),
            (27, 62),
            (29, 64),
            (30, 63.8),
            (31.6, 63),
            (32.9, 62.2),
            (32.55, 61.65),
            (31.35, 60.9),
            (30.5, 60.65),
            (30, 60.15),
            (29.45, 60),
            (28, 59.9),
        ],
        "Karelia",
    )
    shift(
        "RUS",
        "KHI",
        [
            (56, 42.4),
            (58.3, 44),
            (59.9, 43.6),
            (59.95, 42.65),
            (60.7, 41.8),
            (61.7, 41.25),
            (60.5, 40.5),
            (58.6, 40.75),
            (57, 41.3),
        ],
        "Khiva oasis",
    )
    shift(
        "RUS",
        "BUK",
        [
            (61.1, 40.5),
            (62.2, 41.25),
            (64.6, 40.85),
            (65.7, 40.1),
            (66.37, 39.27),
            (67.55, 39.24),
            (68.25, 39.52),
            (70, 39.4),
            (71.7, 39.45),
            (72.3, 38.75),
            (71.3, 36.1),
            (68.2, 36.1),
            (66, 37.25),
            (65.15, 38.03),
            (63.3, 39.05),
        ],
        "Bukhara and eastern districts",
    )
    shift(
        "OTT",
        "RUS",
        [
            (41.4, 42),
            (41.5, 41.44),
            (42.1, 41.04),
            (42.32, 40.53),
            (42.05, 40.27),
            (42.45, 39.94),
            (43.48, 39.93),
            (43.84, 39.6),
            (44.8, 39.62),
            (44.85, 42),
        ],
        "Kars and Ardahan",
    )
    # Western and Central Europe
    shift(
        "FRA",
        "GER",
        [
            (5.92, 49.57),
            (5.97, 49.27),
            (6.1, 48.98),
            (6.64, 48.8),
            (7.13, 48.55),
            (7.04, 48.21),
            (6.84, 47.87),
            (7.05, 47.51),
            (7.6, 47.5),
            (8.6, 49.3),
            (7, 49.7),
        ],
        "Alsace and Moselle",
    )
    shift(
        "BEL",
        "GER",
        [
            (6.04, 50.85),
            (6.02, 50.62),
            (5.98, 50.42),
            (6.14, 50.12),
            (6.51, 50.1),
            (6.57, 50.9),
        ],
        "Eupen and Malmedy",
    )
    shift(
        "DEN",
        "GER",
        [
            (7.9, 55.25),
            (8.65, 55.29),
            (9.05, 55.4),
            (9.6, 55.36),
            (10, 55.05),
            (10.05, 54.69),
            (8, 54.5),
        ],
        "Northern Schleswig",
    )
    shift(
        "ITA",
        "HAB",
        [
            (10.38, 47.3),
            (10.47, 46.6),
            (10.6, 46.27),
            (10.49, 45.98),
            (10.73, 45.8),
            (10.89, 45.78),
            (11.12, 45.67),
            (11.2, 45.87),
            (11.59, 46.04),
            (11.81, 46.05),
            (12.04, 46.27),
            (12.3, 46.66),
            (12.79, 46.76),
            (13, 47.3),
        ],
        "Tyrol and Trentino",
    )
    shift(
        "ITA",
        "HAB",
        [
            (13.43, 46.7),
            (13.42, 46.22),
            (13.56, 46.06),
            (13.35, 45.92),
            (13.25, 45.65),
            (14.6, 45.4),
            (14.6, 46.8),
        ],
        "Adriatic Littoral",
    )
    shift(
        "RUS",
        "GER",
        [
            (13.6, 53.8),
            (14.3, 50),
            (18.7, 49.76),
            (19.24, 50.17),
            (19.15, 50.51),
            (18.6, 51.13),
            (17.92, 51.55),
            (18.19, 52.13),
            (18.32, 52.48),
            (18.75, 52.66),
            (18.9, 53.04),
            (19.78, 53.19),
            (20.3, 53.24),
            (21.31, 53.51),
            (22.55, 53.8),
            (22.86, 54.42),
            (22.7, 55.08),
            (21.8, 55.4),
            (21.38, 55.79),
            (21.15, 55.99),
            (16.4, 55.8),
        ],
        "Silesia, Posen and Prussia",
    )
    shift(
        "RUS",
        "HAB",
        [
            (18.72, 49.9),
            (19.23, 50.15),
            (19.73, 50.07),
            (20.17, 50.18),
            (20.87, 50.34),
            (21.78, 50.8),
            (22.65, 50.59),
            (23.53, 50.38),
            (24.14, 50.49),
            (25.2, 50.09),
            (26.33, 50.12),
            (26.18, 49.42),
            (26.3, 48.62),
            (26.58, 48.48),
            (26.15, 47.88),
            (24.6, 47.65),
            (19.1, 47.9),
        ],
        "Galicia, northern Bukovina and Carpathians",
    )
    shift(
        "ROM",
        "HAB",
        [
            (19, 48.5),
            (26.37, 48.5),
            (26.17, 47.94),
            (26.36, 47.65),
            (25.86, 47.46),
            (25.71, 47.15),
            (25.93, 46.74),
            (26.53, 46.19),
            (26.25, 45.76),
            (25.56, 45.38),
            (24.74, 45.58),
            (24.23, 45.56),
            (23.52, 45.29),
            (22.82, 45.25),
            (22.54, 44.72),
            (22.42, 44.46),
            (20, 44.38),
        ],
        "Transylvania, Banat and Bukovina",
    )
    # Balkans
    shift(
        "MON",
        "HAB",
        [
            (18.1, 42.63),
            (18.66, 42.6),
            (18.82, 42.42),
            (18.93, 42.17),
            (19.01, 42.08),
            (18.05, 42),
        ],
        "Bay of Kotor",
    )
    shift(
        "MON",
        "OTT",
        [
            (18.8, 43.75),
            (19.12, 43.2),
            (19.3, 43.08),
            (19.56, 42.92),
            (19.83, 42.84),
            (19.86, 42.55),
            (20.45, 42.18),
            (20.58, 43.8),
        ],
        "Sanjak and eastern Montenegro",
    )
    shift(
        "SER",
        "OTT",
        [
            (19, 43.6),
            (19.6, 43.58),
            (20.05, 43.39),
            (20.37, 43.42),
            (20.71, 43.18),
            (21.2, 43.13),
            (21.66, 42.99),
            (21.89, 42.54),
            (22.45, 42.33),
            (22.55, 41.4),
            (19, 41.6),
        ],
        "Sanjak frontier",
    )
    shift(
        "BUL",
        "OTT",
        [
            (22.22, 42.28),
            (22.96, 42.22),
            (23.31, 42.15),
            (23.63, 42.06),
            (24.28, 41.83),
            (24.75, 41.76),
            (25.25, 41.86),
            (26.16, 41.87),
            (26.68, 42.1),
            (27.2, 42.05),
            (28.4, 42.11),
            (28.45, 40.55),
            (22.3, 40.4),
        ],
        "Thrace and Macedonia",
    )
    shift(
        "GRE",
        "CRE",
        U(
            q
            for q in polygons(p["GRE"])
            if q.centroid.y < 35.76 and 23 < q.centroid.x < 26.52
        ),
        "Crete",
    )
    shift(
        "GRE",
        "OTT",
        [
            (19.93, 40.95),
            (20.03, 39.32),
            (20.7, 39.05),
            (21.09, 39.14),
            (21.19, 39.61),
            (21.58, 39.93),
            (22.27, 39.94),
            (22.79, 39.98),
            (23.34, 39.52),
            (24.3, 39.4),
            (26.5, 39.37),
            (27, 42.5),
            (19.95, 42.46),
        ],
        "Epirus and northern Greece",
    )
    shift(
        "GRE",
        "OTT",
        U(
            q
            for q in polygons(p["GRE"])
            if (q.centroid.x > 25.85 or (q.centroid.x > 25 and q.centroid.y > 37.4))
            and q.area < 2
        ),
        "Eastern Aegean islands",
    )
    # Africa, Arabia and South Asia
    shift(
        "GLD",
        "TOG",
        [
            (-0.01, 11.38),
            (0.06, 10.48),
            (-0.28, 9.34),
            (0.24, 8.5),
            (0.1, 7.61),
            (0.47, 6.65),
            (1.2, 6.09),
            (1.8, 6),
            (1.5, 11.36),
        ],
        "British Togoland before partition",
    )
    shift(
        "NIG",
        "KAM",
        [
            (8.51, 4.14),
            (8.79, 5.75),
            (9.38, 6.36),
            (9.85, 6.89),
            (10.75, 7.11),
            (11.42, 7.65),
            (11.9, 8.53),
            (12.43, 9.28),
            (12.81, 10.26),
            (13.81, 11.56),
            (14.13, 12.42),
            (14.1, 13.07),
            (15.5, 13.4),
            (14, 4),
        ],
        "Cameroon before partition",
    )
    shift(
        "ISO",
        "BEA",
        [
            (40, -2),
            (42.3, -1),
            (42.81, 0.06),
            (42.5, 0.83),
            (42.24, 2.1),
            (42.08, 3.7),
            (41.9, 4.31),
            (40.1, 4.37),
        ],
        "Jubaland",
    )
    shift(
        "SUD",
        "DAR",
        [
            (21, 9.4),
            (24.25, 9.7),
            (26.5, 10.05),
            (27.1, 12.7),
            (26.57, 14.4),
            (26.33, 16.75),
            (25, 18.3),
            (21, 17.1),
        ],
        "Darfur, indicative",
    )
    shift("GSA", "SAF", B(14.25, -23.37, 14.79, -22.87), "Walvis Bay")
    shift(
        "ARA",
        "OTT",
        [
            (33, 32),
            (37, 31),
            (37.4, 28.5),
            (39.69, 25.89),
            (40.53, 22.07),
            (41.67, 19.65),
            (43.58, 18.45),
            (44.46, 15.92),
            (44.46, 14.1),
            (43.88, 13.15),
            (42, 12.25),
            (32, 13),
        ],
        "Hejaz, Asir and Yemen",
    )
    shift(
        "ARA",
        "OTT",
        [
            (47.1, 29.3),
            (47.3, 27.34),
            (48.25, 25.81),
            (49.55, 24.25),
            (51.16, 24.81),
            (51.4, 28.8),
        ],
        "Al Hasa",
    )
    shift(
        "ARA",
        "ADN",
        [
            (42, 10),
            (43, 13.4),
            (44.63, 13.71),
            (45.64, 14.48),
            (48.6, 15.8),
            (51.68, 16.59),
            (53.72, 17.56),
            (55, 12),
        ],
        "Aden hinterland",
    )
    shift(
        "IND",
        "GOA",
        [
            (73.53, 15.76),
            (74.12, 15.75),
            (74.33, 15.43),
            (74.21, 14.9),
            (73.95, 14.9),
            (73.2, 15.22),
        ],
        "Goa",
    )
    shift("MLY", "BOR", B(108, -1, 125, 10), "Borneo")
    shift(
        "PAP",
        "NGU",
        [
            (140, 1),
            (140, -6),
            (141, -6),
            (143.24, -6.14),
            (144.99, -6.77),
            (147.2, -7.95),
            (148.1, -8.19),
            (149, -7.08),
            (155.9, -6.7),
            (156, 1),
        ],
        "Kaiser Wilhelmsland and Bismarck Islands",
    )
    # South America: use neutral zones where claims conflict.
    shift(
        "PAR",
        "CHA",
        [
            (-63.8, -18),
            (-57.8, -18),
            (-57.86, -21.6),
            (-58.83, -22.64),
            (-61.58, -23.04),
            (-63.25, -22.11),
        ],
        "Chaco dispute",
    )
    shift(
        "PER",
        "AMZ",
        [
            (-79, -2),
            (-78, -4.45),
            (-76.95, -4.15),
            (-75.17, -3.87),
            (-72.3, -3.39),
            (-70.25, -2.61),
            (-70.1, 0.09),
            (-78.4, 0.51),
        ],
        "Upper Amazon claims",
    )
    # The Tacna area was under Chilean administration until 1929.
    shift(
        "PER",
        "CHI",
        [
            (-71.23, -17.95),
            (-70.56, -17.52),
            (-70.07, -17.27),
            (-69.51, -17.33),
            (-69.41, -18.45),
            (-70.38, -18.57),
        ],
        "Tacna administration",
    )
    # Re-node shared edges. A face on a rounded provincial seam belongs to one unit only.
    items = list(p)
    faces = S.get_parts(
        S.polygonize(
            S.get_parts(
                S.node(
                    S.MultiLineString(
                        [
                            r
                            for g in p.values()
                            for poly in polygons(g)
                            for r in [poly.exterior, *poly.interiors]
                        ]
                    )
                )
            )
        )
    )
    tree = S.STRtree(list(p.values()))
    claims = defaultdict(list)
    for face in faces:
        candidates = tree.query(face.representative_point(), predicate="within")
        if len(candidates):
            claims[items[int(candidates[0])]].append(face)
    for k, prev in p.items():
        p[k] = S.union_all([S.set_precision(piece, 0) for piece in claims[k]])
        assert abs(p[k].area - prev.area) < 0.00001, (k, prev.area, p[k].area)
        assert p[k].is_valid and p[k].area > 0, k
    statuses = {
        "state": "Государство",
        "protected": "Протекторат или договорная защита",
        "dependency": "Зависимая территория",
        "dominion": "Доминион",
        "autonomy": "Автономия",
        "special": "Особый режим",
        "uncertain": "Неопределённые рубежи",
        "group": "Группа территорий",
        "territory": "Территория",
        "colony": "Колония",
    }
    groups = {
        "RU": ["Российская империя", "93b68a"],
        "GB": ["Британская империя", "df9182"],
        "FR": ["Франция", "87b5d3"],
        "DE": ["Германская империя", "9e98be"],
        "AH": ["Австро-Венгрия", "d6a1bb"],
        "OT": ["Османская империя", "dcb065"],
        "CN": ["Империя Цин", "e9ce76"],
        "JP": ["Япония", "de7652"],
        "US": ["США", "68b1ad"],
        "NL": ["Нидерланды", "eea45c"],
        "PT": ["Португалия", "62a885"],
        "BE": ["Бельгия", "c0c578"],
        "IT": ["Италия", "aac576"],
        "DK": ["Дания", "a3b5c4"],
        "ES": ["Испания", "deb486"],
        "DU": ["Британия и Франция", "c6a9c5"],
        "XX": ["Неоднозначная принадлежность", "c7bfb0"],
    }
    tints = [
        "d5bf89",
        "bcd3ac",
        "c7a58d",
        "b6cddd",
        "dfb5ab",
        "c4b5cd",
        "d8d39b",
        "abcac4",
        "d5bfa9",
        "c6caa7",
    ]
    tone = {
        "BRA": 1,
        "ARG": 3,
        "CHI": 0,
        "BOL": 2,
        "PER": 7,
        "COL": 0,
        "VEN": 3,
        "MEX": 0,
        "PAR": 6,
        "URU": 4,
        "PES": 5,
        "AFG": 1,
        "ETH": 6,
        "SIA": 1,
        "MAR": 1,
        "NOR": 2,
        "SWE": 0,
        "GRE": 7,
        "ROM": 3,
        "BUL": 1,
        "SER": 7,
        "MON": 0,
        "CUB": 9,
    }
    features = []
    for k, v in rows.items():
        group = v["affiliation"]
        label, tint = groups.get(
            group, ("", tints[tone.get(k, sum(map(ord, k)) % len(tints))])
        )
        v.update(
            status_ru=statuses[v["status"]],
            group_ru=label,
            fill="#" + tint,
            edits=" / ".join(history[k]),
            input_pool=" ".join(sorted(origin[k])),
            scale="overview",
        )
        features.append(
            {
                "type": "Feature",
                "id": k,
                "properties": v,
                "geometry": S.geometry.mapping(S.orient_polygons(p[k])),
            }
        )
    f = {
        "type": "FeatureCollection",
        "name": "48-24_World_1911-01-01",
        "features": features,
    }
    f["metadata"] = {
        "project": "48/24",
        "date": "1911-01-01",
        "version": "0.2",
        "language": "ru",
        "status": "draft",
        "scale": "Мировой обзор. Берега современные. Антарктида и некоторые острова опущены. Часть границ, особенно в пустынях и спорных районах, приблизительна. Зависимые территории местами объединены.",
        "method": "Natural Earth, открытые картографические данные. Объединение и разделение полигонов по историческим сведениям. Сканы и контуры исторических атласов не включены.",
        "terms": "https://www.naturalearthdata.com/about/terms-of-use/",
        "geometry_sources": json.loads(
            (DATA / "inputs.json").read_text(encoding="utf-8")
        )[:2],
        "references": {
            "Europe 1910": "https://etc.usf.edu/maps/pages/2100/2149/2149.htm",
            "Balkan states 1910": "https://etc.usf.edu/maps/pages/1900/1929/1929b.pdf",
            "Asia 1910": "https://etc.usf.edu/maps/pages/7200/7294/7294.pdf",
            "Africa 1910": "https://etc.usf.edu/maps/pages/7200/7299/7299.htm",
            "South America 1910": "https://etc.usf.edu/maps/pages/2100/2130/2130.htm",
            "World 1910": "https://etc.usf.edu/maps/pages/7600/7661/7661.pdf",
            "Korea 1910": "https://history.state.gov/historicaldocuments/frus1910/d705",
            "Morocco": "https://history.state.gov/countries/morocco/recognition",
            "Portsmouth": "https://history.state.gov/milestones/1899-1913/portsmouth-treaty",
        },
        "fields": "id — ключ объекта. affiliation — код для группировки при отображении, не юридический статус. XX — особый или спорный район, DU — совместное управление, дефис — без группировки. status — тип объекта. note_ru — примечание. label_x и label_y — позиция подписи в градусах. fill — цвет HEX.",
    }
    labels = {
        "RUS": (89, 61),
        "FIN": (26, 63.5),
        "USA": (-99, 39),
        "QIN": (104, 38),
        "BRA": (-52, -10),
        "CAN": (-108, 57),
        "AUS": (134, -25),
        "KAR": (142.65, 47.7),
        "JPN": (139.6, 36.4),
        "CHI": (-71, -34),
        "ARG": (-65, -37),
        "IND": (79, 22),
        "OTT": (35, 39),
        "HAB": (18.9, 47.6),
        "GER": (12.5, 51.8),
        "FRA": (2.4, 47),
        "GBR": (-3, 54.7),
        "ALA": (-152, 64.7),
        "GRL": (-42, 73),
        "SUD": (31.3, 13),
        "EGY": (29, 26.8),
        "TRI": (17, 27.2),
        "ROM": (25, 44.7),
        "INS": (114, -3),
        "NZL": (171, -43),
        "FWA": (-2, 16),
        "PES": (54, 32),
        "ITA": (12.4, 43),
        "MEX": (-103, 23.7),
        "KOR": (127.4, 38.4),
        "SAF": (25, -29.4),
        "MLY": (102, 4.2),
        "SWE": (15.3, 60),
        "NOR": (8.7, 61.1),
        "PAP": (144.7, -8),
        "NGU": (145.5, -5.45),
        "SVA": (17, 78.6),
        "SIA": (101, 16),
        "FEA": (19, 8.5),
        "MON": (19, 42.6),
    }
    for a in f["features"]:
        p = a["properties"]
        key = a["id"]
        geom = S.geometry.shape(a["geometry"])
        big = max(S.get_parts(geom), key=lambda q: q.area)
        x, y = labels.get(
            key,
            S.get_point(S.maximum_inscribed_circle(big, tolerance=0.01), 0).coords[0],
        )
        for name in ["scale", "input_pool", "edits"]:
            del p[name]
        p.update(label_x=round(x, 4), label_y=round(y, 4))
        if not p["group_ru"]:
            p["group_ru"] = p["name_ru"]
        if key == "NIG":
            p["note_ru"] = (
                "В 1911 году у Севера и Юга отдельные администрации. Для обзора их территории объединены."
            )
        if key == "SVA":
            p["status_ru"] = "Условная группа островов"
        if key == "DAR":
            p["group_ru"] = "Дарфур"
        if key == "FIN":
            p["note_ru"] = (
                "Автономия в Российской империи. Граница на Карельском перешейке приблизительна."
            )
        if key == "KAR":
            p["note_ru"] = (
                "Южная часть Сахалина. Граница с Россией проходит по 50-й параллели."
            )
        if key == "HAB":
            p["note_ru"] = (
                "Включены Босния и Герцеговина, Галиция, Буковина, Трансильвания и Южный Тироль."
            )
        if key == "JPN":
            p["note_ru"] = (
                "Курильские острова включены в контур. Корея, Тайвань и Карафуто выделены отдельными объектами."
            )
        if key == "RUS":
            p["note_ru"] = (
                "Столица — Санкт-Петербург. Земли Царства Польского показаны внутри основного контура. Финляндия выделена отдельно."
            )
        if key == "QIN":
            p["note_ru"] = (
                "Включены Внешняя Монголия, Урянхайский край и Тибет. Степень фактического контроля различалась."
            )
    f["features"].sort(key=lambda a: a["id"])
    f = {
        "type": f["type"],
        "name": f["name"],
        "metadata": f["metadata"],
        "features": f["features"],
    }
    out = safe_output() / "reconstruction.geojson"
    if out.is_symlink():
        raise ValueError("Redirected target")
    out.write_bytes(json.dumps(f, ensure_ascii=False, separators=(",", ":")).encode())
    if json.loads(out.read_bytes()) != json.loads(
        (DATA / "world-1911.geojson").read_bytes()
    ):
        raise ValueError(
            "Reconstruction differs. Inspect build/maps/reconstruction.geojson. Check GEOS version or editorial edits."
        )
    print("Matched 1911 political layer", digest(out))


if __name__ == "__main__":
    reconstruct()
