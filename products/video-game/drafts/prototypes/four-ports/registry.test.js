/* node --test registry.test.js */
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { create, restore } = require("./registry.js");

function row(seq, action, date = "1911-01-01", id = "V1") {
  return { seq, date, id, action };
}

test("the 1000th entry seals a dated volume, independent of calendar years", () => {
  const b = create();
  for (let seq = 1; seq <= 999; seq++) {
    const date = seq <= 500 ? "1914-10-12" : "1915-06-11";
    assert.equal(b.record(row(seq, "admit", date, "V" + seq)), true);
  }
  assert.equal(b.archived().length, 0);
  assert.equal(b.current().entries.length, 999);
  b.record(row(1000, "repair", "1916-02-29"));
  const [book] = b.archived();
  assert.equal(book.from, "1914-10-12");
  assert.equal(book.to, "1916-02-29");
  assert.equal(book.entries.length, 1000);
  assert.deepEqual(b.current(), { number: 2, from: null, to: null, entries: [] });
  assert.equal(b.status("V1"), "repair");
  b.record(row(1001, "return", "1916-03-01"));
  assert.equal(b.current().from, "1916-03-01");
  assert.deepEqual(b.counts(), { active: 999, repair: 0, removed: 0 });
  assert.throws(() => { book.entries[0].action = "remove"; }, TypeError);
});

test("only administrative traces survive, repair and decommissioning enforce availability", () => {
  const b = create();
  assert.equal(b.status("V1"), null);
  assert.throws(() => b.record(row(1, "remove")), /transition/);
  const a = row(1, "admit");
  b.record(a);
  a.id = "changed";
  assert.equal(b.status("V1"), "active");
  assert.throws(() => b.record(row(2, "admit")), /transition/);
  assert.throws(() => b.record(row(2, "return")), /transition/);
  assert.throws(() => b.record(row(2, "depart")), /Invalid/);
  assert.throws(() => b.record({ ...row(2, "repair"), log: "42" }), /field/);
  assert.throws(() => b.record({ ...row(2, "repair"), reason: "sale" }), /reason/);
  b.record(row(2, "repair"));
  assert.deepEqual(b.counts(), { active: 0, repair: 1, removed: 0 });
  assert.throws(() => b.record(row(3, "repair")), /transition/);
  b.record({ ...row(3, "remove"), reason: "sale" });
  assert.equal(b.status("V1"), "removed");
  assert.throws(() => b.record(row(4, "return")), /transition/);
  assert.throws(() => b.record(row(4, "admit")), /transition/);
  assert.deepEqual(b.current().entries, [
    row(1, "admit"), row(2, "repair"), { ...row(3, "remove"), reason: "sale" },
  ]);
});

test("the sequence is idempotent and contiguous across volumes and reloads", () => {
  const b = create({ capacity: 2 });
  const a = row(1, "admit");
  b.record(a);
  assert.equal(b.record(a), false);
  assert.throws(() => b.record(row(1, "repair")), /Conflicting/);
  assert.throws(() => b.record(row(3, "repair")), /gap/);
  assert.throws(() => b.record(row(2, "repair", "1910-01-01")), /Backdated/);
  assert.throws(() => b.record(row(2, "repair", "1911-02-29")), /Invalid/);
  b.record(row(2, "repair"));
  b.record(row(3, "return"));
  const s = JSON.parse(JSON.stringify(b.snapshot()));
  const c = restore(s);
  s.books[0].entries[0].id = "changed";
  assert.equal(c.record(a), false);
  assert.deepEqual(c.snapshot(), b.snapshot());
  c.record({ ...row(4, "remove"), reason: "loss" });
  assert.equal(c.status("V1"), "removed");
  assert.deepEqual(c.counts(), { active: 0, repair: 0, removed: 1 });
  assert.equal(c.archived().length, 2);
  assert.equal(c.archived()[1].entries[1].reason, "loss");
  assert.equal(b.status("V1"), "active");
});

test("an external archive receives each immutable volume once, no closed rows in memory", () => {
  const sink = [];
  const archive = volume => sink.push(volume);
  const b = create({ capacity: 2, archive });
  b.record(row(1, "admit"));
  for (let seq = 2; seq <= 101; seq++)
    b.record(row(seq, seq % 2 ? "return" : "repair"));
  assert.equal(sink.length, 50);
  assert.equal(sink.at(-1).number, 50);
  assert.deepEqual(b.archived(), []);
  const s = JSON.parse(JSON.stringify(b.snapshot()));
  assert.deepEqual(s.opening.balances, [["V1", "repair"]]);
  assert.deepEqual(s.entries, [row(101, "return")]);
  assert.equal("books" in s, false);
  assert.throws(() => restore(s), /archive mode/);
  const c = restore(s, { archive });
  assert.equal(c.status("V1"), "active");
  assert.equal(c.record(row(100, "repair")), false);
  assert.equal(sink.length, 50);
  c.record(row(102, "remove"));
  assert.equal(sink.at(-1).number, 51);
  assert.deepEqual(sink.at(-1).entries, [row(101, "return"), row(102, "remove")]);
  assert.equal(restore(c.snapshot(), { archive }).status("V1"), "removed");
});

test("a failed synchronously archived row can be retried without a partial update", () => {
  let retry = false;
  const b = create({ capacity: 1, archive() {
    assert.throws(() => b.record(row(1, "admit")), /Reentrant/);
    if (!retry) throw new Error("offline");
  } });
  const before = b.snapshot();
  assert.throws(() => b.record(row(1, "admit")), /offline/);
  assert.deepEqual(b.snapshot(), before);
  assert.equal(b.status("V1"), null);
  retry = true;
  assert.equal(b.record(row(1, "admit")), true);
  assert.equal(b.current().number, 2);
  assert.equal(b.status("V1"), "active");
});

test("bad snapshots cannot redirect restored rows to an archive or fabricate book boundaries", () => {
  assert.throws(() => create({ capacity: 0 }), /capacity/);
  const b = create({ capacity: 2 });
  b.record(row(1, "admit"));
  b.record(row(2, "repair"));
  b.record(row(3, "return"));
  const s = b.snapshot();
  assert.throws(() => restore(s, { archive: () => assert.fail() }), /archive mode/);
  s.books[0].to = "1911-04-04";
  assert.throws(() => restore(s), /closed book/);
  const t = b.snapshot();
  t.entries[0].seq = 2;
  assert.throws(() => restore(t), /Duplicate/);
});
