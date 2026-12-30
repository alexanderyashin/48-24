/* A single approach per voyage, one FIFO berth per call. Index route windows
   once. Only an addressed probe resolves a member of the statistical group. */
"use strict";
const BerthTraffic = (Slots => {
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const name = s => typeof s === "string" && s.trim().length > 0;
  const DAY = 1440;

  function create({ routes, seed = 1, fixed = [], risk = 0.01 }) {
    const slots = Slots.create({ seed, fixed, risk });
    const remaining = [...slots.counts()];
    const total = remaining.reduce((a,b) => a + b, 0);
    const index = new Map(), byBerth = new Map(), ranks = new Set();
    for (const { id, rank, anchor, berth, service } of routes) {
      if (!name(id) || index.has(id) || !valid(rank) || rank >= total || ranks.has(rank) ||
          !valid(anchor) || !name(berth) || !valid(service) || !service)
        throw new Error("Invalid or ambiguous voyage");
      ranks.add(rank);
      const route = { id, rank, berth, anchor, earliest: anchor + 5 * DAY, service };
      index.set(id, route);
      if (!byBerth.has(berth)) byBerth.set(berth, []);
      byBerth.get(berth).push(route);
    }

    // A guaranteed idle boundary cuts all earlier dependencies. Keep a
    // conservative upper bound on the end of the whole potential queue,
    // including waits caused by earlier contenders. No delay draws here.
    for (const calls of byBerth.values()) {
      calls.sort((a,b) => a.earliest - b.earliest || a.rank - b.rank);
      let until = 0, group = [];
      for (const route of calls) {
        if (route.earliest >= until) group = [];
        group.push(route);
        route.group = group;
        until = Math.max(until, route.anchor + 7 * DAY) + route.service;
        if (!valid(until)) throw new Error("Unsafe time bound");
      }
    }

    // Overlapping demands share one material member. The retained set of
    // queried IDs is an author counter for this bounded experiment only.
    const active = new Map(), computed = new Set();
    function open(id) {
      const target = index.get(id);
      if (!target) throw new Error("Unknown voyage");
      const held = new Map();
      let closed = false, sample = null, reason = null;
      function hold(route) {
        if (held.has(route.id)) return held.get(route.id);
        let member = active.get(route.id);
        if (!member) {
          const days = slots.days(route.rank);
          const bin = days === null ? 3 : days - 5;
          if (!(remaining[bin] > 0)) throw new Error("Exhausted outcome class");
          remaining[bin]--;
          // This is an endpoint, with no object in the space between ports.
          const arrival = days === null ? null : route.anchor + days * DAY;
          member = { route, bin, arrival, references: 0 };
          active.set(route.id, member);
          computed.add(route.id);
        }
        member.references++;
        held.set(route.id, member);
        return member;
      }
      const ship = hold(target);

      // The sensor sees only the named hull at its assigned berth. It does
      // not learn why a vessel is absent, its ETA, or the identity of a rival.
      function observe(at) {
        if (closed || !valid(at) || (sample && sample.asOf !== at))
          throw new Error("Observation is closed or already dated");
        if (sample) return sample;
        let present = false;
        reason = { state: ship.arrival === null ? "lost" : "noArrivalYet" };
        if (ship.arrival !== null && ship.arrival <= at) {
          const prior = [];
          for (const other of target.group) {
            if (other.earliest > ship.arrival) break;
            if (other === target ||
                (other.earliest === ship.arrival && other.rank > target.rank)) continue;
            const candidate = hold(other);
            if (candidate.arrival === null) continue;
            if (candidate.arrival < ship.arrival ||
                (candidate.arrival === ship.arrival && other.rank < target.rank))
              prior.push(candidate);
          }
          prior.sort((a,b) => a.arrival - b.arrival || a.route.rank - b.route.rank);
          let free = 0;
          let occupying = null;
          for (const row of prior) {
            const begin = Math.max(free, row.arrival);
            free = begin + row.route.service;
            if (begin <= at && at < free) occupying = row.route.id;
          }
          const start = Math.max(free, ship.arrival);
          present = start <= at && at < start + target.service;
          reason = { arrived: ship.arrival, days: (ship.arrival - target.anchor) / DAY,
            state: present ? "berthed" : at < start ? "waiting" : "departed", occupying };
        }
        sample = Object.freeze({ asOf: at, value: present });
        return sample;
      }
      function close() {
        if (closed) return false;
        closed = true;
        for (const [key, member] of held) {
          if (--member.references === 0) {
            active.delete(key);
            remaining[member.bin]++;
          }
        }
        held.clear();
        return true;
      }
      return Object.freeze({ observe, close, dependencies: () => [...held.keys()],
        explain: () => reason && { ...reason } });
    }

    function stats() {
      return { total, remaining: [...remaining], active: active.size, pooled: total - active.size,
        counts: slots.counts(), computed: computed.size, ids: [...active.keys()] };
    }
    return Object.freeze({ open, stats });
  }
  return Object.freeze({ create });
})(typeof module !== "undefined" && module.exports ? require("./slots") : PassageSlots);
if (typeof module !== "undefined" && module.exports) module.exports = BerthTraffic;
