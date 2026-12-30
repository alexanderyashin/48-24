"""Assemble the portable map and the optional loopback service."""

import hashlib
import json
from html import escape
from pathlib import Path

from ..core import DATA, ROOT, digest, load, safe_output, token

SOURCE = Path(__file__).parent
EXAMPLE = ROOT / "world/economy/drafts/resources-and-supply/flow-example.json"


def draw(f):
    g = f["geometry"]
    parts = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    rings = []
    for part in parts:
        for ring in part:
            pts = []
            for x, y in ring:
                pt = f"{(x + 180) * 10 / 3:.2f},{(84 - y) * 10 / 3:.2f}"
                if not pts or pts[-1] != pt:
                    pts.append(pt)
            if len(pts) > 2:
                rings.append("M" + " ".join(pts) + "Z")
    return f'<path data-id="{token(f["id"])}" d="{"".join(rings)}"><title>{escape(f["properties"]["name_ru"])}</title></path>'


def build():
    layer = DATA / "world-1911.geojson"
    expected = next(
        r["sha256"]
        for r in load(DATA / "catalog.json")["layers"]
        if r["id"] == "politics"
    )
    if digest(layer) != expected:
        raise ValueError("Check geometry provenance")
    data = load(layer)
    s = load(EXAMPLE)
    names = {f["id"]: f["properties"]["name_ru"] for f in data["features"]}
    if (
        not s["fixture"]
        or s["start"] != data["metadata"]["date"]
        or not all(n["area"] in names for n in s["nodes"])
    ):
        raise ValueError("Check scenario")
    folder = safe_output() / "world"
    if folder.resolve() != folder:
        raise ValueError("Redirected directory")
    folder.mkdir(exist_ok=True)

    def read(file):
        return (SOURCE / file).read_text(encoding="utf-8")

    engine = read("flow.js")
    raw = json.dumps(s, sort_keys=True, ensure_ascii=False)
    version = hashlib.sha256((expected + raw + engine).encode()).hexdigest()
    info = json.dumps(
        {"s": s, "names": names, "version": version},
        ensure_ascii=False,
        separators=(",", ":"),
    ).replace("<", r"\u003c")
    html = (
        read("screen.html")
        .replace("/*CORE*/", engine)
        .replace("/*CLIENT*/", read("client.js"))
        .replace("__LAND__", "".join(map(draw, data["features"])))
        .replace("__SCENARIO__", info)
    )
    for name, value in [
        ("world.html", html),
        ("flow.js", engine),
        ("server.cjs", read("server.cjs")),
        ("start.cmd", '@echo off\r\ncd /d "%~dp0"\r\nnode server.cjs\r\npause\r\n'),
    ]:
        target = folder / name
        if target.is_symlink():
            raise ValueError("Redirected output")
        target.write_text(value, encoding="utf-8", newline="")
    print(folder / "world.html", version)
