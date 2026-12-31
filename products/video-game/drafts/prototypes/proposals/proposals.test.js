"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const P=require("./proposals");
const R=require("./region");
const plan=(r,site)=>r.plans.find(p=>p.action==="build" && p.site===site);
const total=r=>Object.values(r.accounts).reduce((a,b)=>a+b,0);

test("only sourced regional access belongs to the inherited graph",()=>{
  for(const item of [...Object.values(R.nodes),...R.access]) {
    const [key,,url]=R.sources[item.source];
    assert.match(key,/^SRC-/);
    assert.equal(new URL(url).protocol,"https:");
    assert.equal(item.capacity,undefined);
    assert.ok(!item.by || item.by<1911);
  }
  assert.equal(R.context("kam").mill,"dnepr");
  assert.equal(R.context("eka").mill,"alex");
  assert.equal(R.context("kryvyi"),null);
  const a=P.run({archive:true});
  assert.equal(a.accounts,null);
  assert.equal(a.resources,null);
  assert.equal(a.log.length+a.edges.length+a.plans.length+a.records.length,0);
});

test("matching joins a known method and local leads without enumerating places",()=>{
  const k={order:false,incidents:new Set([0,2]),
    contacts:new Map([["metal",new Set(["place-37"])],["stock",new Set(["store-19"])]])};
  assert.deepEqual(P.ideas(k,new Set(["fabricate"])),[{site:"place-37",action:"build",basis:[0,2]}]);
  assert.deepEqual(P.ideas(k,new Set(["trade"])),[]);
  assert.equal(P.ideas({...k,order:true},new Set(["trade"]))[0].site,"store-19");
});

test("a recurring problem starts a paid inquiry in the absence of a tender",()=>{
  const x=P.run({tender:false});
  assert.equal(x.plans.length,2);
  assert.ok(x.plans.every(p=>p.at===3 && p.stage==="estimated"));
  assert.equal(x.accounts.fees,2);
  assert.deepEqual(x.edges,[]);
  assert.deepEqual(x.records,[]);
  assert.deepEqual(x.bids,[]);
});

test("reprints, missing mail, unread letters and missing skills cannot provide a second observation",()=>{
  for(const p of [{second:"copy"},{second:"lost"},{read:false},{engineer:false}]) {
    const r=P.run(p);
    assert.equal(r.plans.length,1);
    assert.equal(r.award.action,"buy");
    assert.equal(r.records.length,0);
    assert.equal(r.delivered,4);
  }
  assert.equal(P.run({read:false}).visits,2);
  assert.equal(P.run({contact:0}).award.site,"eka");
});

test("no economic or geographical oracle in idea generation",()=>{
  const a=P.run({},4);
  for (const p of [{metal:"busy"},{metal:"unknown"},{workers:0},{freight:20},{budget:0}]) {
    const b=P.run(p,4);
    assert.deepEqual(a.log,b.log);
    assert.deepEqual(a.plans,b.plans);
  }
  assert.equal(plan(P.run({metal:"unknown"}),"kam").stage,"unknown");
  assert.equal(plan(P.run({metal:"busy"}),"kam").stage,"metal");
  assert.equal(plan(P.run({capital:0}),"kam").stage,"noFee");
});

test("the reply and the bid need time, including the last mile to the buyer",()=>{
  const onTime=P.run({contact:5}), late=P.run({contact:6});
  assert.equal(plan(onTime,"kam").at,5);
  assert.equal(onTime.bids.find(x=>x.id===onTime.award.id).at,8);
  assert.equal(onTime.award.site,"kam");
  assert.equal(plan(late,"kam").stage,"late");
  assert.equal(late.award.site,"eka");
  assert.equal(late.award.price,40);
  assert.equal(P.run({contact:10}).accounts.fees,2);
});

test("cost, supply, credit, land and labour change the selection independently",()=>{
  for(const p of [{freight:3},{metal:"busy"},{energy:3},{land:false},{workers:1}])
    assert.equal(P.run(p).award.site,"eka");
  assert.equal(P.run({capital:33}).award.action,"buy");
  assert.equal(P.run({capital:34}).award.site,"kam");
  for(const p of [{capital:0,stock:3},{budget:35},{second:"lost",stock:0}]) {
    const r=P.run(p);
    assert.equal(r.award,null);
    assert.equal(r.delivered,0);
    assert.equal(r.records.length+r.edges.length,0);
    assert.equal(r.accounts.expenses,0);
  }
});

test("a supplier withdrawal defeats a real bid without rewriting the earlier estimates",()=>{
  assert.deepEqual(P.run({withdraw:true},7),P.run({},7));
  const r=P.run({withdraw:true});
  assert.equal(r.log.find(x=>x.type==="reject").reason,"metal");
  assert.equal(r.award.site,"eka");
  assert.equal(r.records.length,1);
  assert.equal(r.edges.find(x=>x.type==="process").requires[0],"alex");
});

test("one reservation precedes one new identity, one process, one delivery and one settlement",()=>{
  const a=P.run({},7), b=P.run({},8), c=P.run({},11), d=P.run();
  assert.equal(a.bids.length,2);
  assert.equal(a.resources.kam.metal,4);
  assert.equal(a.edges.length,0);
  assert.deepEqual(b.bids.map(x=>x.price),[36,40,44]);
  assert.equal(b.accounts.escrow,36);
  assert.equal(b.resources.kam.metal,0);
  assert.deepEqual(b.resources.eka,a.resources.eka);
  assert.equal(b.records.length,0);
  assert.deepEqual(b.edges.map(x=>x.type),["contract"]);
  assert.equal(c.records.length,1);
  assert.equal(c.edges[1].facility,c.opened.id);
  assert.equal(c.edges[1].requires[0],"dnepr");
  assert.equal(c.opened.born,11);
  assert.equal(c.delivered,0);
  assert.equal(d.edges[2].from,c.opened.id);
  assert.equal(d.accounts.escrow,0);
  assert.equal(d.accounts.engineer,46);
  assert.equal(d.delivered,4);
});

test("changing the observation horizon cannot move a past decision or spend twice",()=>{
  for(const p of [{},{capital:20},{budget:0},{contact:6},{stock:0,engineer:false},{withdraw:true}]) {
    const final=P.run(p);
    for(let t=0;t<=P.due;t++) {
      const r=P.run(p,t);
      assert.deepEqual(r.log,final.log.filter(e=>e.t<=t));
      assert.equal(total(r),(p.capital??44)+45+(p.budget??48));
      assert.ok(Object.values(r.accounts).every(n=>n>=0));
      assert.ok(r.records.length<=1 && r.edges.filter(e=>e.type==="contract").length<=1);
      assert.equal(new Set(r.plans.map(x=>x.id)).size,r.plans.length);
    }
  }
});

test("invalid inputs do not become invented evidence",()=>{
  for(const p of [{freight:-1},{contact:2.1},{site:"unknown"},{metal:true},{read:"true"}])
    assert.throws(()=>P.run(p));
  assert.throws(()=>P.run({},13));
});

test("railway totals keep their original dates outside actors' commercial offers",()=>{
  assert.deepEqual(Object.keys(R.freight),["1888","1891"]);
  assert.equal(R.freight[1891].ore,26967);
  assert.equal(R.freight[1888].coal,25571);
  assert.equal(R.freight[1911],undefined);
  assert.equal(P.run({archive:true}).visits,0);
});

test("the old supplier can eliminate the second complaint by fulfilling the order",()=>{
  const solved=P.run({replenish:5});
  assert.deepEqual(solved.receipts.map(x=>x.missing),[2,0]);
  assert.equal(solved.receipts[1].left,1);
  assert.equal(solved.award.action,"buy");
  assert.equal(solved.plans.length,1);
  const partial=P.run({replenish:3});
  assert.deepEqual(partial.receipts.map(x=>x.missing),[2,1]);
  assert.equal(partial.award.action,"build");
  assert.deepEqual(P.run({replenish:3,second:"lost"}).receipts,partial.receipts);
});
