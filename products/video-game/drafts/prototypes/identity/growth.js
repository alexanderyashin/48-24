"use strict";
// Local experiment, one ore source and one industrial site. All numbers are synthetic.
const Growth = (Ledger => {
  const defaults = Object.freeze({ treasury:8, kits:2, workers:6, beds:6, food:6,
    ore:10, power:12, buyers:40, goods:48, entry:24, savings:100, term:3, price:10 });
  const sum = xs => xs.reduce((a,b) => a+b,0);
  const firstFailure = tests => tests.find(([ok]) => !ok)?.[1] ?? "";
  function choose(bids) {
    return bids.filter(x=>!x.reason && x.gain>0).sort((a,b)=>b.gain-a.gain || a.cost-b.cost)[0];
  }
  // Retain the current district and its commitments only. Reconstruct the
  // active indexes, never the transient offers or the history panel.
  function unpack(state) {
    const ids = Ledger.create(state.registry);
    const active = state.registry.rows.filter(r=>!r.closed).map(r=>ids.get(r.id));
    return {ids, routes:state.routes, orders:state.orders, cash:state.cash,
      jobs:state.jobs, kits:state.kits, dividends:state.dividends,
      mills:active.filter(x=>x.kind==="mill"), works:active.find(x=>x.kind==="works"),
      town:active.find(x=>x.kind==="town")};
  }
  function run(input={}, {reload=false}={}) {
    const p = {...defaults,...input};
    for (const [k,v] of Object.entries(p)) {
      if (!Object.hasOwn(defaults,k) || !Number.isSafeInteger(v) || v < 0 || v > 10000)
        throw new Error("Invalid scenario");
    }
    if (!p.price || !p.term || p.term>8 || p.savings>100) throw new Error("Invalid rate");
    const external = Math.min(4,Math.floor(p.buyers/p.price));
    const parts = Math.min(4,Math.floor(p.goods/16));
    const margin = p.price-6; // includes a toll of 1 per ore unit
    const site = "east", mine = "west", span = 8;
    function project(build) {
      const history = [];
      let ids = Ledger.create(), mills = [], routes = [], orders = [];
      let cash = { A:24, B:p.entry, C:18, public:p.treasury };
      let works, town, jobs=0, kits=p.kits, dividends=0;
      const issue = (at,kind,name,owner,size) => ids.issue({kind,name,owner,size,place:site},at);
      // A project completes at the end of one period. The new inputs are
      // available only on the following call to the production rules.
      for (let t=1;t<=span;t++) {
        const path = routes.find(e => e.from===mine && e.to===site);
        const limit = path ? Math.min(ids.get(path.via).size,p.ore,p.power) : 0;
        const capacity = sum(mills.map(m=>m.size));
        // An operating buyer can place an order at this site. Only a
        // commissioned buyer with an observed local supplier opens this link.
        const extra = sum(orders.filter(e=>e.site===site && !ids.get(e.buyer).closed)
          .map(e=>Math.min(ids.get(e.buyer).size,Math.floor(e.budget/p.price))));
        const order = external + extra;
        // Final goods take one more unit of power per unit of finished steel.
        const base = Math.min(external,limit);
        const possible = base + Math.min(extra,limit-base,Math.floor((p.power-base)/2));
        const steel = Math.min(capacity,possible);
        const finished = Math.max(0,steel-external);
        let remaining = steel, supplier;
        for (const m of mills) {
          const sold = Math.min(remaining,m.size);
          remaining -= sold;
          if (sold && m.place===site) supplier = m.id;
          const profit = margin * sold;
          const saved = Math.floor(profit*p.savings/100);
          cash[m.owner] += saved;
          dividends += profit-saved;
        }
        cash.public += steel;
        cash.C += finished*(16-p.price);
        const output = {steel,finished,order,unfilled:order-steel,ore:steel,power:steel+finished};
        const before = {...cash}, free = p.workers-jobs;
        const bids = [];
        // Each candidate requires ALL of its inputs. One construction crew
        // selects at most one eligible offer, with waiting worth zero.
        function offer(action,owner,cost,units,unitMargin,labour,gates,requires) {
          const gain = units*unitMargin*p.term-cost;
          const reason = firstFailure([...gates,[free>=labour,"labour"],
            [cash[owner]>=cost,"cash"],[gain>0,"return"]]);
          bids.push({action,owner,cost,units,gain,labour,reason,requires});
        }
        const gap = Math.max(0,possible-capacity);
        const inputs = [mine,"power","labour","buyers",path?.via,...orders.map(e=>e.buyer)].filter(Boolean);
        const common = [[path,"route"],[p.ore>0,"ore"],[p.power>0,"power"],
          [order>capacity,"demand"],[gap>0,"inputs"]];
        for (const owner of ["A","B"]) {
          if (mills.some(m=>m.owner===owner)) continue; // one site permit per investor
          offer("mill",owner,24,Math.min(4,gap),margin,2,
            [...common,[gap>=3,"volume"],[margin>=3,"margin"]],inputs);
        }
        for (const m of mills) {
          if (m.size===4) offer("expand",m.owner,12,Math.min(3,gap),margin,1,common,[...inputs,m.id]);
        }
        if (!works) {
          const viable = Math.min(parts,limit-base,Math.floor((p.power-base)/2));
          offer("works","C",18,viable,16-p.price,2,
            [[supplier,"supplier"],[parts>0,"orders"],[viable>0,"inputs"]],
            ["labour","power","goods",supplier].filter(Boolean));
        }
        const best = choose(bids);
        let event="wait", target=null, residence="stay";
        if (t===1 && build) {
          cash.public -= 8;
          kits -= 2;
          const bridge = issue(t,"bridge","Переправа","public",8);
          routes.push({from:mine,to:site,via:bridge.id});
          event="bridge";
          target=bridge.id;
        } else if (best) {
          const {action,owner,cost,labour} = best;
          cash[owner] -= cost;
          jobs += labour;
          event=action;
          if (action==="mill") {
            const m = issue(t,"mill","Сталь",owner,4);
            mills.push(m);
            target=m.id;
          } else if (action==="expand") {
            const i = mills.findIndex(m=>m.owner===owner);
            mills[i] = ids.change(mills[i],t,"expand",7);
            target=mills[i].id;
          } else {
            works = issue(t,"works","Детали",owner,parts);
            orders.push({buyer:works.id,site,budget:16*parts,initialSupplier:supplier});
            target=works.id;
          }
        }
        // Workers commute until they move. Moving is a transfer from a fixed pool.
        const residents = Math.min(jobs,p.beds,p.food);
        if (!town && residents>=2) {
          town = issue(t,"town","Заречье","community",residents);
          residence="found";
        } else if (town && town.size!==residents) {
          town = ids.change(town,t,"resize",residents);
          residence="grow";
        }
        history.push({t,before,cash:{...cash},bids,output,event,target,jobs,kits,dividends,
          routes:routes.slice(),orders:orders.slice(),mills:mills.slice(),capacity:sum(mills.map(m=>m.size)),
          town,works,residence,commuters:jobs-(town?.size??0),outside:p.workers-(town?.size??0)});
        if (reload) {
          const state = {registry:ids.snapshot(), routes, orders, cash, jobs, kits, dividends};
          ({ids,mills,routes,orders,cash,works,town,jobs,kits,dividends} =
            unpack(JSON.parse(JSON.stringify(state))));
        }
      }
      return { history, snapshot:ids.snapshot(), tolls:sum(history.map(x=>x.output.steel)) };
    }
    const without = project(false);
    const blocked = firstFailure([[p.treasury>=8,"cash"],[p.kits>=2,"kits"],[p.workers>=2,"labour"]]);
    // Never open a real route or issue a persistent ID for a discarded forecast.
    const withBridge = blocked ? null : project(true);
    const net = withBridge ? withBridge.tolls-without.tolls-8 : null;
    const reason = blocked || (net>0 ? "" : "tolls");
    const chosen = reason ? without : withBridge;
    return { ...chosen, params:p, bridge:{net,reason,withTolls:withBridge?.tolls ?? null,
      withoutTolls:without.tolls, trial:withBridge?.history ?? null} };
  }
  return Object.freeze({run,defaults,choose});
})(typeof module !== "undefined" && module.exports ? require("./registry") : Identity);
if (typeof module !== "undefined" && module.exports) module.exports = Growth;
