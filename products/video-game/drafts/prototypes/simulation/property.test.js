"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./simulator");
const w=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const copy=x=>JSON.parse(JSON.stringify(x));
const run=(opts={},until=372)=>S.run(w,opts,{until});
const base=run(), rows=S.annual(base.series);
const sum=(xs,key)=>xs.reduce((s,x)=>s+(key?x[key]:x),0);
const total=x=>sum(Object.values(x));
const cases=i=>i.events.filter(e=>e.type==="estate");
const early=run({},4).checkpoint;

test("a death moves only the tagged claims, with no manufactured income or people",()=>{
  const retired=new Set();
  for(const {industry:i,year} of base.series) {
    const p=i.property, c=i.money, batch=cases(i);
    const dead=new Set(batch.map(e=>e.from));
    for(const id of dead) { assert.ok(!retired.has(id)); retired.add(id); }
    assert.equal(dead.size,p.estates);
    assert.ok(p.estates<=i.family.deaths);
    assert.equal(i.cash+i.funds+i.escrow+i.clearing+c.household+c.bankCash,base.checkpoint.industry.total);
    assert.equal(sum(i.labour.groups,"income"),c.wages+c.dividends+i.family.earned);
    assert.equal(c.openingCash+c.wages+c.dividends+c.consumerCredit+c.withdrawn,
      c.household+c.spent+c.fares+c.saved+c.houseService);
    for(const e of batch) {
      for(const field of ["cash","deposit","debt","land"]) assert.equal(sum(e.parts,field),e[field]);
      assert.equal(sum(e.notes,"amount"),e.debt);
      for(const part of e.parts) {
        assert.ok(!retired.has(part.id));
        if(part.id.endsWith("@pool")) continue;
        const born=parseInt(part.id.split("@")[1],10);
        assert.ok(born>=parseInt(e.from.split("@")[1],10)+16 && year-born>=17);
      }
    }
  }
  assert.ok(sum(rows,"custody") && sum(rows,"divisions") && sum(rows,"passedLand"));
});

test("in April 1911 two branches split land, cash, deposits and part of D52 before service",()=>{
  const e=cases(base.series[3].industry).find(e=>e.from==="halifax/farmer/1@1846");
  assert.deepEqual(e.parts.map(x=>[x.cash,x.deposit,x.land,x.debt]),[[347,121,80,128],[346,120,80,127]]);
  const {property:p,money:m}=early.industry, d=p.contracts.D52;
  assert.equal(e.notes[0].id,d.id);
  assert.deepEqual([d.at,d.initial,d.rate,d.slice],[1,27848,12,2321]);
  assert.deepEqual(d.parts.map(x=>[x.key,x.left,x.inherited]),[
    ["halifax/farmer/1",22975,false],["halifax/farmer/1",116,true],["halifax/farmer/2",115,true]]);
  assert.equal(sum(d.parts,"left"),d.initial-2*d.slice);
  assert.deepEqual([1,2].map(n=>m.homes["halifax/farmer/"+n].land),[80,240]);
  const all=cases(run({estatePct:100},4).series[3].industry).find(x=>x.from===e.from);
  const before=run({estatePct:100},3).checkpoint.industry.property.contracts.D52;
  assert.equal(all.debt,before.parts[0].left);
  assert.equal(all.land,e.land);
});

test("secondary transfers do not count as new debt and write-offs hit the bank",()=>{
  let balance=0;
  for(const {industry:i} of base.series) {
    const p=i.property;
    assert.equal(p.openingInherited,balance);
    balance+=p.passedDebt-p.repassedDebt-p.inheritedPaid-p.inheritedLost;
    assert.equal(balance,p.inheritedBalance);
    assert.ok(p.inheritedLost<=i.money.defaults && p.inheritedPaid<=i.money.principal);
    assert.equal(p.repassedDebt,sum(cases(i).flatMap(e=>e.notes).filter(n=>n.repeat),"amount"));
  }
  assert.ok(balance>0 && sum(rows,"repassedDebt")>0 && sum(rows,"inheritedLost")>0);
  assert.equal(balance,rows.at(-1).inheritedBalance);
  const loans=Object.values(base.checkpoint.industry.property.contracts);
  assert.equal(sum(loans.flatMap(d=>d.parts).filter(a=>a.inherited),"left"),balance);
});

test("owners receive the operating issuer's payouts, a closed firm has no shares",()=>{
  for(const {industry:i} of base.series) {
    const p=i.property;
    assert.equal(p.plants.length,i.active);
    assert.equal(sum(p.plants,"paid"),p.ownerIncome);
    assert.equal(p.handovers,cases(i).flatMap(e=>e.firms).length);
    for(const f of p.plants) {
      assert.equal(total(f.owners),10000);
      assert.equal(total(f.payouts),f.paid);
      // Ordinary dividends and excess reserves are two independently rounded payments.
      for(const [id,q] of Object.entries(f.payouts))
        assert.ok(Object.hasOwn(f.owners,id) && Math.abs(q-f.paid*f.owners[id]/10000)<2);
    }
  }
  const {property:p,firms}=base.checkpoint.industry;
  assert.ok(Object.values(firms).some(f=>f.closed));
  for(const f of Object.values(firms)) assert.equal(total(p.equity[f.id].owners),f.closed?0:10000);
  assert.ok(sum(rows,"successorIncome")>0);
});

test("a minority stake passes again without dividing the Genoa plant or its loan",()=>{
  const i=base.series[203].industry;
  const e=cases(i).find(e=>e.from==="genoa/owner/1@1877");
  const block=e.firms.find(f=>f.id==="I8");
  assert.deepEqual(block.units,[1111,1111,1111]);
  assert.equal(block.companyDebt,5000);
  assert.equal(e.debt,0);
  const plant=t=>base.series[t].industry.property.plants.find(f=>f.id==="I8");
  assert.equal(plant(202).owners[e.from],3333);
  assert.equal(plant(203).owners[e.from],undefined);
  assert.equal(plant(203).size,block.size);
  assert.equal(plant(203).transfers,plant(202).transfers+1);
  assert.ok(plant(371).output>0 && plant(371).transfers>=2);
});

test("the pact changes investment authority, one successor keeps control, insolvency still closes a plant",()=>{
  const mill=a=>a.series[5].industry.property.plants.find(f=>f.id==="I10");
  const pact=mill(base), split=mill(run({compact:false},6)), single=mill(run({compact:false,heirs:1},6));
  assert.deepEqual(Object.values(pact.owners),[3334,3333,3333]);
  assert.deepEqual(split.owners,pact.owners);
  assert.deepEqual(Object.values(single.owners),[10000]);
  assert.deepEqual([pact.canInvest,split.canInvest,single.canInvest],[true,false,true]);
  assert.equal(pact.output,split.output);
  assert.ok(!base.series[7].industry.property.plants.some(f=>f.id==="I10"));
  assert.equal(rows.at(-1).blocked,0);
});

test("a cash buyout covers only siblings' new units and can fail for lack of funds",()=>{
  const sale=run({compact:false,buyout:true});
  const years=S.annual(sale.series);
  assert.ok(sum(years,"unfunded")>0 && sum(years,"buyouts")>0);
  for(const {industry:i} of sale.series) {
    const blocks=cases(i).flatMap(e=>e.firms);
    assert.equal(sum(blocks,"paid"),i.property.compensation);
    for(const f of blocks) {
      assert.equal(sum(f.units),f.block);
      if(f.paid) assert.equal(f.paid,(f.block-f.units[0])*f.price);
    }
  }
  assert.ok(years.at(-1).blocked>0);
  assert.notEqual(years.at(-1).steel,rows.at(-1).steel);
});

test("restart preserves claims, agreement, generation and outstanding instalments",()=>{
  const tail=S.run(w,{},{resume:copy(early)});
  assert.deepEqual(tail.series,base.series.slice(4));
  assert.deepEqual(tail.checkpoint,base.checkpoint);
  const bad=[
    p=>p.land[Object.keys(p.land)[0]]++,
    p=>p.contracts.D52.parts[1].left++,
    p=>p.contracts.D52.parts[0].missed=3,
    p=>p.serial=0,
    p=>p.equity.I8.issuer="unknown",
    p=>p.equity.I8.owners[p.equity.I8.founder]--,
    p=>p.kin[Object.keys(p.kin)[0]]=[]
  ];
  for(const tamper of bad) {
    const cp=copy(early);
    tamper(cp.industry.property);
    assert.throws(()=>S.run(w,{},{resume:cp,until:5}),/property/);
  }
  assert.throws(()=>S.run(w,{heirs:1},{resume:copy(early),until:5}));
  const legacy=run({property:false},4);
  assert.deepEqual(S.run(w,{},{resume:copy(legacy.checkpoint),until:5}).series,
    run({property:false},5).series.slice(4));
  for(const bad of [{heirs:4},{heirs:1.5},{estatePct:0},{estatePct:101},{compact:1},{buyout:null},{property:1}])
    assert.throws(()=>S.config(bad));
});

// A small isolated bank book lets us force simultaneous events without
// changing the mortality series or tuning the full economic fixture.
function twoBranches() {
  const branch=n=>({key:"x/worker/"+n,role:"worker",site:"x",cash:0,deposit:0,
    kin:{age:Array(81).fill(1)},loan:null,losses:[]});
  const a=branch(1), b=branch(2), events=[];
  const bank={cash:0,loans:100,equity:100};
  const state={money:{bank,homes:{[a.key]:a,[b.key]:b}},total:null,firms:{}};
  const ledger=require("./property").create(state,S.config({estatePct:100}),
    {losses:h=>h.losses},require("./labour").divide,(site,type,x)=>events.push({site,type,...x}),null,0);
  ledger.begin(0);
  return {a,b,ledger,bank,events,state};
}

test("a third missed instalment writes off only the insolvent heir's position",()=>{
  const {a,b,ledger,bank,events,state}=twoBranches();
  a.loan={left:100,slice:9,missed:0};
  ledger.openLoan(a);
  state.property.contracts.D1.parts[0].missed=2;
  b.cash=100;
  a.losses=[48];
  ledger.begin(1);
  assert.equal(events[0].notes[0].missed,2);
  const m={houseService:0,principal:0,interest:0,defaults:0};
  ledger.service(m,()=>{});
  ledger.verify();
  const p=ledger.finish();
  assert.equal(a.loan,null);
  assert.equal(b.loan.left,45);
  assert.deepEqual([p.inheritedPaid,p.inheritedLost,p.inheritedBalance],[5,50,45]);
  assert.deepEqual([m.interest,bank.cash,bank.equity,bank.loans],[1,6,51,45]);
  assert.equal(state.property.contracts.D1.parts[0].missed,0);
  assert.equal(events.at(-1).debtor,a.key);
});

test("distant branches cannot inherit instantly, custody preserves undivided assets",()=>{
  const {a,b,ledger,state,events}=twoBranches();
  b.site="y";
  a.kin.age.fill(0,17,36);
  a.losses=[48];
  a.cash=111;
  ledger.begin(1);
  ledger.verify();
  assert.equal(ledger.finish().custody,1);
  assert.equal(state.property.heads[a.key],a.key+"@pool");
  assert.deepEqual([a.cash,b.cash,events[0].parts.length],[111,0,1]);
  a.losses=[];
  ledger.begin(2);
  assert.equal(ledger.finish().estates,0);
});
