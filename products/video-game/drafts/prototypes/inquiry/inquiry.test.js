"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Clock = require("../clock/clock");
const Inquiry = require("./inquiry");

function trial(options = {}) {
  const clock = Clock.create(600);
  const { phone, inspect } = Inquiry.create({ clock, ...options });
  return { clock, phone, inspect, at(t) { clock.advanceTo(t); return phone.player(); } };
}

test("an available phone, an invalid request and undelivered calls never wake traffic", () => {
  const idle = trial();
  assert.throws(() => idle.phone.call("Б-19", "quay"));
  assert.throws(() => idle.phone.call("Б-17", "constructor"));
  assert.equal(idle.at(1000000).status, "idle");
  assert.equal(idle.clock.count(), 0);
  assert.equal(idle.inspect().computed, 0);
  const x = trial({ outbound: false });
  x.phone.call("Б-17","quay");
  assert.equal(x.at(634).status, "calling");
  assert.equal(x.at(635).status, "timeout");
  assert.equal(x.inspect().computed, 0);
  assert.equal(x.clock.count(), 1);
});

test("inquiry, promise, observation, dispatch and receipt are separate signals", () => {
  const x = trial();
  x.phone.call("Б-17", "quay");
  assert.throws(() => x.phone.call("Б-18", "quay"));
  assert.equal(x.at(601).status, "calling");
  assert.equal(x.inspect().active, 0);
  assert.equal(x.at(602).status, "calling");
  assert.deepEqual(x.inspect().ids, ["Б-17"]);
  assert.equal(x.inspect().pooled, 999);
  assert.equal(x.at(604).status, "promised");
  assert.equal(x.at(619).last, null);
  assert.equal(x.inspect().local, null);
  assert.equal(x.at(620).last, null);
  const s = x.inspect();
  assert.equal(s.local.value, true);
  assert.equal(s.local.reason.arrived, 6 * 1440 + 617);
  assert.equal(s.active, 0);
  assert.equal(s.computed, 1);
  assert.equal(x.at(625).last, null);
  assert.equal(x.inspect().task, "sent");
  assert.equal(x.at(626).last, null);
  const answer = x.at(627).last;
  assert.deepEqual(answer, { id: "Б-17", source: "quay", asOf: 620, value: true, heardAt: 627 });
  assert.equal(x.clock.pending(), 0);
  x.phone.call("Б-17","quay");
  assert.equal(x.at(647).last, answer);
  assert.equal(x.at(654).last.value, false); // the same 30-minute berth stay has ended
  assert.equal(answer.value, true);
  assert.equal(x.inspect().local.reason.arrived, 6 * 1440 + 617);
  assert.equal(x.inspect().computed, 1);
});

test("the cost of a contested berth cannot leak its existence to a caller", () => {
  const clear = trial(), shared = trial({ shared: true });
  for (const x of [clear, shared]) x.phone.call("Б-17", "quay");
  for (let t = 600; t < 627; t++) assert.deepEqual(clear.at(t), shared.at(t));
  assert.equal(clear.at(627).last.value, true);
  assert.equal(shared.at(627).last.value, false);
  assert.equal(shared.inspect().computed, 2);
  assert.equal(shared.inspect().local.reason.occupying, "Б-18");
  assert.equal(shared.inspect().local.reason.arrived, 6 * 1440 + 617);
  assert.equal(shared.inspect().pooled, 1000);
  assert.deepEqual(shared.inspect().remaining, [330,330,330,10]);
});

test("different physical causes can leave the same public report", () => {
  const queued = trial({ shared: true }), late = trial({ shared: true, seed: 3 });
  for (const x of [queued, late]) x.phone.call("Б-17", "quay");
  assert.deepEqual(queued.at(627), late.at(627));
  assert.equal(queued.inspect().local.reason.state, "waiting");
  assert.equal(late.inspect().local.reason.state, "noArrivalYet");
  assert.equal(late.inspect().computed, 1);
});

test("a dated response survives a physical change on the return walk", () => {
  const x = trial({ shared: true });
  x.phone.call("Б-17", "quay");
  assert.equal(x.at(627).last.value, false);
  assert.equal(x.phone.player().last.asOf, 620); // the berth becomes free at 625
  x.phone.call("Б-17", "quay");
  assert.equal(x.at(654).last.value, true);
  assert.equal(x.inspect().local.reason.arrived, 6 * 1440 + 617);
});

test("the journal records what was written and never triggers a physical query", () => {
  for (const listed of [true,false]) {
    const rows = listed ? [{ id: "Б-17", arrived: 590 }] : [];
    const x = trial({ rows });
    x.at(620);
    x.phone.call("Б-17", "journal");
    assert.equal(x.at(628).last, null);
    assert.equal(x.inspect().local.checked, 628);
    assert.deepEqual(x.at(632).last, {
      id: "Б-17", source: "journal", value: listed, asOf: 600, heardAt: 632
    });
    assert.equal(x.inspect().computed, 0);
    x.phone.call("Б-17","quay");
    assert.equal(x.at(659).last.value, false);
    assert.equal(x.inspect().local.reason.arrived, 6 * 1440 + 617);
  }
});

test("lost callback leaves a local result and only a local timeout for the caller", () => {
  const x = trial({ cut: true });
  x.phone.call("Б-17","quay");
  assert.equal(x.at(634).status, "promised");
  assert.equal(x.inspect().local.value, true);
  assert.equal(x.inspect().active, 0);
  assert.equal(x.at(635).status, "timeout");
  assert.equal(x.phone.player().last, null);
  assert.equal(x.clock.pending(), 0);
});

test("the offline controls follow the same signals and preserve the last reply", () => {
  const line = Inquiry.openLine();
  assert.equal(line.view().canStep, false);
  line.call("Б-17","quay");
  while (line.view().canStep) line.step();
  const first = line.view();
  assert.match(first.previous, /10:20 видел Б-17/);
  line.call("Б-18","journal");
  assert.equal(line.view().previous, first.previous);
  while (line.view().canStep) line.step();
  assert.match(line.view().previous, /есть запись о приходе Б-18/);
  assert.equal(line.view().computed, 1);
});

test("the same arrival question terminates on a record or continues down the physical route", () => {
  const logged = trial({ shared: true }), missing = trial({ shared: true });
  logged.phone.call("Б-18");
  missing.phone.call("Б-17");
  for (const x of [logged, missing]) {
    assert.equal(x.at(607).status, "promised");
    assert.equal(x.inspect().computed, 0);
  }
  assert.deepEqual(logged.at(612).last,
    { id: "Б-18", source: "journal", value: true, asOf: 600, heardAt: 612 });
  assert.equal(logged.inspect().computed, 0);
  assert.equal(logged.clock.pending(), 0);
  assert.equal(missing.at(608).last, null);
  assert.deepEqual(missing.inspect().ids, ["Б-17"]);
  assert.equal(missing.at(620).last, null);
  assert.deepEqual(missing.inspect().local.ids, ["Б-17","Б-18"]);
  assert.deepEqual(missing.at(627).last,
    { id: "Б-17", source: "quay", value: false, asOf: 620, heardAt: 627 });
  assert.equal(missing.inspect().active, 0);
});

test("an earlier journal query cannot change the later voyage or reserve a berth", () => {
  const quiet = trial(), prior = trial();
  prior.phone.call("Б-18");
  for (const x of [quiet, prior]) {
    x.at(612);
    x.phone.call("Б-17");
  }
  assert.deepEqual(prior.at(639), quiet.at(639));
  assert.deepEqual(prior.inspect(), quiet.inspect());
});

test("the live adapter processes the inquiry without an idle timer or time control", () => {
  let ms = 0, alarm = null;
  const clock = Clock.live({ start: 600, nowMs: () => ms,
    setTimer(fn, delay) {
      assert.equal(alarm, null);
      return alarm = { fn, due: ms + delay };
    },
    clearTimer(handle) {
      assert.equal(handle, alarm);
      alarm = null;
    }
  });
  const x = Inquiry.create({ clock });
  assert.equal(alarm, null);
  x.phone.call("Б-17");
  assert.equal(x.inspect().computed, 0);
  while (alarm) {
    const { fn, due } = alarm;
    alarm = null;
    ms = due;
    fn();
  }
  assert.equal(ms, 27 * 60000);
  assert.equal(x.phone.player().last.asOf, 620);
  assert.equal(clock.pending(), 0);
});

test("delayed, lost and waiting vessels produce the same dated reply without disclosing cause", () => {
  const cases = [trial({ seed: 3 }), trial({ seed: 40 }), trial({ shared: true })];
  for (const x of cases) x.phone.call("Б-17");
  for (const t of [600,602,604,608,620,625,627]) {
    const views = cases.map(x => x.at(t));
    assert.deepEqual(views[1], views[0]);
    assert.deepEqual(views[2], views[0]);
  }
  assert.deepEqual(cases.map(x => x.inspect().local.reason.state), ["noArrivalYet","lost","waiting"]);
  assert.deepEqual(cases.map(x => x.inspect().computed), [1,1,2]);
  const lost = cases[1];
  lost.phone.call("Б-17");
  assert.equal(lost.at(654).last.value, false);
  assert.deepEqual(lost.inspect().local.reason, { state: "lost" });
});
