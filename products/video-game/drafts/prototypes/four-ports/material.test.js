"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { run, trial, casualties } = require("./material");
const { freight } = require("./engine");
const { compile } = require("../../../../../tools/maps/world/flow");
const { balances } = require("../../../../../tools/maps/world/accounts");
const folder = path.resolve(__dirname, "../../../../../build/maps/world");
const { s, profiles } = require(path.join(folder, "networks.json"));
const m = compile(s), j = m.edges.get("kzn-nng"), x = m.ids.get("nng") * m.G;
const base = m.run(), near = (a,b) => assert.ok(Math.abs(a-b) < 1e-7, a + " vs " + b);
const sum = a => a.reduce((r,n) => r+n, 0);
const route = { day: 120, route: "kzn-nng", item: 0 };
const normal = { separate: 0, lost: 0 };

test("compiled node network, normal rejoin is identical to unmodified annual flow", () => {
  const a = run(s);
  assert.deepEqual(a.result, base);
  assert.deepEqual(a.split, { total: 38, vessel: 19, rest: 19, fuelKg: 142.5, shareKg: 71.25 });
  assert.equal(a.folded, 38);
  assert.deepEqual(a.receipt, { due: 124, delivered: 38, lost: 0 });
  assert.equal(base.daily.received[124*m.E+j], 38);
  near(base.daily.stock[124*m.K+x], 289.45);
  assert.equal(a.sealTrace, null);
  assert.deepEqual(a.traces.entries.map(e => e.action), ["admit","admit"]);
  assert.deepEqual(a.traces.claims, []);
  assert.ok(!("events" in a.traces));
  const html = fs.readFileSync(path.join(folder,"voyage-1911.html"),"utf8");
  assert.ok(html.includes(fs.readFileSync(path.join(__dirname,"material.js"),"utf8")));
  assert.ok(!html.includes("<!--MODEL-->") && !/<script[^>]+src=/i.test(html));
});

test("fuel, place, seal and time survive repeated expansion of the real dispatch", () => {
  let ship;
  const open = c => {
    ship = freight(c, 19);
    assert.throws(() => freight(c, 100));
    assert.throws(() => ship.inspect("V1/13"));
    for (let t = 0; t < 100; t++) {
      ship.demand("port", true);
      assert.equal(ship.inspect("V1/13", t ? undefined : "S7"), "S7");
      ship.advanceTo(t * 2 + 1);
      ship.demand("port", false);
      assert.equal(ship.read().separate, 0);
      ship.advanceTo(t * 2 + 2);
    }
    ship.advanceTo(2880);
    const mid = ship.read();
    assert.equal(mid.meters, 187500);
    assert.equal(mid.spentKg, 35.625);
    assert.deepEqual(mid.marks, { "V1/13": "S7" });
    ship.demand("port", true);
    ship.advanceTo(5760);
    const end = ship.read();
    assert.equal(end.steps, 3081);
    assert.equal(end.meters, 375000);
    assert.equal(end.spentKg, 71.25);
    assert.throws(() => ship.advanceTo(5761));
    return () => normal;
  };
  assert.deepEqual(m.run([],true,[{ ...route,open }]), base);
});

test("same annual ledger, obligations and receipt in all three modes under each exposure", () => {
  for (const mode of ["healthy", "loss", "other", "risk"]) {
    for (const seal of [true,false]) {
      const options = { mode, seal, probability: 0.5, seed: 1, carrier:seal ? "road" : "forest" };
      const a = run(s, options);
      for (const resolution of ["macro","micro"]) {
        const b = run(s, { ...options, resolution });
        assert.deepEqual(a.result,b.result);
        assert.deepEqual(a.receipt,b.receipt);
        assert.deepEqual(a.traces,b.traces);
        assert.deepEqual(a.timeline,b.timeline);
        assert.deepEqual(a.sealTrace,b.sealTrace);
        assert.equal(b.split.vessel, resolution === "macro" ? 0 : 19);
        assert.equal(b.folded, resolution === "macro" ? 38 : 19);
      }
    }
  }
});

test("exchange of the lost hull is invisible to stocks but distinguishable by other recipients", () => {
  const a = run(s,{mode:"loss", seal:true, carrier:"road"}), b = run(s,{mode:"other", seal:true, carrier:"road"});
  assert.deepEqual(a.result,b.result);
  assert.deepEqual(a.sealTrace,{unit:"V1/13",seal:"S7",outcome:"lost"});
  assert.deepEqual(b.sealTrace,{unit:"V1/13",seal:"S7",outcome:"delivered"});
  for (const [result,id] of [[a,"V1"],[b,"V2"]]) {
    assert.deepEqual(result.traces.entries.at(-1),
      { date:"1911-05-12", id, seq:3, action:"remove", reason:"loss" });
    assert.deepEqual(result.traces.claims,[{ id, owner:"F1", tonnes:19, status:"open", received:"1911-05-13" }]);
  }
  const uninsured = run(s,{mode:"loss",insured:false,carrier:"road"});
  assert.equal(uninsured.traces.removed,1);
  assert.deepEqual(uninsured.traces.claims,[]);
  assert.deepEqual(uninsured.result,a.result);
});

test("physical loss, reallocation and unmet demand remain distinct across perimeters", () => {
  const {result:r, balances:rows} = run(s,{mode:"loss"});
  assert.equal(r.worst < 1e-6,true);
  assert.equal(r.daily.received[124*m.E+j],19);
  assert.equal(r.cargoLoss[j*m.G],19);
  near(sum(r.out)-sum(r.delivered)-sum(r.cargoLoss),sum(r.stats.transit));
  near(rows[0].internalTransit, sum(r.stats.transit.filter((v,i)=>i%m.G===0)));
  for (const nodes of [["nng"],["kzn"],["kzn","nng"]]) {
    const row = balances(s,m,r,nodes.map(id=>m.ids.get(id)))[0];
    near(row.error,0);
    assert.equal(row.cargoLoss ?? 0,nodes.length===2 ? 19 : 0);
  }
  assert.deepEqual(r.daily.stock.slice(0,124*m.K),base.daily.stock.slice(0,124*m.K));
  near(r.daily.stock[124*m.K+x],270.45);
  near(r.daily.stock[126*m.K+x],251);
  near(r.daily.stock[138*m.K+x],base.daily.stock[138*m.K+x]);
  near(base.daily.stock[126*m.K+x],270);
  near(r.stats.lost[x],base.stats.lost[x]);
  const src = m.ids.get("kzn")*m.G;
  near(r.stats.stock[src]-base.stats.stock[src],-19);
  near(r.out[j*m.G]-base.out[j*m.G],19);
});

test("changing actual route capacity changes the share, closed or merged links cannot dispatch", () => {
  const capacity = { kind:"route",id:route.route,from:120,to:120,item:0,factor:0.5 };
  const altered = trial(s,{changes:[{...capacity,factor:16/19}]});
  assert.equal(altered.total,32);
  assert.equal(altered.vessel,16);
  assert.ok(altered.same);
  assert.throws(()=>run(s,{changes:[capacity]}),/Incompatible cargo/);
  assert.throws(()=>run(s,{changes:[{...capacity,factor:0}]}),/No matching/);
  assert.throws(()=>run(profiles.mixed.s),/Unknown dispatch/);
  assert.throws(()=>run({...s,days:124}),/horizon/);
});

test("statistical passage skips survivors, replays losses and handles both endpoints", () => {
  const risk = (p,seed) => casualties(2,p,seed,route.route,"1911-05-01");
  assert.deepEqual(risk(0,1),[]);
  assert.deepEqual(risk(1,1),["V1","V2"]);
  assert.deepEqual(risk(0.5,0),["V2"]);
  assert.deepEqual(risk(0.5,1),["V1"]);
  assert.throws(()=>risk(1.01,1));
  assert.throws(()=>risk(-0.02,1));
  const large = casualties(100000,0.02,123,route.route,"1911-05-01");
  assert.equal(new Set(large).size,large.length);
  assert.ok(large.length>1750 && large.length<2250);
  const a = trial(s,{mode:"risk", probability:1, seal:true, carrier:"road"});
  const end = a.timeline.at(-1);
  assert.deepEqual([end.active,end.removed,a.received,a.lost,a.laterStock,a.same],[0,2,0,38,232,true]);
  assert.equal(end.entries.length,4);
  assert.equal(end.claims.length,2);
  assert.equal(trial(s,{mode:"risk",probability:0}).received,38);
});

test("custody cannot duplicate, overdraw, revive lost freight or strand it on arrival", () => {
  const attempt = (step,opts={}) => m.run([],false,[{...route,open:()=>step,...opts}]);
  const leg = {...route,open:()=>()=>normal};
  assert.throws(()=>m.run([],true,[leg,leg]),/Duplicate/);
  assert.throws(()=>attempt(()=>normal,{day:0}),/No matching/);
  assert.throws(()=>attempt(()=>({separate:19,lost:20})),/custody/);
  assert.throws(()=>attempt(t=>({separate:0,lost:t===122?19:0})),/custody/);
  assert.throws(()=>attempt(()=>({separate:1,lost:0})),/custody/);
  assert.deepEqual(attempt(t=>({separate:t===121||t===123?13:0,lost:0})),m.run([],false));
});

test("an unreported loss cannot release a booking to a faster route", () => {
  const node = (id,initial,target) => ({id,initial,target,handling:10,
    supply:[0,0],demand:[0,0],plants:[]});
  const edge = (id,start,days) => ({id,start,end:"B",days,goods:[0],
    capacity:10,km:40,kgTkm:1,season:Array(12).fill(1)});
  const tiny = compile({fixture:true, start:"1911-01-01",days:5,goods:["a","b"],
    nodes:[node("A",[10,1],[0,0]),node("B",[0,0],[10,0]),node("C",[10,1],[0,0])],
    routes:[edge("slow","A",4),edge("fast","C",2)]});
  const open = () => t => ({ separate: t===1 ? 5 : 0, lost:t>=2 ? 5 : 0 });
  const a=tiny.run([],true,[{day:0,route:"slow",item:0,open}]);
  assert.deepEqual([...a.daily.sent],[10,0,0,0,0,0,0,0,0,0]);
  assert.deepEqual([...a.daily.received].slice(-2),[5,0]);
  assert.equal(a.stats.stock[2],5);
  near(sum(a.fuel),0.4);
  near(a.tkm,300);
});

test("no signalling through bookings, port texts, papers or the physical fate of a seal", () => {
  const undisturbed = run(s,{seal:true});
  const hidden = run(s,{mode:"loss",seal:true,mail:false});
  assert.equal(hidden.sealTrace.outcome,"lost");
  for (let d=0; d<14; d++) {
    const {truth, destination, ...remote} = hidden.timeline[d];
    const {truth:control, destination:expected, ...unaware} = undisturbed.timeline[d];
    assert.deepEqual(remote,unaware);
    if (d<4) assert.equal(destination,expected);
    else assert.match(destination,/Причина неизвестна/);
    if (d>=2) assert.notEqual(truth,control);
  }
  assert.deepEqual(hidden.traces.origin,{departure:"1911-05-01",order:null,reports:[]});
  assert.deepEqual(hidden.traces.owner.reports,[]);
  assert.equal(hidden.traces.removed,0);
  assert.deepEqual(hidden.traces.claims,[]);
  near(hidden.result.out[j*m.G],base.out[j*m.G]);
  assert.equal(hidden.result.cargoLoss[j*m.G],19);
});

test("a person lost on km 200 leaves no report, even though the engine saw the walk", () => {
  const none = run(s,{mode:"loss"}), lost = run(s,{mode:"loss",carrier:"forest"});
  assert.match(lost.timeline[11].truth,/180 км/);
  assert.match(lost.timeline[12].truth,/200-м км/);
  const local = ({truth,...view}) => view;
  assert.deepEqual(lost.timeline.map(local),none.timeline.map(local));
  assert.deepEqual(lost.traces,none.traces);
  assert.deepEqual(lost.result,none.result);
  assert.deepEqual(lost.traces.origin.order,{tonnes:19,received:"1911-05-08"});
  assert.deepEqual(lost.traces.origin.reports,[]);
});

test("the order, testimony, owner decision and insurer filing have separate arrival dates", () => {
  const a=run(s,{mode:"loss",carrier:"road"});
  const day = n => a.timeline[n-1];
  assert.match(day(6).truth,/станции/);
  assert.match(day(7).destination,/неизвестна/);
  assert.match(day(8).destination,/показания/);
  assert.doesNotMatch(day(7).origin,/заявка/);
  assert.match(day(8).origin,/заявка/);
  assert.doesNotMatch(day(10).origin,/показания/);
  assert.match(day(11).origin,/показания/);
  assert.equal(day(11).removed,0);
  assert.equal(day(12).removed,1);
  assert.equal(day(12).claims.length,0);
  assert.equal(day(13).claims.length,1);
  for (const [actor,d] of [["destination","08"],["origin","11"],["owner","12"]]) {
    assert.deepEqual(a.traces[actor].reports, [
      {id:"V1",observed:"1911-05-03",received:"1911-05-"+d}
    ]);
  }
  assert.equal(a.traces.entries[2].date,"1911-05-12");
  assert.equal(a.traces.claims[0].received,"1911-05-13");
});

test("the local report survives isolation but neither orders nor reports cross a broken link", () => {
  const params={mode:"loss",carrier:"road"};
  const a=run(s,{...params,mail:false});
  assert.equal(a.traces.destination.reports.length,1);
  assert.deepEqual(a.traces.origin.reports,[]);
  assert.equal(a.traces.origin.order,null);
  assert.equal(a.traces.removed,0);
  assert.equal(a.traces.claims.length,0);
  const closed = t => ({kind:"route",id:"nng-kzn",from:t,to:t,item:0,factor:0});
  const b=run(s,{...params,changes:[closed(124)]});
  assert.equal(b.traces.origin.order,null);
  assert.equal(b.traces.claims.length,1);
  const c=run(s,{...params,changes:[closed(127)]});
  assert.equal(c.traces.origin.order.tonnes,19);
  assert.equal(c.traces.claims.length,0);
  assert.equal(c.traces.origin.reports.length,0);
});

test("real return service controls the first possible dispatch of an extra load", () => {
  const a=run(s,{mode:"loss"}), b=run(s,{mode:"loss",mail:false});
  const sent = (r,t) => r.result.daily.sent[t*m.E+j];
  for(let t=0;t<132;t++) near(sent(a,t),sent(b,t));
  assert.ok(sent(a,132)>sent(b,132));
  for(let t=0;t<136;t++) near(a.result.daily.stock[t*m.K+x],b.result.daily.stock[t*m.K+x]);
  assert.ok(a.result.daily.stock[136*m.K+x]>b.result.daily.stock[136*m.K+x]);
  assert.throws(()=>m.run([],true,[{...route,open:()=>()=>normal,orderVia:"nng-spb"}]),/return channel/);
});

test("in a January scenario the departure book survives a winter walk with no contact", () => {
  const report = require("./signals");
  const registry = require("./registry");
  const {date} = require("../../../../../tools/maps/world/flow");
  const a=report.run({registry,dateAt:t=>date("1911-01-19",t),day:0,due:4,end:50,
    load:19,carrier:"forest",insured:true,post:()=>null,wrecks:["V1"],docked:["V2"],order:null});
  assert.equal(a.traces.origin.departure,"1911-01-19");
  assert.match(a.timeline.at(-1).truth,/200-м км/);
  assert.deepEqual(a.traces.destination.reports,[]);
  assert.deepEqual(a.traces.origin.reports,[]);
  assert.equal(a.traces.entries.length,2);
  assert.equal(a.traces.claims.length,0);
});
