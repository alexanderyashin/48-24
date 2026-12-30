"use strict";
// A finite flow through one contact area, expressed in minutes and kilograms.
// Ranks are positions in a dispatch, not permanent vehicle identities.
const Transition = (Index => {
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const name = s => typeof s === "string" && s.trim().length > 0;
  function open({ key, owner, count, kg, start, end, dwell, phase = 0, pins = [] }) {
    const width = Math.floor((end - start) / count);
    if (!name(key) || !name(owner) || ![count,kg,start,end,dwell,phase].every(valid) ||
        !count || !dwell || width < dwell || !Array.isArray(pins))
      throw new Error("Invalid flow or insufficient contact capacity");
    const fixed = new Map(), names = new Set(), active = new Map(), delayed = new Set();
    const base = i => start + i * width;
    for (const { rank, id, at } of pins) {
      if (!valid(rank) || rank >= count || !valid(at) || !name(id) || names.has(id) ||
          fixed.has(rank) || at < base(rank) || at > base(rank) + width - dwell)
        throw new Error("Conflicting anchor: split or refine this flow");
      fixed.set(rank, { id, at });
      names.add(id);
    }
    const mass = i => Math.floor(kg / count) + Number(i < kg % count);
    let held = 0, late = 0;
    function totals() {
      return { pooled: kg - held - late, held, late,
        count: count - active.size - delayed.size, selected: active.size, deferred: delayed.size };
    }
    function row(i) {
      const pin = fixed.get(i);
      // One admissible placement per cell. The phase belongs to the flow.
      const choices = width - dwell + 1;
      const at = pin?.at ?? base(i) + ((phase % choices + (i % 65521) * 317) % choices);
      return Object.freeze({ key, rank:i, id:pin?.id ?? null, owner, kg:mass(i),
        from:at, until:at + dwell });
    }

    // Half-open time windows. Only intersecting cells are candidates.
    function inspect(from, until, level = 4) {
      if (!valid(from) || !valid(until) || from >= until || ![2,3,4].includes(level))
        throw new Error("Invalid observation");
      const lo = Math.max(0, Math.floor((from - start) / width));
      const hi = Math.min(count, Math.ceil((until - start) / width));
      const members = [];
      let seen = 0, examined = 0, weight = 0;
      for (let rank = lo; rank < hi; rank++) {
        const unit = row(rank);
        examined++;
        if (unit.until <= from || unit.from >= until) continue;
        seen++;
        weight += unit.kg;
        if (level === 2) break;
        if (level === 4) members.push(unit);
      }
      const result = level === 2 ? seen > 0 : level === 3 ? { count:seen, kg:weight } : members;
      return { result, examined };
    }

    // Observation cannot reserve cargo. An actual operation owns a single
    // exclusive handle until it returns the mass or reschedules it once.
    function take(rank) {
      if (!valid(rank) || rank >= count || active.has(rank) || delayed.has(rank))
        throw new Error("Unavailable member");
      const member = row(rank);
      active.set(rank, member);
      held += member.kg;
      return member;
    }
    function fold(member, outcome = "unchanged") {
      if (!member || active.get(member.rank) !== member || !["unchanged","delay"].includes(outcome))
        throw new Error("Invalid or stale handoff");
      active.delete(member.rank);
      held -= member.kg;
      if (outcome === "delay") {
        delayed.add(member.rank);
        late += member.kg;
      }
    }
    return Object.freeze({ inspect, take, fold, totals });
  }
  // Build once per active horizon, outside the observer loop. The index knows
  // a place, a property and a window per flow, never a row per possible member.
  function directory() {
    const index = Index.create(), models = new Map();
    function add(place, feature, spec) {
      if (models.has(spec.key)) throw new Error("Duplicate flow");
      const flow = open(spec);
      index.put({ id:spec.key, place, feature, from:spec.start, until:spec.end, count:spec.count });
      models.set(spec.key, flow);
      return flow;
    }
    function inspect(scope, level) {
      const match = index.match(scope);
      const from = scope.at ?? scope.from, until = scope.at === undefined ? scope.until : from + 1;
      return match.rows.map(({ id }) => ({ key:id, ...models.get(id).inspect(from,until,level) }));
    }
    return Object.freeze({ add, inspect });
  }
  return Object.freeze({ open, directory });
})(typeof module !== "undefined" && module.exports ? require("../cone/index") : ContactIndex);
if (typeof module !== "undefined" && module.exports) module.exports = Transition;
