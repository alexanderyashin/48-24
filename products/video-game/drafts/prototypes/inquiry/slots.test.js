"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("./slots");

const ranks = Array.from({ length: 1000 }, (_, i) => i);

function verifyCounts(slots, expected) {
  const totals = [0, 0, 0, 0];
  for (const rank of ranks) totals[[5, 6, 7, null].indexOf(slots.days(rank))]++;
  assert.deepEqual(totals, expected);
  assert.deepEqual(slots.counts(), totals);
}

test("every world allocates the specified cohort exactly, with no draws on demand", () => {
  const fixed = [{ rank: 17, days: 6 }];
  assert.equal(create({ fixed }).days(16), 6);
  assert.equal(create({ seed: 3, fixed }).days(16), 7);
  assert.equal(create({ seed: 40, fixed }).days(16), null);
  const a = create();
  assert.ok(Object.isFrozen(a));
  assert.ok(Object.isFrozen(a.counts()));
  assert.notEqual(a.counts(), a.counts());
  for (let seed = 1; seed <= 999; seed++) verifyCounts(create({ seed, fixed }), [330, 330, 330, 10]);
});

test("survivor remainders go to earlier passage days, including extreme risks", () => {
  for (const [risk, expected] of [
    [0, [334, 333, 333, 0]], [0.002, [333, 333, 332, 2]], [0.998, [1, 1, 0, 998]],
    [0.999, [1, 0, 0, 999]], [1, [0, 0, 0, 1000]]
  ]) verifyCounts(create({ risk }), expected);
});

test("reordering requests and anchoring established outcomes preserve the world", () => {
  const a = create({ seed: 40 });
  const expected = ranks.map(a.days);
  const fixed = [16, 17, 0, 999, 44, 87].map(rank => ({ rank, days: expected[rank] }));
  const b = create({ seed: 40, fixed });
  for (const rank of ranks.slice().reverse()) assert.equal(b.days(rank), expected[rank]);
  assert.deepEqual(ranks.map(a.days), expected);
});

test("contrary anchors consume only their actual quotas, independent of input order", () => {
  const fixed = [{ rank: 16, days: 5 }, { rank: 17, days: null }];
  const a = create({ fixed });
  const b = create({ fixed: fixed.slice().reverse() });
  fixed[0].days = 7;
  fixed.length = 0;
  assert.equal(a.days(16), 5);
  assert.equal(a.days(17), null);
  verifyCounts(a, [330, 330, 330, 10]);
  assert.deepEqual(ranks.map(a.days), ranks.map(b.days));
});

test("empty residual buckets and a fully fixed group still balance", () => {
  const fixed = ranks.map(rank => ({ rank, days: rank < 990 ? 5 + Math.floor(rank / 330) : null }));
  for (const n of [330, 660, 990, 999, 1000]) {
    const slots = create({ fixed: fixed.slice(0, n) });
    verifyCounts(slots, [330, 330, 330, 10]);
    for (const { rank, days } of fixed.slice(0, n)) assert.equal(slots.days(rank), days);
  }
});

test("batch retains minute offsets, total payloads and only nonempty arrival dates", () => {
  const input = { departed: 617, tonnes: 19 };
  const batch = create().batch(input);
  assert.deepEqual(batch, {
    arrivals: [5, 6, 7].map(n => ({ at: 617 + n * 1440, count: 330, tonnes: 6270 })),
    lost: { count: 10, tonnes: 190 }
  });
  assert.ok([batch, batch.arrivals, ...batch.arrivals, batch.lost].every(Object.isFrozen));
  assert.deepEqual(create({ risk: 1 }).batch(input), { arrivals: [], lost: { count: 1000, tonnes: 19000 } });
  assert.deepEqual(create({ risk: 0.999 }).batch({ departed: 0, tonnes: 0 }), {
    arrivals: [{ at: 7200, count: 1, tonnes: 0 }], lost: { count: 999, tonnes: 0 }
  });
  for (let i = 0; i <= 1000; i++) {
    const { arrivals, lost } = create({ risk: i / 1000 }).batch(input);
    assert.ok(arrivals.length <= 3 && arrivals.every(row => row.count > 0));
    assert.equal(lost.count, i);
    assert.equal(arrivals.reduce((n, row) => n + row.count, lost.count), 1000);
    assert.equal(arrivals.reduce((n, row) => n + row.tonnes, lost.tonnes), 19000);
  }
});

test("out of range inputs, duplicate anchors and impossible quotas are rejected", () => {
  const a = create();
  for (const rank of [-1, 0.1, 1000, "0", NaN]) {
    assert.throws(() => a.days(rank));
    assert.throws(() => create({ fixed: [{ rank, days: 5 }] }));
  }
  for (const seed of [0, 1000, 1.5, "1"]) assert.throws(() => create({ seed }));
  for (const risk of [-0.001, 1.001, 0.0001, 0.0105, "0.01", NaN, null]) assert.throws(() => create({ risk }));
  for (const n of [-1, 0.5, "1", Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => a.batch({ departed: n, tonnes: 0 }));
    assert.throws(() => a.batch({ departed: 0, tonnes: n }));
  }
  assert.throws(() => create({ fixed: [{ rank: 12, days: 3 }] }));
  assert.throws(() => create({ fixed: Array(2).fill({ rank: 0, days: 5 }) }), /Duplicate/);
  assert.throws(() => create({ risk: 0, fixed: [{ rank: 0, days: null }] }), /quota/);
  assert.throws(() => create({ risk: 1, fixed: [{ rank: 0, days: 7 }] }), /quota/);
  for (const [days, limit] of [[5, 330], [6, 330], [7, 330], [null, 10]]) {
    const fixed = ranks.slice(0, limit + 1).map(rank => ({ rank, days }));
    assert.throws(() => create({ fixed }), /quota/);
  }
});

test("one distant leg has only an arrival date or loss, without querying any geometry", () => {
  const { single } = require("./slots");
  const depart = (risk, draw) => single({ departed: 91, risk, draw,
    get position() { assert.fail(); }, get weather() { assert.fail(); },
    get speed() { assert.fail(); }, get pirateTracks() { assert.fail(); } });
  assert.equal(depart(1, 0.99999), null);
  assert.equal(depart(0.125, 0.124), null);
  assert.equal(depart(0.125, 0.125), 91 + 5 * 1440);
  assert.equal(depart(0, 0.50), 91 + 6 * 1440);
  assert.equal(depart(0, 0.99), 91 + 7 * 1440);
  for (const bad of [NaN, -1, 1.1]) {
    assert.throws(() => depart(bad, 0.5));
    assert.throws(() => depart(0.5, bad));
  }
  assert.throws(() => depart(0.5, 1));
});

test("one thousand homogeneous passages cause three port wakes and no motion ticks", () => {
  const clock = require("../clock/clock").create(617);
  const group = create().batch({ departed: clock.now(), tonnes: 19 });
  let received = 0;
  for (const row of group.arrivals) {
    clock.schedule(row.at, 0, () => { received += row.tonnes; });
  }
  clock.advanceTo(617 + 5 * 1440 - 1);
  assert.equal(clock.count(), 0);
  assert.equal(received, 0);
  clock.advanceTo(617 + 7 * 1440);
  assert.equal(clock.count(), 3);
  assert.equal(clock.pending(), 0);
  assert.equal(received, 18810);
  assert.equal(group.lost.tonnes, 190);
});
