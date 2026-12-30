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
  // A dated postal service shares the reverse corridor. This fixture assumes
  // a mail slot whenever the service operates, independent of freight loads.
  function mailArrival(s, changes, route, t) {
    const link = s.routes.find(e => e.id === route);
    if (!link || t < 0 || t >= s.days) return null;
    const month = Number(date(s.start, t).slice(5, 7)) - 1;
    const closed = changes.some(r => r.kind === "route" && r.id === route &&
      r.from <= t && t <= r.to && r.factor === 0);
    return !closed && link.capacity * link.season[month] > 0 ? t + link.days : null;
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
    function run(changes = [], detail = true, legs = []) {
      if (!legs.length) return simulate(changes, detail, legs);
      // First agree a timetable from the announced inputs alone. No loss,
      // witness or receipt callback runs during planning. In execution only
      // local resources and delivered orders can change a sender's dispatch.
      const plan = { quantity: vec(D * E * G), inbound: vec((D + lag) * N) };
      simulate(changes, false, [], plan);
      return simulate(changes, detail, legs, null, plan);
    }
    function simulate(changes, detail, legs, writePlan, plan) {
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
      // An optional executor can take custody of part of a real dispatch.
      // The route, good and dispatch day identify one arrival cell uniquely.
      const pending = new Map(), active = new Set(), receipts = new Map();
      const post = new Map(), requests = [], reservedQuays = new Set();
      const key = (t, j, k) => (t * E + j) * G + k;
      for (const leg of legs) {
        const { day, route, item } = leg, j = edges.get(route);
        check(Number.isInteger(day) && day >= 0 && day < D &&
          routes[j]?.goods.includes(item) && typeof leg.open === "function",
          "Unknown dispatch");
        const id = key(day, j, item);
        check(!pending.has(id), "Duplicate dispatch");
        if (leg.orderVia !== undefined) {
          const e = routes[j], back = routes[edges.get(leg.orderVia)];
          check(back && back.from === e.to && back.to === e.from, "Invalid return channel");
          // Only one supplier can exercise an option on the same quay's spare slots.
          check(!reservedQuays.has(e.to), "Duplicate receiving option");
          reservedQuays.add(e.to);
        }
        pending.set(id, leg);
      }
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
        worst = 0, cargoLoss;
      function settle(a, t) {
        const { e, k, q, h, due } = a;
        const { separate, lost } = a.step(t);
        check(valid(separate) && valid(lost) && lost >= a.lost &&
          separate + lost <= q && (t < due || separate === 0),
          "Invalid custody or loss");
        const delta = lost - a.lost;
        if (delta) {
          // Fuel was issued at departure. Lost cargo never reaches the quay.
          (cargoLoss ??= vec(E * G))[e.j * G + k] += delta;
          incoming[e.b + k] -= delta;
          // The quay cannot learn of the loss from the physical ledger.
          // Its original appointment expires only on the agreed day.
          net[k] -= delta;
          tkm -= delta * e.km * (due - t) / e.d;
          a.lost = lost;
        }
        // All surviving cargo stays in transit. Folding changes only
        // this cell, without another dispatch, fuel debit or reservation.
        road[h] += a.separate - separate - delta;
        check(Math.abs(road[h] + separate + lost - q) < 1e-7, "Dispatch balance");
        // Remove round-off after transfers between custodians.
        road[h] = q - (lost + separate);
        a.separate = separate;
        a.inspect?.(t, road[h], separate);
        if (t === due) {
          if (a.receive || a.orderVia !== undefined) receipts.set(h, a);
          active.delete(a);
        }
      }
      for (let x = 0; x < K; x++) net[x % G] += stock[x];
      for (let t = 0; t < D; t++) {
        const mo = months[t],
          slot = t % slots;
        for (const a of active) settle(a, t);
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
            if (receipts.size && receipts.has(h)) {
              const a = receipts.get(h);
              a.receive?.(t, q);
              // Local comparison with a prior booking. Even a total no-show
              // says nothing about the cause. The order contains only tonnes.
              const booked = plan.quantity[key(t - e.d, e.j, k)];
              if (a.orderVia !== undefined && q < booked) {
                const arrival = mailArrival(s, changes, a.orderVia, t);
                if (arrival !== null) {
                  if (!post.has(arrival)) post.set(arrival, []);
                  post.get(arrival).push({ e, k, remaining: booked - q, notify: a.onOrder });
                }
              }
              receipts.delete(h);
            }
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
        // Fulfil ordinary bookings before offers of extra cargo. Each offer
        // is private to its sender and arrives by a specified reverse link.
        if (post.has(t)) {
          for (const order of post.get(t)) {
            order.notify?.(t, order.remaining);
            requests.push(order);
          }
          post.delete(t);
        }
        const used = requests.length ? vec(E) : null;
        function dispatch(e, order) {
          const future = (t + e.d) % slots,
            u = future * N + e.to,
            f = e.a + 1;
          let cap = Math.min(
            e.capacity * e.season[mo] * mods.route[e.j],
            room[e.from],
            handling[e.to] - reserved[u],
          );
          if (order) {
            cap = Math.min(cap, e.capacity * e.season[mo] * mods.route[e.j] - used[e.j],
              handling[e.to] - plan.inbound[(t + e.d) * N + e.to]);
          }
          if (cap <= 0) return;
          for (const k of order ? [order.k] : e.goods) {
            const src = e.a + k,
              dst = e.b + k;
            const want = order ? order.remaining : plan ? plan.quantity[key(t, e.j, k)]
              : target[dst] - stock[dst] - incoming[dst];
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
            if (writePlan) {
              writePlan.quantity[key(t, e.j, k)] = q;
              writePlan.inbound[(t + e.d) * N + e.to] += q;
            }
            if (used) used[e.j] += q;
            if (order) order.remaining -= q;
            const burn = q * e.c;
            stock[src] -= q;
            stock[f] = Math.max(0, stock[f] - burn);
            net[1] -= burn;
            stats.burn[f] += burn;
            stats.sent[src] += q;
            out[e.j * G + k] += q;
            incoming[dst] += q;
            const h = (future * E + e.j) * G + k;
            road[h] += q;
            room[e.from] -= q;
            cap -= q;
            reserved[u] += q;
            tkm += q * e.km;
            freight[e.j] += q;
            fuel[e.j] += burn;
            if (!order && pending.size) {
              const id = key(t, e.j, k), leg = pending.get(id);
              if (leg) {
                pending.delete(id);
                const step = leg.open(Object.freeze({
                  route: leg.route, from: s.nodes[e.from].id, to: s.nodes[e.to].id,
                  day: t, due: t + e.d, item: k, tonnes: q, km: e.km, fuelKg: burn * 1000,
                }));
                const a = { step, receive: leg.receive, inspect: leg.inspect, orderVia: leg.orderVia,
                  onOrder: leg.onOrder, e, k, q, h, due: t + e.d, lost: 0, separate: 0 };
                active.add(a);
                settle(a, t);
              }
            }
            if (detail) daily.sent[t * E + e.j] += q;
            if (cap <= 1e-10) break;
          }
        }
        for (const e of routes) dispatch(e, null);
        for (const order of requests) dispatch(order.e, order);
        if (requests.length) {
          for (let i = requests.length - 1; i >= 0; i--)
            if (requests[i].remaining <= 1e-10) requests.splice(i, 1);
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
      check(!pending.size, "No matching dispatch");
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
        ...(cargoLoss && { cargoLoss }),
        daily,
        gaps,
        machines: power,
        tkm,
        worst,
      };
    }
    return { run, N, G, D, E, K, ids, edges, groups };
  }
  return { compile, date, mailArrival };
})();
if (typeof module !== "undefined") module.exports = Flow;
