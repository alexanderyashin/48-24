"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { create, live } = require("./clock");

test("an inclusive boundary drains signals by minute, phase and insertion order", () => {
  const c = create(5), seen = [];
  const record = label => at => {
    assert.equal(c.now(), at);
    seen.push([at, label]);
  };
  c.schedule(11, 0, record("next"), "next");
  c.schedule(10, 2, record("first"));
  c.schedule(10, 1, at => {
    record("arrival")(at);
    c.schedule(at, 2, record("third"));
  }, "arrival");
  c.schedule(10, 2, record("second"));
  c.advanceTo(9);
  assert.deepEqual(c.peek(), { at: 10, phase: 1, label: "arrival" });
  assert.equal(c.pending(), 4);
  assert.equal(c.count(), 0);
  c.advanceTo(10);
  c.advanceTo(10);
  assert.deepEqual(seen, [[10, "arrival"], [10, "first"], [10, "second"], [10, "third"]]);
  assert.deepEqual(c.peek(), { at: 11, phase: 0, label: "next" });
  c.advanceTo(1000000);
  assert.deepEqual(seen.at(-1), [11, "next"]);
  assert.equal(c.now(), 1000000);
  assert.equal(c.count(), 5);
  assert.equal(c.peek(), null);
});

test("arbitrary cancellations immediately remove even distant alarms from the queue", () => {
  const c = create(), seen = [];
  const keep = c.schedule(1, 0, () => seen.push(-1), "first");
  const jobs = Array.from({ length: 257 }, (_, i) => {
    const at = 1000 + (i * 43) % 31, phase = i % 3;
    return { at, phase, i, cancel: c.schedule(at, phase, () => seen.push(i), String(i)) };
  });
  // A fixed permutation removes internal nodes and leaves without touching the root.
  for (let k = 0; k < 211; k++) {
    const job = jobs[(k * 73) % jobs.length];
    assert.equal(job.cancel(), true);
    assert.equal(job.cancel(), false);
    job.removed = true;
    assert.equal(c.pending(), jobs.length - k);
    assert.equal(c.peek().label, "first");
  }
  c.advanceTo(1);
  assert.equal(keep(), false);
  const rest = jobs.filter(j => !j.removed)
    .sort((a, b) => a.at - b.at || a.phase - b.phase || a.i - b.i);
  assert.equal(c.peek().label, String(rest[0].i));
  c.advanceTo(1100);
  assert.deepEqual(seen, [-1, ...rest.map(j => j.i)]);
  assert.equal(c.count(), rest.length + 1);
  assert.equal(c.pending(), 0);
  assert.equal(c.peek(), null);
});

test("invalid inputs, retroactive signals and recursive advances leave no work behind", () => {
  const c = create(10), noop = () => {};
  for (const n of [-1, 0.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => create(n));
    assert.throws(() => c.schedule(11, n, noop));
    assert.throws(() => c.schedule(n, 1, noop));
    assert.throws(() => c.advanceTo(n));
  }
  assert.throws(() => c.schedule(11, 0, null));
  assert.throws(() => c.advanceTo(9));
  assert.throws(() => c.schedule(9, 0, noop));
  c.schedule(10, 2, at => {
    assert.throws(() => c.advanceTo(11));
    assert.throws(() => c.schedule(at, 1, noop));
    assert.throws(() => c.schedule(at, 2, noop));
    c.schedule(at, 3, noop);
    c.schedule(at + 1, 0, noop);
  });
  c.advanceTo(10);
  assert.throws(() => c.schedule(10, 0, noop));
  assert.throws(() => c.schedule(10, 3, noop));
  c.advanceTo(11);
  assert.equal(c.count(), 3);
  assert.equal(c.pending(), 0);
});

test("a failing action stops at its minute and leaves later work runnable", () => {
  const c = create();
  c.schedule(5, 0, () => { throw new Error("offline"); });
  c.schedule(8, 0, () => {});
  assert.throws(() => c.advanceTo(20), /offline/);
  assert.equal(c.now(), 5);
  assert.equal(c.pending(), 1);
  c.advanceTo(20);
  assert.equal(c.now(), 20);
  assert.equal(c.count(), 2);
});

const minute = 60000;

function fakeTime() {
  let ms = 12345, timer = null, calls = 0;
  const clock = live({
    start: 100,
    nowMs: () => ms,
    setTimer(fn, delay) {
      assert.equal(timer, null, "two simultaneous timers");
      timer = { fn, due: ms + delay };
      calls++;
      return timer;
    },
    clearTimer(handle) {
      assert.equal(handle, timer);
      timer = null;
    }
  });
  return {
    clock, calls: () => calls, wait: () => timer && timer.due - ms,
    elapse(delta) { ms += delta; },
    fire() {
      assert.ok(timer && ms >= timer.due);
      const { fn } = timer;
      timer = null;
      fn();
    }
  };
}

test("live clock sleeps when idle and re-arms only for a changed first deadline", () => {
  const t = fakeTime(), c = t.clock;
  assert.equal(c.advanceTo, undefined);
  assert.equal(t.calls(), 0);
  t.elapse(minute / 2);
  const late = c.schedule(105, 0, assert.fail);
  const later = c.schedule(110, 0, assert.fail);
  assert.equal(t.calls(), 1);
  assert.equal(t.wait(), 4.5 * minute);
  const early = c.schedule(101, 0, assert.fail);
  assert.equal(t.wait(), minute / 2);
  assert.equal(later(), true);
  assert.equal(t.calls(), 2);
  assert.equal(early(), true);
  assert.equal(t.wait(), 4.5 * minute);
  assert.equal(late(), true);
  assert.equal(t.wait(), null);
  t.elapse(3000 * minute);
  assert.equal(c.now(), 3100);
  assert.equal(c.count(), 0);
  assert.equal(t.calls(), 3);
});

test("a late timer catches up once at each signal's own minute, including follow-ups", () => {
  const t = fakeTime(), c = t.clock, seen = [];
  c.schedule(101, 0, at => {
    seen.push(at);
    assert.equal(c.now(), at);
    c.schedule(at + 1, 0, time => seen.push(time));
  });
  c.schedule(104, 0, at => seen.push(at));
  c.schedule(107, 0, at => seen.push(at));
  t.elapse(5.5 * minute);
  t.fire();
  assert.deepEqual(seen, [101, 102, 104]);
  assert.equal(c.now(), 105);
  assert.equal(t.calls(), 2);
  assert.equal(t.wait(), 1.5 * minute);
  t.elapse(1.5 * minute);
  t.fire();
  assert.deepEqual(seen, [101, 102, 104, 107]);
  assert.equal(t.wait(), null);
  assert.equal(c.count(), 4);
});

test("a cancellation arriving at the deadline cannot undo an already due signal", () => {
  const t = fakeTime(), c = t.clock;
  const cancel = c.schedule(101, 0, () => {});
  t.elapse(minute);
  assert.equal(cancel(), false);
  assert.equal(c.count(), 1);
  assert.equal(t.wait(), null);
});

test("deadlines beyond the host timer range do not fire prematurely", () => {
  const t = fakeTime(), c = t.clock;
  const limit = 2147483647;
  c.schedule(40100, 0, () => {});
  assert.equal(t.wait(), limit);
  t.elapse(limit);
  t.fire();
  assert.equal(c.count(), 0);
  assert.equal(t.wait(), 40000 * minute - limit);
  t.elapse(t.wait());
  t.fire();
  assert.equal(c.count(), 1);
  assert.equal(t.wait(), null);
});
