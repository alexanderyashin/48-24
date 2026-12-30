"""48/24 · Build atlas proofs / Сборка пробных листов атласа."""
import argparse
import csv
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.request import urlopen
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art/maps/drafts/world-1911"
CACHE = ROOT / "local-cache/ne-50m-v5.1.2.geojson"
URL = ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
       "v5.1.2/geojson/ne_50m_admin_0_countries.geojson")
DIGEST = "3e458fc036ad0a66411f2c1e6cac49c5d7bfb81cb1123bc513b22511a2b7fdeb"
SHEETS = ("world", "europe")
LANGS = ("ru", "en")
WIDTH, HEIGHT = 1980, 960


def basemap(path, offline):
    if path.exists():
        data = path.read_bytes()
    elif offline:
        raise ValueError(f"Missing offline input: {path}")
    else:
        with urlopen(URL, timeout=60) as response:
            data = response.read(5_000_000)
    if hashlib.sha256(data).hexdigest() != DIGEST:
        raise ValueError(f"Natural Earth SHA-256 mismatch: {path}")
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return json.loads(data)["features"]


def rows(path):
    with path.open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def catalogue(rows):
    groups, owners = {}, {}
    for row in rows:
        key = row["id"]
        if not key or key in groups or not re.fullmatch("[0-9A-F]{6}", row["color"]):
            raise ValueError(f"Invalid or duplicate group: {key}")
        if not all(row[lang].strip() for lang in LANGS):
            raise ValueError(f"Missing group translation: {key}")
        groups[key] = row
        for code in row["units"].split():
            if code in owners:
                raise ValueError(f"Duplicate assignment: {code}")
            owners[code] = key
    return groups, owners


def territories(features, config, groups, owners):
    import shapely as geo
    from shapely.geometry import shape, mapping

    units = {f["properties"]["ADM0_A3"]: shape(f["geometry"]) for f in features}
    diff = set(units) ^ (set(owners) | set(config["omit"]))
    if diff or set(config["omit"]) & owners.keys() or len(units) != len(features):
        raise ValueError(f"Base units do not match assignments: {sorted(diff)}")
    parts = {key: [] for key in groups}
    for name, code, target, points in config["changes"]:
        mask = geo.Polygon(points)
        if not mask.is_valid or code not in owners or target not in parts:
            raise ValueError(f"Invalid correction: {name}")
        cut = units[code].intersection(mask)
        if not cut.area:
            raise ValueError(f"Empty correction: {name}")
        parts[target].append(cut)
        units[code] = units[code].difference(mask)
    for code, key in owners.items():
        parts[key].append(units[code])
    result = []
    for key, pieces in parts.items():
        area = geo.union_all(pieces)
        if area.is_empty or not area.is_valid or area.geom_type not in ("Polygon", "MultiPolygon"):
            raise ValueError(f"Invalid geometry: {key}")
        props = {k: groups[key][k] for k in ("color", *LANGS)}
        result.append(dict(type="Feature", id=key, properties=props, geometry=mapping(area)))
    return dict(type="FeatureCollection", date=config["date"], status="draft",
                source="Natural Earth 5.1.2 + ART-MAP-WORLD-1911 (approximate)", features=result)


def tex(text):
    special = dict(zip("\\{}%$#&_^~", [r"\textbackslash{}", r"\{", r"\}", r"\%", r"\$",
                                     r"\#", r"\&", r"\_", r"\textasciicircum{}", r"\textasciitilde{}"]))
    return "".join(special.get(char, char) for char in text)


def captions(markdown, sheet, lang):
    sections = re.split(r"^## ", markdown, flags=re.M)
    blocks = [s for s in sections if s.startswith(f"{sheet}.{lang}\n")]
    if len(blocks) != 1:
        raise ValueError(f"Missing or duplicate section: {sheet}.{lang}")
    chunks = re.split(r"^### ", blocks[0], flags=re.M)[1:]
    pairs = [part.strip().partition("\n") for part in chunks]
    if len(pairs) != 4 or any(not title or not body for title, _, body in pairs):
        raise ValueError(f"Expected a title and three notes: {sheet}.{lang}")
    return [(tex(title), tex(" ".join(body.split()))) for title, _, body in pairs]


def render(layer, labels, sheet, lang, folder):
    import cairosvg
    from pyproj import Transformer
    import shapely as geo
    from shapely.geometry import shape

    world = sheet == "world"
    crs = "EPSG:8857" if world else "+proj=laea +lat_0=48.7 +lon_0=18 +datum=WGS84"
    project = Transformer.from_crs("EPSG:4326", crs, always_xy=True).transform
    scale = WIDTH / (34800000 if world else 6470000)
    bounds = (-180, -60, 180, 90) if world else (-55, 27, 85, 72)
    west, south, east, north = bounds
    clip = geo.box(*bounds)

    def xy(x, y):
        a, b = project(x, y)
        return WIDTH / 2 + a * scale, HEIGHT / 2 - b * scale + (37 if world else 0)

    def path(points):
        return "M" + " ".join(f"{x:.2f},{y:.2f}" for x, y in points)

    def polygons(geom):
        if geom.geom_type == "Polygon":
            yield geom
        elif hasattr(geom, "geoms"):
            for part in geom.geoms:
                yield from polygons(part)

    elements = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}">',
                '<rect width="100%" height="100%" fill="#F9F6EE"/>']
    ocean = geo.segmentize(clip, 1)
    outline = path(xy(x, y) for x, y in ocean.exterior.coords)
    elements.append(f'<path d="{outline}Z" fill="#DCECEF" stroke="#92B1B6"/>')
    step = 30 if world else 5
    lines = [path(xy(x, y) for y in range(south, north + 1)) for x in range(west, east + 1, step)]
    lines += [path(xy(x, y) for x in range(west, east + 1)) for y in range(-90, 91, step)
              if south <= y <= north]
    elements.append(f'<path d="{" ".join(lines)}" stroke="#B6D1D6" stroke-width=".8" fill="none"/>')
    for feature in layer["features"]:
        region = shape(feature["geometry"]).intersection(clip)
        if region.is_empty:
            continue
        projected = geo.transform(geo.segmentize(region, 0.6), project, interleaved=False)
        data = []
        for poly in polygons(projected.simplify(0.18 / scale)):
            if poly.area * scale**2 < 0.32:
                continue
            for ring in [poly.exterior, *poly.interiors]:
                data.append(path((WIDTH/2 + x*scale, HEIGHT/2 - y*scale + (37 if world else 0))
                                 for x, y in ring.coords) + "Z")
        color = feature["properties"]["color"]
        if data:
            elements.append(f'<path d="{" ".join(data)}" fill="#{color}" fill-rule="evenodd" '
                            'stroke="#465B60" stroke-width=".75" stroke-linejoin="round"/>')
    for row in labels:
        if row["sheet"] not in SHEETS or not all(row[k] for k in LANGS):
            raise ValueError(f"Invalid label: {row}")
        if row["sheet"] != sheet:
            continue
        lon, lat, size = (float(row[k]) for k in ("lon", "lat", "size"))
        x, y = xy(lon, lat)
        if not (west <= lon <= east and south <= lat <= north and 0 < x < WIDTH
                and 0 < y < HEIGHT and 8 <= size <= 30):
            raise ValueError(f"Label outside sheet: {row}")
        city = row["kind"] == "city"
        if city:
            elements.append(f'<circle cx="{x}" cy="{y}" r="3.6" stroke="white" fill="#793D26"/>')
            x += 6
            y -= 3
        anchor = "start" if city else "middle"
        ink = "#512E21" if city else "#132F39"
        attrs = (f'x="{x:.2f}" y="{y+size*.35:.2f}" text-anchor="{anchor}" '
                 f'font-size="{size}" font-family="DejaVu Sans"')
        label = escape(row[lang])
        elements.append(f'<text {attrs} fill="none" stroke="#FFFDF2" stroke-opacity=".8" '
                        f'stroke-width="2.5" stroke-linejoin="round">{label}</text>')
        elements.append(f'<text {attrs} fill="{ink}">{label}</text>')
    svg = "\n".join(elements + ["</svg>"])
    (folder / f"{sheet}.svg").write_text(svg, encoding="utf-8")
    cairosvg.svg2pdf(bytestring=svg.encode(), write_to=str(folder / f"{sheet}.pdf"))


def publish(lang, layer, labels, groups, folder):
    folder.mkdir()
    markdown = SOURCE.with_suffix(".md").read_text(encoding="utf-8")
    template = (ROOT / "tools/atlas.tex").read_text(encoding="utf-8")
    legend = [r"\key{" + row["color"] + "}{" + tex(row[lang]) + "}"
              for row in groups]
    pages = []
    for index, sheet in enumerate(SHEETS, 1):
        render(layer, labels, sheet, lang, folder)
        (title, subtitle), *notes = captions(markdown, sheet, lang)
        page = [r"\sheet{%s}{%s}{%s}{%02d}{%s}" % (title, subtitle, sheet, index, layer["date"])]
        page.extend("".join(legend[i:i+4]) + r"\par" for i in range(0, 16, 4))
        page.append(r"\vspace{3mm}\noindent")
        page.append(r"\hfill".join(r"\note{%s}{%s}" % note for note in notes))
        warning = ("Черновик  •  Границы приблизительны" if lang == "ru"
                   else "Draft  •  Approximate boundaries")
        page.append(r"\credit{" + warning + "}")
        pages.append("\n".join(page))
    stem = f"atlas-1911-{lang}"
    doc = template.replace("%PAGES%", "\n\\newpage\n".join(pages))
    (folder / f"{stem}.tex").write_text(doc, encoding="utf-8")
    result = subprocess.run(["xelatex", "-no-shell-escape", "-halt-on-error",
                             "-interaction=nonstopmode", stem + ".tex"], cwd=folder,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    log = result.stdout.decode(errors="replace")
    if result.returncode or "Missing character:" in log or "Overfull" in log:
        print(log)
        raise RuntimeError(f"XeLaTeX failed or layout overflow: {lang}")
    if not re.search(r"\(2 pages?[,)]", log):
        raise ValueError(f"Expected two pages: {lang}")
    if not (folder / f"{stem}.pdf").read_bytes().startswith(b"%PDF-"):
        raise ValueError(f"Missing PDF: {lang}")


def reference_layer(groups):
    """Reuse the approved-for-editing draft, with the print palette."""
    if __package__:
        from .maps.core import read_layers, compose
    else:
        import sys
        sys.path.insert(0, str(ROOT))
        from tools.maps.core import read_layers, compose
    scene = compose(read_layers("baseline"), "1911-01-01")
    layer = scene["politics"]
    for feature in layer["features"]:
        props = feature["properties"]
        group = props["affiliation"]
        key = "MIX" if group in {"XX", "DU"} else group
        props["color"] = groups[key]["color"] if key in groups else props["fill"][1:]
    layer.update(status="draft", source="ART-MAP-WORLD-1911 / v0.2")
    return layer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", choices=["atlas", "all"])
    parser.add_argument("--year", choices=["1911"], default="1911")
    parser.add_argument("--lang", choices=[*LANGS, "all"], default="all")
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--legacy", action="store_true", help="Rebuild the PR 19 comparison proof")
    args = parser.parse_args()
    groups, owners = catalogue(rows(SOURCE.with_suffix(".csv")))
    config = json.loads(SOURCE.with_suffix(".json").read_text(encoding="utf-8"))
    if config["date"] != f"{args.year}-01-01":
        raise ValueError("Wrong snapshot date")
    keys = config["legend"]
    if len(set(keys)) != 16 or len(keys) != 16 or not set(keys) <= groups.keys():
        raise ValueError("Expected 16 unique legend entries")
    layer = (territories(basemap(CACHE, args.offline), config, groups, owners)
             if args.legacy else reference_layer(groups))
    labels = rows(SOURCE.with_name("world-1911-labels.csv"))
    out = ROOT / "build" / ("atlas-1911-legacy" if args.legacy else "atlas-1911")
    if out.resolve() != out:
        raise ValueError("Refusing redirected output directory")
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        stage = Path(tmp)
        (stage / "world-1911.geojson").write_text(json.dumps(layer, ensure_ascii=False), encoding="utf-8")
        for lang in LANGS if args.lang == "all" else [args.lang]:
            publish(lang, layer, labels, [groups[k] for k in keys], stage / lang)
        for file in stage.iterdir():
            dest = out / file.name
            if file.is_dir():
                if dest.is_symlink():
                    raise ValueError(f"Refusing redirected folder: {dest}")
                dest.mkdir(exist_ok=True)
                for product in file.iterdir():
                    os.replace(product, dest / product.name)
            else:
                os.replace(file, dest)
            print(dest)


if __name__ == "__main__":
    main()
