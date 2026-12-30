"""Run from the root with python -m tools.maps."""

import argparse
import importlib.metadata
import shutil
import tempfile
from pathlib import Path

from . import export
from .core import (
    DATA,
    compose,
    day,
    digest,
    load,
    read_layers,
    safe_output,
    save,
    token,
)

TARGETS = {"web", "geojson", "gis", "game", "svg", "pdf", "png", "video"}


def dates(start, end, bundle):
    epoch = bundle[0]["epoch"]

    def parse(v):
        return day(v + "-01-01" if len(v) == 4 else v)

    start = parse(start or epoch)
    if not end:
        return [start]
    last = parse(end)
    if last < start or int(last[:4]) - int(start[:4]) > 150:
        raise ValueError("Bad sequence range")
    steps = {start, last}
    for _, features in bundle[2].values():
        for f in features:
            for field in ("from", "until"):
                d = f["properties"].get(field)
                if d and start < d < last:
                    steps.add(d)
    return sorted(
        steps
        | {f"{year:04}-01-01" for year in range(int(start[:4]) + 1, int(last[:4]) + 1)}
    )


def build(args):
    profile = token(args.profile)
    bundle = read_layers(profile)
    dates_ = dates(args.date, args.until, bundle)
    flags = set(args.targets.split(","))
    if flags == {"all"}:
        flags = TARGETS
    if not flags <= TARGETS or not flags:
        raise ValueError("Unknown export target")
    if not 320 <= args.width <= 7680 or args.width % 4:
        raise ValueError("Expected width 320..7680 divisible by four")
    if "video" in flags and len(dates_) < 2:
        raise ValueError("Select a dated series with --until")
    root = safe_output()
    name = profile + "-" + dates_[0] + (("-" + dates_[-1]) if len(dates_) > 1 else "")
    out = root / name
    if out.is_symlink() or (out.exists() and not (out / "manifest.json").is_file()):
        raise ValueError("Refusing unmanaged output")
    if out.exists():
        manifest = load(out / "manifest.json")
        current = {
            p.relative_to(out).as_posix(): digest(p)
            for p in out.rglob("*")
            if p.is_file() and p != out / "manifest.json"
        }
        if (
            any(p.is_symlink() for p in out.rglob("*"))
            or current != manifest["outputs"]
            or manifest["profile"] != profile
            or manifest["dates"] != dates_
        ):
            raise ValueError(
                "Modified output. Move existing folder aside before rebuilding."
            )
    fixture = bundle[1].get("fixture", False)
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        stage = Path(tmp) / "new"
        stage.mkdir()
        scenes = {}
        for d in dates_:
            scene = compose(bundle, d)
            folder = stage / d
            folder.mkdir()
            if "web" in flags:
                scenes[d] = scene
            if "geojson" in flags:
                for k, fc in scene.items():
                    save(folder / (k + ".geojson"), fc)
            if "game" in flags:
                export.game(scene, folder)
            if "gis" in flags:
                export.gis(scene, folder)
            if flags & {"svg", "png", "video", "pdf"}:
                export.artwork(scene, folder, args.width, flags, d, fixture)
        if "web" in flags:
            export.web(stage, scenes, fixture)
        if "video" in flags:
            export.video(stage, dates_)
        files = {
            p.relative_to(stage).as_posix(): digest(p)
            for p in sorted(stage.rglob("*"))
            if p.is_file()
        }
        save(
            stage / "manifest.json",
            {
                "profile": profile,
                "fixture": fixture,
                "status": "draft",
                "dates": dates_,
                "targets": sorted(flags),
                "inputs": bundle[3],
                "outputs": files,
                "scenario": bundle[1]["scenario"],
                "layers": [v[0] for v in bundle[2].values()],
                "projection": "EPSG:4326 / equirectangular full world",
            },
        )
        old = Path(tmp) / "old"
        if out.exists():
            out.rename(old)
        try:
            stage.rename(out)
        except Exception:
            if old.exists():
                old.rename(out)
            raise
    print(out, len(files), "outputs")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    cmd = parser.add_subparsers(dest="task", required=True)
    for k in ("check", "doctor", "fetch", "hydro", "reconstruct", "preview"):
        cmd.add_parser(k)
    cmd.add_parser("world")
    calc = cmd.add_parser("logistics")
    calc.add_argument("--scenario", type=Path)
    calc.add_argument("--snapshot", help="ISO date for Node.js batch export")
    imp = cmd.add_parser("import")
    imp.add_argument("file", type=Path)
    imp.add_argument("--layer")
    imp.add_argument("--classes", action="store_true")
    b = cmd.add_parser("build")
    b.add_argument("--profile", default="baseline")
    b.add_argument("--date")
    b.add_argument("--until")
    b.add_argument("--targets", default="web,geojson")
    b.add_argument("--width", type=int, default=1920)
    args = parser.parse_args()
    if args.task == "world":
        from .world import build as world_build

        world_build()
    elif args.task == "logistics":
        from .logistics import build as simulator

        simulator(args.scenario, args.snapshot)
    elif args.task == "doctor":
        for name in [
            "shapely",
            "pyproj",
            "CairoSVG",
            "numpy",
            "mapbox-earcut",
            "geopandas",
            "pyogrio",
            "rasterio",
            "networkx",
        ]:
            try:
                version = importlib.metadata.version(name)
            except importlib.metadata.PackageNotFoundError:
                version = "missing"
            print(name, version)
        for k in ["qgis", "ogr2ogr", "gdalinfo", "ffmpeg", "xelatex"]:
            print(k, shutil.which(k) or "not on PATH")
    elif args.task == "preview":
        # No optional packages. Use only the bundled, hash-checked overview.
        cfg = load(DATA / "catalog.json")
        scene = {}
        for name in ("politics", "lakes", "rivers"):
            entry = next(x for x in cfg["layers"] if x["id"] == name)
            file = DATA / token(entry["file"])
            if (
                entry["evidence"] not in ("modern", "reconstruction")
                or digest(file) != entry["sha256"]
            ):
                raise ValueError("Check preview inputs")
            scene[name] = {"style": entry, "features": load(file)["features"]}
        root = safe_output()
        with tempfile.TemporaryDirectory(dir=root) as tmp:
            export.web(Path(tmp), {cfg["epoch"]: scene}, False)
            dest = root / "viewer.html"
            (Path(tmp) / "viewer.html").replace(dest)
        print(dest)
    elif args.task == "check":
        for key in load(DATA / "catalog.json")["profiles"]:
            bundle = read_layers(key)
            for d in dates(None, None, bundle) + sorted(
                {
                    f["properties"][fld]
                    for _, features in bundle[2].values()
                    for f in features
                    for fld in ["from", "until"]
                    if f["properties"].get(fld)
                    and f["properties"][fld] > bundle[0]["epoch"]
                }
            ):
                print(
                    key,
                    d,
                    {k: len(v["features"]) for k, v in compose(bundle, d).items()},
                )
    elif args.task == "build":
        build(args)
    elif args.task == "reconstruct":
        from .reconstruct import reconstruct

        reconstruct()
    else:
        from . import ingest

        if args.task == "fetch":
            ingest.fetch()
        elif args.task == "hydro":
            ingest.hydro()
        else:
            ingest.convert(args.file, args.layer, args.classes)


if __name__ == "__main__":
    main()
