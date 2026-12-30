"""Atlas input contracts and integration checks / Проверки исходников и сборки."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from tools import build


class AtlasTests(unittest.TestCase):
    def test_bilingual_inputs(self):
        md = build.SOURCE.with_suffix(".md").read_text(encoding="utf-8")
        for sheet in build.SHEETS:
            for lang in build.LANGS:
                self.assertEqual(len(build.captions(md, sheet, lang)), 4)
        with self.assertRaises(ValueError):
            build.captions(md.replace("## world.ru", "## removed"), "world", "ru")
        with self.assertRaises(ValueError):
            build.captions(md + md, "world", "ru")

    def test_special_characters(self):
        self.assertEqual(build.tex(r"50% & X_1 {#} \input"),
                         r"50\% \& X\_1 \{\#\} \textbackslash{}input")

    def test_unique_units(self):
        rows = build.rows(build.SOURCE.with_suffix(".csv"))
        groups, owners = build.catalogue(rows)
        self.assertEqual(len(owners), 241)
        self.assertEqual(owners["KOR"], "JP")
        self.assertEqual(owners["LBY"], "OT")
        self.assertEqual(owners["MNG"], "CN")
        self.assertIn("RU", groups)
        with self.assertRaises(ValueError):
            build.catalogue(rows + [dict(rows[0], id="copy")])
        with self.assertRaises(ValueError):
            build.catalogue([dict(rows[0], color="invalid")])

    def test_offline_missing_and_modified_base(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "base.json"
            with self.assertRaisesRegex(ValueError, "Missing offline"):
                build.basemap(path, True)
            path.write_bytes(b"{}")
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                build.basemap(path, True)
            self.assertEqual(path.read_bytes(), b"{}")

    def test_unsupported_target(self):
        for option in (["--year", "1912"], ["--lang", "../../en"]):
            result = subprocess.run([sys.executable, build.__file__, "atlas", *option],
                                    capture_output=True)
            self.assertEqual(result.returncode, 2)

    @unittest.skipUnless(build.CACHE.exists(), "Run the atlas build for geographic checks")
    def test_snapshot(self):
        from shapely.geometry import shape, Point
        groups, owners = build.catalogue(build.rows(build.SOURCE.with_suffix(".csv")))
        config = json.loads(build.SOURCE.with_suffix(".json").read_text(encoding="utf-8"))
        features = build.basemap(build.CACHE, True)
        with self.assertRaisesRegex(ValueError, "Base units"):
            build.territories(features[:-1], config, groups, owners)
        data = build.territories(features, config, groups, owners)
        areas = {f["id"]: shape(f["geometry"]) for f in data["features"]}
        self.assertEqual(data["date"], "1911-01-01")
        for x, y, expected in [(21.01, 52.23, "RU"), (19.94, 50.06, "AH"),
                               (18.64, 54.35, "DE"), (7.75, 48.57, "DE"),
                               (24.03, 49.84, "AH"), (27.83, 43.57, "BGR"),
                               (22.94, 40.64, "OT"), (126.98, 37.56, "JP"),
                               (106.9, 47.9, "CN"), (13.19, 32.87, "OT")]:
            self.assertEqual([k for k, g in areas.items() if g.covers(Point(x, y))],
                             [expected], (x, y))


if __name__ == "__main__":
    unittest.main()
