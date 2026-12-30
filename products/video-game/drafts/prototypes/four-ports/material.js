/* Author experiment. No player, messages or map access here. */
"use strict";
const MaterialVoyage = ((flow, accounts, voyage, registry) => {
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }

  // Independent exposure per passage. Geometric gaps skip whole runs of
  // survivors. Only losses need names for the register. Stable fleet order,
  // unaffected by which hold happens to be open. Synthetic PRNG for replay.
  function casualties(n, probability, seed, district, date) {
    check(Number.isSafeInteger(n) && n > 0 && Number.isFinite(probability) &&
      probability >= 0 && probability <= 1 && Number.isSafeInteger(seed), "Invalid risk");
    if (probability === 0) return [];
    let state = seed | 0;
    for (const c of district + "/" + date) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
    function draw() {
      state = (state + 0x6d2b79f5) | 0;
      let z = Math.imul(state ^ (state >>> 15), state | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return (((z ^ (z >>> 14)) >>> 0) + 0.5) / 4294967296;
    }
    const ids = [], logSurvival = Math.log1p(-probability);
    for (let i = 0; i < n;) {
      i += 1 + Math.floor(Math.log(draw()) / logSurvival);
      if (i <= n) ids.push("V" + i);
    }
    return ids;
  }

  function run(s, { mode = "healthy", probability = 0, seed = 1911, seal = false,
                    resolution = "adaptive", changes = [], insured = true } = {}) {
    const route = "kzn-nng", date = "1911-05-01", item = s.goods.indexOf("Зерно");
    const day = (Date.parse(date) - Date.parse(s.start)) / 86400000;
    const model = flow.compile(s);
    check(["healthy", "loss", "other", "risk"].includes(mode) &&
      ["macro", "micro", "adaptive"].includes(resolution) &&
      typeof seal === "boolean" && typeof insured === "boolean", "Invalid experiment");
    const book = registry.create(), claims = [];
    let seq = 0, receipt, witness = null, split, folded;
    function record(id, t, action) {
      book.record({ seq: ++seq, id, action, date: flow.date(s.start, t),
        ...(action === "remove" && { reason: "loss" }) });
    }

    function open(contract) {
      const { from, to, due, tonnes, fuelKg } = contract;
      check(from === "kzn" && to === "nng" && due === day + 4 && due < s.days &&
        s.routes[model.edges.get(route)].mode === "river", "Incompatible route or horizon");
      // This fixture has two equal loads and a 1 t indivisible inspection unit.
      const load = tonnes / 2;
      check(Number.isSafeInteger(load) && load >= (seal ? 13 : 1), "Incompatible cargo");
      record("V1", day, "admit");
      record("V2", day, "admit");
      let v = resolution === "macro" && !seal ? null : voyage.freight(contract, load);
      let lost = 0;
      return function step(t) {
        const elapsed = t - day;
        if (v && book.status("V1") === "active") {
          v.advanceTo(elapsed * 1440);
          v.demand("study", resolution === "micro" ? t < due :
            resolution === "adaptive" && elapsed === 0);
          if (seal && elapsed === 0) {
            v.demand("inspection", true);
            v.inspect("V1/13", "S7");
            v.demand("inspection", false);
          }
        }
        // One district boundary halfway through the leg, before today's
        // supply decisions. This is the only draw, including in micro mode.
        if (elapsed === 2) {
          const losses = mode === "loss" ? ["V1"] : mode === "other" ? ["V2"] :
            mode === "risk" ? casualties(2, probability, seed, route, date) : [];
          for (const id of losses) {
            record(id, t, "remove");
            lost += load;
            if (insured) claims.push({ id, owner: "F1", tonnes: load, status: "open" });
          }
        }
        const state = v?.read(), afloat = book.status("V1") === "active";
        const separate = afloat && state ? state.separate : 0;
        if (state) {
          check(state.tonnes === load && state.meters === contract.km * 1000 * (elapsed / 4)
            && state.spentKg === (fuelKg / 2) * (elapsed / 4), "Inconsistent leg");
        }
        if (elapsed === 0) {
          split = { total: tonnes, fuelKg, shareKg: state?.fuelKg ?? 0 };
        }
        if (seal && !witness && (!afloat || t === due)) {
          check(state.marks["V1/13"] === "S7", "Missing seal");
          witness = { unit: "V1/13", seal: "S7", outcome: afloat ? "delivered" : "lost" };
        }
        if (!afloat || t === due) v = null;
        return { separate, lost };
      };
    }

    function inspect(t, rest, vessel) {
      if (t === day) Object.assign(split, { rest, vessel });
      if (t === day + 1) folded = rest;
    }
    function receive(due, delivered) {
      check(!receipt, "Duplicate receipt");
      receipt = { due, delivered, lost: split.total - delivered };
    }
    const result = model.run(changes, true, [{ day, route, item, open, inspect, receive }]);
    // The test route can also carry other goods. Reconcile this dispatch
    // using the good-specific ledger rather than the sum over that route.
    const j = model.edges.get(route), x = j * model.G + item;
    check((result.cargoLoss?.[x] ?? 0) === receipt.lost, "Unreconciled loss");
    const balances = accounts.balances(s, model, result, model.ids.values());
    const traces = { entries: book.current().entries, ...book.counts(), claims, witness };
    return { result, balances, traces, receipt, split, folded };
  }

  function same(a, b) {
    if (a === b) return true;
    if (ArrayBuffer.isView(a)) return a.length === b?.length && a.every((v, i) => v === b[i]);
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    return Object.keys(a).length === Object.keys(b).length &&
      Object.keys(a).every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
  }

  function trial(s, options) {
    const model = flow.compile(s), base = model.run(options?.changes);
    const a = run(s, { ...options, resolution: "adaptive" });
    const matched = ["macro", "micro"].every(resolution => {
      const other = run(s, { ...options, resolution });
      return same(a.result, other.result) && same(a.traces, other.traces) &&
        same(a.receipt, other.receipt);
    });
    const { due, lost, delivered } = a.receipt;
    const grain = s.goods.indexOf("Зерно");
    const dest = model.ids.get("nng") * model.G + grain;
    const src = model.ids.get("kzn") * model.G + grain;
    const index = due * model.K + dest;
    const later = index + 2 * model.K;
    return { ...a.split, folded: a.folded, ...a.traces,
      received: delivered, lost, stock: a.result.daily.stock[index],
      laterStock: a.result.daily.stock[later], laterBase: base.daily.stock[later],
      originDelta: a.result.stats.stock[src] - base.stats.stock[src],
      unmetDelta: a.result.stats.lost[dest] - base.stats.lost[dest],
      baseStock: base.daily.stock[index], mark: a.traces.witness?.outcome ?? "none",
      same: matched && (lost > 0 || same(base, a.result)) };
  }
  return Object.freeze({ run, trial, casualties });
})(...(typeof module !== "undefined" && module.exports ? [
  require("../../../../../tools/maps/world/flow"),
  require("../../../../../tools/maps/world/accounts"),
  require("./engine"), require("./registry")
] : [Flow, Accounts, Voyage, VesselRegistry]));
if (typeof module !== "undefined" && module.exports) module.exports = MaterialVoyage;
