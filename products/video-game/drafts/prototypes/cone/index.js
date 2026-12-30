"use strict";
// Candidate windows only. A matching record still requires local evidence.
const ContactIndex = (() => {
  const name = s => typeof s === "string" && s.trim().length > 0;
  const minute = t => Number.isSafeInteger(t) && t >= 0;

  function create() {
    const byId = new Map(), places = new Map();

    function remove(id) {
      const row = byId.get(id);
      if (!row) return false;
      const features = places.get(row.place);
      const bucket = features.get(row.feature);
      bucket.delete(id);
      if (!bucket.size) features.delete(row.feature);
      if (!features.size) places.delete(row.place);
      return byId.delete(id);
    }

    function put({ id, place, feature, from, until, count }) {
      if (!name(id) || !name(place) || !name(feature) ||
          !minute(from) || !minute(until) || from >= until ||
          !Number.isSafeInteger(count) || count < 1)
        throw new Error("Invalid observation window");

      // Validate and copy before replacing the old window, even on a move.
      const row = Object.freeze({ id, place, feature, from, until, count });
      const old = byId.get(id);
      if (old && (old.place !== place || old.feature !== feature)) remove(id);
      if (!places.has(place)) places.set(place, new Map());
      const features = places.get(place);
      if (!features.has(feature)) features.set(feature, new Map());
      features.get(feature).set(id, row);
      byId.set(id, row);
    }

    function match({ place, feature, at, from, until, id }) {
      const point = at !== undefined;
      const validTime = point ? minute(at) && from === undefined && until === undefined :
        minute(from) && minute(until) && from < until;
      if (!name(place) || !name(feature) || !validTime ||
          (id !== undefined && !name(id))) throw new Error("Invalid observation query");
      const rows = [];
      let examined = 0;
      const bucket = places.get(place)?.get(feature);
      if (!bucket || (id !== undefined && !bucket.has(id))) return { rows, examined };
      const candidates = id === undefined ? bucket.values() : [bucket.get(id)];
      for (const row of candidates) {
        examined++;
        const overlaps = point ? row.from <= at && at < row.until :
          row.from < until && from < row.until;
        if (overlaps) rows.push(row);
      }
      return { rows, examined };
    }

    return Object.freeze({ put, remove, match });
  }
  return Object.freeze({ create });
})();
if (typeof module !== "undefined" && module.exports) module.exports = ContactIndex;
