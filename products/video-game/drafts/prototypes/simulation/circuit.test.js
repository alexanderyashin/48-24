"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./simulator");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const copy=x=>JSON.parse(JSON.stringify(x));
// The v0.2 reference uses one pooled budget per site.
const run=(options={},until=372)=>S.run(world,{labour:false,...options},{until});
const base=run();
const months=a=>a.series.map(r=>r.industry.money);
const rows=months(base);
const sum=(xs,key)=>xs.reduce((v,x)=>v+x[key],0);
const events=a=>a.series.flatMap(m=>m.industry.events);
const controls=require("../control/control").free(world);
const observations=require("../control/observations.json");

test("monthly funds reconcile without counting deposits or principal as extra cash",()=>{
  for(const a of [base,run({dry:true,change:true,rate:60,wealth:35,risk:150,retention:0,saving:40})]) {
    const {total}=a.checkpoint.industry;
    let prev=null;
    for(const r of a.series) {
      const i=r.industry, m=i.money;
      assert.equal(i.cash+i.funds+i.escrow+i.clearing+m.household+m.bankCash,total);
      assert.equal(m.bankCash+m.debt,m.deposits+m.equity);
      assert.equal(m.debt,m.openingDebt+m.consumerCredit+m.projectCredit-m.principal-m.defaults-m.returned);
      assert.equal(m.deposits,m.openingDeposits+m.saved-m.withdrawn);
      assert.equal(m.equity,m.openingEquity+m.interest-m.bankIncome-m.defaults);
      assert.equal(m.household,m.openingCash+m.wages+m.dividends+m.withdrawn+m.consumerCredit-
        m.saved-m.houseService-m.spent);
      for(const [balance,key] of [["household","cash"],["deposits","savings"],["houseDebt","debt"],
        ["spent","spent"],["consumerCredit","credit"],["wages","wages"]]) {
        assert.equal(m[balance],sum(i.sites.map(s=>s.market),key));
      }
      assert.equal(m.wages+m.dividends,sum(i.sites.map(s=>s.market),"income"));
      if(prev) {
        assert.equal(prev.deposits,m.openingDeposits);
        assert.equal(prev.household,m.openingCash);
        assert.equal(prev.debt,m.openingDebt);
        assert.equal(prev.equity,m.openingEquity);
      }
      for(let g=0;g<5;g++) {
        assert.ok(m.desired[g]>=m.orders[g] && m.orders[g]>=m.bought[g]);
        assert.equal(m.bought[g],i.consumption[g]);
        assert.equal(m.orders[g]-m.bought[g],r.short[g]);
        assert.equal(i.opening[g]+r.source[g]+r.output[g],
          r.stock[g]+r.transit[g]+i.lost[g]+i.inputs[g]+m.bought[g]+i.capital[g]+(g===1?r.fuel:0));
      }
      prev=m;
    }
  }
});

test("empty pockets create no order, payment or investment signal until earnings arrive",()=>{
  const poor=run({wealth:0},2), [a,b]=months(poor);
  assert.ok(a.desiredValue>0 && a.wages>0);
  assert.equal(a.orderValue,0);
  assert.equal(a.spent,0);
  assert.equal(poor.series[0].short[4],0);
  assert.ok(poor.series[0].industry.sites.every(s=>!s.gap[1]));
  assert.equal(a.household,a.wages+a.dividends);
  assert.ok(b.spent>0 && b.orderValue<b.desiredValue);
  assert.equal(months(run({wealth:0,saving:100},2))[1].spent,0);
});

test("unmet need splits into budget gap and missing stock at the current price",()=>{
  const a=rows[0];
  assert.ok(a.desiredValue>a.orderValue && a.orderValue>a.spent);
  assert.equal(a.spent,a.bought[0]*2+a.bought[1]*2+a.bought[4]*29);
  assert.equal(a.orders[4]-a.bought[4],base.series[0].short[4]);
  assert.equal(a.orders[4]-a.bought[4],base.series[0].industry.sites.reduce((v,s)=>v+s.gap[1],0));
  const noGoods=copy(world);
  for(const n of noGoods.nodes) n.initial[4]=0;
  noGoods.routes=noGoods.routes.filter(r=>!r.goods.includes(4));
  for(const n of noGoods.nodes) n.plants=n.plants.filter(p=>p.out!==4);
  const a2=months(S.run(noGoods,{labour:false,invest:false},{until:12}));
  assert.ok(a2.some(m=>m.orders[4]>0));
  assert.ok(a2.every(m=>!m.consumerCredit && !m.bought[4]));
});

test("deposits fund consumer instalments and only selected investment projects",()=>{
  assert.equal(rows[0].deposits+rows[0].debt,0);
  assert.ok(rows[1].consumerCredit>0 && rows[1].saved>rows[1].consumerCredit);
  assert.ok(rows[2].projectCredit>0);
  for(const m of months(run({saving:0},48)))
    assert.equal(m.deposits+m.consumerCredit+m.projectCredit+m.debt,0);
  const off=run({credit:false});
  assert.ok(months(off).every(m=>m.debt===0 && m.interest===0 && m.defaults===0));
  assert.ok(sum(months(off),"saved")>0);
  assert.notEqual(S.annual(off.series).at(-1).steel,S.annual(base.series).at(-1).steel);
  const small=run({fund:250000},12);
  const own=run({fund:250000,credit:false},12);
  const entries=a=>events(a).filter(e=>e.type==="build").length;
  assert.ok(entries(small)>entries(own));
  assert.ok(months(run({invest:false},48)).every(m=>m.projectCredit===0));
});

test("credit contract follows escrow into the commissioned firm or returns intact on cancellation",()=>{
  const reserve=run({},3).checkpoint.industry.sites.kzn.job;
  assert.ok(reserve.loan.left>0 && reserve.loan.left<reserve.escrow);
  const open=events(base).find(e=>e.type==="build" && e.site==="kzn");
  const after=run({},open.t+1).checkpoint.industry;
  assert.ok(after.firms[open.id].loan.left<=reserve.loan.left);
  assert.ok(!after.sites.kzn.job?.loan);
  const cancel=events(base).find(e=>e.type==="cancel" && rows[e.t].returned);
  const before=run({},cancel.t).checkpoint.industry.sites[cancel.site].job;
  assert.equal(rows[cancel.t].returned,before.loan.left);
  assert.equal(cancel.escrow+before.loan.left,before.escrow);
});

test("defaults remove claims and reduce bank equity, interest stays separate from principal",()=>{
  assert.ok(sum(rows,"defaults")>0 && sum(rows,"principal")>0 && sum(rows,"interest")>0);
  assert.equal(sum(events(base).filter(e=>e.type==="default"),"amount"),sum(rows,"defaults"));
  const free=months(run({rate:0},24));
  assert.ok(sum(free,"principal")>0);
  assert.equal(sum(free,"interest"),0);
  for(const m of rows) if(m.defaults)
    assert.equal(m.equity-m.openingEquity,m.interest-m.bankIncome-m.defaults);
});

test("a one-year pause blocks new credit, preserves collection and leaves earlier months alone",()=>{
  const shock=run({freeze:12},40), ms=months(shock);
  assert.deepEqual(shock.series.slice(0,12),base.series.slice(0,12));
  assert.ok(ms.slice(12,24).every(m=>!m.consumerCredit && !m.projectCredit));
  assert.ok(sum(ms.slice(12,24),"principal")>0);
  assert.ok(sum(ms.slice(24),"consumerCredit")>0);
});

test("returning idle profits to owners is an explicit scenario, never a cash injection",()=>{
  const locked=run({sweep:false});
  assert.equal(sum(months(locked),"surplus"),0);
  assert.ok(sum(rows,"surplus")>0);
  assert.equal(locked.checkpoint.industry.total,base.checkpoint.industry.total);
  assert.notEqual(sum(months(locked),"spent"),sum(rows,"spent"));
});

test("yearly flows sum once, balances use December, diagnostics expose the regression vs #41",()=>{
  const a=S.compare(base,controls,observations);
  const old=run({money:false}), v1=S.compare(old,controls,observations);
  assert.equal(a.rows[1].spent,sum(rows.slice(12,24),"spent"));
  assert.equal(a.rows[1].deposits,rows[23].deposits);
  assert.equal(a.rows[1].orders-a.rows[1].bought,a.rows[1].shortage);
  assert.equal(a.score.model.toFixed(2),"56.87");
  assert.equal(v1.score.model.toFixed(2),"26.29");
  assert.ok(!old.checkpoint.industry.money);
  assert.equal(a.rows.at(-1).steel,5216239);
});

test("restore with deposits, delayed cargo, a loan in escrow and after a default",()=>{
  const options={labour:false,ask:1,intervene:true,risk:17,freeze:24,dry:true,change:true};
  const full=run(options);
  let resume=null;
  for(const until of [1,2,3,6,9,13,16,24,36,180,371,372]) {
    const part=S.run(world,options,{until,resume});
    assert.deepEqual(part.series,full.series.slice(resume?.next??0,until));
    resume=copy(part.checkpoint);
  }
  assert.deepEqual(resume,full.checkpoint);
  const old=run({money:false},6).checkpoint;
  assert.deepEqual(S.run(world,{},{resume:old,until:7}).series[0],run({money:false},7).series[6]);
});

test("invalid terms, altered savings, duplicate debt and mismatched restarts fail closed",()=>{
  for(const opts of [{rate:61},{saving:-2},{credit:1},{freeze:372},{wealth:NaN},{sweep:0}])
    assert.throws(()=>run(opts,1));
  const saved=run({},3).checkpoint;
  for(const change of [
    i=>i.money.homes.kzn.deposit++,
    i=>i.money.bank.cash++,
    i=>i.money.bank.equity++,
    i=>i.sites.kzn.job.loan.left++,
    i=>i.money.homes.kzn.loan=copy(i.sites.kzn.job.loan)
  ]) {
    const resume=copy(saved);
    change(resume.industry);
    assert.throws(()=>S.run(world,{},{resume,until:4}),/Unbalanced/);
  }
  assert.throws(()=>S.run(world,{rate:0},{resume:saved,until:4}));
  assert.throws(()=>S.run(world,{money:false},{resume:saved,until:4}));
});
