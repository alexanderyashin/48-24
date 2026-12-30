"use strict";
// A ledger of distinguished objects in one scenario. A flow rank is never an ID.
const Identity = (TransitionModel => {
  const valid = x => Number.isSafeInteger(x) && x >= 0;
  const named = x => typeof x === "string" && x.trim() !== "";
  function check(ok, why) { if (!ok) throw new Error(why); }
  const fields = {
    vessel: ["sell", "rename", "repair"],
    mill: ["sell", "rename", "expand"],
    works: ["sell", "rename", "expand"],
    bridge: ["sell", "rename", "expand"],
    town: ["rename", "resize"]
  };
  function validate(row) {
    check(named(row.kind) && Object.hasOwn(fields,row.kind) && named(row.owner) && named(row.place) &&
      named(row.name) && valid(row.size) && row.size > 0 && valid(row.rev) &&
      valid(row.at) && valid(row.born) && row.at >= row.born && valid(row.wear) &&
      typeof row.closed === "boolean", "Invalid object");
    return Object.freeze({ ...row, parents:Object.freeze([...row.parents]) });
  }

  function create(save) {
    const rows = new Map(), flows = new Map();
    let floor = 0;
    function put(x) { rows.set(x.id,x); return x; }
    function get(id) {
      check(rows.has(id), "Missing identity");
      return rows.get(id);
    }
    function current(ref, at) {
      const row = get(ref.id);
      check(!row.closed && row.rev === ref.rev, "Closed or stale identity");
      check(valid(at) && at >= Math.max(floor,row.at), "Busy or backdated");
      return row;
    }
    function draft({kind,owner,place,name,size,wear=0},at,parents=[],offset=1) {
      check(valid(at) && at >= floor, "Backdated creation");
      return validate({ id:"I"+(rows.size+offset), kind, owner, place, name, size,
        born:at, at, rev:0, closed:false, wear, parents });
    }
    function issue(spec, at) { return put(draft(spec,at)); }
    function next(x, at, patch) {
      return validate({ ...x, ...patch, rev:x.rev+1, at });
    }
    // Only the named event may change its field. No similarity-based upsert.
    function change(ref, at, event, value) {
      const x = current(ref,at);
      check(named(event) && fields[x.kind].includes(event), "Invalid continuation");
      if (event === "expand") check(value > x.size, "No expansion");
      if (event === "repair") check(value < x.wear, "No repair");
      const key = {rename:"name",sell:"owner",expand:"size",resize:"size",repair:"wear"}[event];
      return put(next(x,at,{[key]:value}));
    }
    function close(ref,at) { return put(next(current(ref,at),at,{closed:true})); }
    // One productive site. A merger here replaces whole plants, not just owners.
    function replace(refs, parts, at) {
      const old = refs.map(ref => current(ref,at)), ids = old.map(x => x.id);
      check(new Set(ids).size === ids.length &&
        ((ids.length === 1 && parts.length > 1) || (ids.length > 1 && parts.length === 1)),
        "Expected split or fusion");
      const {kind,place} = old[0];
      check(["mill","works"].includes(kind) && old.every(x => x.kind===kind && x.place===place),
        "Incompatible predecessors");
      const fresh = parts.map(({name,owner,size},i) =>
        draft({name,owner,size,kind,place},at,ids,i+1));
      const total = group => group.reduce((n,x) => n + BigInt(x.size),0n);
      check(total(old) === total(fresh), "Unbalanced capacity");
      old.map(x => next(x,at,{closed:true})).forEach(put);
      return fresh.map(put);
    }
    function view(spec) {
      const {inspect} = TransitionModel.open(spec);
      return Object.freeze({ inspect });
    }
    // The projected endpoint is available at 'end'. Nothing can spend it earlier.
    function book(input) {
      const s = structuredClone(input);
      check(!flows.has(s.key) && named(s.origin) && named(s.destination) &&
        valid(s.depart) && s.depart >= floor && s.depart < s.start, "Invalid leg");
      const flow = view(s); // Also rejects duplicate slots and conflicting pins.
      const writes = (s.pins ?? []).map(pin => {
        const x = current(pin,s.depart);
        check(x.kind==="vessel" && x.place===s.origin && x.owner===s.owner, "Incompatible leg");
        const load = Math.floor(s.kg/s.count) + Number(pin.rank < s.kg % s.count);
        check(x.size >= load, "Overloaded vessel");
        return next(x,s.end,{place:s.destination});
      });
      writes.forEach(put);
      const record = {spec:s,flow};
      flows.set(s.key,record);
      return Object.freeze({inspect(...args) {
        check(flows.get(s.key)===record, "Expired leg");
        return record.flow.inspect(...args);
      }});
    }
    // Evidence first distinguishes a previously anonymous share. Preserve both
    // the placement and cargo. Existing identities must be booked by reference.
    function distinguish(key,rank,evidence) {
      check(flows.has(key), "Unavailable leg");
      const {spec,flow} = flows.get(key);
      check(valid(rank) && rank<spec.count, "Unknown share");
      const width = Math.floor((spec.end-spec.start)/spec.count);
      const from = spec.start+rank*width;
      const [unit] = flow.inspect(from,from+width).result;
      check(unit.id===null && unit.from>=floor && evidence.size>=unit.kg &&
        !Object.hasOwn(evidence,"id"), "Invalid new anchor");
      const x = draft({kind:"vessel",name:evidence.name,owner:spec.owner,
        place:spec.destination,size:evidence.size},unit.from);
      const pin = {id:x.id,rank,at:unit.from};
      const revised = {...spec,pins:[...(spec.pins??[]),pin]};
      const updated = view(revised);
      const booked = put(next(x,spec.end,{}));
      Object.assign(flows.get(key),{spec:revised,flow:updated});
      return booked;
    }
    function inspect(key,...args) {
      check(flows.has(key), "Unavailable leg");
      return flows.get(key).flow.inspect(...args);
    }
    function advance(at) {
      check(valid(at) && at >= floor, "Backdated horizon");
      floor = at;
      for (const [k,v] of flows) if (v.spec.end <= at) flows.delete(k);
    }
    function snapshot() {
      return structuredClone({floor,rows:[...rows.values()],legs:[...flows.values()].map(v=>v.spec)});
    }
    // Trusted checkpoints only. Committed bookings have already advanced the rows.
    if (save) {
      const copy = structuredClone(save);
      check(valid(copy.floor), "Invalid checkpoint");
      floor = copy.floor;
      for (const x of copy.rows) {
        check(x.id==="I"+(rows.size+1) && x.parents.every(id=>get(id).closed), "Invalid history");
        put(validate(x));
      }
      for (const spec of copy.legs) {
        check(!flows.has(spec.key) && spec.end>floor, "Invalid saved leg");
        flows.set(spec.key,{spec,flow:view(spec)});
      }
    }
    return Object.freeze({ issue, get, change, close, replace, book, distinguish, inspect, advance, snapshot });
  }
  return Object.freeze({create});
})(typeof module !== "undefined" && module.exports ? require("../transitions/transition") : Transition);
if (typeof module !== "undefined" && module.exports) module.exports = Identity;
