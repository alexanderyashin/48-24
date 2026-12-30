"""Pack the offline calculator from the game prototype and the map sources."""

import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from .core import DATA, ROOT, digest, load, safe_output, token

SOURCE = ROOT / "products/video-game/drafts/prototypes/logistics"


def build(scenario=None, snapshot=None):
    data = load(scenario or SOURCE / "volga.json")
    if not data.get("fixture"):
        raise ValueError("Only labelled scenarios")
    if data.get("id") == "volga":
        config = load(DATA / "catalog.json")
        water = DATA / "rivers.geojson"
        if digest(water) != next(
            x["sha256"] for x in config["layers"] if x["id"] == "rivers"
        ):
            raise ValueError("Check hydrography provenance")
        river = next(f for f in load(water)["features"] if f["id"] == "rivers-422")
        points = [p for part in river["geometry"]["coordinates"] for p in part]
        if scenario is None and not all(p in points for p in data["edges"][0]["via"]):
            raise ValueError("Changed Volga route")
    folder = safe_output() / (
        "logistics" if scenario is None else "logistics-" + digest(scenario)[:16]
    )
    if folder.resolve() != folder:
        raise ValueError("Unsafe output")
    folder.mkdir(exist_ok=True)
    if snapshot:
        folder = folder / token(snapshot)
        if folder.resolve() != folder:
            raise ValueError("Unsafe date")
        folder.mkdir(exist_ok=True)

    def source(name):
        return (SOURCE / name).read_text(encoding="utf-8")

    page = (
        source("index.html")
        .replace("/*ENGINE*/", source("engine.js"))
        .replace("/*APP*/", source("app.js") + "\n" + source("view.js"))
        .replace(
            "__DATA__", json.dumps(data, ensure_ascii=False).replace("<", r"\u003c")
        )
    )
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        stage = Path(temp)
        (stage / "calculator.html").write_text(page, encoding="utf-8", newline="\n")
        if snapshot:
            if not shutil.which("node"):
                raise ValueError("Node.js is required for batch calculations")
            subprocess.run(
                ["node", str(SOURCE / "batch.js"), token(snapshot)],
                input=json.dumps(data).encode(),
                cwd=stage,
                check=True,
            )
        for file in stage.iterdir():
            file.replace(folder / file.name)
    print(folder / "calculator.html")
