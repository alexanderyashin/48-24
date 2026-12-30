/* node --test test.js · one route, two external inputs, no network or data files. */
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, create, edition } = require("./engine.js");

function signature({ truth, office }) {
  // Solver work and representation are intentionally outside world semantics.
  const { mode, steps, ...world } = truth;
  return { world, office };
}
const end = 5100;
const final = (blocked, stop) => run({ at: end, blocked, stop }).truth;

test("known schedule, distinct lots, exact grain and fuel ledgers", () => {
  const cases = [
    [360, "AB", 0, 100, 600],
    [720, "B", 72000, 100, 240],
    [840, "BC", 72000, 60, 1140],
    [1560, "C", 216000, 60, 420],
    [2040, "C", 216000, 60, 420],
    [2160, "CD", 216000, 80, 1500],
    [3240, "D", 432000, 80, 420],
    [3360, "D", 432000, 0, 420],
  ];
  for (const [at, place, meters, cargo, fuel] of cases) {
    const s = run({ at }).truth;
    assert.deepEqual([s.port ?? s.leg, s.meters, s.cargo, s.fuel],
      [place, meters, cargo, fuel]);
  }
  const done = final(true, false);
  assert.deepEqual(done.grain, { A: 0, B: 40, C: 0, D: 80 });
  assert.deepEqual(done.location, { AB: "B", AD: "D", CD: "D" });
  assert.equal(done.burned, 2160);
  assert.equal(done.events.filter(e => e.kind === "depart").length, 3);
});

test("one background jump visits intermediate ports and never duplicates transfers", () => {
  const v = create();
  v.advanceTo(3360);
  const a = v.read();
  v.advanceTo(3360);
  assert.deepEqual(v.read(), a);
  assert.deepEqual(a.truth.events.filter(e => e.kind === "berth").map(e => e.place),
    ["B", "C", "D"]);
  assert.deepEqual(a.truth.grain, { A: 0, B: 40, C: 0, D: 80 });
});

test("analytic motion agrees with minute steps and mixed schedules around all events", () => {
  for (const blocked of [true, false]) for (const stop of [true, false]) {
    const times = new Set([0, 1, 677, 1910, 1920, 1930, 3360, 4800, end]);
    for (const t of [480, 930, 960, 1020, ...final(blocked, stop).events.map(e => e.time)]) {
      for (let d = -1; d <= 1; d++) times.add(t + d);
    }
    for (const at of times) {
      const calc = mode => signature(run({ at, blocked, stop, mode }));
      assert.deepEqual(calc("macro"), calc("micro"));
      assert.deepEqual(calc("adaptive"), calc("micro"));
    }
  }
});

test("all 5101 minute boundaries in all four cases, including overlapping observations", () => {
  for (const blocked of [true, false]) for (const stop of [true, false]) {
    const micro = create({ blocked, stop }), switched = create({ blocked, stop });
    micro.demand("always", true);
    for (let minute = 0; minute <= end; minute++) {
      switched.demand("person", minute % 47 < 9);
      switched.demand("company", minute % 107 < 30);
      micro.advanceTo(minute);
      switched.advanceTo(minute);
      const reference = signature(micro.read());
      assert.deepEqual(signature(switched.read()), reference);
      assert.deepEqual(signature(run({ at: minute, blocked, stop, mode: "macro" })), reference);
    }
  }
});

test("two observers share one object, a marked unit survives repeated folding and unloading", () => {
  const v = create();
  v.advanceTo(937);
  assert.throws(() => v.inspect("AD/13"), /detail/);
  v.demand("onboard", true);
  v.demand("remote-audit", true);
  v.inspect("AD/13", "seal-7");
  v.demand("onboard", false);
  assert.equal(v.read().truth.mode, "micro");
  assert.equal(v.inspect("AD/13"), "seal-7");
  v.demand("remote-audit", false);
  const marked = v.read();
  for (let i = 0; i < 100; i++) {
    v.demand("observer", true);
    assert.equal(v.inspect("AD/13"), "seal-7");
    assert.equal(v.inspect("AD/14"), null);
    v.demand("observer", false);
  }
  assert.deepEqual(v.read(), marked);
  v.advanceTo(2160);
  v.demand("observer", true);
  assert.equal(v.inspect("AD/13"), "seal-7");
  assert.throws(() => v.inspect("AD/13", "again"), /duplicate/);
  assert.throws(() => v.inspect("AB/13"), /aboard/);
  v.advanceTo(3360);
  assert.throws(() => v.inspect("AD/13"), /aboard/);
  const t = v.read().truth;
  assert.equal(t.marks["AD/13"], "seal-7");
  assert.equal(t.location.AD, "D");
  assert.equal(t.events.filter(e => e.kind === "seal").length, 1);
});

test("captain's stop persists on folding and changes only the unconstrained finish", () => {
  const after = run({ at: 1020, stop: true }).truth;
  assert.deepEqual([after.phase, after.mode, after.meters], ["halted", "macro", 96000]);
  assert.equal(run({ at: 1080, stop: true }).truth.meters, after.meters);
  const finish = (b, s) => final(b, s).events.at(-1).time;
  assert.deepEqual([finish(false, false), finish(false, true)], [2880, 3000]);
  assert.deepEqual([finish(true, false), finish(true, true)], [3360, 3360]);
  assert.notDeepEqual(final(true, true).events, final(true, false).events);
});

test("a daily sheet has no live coordinates and cannot see undelivered information", () => {
  const v = create();
  v.advanceTo(479);
  assert.deepEqual(v.office(), { issued: null, report: null });
  v.advanceTo(480);
  const paper = v.office();
  assert.equal(paper.report.port, "A");
  v.advanceTo(1919);
  assert.deepEqual(v.office(), paper);
  assert.throws(() => { paper.report.port = "D"; }, TypeError);
  v.advanceTo(1920);
  assert.equal(v.office().report.port, "B");
  assert.equal(v.office().report.received, 1020);
  assert.equal(v.read().truth.port, "C");
  const alternate = run({ blocked: false, at: 1920 });
  assert.equal(alternate.truth.leg, "CD");
  assert.deepEqual(v.office(), alternate.office);
  v.advanceTo(3360);
  assert.equal(v.office().report.port, "C");
  assert.equal(v.read().truth.phase, "done");
  v.advanceTo(4799);
  assert.equal(v.office().report.port, "C");
  v.advanceTo(4800);
  assert.equal(v.office().report.port, "D");
  assert.equal(paper.report.port, "A");
});

test("local delivery, late reports, duplicates and the inclusive publication boundary", () => {
  const a = { office: "main", vessel: "V1", port: "A", observed: 10, received: 480,
    id: "1", kind: "depart", source: "A" };
  const b = { ...a, id: "2", port: "B", observed: 60, received: 120, source: "B" };
  const c = { ...a, id: "3", port: "C", observed: 200, received: 481, source: "C" };
  assert.equal(edition([a], 480).report.port, "A");
  assert.equal(edition([a, b], 480, "other").report, null);
  assert.equal(edition([{ ...b, vessel: "V2" }], 480).report, null);
  assert.deepEqual(edition([b, a, b, c], 480), edition([a, b], 480));
  assert.equal(edition([c, b, a], 1920).report.port, "C");
  assert.throws(() => edition([{ ...a, observed: 500 }], 480), /message/);
});

test("projections do not alias state, unsupported inputs fail explicitly", () => {
  const v = create();
  v.advanceTo(800);
  const copy = v.read();
  copy.truth.location.AD = "D";
  copy.truth.events.pop();
  assert.deepEqual(v.read(), run({ at: 800, mode: "macro" }));
  assert.throws(() => v.advanceTo(799), /rewind/);
  for (const at of [0.5, -1, NaN, 5101]) assert.throws(() => run({ at }));
  assert.throws(() => run({ mode: "unknown" }));
  assert.throws(() => run({ stop: 1 }));
});

test("one logged inspection yields the same persistent seal, no office leak or new cargo", () => {
  const ordinary = run({ at: 4800 });
  for (const mode of ["macro", "micro", "adaptive"]) {
    for (const sealAt of [360, 930, 1020, 1920, 2160, 3359]) {
      const sealed = run({ at: 4800, mode, sealAt });
      assert.deepEqual(sealed.office, ordinary.office);
      assert.deepEqual(sealed.truth.grain, ordinary.truth.grain);
      assert.equal(sealed.truth.marks["AD/13"], "S7");
      assert.deepEqual(signature(sealed), signature(run({ at: 4800, mode: "micro", sealAt })));
    }
  }
  assert.throws(() => run({ sealAt: 359 }), /aboard/);
  assert.throws(() => run({ sealAt: 1921 }), /Future/);
  assert.throws(() => run({ at: 3360, sealAt: 3360 }), /aboard/);
});

const { start } = require("./journey.js");
function play(g, path) {
  if (path) for (const id of path.split(" ")) g.act(id);
  return g.view();
}
function no(g, ...ids) {
  const snapshot = g.view();
  for (const id of ids) {
    assert.ok(!snapshot.actions.some(a => a.id === id), id);
    assert.throws(() => g.act(id), /недоступно/);
    assert.deepEqual(g.view(), snapshot);
  }
}

test("an office map is a local object and tomorrow's issue must be read", () => {
  const g = start();
  assert.equal(g.view().office, null);
  const old = play(g, "sheet mark");
  assert.equal(old.office.report.port, "A");
  assert.equal(old.office.issued, 480);
  assert.equal(old.pocket.port, "A");
  const next = play(g, "duty");
  assert.equal(next.office, null);
  assert.deepEqual(next.known, old.known);
  no(g, "walk", "board", "pass");
  const fresh = play(g, "sheet");
  assert.equal(fresh.office.report.port, "B");
  assert.equal(fresh.pocket.port, "A");
  assert.equal(play(g, "mark").pocket.port, "B");
});

test("boarding requires a ticket and travel, sleep bypasses media and junction", () => {
  const g = start();
  no(g, "board", "exit", "wire", "pass", "collect");
  assert.equal(play(g, "walk").at, 515);
  no(g, "board", "sheet", "radio");
  assert.equal(play(g, "ticket board").cash, 5);
  no(g, "exit", "sheet", "wire", "pass", "buy", "mark");
  const arrived = play(g, "sleep");
  assert.equal(arrived.at, 1980);
  assert.deepEqual(arrived.known, []);
  assert.equal(arrived.pocket, null);
  assert.equal(arrived.office, null);
  no(g, "radio", "wire", "collect", "pass", "read");
});

test("a purchased but unopened newspaper teaches nothing, reading does not draw", () => {
  const g = start();
  const original = play(g, "sheet mark ticket walk board");
  const unread = play(g, "junction buy sleep");
  assert.deepEqual(unread.known, original.known);
  assert.deepEqual(unread.pocket, original.pocket);
  assert.equal(unread.office, null);
  no(g, "sheet", "mark", "radio", "buy");
  const read = play(g, "read");
  assert.equal(read.known.at(-1).port, "B");
  assert.equal(read.known.at(-1).observed, 840);
  assert.deepEqual(read.pocket, original.pocket);
  const marked = play(g, "mark");
  assert.equal(marked.pocket.port, "B");
  assert.equal(marked.pocket.marked, marked.at);
  assert.equal(marked.pocket.observed, 840);
  assert.equal(marked.cash, 4);
  no(g, "read", "mark");
});

test("radio requires the broadcast, telegram requires a paid station visit and collection", () => {
  const g = start();
  const radioNews = play(g, "ticket walk board radio");
  assert.equal(radioNews.known.at(-1).port, "B");
  assert.equal(radioNews.pocket, null);
  no(g, "radio", "wire", "exit");
  play(g, "junction");
  no(g, "wire", "sheet");
  const posted = play(g, "exit wire");
  assert.equal(posted.cash, 3);
  assert.deepEqual(posted.known, radioNews.known);
  no(g, "wire", "collect");
  const arrived = play(g, "back ride");
  assert.deepEqual(arrived.known, radioNews.known);
  const answer = play(g, "collect");
  assert.equal(answer.known.at(-1).observed, posted.at + 20);
  assert.equal(answer.known.at(-1).port, "C");
  assert.equal(answer.pocket, null);
  no(g, "collect", "wire", "pass");
});

test("same access and actions in two worlds until observation, no remote boarding", () => {
  const a = start({ blocked: true }), b = start({ blocked: false });
  for (const command of "ticket walk board junction buy exit wire back read mark ride port".split(" ")) {
    assert.deepEqual(play(a, command), play(b, command));
  }
  no(a, "pass", "sheet", "collect");
  assert.notDeepEqual(play(a, "look"), play(b, "look"));
  no(a, "pass");
  play(a, "wait");
  no(a, "pass");
  const onBoard = play(a, "look pass");
  assert.equal(onBoard.place, "На борту судна");
  assert.equal(onBoard.at, 2090);
  assert.equal(onBoard.office, null);
  assert.equal(onBoard.pocket.port, "B");
  play(b, "wait look");
  no(b, "pass");
});

test("a past sighting is no reservation, credentials are checked at the gangway", () => {
  const g = start();
  play(g, "ticket walk board sleep port wait look wait wait");
  const late = play(g, "pass");
  assert.equal(late.place, "Набережная порта C");
  assert.equal(late.known.at(-1).present, false);
  no(g, "pass", "sheet");
  const h = start();
  const missed = play(h, "ticket walk board junction exit stay");
  assert.equal(missed.actions.length, 0);
  no(h, "back", "port");
});

test("player DTO excludes future messages and authoritative state, including in hand luggage", () => {
  const g = start();
  const v = play(g, "ticket walk board junction buy exit wire back");
  assert.deepEqual(Object.keys(g).sort(), ["act", "view"]);
  for (const key of ["truth", "steps", "blocked", "events", "reply", "officeState", "text"])
    assert.equal(JSON.stringify(v).includes('"' + key + '"'), false);
  v.known.push({ port: "D" });
  v.cash = 999;
  assert.equal(g.view().known.length, 0);
  assert.equal(g.view().cash, 2);
});
