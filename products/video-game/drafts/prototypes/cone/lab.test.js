"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Clock = require("../clock/clock");
const { create, run } = require("./lab");
const Observation = require("./observation");

test("line available or undelivered: one daily job, zero individual checks", () => {
  for (const mode of ["idle","blocked"]) {
    const clock = Clock.create(600);
    const trial = create({ mode, clock });
    for (let t = 600; t < 1080; t++) {
      clock.advanceTo(t);
      assert.equal(trial.player().last, null);
      assert.deepEqual(trial.inspect().checks, []);
      assert.equal(trial.inspect().next, null);
    }
    assert.equal(clock.count(), 0);
    assert.equal(clock.pending(), 1);
    clock.advanceTo(1080);
    assert.equal(clock.count(), 1);
    assert.equal(clock.pending(), 0);
    assert.equal(trial.inspect().examined, 0);
    assert.equal(trial.inspect().daily, 1);
    assert.equal(trial.player().last, null);
  }
});

test("one delivered request adds exactly one local sample, independently of receipt", () => {
  const clock = Clock.create(600), trial = create({ clock });
  const expected = [[600,null,0],[602,620,0],[617,620,0],[619,620,0],[620,null,1],[626,null,1],
    [627,null,1],[647,null,1],[1080,null,1]];
  for (const [at,next,n] of expected) {
    clock.advanceTo(at);
    const engine = trial.inspect();
    assert.equal(engine.next, next);
    assert.equal(engine.examined, n);
    assert.deepEqual(engine.checks, n ? [{ at: 620, value: true }] : []);
    assert.deepEqual(trial.player().last, at < 627 ? null : { asOf:620, value:true, heard:627 });
  }
  assert.equal(clock.count(), 4); // delivery, sample, return, daily close
  assert.deepEqual(Object.keys(trial.player()).sort(), ["at","last","report"]);
});

test("bounded watch checks one predicate ten times, resolves only one voyage", () => {
  const result = run({ mode:"watch", at:1080 });
  assert.equal(result.examined, 1);
  assert.equal(result.next, null);
  assert.deepEqual(result.checks.map(x => x.at), [610,615,620,625,630,635,640,645,650,655]);
  assert.deepEqual(result.checks.map(x => x.value), [false,false,true,true,true,true,true,true,false,false]);
  assert.deepEqual(run({ mode:"watch", at:652 }).last, { asOf:645, value:true, heard:652 });
  assert.deepEqual(result.last, { asOf:655, value:false, heard:662 });
  assert.deepEqual(result.checks[2], run().checks[0]);
});

test("neither cadence nor missing reply changes the cohort", () => {
  for (const seed of [1,3,40]) {
    for (const mode of ["idle","blocked","call","cut","watch"]) {
      const result = run({ mode, seed, at:1080 });
      assert.deepEqual(result.balance, { arrivals:330, departures:330, atClose:0, group:1000 });
      assert.equal(result.daily, 1);
      assert.equal(run({ mode, seed, at:1079 }).balance, null);
      assert.equal(result.checks.length, { idle:0, blocked:0, call:1, cut:1, watch:10 }[mode]);
      if (mode === "cut") assert.equal(result.last, null);
    }
  }
});

test("a delayed voyage and a loss cannot be distinguished by this clerk", () => {
  for (const mode of ["call","watch","cut"]) {
    for (const at of [600,602,620,627,655,662,1080]) {
      assert.deepEqual(run({ mode, at, seed:3 }), run({ mode, at, seed:40 }));
    }
  }
  assert.equal(run({ seed:3 }).last.value, false);
  assert.equal(run({ seed:1, at:626 }).report, run({ seed:40, at:626 }).report);
  assert.equal(run({ mode:"cut", at:637 }).report, run({ mode:"blocked", at:637 }).report);
});

const address = { place:"warehouse", feature:"stockPositive", id:"grain" };
test("overlapping orders share a dated calculation and fall back to the slower order", () => {
  const clock = Clock.create(0);
  let opened = 0, closed = 0;
  const times = [], a = [], b = [];
  const scheduler = Observation.create({ clock, open(key) {
    assert.deepEqual(key, address);
    opened++;
    return { read(t) { times.push(t); return true; }, close() { closed++; } };
  } });
  scheduler.request(address, {at:10, every:10, until:31}, x => a.push(x));
  const stop = scheduler.request(address, {at:5, every:5, until:50}, x => b.push(x));
  assert.equal(clock.pending(), 1);
  assert.equal(opened, 0);
  clock.advanceTo(10);
  assert.equal(a[0], b[1]);
  assert.equal(scheduler.next(address), 15);
  assert.equal(stop(), true);
  assert.equal(stop(), false);
  assert.equal(scheduler.next(address), 20);
  clock.advanceTo(10000);
  assert.deepEqual(times, [5,10,20,30]);
  assert.equal(opened, 1);
  assert.equal(closed, 1);
  assert.equal(clock.pending(), 0);
  assert.equal(scheduler.next(address), null);
});

test("distinct properties stay independent, abandoned work never opens, schedules are finite", () => {
  const clock = Clock.create(0), reads = [];
  const scheduler = Observation.create({ clock, open(key) {
    reads.push(key.feature);
    return { read: () => true };
  } });
  const ask = plan => scheduler.request(address, plan, () => {});
  for (const plan of [{at:0}, {at:2, every:1}, {at:2, until:3},
    {at:1, every:0, until:3}, {at:1, every:2, until:1}]) assert.throws(() => ask(plan));
  ask({at:1, every:1, until:1000000})();
  assert.equal(clock.pending(), 0);
  ask({at:5});
  scheduler.request({ ...address, feature:"reserved" }, {at:5}, () => {});
  clock.advanceTo(10);
  assert.deepEqual(reads, ["stockPositive","reserved"]);
  assert.equal(clock.pending(), 0);
});
