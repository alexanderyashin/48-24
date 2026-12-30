/* 48/24. Deterministic daily stock and service model. All masses in tonnes. */
"use strict";
const Logistics = (() => {
  const sum = (xs) => xs.reduce((a, b) => a + b, 0),
    eps = 1e-8,
    ms = 86400000;
  function insist(test, label) {
    if (!test) throw new Error(label);
  }
  function day(s) {
    const t = Date.parse(s + "T00:00:00Z");
    insist(Number.isFinite(t) && stamp(t / ms) === s, "Дата / date: " + s);
    return t / ms;
  }
  const stamp = (d) => new Date(d * ms).toISOString().slice(0, 10);
  function length(points) {
    let d = 0,
      r = Math.PI / 180;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [u, v] = points[i];
      d +=
        12742.0176 *
        Math.asin(
          Math.sqrt(
            Math.min(
              1,
              Math.sin(((v - y) * r) / 2) ** 2 +
                Math.cos(y * r) *
                  Math.cos(v * r) *
                  Math.sin(((u - x) * r) / 2) ** 2,
            ),
          ),
        );
    }
    return d;
  }
  function compile(s) {
    const keys = Object.keys(s.goods),
      by = new Map(),
      edges = new Set(),
      first = day(s.start);
    const key = (k) =>
      insist(
        typeof k === "string" &&
          /^[a-z][a-zA-Z0-9_-]{0,47}$/.test(k) &&
          !(k in Object.prototype),
        "ID " + k,
      );
    const num = (v, min = 0, max = 1e9) =>
      insist(
        Number.isFinite(v) && v >= min && v <= max,
        "Число вне диапазона / range " + v,
      );
    function quantities(obj) {
      for (const [g, v] of Object.entries(obj)) {
        insist(keys.includes(g), "Груз / cargo " + g);
        num(v);
      }
    }
    function point(p) {
      insist(p.length === 2, "XY");
      num(p[0], -180, 180);
      num(p[1], -90, 90);
    }
    insist(
      s.version === 1 &&
        s.fixture === true &&
        keys.length &&
        s.nodes.length &&
        s.edges.length,
      "Версия / fixture v1",
    );
    num(s.days, 1, 3660);
    insist(Number.isInteger(s.days), "Дни / days");
    keys.forEach(key);
    insist(
      s.days * (s.nodes.length + s.edges.length) * keys.length <= 1500000,
      "Уменьшите модель / reduce model",
    );
    Object.keys(s.modes).forEach(key);
    for (const n of s.nodes) {
      key(n.id);
      point(n.xy);
      insist(!by.has(n.id), "Повтор узла " + n.id);
      by.set(n.id, n);
      num(n.handling);
      for (const q of [n.stock, n.demand, n.supply, n.target]) quantities(q);
      const ids = new Set();
      for (const a of n.recipes) {
        key(a.id);
        insist(!ids.has(a.id), a.id);
        ids.add(a.id);
        num(a.rate);
        quantities(a.inputs);
        quantities(a.outputs);
        insist(
          sum(Object.values(a.inputs)) > 0 && sum(Object.values(a.outputs)) > 0,
          "Рецепт " + a.id,
        );
      }
    }
    const lines = s.edges.map((e) => {
      key(e.id);
      insist(
        !edges.has(e.id) &&
          by.has(e.start) &&
          by.has(e.end) &&
          e.start !== e.end &&
          Object.hasOwn(s.modes, e.mode),
        "Маршрут / route " + e.id,
      );
      edges.add(e.id);
      insist(
        keys.includes(e.fuel) &&
          e.goods.length &&
          e.goods.every((g) => keys.includes(g)) &&
          new Set(e.goods).size === e.goods.length,
        "Грузы / cargo " + e.id,
      );
      e.via.forEach(point);
      const xy = [by.get(e.start).xy, ...e.via, by.get(e.end).xy],
        mapKm = length(xy),
        km = e.km ?? mapKm;
      num(mapKm, 0.001, 50000);
      num(km, 0.001, 50000);
      num(e.kmDay, 0.01, 5000);
      num(e.payload, 0.00001);
      num(e.vehicles, 0, 1000000);
      num(e.terminalDays, 0, 365);
      insist(
        Number.isInteger(e.vehicles) && Number.isInteger(e.terminalDays),
        "Целые / integers",
      );
      for (const v of [e.emptyKgKm, e.loadKgTkm, e.tariff]) num(v);
      const sailing = Math.max(1, Math.ceil(km / e.kmDay)),
        eta = sailing + e.terminalDays,
        cycle = eta + sailing;
      insist(cycle <= 1460, "Слишком долгий оборот / cycle");
      return {
        ...e,
        xy,
        mapKm,
        km,
        eta,
        cycle,
        base: (2 * km * e.emptyKgKm) / 1000,
        per: (km * e.loadKgTkm) / 1000,
      };
    });
    const rules = [...s.calendar, ...s.events];
    for (const a of rules) {
      num(a.factor, 0, 1);
      insist(
        (a.mode || a.edge) &&
          (!a.mode || Object.hasOwn(s.modes, a.mode)) &&
          (!a.edge || edges.has(a.edge)),
        "Ограничение / restriction",
      );
      if (s.calendar.includes(a)) {
        day("2000-" + a.start);
        day("2000-" + a.end);
        insist(a.start !== a.end, "Сезон / season");
      } else insist(day(a.start) < day(a.end), "Событие / event");
    }
    for (const e of lines) {
      const windows = rules.filter(
        (a) => (!a.mode || a.mode === e.mode) && (!a.edge || a.edge === e.id),
      );
      const daily = Array.from({ length: s.days + e.cycle }, (_, i) => {
        const iso = stamp(first + i);
        let factor = 1,
          reason = "";
        for (const w of windows) {
          const d = w.start.length === 5 ? iso.slice(5) : iso;
          if (
            (w.start < w.end
              ? d >= w.start && d < w.end
              : d >= w.start || d < w.end) &&
            w.factor < factor
          ) {
            factor = w.factor;
            reason = w.name;
          }
        }
        return { factor, reason };
      });
      e.slots = Array.from({ length: s.days }, (_, i) => {
        let min = daily[i];
        for (let j = i + 1; j < i + e.cycle && min.factor > 0; j++)
          if (daily[j].factor < min.factor) min = daily[j];
        return {
          factor: min.factor,
          reason: min === daily[i] ? min.reason : "До возврата · " + min.reason,
          now: daily[i].factor,
        };
      });
    }
    return { s, by, keys, lines, first };
  }
  // Inverse planning of an isolated service. Count arrivals by the last day.
  // With fixed turnaround, each vehicle has identical feasible departures.
  function plan(e, i, amount, days, budget = Infinity) {
    insist(
      Number.isFinite(amount) &&
        amount >= 0 &&
        Number.isInteger(days) &&
        days > 0 &&
        i >= 0 &&
        i + days <= e.slots.length,
      "Задание / target",
    );
    const end = i + days,
      dp = Array(end + e.cycle + 1).fill(0),
      chosen = [];
    for (let j = end - 1; j >= i; j--) {
      const load = j + e.eta < end ? e.slots[j].factor * e.payload : 0;
      dp[j] = Math.max(dp[j + 1], load + dp[j + e.cycle]);
    }
    for (let j = i; j < end && dp[j] > 0;) {
      if (dp[j] === dp[j + 1]) {
        j++;
        continue;
      }
      chosen.push(e.slots[j].factor * e.payload);
      j += e.cycle;
    }
    const each = dp[i],
      fleet = amount === 0 ? 0 : each > 0 ? Math.ceil(amount / each) : null;
    let left = amount,
      trips = 0;
    if (fleet !== null)
      for (const cap of chosen.sort((a, b) => b - a)) {
        if (left <= eps) break;
        const n = Math.min(fleet, Math.ceil(left / cap));
        trips += n;
        left -= n * cap;
      }
    // On the selected departure schedule, spend fuel on largest loads first.
    let funded = 0,
      balance = budget;
    for (const capacity of chosen) {
      const full = e.base + e.per * capacity;
      const count = full
        ? Math.min(e.vehicles, Math.floor(balance / full))
        : e.vehicles;
      funded += count * capacity;
      balance -= full * count;
      if (count < e.vehicles) {
        if (balance > e.base && e.per > 0)
          funded += Math.min(capacity, (balance - e.base) / e.per);
        break;
      }
    }
    return {
      each,
      funded,
      possible: each * e.vehicles,
      fleet,
      trips: fleet === null ? null : trips,
      fuel: fleet === null ? null : trips * e.base + e.per * amount,
      tkm: amount * e.km,
      cost: amount * e.km * e.tariff,
    };
  }
  function run(s) {
    const model = compile(s),
      { lines, keys, first } = model,
      rows = [],
      pending = new Map(),
      reservations = new Map();
    const blank = () => Object.fromEntries(keys.map((k) => [k, 0])),
      stocks = {},
      inbound = {},
      free = {},
      release = new Map();
    const delta = blank(),
      initial = blank(),
      stats = {
        need: 0,
        met: 0,
        sent: 0,
        arrived: 0,
        tkm: 0,
        cost: 0,
        trips: 0,
        fuel: blank(),
        short: blank(),
        outputs: blank(),
        inputs: blank(),
        supplied: blank(),
        consumed: blank(),
      };
    const add = (m, d, x) => {
      if (!m.has(d)) m.set(d, []);
      m.get(d).push(x);
    };
    for (const n of s.nodes) {
      stocks[n.id] = { ...blank(), ...n.stock };
      inbound[n.id] = blank();
      for (const k of keys) initial[k] += stocks[n.id][k];
    }
    for (const e of lines) free[e.id] = e.vehicles;
    let worst = 0;
    for (let i = 0; i < s.days; i++) {
      const row = {
        date: stamp(first + i),
        nodes: {},
        edges: {},
        sent: 0,
        arrived: 0,
        need: 0,
        met: 0,
        tkm: 0,
        cost: 0,
        trips: 0,
        fuel: blank(),
        short: blank(),
        outputs: blank(),
        inTransit: 0,
      };
      for (const n of s.nodes)
        row.nodes[n.id] = {
          stock: stocks[n.id],
          incoming: inbound[n.id],
          arrived: blank(),
          sent: blank(),
          short: blank(),
          fuel: blank(),
          output: blank(),
          rates: {},
          used: 0,
        };
      for (const e of lines)
        row.edges[e.id] = {
          sent: 0,
          arrived: 0,
          trips: 0,
          load: blank(),
          arrival: blank(),
          fuel: 0,
        };
      for (const [id, count] of release.get(i) || []) free[id] += count;
      for (const a of pending.get(i) || []) {
        const n = row.nodes[a.dest],
          edge = row.edges[a.id];
        for (const [k, q] of Object.entries(a.load)) {
          n.stock[k] += q;
          n.incoming[k] -= q;
          n.arrived[k] += q;
          edge.arrival[k] += q;
        }
        row.arrived += a.tons;
        edge.arrived += a.tons;
        n.used += a.tons;
      }
      release.delete(i);
      pending.delete(i);
      reservations.delete(i);
      for (const n of s.nodes) {
        const state = row.nodes[n.id],
          stock = state.stock;
        insist(state.used <= n.handling + eps, "Разгрузка / unloading");
        for (const [k, q] of Object.entries(n.supply)) {
          stock[k] += q;
          stats.supplied[k] += q;
          delta[k] += q;
        }
        for (const [k, q] of Object.entries(n.demand)) {
          const get = Math.min(stock[k], q);
          row.need += q;
          row.met += get;
          row.short[k] += q - get;
          state.short[k] = q - get;
          stock[k] -= get;
          delta[k] -= get;
          stats.consumed[k] += get;
        }
        for (const a of n.recipes) {
          let rate = a.rate;
          for (const [k, q] of Object.entries(a.inputs))
            if (q) rate = Math.min(rate, stock[k] / q);
          state.rates[a.id] = rate;
          for (const [k, q] of Object.entries(a.inputs)) {
            stock[k] -= q * rate;
            delta[k] -= q * rate;
            stats.inputs[k] += q * rate;
          }
          for (const [k, q] of Object.entries(a.outputs)) {
            stock[k] += q * rate;
            delta[k] += q * rate;
            row.outputs[k] += q * rate;
            state.output[k] += q * rate;
          }
        }
      }
      for (const e of lines) {
        const r = row.edges[e.id],
          a = row.nodes[e.start],
          b = row.nodes[e.end],
          src = model.by.get(e.start),
          dst = model.by.get(e.end);
        const t = i + e.eta,
          slot = e.slots[i],
          payload = e.payload * slot.factor,
          fuel = Math.max(0, a.stock[e.fuel]);
        if (!reservations.has(t)) reservations.set(t, new Map());
        const res = reservations.get(t),
          room = Math.max(
            0,
            Math.min(
              src.handling - a.used,
              dst.handling - (res.get(e.end) || 0),
            ),
          );
        const wants = e.goods.map((k) => [
          k,
          Math.max(0, (dst.target[k] || 0) - b.stock[k] - b.incoming[k]),
        ]);
        const budget = (vehicles) => {
          let remaining = fuel - e.base * vehicles;
          if (remaining < 0) return 0;
          let q = 0;
          for (const [k, want] of wants)
            q += Math.min(want, k === e.fuel ? 0 : Math.max(0, a.stock[k]));
          let max = e.per ? remaining / e.per : Infinity;
          const fuelWant = wants.find((x) => x[0] === e.fuel)?.[1] || 0;
          // Non-fuel freight burns per tonne. Fuel freight also leaves the same tank.
          if (fuelWant && remaining > q * e.per)
            q += Math.min(fuelWant, (remaining - q * e.per) / (1 + e.per));
          return Math.min(max, q, room);
        };
        let lo = 0,
          hi = free[e.id];
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          if (mid * payload <= budget(mid)) lo = mid;
          else hi = mid - 1;
        }
        const total = Math.max(
          lo * payload,
          lo < free[e.id] ? Math.min((lo + 1) * payload, budget(lo + 1)) : 0,
        );
        const trips =
          payload && total > eps
            ? Math.min(free[e.id], Math.ceil(total / payload - 1e-10) || 1)
            : 0;
        r.free = free[e.id];
        r.available = payload * r.free;
        r.limit = Math.min(r.available, room);
        r.factor = slot.factor;
        r.reason = !payload
          ? slot.reason
          : !e.vehicles
            ? "Нет парка"
            : !r.free
              ? "В обороте"
              : !room
                ? "Перевалка"
                : !wants.some((x) => x[1] > eps)
                  ? "Склад обеспечен"
                  : !wants.some(([k, v]) => v > eps && a.stock[k] > eps)
                    ? "Нет груза"
                    : !trips
                      ? "Нет топлива"
                      : total >= room - eps
                        ? "Перевалка"
                        : total >= r.available - eps
                          ? "Весь парк"
                          : "Частичная загрузка";
        if (!trips) continue;
        r.fuel = trips * e.base + total * e.per;
        a.stock[e.fuel] -= r.fuel;
        delta[e.fuel] -= r.fuel;
        row.fuel[e.fuel] += r.fuel;
        a.fuel[e.fuel] += r.fuel;
        const available = wants.map(([k, w]) => [
          k,
          Math.min(w, Math.max(0, a.stock[k])),
        ]);
        const all = sum(available.map((x) => x[1]));
        insist(all >= total - eps && all > 0, "Загрузка / loading " + e.id);
        for (const [k, v] of available) {
          const q = (v * total) / all;
          r.load[k] = q;
          a.stock[k] -= q;
          a.sent[k] += q;
          b.incoming[k] += q;
        }
        r.sent = total;
        r.trips = trips;
        r.eta = stamp(first + t);
        r.cost = total * e.km * e.tariff;
        row.tkm += total * e.km;
        row.cost += r.cost;
        row.trips += trips;
        row.sent += total;
        a.used += total;
        res.set(e.end, (res.get(e.end) || 0) + total);
        free[e.id] -= trips;
        add(release, i + e.cycle, [e.id, trips]);
        add(pending, t, { dest: e.end, load: r.load, id: e.id, tons: total });
      }
      for (const k of keys) {
        let balance = 0;
        for (const n of s.nodes) {
          const st = stocks[n.id],
            inc = inbound[n.id];
          insist(st[k] >= -eps && inc[k] >= -eps, "Отрицательный запас " + k);
          if (Math.abs(st[k]) < 1e-10) st[k] = 0;
          if (Math.abs(inc[k]) < 1e-10) inc[k] = 0;
          balance += st[k] + inc[k];
          row.inTransit += inc[k];
        }
        const error = Math.abs(balance - initial[k] - delta[k]);
        worst = Math.max(worst, error);
        insist(
          error < 1e-6 + 1e-10 * Math.abs(balance),
          "Баланс / balance " + k,
        );
        for (const key of ["fuel", "short", "outputs"])
          stats[key][k] += row[key][k];
      }
      for (const key of [
        "need",
        "met",
        "sent",
        "arrived",
        "tkm",
        "cost",
        "trips",
      ])
        stats[key] += row[key];
      for (const n of Object.values(row.nodes)) {
        n.stock = { ...n.stock };
        n.incoming = { ...n.incoming };
      }
      rows.push(row);
    }
    stats.inTransit = rows.at(-1).inTransit;
    stats.initial = initial;
    stats.residual = worst;
    stats.ending = blank();
    stats.moving = blank();
    for (const k of keys)
      for (const n of s.nodes) {
        stats.ending[k] += stocks[n.id][k];
        stats.moving[k] += inbound[n.id][k];
      }
    return { model, rows, stats };
  }
  function layers(result, index) {
    const { model, rows } = result,
      row = rows[index];
    const fc = (features) => ({
      type: "FeatureCollection",
      date: row.date,
      fixture: true,
      features,
    });
    return {
      places: fc(
        model.s.nodes.map((n) => ({
          type: "Feature",
          id: n.id,
          geometry: { type: "Point", coordinates: n.xy },
          properties: {
            name_ru: n.name,
            fixture: true,
            date: row.date,
            stock_t: sum(Object.values(row.nodes[n.id].stock)),
            unmet_t: sum(Object.values(row.nodes[n.id].short)),
          },
        })),
      ),
      transport: fc(
        model.lines.map((e) => ({
          type: "Feature",
          id: e.id,
          geometry: { type: "LineString", coordinates: e.xy },
          properties: {
            name_ru: e.name,
            start: e.start,
            end: e.end,
            mode: e.mode,
            operator: e.operator,
            date: row.date,
            fixture: true,
            km: e.km,
            fuel: e.fuel,
            fuel_t: row.edges[e.id].fuel,
            shipped_t: row.edges[e.id].sent,
            arrived_t: row.edges[e.id].arrived,
            available_t: row.edges[e.id].available,
            season: row.edges[e.id].factor,
          },
        })),
      ),
    };
  }
  function minimumDays(e, i, amount) {
    if (!amount) return 0;
    if (!e.vehicles) return null;
    let lo = 1,
      hi = e.slots.length - i;
    if (plan(e, i, amount, hi).possible + eps < amount) return null;
    while (lo < hi) {
      const mid = Math.floor((hi + lo) / 2);
      if (plan(e, i, amount, mid).possible + eps >= amount) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }
  // Explicit integer sweep. Larger fleets can compete for terminal slots and fuel.
  function* sizeFleet(s, id, percent, upper) {
    insist(
      percent >= 0 &&
        percent <= 100 &&
        Number.isInteger(upper) &&
        upper >= 0 &&
        upper <= 250,
      "Предел поиска / search limit",
    );
    const copy = structuredClone(s),
      route = copy.edges.find((x) => x.id === id);
    insist(route, "Неизвестный маршрут");
    for (let n = 0; n <= upper; n++) {
      route.vehicles = n;
      const { stats } = run(copy);
      const service = stats.need ? (100 * stats.met) / stats.need : 100;
      yield { fleet: n, service, meets: service + 1e-10 >= percent };
      if (service + 1e-10 >= percent) break;
    }
  }
  return {
    run,
    compile,
    plan,
    layers,
    stamp,
    day,
    sum,
    length,
    sizeFleet,
    minimumDays,
  };
})();
if (typeof module !== "undefined") module.exports = Logistics;
