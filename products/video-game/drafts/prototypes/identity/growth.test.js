"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const G = require("./growth");
const R = require("./registry");
const last = p => G.run(p).history.at(-1);
test("bridge opens a path, local supply enables a buyer, buyer makes expansion profitable",()=>{
  const r=G.run(), [bridge,mill,works,upgrade,after]=r.history;
  assert.equal(r.bridge.net,28);
  assert.equal(bridge.routes[0].via,bridge.target);
  assert.ok(bridge.bids.every(x=>x.reason));
  assert.equal(mill.output.steel,0);
  assert.equal(mill.bids.find(x=>x.action==="works").reason,"supplier");
  assert.equal(works.output.steel,4);
  assert.equal(works.orders[0].initialSupplier,mill.target);
  assert.equal(works.output.order,4);
  assert.equal(upgrade.output.order,7);
  assert.equal(upgrade.output.unfilled,3);
  assert.equal(upgrade.before.A,32);
  assert.equal(upgrade.cash.A,20);
  assert.equal(upgrade.event,"expand");
  assert.equal(upgrade.target,mill.target);
  assert.deepEqual(upgrade.bids.map(x=>[x.action,x.gain,x.reason]),[["mill",12,""],["expand",24,""]]);
  assert.ok(upgrade.bids[1].requires.includes(works.target));
  assert.equal(upgrade.capacity,7);
  assert.equal(after.output.finished,3);
  assert.equal(mill.town.id,upgrade.town.id);
  assert.equal(upgrade.town.size,5);
  assert.equal(R.create(r.snapshot).get(mill.target).size,7);
});

test("identical output hides distinct balance sheets, jobs, capacity and future options",()=>{
  const a=last({}), b=last({savings:0});
  assert.deepEqual(a.output,b.output);
  assert.deepEqual([a.mills.length,a.capacity,a.jobs],[1,7,5]);
  assert.deepEqual([b.mills.length,b.capacity,b.jobs],[2,8,6]);
  assert.notDeepEqual(a.cash,b.cash);
  assert.notDeepEqual(a.bids,b.bids);
  assert.equal(b.mills[1].owner,"B");
  assert.notEqual(b.mills[0].id,b.mills[1].id);
  const c=last({savings:0,entry:0});
  assert.equal(c.output.unfilled,3);
  assert.ok(c.bids.every(x=>x.reason==="cash"));
});

test("given enough orders and time, a new plant can outbid a funded upgrade",()=>{
  const p={goods:64,term:4};
  const row=G.run(p).history[3];
  assert.deepEqual(row.bids.map(x=>[x.gain,x.reason]),[[40,""],[36,""]]);
  assert.equal(row.event,"mill");
  assert.equal(last(p).mills.length,2);
  assert.equal(last({...p,term:3}).mills.length,1); // tie goes to lower investment
});

test("insufficient prerequisites leave no route, ghost towns, debt or speculative IDs",()=>{
  for (const [k,v,why] of [["workers",1,"labour"],["kits",1,"kits"],["treasury",7,"cash"],
      ["ore",0,"tolls"],["power",0,"tolls"],["price",8,"tolls"],["term",1,"tolls"],
      ["buyers",29,"tolls"]]) {
    const s=G.run({[k]:v});
    assert.equal(s.bridge.reason,why);
    assert.deepEqual(s.snapshot.rows,[]);
    assert.equal(s.history[7].routes.length,0);
    assert.equal(s.history[7].cash.public,s.params.treasury);
    assert.equal(s.history[7].kits,s.params.kits);
  }
  assert.equal(G.run({treasury:0}).bridge.net,null);
  assert.equal(G.run({buyers:0}).bridge.net,-8);
  assert.equal(G.run({buyers:0}).bridge.trial[1].bids[0].reason,"demand");
});

test("housing and food limit settlement separately from commuting and production",()=>{
  assert.equal(last({beds:1}).town,undefined);
  assert.equal(last({food:3}).town.size,3);
  assert.equal(last({food:3}).commuters,2);
  assert.equal(last({goods:0}).works,undefined);
  assert.equal(last({workers:2}).works,undefined);
  assert.equal(last({ore:4}).works,undefined);
});

test("balances hold for groups of settings including constrained and competing projects",()=>{
  for (const savings of [0,37,100]) for (const workers of [1,2,4,5,6])
    for (const power of [0,4,8,12]) for (const goods of [0,48,64]) {
      const r=G.run({savings,workers,power,goods});
      let previous=0,steel=0,finished=0,spent=0;
      for(const row of r.history) {
        const {output:o,cash}=row;
        assert.ok(o.steel<=previous && o.power<=power && o.ore<=r.params.ore);
        assert.equal(o.steel+o.unfilled,o.order);
        assert.ok(row.jobs<=workers && row.commuters>=0);
        assert.equal(row.outside+(row.town?.size??0),workers);
        assert.ok(Object.values(cash).every(x=>x>=0));
        previous=row.capacity;
        steel+=o.steel;
        finished+=o.finished;
        spent+=({mill:24,works:18,expand:12}[row.event]??0);
        assert.equal(cash.A+cash.B+cash.C+row.dividends+spent,66+4*steel+6*finished);
        assert.equal(cash.public,8+steel-8*row.routes.length);
      }
    }
});

test("reruns isolate forecasts and reject invalid assumptions",()=>{
  assert.deepEqual(G.run(),G.run());
  for(const p of [{workers:-1},{buyers:1.2},{savings:101},{term:0},{price:0},{extra:10}])
    assert.throws(()=>G.run(p));
});

test("every boundary can drop the local indexes and resume without replaying the past",()=>{
  for (const p of [{},{savings:0},{savings:0,entry:0},{goods:64,term:4},{food:2},{ore:0},{kits:0}])
    assert.deepEqual(G.run(p,{reload:true}),G.run(p));
});
