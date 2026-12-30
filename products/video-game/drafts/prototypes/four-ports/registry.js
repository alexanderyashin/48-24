/* 48/24 · one administrative register per fleet. Dates are inclusive civil dates.
 * seq is the 1-based position in this register's ordered input, never a voyage ID.
 */
"use strict";
const VesselRegistry = (() => {
  const fields = ["seq", "date", "id", "action", "reason"];
  const reasons = ["loss", "sale", "scrap", "transfer"];
  const states = ["active", "repair", "removed"];

  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  function validDate(s) {
    return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  }
  function validId(id) {
    return typeof id === "string" && /^[\p{L}\p{N}_.:-]+$/u.test(id);
  }
  function transition(before, action) {
    if (action === "admit" && before === undefined) return "active";
    if (action === "repair" && before === "active") return "repair";
    if (action === "return" && before === "repair") return "active";
    if (action === "remove" && (before === "active" || before === "repair")) return "removed";
    throw new Error("Invalid fleet transition");
  }
  function volume(number, rows) {
    return Object.freeze({ number, from: rows[0]?.date ?? null,
      to: rows.at(-1)?.date ?? null, entries: Object.freeze(rows.slice()) });
  }

  function open(capacity, archive, checkpoint) {
    check(Number.isSafeInteger(capacity) && capacity > 0, "Invalid book capacity");
    check(archive === undefined || typeof archive === "function", "Invalid archive");
    const fleet = new Map(), books = [];
    let sealed = 0, lastDate = null, entries = [], writing = false;
    const counts = { active: 0, repair: 0, removed: 0 };
    // Only the status at the start of the open book is needed for external recovery.
    let opening = null;
    if (checkpoint) {
      const { number, to, balances } = checkpoint;
      check(archive && Number.isSafeInteger(number) && number > 0 &&
        Number.isSafeInteger(number * capacity) && validDate(to) &&
        Array.isArray(balances) && balances.length > 0 && balances.length <= number * capacity,
        "Invalid archive checkpoint");
      for (const [id, state] of balances) {
        check(validId(id) && states.includes(state) && !fleet.has(id), "Invalid balance");
        fleet.set(id, state);
        counts[state]++;
      }
      sealed = number;
      lastDate = to;
      opening = { number, to, balances: [...fleet] };
    }

    function record(input) {
      check(!writing, "Reentrant archive write");
      check(input && Object.keys(input).every(k => fields.includes(k)), "Unknown registry field");
      const { seq, date, id, action, reason } = input;
      check(Number.isSafeInteger(seq) && seq > 0 && validDate(date) && validId(id) &&
        ["admit", "repair", "return", "remove"].includes(action), "Invalid entry");
      check(reason === undefined || (action === "remove" && reasons.includes(reason)), "Invalid removal reason");
      const first = sealed * capacity + 1;
      // A sealed book's positions are final. Checking their payload requires the archive.
      if (seq < first) return false;
      if (seq < first + entries.length) {
        const old = entries[seq - first];
        check(old.id === id && old.date === date && old.action === action &&
          old.reason === reason, "Conflicting replay");
        return false;
      }
      check(seq === first + entries.length, "Sequence gap");
      check(lastDate === null || date >= lastDate, "Backdated entry");
      const before = fleet.get(id), after = transition(before, action);
      const row = Object.freeze(reason === undefined ? { seq, date, id, action }
        : { seq, date, id, action, reason });
      const full = entries.length + 1 === capacity;
      if (full) {
        const closed = volume(sealed + 1, [...entries, row]);
        if (archive) {
          // A synchronous sink must durably accept or throw before the state advances.
          writing = true;
          try {
            const result = archive(closed);
            check(result !== false && typeof result?.then !== "function", "Archive not confirmed");
          } finally {
            writing = false;
          }
        } else books.push(closed);
      }
      if (before) counts[before]--;
      counts[after]++;
      fleet.set(id, after);
      lastDate = date;
      if (full) {
        sealed++;
        entries = [];
        if (archive) opening = { number: sealed, to: date, balances: [...fleet] };
      } else entries.push(row);
      return true;
    }

    function snapshot() {
      const base = { version: 1, capacity, entries };
      return structuredClone(archive ? { ...base, opening } : { ...base, books });
    }
    return Object.freeze({
      record, snapshot,
      status: id => fleet.get(id) ?? null,
      counts: () => ({ ...counts }),
      current: () => volume(sealed + 1, entries),
      archived: () => books.slice(),
    });
  }

  function create({ capacity = 1000, archive } = {}) {
    return open(capacity, archive, null);
  }
  function restore(saved, { archive } = {}) {
    check(saved?.version === 1 && Array.isArray(saved.entries) &&
      saved.entries.length < saved.capacity, "Invalid register snapshot");
    check(archive === undefined ? Array.isArray(saved.books) && !("opening" in saved)
      : "opening" in saved && !("books" in saved), "Use the same archive mode");
    const book = open(saved.capacity, archive, saved.opening);
    for (const old of saved.books ?? []) {
      check(old.number === book.current().number && Array.isArray(old.entries) &&
        old.entries.length === saved.capacity && old.from === old.entries[0].date &&
        old.to === old.entries.at(-1).date, "Invalid closed book");
      for (const row of old.entries) check(book.record(row), "Duplicate snapshot row");
    }
    for (const row of saved.entries) check(book.record(row), "Duplicate snapshot row");
    return book;
  }
  return Object.freeze({ create, restore });
})();
if (typeof module !== "undefined" && module.exports) module.exports = VesselRegistry;
if (typeof window !== "undefined") window.VesselRegistry = VesselRegistry;
