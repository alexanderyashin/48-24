"""Spatial resolution, provenance and conservation of material inputs / Балансы."""

import sqlite3
import unittest

from tools.maps.core import DATA, load
from tools.maps.world import EXAMPLE
from tools.maps.world.model import compile_models


class MaterialTests(unittest.TestCase):
    def setUp(self):
        self.raw = load(EXAMPLE)
        self.spec = load(EXAMPLE.with_name("model-1911.json"))
        self.spec["overrides"] = []
        self.spec["controls"] = []
        self.names = {
            f["id"]: f["properties"]["name_ru"]
            for f in load(DATA / "world-1911.geojson")["features"]
        }
        self.control = {
            "from": "1911-01-01",
            "until": "1912-01-01",
            "metric": "supply",
            "item": "coal",
            "place": "RUS",
            "amount": 70,
            "low": 65,
            "high": 75,
            "source": "plan",
            "unit": "t/day",
        }

    def models(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        return compile_models(self.db, self.spec, self.raw, self.names, "map", "engine")

    def test_partition(self):
        variants = self.models()
        self.assertEqual(variants["nodes"]["s"], self.raw)
        self.assertEqual(len({x["version"] for x in variants.values()}), 3)
        self.assertEqual(self.db.execute("PRAGMA integrity_check").fetchone()[0], "ok")
        self.assertEqual(
            self.db.execute(
                "SELECT COUNT(*) FROM coverage WHERE level='territory' AND modelled_nodes=0"
            ).fetchone()[0],
            155,
        )
        for key, (nodes, lines) in {
            "nodes": (19, 41),
            "mixed": (18, 38),
            "territories": (16, 36),
        }.items():
            m = variants[key]
            s = m["s"]
            self.assertEqual((len(s["nodes"]), len(s["routes"])), (nodes, lines))
            self.assertCountEqual(
                [v for group in m["members"].values() for v in group],
                [n["id"] for n in self.raw["nodes"]],
            )
            self.assertCountEqual(
                [r["id"] for r in s["routes"]] + m["omitted"],
                [r["id"] for r in self.raw["routes"]],
            )
            self.assertTrue(all(r["start"] != r["end"] for r in s["routes"]))
            for prop in ("initial", "supply", "demand", "target"):
                for g in range(5):
                    self.assertAlmostEqual(
                        sum(n[prop][g] for n in s["nodes"]),
                        sum(n[prop][g] for n in self.raw["nodes"]),
                    )
            for g in (3, 4):

                def total(data, g):
                    return sum(
                        p["rate"]
                        for n in data["nodes"]
                        for p in n["plants"]
                        if p["out"] == g
                    )

                self.assertEqual(total(s, g), total(self.raw, g))
        self.assertEqual(set(variants["mixed"]["members"]["volga"]), {"kzn", "nng"})

    def test_parent_control_and_missing_value_do_not_add_supply(self):
        self.spec["controls"] = [
            self.control,
            {
                **self.control,
                "amount": None,
                "low": None,
                "high": None,
                "place": "world",
            },
        ]
        self.assertEqual(self.models()["nodes"]["s"], self.raw)
        count, total, gap = self.db.execute(
            "SELECT covered_nodes,modelled,gap FROM reconciliation WHERE place='RUS'"
        ).fetchone()
        self.assertEqual(count, 4)
        self.assertAlmostEqual(total + gap, 70)
        self.assertIsNone(
            self.db.execute(
                "SELECT gap FROM reconciliation WHERE place='world'"
            ).fetchone()[0]
        )

    def test_explicit_leaf_override_replaces_instead_of_adding(self):
        self.spec["overrides"] = [{**self.control, "place": "tyne"}]
        profiles = self.models()
        for p in profiles.values():
            self.assertEqual(
                next(n for n in p["s"]["nodes"] if n["id"] == "tyne")["supply"][1], 70
            )
        self.assertEqual(
            self.db.execute(
                "SELECT reference,modelled FROM reconciliation WHERE place='tyne'"
            ).fetchone(),
            (125, 70),
        )

    def test_invalid_facts(self):
        for bad in [
            {"unit": "t"},
            {"source": "absent"},
            {"from": "1911-02-29"},
            {"low": 71},
            {"place": "unknown"},
            {"amount": -1},
        ]:
            self.spec["controls"] = [{**self.control, **bad}]
            with (
                self.subTest(bad=bad),
                self.assertRaises((ValueError, sqlite3.IntegrityError)),
            ):
                self.models()
        self.spec["controls"] = []
        self.spec["overrides"] = [self.control]
        with self.assertRaises(ValueError):
            self.models()

    def test_overlap_rejected(self):
        self.spec["profiles"][1]["pools"] = ["RUS", "volga"]
        with self.assertRaisesRegex(ValueError, "Overlapping"):
            self.models()

    def test_heterogeneous_recipes_rejected(self):
        next(n for n in self.raw["nodes"] if n["id"] == "kzn")["plants"][0]["inputs"][
            1
        ] = 0.22
        with self.assertRaisesRegex(ValueError, "distinct technologies"):
            self.models()

    def test_unknown_not_coerced_to_zero(self):
        self.raw["nodes"][0]["supply"][0] = None
        with self.assertRaises(ValueError):
            self.models()
