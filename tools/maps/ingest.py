"""One-way import into ignored build space. Review provenance before registration."""

import tempfile
from pathlib import Path
from urllib.request import urlopen

from .core import DATA, ROOT, check_shape, digest, load, safe_output, save, token


def fetch():
    folder = ROOT / "local-cache/maps"
    if folder.resolve() != folder:
        raise ValueError("Redirected cache")
    folder.mkdir(parents=True, exist_ok=True)
    for r in load(DATA / "inputs.json"):
        file = folder / token(r["name"])
        url = (
            "https://naturalearth.s3.amazonaws.com/50m_"
            + ("physical" if r["id"] in ["lakes", "rivers"] else "cultural")
            + "/"
            + file.name
        )
        if url != r["url"] or file.is_symlink():
            raise ValueError("Bad URL or path")
        if not file.exists():
            with tempfile.TemporaryDirectory(dir=folder) as temp:
                tmp = Path(temp) / file.name
                with urlopen(url, timeout=60) as f:
                    tmp.write_bytes(f.read(10_000_000))
                if digest(tmp) != r["sha256"]:
                    raise ValueError("Unexpected archive checksum")
                tmp.replace(file)
        if digest(file) != r["sha256"]:
            raise ValueError(f"Cache mismatch: {file}")
        print(file.name, "OK")


def hydro():
    import geopandas as gp
    import shapely as s

    for r in load(DATA / "inputs.json"):
        key = r["id"]
        if key not in ("lakes", "rivers"):
            continue
        source = ROOT / "local-cache/maps" / token(r["name"])
        if digest(source) != r["sha256"]:
            raise ValueError("Changed Natural Earth input")
        fc = {"type": "FeatureCollection", "name": key, "source": r, "features": []}
        for i, row in gp.read_file(source).iterrows():
            if (
                row.featurecla not in ("Lake", "River")
                or row.geometry is None
                or row.scalerank > 4
            ):
                continue
            shape = s.set_precision(row.geometry.simplify(0.009), 0.00001)
            if shape.is_empty:
                continue
            props = {
                "name_ru": row.name_ru or row["name"] or key,
                "name_en": row.name_en or row["name"] or key,
                "rank": int(row.scalerank),
            }
            fc["features"].append(
                {
                    "type": "Feature",
                    "id": f"{key}-{i}",
                    "properties": props,
                    "geometry": s.geometry.mapping(shape),
                }
            )
        path = safe_output() / (key + ".geojson")
        if path.is_symlink():
            raise ValueError("Redirected output")
        save(path, fc)
        print(path, len(fc["features"]), digest(path))


def convert(file, layer, classes):
    import json

    import geopandas as gp
    import shapely as s

    if not file.is_file() or file.is_symlink():
        raise ValueError("Expected a local file")
    out = safe_output() / "import.geojson"
    if out.is_symlink():
        raise ValueError("Redirected output")
    if classes:
        import rasterio
        from rasterio.features import shapes

        with rasterio.open(file) as src:
            if src.width * src.height > 8_000_000 or not src.crs:
                raise ValueError("Clip to 8M pixels or less and provide CRS")
            band = src.read(1, masked=True)
            if band.dtype.kind not in "ui" or band.dtype.itemsize > 2:
                raise ValueError("Expected integer categories up to 16 bits")
            records = []
            for g, value in shapes(band, transform=src.transform):
                if len(records) >= 50000:
                    raise ValueError("Too many polygons, classify or clip first")
                records.append({"class": int(value), "geometry": s.geometry.shape(g)})
            frame = gp.GeoDataFrame(records, crs=src.crs)
    else:
        frame = gp.read_file(file, **({"layer": layer} if layer else {}))
    if frame.empty or not frame.crs:
        raise ValueError("Unknown CRS or empty layer")
    fc = json.loads(frame.to_crs(4326).to_json(drop_id=True))
    for n, f in enumerate(fc["features"]):
        props = f["properties"]
        identity = props.get("map_id")
        if identity is None:
            identity = props.get("id")
        if identity is None:
            identity = f"import-{n}"
        f["id"] = token(str(identity))
        if props.get("id") is not None and str(props["id"]) != f["id"]:
            raise ValueError("Conflicting id and map_id")
        if "id" in props:
            props["id"] = f["id"]
        check_shape(f, f["geometry"]["type"].removeprefix("Multi"))
    if len({f["id"] for f in fc["features"]}) != len(fc["features"]):
        raise ValueError("Duplicate IDs")
    fc["input_sha256"] = digest(file)
    save(out, fc)
    print(out, len(fc["features"]))
