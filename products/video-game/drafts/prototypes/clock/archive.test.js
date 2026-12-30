"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const PortArchive = require("./archive");

const create = () => PortArchive.create("archive-X");
const seal = () => ({ to: "archive-X", id: "seal-D1", at: 1080, kind: "seal",
  book: "D1", rows: [{ id: "V1", arrived: 617 }] });
const addendum = () => ({ to: "archive-X", id: "note-1", at: 1100, kind: "addendum",
  book: "D1", text: "Arrival time disputed" });

test("only addressed signals change an archive, reads leave it idle", () => {
  const a = create();
  assert.equal(a.apply({ ...seal(), to: "archive-Y" }), false);
  assert.equal(a.read("D1"), null);
  assert.equal(a.apply(seal()), true);
  const closed = a.read("D1");
  assert.equal(a.apply({ ...addendum(), to: "archive-Y" }), false);
  assert.equal(a.read("D1"), closed);
  assert.equal(a.apply(addendum()), true);
  assert.equal(create().read("D1"), null);
});

test("sealed rows are detached and immutable, earlier snapshots survive amendments", () => {
  const a = create(), input = seal();
  a.apply(input);
  const closed = a.read("D1");
  input.rows[0].arrived = 700;
  input.rows.length = 0;
  assert.throws(() => { closed.rows[0].id = "V2"; }, TypeError);
  assert.throws(() => closed.rows.pop(), TypeError);
  assert.throws(() => { closed.sealedAt = 1200; }, TypeError);
  a.apply(addendum());
  const revised = a.read("D1");
  assert.deepEqual(closed, { book: "D1", sealedAt: 1080, rows: seal().rows, addenda: [] });
  assert.equal(revised.rows, closed.rows);
  assert.deepEqual(revised.addenda, [{ id: "note-1", at: 1100, text: addendum().text }]);
  assert.throws(() => { revised.addenda[0].text = "Changed"; }, TypeError);
  assert.throws(() => revised.addenda.pop(), TypeError);
  a.apply({ ...addendum(), id: "note-2", at: 1110, text: "Confirmed" });
  assert.equal(revised.addenda.length, 1);
  assert.equal(a.read("D1").addenda.length, 2);
});

test("exact replays are inert, conflicting IDs and resealing fail atomically", () => {
  const a = create();
  a.apply(seal());
  a.apply(addendum());
  const snapshot = a.read("D1");
  assert.equal(a.apply({ ...seal(), rows: [{ arrived: 617, id: "V1" }] }), false);
  assert.equal(a.apply(addendum()), false);
  for (const change of [
    { ...seal(), at: 1081 }, { ...seal(), rows: [] }, { ...seal(), book: "D2" },
    { ...seal(), rows: [{ id: "V1", arrived: 620 }] }, { ...seal(), id: "note-1" },
    { ...addendum(), text: "Other" }, { ...addendum(), id: "seal-D1" }
  ]) assert.throws(() => a.apply(change), /Conflicting replay/);
  assert.throws(() => a.apply({ ...seal(), id: "another" }), /already sealed/);
  assert.equal(a.read("D1"), snapshot);
  assert.equal(a.read("D2"), null);
});

test("failed signals do not reserve IDs or create books", () => {
  const a = create();
  assert.throws(() => a.apply(addendum()), /Unknown book/);
  assert.throws(() => a.apply({ ...seal(), kind: "tick" }), /Unknown archive operation/);
  assert.throws(() => a.apply({ ...seal(), id: "" }), /Invalid archive signal/);
  assert.throws(() => a.apply({ ...seal(), at: 600 }), /Invalid arrival/);
  assert.equal(a.read("D1"), null);
  assert.equal(a.apply(seal()), true);
  assert.throws(() => a.apply({ ...addendum(), at: 600 }), /predates/);
  assert.equal(a.apply(addendum()), true);
});
