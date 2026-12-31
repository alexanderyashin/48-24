"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./simulator");
const w=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const copy=x=>JSON.parse(JSON.stringify(x));
// Keep the pooled property control from #44 reproducible.
const run=(opts={},until=372)=>S.run(w,{property:false,...opts},{until});
const base=run();
const rows=S.annual(base.series);
const sum=(a,k)=>a.reduce((n,x)=>n+x[k],0);
const food=f=>assert.equal(f.openingFood+f.foodIn+f.kept+f.bought+f.received,
  f.pantry+f.eaten+f.spoiled+f.given+f.foodOut);

test("each month accounts for age, births, deaths and people in transit at every site",()=>{
  let total=166800, travel=0;
  const history=new Map();
  for(const [t,m] of base.series.entries()) {
    const {family:f,labour:l,sites}=m.industry;
    assert.equal(f.opening,total);
    total+=f.births-f.deaths;
    assert.equal(total,l.population);
    assert.equal(total,f.young+f.adults+f.older);
    assert.equal(total,l.offMarket+l.workforce);
    assert.equal(l.workforce,l.employed+l.unemployed);
    assert.ok(l.workforce+f.unfit+f.casual<=f.adults);
    assert.equal(l.placed+l.stale,l.arrivalSeekers);
    assert.equal(sum(l.groups,"population"),total);
    assert.equal(f.transit.opening,travel);
    travel+=f.transit.births-f.transit.deaths+l.departed-l.arrived;
    assert.equal(travel,l.travelling);
    assert.equal(travel,f.transit.young+f.transit.adults+f.transit.older);
    if(!t || t%12) assert.equal(f.matured+f.retired,0);
    for(const {site,family:s,labour:j} of sites) {
      if(t) assert.equal(s.opening,history.get(site));
      assert.equal(s.opening+s.births-s.deaths+j.arrived-j.departed,j.population);
      assert.equal(s.young+s.adults+s.older,j.population);
      history.set(site,j.population);
    }
  }
  assert.equal(total,166800+sum(rows,"births")-sum(rows,"deaths"));
  assert.ok(sum(rows,"matured")>0 && sum(rows,"retired")>0 && total!==166800);
});

test("grain is harvested once, carried or stored, eaten, shared locally or spoiled",()=>{
  let stock=0;
  for(const [t,m] of base.series.entries()) {
    const {family:f,money:c,sites,opening,lost}=m.industry;
    assert.equal(f.openingFood,stock);
    stock=f.pantry;
    food(f);
    food(f.transit);
    assert.equal(f.received,f.given);
    assert.equal(f.foodIn,f.foodOut);
    assert.equal(f.bought,c.bought[0]);
    assert.ok(f.kept+m.source[0]<=f.cropLimit);
    assert.equal(opening[0]+m.source[0]+f.kept+f.openingFood,
      m.stock[0]+m.transit[0]+lost[0]+f.eaten+f.spoiled+stock);
    if(t<3) assert.equal(f.kept,0);
    for(const {family:s} of sites) {
      food(s);
      assert.equal(s.given,s.received);
      assert.ok(s.kept<=Math.floor(.45*s.cropLimit));
    }
  }
  assert.ok(base.series[3].industry.family.kept>0);
  assert.ok(sum(rows,"received")>0 && sum(rows,"spoiled")>0);
  assert.ok(base.series.some(m=>m.industry.family.foodOut>0));
  for(const r of rows) {
    assert.equal(r.grainBought+r.kept+r.openingFood,r.eaten+r.spoiled+r.pantry);
    assert.equal(r.population,r.opening+r.natural);
  }
});

test("side earnings cost another local household exactly the same amount",()=>{
  for(const m of base.series) {
    const i=m.industry,{family:f,labour:l,money:c}=i;
    assert.equal(f.earned,f.paid);
    assert.equal(f.earned,100*f.casual);
    assert.equal(c.services,f.earned);
    assert.equal(sum(l.groups,"income"),c.wages+c.dividends+f.earned);
    assert.equal(i.cash+i.funds+i.escrow+i.clearing+c.household+c.bankCash,base.checkpoint.industry.total);
    assert.equal(c.openingCash+c.wages+c.dividends+c.consumerCredit+c.withdrawn,
      c.household+c.spent+c.fares+c.saved+c.houseService);
    for(const s of i.sites) assert.equal(s.family.earned,s.family.paid);
    for(const h of f.trace) {
      assert.equal(h.openingFood+h.kept+h.received+h.bought,h.eaten+h.spoiled+h.pantry+h.given);
      if(!h.site) assert.equal(h.bought+h.earned+h.kept+h.received,0);
      if(h.earned) assert.ok(!h.job && h.spell>=3);
    }
  }
  const last=base.series.at(-1).industry.family.trace.find(h=>h.key==="ruhr/worker/1");
  assert.ok(last.spell>=6 && last.earned>0 && last.kept>0 && last.received>0 && last.missing>0);
});

test("the three ways to cover a shortfall can be switched off independently",()=>{
  const flows=opts=>run(opts,24).series.map(m=>m.industry.family);
  for(const [k,out] of [["plots","kept"],["aid","received"],["oddJobs","earned"]]) {
    const off=flows({[k]:false});
    for(const field of ["kept","received","earned"])
      assert.equal(sum(off,field)===0,field===out);
  }
  const none=S.annual(run({plots:false,aid:false,oddJobs:false}).series).at(-1);
  const all=rows.at(-1);
  assert.ok(none.gapRate>all.gapRate && none.unfit>all.unfit);
  assert.ok(none.population<all.population && none.workforce<all.workforce);
  assert.ok(none.joblessRate<all.joblessRate && none.employed<all.employed);
});

test("fertility changes future supply only after children reach the working age band",()=>{
  const a=S.annual(run({fertility:0}).series);
  assert.equal(sum(a,"births"),0);
  assert.equal(sum(a.slice(17),"matured"),0);
  assert.ok(a[16].matured>0 && rows[17].matured>0);
  assert.ok(a[30].workforce<rows[30].workforce);
  assert.equal(a[30].young,0);
  assert.equal(a[30].population,166800-sum(a,"deaths"));
});

test("rainfall limits household and marketed harvest in the same districts",()=>{
  const dry=run({dry:true},121);
  assert.deepEqual(dry.series[119],base.series[119]);
  const loc=(m,id)=>m.industry.sites.find(s=>s.site===id).family;
  for(const id of ["nng","kzn"]) {
    const a=loc(dry.series[120],id), ref=loc(base.series[120],id);
    assert.ok(Math.abs(a.cropLimit-ref.cropLimit/4)<=1);
    assert.ok(a.kept<=ref.kept);
  }
  assert.equal(loc(dry.series[120],"ruhr").cropLimit,loc(base.series[120],"ruhr").cropLimit);
});

test("restart in transit restores generations, pantry, delayed births, crops and debt",()=>{
  const end=base.series.findIndex((m,k)=>k>=3 && m.industry.labour.travelling>0)+1;
  assert.ok(end>=4);
  const cp=copy(run({},end).checkpoint);
  const tail=S.run(w,{},{resume:copy(cp)});
  assert.deepEqual(tail.series,base.series.slice(end));
  assert.deepEqual(tail.checkpoint,base.checkpoint);
  assert.throws(()=>S.run(w,{plots:false},{resume:copy(cp),until:end+1}));
  for(const field of ["age","pantry","plot","expected"]) {
    const bad=copy(cp);
    const k=Object.values(bad.industry.money.homes)[0].kin;
    if(field==="age") k.age[3]++;
    else if(field==="pantry") k.pantry++;
    else k[field].pop();
    assert.throws(()=>S.run(w,{},{resume:bad,until:end+1}),/family/);
  }
  const fixed=run({family:false},end);
  assert.deepEqual(S.run(w,{},{resume:copy(fixed.checkpoint),until:end+1}).series,
    run({family:false},end+1).series.slice(end));
  for(const wrong of [{plots:1},{aid:null},{family:0},{fertility:-1},{fertility:181},{oddJobs:"false"}])
    assert.throws(()=>S.config(wrong));
});

test("return to work ends the primary search, recovery can restore capacity independently",()=>{
  const read=(t,id)=>base.series[t].industry.family.trace.find(h=>h.key===id+"/worker/1");
  const before=read(13,"halifax"), after=read(14,"halifax");
  assert.ok(!before.job && before.spell===6 && before.earned>0);
  assert.ok(after.job && after.spell===0 && !after.earned && after.income>0);
  const a=read(75,"rio"), b=read(76,"rio");
  assert.ok(a.strain>=6 && b.strain===a.strain-1);
  assert.ok(b.crew>a.crew && b.spell===a.spell+1);
});
