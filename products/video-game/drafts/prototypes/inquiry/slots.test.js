"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { create } = require("./slots");

const ranks = Array.from({ length: 1000 }, (_, i) => i);

function verifyCounts(slots) {
  const totals = [0, 0, 0];
  for (const rank of ranks) totals[[0, 12, 30].indexOf(slots.delay(rank))]++;
  assert.deepEqual(totals, [500, 300, 200]);
  assert.deepEqual(slots.counts(), totals);
}

test("every world allocates the specified cohort exactly, with no draws on demand", () => {
  const a = create();
  assert.equal(a.delay(16), 12);
  assert.equal(a.delay(17), 0);
  assert.ok(Object.isFrozen(a));
  assert.ok(Object.isFrozen(a.counts()));
  assert.notEqual(a.counts(), a.counts());
  for (let seed = 1; seed <= 999; seed++) verifyCounts(create({ seed }));
});

test("reordering requests and anchoring already established outcomes preserve the world", () => {
  const a = create({ seed: 201 });
  const expected = ranks.map(a.delay);
  const fixed = [16, 17, 0, 999, 44, 87].map(rank => ({ rank, delay: expected[rank] }));
  const b = create({ seed: 201, fixed });
  for (const rank of ranks.slice().reverse()) assert.equal(b.delay(rank), expected[rank]);
  assert.deepEqual(ranks.map(b.delay), expected);
});

test("contrary anchors consume only their actual quotas, independent of input order", () => {
  const fixed = [{ rank: 16, delay: 0 }, { rank: 17, delay: 30 }];
  const a = create({ fixed });
  const b = create({ fixed: fixed.slice().reverse() });
  fixed[0].delay = 12;
  fixed.length = 0;
  assert.equal(a.delay(16), 0);
  assert.equal(a.delay(17), 30);
  verifyCounts(a);
  assert.deepEqual(ranks.map(a.delay), ranks.map(b.delay));
});

test("empty residual buckets and a fully fixed group still balance", () => {
  const fixed = ranks.map(rank => ({ rank, delay: rank < 500 ? 0 : rank < 800 ? 12 : 30 }));
  for (const n of [500, 800, 999, 1000]) {
    const slots = create({ fixed: fixed.slice(0, n) });
    verifyCounts(slots);
    for (const { rank, delay } of fixed.slice(0, n)) assert.equal(slots.delay(rank), delay);
  }
});

test("out of range inputs, duplicate anchors and impossible quotas are rejected", () => {
  const a = create();
  for (const rank of [-1, 0.1, 1000, "0", NaN]) {
    assert.throws(() => a.delay(rank));
    assert.throws(() => create({ fixed: [{ rank, delay: 0 }] }));
  }
  for (const seed of [0, 1000, 1.5, "1"]) assert.throws(() => create({ seed }));
  assert.throws(() => create({ fixed: [{ rank: 12, delay: 3 }] }));
  assert.throws(() => create({ fixed: Array(2).fill({ rank: 0, delay: 0 }) }), /Duplicate/);
  for (const [delay, limit] of [[0, 500], [12, 300], [30, 200]]) {
    const fixed = ranks.slice(0, limit + 1).map(rank => ({ rank, delay }));
    assert.throws(() => create({ fixed }), /quota/);
  }
});
