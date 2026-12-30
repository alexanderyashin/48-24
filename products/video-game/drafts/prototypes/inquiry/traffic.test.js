"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Slots = require("./slots");
const Traffic = require("./traffic");

const DAY = 1440;
const route = (rank, anchor, berth = "A", service = 20) =>
  ({ id: "V" + rank, rank, anchor, berth, service });

test("resolve only a relevant window of one berth, then restore the exact bins", () => {
  const routes = [route(0, 0), route(1, 5150, "B"), route(2, 9500),
    route(3, 5140), route(4, 5150), route(5, 5151)];
  const graph = Traffic.create({ routes, fixed: [{ rank: 4, days: 5 }] });
  assert.equal(graph.stats().computed, 0);
  const scope = graph.open("V4");
  assert.deepEqual(scope.dependencies(), ["V4"]);
  assert.deepEqual(graph.stats().remaining, [329,330,330,10]);
  const result = scope.observe(5 * DAY + 5155);
  assert.deepEqual(scope.dependencies(), ["V4","V3"]);
  assert.equal(graph.stats().pooled, 998);
  assert.equal(scope.observe(5 * DAY + 5155), result);
  assert.throws(() => scope.observe(5 * DAY + 5156));
  assert.equal(scope.close(), true);
  assert.equal(scope.close(), false);
  assert.throws(() => scope.observe(5 * DAY + 5155));
  assert.deepEqual(graph.stats().remaining, [330,330,330,10]);
  const retry = graph.open("V4");
  assert.deepEqual(retry.observe(5 * DAY + 5155), result);
  retry.close();
});

test("no berth lookup before reaching the port, even with possible competition", () => {
  const graph = Traffic.create({ routes: [route(16, 605), route(17, 605)] });
  const a = graph.open("V16");
  assert.deepEqual(a.observe(6 * DAY + 604), { asOf: 6 * DAY + 604, value: false });
  assert.deepEqual(a.dependencies(), ["V16"]);
  a.close();
  assert.equal(graph.stats().computed, 1);
});

test("a queue can depend transitively on an already departed vessel", () => {
  const routes = [route(1, 100), route(2, 105), route(3, 130)];
  const graph = Traffic.create({ routes, fixed: routes.map(({rank}) => ({ rank, days: 5 })) });
  const x = graph.open("V3");
  assert.equal(x.observe(5 * DAY + 135).value, false); // V1 [100,120), V2 [120,140)
  assert.deepEqual(x.dependencies(), ["V3","V1","V2"]);
  const y = graph.open("V2");
  assert.equal(y.observe(5 * DAY + 135).value, true);
  assert.equal(graph.stats().active, 3);
  assert.deepEqual(graph.stats().remaining, [327,330,330,10]);
  x.close();
  assert.equal(graph.stats().active, 2);
  y.close();
  assert.equal(graph.stats().active, 0);
  const z = graph.open("V3");
  assert.equal(z.observe(5 * DAY + 140).value, true);
  z.close();
});

test("one rank has one owner even across overlapping probes and simultaneous arrivals", () => {
  const graph = Traffic.create({ routes: [route(2, 100), route(1, 100)],
    fixed: [{ rank: 1, days: 5 }, { rank: 2, days: 5 }] });
  const a = graph.open("V1"), b = graph.open("V1");
  assert.equal(a.observe(5 * DAY + 100).value, true);
  assert.deepEqual(a.dependencies(), ["V1"]);
  assert.equal(b.observe(5 * DAY + 120).value, false);
  assert.equal(graph.stats().active, 1);
  a.close();
  assert.equal(graph.stats().active, 1);
  b.close();
  assert.equal(graph.stats().pooled, 1000);
  assert.throws(() => graph.open("unknown"));
  assert.throws(() => Traffic.create({ routes: [route(1,0),route(1,100)] }));
  assert.throws(() => Traffic.create({ routes: [route(1,0),{ ...route(1,3), id: "other" }] }));
});

test("targeted resolution matches a full FIFO replay for 200 fleets in reverse query order", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const slots = Slots.create({ seed });
    const routes = Array.from({ length: 40 }, (_, rank) =>
      route(rank, (rank * 73 + seed * 31) % 500, rank % 3 ? "A" : "B", 8 + rank % 28));
    const graph = Traffic.create({ routes, seed });
    const full = routes.filter(r => slots.days(r.rank) !== null)
      .map(r => ({ ...r, arrival: r.anchor + DAY * slots.days(r.rank) }))
      .sort((a,b) => a.arrival - b.arrival || a.rank - b.rank);
    const free = new Map();
    for (const r of full) {
      r.start = Math.max(r.arrival, free.get(r.berth) ?? 0);
      free.set(r.berth, r.end = r.start + r.service);
    }
    for (const r of full.reverse()) {
      for (const at of [r.start - 1, r.start, r.end - 1, r.end]) {
        if (at < 0) continue;
        const scope = graph.open(r.id);
        assert.equal(scope.observe(at).value, r.start <= at && at < r.end);
        scope.close();
      }
    }
    assert.deepEqual(graph.stats().remaining, [330,330,330,10]);
  }
});

test("a loss never occupies a berth or produces an arrival", () => {
  const routes = [route(0, 0), route(1, 10)];
  const graph = Traffic.create({ routes, fixed: [{ rank: 0, days: null }, { rank: 1, days: 5 }] });
  const a = graph.open("V0");
  assert.deepEqual(graph.stats().remaining, [330,330,330,9]);
  assert.deepEqual(a.observe(7 * DAY), { asOf: 7 * DAY, value: false });
  assert.equal(a.explain().state, "lost");
  a.close();
  const b = graph.open("V1");
  assert.equal(b.observe(5 * DAY + 10).value, true);
  b.close();
  assert.deepEqual(graph.stats().remaining, [330,330,330,10]);
});
