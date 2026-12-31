"""Assemble the portable map and the optional loopback service."""

import json
import sqlite3
from contextlib import closing
from html import escape
from pathlib import Path

from ..core import DATA, ROOT, digest, load, safe_output, token
from .model import compile_models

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


def voyage_report(s, engine, accounts, *, hearing=False):
    """Bundle the author experiment using the compiled node-level network."""
    source = ROOT / "products/video-game/drafts/prototypes/four-ports"
    information = source.parent / "information"
    page = information / "lab.html" if hearing else source / "material.html"
    scripts = [engine, accounts, (information / "information.js").read_text(encoding="utf-8")]
    for filename in ("engine.js", "registry.js", "signals.js", "risk.js", "material.js"):
        scripts.append((source / filename).read_text(encoding="utf-8"))
    scenario = json.dumps(s, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    if hearing:
        scripts.append((information / "lab.js").read_text(encoding="utf-8"))
        scripts.append(f"window.runHearing = options => Hearing.run({scenario}, options);")
    else:
        scripts.append(f"window.runTrial = options => MaterialVoyage.trial({scenario}, options);")
    return bundle(page, scripts)


def clock_report():
    source = ROOT / "products/video-game/drafts/prototypes/clock"
    files = [source.parent / "information" / "information.js",
             source / "clock.js", source / "archive.js", source / "port.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]
    return bundle(source / "lab.html", [*scripts, "window.runClock = PortTrial.run;"])


def inquiry_report():
    source = ROOT / "products/video-game/drafts/prototypes/inquiry"
    clock = source.parent / "clock"
    files = [source.parent / "information" / "information.js",
             clock / "clock.js", clock / "archive.js",
             source / "slots.js", source / "traffic.js", source / "inquiry.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]
    return bundle(source / "lab.html", [*scripts, "window.openLine = Inquiry.openLine;"])


def cone_report():
    source = ROOT / "products/video-game/drafts/prototypes/cone"
    files = [source.parent / "clock" / "clock.js", source.parent / "information" / "information.js",
             source.parent / "inquiry" / "slots.js", source / "index.js",
             source / "observation.js", source / "ports.js", source / "lab.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]
    return bundle(source / "lab.html", [*scripts, "window.runCone = ConeLab.run;"])


def ports_report():
    source = ROOT / "products/video-game/drafts/prototypes/cone"
    files = [source.parent / "clock" / "clock.js", source / "ports.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]
    return bundle(source / "ports.html", [*scripts, "window.runPorts = PortGroups.run;"])


def detail_report():
    source = ROOT / "products/video-game/drafts/prototypes/cone"
    files = [source.parent / "clock" / "clock.js", source.parent / "inquiry" / "slots.js",
             source / "ports.js", source / "detail.js"]
    return bundle(source / "detail.html", [p.read_text(encoding="utf-8") for p in files])


def horizon_report(s):
    source = ROOT / "products/video-game/drafts/prototypes/transitions"
    files = [source.parent / "cone" / "index.js", source / "transition.js", source / "horizon.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]
    scenario = json.dumps(s, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    return bundle(source / "lab.html", [*scripts, f"window.runWorld = options => Horizon.run({scenario}, options);"])


def identity_report():
    source = ROOT / "products/video-game/drafts/prototypes/identity"
    files = [source.parent / "cone" / "index.js", source.parent / "transitions" / "transition.js",
             source / "registry.js", source / "growth.js"]
    return bundle(source / "lab.html", [p.read_text(encoding="utf-8") for p in files])


def proposals_report(transfer=False):
    source = ROOT / "products/video-game/drafts/prototypes/proposals"
    files = [source.parent / "cone" / "index.js", source.parent / "transitions" / "transition.js",
             source.parent / "identity" / "registry.js", source.parent / "information" / "information.js",
             source / "region.js", source / "proposals.js"]
    if transfer:
        source = source.parent / "diffusion"
        files.extend([source / "methods.js", source / "transfer.js"])
    return bundle(source / "lab.html", [p.read_text(encoding="utf-8") for p in files])


def simulation_report(s):
    source = ROOT / "products/video-game/drafts/prototypes"
    modules = [
        "clock/clock", "clock/archive", "cone/observation", "cone/index",
        "transitions/transition", "transitions/horizon", "control/control",
        "identity/registry", "identity/growth", "information/information",
        "proposals/region", "proposals/proposals", "discovery/opportunity",
        "discovery/discovery", "diffusion/methods", "diffusion/transfer",
        "four-ports/risk", "simulation/accounts", "simulation/family", "simulation/labour", "simulation/property", "simulation/circuit", "simulation/signals",
        "simulation/industry", "simulation/simulator",
    ]
    scripts = [(source / f"{name}.js").read_text(encoding="utf-8") for name in modules]

    def encode(data):
        return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")

    scripts.append(f"const world = {encode(s)};")
    scripts.append("const baseline = HistoricalControl.free(world);")
    scripts.append(f"const observations = {encode(load(source / 'control/observations.json'))};")
    return bundle(source / "simulation/lab.html", scripts)


def control_report(s):
    source = ROOT / "products/video-game/drafts/prototypes/control"
    files = [source.parent / "cone" / "index.js", source.parent / "transitions" / "transition.js",
             source.parent / "transitions" / "horizon.js", source / "control.js"]
    scripts = [p.read_text(encoding="utf-8") for p in files]

    def encode(data):
        return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")

    # Run before making the steel observations available to the scoring stage.
    scripts.append(f"const forecast = HistoricalControl.predict({encode(s)}, {encode(load(source / 'conditions.json'))});")
    scripts.append(f"const result = HistoricalControl.report(forecast, {encode(load(source / 'observations.json'))});")
    return bundle(source / "lab.html", scripts)


def discovery_report():
    source = ROOT / "products/video-game/drafts/prototypes/discovery"
    files = [source.parent / "information" / "information.js", source / "opportunity.js", source / "discovery.js"]
    return bundle(source / "lab.html", [p.read_text(encoding="utf-8") for p in files])


def bundle(page, scripts):
    template = page.read_text(encoding="utf-8")
    if template.count("<!--MODEL-->") != 1 or any("</script" in x.lower() for x in scripts):
        raise ValueError("Invalid experiment template or embedded script")
    return template.replace("<!--MODEL-->", "<script>\n" + "\n".join(scripts) + "\n</script>")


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
    spec = load(EXAMPLE.with_name("model-1911.json"))
    with closing(sqlite3.connect(":memory:")) as db:
        models = compile_models(db, spec, s, names, expected, engine)
        snapshot = db.serialize()
    version = models["nodes"]["version"]
    s = models["nodes"].pop("s")
    info = json.dumps(
        {
            "s": s,
            "names": names,
            "version": version,
            "profiles": models,
            "regions": spec["regions"],
        },
        ensure_ascii=False,
        separators=(",", ":"),
    ).replace("<", r"\u003c")
    html = (
        read("screen.html")
        .replace("/*CORE*/", engine)
        .replace("/*CLIENT*/", read("accounts.js") + "\n" + read("client.js"))
        .replace("__LAND__", "".join(map(draw, data["features"])))
        .replace("__SCENARIO__", info)
    )
    target = folder / "material-1911.sqlite"
    if target.is_symlink():
        raise ValueError("Redirected snapshot")
    target.write_bytes(snapshot)
    for name, value in [
        ("world.html", html),
        ("voyage-1911.html", voyage_report(s, engine, read("accounts.js"))),
        ("hearing-1911.html", voyage_report(s, engine, read("accounts.js"), hearing=True)),
        ("clock-1911.html", clock_report()),
        ("inquiry-1911.html", inquiry_report()),
        ("cone-1911.html", cone_report()),
        ("ports-1911.html", ports_report()),
        ("detail-1911.html", detail_report()),
        ("horizon-1911-1941.html", horizon_report(s)),
        ("identity-1911.html", identity_report()),
        ("proposals-1911.html", proposals_report()),
        ("diffusion-1911.html", proposals_report(transfer=True)),
        ("discovery-1911.html", discovery_report()),
        ("control-1911-1941.html", control_report(s)),
        ("simulation-1911-1941.html", simulation_report(s)),
        ("networks.json", info),
        ("flow.js", engine),
        ("server.cjs", read("server.cjs")),
        ("start.cmd", '@echo off\r\ncd /d "%~dp0"\r\nnode server.cjs\r\npause\r\n'),
    ]:
        target = folder / name
        if target.is_symlink():
            raise ValueError("Redirected output")
        target.write_text(value, encoding="utf-8", newline="")
    print(folder / "world.html", version)
