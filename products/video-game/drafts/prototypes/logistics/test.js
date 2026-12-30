const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("./engine.js"),
  demo = require("./volga.json");
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " <> " + b);
function pair() {
  const s = structuredClone(demo);
  s.days = 12;
  s.calendar = [];
  s.nodes = s.nodes.slice(0, 2);
  for (const n of s.nodes)
    Object.assign(n, {
      stock: {},
      target: {},
      supply: {},
      demand: {},
      handling: 500,
      recipes: [],
    });
  s.nodes[0].stock = { grain: 200, coal: 20 };
  s.nodes[1].target = { grain: 200 };
  s.edges = [
    {
      ...s.edges[0],
      end: "che",
      via: [],
      km: 100,
      kmDay: 100,
      vehicles: 1,
      payload: 10,
      goods: ["grain"],
      emptyKgKm: 1,
      loadKgTkm: 0.1,
    },
  ];
  return s;
}
test("loaded leg, empty return, cargo arrival, ton-km, cost and turnaround", () => {
  const r = L.run(pair()),
    d = r.rows;
  near(r.model.lines[0].cycle, 3);
  near(d[0].sent, 10);
  near(d[0].fuel.coal, 0.3);
  near(d[0].tkm, 1000);
  near(d[0].cost, 12);
  near(d[0].inTransit, 10);
  near(d[1].arrived, 0);
  near(d[2].arrived, 10);
  near(d[2].sent, 0);
  near(d[3].sent, 10);
  near(r.stats.sent, r.stats.arrived + r.stats.inTransit);
});
test("inverse fleet and insufficient delivery window", () => {
  const e = L.compile(pair()).lines[0],
    p = L.plan(e, 0, 45, 6);
  assert.equal(p.fleet, 3);
  assert.equal(p.trips, 5);
  near(p.fuel, 1.45);
  near(p.possible, 20);
  assert.equal(L.plan(e, 0, 1, 2).fleet, null);
  assert.equal(L.plan(e, 0, 0, 2).fleet, 0);
});
test("navigation must cover return and reopen at exclusive date", () => {
  const s = pair();
  s.events.push({
    edge: "volga",
    start: "1941-01-03",
    end: "1941-01-05",
    factor: 0,
    name: "ice",
  });
  const r = L.run(s);
  near(r.rows[0].sent, 0);
  near(r.rows[3].sent, 0);
  near(r.rows[4].sent, 10);
  assert.equal(L.plan(r.model.lines[0], 0, 10, 6).fleet, null);
});
test("calendar wrapping, leap day and partial loads", () => {
  const s = pair();
  s.start = "1940-02-28";
  s.calendar = [
    {
      mode: "river",
      start: "11-01",
      end: "03-01",
      factor: 0.25,
      name: "winter",
    },
  ];
  const r = L.run(s);
  assert.equal(r.rows[1].date, "1940-02-29");
  near(r.rows[0].sent, 2.5);
  near(r.rows[3].sent, 10);
});
test("same fuel stock cannot be both shipped and burned", () => {
  const s = pair();
  s.edges[0].goods = ["coal"];
  s.nodes[0].stock.coal = 5;
  s.nodes[1].target = { coal: 30 };
  const r = L.run(s);
  near(r.stats.sent + r.stats.fuel.coal, 5);
  near(r.stats.residual, 0);
  s.nodes[0].stock.coal = 0.1;
  near(L.run(s).stats.sent, 0);
});
test("two arriving services share a terminal reservation", () => {
  const s = pair();
  s.edges.push({ ...s.edges[0], id: "other" });
  s.nodes[1].handling = 13;
  const r = L.run(s);
  near(r.rows[0].sent, 13);
  near(r.rows[2].arrived, 13);
  s.nodes[0].handling = 7;
  near(L.run(s).rows[0].sent, 7);
});
test("in-transit goods count towards restocking and remain in balance", () => {
  const s = pair();
  s.days = 2;
  s.nodes[1].target.grain = 6;
  s.edges.push({ ...s.edges[0], id: "duplicate" });
  const r = L.run(s);
  near(r.stats.sent, 6);
  near(r.stats.arrived, 0);
  near(r.stats.inTransit, 6);
});
test("production is limited by the scarcest input", () => {
  const s = pair();
  s.days = 1;
  s.nodes[0].recipes = [
    {
      id: "plant",
      inputs: { coal: 4, grain: 1 },
      outputs: { goods: 2 },
      rate: 15,
    },
  ];
  const r = L.run(s);
  near(r.stats.outputs.goods, 10);
  near(r.stats.sent, 0);
});
test("reject invalid inputs", () => {
  for (const patch of [
    { vehicles: 1.5 },
    { kmDay: 0 },
    { end: "ghost" },
    { goods: ["coal", "coal"] },
    { emptyKgKm: -1 },
    { payload: NaN },
  ]) {
    const s = pair();
    Object.assign(s.edges[0], patch);
    assert.throws(() => L.run(s));
  }
  assert.throws(() => L.day("1941-02-29"));
});
test("station closure, network sizing and independent scenario reruns", () => {
  const s = structuredClone(demo),
    r = L.run(s),
    size = [...L.sizeFleet(s, "volga", 90, 4)];
  assert.equal(size.at(-1).fleet, 2);
  assert.ok(size.at(-1).meets);
  assert.equal(s.edges[0].vehicles, 4);
  const x = L.layers(r, 48);
  assert.equal(x.transport.features.length, 11);
  assert.equal(x.places.features.length, 5);
  for (const e of s.edges) if (e.mode === "river") e.vehicles = 0;
  const dry = L.run(s);
  assert.ok(
    dry.stats.met < r.stats.met &&
      dry.stats.outputs.goods < r.stats.outputs.goods,
  );
  for (const report of [r, dry]) {
    near(report.stats.residual, 0);
    for (const row of report.rows)
      for (const e of report.model.lines) {
        const a = row.edges[e.id];
        assert.ok(a.sent <= a.available + 1e-6 && a.trips <= a.free);
      }
  }
  assert.deepEqual(L.run(demo).stats, r.stats);
});

test("fuel ceiling and inverse deadline include outbound time and terminal work", () => {
  const e = L.compile(pair()).lines[0];
  near(L.plan(e, 0, 20, 6, 0.55).funded, 15);
  assert.equal(L.minimumDays(e, 0, 20), 6);
  assert.equal(L.minimumDays(e, 0, 50), null);
});
