"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Clock = require("./clock");
const { create, run } = require("./port");

function at(trial, t) {
  trial.clock.advanceTo(t);
  return trial.inspect();
}
const stamps = s => s.vessels.map(v => v.registered);
const modes = ["remote", "district", "local", "visit"];

test("no pending work for an empty port, with no archive or edition by default", () => {
  const x = create({ routes: [], mode: "local" });
  assert.equal(x.clock.pending(), 0);
  const s = at(x, 100000000);
  assert.equal(s.operations, 0);
  assert.equal(s.sheet, null);
  assert.equal(s.book, null);
});

test("distant approaches cost a single routine wake, even for a large group", () => {
  const routes = Array.from({ length: 10000 }, (_, i) => ({ id: String(i), eta: 481 + i % 600 }));
  const x = create({ routes });
  assert.equal(x.clock.pending(), 1);
  const before = at(x, 1079);
  assert.equal(before.operations, 0);
  assert.ok(before.vessels[0].present);
  assert.equal(before.vessels[0].registered, null);
  assert.equal(before.book, null);
  const s = at(x, 1080);
  assert.equal(s.operations, 1);
  assert.equal(s.book.rows.length, routes.length);
  assert.equal(s.sent, 1);
  assert.equal(x.clock.pending(), 1);
  assert.equal(at(x, 100000000).operations, 3);
  assert.equal(x.inspect().book, s.book);
});

test("same physical arrivals, distinct processing dates, common record and edition", () => {
  const rows = [
    { id: "Б-1", arrived: 617 }, { id: "Б-2", arrived: 643 }, { id: "Б-3", arrived: 965 }
  ];
  const expected = [[1080,1080,1080], [660,660,1020], [617,643,965], [630,643,1080]];
  for (const [i, mode] of modes.entries()) {
    const x = create({ mode });
    assert.equal(at(x, 1079).sent, 0);
    const s = at(x, 1080);
    assert.deepEqual(stamps(s), expected[i]);
    assert.deepEqual(s.book, { book: "D1", sealedAt: 1080, rows, addenda: [] });
    assert.equal(s.batches, [1,2,3,3][i]);
    assert.equal(s.sent, 1);
    assert.equal(at(x, 1199).delivered, 0);
    assert.equal(at(x, 1200).delivered, 1);
    assert.equal(at(x, 1919).sheet, null);
    assert.deepEqual(at(x, 1920).sheet, { at: 1920, ids: rows.map(r => r.id) });
    assert.equal(x.clock.pending(), 0);
  }
});

test("visit resolves just the elapsed prefix and never accelerates the wire", () => {
  const x = create({ mode: "visit" });
  const s = at(x, 629);
  assert.ok(s.vessels[0].present);
  assert.deepEqual(stamps(s), [null,null,null]);
  assert.deepEqual(stamps(at(x, 630)), [630,null,null]);
  assert.equal(x.inspect().cadence, 1);
  assert.deepEqual(stamps(at(x, 643)), [630,643,null]);
  assert.equal(at(x, 660).cadence, 1440);
  assert.deepEqual(stamps(at(x, 965)), [630,643,null]);
  assert.equal(x.inspect().sent, 0);
  assert.equal(x.inspect().book, null);
});

test("the strictest active demand wins until that particular demand ends", () => {
  const x = create();
  at(x, 500);
  x.attention("contract", "district");
  x.attention("visitor", "local");
  x.attention("pilot", "local");
  assert.equal(x.clock.pending(), 1);
  x.attention("visitor", null);
  assert.equal(at(x, 617).cadence, 1);
  x.attention("pilot", null);
  assert.equal(x.inspect().next.at, 660);
  assert.deepEqual(stamps(at(x, 660)), [617,660,null]);
  x.attention("contract", null);
  assert.equal(x.inspect().next.at, 1080);
  assert.deepEqual(stamps(at(x, 1080)), [617,660,1080]);
});

test("urgent dispatch has the same effect at all resolutions, including coincident visit", () => {
  for (const mode of modes) {
    const x = create({ mode, urgent: true });
    assert.equal(at(x, 629).sent, 0);
    const s = at(x, 630);
    assert.equal(s.sent, 1);
    assert.equal(s.batches, 1);
    assert.equal(s.book, null);
    assert.equal(at(x, 749).delivered, 0);
    assert.equal(at(x, 750).delivered, 1);
    assert.equal(at(x, 1080).sent, 2);
    assert.equal(at(x, 1200).delivered, 2);
    assert.equal(x.clock.pending(), 1);
    assert.deepEqual(at(x, 1920).sheet.ids, ["Б-1","Б-2","Б-3"]);
  }
});

test("delivery on the boundary enters the edition, a minute later misses it", () => {
  const x = create({ delay: 840 });
  assert.equal(at(x, 1920).sheet.at, 1920);
  const y = create({ delay: 841, urgent: true });
  const first = at(y, 1920).sheet;
  assert.deepEqual(first.ids, ["Б-1"]);
  assert.deepEqual(at(y, 1921).sheet, first);
  assert.deepEqual(at(y, 3360).sheet.ids, ["Б-1","Б-2","Б-3"]);
  assert.deepEqual(first.ids, ["Б-1"]);
});

test("a broken line leaves local paperwork intact and nothing to wake the office", () => {
  const x = create({ urgent: true, line: false });
  const s = at(x, 100000000);
  assert.equal(s.book.rows.length, 3);
  assert.deepEqual([s.sent,s.delivered,s.sheet,s.next], [0,0,null,null]);
  assert.equal(s.operations, 2);
});

test("local ETA change, loss and cancellation leave no stale arrivals or requests", () => {
  const x = create({ mode: "local" });
  const cancel = x.request(550);
  x.revise("Б-1", 700);
  x.revise("Б-2", null);
  cancel();
  assert.equal(x.clock.pending(), 1);
  assert.equal(x.inspect().next.at, 700);
  assert.equal(at(x, 699).operations, 0);
  at(x, 700);
  assert.throws(() => x.revise("Б-1", null));
  assert.throws(() => x.revise("Б-3", 650));
  assert.deepEqual(at(x, 1080).book.rows, [{ id: "Б-1", arrived: 700 }, { id: "Б-3", arrived: 965 }]);
  const y = create();
  at(y, 620);
  assert.throws(() => y.revise("Б-1", 800)); // unprocessed but elapsed
});

test("a tie at an hour or closing has a single batch, independent of input order", () => {
  const routes = [{ id: "B", eta: 660 }, { id: "A", eta: 660 }, { id: "C", eta: 1080 }];
  const x = create({ routes, mode: "district" });
  x.request(660);
  x.request(660);
  const s = at(x, 660);
  assert.equal(s.batches, 1);
  assert.equal(s.sent, 1);
  assert.deepEqual(stamps(s), [660,660,null]);
  const final = at(x, 1080);
  assert.equal(final.batches, 2);
  assert.deepEqual(final.book.rows.map(r => r.id), ["A","B","C"]);
  assert.throws(() => create({ routes: routes.concat(routes) }));
});

test("live port and author replay agree, without a periodic polling loop", () => {
  let ms = 0, alarm = null;
  const clock = Clock.live({ start: 480, nowMs: () => ms,
    setTimer(fn, delay) {
      assert.equal(alarm, null);
      return alarm = { fn, at: ms + delay };
    },
    clearTimer(handle) {
      assert.equal(handle, alarm);
      alarm = null;
    }
  });
  const opts = { mode: "visit", urgent: true };
  const x = create({ ...opts, clock }), y = create(opts);
  while (alarm) {
    const { fn, at: due } = alarm;
    alarm = null;
    ms = due;
    fn();
    assert.deepEqual(x.inspect(), at(y, 480 + ms / 60000));
  }
  assert.equal(x.inspect().sheet.at, 1920);
});

test("the author can compare independent runs without altering a port", () => {
  const s = run({ at: 1080 });
  assert.deepEqual(s.comparison.map(c => [c.batches,c.operations]), [[1,1],[2,3],[3,4]]);
  assert.ok(run({ mode: "visit", at: 630 }).vessels[0].registered === "10:30");
  assert.deepEqual(run({ at: 1080 }), s);
});

test("live replanning stays in one minute even if the host crosses an alarm boundary", () => {
  function crossing(mode, deadline, change, count) {
    let ms = 0, step = 0;
    const clock = Clock.live({ start: 480,
      nowMs() { const t = ms; ms += step; return t; },
      setTimer() {}, clearTimer() {}
    });
    const port = create({ clock, mode });
    ms = (deadline - 480) * 60000 - 1;
    step = 1;
    change(port);
    assert.equal(clock.pending(), 1);
    ms = (1080 - 480) * 60000;
    const state = port.inspect();
    assert.equal(state.operations, count);
    assert.equal(state.book.rows.length, 3);
    assert.equal(state.sent, 1);
    assert.equal(clock.pending(), 1);
  }
  crossing("local", 617, x => x.revise("Б-3", 1000), 4);
  crossing("remote", 1080, x => x.attention("hero", "local"), 1);
});
