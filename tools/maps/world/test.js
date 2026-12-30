"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path"),
  fs = require("node:fs"),
  os = require("node:os");
const { once } = require("node:events");
const s = require("../../../world/economy/drafts/resources-and-supply/flow-example.json");
const { compile } = require("./flow");
const m = compile(s);
const q = { kind: "supply", id: "tyne", item: 1, from: 50, to: 230, factor: 0 };
const a = m.run(),
  b = m.run([q]);
const sum = (a) => a.reduce((x, v) => x + v, 0);
const same = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + " vs " + y);
test("determinism, neutral edits and overlapping factors", () => {
  assert.deepEqual(m.run([{ ...q, factor: 1 }]), a);
  assert.deepEqual(
    m.run(
      [
        { ...q, factor: 0.5 },
        { ...q, factor: 0.5 },
      ],
      false,
    ),
    m.run([{ ...q, factor: 0.25 }], false),
  );
  assert.deepEqual(b.stats, m.run([q], false).stats);
  assert.deepEqual(m.run(), a);
});
test("a coal shock affects downstream output, never the past", () => {
  assert.deepEqual(
    b.daily.stock.slice(0, 50 * m.K),
    a.daily.stock.slice(0, 50 * m.K),
  );
  same(a.stats.feed[1] - b.stats.feed[1], 181 * 125);
  assert.ok(sum(b.gaps) > sum(a.gaps) && sum(b.machines) < sum(a.machines));
  assert.ok(
    b.stats.lost.slice(m.G).some((v, i) => v > a.stats.lost[m.G + i] + 0.01),
  );
});
test("tonnes and fuel reconcile, including year-end cargo", () => {
  for (const r of [a, b]) {
    assert.ok(r.worst < 1e-6 && r.daily.stock.every((v) => v >= 0));
    same(sum(r.fuel), sum(r.stats.burn));
    same(sum(r.out) - sum(r.delivered), sum(r.stats.transit));
    same(sum(r.stats.used) + sum(r.gaps), sum(r.stats.need));
    for (let i = 0; i < m.E; i++) {
      const e = s.routes[i];
      same((r.freight[i] * e.kgTkm * e.km) / 1000, r.fuel[i]);
      for (let t = 0; t < m.D; t++) {
        const mo = new Date(Date.UTC(1911, 0, t + 1)).getUTCMonth();
        assert.ok(
          r.daily.sent[t * m.E + i] <= e.capacity * e.season[mo] + 1e-6,
        );
        same(
          r.daily.received[t * m.E + i],
          t >= e.days ? r.daily.sent[(t - e.days) * m.E + i] : 0,
        );
      }
    }
  }
});
test("closures affect dispatch, never cargo already underway", () => {
  const e = s.routes[0],
    r = m.run([{ ...q, kind: "route", id: e.id, from: 1, to: 364 }]);
  assert.ok(a.freight[0] > 0);
  same(r.freight[0], a.daily.sent[0]);
  same(r.daily.received[e.days * m.E], a.daily.sent[0]);
  const closed = m.run([
    { ...q, kind: "handling", id: e.start, from: 0, to: 364 },
  ]);
  same(closed.freight[0], 0);
});
test("zero fuel intensity allows freight without coal", () => {
  const nodes = structuredClone(s.nodes.slice(0, 2));
  for (const n of nodes) {
    n.initial = n.supply = n.target = n.demand = [0, 0, 0, 0, 0];
    n.plants = [];
  }
  nodes[0].initial = [10, 0, 0, 0, 0];
  nodes[1].target = [12, 0, 0, 0, 0];
  const edge = {
    ...s.routes[0],
    start: nodes[0].id,
    end: nodes[1].id,
    goods: [0],
    kgTkm: 0,
    capacity: 10,
    season: Array(12).fill(1),
  };
  same(compile({ ...s, nodes, routes: [edge] }).run().freight[0], 10);
});
test("bad inputs are rejected", () => {
  for (const patch of [
    { id: "missing" },
    { item: -1 },
    { kind: "unknown" },
    { from: 231 },
    { to: 365 },
    { factor: Infinity },
    { factor: -1 },
  ]) {
    assert.throws(() => m.run([{ ...q, ...patch }]));
  }
  assert.throws(() =>
    m.run([
      { ...q, factor: 3 },
      { ...q, factor: 2 },
    ]),
  );
  assert.throws(() => compile({ ...s, routes: [{ ...s.routes[0], days: 0 }] }));
});
test("portable build and local API agree, stored balances survive restart", async () => {
  const folder = path.resolve(__dirname, "../../../build/maps/world");
  const html = fs.readFileSync(path.join(folder, "world.html"), "utf8");
  assert.ok(
    html.includes(fs.readFileSync(path.join(__dirname, "flow.js"), "utf8")),
  );
  const { serve } = require(path.join(folder, "server.cjs"));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flow-"));
  const file = path.join(dir, "db.sqlite");
  let server;
  async function start() {
    server = serve(file, 0, html);
    await once(server, "listening");
    return "http://127.0.0.1:" + server.address().port + "/api/";
  }
  async function stop() {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    let url = await start();
    const send = (endpoint, changes = [q]) =>
      fetch(url + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changes, label: "Example" }),
      });
    const raw = await (await send("run")).json();
    const expected = compile(bundle.s).run([q], false);
    assert.deepEqual(
      raw,
      JSON.parse(
        JSON.stringify(expected, (_, v) =>
          v instanceof Float64Array ? Array.from(v) : v,
        ),
      ),
    );
    assert.equal((await send("save", [{ ...q, id: "" }])).status, 400);
    assert.equal((await send("save")).status, 201);
    const plan = bundle.profiles.mixed;
    const saved = await send("save?profile=mixed");
    assert.equal(saved.status, 201);
    assert.equal((await send("run?profile=unknown")).status, 400);
    assert.equal(
      (
        await send("run?profile=mixed", [
          { ...q, kind: "route", id: "kzn-nng" },
        ])
      ).status,
      400,
    );
    const result = await (await send("run?profile=mixed")).json();
    same(sum(result.gaps), sum(compile(plan.s).run([q], false).gaps));
    await stop();
    url = await start();
    const entries = await (await fetch(url + "history")).json();
    const other = await (await fetch(url + "history?profile=mixed")).json();
    assert.equal(other.length, 1);
    assert.equal(other[0].version, plan.version);
    assert.notEqual(other[0].version, entries[0].version);
    assert.equal(entries.length, 1);
    assert.deepEqual(entries[0].changes, [q]);
    const db = new (require("node:sqlite").DatabaseSync)(file, {
      readOnly: true,
    });
    try {
      const row = db
        .prepare(
          "SELECT count(*) AS n,sum(unmet_t) AS lost FROM balances WHERE scenario=1",
        )
        .get();
      assert.equal(row.n, m.K);
      same(row.lost, sum(expected.gaps));
    } finally {
      db.close();
    }
  } finally {
    if (server?.listening) await stop();
    fs.rmSync(dir, { recursive: true });
  }
});
const accounts = require("./accounts");
const bundle = JSON.parse(
  fs
    .readFileSync(
      path.resolve(__dirname, "../../../build/maps/world/world.html"),
      "utf8",
    )
    .split('<script type="application/json" id="source">')[1]
    .split("</script>")[0],
);
test("annual perimeter uses arrivals and departures across its boundary only", () => {
  assert.deepEqual(bundle, require("../../../build/maps/world/networks.json"));
  for (const profile of Object.values(bundle.profiles)) {
    const data = profile.s ?? bundle.s,
      model = compile(data);
    const result = model.run([q], false);
    const world = accounts.balances(
      data,
      model,
      result,
      data.nodes.map((n, i) => i),
    );
    for (const [k, row] of world.entries()) {
      same(row.imports, 0);
      same(row.exports, 0);
      same(row.error, 0);
      same(
        row.internalTransit,
        sum(result.stats.transit.filter((v, j) => j % model.G === k)),
      );
    }
    for (const indices of Object.values(model.groups)) {
      const rows = accounts.balances(data, model, result, indices);
      for (const row of rows) same(row.error, 0);
    }
    const months = accounts.monthly(data.start, model.run([], false), result);
    assert.equal(months.length, 12);
    same(sum(months.map((row) => row[2])), sum(result.gaps));
    same(sum(months.map((row) => row[5])), sum(result.machines));
  }
});
test("pooling is a new calculation and internal route closures cannot leak through", () => {
  const mixed = compile(bundle.profiles.mixed.s),
    coarse = compile(bundle.profiles.territories.s);
  assert.throws(() =>
    mixed.run([{ ...q, kind: "route", id: "kzn-nng" }], false),
  );
  assert.throws(() => coarse.run([{ ...q, id: "odessa" }], false));
  const impact = (m) =>
    sum(m.run([q], false).gaps) - sum(m.run([], false).gaps);
  const detailed = compile(bundle.s);
  if (JSON.stringify(bundle.s) === JSON.stringify(s)) {
    same(impact(mixed), impact(detailed));
    assert.ok(Math.abs(impact(coarse) - impact(detailed)) > 1);
  } else {
    for (const mode of [mixed, coarse, detailed])
      assert.ok(Number.isFinite(impact(mode)));
  }
});
test("coke shortage propagates through local intermediate inventories", () => {
  for (const profile of Object.values(bundle.profiles)) {
    const data = profile.s ?? bundle.s,
      solver = compile(data);
    const coke = profile.items.indexOf("coke"),
      i = solver.ids.get("ruhr");
    const closed = {
      ...q,
      kind: "plant",
      id: "ruhr",
      from: 0,
      to: 364,
      item: 6,
    };
    if (coke === -1) {
      assert.throws(() => solver.run([closed], false));
      continue;
    }
    assert.equal(coke, closed.item);
    const a = solver.run([], false),
      b = solver.run([closed], false);
    for (const code of ["coke", "pig", "steel"]) {
      const offset = i * solver.G + profile.items.indexOf(code);
      assert.ok(a.stats.output[offset] > 0);
      same(b.stats.output[offset], 0);
    }
    assert.ok(sum(b.machines) < sum(a.machines));
    same(b.worst, 0);
  }
});
