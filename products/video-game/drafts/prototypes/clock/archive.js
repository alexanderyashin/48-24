"use strict";
const PortArchive = (() => {
  const validText = s => typeof s === "string" && s.trim().length > 0;
  const validTime = t => Number.isSafeInteger(t) && t >= 0;

  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  function copyRows(rows, at) {
    check(Array.isArray(rows), "Invalid rows");
    return Object.freeze(Array.from(rows, row => {
      check(row && Object.keys(row).every(k => k === "id" || k === "arrived") &&
        validText(row.id) && validTime(row.arrived) && row.arrived <= at, "Invalid arrival");
      return Object.freeze({ id: row.id, arrived: row.arrived });
    }));
  }

  function sameRows(a, b) {
    return a.length === b.length && a.every((r, i) =>
      r.id === b[i].id && r.arrived === b[i].arrived);
  }

  function create(address) {
    check(validText(address), "Invalid archive address");
    const books = new Map();
    const index = new Map(); // Signal ID → book and optional reference to its addendum.

    function apply(signal) {
      if (signal?.to !== address) return false;
      const { id, book, kind, at, text } = signal;
      check(validText(id) && validText(book) && validTime(at), "Invalid archive signal");
      check(kind === "seal" || kind === "addendum", "Unknown archive operation");
      const seal = kind === "seal";
      const fields = ["to", "id", "book", "kind", "at", seal ? "rows" : "text"];
      check(Object.keys(signal).every(k => fields.includes(k)), "Unknown archive field");
      const rows = seal ? copyRows(signal.rows, at) : null;
      if (!seal) check(validText(text), "Invalid addendum");

      const current = books.get(book);
      const old = index.get(id);
      if (old) {
        check(old.book === book && (seal
          ? !old.note && current.sealedAt === at && sameRows(current.rows, rows)
          : old.note?.at === at && old.note.text === text), "Conflicting replay");
        return false;
      }

      let note = null;
      if (seal) {
        check(!current, "Book already sealed");
        books.set(book, Object.freeze({ book, sealedAt: at, rows, addenda: Object.freeze([]) }));
      } else {
        check(current, "Unknown book");
        check(at >= current.sealedAt, "Addendum predates seal");
        note = Object.freeze({ id, at, text });
        const addenda = Object.freeze([...current.addenda, note]);
        books.set(book, Object.freeze({ ...current, addenda }));
      }
      index.set(id, { book, note });
      return true;
    }

    return Object.freeze({ apply, read: book => books.get(book) ?? null });
  }

  return Object.freeze({ create });
})();
if (typeof module !== "undefined" && module.exports) module.exports = PortArchive;
