"use strict";
// A deliberately small monthly experiment on world-demo-01. All physical
// quantities are integer kg. Prices and institutional rules are synthetic.
const Horizon = (Transition => {
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const sum = xs => xs.reduce((a,b) => a+b, 0);
  const kg = t => Math.round(t * 1000);
  const blank = () => [0,0,0,0,0];
  const order = (price, demand) => Math.round(demand * clamp(1.2 - price / 500, .6, 1.1));
  function quote(previous, need, offered) {
    const target = 100 * (need + 1000) / (offered + 1000);
    return Math.round(.6 * previous + .4 * clamp(target, 35, 300));
  }
  function average(nodes, item) {
    const weight = sum(nodes.map(n => n.need[item]));
    if (!weight) return null;
    return sum(nodes.map(n => n.need[item] * n.price[item])) / weight;
  }

  // A contact at the departure gate, not a reconstruction of the whole trip.
  // Read only the first cell of one ore dispatch. The same key works for
  // other modes of transport and for any non-spatial production batch.
  function project({ key, owner, quantity, days, month }, delay) {
    const count = Math.ceil(quantity / 20000), end = days * 1440;
    const directory = Transition.directory();
    const scope = { place:"lehavre-ruhr", feature:"dispatch" };
    const spec = { key, owner, kg:quantity, count, start:0, end, dwell:10, phase:83 + month };
    const flow = directory.add(scope.place, scope.feature, spec);
    const window = { ...scope, from:0, until:Math.floor(end / count) };
    const present = directory.inspect(window,2)[0].result;
    const local = directory.inspect(window,3)[0].result;
    const [unit] = directory.inspect(window,4)[0].result;
    const handle = flow.take(unit.rank);
    const during = flow.totals();
    flow.fold(handle, delay ? "delay" : "unchanged");
    return { key, spec, quantity, count, unit, present, local, during, after:flow.totals() };
  }

  // Default ends at the 1941 checkpoint. A control may include calendar 1941.
  function run(s, { mode = "macro", dry = false, change = false, demand = 100,
                    sample = "nng", item = 0, region = ["nng","kzn"],
                    until = 360, resume = null, industry = null } = {}) {
    if (!s?.fixture || s.start !== "1911-01-01" || s.goods.length !== 5 ||
        !["macro","inspect","delay"].includes(mode) ||
        !Number.isInteger(item) || item < 0 || item > 4 ||
        !Number.isInteger(demand) || demand < 50 || demand > 200)
      throw new Error("Invalid trial");
    const start = resume?.next ?? 0;
    const signature = [s.id, s.nodes, s.routes, dry, change, demand, region];
    if (industry) signature.push(industry.signature);
    const scenario = JSON.stringify(signature);
    if (!Number.isInteger(start) || !Number.isInteger(until) || start < 0 ||
        start >= until || until > 372 || (resume && scenario !== resume.scenario))
      throw new Error("Wrong checkpoint or time");
    const nodes = s.nodes.map(n => ({ ...n, stock:n.initial.map(kg), incoming:blank(),
      price:blank().fill(100), area:n.area }));
    const byId = new Map(nodes.map(n => [n.id,n]));
    if (!byId.has(sample) || !region.length || !region.every(id => byId.has(id)) ||
        new Set(region).size !== region.length) throw new Error("Unknown or duplicate node");
    const focus = byId.get(sample), area = region.map(id => byId.get(id));
    const lanes = s.routes.map(r => ({ ...r, a:byId.get(r.start), b:byId.get(r.end),
      owner:r.start + "/" + r.mode, wear:0, repairs:0, tax:0, cargo:0 }));
    const expected = blank(), queue = new Map(), series = [];
    for (const n of nodes) n.stock.forEach((v,g) => expected[g] += v);
    let visits = 0, groups = 0, sampleFlow = null, delayed = 0;
    const sector = new Map(), regional = new Map();
    // Internal checkpoint for the same compiled fixture, never a full event log.
    if (resume) {
      resume.nodes.forEach(({id, stock, price, jurisdiction, industry, district}) => {
        const node = byId.get(id);
        node.stock = [...stock];
        node.price = [...price];
        node.area = jurisdiction;
        sector.set(id, industry);
        regional.set(id, district);
      });
      resume.fleets.forEach(({wear,cargo,repairs,tax},i) =>
        Object.assign(lanes[i], {wear,cargo,repairs,tax}));
      for (const {due, to, g, q, loss} of resume.bookings)
        send({b:byId.get(to)},g,due,q,loss);
      expected.splice(0,5,...resume.expected);
      delayed = resume.delayed;
    }
    industry?.init(nodes,lanes,start,resume?.industry);
    function post(n,g,q,producer=null) {
      if (q && g>=3) industry?.goods(n,g,q,producer);
      n.stock[g] += q;
      expected[g] += q;
    }
    function send(lane,g,due,q,loss=0) {
      if(!Number.isSafeInteger(loss) || loss<0 || loss>q) throw new Error("Invalid shipment loss");
      if (!q) return;
      if (!queue.has(due)) queue.set(due, []);
      queue.get(due).push({ to:lane.b, g, q, ...(loss ? {loss} : {}) });
      lane.b.incoming[g] += q;
    }

    for (let m = start; m < until; m++) {
      const year = 1911 + Math.floor(m / 12), month = m % 12;
      const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const shock = dry && year >= 1921 && year < 1923;
      // A user-selected boundary scenario. Stock stays at the same sites.
      if (change && year === 1926 && month === 0)
        for (const n of area) n.area = "V";
      const output = blank(), source = blank(), short = blank(), traffic = blank();
      let arrived = 0, oreSent = 0, oreIn = 0, fuel = 0, repairs = 0, tax = 0;
      const lost=blank();
      for (const { to, g, q:bookedKg, loss=0 } of queue.get(m) || []) {
        // Keep a full reservation until the delivery date. Only the delivered
        // quantity reaches this store. Loss remains author-side information.
        const q=bookedKg-loss;
        lost[g]+=loss;
        expected[g]-=loss;
        if (g>=3 && q) industry?.goods(to,g,q);
        to.incoming[g] -= bookedKg;
        to.stock[g] += q;
        arrived += q;
        if (to.id === "ruhr" && g === 2) oreIn += q;
      }
      queue.delete(m);
      // One physical ledger. Projects may consume arrivals before other users.
      industry?.open(m,post,oreIn,lost);
      const orders=industry?.demand(m,demand) ?? demand;
      for (const n of nodes) {
        n.madeSteel = 0;
        const plans = n.plants.map(p => kg(p.rate * days *
          clamp(.45 + n.price[p.out] / 250, .4, 1)));
        n.need = n.demand.map((d,g) =>
          order(n.price[g], kg(d * days * (g === 4 ? orders / 100 : 1))));
        const potential=g=>kg(n.supply[g]*days*(shock && area.includes(n) && g===0 ? .25 : 1)*
          clamp(n.price[g]/100,.25,1.5));
        const grain=potential(0);
        const kept=industry?.budget(n,plans,days,grain)??0;
        if(!Number.isSafeInteger(kept) || kept<0 || kept>grain) throw new Error("Invalid home harvest");
        const final = [...n.need];
        industry?.procure(n);
        n.plants.forEach((p,i) => p.inputs.forEach((x,g) => n.need[g] += Math.ceil(x * plans[i])));
        for (let g = 0; g < 5; g++) {
          const room = Math.max(0, 3 * kg(n.target[g]) + n.need[g] - n.stock[g] - n.incoming[g]);
          const q = Math.min(room, g===0?grain-kept:potential(g));
          post(n,g,q);
          source[g] += q;
          industry?.raw(n,g,q);
        }
        const offered = [...n.stock];
        final.forEach((need,g) => {
          const used = Math.min(need,n.stock[g]);
          if (used) industry?.use(n,g,used);
          post(n,g,-used);
          short[g] += need - used;
          if (g===4) industry?.shortage(n,g,need-used);
        });
        n.plants.forEach((p,i) => {
          const room = 3 * kg(n.target[p.out]) + n.need[p.out] - n.stock[p.out] - n.incoming[p.out];
          let q = Math.min(plans[i], Math.max(0, room));
          const wanted=q;
          p.inputs.forEach((x,g) => {
            if (x) q = Math.min(q, Math.floor(n.stock[g] * 1000 / Math.round(x * 1000)));
          });
          if (industry) q=industry.produce(n,p,q,wanted);
          p.inputs.forEach((x,g) => post(n,g,-Math.ceil(Math.round(x * 1000) * q / 1000)));
          post(n,p.out,q,p);
          output[p.out] += q;
          if (p.out === 3) n.madeSteel += q;
          offered[p.out] += q;
        });
        n.price = n.price.map((price,g) => quote(price,n.need[g],offered[g]));
      }
      // One fleet account per owner and line. Sustained trade can earn
      // membership. Benefits apply only from the following month.
      const regionalTrade = new Set(), sectorTrade = new Set();
      for (const lane of lanes) {
        const { a, b } = lane;
        const service = lane.wear >= 24;
        if (service) {
          repairs++;
          lane.repairs++;
          lane.wear = 0;
        }
        const river = lane.mode === "river" && (area.includes(a) || area.includes(b));
        const levy = a.area === b.area ? 0 : .10;
        const discount = (regional.get(a.id) >= 3 && regional.get(b.id) >= 3) ? .05 : 0;
        const nominal = kg(lane.capacity * days);
        let capacity = Math.floor(nominal * lane.season[month] *
          (shock && river ? .4 : 1) * (service ? .5 : 1));
        for (const g of lane.goods) {
          const industrial = g >= 2 && sector.get(a.id) >= 3 && sector.get(b.id) >= 3;
          const rate = Math.max(0, levy - discount - (industrial ? .03 : 0));
          const target = Math.round((b.need[g] * 1.6 + kg(b.target[g])) * (1 - rate));
          const request = target - b.stock[g] - b.incoming[g];
          const available = a.stock[g] - Math.ceil(a.need[g] * .35);
          const burn = lane.km * lane.kgTkm / 1000;
          const coalLimit = burn || g === 1 ? Math.floor(a.stock[1] / (burn + Number(g === 1))) : Infinity;
          const limit = Math.min(request, available, capacity, coalLimit);
          const q = industry?.tradeLimit(a,g,limit) ?? limit;
          if (q <= 0) continue;
          const cost = Math.min(Math.ceil(q * burn), a.stock[1] - (g === 1 ? q : 0));
          post(a,1,-cost);
          fuel += cost;
          if (g>=3) industry?.goods(a,g,-q);
          a.stock[g] -= q;
          capacity -= q;
          lane.wear += q / nominal;
          lane.cargo += q;
          lane.tax += q * rate / 1000;
          tax += q * rate / 1000;
          traffic[g] += q;
          groups++;
          if (area.includes(a) || area.includes(b)) {
            regionalTrade.add(a.id);
            regionalTrade.add(b.id);
          }
          if (g >= 2) {
            sectorTrade.add(a.id);
            sectorTrade.add(b.id);
          }

          // No spatial state on a long run. A delayed share is not dispatched
          // twice and remains in transit even at the experiment horizon.
          let late = 0;
          if (lane.id === "lehavre-ruhr" && g === 2) {
            oreSent += q;
            if (mode !== "macro" && (!industry || industry.inspect(m))) {
              const view = project({ key:lane.id + "/" + m + "/" + g,
                owner:lane.owner, quantity:q, days, month:m }, mode === "delay" && delayed === 0);
              visits++;
              sampleFlow ??= view;
              late = view.after.late;
              delayed += late;
            }
          }
          const due = m + Math.ceil(lane.days / 30);
          const losses=industry?.risk(lane,g,m,q,late);
          send(lane,g,due,q - late,losses?.normal);
          send(lane,g,due + 1,late,losses?.late);
        }
      }
      function update(scores, members) {
        for (const n of nodes) {
          const delta = members.has(n.id) ? 1 : -1;
          scores.set(n.id, clamp((scores.get(n.id) || 0) + delta, 0, 6));
        }
        return nodes.filter(n => scores.get(n.id) >= 3).map(n => n.id);
      }
      const stock = blank(), transit = blank(), booked = blank();
      for (const n of nodes) for (let g = 0; g < 5; g++) {
        if (n.stock[g] < 0 || n.incoming[g] < 0) throw new Error("Overdrawn stock");
        stock[g] += n.stock[g];
        transit[g] += n.incoming[g];
      }
      for (const entries of queue.values()) for (const { g, q } of entries) booked[g] += q;
      for (let g = 0; g < 5; g++)
        if (!Number.isSafeInteger(expected[g]) || stock[g] + transit[g] !== expected[g] ||
            transit[g] !== booked[g]) throw new Error("Unbalanced goods");
      const accounts=industry?.settle({stock,transit,source,output,fuel});
      const country = nodes.filter(n => n.area === focus.area);
      series.push({ year, month:month + 1, ...(accounts ? {industry:accounts} : {}), source, output, short, traffic, stock, transit,
        arrived, fuel, oreSent, oreIn, ruhrSteel:byId.get("ruhr").madeSteel, tax, repairs,
        local:focus.price[item], region:average(area,item), national:average(country,item),
        jurisdictions:nodes.map(n => n.area), jurisdiction:focus.area, regional:update(regional,regionalTrade), sector:update(sector,sectorTrade) });
    }
    const fleets = lanes.map(({id,owner,cargo,repairs,wear,tax}) => ({id,owner,cargo,repairs,wear,tax}));
    const checkpoint = {
      scenario, next:until, expected, fleets, delayed,
      ...(industry ? {industry:industry.snapshot()} : {}),
      nodes:nodes.map(n => ({ id:n.id, stock:n.stock, price:n.price, jurisdiction:n.area,
        industry:sector.get(n.id), district:regional.get(n.id) })),
      bookings:[...queue].flatMap(([due,list]) => list.map(({to,...lot}) => ({due,to:to.id,...lot})))
    };
    return { series, fleets, groups, visits, sampleFlow, delayed, checkpoint };
  }
  return Object.freeze({ run, quote });
})(typeof module !== "undefined" && module.exports ? require("./transition") : Transition);
if (typeof module !== "undefined" && module.exports) module.exports = Horizon;
