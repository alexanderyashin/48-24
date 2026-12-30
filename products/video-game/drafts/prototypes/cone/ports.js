"use strict";
// Closed-form visits to distant ports. Times are integer minutes, amounts
// are tonnes. Each group has the same route, times and cargo per vessel.
const PortGroups = (Clock => {
  const DAY = 1440;
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const name = s => typeof s === "string" && s.trim().length > 0;
  const amount = n => {
    if (!valid(n)) throw new Error("Invalid quantity or time");
    return n;
  };

  function times({ departed, travel, wait, service }) {
    const arrival = amount(amount(departed) + amount(travel));
    const ready = amount(arrival + amount(wait));
    const departure = amount(ready + amount(service));
    return Object.freeze({ arrival, ready, departure });
  }
  const inPort = ({ arrival, departure }, at) => arrival <= at && at < departure;

  // 'reserved' is a dedicated allocation of the outbound product.
  // Never borrow from another group's stock. Exchange occurs once at exit.
  function visit({ id, port, count, departed, travel, wait, service,
                   unload, load, reserved, capacity }) {
    if (![id, port, unload?.product, load?.product].every(name) ||
        !amount(count) || amount(capacity) < Math.max(amount(unload.tonnes), amount(load.tonnes)))
      throw new Error("Invalid port call or capacity");
    const inbound = amount(count * unload.tonnes), outbound = amount(count * load.tonnes);
    if (amount(reserved) < outbound) throw new Error("Insufficient reservation");
    const timing = times({ departed, travel, wait, service });
    function at(t) {
      if (amount(t) < departed) throw new Error("Before dispatch");
      const done = t >= timing.departure;
      return {
        present: inPort(timing, t) ? count : 0,
        arrivals: t >= timing.arrival ? count : 0, departures: done ? count : 0,
        inboundAboard: done ? 0 : inbound, unloaded: done ? inbound : 0,
        outboundAshore: reserved - (done ? outbound : 0), loaded: done ? outbound : 0
      };
    }
    return Object.freeze({ id, port, count, ...timing, at,
      inboundProduct: unload.product, outboundProduct: load.product });
  }

  // Fixed port offsets. Allocate once for a roster, then retain the
  // assignment. A call exactly at the local cutoff is included.
  function phaseFor(index, total, slots) {
    if (!valid(index) || !valid(total) || index >= total || !valid(slots) ||
        !slots || DAY % slots || !valid(index * slots)) throw new Error("Invalid port phase");
    return Math.floor(index * slots / total) * (DAY / slots);
  }
  function registerAt(arrival, phase) {
    if (!valid(phase) || phase >= DAY) throw new Error("Invalid registration time");
    return amount(amount(arrival) + (phase - arrival % DAY + DAY) % DAY);
  }

  // One alarm per non-empty port. No calls to visit.at() on registration.
  function schedule({ clock, port, phase, calls, register }) {
    const ids = new Set();
    const sorted = calls.map(call => {
      if (call.port !== port || ids.has(call.id)) throw new Error("Wrong port or duplicate call");
      ids.add(call.id);
      return { call, due: registerAt(call.arrival, phase) };
    }).sort((a,b) => a.due - b.due);
    let cursor = 0;
    function next() {
      if (cursor === sorted.length) return;
      clock.schedule(sorted[cursor].due, 1, now => {
        let count = 0, groups = 0;
        while (sorted[cursor]?.due === now) {
          count = amount(count + sorted[cursor++].call.count);
          groups++;
        }
        next();
        register({ id: port, at: now, count, groups });
      }, "port register");
    }
    next();
  }

  // Author comparison only. Both registration plans use the same calls.
  function run({ ports = 600, perPort = 100, slots = DAY } = {}) {
    if (!valid(ports) || !ports || ports > 10000 || !valid(perPort) || !perPort ||
        !valid(ports * perPort * 12)) throw new Error("Invalid fleet");
    phaseFor(0, ports, slots);
    const start = 6 * DAY, end = start + DAY - 1;
    const calls = Array.from({ length: ports }, (_, i) => visit({
      id: "G" + i, port: "Порт " + (i + 1), count: perPort, departed: 0,
      travel: start, wait: 120, service: 240, capacity: 12,
      unload: { product: "grain", tonnes: 12 }, load: { product: "coal", tonnes: 8 },
      reserved: 8 * perPort
    }));
    function compare(n) {
      const clock = Clock.create(0), load = new Array(DAY).fill(0);
      let first, last, registered = 0;
      function register(row) {
        const at = row.at - start;
        if (at < 0 || at >= DAY) throw new Error("Outside trial day");
        load[at]++;
        registered += row.count;
        last = { ...row, at };
        first ??= last;
      }
      calls.forEach((call, i) => schedule({ clock, port: call.port,
        phase: phaseFor(i, ports, n), calls: [call], register }));
      clock.advanceTo(end);
      if (registered !== ports * perPort || clock.pending()) throw new Error("Incomplete day");
      return { peak: Math.max(...load), load, first, last, registered };
    }
    const together = compare(1), spread = compare(slots);
    // One final author audit, independent of both registration plans.
    const totals = { arrivals: 0, departures: 0, unloaded: 0, loaded: 0 };
    for (const call of calls) {
      const snapshot = call.at(end);
      for (const key of Object.keys(totals)) totals[key] += snapshot[key];
    }
    return { ports, ships: ports * perPort, groups: calls.length, ...totals,
      peakTogether: together.peak, peakSpread: spread.peak, load: spread.load,
      first: spread.first, last: spread.last, registered: spread.registered };
  }
  return Object.freeze({ times, inPort, visit, phaseFor, registerAt, schedule, run });
})(typeof module !== "undefined" && module.exports ? require("../clock/clock") : SimulationClock);
if (typeof module !== "undefined" && module.exports) module.exports = PortGroups;
