"use strict";
// Reconcile a reporting perimeter without joining its inventories in the solver.
const Accounts = (() => {
  function balances(s, model, result, nodes) {
    const selected = new Set(nodes);
    const columns = [
      "feed",
      "output",
      "inputs",
      "used",
      "burn",
      "stock",
      "lost",
    ];
    const rows = s.goods.map((name, k) => {
      const row = {
        name,
        opening: 0,
        imports: 0,
        exports: 0,
        internalTransit: 0,
      };
      for (const c of columns) row[c] = 0;
      for (const i of selected) {
        row.opening += s.nodes[i].initial[k];
        for (const c of columns) row[c] += result.stats[c][i * model.G + k];
      }
      return row;
    });
    for (const [j, edge] of s.routes.entries()) {
      const from = selected.has(model.ids.get(edge.start)),
        to = selected.has(model.ids.get(edge.end));
      if (!from && !to) continue;
      for (const k of edge.goods) {
        const x = j * model.G + k,
          sent = result.out[x],
          received = result.delivered[x];
        if (from && to) {
          const loss = result.cargoLoss?.[x] ?? 0;
          rows[k].internalTransit += sent - received - loss;
          if (loss) rows[k].cargoLoss = (rows[k].cargoLoss ?? 0) + loss;
        }
        else if (from) rows[k].exports += sent;
        else rows[k].imports += received;
      }
    }
    for (const r of rows) {
      r.error =
        r.opening +
        r.feed +
        r.output +
        r.imports -
        r.inputs -
        r.used -
        r.burn -
        r.exports -
        (r.cargoLoss ?? 0) -
        r.stock -
        r.internalTransit;
      if (
        !Number.isFinite(r.error) ||
        Math.abs(r.error) >
          1e-6 + 1e-10 * (r.opening + r.feed + r.output + r.imports)
      )
        throw Error("Невязка сводного баланса");
    }
    return rows;
  }
  function monthly(start, base, result) {
    const rows = new Map(),
      first = Date.parse(start + "T00:00:00Z");
    for (let i = 0; i < base.gaps.length; i++) {
      const month = new Date(first + i * 86400000).toISOString().slice(0, 7);
      if (!rows.has(month)) rows.set(month, [month, 0, 0, 0, 0, 0, 0]);
      const r = rows.get(month);
      r[1] += base.gaps[i];
      r[2] += result.gaps[i];
      r[3] = r[2] - r[1];
      r[4] += base.machines[i];
      r[5] += result.machines[i];
      r[6] = r[5] - r[4];
    }
    return [...rows.values()];
  }
  return { balances, monthly };
})();
if (typeof module !== "undefined") module.exports = Accounts;
