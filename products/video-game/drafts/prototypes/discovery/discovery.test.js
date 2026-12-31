"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("./discovery");

test("Readiness, evidence, confirmation, sample, pilot and sale have different clocks",()=>{
  const s=D.run();
  assert.deepEqual(s.facts,{root:0,brief:3,wire:5,ready:5,gas:8,compare:10,confirm:12,sample:16,batch:21,delivery:23});
  assert.equal(s.capable,true);
  assert.equal(s.spent,14);
});

test("An order cannot conjure missing wire or a new law of nature",()=>{
  const s=D.run({wire:"none"});
  assert.equal(s.spent,0);
  assert.equal(s.facts.ready,undefined);
  assert.throws(()=>D.run({coalBonus:3}));
  assert.throws(()=>D.run({discoveryYear:1912}));
  assert.throws(()=>D.run({approach:"miracle"}));
  assert.throws(()=>D.run({wire:"teleport"}));
});

test("Poor resolution and confounding leave the rivals open",()=>{
  const first=D.run().evidence[0];
  assert.equal(D.distinguish(first),"geometry");
  for (const change of [{controlled:false},{resolved:false},{difference:"other"}])
    assert.equal(D.distinguish({...first,...change}),null);
  assert.equal(D.distinguish({...first,difference:"same"}),"wireOnly");
  const s=D.run({precision:"coarse"});
  assert.ok(s.facts.unresolved && s.stop);
  assert.equal(s.spent,4);
  assert.equal(s.facts.confirm,undefined);
  assert.equal(D.report(s),null);
});

test("Reprints, same sample and contradictory results cannot certify a finding",()=>{
  const [a,b]=D.run().evidence;
  assert.ok(D.reproduce(a,b));
  for (const change of [{team:a.team},{batch:a.batch},{difference:"same"},{controlled:false}])
    assert.equal(D.reproduce(a,{...b,...change}),false);
  const s=D.run({repeat:"busy"});
  assert.ok(s.facts.compare);
  assert.equal(s.facts.confirm,undefined);
  assert.equal(s.spent,4);
});

test("Personal judgement changes the question even with identical resources",()=>{
  const s=D.run({approach:"routine"});
  assert.ok(s.facts.vacuum && !s.facts.sample && s.spent===2);
  const a=D.run({approach:"craft",repeat:"busy",precision:"coarse"});
  assert.ok(a.facts.sample && a.facts.delivery);
  assert.equal(a.facts.confirm,undefined);
  assert.equal(D.report(a),null);
});

test("The short grant covers new knowledge, but no working sample",()=>{
  const s=D.run({policy:"repair"});
  assert.ok(s.facts.confirm && !s.facts.sample);
  assert.equal(s.unspent,0);
  assert.equal(s.repairs,14);
  assert.ok(D.report(s));
});

test("Sag costs money and time, including on an unsuccessful commercial path",()=>{
  const one=D.run({winding:"sag"}), two=D.run({policy:"local",winding:"sag"});
  assert.equal(one.facts.sample-D.run().facts.sample,4);
  assert.equal(one.spent-D.run().spent,3);
  assert.ok(two.facts.sag && two.facts.sample && !two.facts.batch);
  assert.deepEqual(D.contrast(one,two),{outcome:"onlyA",delta:null});
  const late=D.run({wire:"late",winding:"sag"});
  assert.ok(late.facts.batch && !late.facts.delivery && late.capable);
  assert.match(late.stop,/срок/);
});

test("Compare only like milestones. Late inputs absorb the calendar advantage",()=>{
  const a=D.run(), b=D.run({policy:"local"});
  assert.equal(D.contrast(a,b).delta,-5);
  assert.equal(b.repairs-a.repairs,3);
  assert.equal(D.contrast(D.run({wire:"late"}),D.run({policy:"local",wire:"late"})).delta,0);
  const rows=D.pairs();
  assert.equal(new Set(rows.map(r=>JSON.stringify(r.p))).size,72);
  for(const [delta,count] of [[-5,9],[0,9],[null,54]])
    assert.equal(rows.filter(r=>r.delta===delta).length,count);
  assert.equal(rows.filter(r=>r.outcome==="onlyA").length,1);
});

test("A sealed record survives round trip and loss of the workshop team",()=>{
  const s=D.run(), restored=D.restore(JSON.parse(JSON.stringify(s)));
  for (const change of [{spent:0},{facts:{...s.facts,delivery:1}},{version:2}])
    assert.throws(()=>D.restore({...s,...change}));
  assert.throws(()=>{s.events[3].at=0;});
  assert.throws(()=>{s.plan.wire="none";});
  const x=D.advance(restored,"disband"), y=D.advance(restored,"keep");
  assert.deepEqual(x.events.slice(0,-1),s.events);
  assert.equal(x.spent,y.spent);
  assert.equal(x.facts.confirm,y.facts.confirm);
  assert.equal(x.facts.delivery,y.facts.delivery);
  assert.ok(!x.capable && y.capable && restored.capable);
  assert.throws(()=>D.advance(x,"keep"));
  assert.throws(()=>D.advance(s,"erase"));
  assert.ok(!D.advance(D.run({wire:"none"}),"keep").capable);
});

test("The neighbour can receive a dated claim, never a capability or instant news",()=>{
  const s=D.run();
  assert.equal(D.report(s,28),null);
  assert.throws(()=>D.report(s,0));
  const packet=D.report(s);
  assert.equal(packet.received,14);
  assert.equal(packet.readAt,D.end);
  assert.deepEqual(packet.letter.claims,[{topic:"coil-loss-in-test",asOf:12,value:true,revision:0}]);
});

test("Every branch closes its budget, preserves causality and uses a single bench",()=>{
  for(const row of D.pairs()) for(const policy of D.axes.policy){
    const s=D.run({...row.p,policy});
    let last=0;
    for(const e of s.events){
      assert.ok(e.start>=last && e.at>=e.start && e.at<=D.end);
      if(e.cost) assert.ok(e.start>=s.facts.ready);
      last=e.at;
    }
    assert.ok(s.unspent>=0);
    assert.equal(s.spent+s.repairs+s.unspent,D.treasury);
    assert.equal(s.spent,s.events.reduce((sum,e)=>sum+e.cost,0));
    if(s.facts.delivery) assert.ok(s.facts.sample<s.facts.batch && s.facts.batch<s.facts.delivery);
    assert.ok(s.stop || s.facts.delivery);
    assert.deepEqual(s,D.run(s.plan));
  }
});

const Window=require("./opportunity");
const offer=(id,roles,from,until,site="A")=>({id,roles,from,until,site});
const op={
  site:"A",now:2,until:20,duration:3,
  routes:[{id:"work",status:"supported",source:"fixture",needs:["turner","fitter"]}],
  offers:[offer("both",["turner","fitter"],1,10),offer("apprentice",["turner"],6,9)]
};

test("The last compatible input, an entire work interval and distinct people",()=>{
  const result=Window.first(op);
  assert.deepEqual(result,{state:"possible",route:"work",source:"fixture",start:6,finish:9,ids:["apprentice","both"]});
  for (const change of [{site:"B"},{from:7},{until:8},{id:"both"}]) {
    const s=Window.first({...op,offers:[op.offers[0],{...op.offers[1],...change}]});
    assert.equal(s.state,"blocked");
  }
  assert.equal(Window.first({...op,now:7}).state,"blocked");
});

test("An alternative route can win. Unknown and excluded routes never open",()=>{
  const alt={id:"purchase",status:"supported",source:"fixture",needs:["supplier"]};
  const go=status=>Window.first({...op,offers:[...op.offers,offer("vendor",["supplier"],1,6)],
    routes:[...op.routes,{...alt,status}]});
  assert.equal(go("supported").route,"purchase");
  for (const status of ["unknown","excluded"]) {
    assert.equal(go(status).route,"work");
    const result=Window.first({...op,routes:[{...alt,status}]});
    assert.equal(result.state,status==="unknown"?"unverified":"excluded");
  }
  assert.throws(()=>Window.first({...op,routes:[{...alt,source:null}]}));
  assert.deepEqual(D.run({wire:"none"}).opening.missing[0].roles,["wire"]);
});
