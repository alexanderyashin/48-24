"""Dated vector layers with explicit scenario and source provenance."""

import hashlib
import itertools
import json
import re
from collections import defaultdict
from datetime import date
from pathlib import Path

from tools.validate_repo import strict_json

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "art/maps/drafts/atlas"
TOKEN = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}")
HEX = re.compile("#[0-9a-fA-F]{6}")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path):
    return strict_json(path.read_text(encoding="utf-8"))


def save(path, data):
    path.write_text(
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n",
        encoding="utf-8",
        newline="\n",
    )


def token(value):
    if (
        not isinstance(value, str)
        or not TOKEN.fullmatch(value)
        or value.endswith(".")
        or re.fullmatch(
            r"CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9]", value.split(".")[0], re.IGNORECASE
        )
    ):
        raise ValueError(f"Unsafe identifier: {value!r}")
    return value


def child(folder, name):
    file = folder / token(name)
    if file.resolve() != file or not file.is_file():
        raise ValueError(f"Unsafe or missing file: {file}")
    return file


def safe_output():
    out = ROOT / "build/maps"
    if out.resolve() != out:
        raise ValueError("Redirected build directory")
    out.mkdir(parents=True, exist_ok=True)
    return out


def day(s):
    if not isinstance(s, str) or date.fromisoformat(s).isoformat() != s:
        raise ValueError(f"Expected ISO date: {s}")
    return s


def check_shape(feature, kind):
    import numpy as np
    import shapely as geo

    raw = feature["geometry"]
    if raw["type"] not in {kind, "Multi" + kind}:
        raise ValueError("Layer geometry mismatch")
    g = geo.geometry.shape(raw)
    if g.is_empty or not g.is_valid or g.has_z:
        raise ValueError(f"Invalid planar geometry {feature['id']}")
    xy = geo.get_coordinates(g)
    if not np.isfinite(xy).all() or (abs(xy) > [180, 90]).any():
        raise ValueError("Expected longitude, latitude in WGS84")
    return g


def validate_politics(features, probes=None):
    import shapely as geo

    shapes = [check_shape(f, "Polygon") for f in features]
    if not shapes:
        raise ValueError("Missing political layer")
    tree = geo.STRtree(shapes)
    for i, g in enumerate(shapes):
        for j in tree.query(g):
            if j > i and g.intersection(shapes[j]).area > 0:
                raise ValueError(
                    f"Overlapping territories {features[i]['id']} / {features[j]['id']}"
                )
    if probes:
        for line in probes.read_text(encoding="utf-8").splitlines():
            name, x, y, wanted = line.split()
            found = tree.query(geo.Point(float(x), float(y)), predicate="covered_by")
            if [features[j]["id"] for j in found] != [wanted]:
                raise ValueError(f"Failed landmark {name}")


def interval(p):
    start = day(p.get("from", "0001-01-01"))
    stop = day(p["until"]) if p.get("until") else "9999-12-32"
    if start >= stop:
        raise ValueError("Invalid half-open interval")
    return start, stop


def active(events, when, scenario):
    """Intervals never overlap for a key within one scenario. Overrides expire."""
    seen = defaultdict(list)
    selected = {}
    for f in events:
        p = f["properties"]
        name = token(p.get("scenario", "common"))
        key = token(f["id"])
        start, stop = interval(p)
        seen[name, key].append((start, stop))
        if (
            start <= when < stop
            and name in ("common", scenario)
            and (key not in selected or name == scenario)
        ):
            selected[key] = f
    for key, spans in seen.items():
        spans.sort()
        if any(a[1] > b[0] for a, b in itertools.pairwise(spans)):
            raise ValueError(f"Conflicting intervals for {key}")
    return selected


def combine(base, changes, when, scenario):
    result = {f["id"]: f for f in base}
    for key, f in active(changes, when, scenario).items():
        op = f["properties"]["op"]
        if op == "remove":
            if key not in result:
                raise ValueError(f"Unknown removal {key}")
            del result[key]
        elif op == "upsert":
            result[key] = f
        else:
            raise ValueError(f"Bad operation {op}")
    return list(result.values())


def read_layers(profile, root=DATA):
    cfg = load(child(root, "catalog.json"))
    chosen = cfg["profiles"][profile]
    layers = {}
    seen = set()
    hashes = {
        k: digest(child(root, k)) for k in ("catalog.json", "inputs.json", "probes.txt")
    }
    if len(set(chosen["layers"])) != len(chosen["layers"]):
        raise ValueError("Repeated profile layer")
    for entry in cfg["layers"]:
        name = token(entry["id"])
        if name.casefold() in seen:
            raise ValueError("Repeated layer")
        seen.add(name.casefold())
        if name not in chosen["layers"]:
            continue
        name = token(entry.get("role", name))
        if name.casefold() in {key.casefold() for key in layers}:
            raise ValueError("Repeated role")
        if entry["kind"] not in ("Polygon", "Point", "LineString") or entry[
            "evidence"
        ] not in ("reconstruction", "modern", "fixture", "historical", "scenario"):
            raise ValueError("Bad geometry or evidence")
        if entry["evidence"] == "scenario" and chosen["scenario"] == "history":
            raise ValueError("Story layer in history")
        if entry["evidence"] == "fixture" and not chosen.get("fixture"):
            raise ValueError("Fixture in non-test profile")
        if (
            entry["rights"] not in ("public-domain", "project", "licensed")
            or not entry["source"].strip()
            or not entry["terms"].strip()
        ):
            raise ValueError("Missing source or usage terms")
        path = child(root, entry["file"])
        hashed = digest(path)
        if hashed != entry.get("sha256"):
            raise ValueError(f"Changed source {name}")
        hashes[path.name] = hashed
        fc = load(path)
        if fc.get("type") != "FeatureCollection" or "crs" in fc:
            raise ValueError("Expected RFC 7946 collection")
        if not HEX.fullmatch(entry["color"]):
            raise ValueError("Bad style")
        for f in fc["features"]:
            token(f["id"])
            p = f["properties"]
            if f["type"] != "Feature" or p.get("id", f["id"]) != f["id"]:
                raise ValueError("Inconsistent identity")
            if not HEX.fullmatch(p.get("fill", entry["color"])):
                raise ValueError("Bad colour")
            if p.get("scenario", "common") not in ["common", *cfg["scenarios"]]:
                raise ValueError("Unknown scenario")
            if name == "changes":
                if (
                    p.get("op") not in ("remove", "upsert")
                    or not p.get("reason")
                    or not p.get("reference")
                    or day(p["from"]) < cfg["epoch"]
                ):
                    raise ValueError("Bad event")
                if p["op"] == "remove":
                    if f["geometry"] is not None:
                        raise ValueError("Removal must have null geometry")
                    continue
            if name in ("politics", "changes") and not all(
                p.get(k) for k in ("affiliation", "name_ru", "fill", "status")
            ):
                raise ValueError("Incomplete territory")
            if name != "politics":
                check_shape(f, entry["kind"])
        if name == "politics":
            if fc["metadata"]["date"] != cfg["epoch"] or len(
                {f["id"] for f in fc["features"]}
            ) != len(fc["features"]):
                raise ValueError("Wrong epoch or duplicate key")
            validate_politics(fc["features"], child(root, "probes.txt"))
        else:
            active(fc["features"], cfg["epoch"], "common")
        layers[name] = (entry, fc["features"])
    if len(layers) != len(chosen["layers"]) or "politics" not in layers:
        raise ValueError("Incomplete profile")
    return cfg, chosen, layers, hashes


def compose(bundle, when):
    cfg, chosen, layers, _hashes = bundle
    if day(when) < cfg["epoch"]:
        raise ValueError("Before baseline")
    scenario = chosen["scenario"]
    if scenario not in cfg["scenarios"]:
        raise ValueError("Unknown scenario")
    if (
        not chosen.get("fixture")
        and when != cfg["epoch"]
        and ("changes" not in layers or when > day(chosen.get("through", cfg["epoch"])))
    ):
        raise ValueError(
            "Outside coverage. Provide a changes layer and a through date."
        )
    result = {}
    roles = {entry["id"]: name for name, (entry, _) in layers.items()}
    for key in chosen["layers"]:
        name = roles[key]
        entry, source = layers[name]
        if name == "changes":
            continue
        if name == "politics":
            items = combine(source, layers.get("changes", ({}, []))[1], when, scenario)
            if "changes" in layers:
                validate_politics(items)
        else:
            items = list(active(source, when, scenario).values())
        result[name] = {
            "fixture": bool(chosen.get("fixture")),
            "type": "FeatureCollection",
            "name": name,
            "style": entry,
            "date": when,
            "scenario": scenario,
            "features": items,
        }
    return result
