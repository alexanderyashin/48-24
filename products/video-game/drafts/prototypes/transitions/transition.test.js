"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const T = require("./transition");
const spec = { key:"west/7", owner:"operator", start:0, end:100, count:5, kg:103,
  dwell:4, phase:5, pins:[{ rank:1, at:24, id:"dated-entry" }] };

test("a local window can contain nobody, a named anchor or an anonymous member", () => {
  const d = T.directory();
  d.add("A→B","traffic",spec);
  d.add("B→A","traffic",{ ...spec, key:"east/7" });
  d.add("A→B","goods",{ ...spec, key:"ore" });
  const point = { place:"A→B", feature:"traffic", at:24 };
  const [row] = d.inspect(point,4);
  assert.equal(row.key,spec.key);
  assert.equal(row.examined,1);
  assert.equal(row.result[0].id,"dated-entry");
  assert.deepEqual(d.inspect(point,3)[0].result,{ count:1, kg:21 });
  assert.equal(d.inspect(point,2)[0].result,true);
  assert.equal(d.inspect({ ...point, at:28 },2)[0].result,false);
  assert.deepEqual(d.inspect({ ...point, at:100 },4),[]);
  assert.deepEqual(d.inspect({ ...point, place:"elsewhere" },4),[]);
  assert.equal(d.inspect({ ...point, at:5 },4)[0].result[0].id,null);
  assert.throws(() => d.add("A→B","traffic",spec));
});

test("segmented and overlapping observations preserve identities, counts and total mass", () => {
  const rows = T.open(spec);
  const a = rows.inspect(25,100).result, b = rows.inspect(0,30).result;
  const full = T.open(spec).inspect(0,100).result;
  assert.deepEqual(a[0],b.at(-1));
  assert.deepEqual([...b,...a.slice(1)],full);
  assert.equal(full.reduce((total,x) => total + x.kg,0),103);
  assert.deepEqual(rows.inspect(0,100,3).result,{ count:5, kg:103 });
  assert.throws(() => { a[0].kg = 0; });
  assert.deepEqual(rows.inspect(25,100).result,a);
});

test("a million members need only one candidate for an instant", () => {
  const f = T.open({ ...spec, count:1000000, end:20000000, kg:20000000 });
  assert.equal(f.inspect(19753121,19753122).examined,1);
  assert.equal(f.inspect(0,1).examined,1);
});

test("incompatible evidence is rejected, never silently replaced", () => {
  for (const patch of [{ count:26 },{ start:100 },{ kg:-1 },{ dwell:0 },{ phase:1.2 },
    { pins:[{ rank:1, at:19, id:"outside" }] },{ pins:[...spec.pins,...spec.pins] },
    { pins:[...spec.pins,{ rank:0, at:3, id:"dated-entry" }] }])
    assert.throws(() => T.open({ ...spec,...patch }));
});

test("two simultaneous extractions conserve mass and only valid handles fold once", () => {
  const f = T.open(spec), old = f.totals();
  const a=f.take(1), b=f.take(4);
  assert.equal(f.totals().pooled,62);
  assert.throws(() => f.take(1));
  assert.throws(() => f.fold({...a}));
  f.fold(a);
  f.fold(b);
  assert.deepEqual(f.totals(),old);
  const c=f.take(1);
  assert.throws(() => f.fold(a));
  f.fold(c,"delay");
  assert.deepEqual(f.totals(), { pooled:82, held:0, late:21, count:4, selected:0, deferred:1 });
  assert.throws(() => f.fold(c,"delay"));
  assert.throws(() => f.take(1));
  assert.equal(f.inspect(24,25,4).result[0].id,"dated-entry");
});
