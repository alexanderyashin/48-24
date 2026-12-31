"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./simulator");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const copy=x=>JSON.parse(JSON.stringify(x));
// Retain the fixed composition of #43 as an executable reference.
const run=(options={},until=372)=>S.run(world,{family:false,...options},{until});
const base=run();
const events=(a,k)=>a.series.flatMap(m=>m.industry.events.filter(e=>e.type===k));
const sum=(xs,k)=>xs.reduce((v,r)=>v+r[k],0);
const last=a=>a.series.at(-1).industry;

test("residents plus people travelling reconcile with household and bank records every month",()=>{
  const counts=new Map();
  let transit=0;
  for(const [t,r] of base.series.entries()) {
    const i=r.industry, l=i.labour, m=i.money;
    const sites=i.sites.map(s=>s.labour), markets=i.sites.map(s=>s.market);
    transit+=l.departed-l.arrived;
    assert.equal(l.travelling,transit);
    assert.equal(sum(sites,"population")+transit,166800);
    assert.equal(sum(l.groups,"population"),l.population);
    assert.equal(l.employed+l.unemployed,l.workforce);
    if(t) assert.equal(l.employed,base.series[t-1].industry.labour.employed+l.hired-l.laidOff);
    assert.equal(l.workforce+l.travelling/3,52700);
    assert.equal(l.workforce+l.offMarket,l.population);
    assert.equal(l.employed,sum(l.groups,"earners"));
    assert.equal(l.unemployed,sum(l.groups,"unemployed"));
    assert.equal(l.placed+l.stale,l.arrived/3);
    assert.ok(l.longTerm<=l.unemployed);
    for(const k of ["hired","laidOff","changed","employed","unemployed","vacancies","payroll","fares","departed","arrived"])
      assert.equal(sum(sites,k),l[k]);
    for(const {site,labour:s} of i.sites) {
      if(t>0) assert.equal(s.population,counts.get(site)+s.arrived-s.departed);
      counts.set(site,s.population);
    }
    assert.equal(sum(markets,"cash")+l.travelCash,m.household);
    assert.equal(sum(markets,"savings")+l.travelSavings,m.deposits);
    assert.equal(sum(markets,"debt")+l.travelDebt,m.houseDebt);
    assert.equal(sum(l.groups,"spent"),m.spent);
    assert.equal(sum(l.groups,"income"),m.wages+m.dividends);
    assert.equal(sum(l.groups,"cash"),m.household);
    assert.equal(m.openingCash+m.wages+m.dividends+m.withdrawn+m.consumerCredit,
      m.household+m.houseService+m.saved+m.spent+l.fares);
    assert.equal(i.cash+i.funds+i.escrow+i.clearing+m.household+m.bankCash,base.checkpoint.industry.total);
    const days=new Date(Date.UTC(r.year,r.month,0)).getUTCDate();
    for(const g of [3,4]) {
      assert.ok(i.usable[g]<=i.capacity[g]);
      assert.equal(i.usable[g],l.staffed[g]);
      assert.ok(r.output[g]<=days*i.usable[g]);
    }
    for(let g=0;g<5;g++)
      assert.equal(i.opening[g]+r.source[g]+r.output[g],
        r.stock[g]+r.transit[g]+i.inputs[g]+i.capital[g]+i.lost[g]+m.bought[g]+(g===1?r.fuel:0));
  }
  assert.ok(base.series.some(r=>r.industry.labour.travelDebt>0));
});

test("roles have independent money, jobseekers cannot spend a neighbour's cash",()=>{
  const a=run({},4), {homes}=a.checkpoint.industry.money;
  assert.equal(Object.keys(homes).length,556);
  const h=homes["lehavre/worker/10"];
  assert.equal(h.income,0);
  assert.equal(h.job,null);
  assert.equal(h.cash,1);
  assert.ok(homes["lehavre/owner/1"].cash>h.cash);
  const l=last(a).labour;
  assert.deepEqual(l.groups.map(g=>g.role),["worker","farmer","clerk","entrepreneur","owner"]);
  assert.equal(l.groups[4].earners,0);
  assert.equal(l.groups[4].unemployed,0);
  assert.ok(l.groups[3].income>0 && l.groups[4].income>0);
  assert.ok(l.groups.every(g=>g.population>0));
});

test("an industrial job loss, idle spell, paid journey and new payroll keep the same cohort",()=>{
  const key="lehavre/worker/10";
  const family=until=>run({},until).checkpoint.industry.money.homes[key];
  const before=family(3), idle=family(4), travel=family(5), hired=family(6);
  assert.equal(before.job,"I5");
  assert.ok(before.income>0 && !idle.income);
  assert.equal(idle.spell,1);
  assert.equal(travel.spell,2);
  assert.equal(travel.site,null);
  assert.equal(travel.job,null);
  assert.equal(travel.trip.from,"lehavre");
  assert.equal(travel.trip.to,"ruhr");
  const e=events(base,"depart").find(e=>e.key===key);
  assert.equal(idle.cash+idle.deposit-travel.cash-travel.deposit,e.fare);
  assert.equal(hired.site,"ruhr");
  assert.equal(hired.job,"I3");
  assert.ok(hired.income>0 && !hired.spell);
  assert.ok(!hired.trip && hired.key===key);
});

test("an opening requires actual mail, a route, a ticket, time and housing",()=>{
  const departures=events(base,"depart");
  assert.ok(departures.length>0);
  const arrivals=events(base,"arrival");
  for(const e of departures) {
    const route=world.routes.find(l=>l.id===e.route);
    assert.equal(route.start,e.site);
    assert.equal(route.end,e.to);
    assert.ok(route.season[e.t%12]>0);
    assert.ok(e.spell>=2 && e.notice<e.t && e.due>e.t && e.fare>0);
    assert.ok(arrivals.some(x=>x.key===e.key && x.site===e.to && x.t===e.due));
  }
  for(const opts of [{migration:false},{read:false},{housing:0}])
    assert.equal(events(run(opts,36),"depart").length,0);
  assert.ok(events(run({fare:500},36),"depart").length<departures.length);
  assert.ok(events(run({search:6},36),"depart").every(e=>e.spell>=6));
  const local=events(run({crossBorder:false},36),"depart");
  assert.ok(local.length && local.length<departures.length);
  const area=id=>world.nodes.find(n=>n.id===id).area;
  assert.ok(local.every(e=>area(e.site)===area(e.to)));
});

test("vacancy information can expire and a family can move twice",()=>{
  const missed=events(base,"miss");
  assert.ok(missed.some(e=>e.key==="shanghai/worker/1" && e.site==="kobe"));
  const slow=run({delay:4},36);
  assert.ok(events(slow,"miss").length>missed.length);
  const path=events(base,"depart").filter(e=>e.key==="rio/worker/8");
  assert.deepEqual(path.map(e=>e.to),["lehavre","ruhr"]);
  assert.ok(path[0].due<path[1].t);
  const rows=S.annual(base.series);
  assert.equal(rows[0].migrants,4200);
  assert.equal(sum(rows,"departed"),4500);
  assert.equal(sum(rows,"arrived"),4500);
  assert.equal(sum(rows,"fares"),61760);
  assert.equal(rows[0].unemployed,base.series[11].industry.labour.unemployed);
  assert.equal(sum(rows[0].groups,"spent"),rows[0].spent);
});

test("posted wages affect who accepts, productive capacity and output",()=>{
  const low=run({wage:50},1).series[0], ref=base.series[0];
  assert.ok(low.industry.labour.vacancies>ref.industry.labour.vacancies);
  assert.ok(low.industry.labour.unemployed>ref.industry.labour.unemployed);
  assert.ok(ref.output[3]>0 && low.industry.capacity[3]>0);
  assert.ok(low.industry.usable[3]<ref.industry.usable[3]);
  assert.equal(low.output[3],0);
});

test("loss of orders propagates to jobs only after the shock",()=>{
  const shock=run({cut:12,after:0},36);
  assert.deepEqual(shock.series.slice(0,12),base.series.slice(0,12));
  assert.ok(last(shock).labour.unemployed>base.series[35].industry.labour.unemployed);
  assert.ok(last(shock).labour.longTerm>0);
  assert.ok(events(shock,"layoff").some(e=>e.t>=12 && e.workers>0));
  assert.ok(events(shock,"close").length>0);
});

test("JSON restart while moving preserves timing, notices, debt and every subsequent posting",()=>{
  const cp=copy(run({},5).checkpoint);
  assert.ok(Object.values(cp.industry.money.homes).some(h=>h.trip));
  const tail=S.run(world,{},{resume:copy(cp)});
  assert.deepEqual(tail.series,base.series.slice(5));
  assert.deepEqual(tail.checkpoint,base.checkpoint);
  const old=run({labour:false},5);
  assert.deepEqual(S.run(world,{},{resume:copy(old.checkpoint),until:6}).series,run({labour:false},6).series.slice(5));
  assert.throws(()=>S.run(world,{labour:false},{resume:copy(cp),until:6}));
  for(const [key,val] of [["housing",-1],["wage",0],["fare",501],["search",0],["migration",1],["crossBorder",null]])
    assert.throws(()=>S.config({[key]:val}));
  cp.industry.money.homes["lehavre/worker/10"].site="ruhr";
  assert.throws(()=>S.run(world,{},{resume:cp,until:6}));
});

test("the end of migration is an outcome of hiring, not a calendar cutoff",()=>{
  assert.ok(base.series.slice(12).every(r=>!r.industry.labour.vacancies));
  const lower=run({wage:50},36);
  assert.ok(events(lower,"depart").some(e=>e.t>=12));
  assert.ok(events(lower,"miss").some(e=>e.t>=12));
  const {money,labour}=lower.checkpoint.industry;
  for(const [id,site] of Object.entries(labour.sites)) {
    const beds=Object.values(money.homes).filter(h=>(h.site??h.trip.to)===id).length;
    assert.ok(beds<=site.capacity);
  }
  for(const h of Object.values(money.homes)) if(h.role!=="worker") {
    assert.equal(h.site,h.key.split("/")[0]);
    assert.ok(!h.moves);
  }
});
