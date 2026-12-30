"use strict";
const fs = require("node:fs"),
  L = require("./engine.js");
const s = JSON.parse(fs.readFileSync(0, "utf8")),
  r = L.run(s),
  day = L.day(process.argv[2]) - r.model.first;
if (!r.rows[day]) throw Error("Snapshot outside scenario");
const layers = L.layers(r, day);
for (const [id, fc] of Object.entries(layers))
  fs.writeFileSync(id + ".geojson", JSON.stringify(fc));
fs.writeFileSync(
  "report.json",
  JSON.stringify({
    version: s.version,
    fixture: s.fixture,
    start: s.start,
    days: s.days,
    scenario: s,
    summary: r.stats,
    daily: r.rows,
  }),
);
console.log(
  s.name,
  r.rows[day].date,
  r.stats.met,
  r.stats.need,
  r.stats.residual,
);
