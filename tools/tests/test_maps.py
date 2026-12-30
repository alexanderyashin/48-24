"""Contracts for dates, provenance and downstream products / Проверки карт."""

import tempfile
import unittest
from importlib.util import find_spec
from pathlib import Path
from unittest.mock import patch

from tools.maps import core as m
from tools.maps import export, ingest
from tools.maps.__main__ import dates

GEO = all(
    find_spec(k)
    for k in (
        "geopandas",
        "shapely",
        "networkx",
        "pyogrio",
        "mapbox_earcut",
        "rasterio",
    )
)
EPOCH = "1911-01-01"


def item(start, stop=None, scenario="common", op="upsert"):
    return {
        "id": "A",
        "properties": {"from": start, "until": stop, "scenario": scenario, "op": op},
    }


class MapRules(unittest.TestCase):
    def test_intervals(self):
        a, b = item(EPOCH, "1912-01-01"), item("1912-01-01")
        local = item("1912-01-01", "1912-07-01", "story", "remove")
        self.assertEqual(m.combine([a], [local, b], EPOCH, "story"), [a])
        self.assertEqual(m.combine([a], [local, b], "1912-01-01", "story"), [])
        self.assertEqual(m.combine([a], [b, local], "1912-07-01", "story"), [b])
        self.assertEqual(m.combine([a], [b, local], "1912-01-01", "history"), [b])
        with self.assertRaises(ValueError):
            m.active([b, b], EPOCH, "history")
        with self.assertRaises(ValueError):
            m.interval(item(EPOCH, EPOCH)["properties"])

    def test_timeline(self):
        seq = ({"epoch": EPOCH}, None, {"x": ({}, [item("1911-12-01", "1912-03-31")])})
        self.assertEqual(
            dates(None, "1912-04-01", seq),
            [EPOCH, "1911-12-01", "1912-01-01", "1912-03-31", "1912-04-01"],
        )
        with self.assertRaises(ValueError):
            dates(None, "1910", seq)
        with self.assertRaises(ValueError):
            dates("1912", "1912-02-31", seq)

    def test_paths(self):
        for v in [
            "../bad",
            "NUL",
            "aux.geojson",
            "c:/map",
            "a.",
            r"a\b",
            "COM1",
            "<script>",
            "",
        ]:
            with self.assertRaises(ValueError):
                m.token(v)

    def test_source_pins(self):
        cfg = m.load(m.DATA / "catalog.json")
        for layer in cfg["layers"]:
            self.assertEqual(layer["sha256"], m.digest(m.child(m.DATA, layer["file"])))
        self.assertEqual(len(m.load(m.DATA / "world-1911.geojson")["features"]), 171)
        self.assertEqual(
            len((m.DATA / "probes.txt").read_text(encoding="utf-8").splitlines()), 81
        )

    def test_payload_escaping(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            export.web(
                out,
                {
                    EPOCH: {
                        "politics": {
                            "features": [{"id": "</script><bad>"}],
                            "style": {},
                        }
                    }
                },
                False,
            )
            text = (out / "viewer.html").read_text(encoding="utf-8")
            self.assertNotIn("MAP_PAYLOAD", text)
            self.assertNotIn("</script><bad>", text)
            self.assertIn("\\u003c/script>", text)


@unittest.skipUnless(GEO, "Install tools/maps/requirements.txt")
class SpatialChecks(unittest.TestCase):
    def test_scene(self):
        base = m.read_layers("baseline")
        for date in ("1910-01-01", "1912-01-01"):
            with self.assertRaises(ValueError):
                m.compose(base, date)
        demo = m.read_layers("demo")
        self.assertEqual(
            [
                len(m.compose(demo, f"{year}-01-01")["politics"]["features"])
                for year in range(1911, 1914)
            ],
            [171, 172, 171],
        )
        self.assertEqual(set(m.compose(base, EPOCH)), {"politics", "lakes"})
        from tools import build

        groups, _ = build.catalogue(build.rows(build.SOURCE.with_suffix(".csv")))
        print_layer = build.reference_layer(groups)["features"]
        self.assertEqual(
            [(i["id"], i["geometry"]) for i in print_layer],
            [
                (i["id"], i["geometry"])
                for i in m.compose(base, EPOCH)["politics"]["features"]
            ],
        )

    def test_provenance(self):
        old = m.load

        def read(p):
            x = old(p)
            if p.name == "catalog.json":
                x["layers"][0].update(modification)
            return x

        with patch.object(m, "load", side_effect=read):
            for modification in [
                {"evidence": "fixture"},
                {"source": ""},
                {"sha256": "0" * 64},
                {"evidence": "scenario"},
            ]:
                with self.assertRaises(ValueError):
                    m.read_layers("baseline")

    def test_polygons(self):
        from shapely.geometry import Polygon, box, mapping

        f = {"id": "one", "geometry": mapping(box(1, 1, 3, 3))}
        with self.assertRaises(ValueError):
            m.validate_politics([f, dict(f, id="two")])
        with self.assertRaises(ValueError):
            m.check_shape(dict(f, geometry=mapping(box(0, 89, 1, 95))), "Polygon")
        mesh = export.mesh(
            Polygon(box(0, 0, 4, 4).exterior, [box(1, 1, 3, 3).exterior])
        )
        self.assertEqual(len(mesh["indices"]), 24)
        self.assertLess(max(mesh["indices"]), len(mesh["vertices"]))

    def test_gis_and_network(self):
        import pyogrio

        scene = m.compose(m.read_layers("demo"), "1912-01-01")
        scene["politics"]["features"] = scene["politics"]["features"][:1]
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            export.gis(scene, out)
            self.assertEqual(
                {row[0] for row in pyogrio.list_layers(out / "atlas.gpkg")}, set(scene)
            )
            with patch.object(ingest, "safe_output", return_value=out):
                for name, fc in scene.items():
                    ingest.convert(out / "atlas.gpkg", name, False)
                    copy = m.load(out / "import.geojson")["features"]
                    self.assertEqual(
                        [f["id"] for f in copy], [f["id"] for f in fc["features"]], name
                    )
                    fc["features"] = copy
            export.game(scene, out)
            self.assertEqual(m.load(out / "game.json")["components"], [["a", "b", "c"]])
            scene["transport"]["features"][0]["properties"]["end"] = "missing"
            with self.assertRaisesRegex(ValueError, "Disconnected"):
                export.game(scene, out)

    def test_raster_and_vector(self):
        import numpy as np
        import rasterio

        with (
            tempfile.TemporaryDirectory() as td,
            patch.object(ingest, "safe_output", return_value=Path(td)),
        ):
            tif = Path(td) / "test.tif"
            with rasterio.open(
                tif,
                "w",
                driver="GTiff",
                width=2,
                height=2,
                dtype="uint8",
                count=1,
                crs="EPSG:3857",
                transform=rasterio.transform.from_origin(1000, 1000, 100, 100),
                nodata=0,
            ) as layer:
                layer.write(np.array([[1, 2], [0, 2]], dtype=np.uint8), 1)
            ingest.convert(tif, None, True)
            data = m.load(Path(td) / "import.geojson")
            self.assertEqual(
                sorted(f["properties"]["class"] for f in data["features"]), [1, 2]
            )
            ingest.convert(m.DATA / "test-places.geojson", None, False)
            self.assertEqual(len(m.load(Path(td) / "import.geojson")["features"]), 3)
