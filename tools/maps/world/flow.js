"use strict";
// Aggregate model. No polygons, asset catalogues or vehicle objects enter this loop.
const Flow = (() => {
  const date = (s, t) =>
    new Date(Date.parse(s + "T00:00:00Z") + t * 86400000)
      .toISOString()
      .slice(0, 10);
  const fields = [
    "need",
    "lost",
    "output",
    "sent",
    "received",
    "burn",
    "feed",
    "inputs",
    "used",
    "stock",
    "transit",
  ];
  function check(ok, msg) {
    if (!ok) throw new Error(msg);
  }
  function compile(s) {
    const N = s.nodes.length,
      G = s.goods.length,
      D = s.days,
      E = s.routes.length,
      K = N * G;
    const vec = (n) => new Float64Array(n);
    const valid = (x) => Number.isFinite(x) && x >= 0;
    check(
      s.fixture === true &&
        N &&
        G &&
        D > 0 &&
        D <= 3660 &&
        Number.isInteger(D) &&
        date(s.start, 0) === s.start,
      "Некорректный горизонт",
    );
    const months = Array.from(
      { length: D },
      (_, t) => Number(date(s.start, t).slice(5, 7)) - 1,
    );
    const ids = new Map(s.nodes.map((n, i) => [n.id, i])),
      edges = new Map(s.routes.map((e, i) => [e.id, i]));
    check(ids.size === N && edges.size === E && G > 1, "Неверные ключи");
    const init = vec(K),
      supply = vec(K),
      demand = vec(K),
      target = vec(K),
      handling = vec(N),
      plants = [];
    for (const [i, n] of s.nodes.entries()) {
      check(valid(n.handling), "Перевалка");
      handling[i] = n.handling;
      for (const [k, a] of Object.entries({
        supply,
        demand,
        target,
        initial: init,
      })) {
        check(
          n[k].length === G && n[k].every(valid),
          "Размерность исходных данных",
        );
        a.set(n[k], i * G);
      }
      for (const p of n.plants) {
        check(
          valid(p.rate) &&
            p.inputs.length === G &&
            p.inputs.every(valid) &&
            p.inputs.some((v) => v > 0) &&
            Number.isInteger(p.out) &&
            p.out >= 0 &&
            p.out < G,
          "Рецепт",
        );
        plants.push({
          ...p,
          i,
          x: i * G + p.out,
          inputs: p.inputs.flatMap((v, k) => (v ? [[i * G + k, v]] : [])),
        });
      }
    }
    let lag = 0;
    const routes = s.routes.map((e, j) => {
      const from = ids.get(e.start),
        to = ids.get(e.end);
      check(
        from !== undefined &&
          to !== undefined &&
          from !== to &&
          e.goods.length &&
          new Set(e.goods).size === e.goods.length &&
          e.goods.every((k) => Number.isInteger(k) && k >= 0 && k < G) &&
          e.season.length === 12 &&
          e.season.every(valid) &&
          [e.capacity, e.kgTkm, e.km].every(valid) &&
          Number.isInteger(e.days) &&
          e.days > 0 &&
          e.days <= 366,
        "Линия " + e.id,
      );
      lag = Math.max(lag, e.days);
      return {
        j,
        from,
        to,
        a: from * G,
        b: to * G,
        goods: e.goods,
        capacity: e.capacity,
        km: e.km,
        c: (e.kgTkm * e.km) / 1000,
        d: e.days,
        season: e.season,
      };
    });
    const groups = {};
    for (const n of s.nodes) (groups[n.area] ??= []).push(ids.get(n.id));
    function run(changes = [], detail = true) {
      check(Array.isArray(changes) && changes.length <= 40, "До 40 изменений");
      const rules = changes.map((q) => {
        const route = q.kind === "route",
          i = (route ? edges : ids).get(q.id);
        check(
          i !== undefined &&
            ["supply", "demand", "handling", "plant", "route"].includes(
              q.kind,
            ) &&
            [q.from, q.to, q.item].every(Number.isInteger) &&
            q.from >= 0 &&
            q.to < D &&
            q.to >= q.from &&
            q.item >= 0 &&
            q.item < G &&
            valid(q.factor) &&
            q.factor <= 5,
          "Проверьте изменение",
        );
        if (q.kind === "plant")
          check(
            plants.some((p) => p.i === i && p.out === q.item),
            "Нет такого производства",
          );
        const k = route || q.kind === "handling" ? i : i * G + q.item;
        return { ...q, k };
      });
      const stats = Object.fromEntries(fields.map((f) => [f, vec(K)]));
      const stock = init.slice(),
        incoming = vec(K),
        room = vec(N),
        freight = vec(E),
        fuel = vec(E),
        out = vec(E * G),
        delivered = vec(E * G);
      const slots = lag + 1,
        road = vec(slots * E * G),
        reserved = vec(slots * N),
        gaps = vec(D),
        power = vec(D),
        mass = vec(G),
        net = vec(G);
      const mods = {
        supply: vec(K),
        demand: vec(K),
        plant: vec(K),
        handling: vec(N),
        route: vec(E),
      };
      for (const a of Object.values(mods)) a.fill(1);
      const daily = detail
        ? {
            lost: vec(D * N),
            stock: vec(D * K),
            sent: vec(D * E),
            received: vec(D * E),
          }
        : null;
      let tkm = 0,
        worst = 0;
      for (let x = 0; x < K; x++) net[x % G] += stock[x];
      for (let t = 0; t < D; t++) {
        const mo = months[t],
          slot = t % slots;
        for (const r of rules) mods[r.kind][r.k] = 1;
        for (const r of rules)
          if (t >= r.from && t <= r.to) {
            const arr = mods[r.kind];
            arr[r.k] *= r.factor;
            check(arr[r.k] <= 5.0000001, "Суммарный множитель выше 5");
          }
        for (let i = 0; i < N; i++) {
          const u = slot * N + i;
          // Already dispatched deliveries have priority over new dispatches.
          room[i] = Math.max(0, handling[i] * mods.handling[i] - reserved[u]);
          reserved[u] = 0;
        }
        for (const e of routes) {
          for (const k of e.goods) {
            const x = e.b + k,
              h = (slot * E + e.j) * G + k,
              q = road[h];
            if (!q) continue;
            road[h] = 0;
            stock[x] += q;
            incoming[x] -= q;
            stats.received[x] += q;
            delivered[e.j * G + k] += q;
            if (detail) daily.received[t * E + e.j] += q;
          }
        }
        for (let x = 0; x < K; x++) {
          const add = supply[x] * mods.supply[x],
            need = demand[x] * mods.demand[x];
          stock[x] += add;
          const met = Math.min(stock[x], need),
            gap = need - met;
          stock[x] -= met;
          net[x % G] += add - met;
          stats.need[x] += need;
          stats.lost[x] += gap;
          stats.feed[x] += add;
          stats.used[x] += met;
          gaps[t] += gap;
          if (detail) daily.lost[t * N + Math.floor(x / G)] += gap;
        }
        for (const p of plants) {
          let q = p.rate * mods.plant[p.x];
          for (const [x, coef] of p.inputs) q = Math.min(q, stock[x] / coef);
          for (const [x, coef] of p.inputs) {
            const v = q * coef;
            stock[x] = Math.max(0, stock[x] - v);
            stats.inputs[x] += v;
            net[x % G] -= v;
          }
          stock[p.x] += q;
          stats.output[p.x] += q;
          net[p.out] += q;
          if (p.out === 4) power[t] += q;
        }
        for (const e of routes) {
          const future = (t + e.d) % slots,
            u = future * N + e.to,
            f = e.a + 1;
          let cap = Math.min(
            e.capacity * e.season[mo] * mods.route[e.j],
            room[e.from],
            handling[e.to] - reserved[u],
          );
          if (cap <= 0) continue;
          for (const k of e.goods) {
            const src = e.a + k,
              dst = e.b + k;
            const want = target[dst] - stock[dst] - incoming[dst];
            if (want <= 1e-10) continue;
            const supplyRoom = stock[src] - 2 * demand[src] * mods.demand[src];
            const fuelCost = e.c + (k === 1 ? 1 : 0);
            const q = Math.min(
              cap,
              want,
              supplyRoom,
              fuelCost ? stock[f] / fuelCost : Infinity,
            );
            if (q < 1e-10) continue;
            const burn = q * e.c;
            stock[src] -= q;
            stock[f] = Math.max(0, stock[f] - burn);
            net[1] -= burn;
            stats.burn[f] += burn;
            stats.sent[src] += q;
            out[e.j * G + k] += q;
            incoming[dst] += q;
            road[(future * E + e.j) * G + k] += q;
            room[e.from] -= q;
            cap -= q;
            reserved[u] += q;
            tkm += q * e.km;
            freight[e.j] += q;
            fuel[e.j] += burn;
            if (detail) daily.sent[t * E + e.j] += q;
            if (cap <= 1e-10) break;
          }
        }
        mass.fill(0);
        for (let x = 0; x < K; x++) {
          check(
            incoming[x] >= -1e-7 && stock[x] >= -1e-7,
            "Отрицательный запас",
          );
          if (detail) daily.stock[t * K + x] = stock[x];
          mass[x % G] += stock[x] + incoming[x];
        }
        for (let k = 0; k < G; k++) {
          const err = Math.abs(mass[k] - net[k]);
          check(err < 1e-6 + Math.abs(net[k]) * 1e-9, "Ошибка баланса");
          worst = Math.max(worst, err);
        }
      }
      stats.stock = stock;
      stats.transit = incoming;
      for (let x = 0; x < K; x++) {
        const diff =
          init[x] +
          stats.feed[x] +
          stats.output[x] +
          stats.received[x] -
          stats.sent[x] -
          stats.used[x] -
          stats.burn[x] -
          stats.inputs[x] -
          stock[x];
        check(Math.abs(diff) < 1e-6, "Невязка узла");
        worst = Math.max(worst, Math.abs(diff));
      }
      return {
        stats,
        freight,
        fuel,
        out,
        delivered,
        daily,
        gaps,
        machines: power,
        tkm,
        worst,
      };
    }
    return { run, N, G, D, E, K, ids, edges, groups };
  }
  return { compile, date };
})();
if (typeof module !== "undefined") module.exports = Flow;
