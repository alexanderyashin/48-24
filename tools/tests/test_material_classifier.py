"""Regression checks for the 1911 classifier / Проверка классификатора."""

import csv
import sqlite3
import unittest

from tools.maps.core import DATA, load
from tools.maps.world import EXAMPLE
from tools.maps.world.classifier import (
    chain,
    collapse,
    expand,
    register_classification,
    vocabulary,
)
from tools.maps.world.model import compile_models


class ClassifierTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.tech = load(EXAMPLE.with_name("technology-1911.json"))
        with EXAMPLE.with_name("classifier-1911.csv").open(
            encoding="utf-8", newline=""
        ) as stream:
            self.rows = list(csv.DictReader(stream))
        self.raw = load(EXAMPLE)
        self.spec = load(EXAMPLE.with_name("model-1911.json"))
        self.ids = [row[0] for row in self.spec["goods"]]

    def index(self):
        return vocabulary(self.db, self.rows, self.tech["context"])

    def test_reference_and_slices(self):
        names = {
            r["id"]: r["properties"]["name_ru"]
            for r in load(DATA / "world-1911.geojson")["features"]
        }
        models = compile_models(self.db, self.spec, self.raw, names, "map", "engine")
        before = models["nodes"]["version"]
        original = models["nodes"]["s"]
        register_classification(self.db, EXAMPLE.parent, models)
        self.assertEqual(
            len(models), len(self.spec["profiles"]) * len(self.tech["plans"])
        )
        self.assertEqual(len(models), len({x["version"] for x in models.values()}))
        self.assertEqual(models["nodes"]["version"], before)
        self.assertEqual(models["nodes"]["s"], original)
        self.assertEqual(self.db.execute("PRAGMA integrity_check").fetchone()[0], "ok")
        for table, active in [
            ("material_level", "active_material"),
            ("process_level", "process_rate"),
        ]:
            expected = self.db.execute("SELECT COUNT(*) FROM " + active).fetchone()[0]
            levels = self.db.execute(
                "SELECT depth,COUNT(*) FROM " + table + " GROUP BY depth ORDER BY depth"
            ).fetchall()
            self.assertEqual(levels, [(i, expected) for i in range(1, 5)])
        self.assertEqual(
            self.db.execute(
                "SELECT bucket FROM material_level WHERE profile='nodes' AND material='grain' AND depth=4"
            ).fetchone()[0],
            "grain",
        )
        self.assertEqual(
            self.db.execute(
                "SELECT COUNT(DISTINCT bucket) FROM material_level WHERE profile='nodes-full' AND depth=1"
            ).fetchone()[0],
            5,
        )

    def test_same_norms_when_collapsed(self):
        index = self.index()
        order, scale, steps = chain(self.tech, index, self.ids)
        self.assertEqual(order, ["coke", "pig", "steel"])
        self.assertAlmostEqual(scale["pig"], 1.05)
        for key in ("coal", "ore"):
            pos = self.ids.index(key)
            self.assertAlmostEqual(
                collapse(steps, "steel", set())[key],
                self.raw["nodes"][0]["plants"][0]["inputs"][pos],
            )
        for plan in self.tech["plans"]:
            s, ids, _ = expand(self.raw, self.ids, index, self.tech, plan)
            q = {"steel": 1}
            for p in reversed(s["nodes"][0]["plants"]):
                amount = q.pop(ids[p["out"]], 0)
                for k, v in zip(ids, p["inputs"], strict=True):
                    if v and amount:
                        q[k] = q.get(k, 0) + v * amount
            self.assertEqual(set(q), {"coal", "ore"})
            self.assertAlmostEqual(q["coal"], 0.75)
            self.assertAlmostEqual(q["ore"], 1.3)

    def test_invalid_coefficient_and_cycle(self):
        index = self.index()
        for bad in [{"coal": -1}, {"steel": 0.1}, {"power": 2}]:
            self.tech["stages"][0]["inputs"] = bad
            with self.assertRaises(ValueError):
                chain(self.tech, index, self.ids)

    def test_orphan(self):
        self.rows[0]["parent"] = "unknown"
        with self.assertRaisesRegex(ValueError, "parent"):
            self.index()

    def test_wrong_unit_and_overlapping_codes(self):
        index = self.index()
        for extra in ("wheat", "power"):
            with self.assertRaises(ValueError):
                expand(
                    self.raw,
                    [*self.ids, extra],
                    index,
                    self.tech,
                    self.tech["plans"][0],
                )

    def test_missing_product(self):
        next(row for row in self.rows if row["id"] == "p.power.fuel.coking")[
            "outputs"
        ] = "missing"
        with self.assertRaisesRegex(ValueError, "Unknown material"):
            self.index()
