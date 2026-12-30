"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Clock = require("../clock/clock");
const Ports = require("./ports");

const spec = { id:"call", port:"B", count:100, departed:0, travel:60, wait:30, service:40,
  capacity:12, unload:{ product:"grain", tonnes:12 }, load:{ product:"coal", tonnes:8 },
  reserved:825 };

test("travel, waiting and handling have distinct durations and one exchange at exit", () => {
  const visit = Ports.visit(spec);
  assert.deepEqual([visit.arrival,visit.ready,visit.departure], [60,90,130]);
  for (const t of [0,59,60,89,90,129,130,131,1500]) {
    const s = visit.at(t);
    assert.equal(s.present, t >= 60 && t < 130 ? 100 : 0);
    assert.equal(s.arrivals - s.departures, s.present);
    assert.equal(s.unloaded + s.inboundAboard, 1200);
    assert.equal(s.loaded + s.outboundAshore, 825);
    assert.equal(s.loaded, t < 130 ? 0 : 800);
    assert.equal(s.unloaded, t < 130 ? 0 : 1200);
    assert.deepEqual(visit.at(t), s);
  }
  const extended = Ports.visit({ ...spec, wait:90 });
  assert.equal(extended.arrival, visit.arrival);
  assert.equal(extended.departure, visit.departure + 60);
  assert.throws(() => Ports.visit({ ...spec, departed:40 }).at(39));
});

test("one cohort equals the sum of separate vessels on both sides of each boundary", () => {
  const bulk = Ports.visit({ ...spec, reserved:800 });
  const units = Array.from({ length:100 }, (_,i) =>
    Ports.visit({ ...spec, id:String(i), count:1, reserved:8 }));
  for (const t of [0,59,60,89,90,129,130,10000]) {
    const total = bulk.at(t);
    for (const field of Object.keys(total))
      assert.equal(units.reduce((a,v) => a + v.at(t)[field],0), total[field]);
  }
});

test("registration offset cannot move a visit or make cargo available early", () => {
  const call = Ports.visit(spec);
  for (const phase of [12,60,120,1000]) {
    const clock = Clock.create(0), entries = [];
    Ports.schedule({ clock, port:"B", phase, calls:[call], register:x => entries.push(x) });
    const due = phase < 60 ? 1440 + phase : phase;
    clock.advanceTo(due-1);
    assert.deepEqual(entries, []);
    clock.advanceTo(due);
    assert.deepEqual(entries, [{ id:"B", at:due, count:100, groups:1 }]);
    assert.equal(call.at(129).loaded, 0);
    assert.equal(call.at(130).loaded, 800);
    assert.equal(call.at(due).present, due < 130 ? 100 : 0);
    clock.advanceTo(9000);
    assert.equal(clock.count(), 1);
    assert.equal(clock.pending(), 0);
  }
});

test("arrivals in (previous cutoff, cutoff] share a port alarm, empty dates have none", () => {
  const clock = Clock.create(0), entries = [];
  const calls = [101,100,60,100+4*1440].map((travel,i) =>
    Ports.visit({ ...spec, id:String(i), travel }));
  Ports.schedule({ clock, port:"B", phase:100, calls, register:x => entries.push(x) });
  assert.equal(clock.pending(), 1);
  clock.advanceTo(10000);
  assert.deepEqual(entries.map(row => [row.at,row.count,row.groups]),
    [[100,200,2],[1540,100,1],[5860,100,1]]);
  assert.equal(clock.count(), 3);
  assert.equal(clock.pending(), 0);
});

test("600 ports, 60000 vessels: flatten the peak while retaining daily totals", () => {
  for (const [slots,peak] of [[1,600],[24,25],[96,7],[288,3],[1440,1]]) {
    const s = Ports.run({ slots });
    assert.equal(s.groups, 600);
    assert.equal(s.peakTogether, 600);
    assert.equal(s.peakSpread, peak);
    assert.equal(s.load.reduce((a,b) => a+b,0), 600);
    assert.deepEqual([s.ships,s.arrivals,s.departures,s.registered], [60000,60000,60000,60000]);
    assert.deepEqual([s.unloaded,s.loaded], [720000,480000]);
  }
});

test("more ports than minute offsets and more vessels per group", () => {
  const s = Ports.run({ ports:3000, perPort:200, slots:1440 });
  assert.equal(s.peakSpread, 3);
  assert.equal(s.registered, 600000);
  assert.equal(s.groups, 3000);
  assert.equal(s.load.length, 1440);
  assert.ok(s.load.every(x => x === 2 || x === 3));
});

test("insufficient reserved goods, unsafe times and duplicate entries are rejected", () => {
  for (const bad of [{ count:0 },{ wait:-1 },{ capacity:11 },{ reserved:799 },
    { travel:1.5 },{ service:Number.MAX_SAFE_INTEGER }])
    assert.throws(() => Ports.visit({ ...spec, ...bad }));
  for (const args of [[0,0,24],[2,2,24],[0,2,0],[0,2,1441]])
    assert.throws(() => Ports.phaseFor(...args));
  const call = Ports.visit(spec);
  const clock = Clock.create(0);
  for (const [port,calls] of [["B",[call,call]],["C",[call]]])
    assert.throws(() => Ports.schedule({ clock, port, phase:10, calls, register() {} }));
  assert.equal(clock.pending(), 0);
});
