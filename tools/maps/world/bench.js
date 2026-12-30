"use strict";
const { compile } = require("./flow");
const bundle = require("../../../build/maps/world/networks.json");
const profile = process.argv[4] ?? "nodes";
if (!Object.hasOwn(bundle.profiles, profile)) throw Error("Unknown profile");
const data = bundle.profiles[profile].s ?? bundle.s;
const copies = Number(process.argv[2] || 1),
  count = Number(process.argv[3] || 31);
if (![copies, count].every((v) => Number.isSafeInteger(v) && v > 0))
  throw Error("Expected positive integers");
// Disjoint copies measure more work, not more network interdependence.
const s = { ...data, nodes: [], routes: [] };
for (let i = 0; i < copies; i++) {
  const id = (v) => i + "-" + v;
  for (const n of data.nodes) s.nodes.push({ ...n, id: id(n.id) });
  for (const e of data.routes)
    s.routes.push({ ...e, id: id(e.id), start: id(e.start), end: id(e.end) });
}
const m = compile(s),
  times = [];
let checksum = 0;
for (let i = -4; i < count; i++) {
  const q = {
    kind: "supply",
    id: "0-tyne",
    item: 1,
    from: 50,
    to: 230,
    factor: Math.abs(i % 11) / 10,
  };
  const t = performance.now();
  const r = m.run([q], false);
  const ms = performance.now() - t;
  if (i >= 0) {
    times.push(ms);
    checksum += r.tkm;
  }
}
times.sort((a, b) => a - b);
const percentile = (p) => +times[Math.ceil(p * count) - 1].toFixed(2);
console.log({
  profile,
  node: process.version,
  nodes: m.N,
  routes: m.E,
  days: m.D,
  goods: m.G,
  count,
  medianMs: percentile(0.5),
  p95Ms: percentile(0.95),
  maxRSSMiB: +(process.resourceUsage().maxRSS / 1024).toFixed(1),
  checksum,
});
