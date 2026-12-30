"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("./index");

const windowA = { id: "V17", place: "A→B", feature: "present", from: 60, until: 90, count: 1 };
const query = { place: "A→B", feature: "present", at: 60 };

test("half-open contact windows return detached immutable candidates", () => {
  const x = create(), input = { ...windowA, extra: "private" };
  x.put(input);
  input.from = 61;
  for (const at of [59,60,89,90]) {
    const { rows, examined } = x.match({ ...query, at });
    assert.equal(examined, 1);
    assert.deepEqual(rows, at >= 60 && at < 90 ? [windowA] : []);
  }
  const [row] = x.match(query).rows;
  assert.ok(Object.isFrozen(row));
  assert.throws(() => { row.place = "port"; });
  assert.deepEqual(x.match({ ...query, id: "V17", at: 90 }), { rows: [], examined: 1 });
});

test("rescheduling, moving and removing a key leave no duplicate or stale window", () => {
  const x = create();
  x.put(windowA);
  const updated = { ...windowA, from: 58, count: 3 };
  x.put(updated);
  for (const bad of [{ count: 0 }, { count: 1.5 }, { until: 60 }, { from: -1 }, { until: Infinity },
    { from: 1.5 }, { place: "" }, { feature: " " }, { id: 5 }]) {
    assert.throws(() => x.put({ ...windowA, ...bad }));
  }
  assert.deepEqual(x.match(query), { rows: [updated], examined: 1 });
  const moved = { ...windowA, place: "port B", feature: "berth" };
  x.put(moved);
  assert.deepEqual(x.match(query), { rows: [], examined: 0 });
  assert.deepEqual(x.match({ ...query, id: moved.id }), { rows: [], examined: 0 });
  assert.deepEqual(x.match({ place: moved.place, feature: moved.feature, at: 61 }).rows, [moved]);
  assert.equal(x.remove(moved.id), true);
  assert.equal(x.remove(moved.id), false);
  assert.deepEqual(x.match({ place: moved.place, feature: moved.feature, at: 61 }), { rows: [], examined: 0 });
});

test("place, direction and feature are independent exact keys", () => {
  const x = create();
  const a = { ...windowA, id: "other", place: "A|B", feature: "C" };
  const b = { ...windowA, id: "__proto__", place: "A", feature: "B|C" };
  for (const row of [a,b,windowA]) x.put(row);
  assert.deepEqual(x.match({ place: a.place, feature: a.feature, at: 70 }).rows, [a]);
  assert.deepEqual(x.match({ place: b.place, feature: b.feature, at: 70 }).rows, [b]);
  assert.equal(x.match({ ...query, place: "B→A" }).examined, 0);
  for (const bad of [{ id: null }, { id: "" }, { at: -1 }, { at: 0.1 }, { feature: "" }])
    assert.throws(() => x.match({ ...query, ...bad }));
});

test("inspect one bucket or one named entry regardless of population or elapsed time", () => {
  const x = create();
  for (let i = 0; i < 5000; i++) {
    x.put({ ...windowA, id: "factory" + i, place: "ward" + i });
    x.put({ ...windowA, id: "store" + i, feature: "stock" });
  }
  x.put(windowA);
  const group = { ...windowA, id: "pool", until: Number.MAX_SAFE_INTEGER, count: 1000000 };
  x.put(group);
  assert.deepEqual(x.match({ ...query, at: 9000000 }), { rows: [group], examined: 2 });
  assert.deepEqual(x.match({ ...query, id: "V17" }), { rows: [windowA], examined: 1 });
  assert.deepEqual(x.match({ ...query, id: "V18" }), { rows: [], examined: 0 });
});

test("an observation interval must overlap the candidate for positive time", () => {
  const x = create();
  x.put(windowA);
  const scope = { place: windowA.place, feature: windowA.feature };
  for (const [from, until, overlap] of [
    [0,60,false], [0,61,true], [60,90,true], [65,70,true],
    [89,91,true], [90,100,false], [0,100,true]
  ]) {
    for (const id of [undefined, windowA.id]) {
      const result = x.match({ ...scope, from, until, id });
      assert.deepEqual(result, { rows: overlap ? [windowA] : [], examined: 1 });
    }
  }
  for (const invalid of [{}, { from: 0 }, { until: 1 }, { from: 10, until: 10 },
    { from: 10, until: 1 }, { from: 0, until: 1, at: 0 }]) {
    assert.throws(() => x.match({ ...scope, ...invalid }));
  }
});
