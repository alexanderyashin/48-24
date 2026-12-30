/* 48/24 · synthetic four-port experiment. Integer minutes, metres, kg fuel, t grain. */
"use strict";
const Voyage = (() => {
  const calls = [
    // End of service is the single transfer boundary at each call.
    { port: "A", meters: 0, service: 360, bunker: 600, lag: 60 },
    { port: "B", meters: 72000, service: 120, bunker: 900, lag: 180 },
    { port: "C", meters: 216000, service: 120, bunker: 1080, lag: 300 },
    { port: "D", meters: 432000, service: 120, bunker: 0, lag: 180 },
  ];
  const lots = [
    { id: "AB", tonnes: 40, from: "A", to: "B" },
    { id: "AD", tonnes: 60, from: "A", to: "D" },
    { id: "CD", tonnes: 20, from: "C", to: "D" },
  ];
  const speed = 200, day = 1440, printTime = 480;
  const vessel = "V1";
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  function clock(t) {
    check(Number.isSafeInteger(t) && t >= 0 && t <= 5100, "Outside scenario");
  }

  // This projection has no vessel position, world state or planned route as input.
  function edition(messages, at, office = "main") {
    clock(at);
    const issued = at < printTime ? null :
      printTime + day * Math.floor((at - printTime) / day);
    let latest = null;
    if (issued !== null) {
      for (const m of messages) {
        if (m.office !== office || m.vessel !== vessel || m.received > issued) continue;
        check(Number.isSafeInteger(m.observed) && Number.isSafeInteger(m.received)
          && 0 <= m.observed && m.observed <= m.received, "Invalid message time");
        if (!latest || m.observed > latest.observed ||
          (m.observed === latest.observed && m.id > latest.id)) latest = m;
      }
    }
    const report = latest && Object.freeze({
      port: latest.port, observed: latest.observed, received: latest.received,
      kind: latest.kind, id: latest.id, source: latest.source,
    });
    return Object.freeze({ issued, report });
  }

  function create({ blocked = true, stop = false } = {}) {
    check(typeof blocked === "boolean" && typeof stop === "boolean", "Invalid scenario");
    const events = [], messages = [], demands = new Set();
    const location = Object.fromEntries(lots.map(l => [l.id, l.from]));
    const stores = Object.fromEntries(calls.map(c => [c.port, c.bunker]));
    let t = 0, index = 0, phase = "service", next = calls[0].service, steps = 0;
    let meters = 0, fuel = 0, burned = 0;
    let interrupt = stop ? 960 : Infinity;
    // Unmarked units of one lot are interchangeable under the declared operations.
    // Once inspected, an individual one-tonne unit has a persistent identity.
    const marks = new Map();
    let units = null;
    const aboard = () => lots.filter(l => location[l.id] === vessel);
    const cargoAt = place => lots.reduce((s, l) =>
      s + (location[l.id] === place ? l.tonnes : 0), 0);
    function expand() {
      units = aboard().flatMap(l => Array.from({ length: l.tonnes }, (_, i) => {
        const id = l.id + "/" + (i + 1);
        return { id, mark: marks.get(id) ?? null };
      }));
    }
    function retain() {
      if (!units) return;
      for (const u of units) if (u.mark !== null) marks.set(u.id, u.mark);
      units = null;
    }
    // A user of detail can be a nearby observer or a remote inspection request.
    function demand(id, active) {
      check(typeof id === "string" && id.length && typeof active === "boolean",
        "Invalid demand");
      if (active) demands.add(id);
      else demands.delete(id);
      if (demands.size && !units) expand();
      if (!demands.size) retain();
    }
    function inspect(id, mark) {
      check(units, "Inspection requires detail");
      const unit = units.find(u => u.id === id);
      check(unit, "Unit not aboard");
      if (mark !== undefined) {
        check(typeof mark === "string" && mark.length > 0 && unit.mark === null,
          "Invalid or duplicate seal");
        unit.mark = mark;
        events.push({ time: t, kind: "seal", place: place(), id, mark });
      }
      return unit.mark;
    }
    const underway = () => phase === "sailing" || phase === "halted";
    const place = () => calls[index].port + (underway() ? calls[index + 1].port : "");
    function log(kind) {
      events.push({ time: t, kind, place: place() });
    }
    function sail() {
      phase = "sailing";
      next = t + (calls[index + 1].meters - meters) / speed;
      check(Number.isSafeInteger(next) && next > t && fuel >= next - t, "Leg infeasible");
    }
    function transfer() {
      const c = calls[index];
      const p = c.port;
      retain();
      for (const l of lots) {
        if (l.to === p) {
          check(location[l.id] === vessel, "Missing consignment");
          location[l.id] = p;
        }
        if (l.from === p) {
          check(location[l.id] === p, "Consignment unavailable");
          location[l.id] = vessel;
        }
      }
      fuel += stores[p];
      stores[p] = 0;
      if (demands.size) expand();
      const last = index === calls.length - 1;
      const kind = last ? "finish" : "depart";
      log(kind);
      messages.push({ id: "V1-" + p, vessel, office: "main", port: p,
        source: p, observed: t, received: t + c.lag, kind });
      if (last) {
        phase = "done";
        next = Infinity;
      } else sail();
    }
    function transition() {
      if (phase === "service") return transfer();
      if (phase === "halted") {
        log("resume");
        return sail();
      }
      if (phase === "sailing") {
        index++;
        phase = "waiting";
        check(meters === calls[index].meters, "Off route");
        log("arrive");
        if (blocked && calls[index].port === "C" && t < 2040) {
          next = 2040;
          return;
        }
      }
      check(phase === "waiting", "Invalid event");
      log("berth");
      phase = "service";
      next = t + calls[index].service;
    }
    function advanceTo(target) {
      clock(target);
      check(target >= t, "Cannot rewind a live voyage");
      while (t < target) {
        // A running micro solver takes one-minute steps. Background travel jumps
        // to the nearest physical event, intervening command or requested time.
        const end = Math.min(target, next, interrupt, units ? t + 1 : Infinity);
        const dt = end - t;
        check(dt > 0, "Time stalled");
        if (phase === "sailing") {
          meters += speed * dt;
          fuel -= dt;
          burned += dt;
        }
        t = end;
        steps++;
        if (t === interrupt) {
          check(phase === "sailing" && place() === "BC", "Unexpected stop");
          interrupt = Infinity;
          phase = "halted";
          next = t + 120;
          log("stop");
        }
        if (t === next) transition();
      }
    }
    function read() {
      const marked = new Map(marks);
      if (units) for (const u of units) if (u.mark !== null) marked.set(u.id, u.mark);
      const cargo = cargoAt(vessel);
      const grain = Object.fromEntries(calls.map(c => [c.port, cargoAt(c.port)]));
      check(cargo + Object.values(grain).reduce((a,b) => a+b, 0) === 120, "Grain balance");
      check(fuel >= 0 && fuel + burned + Object.values(stores).reduce((a,b) => a+b, 0)
        === 2580, "Fuel balance");
      check(!units || units.length === cargo, "Hold mismatch");
      const truth = { time: t, vessel, phase, meters, fuel, burned, cargo, grain,
        leg: underway() ? place() : null, port: underway() ? null : place(),
        location: { ...location }, bunkers: { ...stores },
        marks: Object.fromEntries(marked), mode: units ? "micro" : "macro", steps,
        events: events.map(e => ({ ...e })),
      };
      return { truth, office: edition(messages, t) };
    }
    return { advanceTo, demand, inspect, read, office: () => edition(messages, t) };
  }

  function run({ at = 1920, blocked = true, stop = false, mode = "adaptive",
                 sealAt = null } = {}) {
    clock(at);
    check(["macro", "micro", "adaptive"].includes(mode), "Unknown mode");
    const v = create({ blocked, stop });
    if (mode === "micro") v.demand("continuous", true);
    // Two intervals of direct observation. A separate inspection can overlap them.
    const windows = mode === "adaptive" ?
      [[930, true], [1020, false], [1910, true], [1930, false]] : [];
    if (sealAt !== null) {
      clock(sealAt);
      check(sealAt <= at, "Future inspection");
      windows.push([sealAt, "seal"]);
    }
    for (const [time, action] of windows.sort((a, b) => a[0] - b[0])) {
      if (time > at) break;
      v.advanceTo(time);
      if (action === "seal") {
        v.demand("inspection", true);
        v.inspect("AD/13", "S7");
        v.demand("inspection", false);
      } else v.demand("observer", action);
    }
    v.advanceTo(at);
    return v.read();
  }

  return Object.freeze({ run, create, edition });
})();
if (typeof module !== "undefined" && module.exports) module.exports = Voyage;
if (typeof window !== "undefined") window.Voyage = Voyage;
