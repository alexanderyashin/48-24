"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const D=require("./transfer"), M=require("./methods");
const host=(p,t)=>D.run(p,t).host;

test("mail can spread faster than practice and keep the original version",()=>{
  assert.equal(host({},0).heard,false);
  const a=D.run({path:"press"},1), b=D.run({path:"press"},3);
  assert.equal(a.host.heard,true);
  assert.equal(a.peer.heard,false);
  assert.equal(b.peer.heard,true);
  for(const s of [b.host,b.peer]) {
    assert.equal(s.rounds.length,0);
    assert.equal(s.paper,false);
    assert.equal(s.qualified,false);
    assert.equal(s.spent,0);
  }
  assert.equal(D.run({share:false}).peer.heard,false);
});

test("receipt, reading and trust have different consequences",()=>{
  const unread=host({read:false}), refused=host({trust:false});
  assert.equal(unread.unread,1);
  assert.equal(unread.heard,false);
  assert.equal(refused.heard,true);
  assert.equal(refused.believes,false);
  for(const s of [unread,refused]) assert.equal(s.spent+s.rounds.length,0);
});

test("an expert must travel, cannot work in both places, and cannot certify a host by doing the job",()=>{
  const p={path:"guest"};
  assert.deepEqual([1,2,3,4,5,6].map(t=>D.run(p,t).mentor),
    ["source","outbound","outbound","host","return","source"]);
  const s=host(p);
  assert.deepEqual(s.rounds.map(x=>x.good),[4]);
  assert.equal(s.streak,0);
  assert.equal(s.ready,false);
  assert.equal(s.setting,null);
  assert.equal(host({...p,travel:false}).rounds.length,0);
  assert.equal(host({travel:false}).paper,true);
  assert.equal(host({travel:false}).ready,false);
});

test("first pass, repeatable output and a funded next run are distinct",()=>{
  assert.equal(host({},4).rounds[0].good,undefined);
  assert.equal(host({},5).trained,true);
  assert.equal(host({},5).streak,0);
  assert.equal(host({},7).streak,1);
  assert.equal(host({},8).qualified,false);
  const x=host({},9), y=host({funds:14},9);
  assert.equal(x.proof.version,"parts/1");
  assert.equal(x.ready,true);
  assert.equal(y.qualified,true);
  assert.equal(y.funds,0);
  assert.equal(y.ready,false);
  assert.equal(host({funds:13}).proof,null);
});

test("unchanged instructions fail for different reasons, local diagnosis is an alternative to travel",()=>{
  for(const [method,good] of [["parts",1],["shifts",2],["consignment",3]]) {
    const p={method,path:"paper"};
    const x=host(p), y=host({...p,lab:true});
    assert.equal(x.paper,true);
    assert.equal(x.block,"mismatch");
    assert.deepEqual(x.rounds.map(a=>a.good),[good]);
    assert.deepEqual(y.rounds.map(a=>a.good),[good,4,4]);
    assert.equal(y.rounds.some(a=>a.guest),false);
    assert.equal(y.qualified,true);
    assert.equal(y.trained,false);
    assert.equal(y.setting,M[method].local);
  }
});

test("reaching another firm transfers a working setting, never its qualification",()=>{
  for(const method of Object.keys(M)) {
    const p={method};
    assert.equal(D.run(p,10).peer.paper,false);
    const x=D.run(p,11);
    assert.equal(x.peer.rounds[0].setting,x.host.setting);
    assert.equal(x.peer.proof,null);
    assert.equal(D.run(p,12).peer.rounds[0].pass,false);
    assert.equal(D.run({...p,peerLab:false}).peer.qualified,false);
    const y=D.run(p);
    assert.notEqual(y.host.setting,y.peer.setting);
    assert.deepEqual([y.host.proof.at,y.peer.proof.at],[9,16]);
  }
});

test("an instrument, authority over shifts and a willing dealer are separate prerequisites",()=>{
  for(const [method,why] of [["parts","gauge"],["shifts","authority"],["consignment","dealer"]]) {
    const s=host({method,support:false});
    assert.equal(s.block,why);
    assert.equal(s.rounds.length,0);
    assert.equal(s.spent,5);
    assert.equal(s.paper,true);
    assert.equal(s.trained,false);
  }
});

test("organisational acceptance requires every job exactly once",()=>{
  const x=M.shifts.measure(1,2);
  assert.equal(x.good,2);
  assert.equal(x.pass,false);
  assert.equal(M.shifts.measure(1+x.feedback,2).pass,true);
});

test("selling all four units on consignment is insufficient if the dealer never remits",()=>{
  const x=host({method:"consignment",pays:false});
  assert.equal(x.rounds[0].good,4);
  assert.equal(x.received,0);
  assert.equal(x.receivable,12);
  assert.equal(x.funds,19);
  assert.equal(x.block,"unpaid");
  assert.equal(x.ready,false);
  const y=host({method:"consignment",path:"paper",lab:true});
  assert.equal(y.unsold,1);
  assert.equal(y.received,33);
  assert.equal(y.funds,39);
});

test("loss of the only carrier differs from interruption and proven succession",()=>{
  const p={loss:"person"};
  const a=host(p,14), b=host({...p,reserve:true},14);
  assert.equal(a.paper,true);
  assert.equal(a.proof.at,9);
  assert.equal(a.qualified,false);
  assert.equal(b.backup.proof.at,13);
  assert.equal(b.ready,true);
  assert.equal(b.spent-a.spent,6);
  assert.equal(host({...p,reserve:true,funds:17}).backup.proof,null);
  assert.equal(host({...p,reserve:true,funds:17}).qualified,false);
  const c=host({loss:"supply"},14), d=host({loss:"supply"},16);
  assert.equal(c.qualified,true);
  assert.equal(c.ready,false);
  assert.equal(d.ready,true);
  assert.deepEqual(c.rounds,d.rounds);
  assert.equal(D.run(p).peer.ready,true);
});

test("only current local ability changes the follow-on tender, without mutating its baseline",()=>{
  assert.deepEqual(D.tender({path:"guest"}),{actor:"merchant",price:44,site:"eka"});
  assert.deepEqual(D.tender(),{actor:"engineer",price:40,site:"eka"});
  assert.equal(D.tender({loss:"person"}).actor,"merchant");
  assert.equal(D.tender({loss:"person",reserve:true}).actor,"engineer");
  assert.equal(D.tender({method:"shifts"}),null);
  assert.equal(D.tender({method:"consignment"}),null);
});

test("cash and past observations survive cuts, including failure, training and settlement",()=>{
  for(const method of Object.keys(M)) for(const path of ["press","paper","guest","coach"])
    for(const funds of [0,5,13,22,32]) {
      const p={method,path,funds,lab:true,reserve:true,loss:"person"};
      const final=D.run(p);
      for(const t of [0,1,3,4,5,7,9,10,12,14,16]) {
        const r=D.run(p,t);
        assert.deepEqual(r.log,final.log.filter(e=>e.t<=t));
        for(const s of [r.host,r.peer]) {
          assert.equal(s.funds+s.spent,(s===r.host?funds:32)+s.received);
          assert.ok(s.funds>=0);
          if(s.ready) assert.ok(s.qualified && !s.busy && !s.paused);
        }
      }
    }
});

test("unknown methods, invalid settings and impossible times are rejected",()=>{
  for(const p of [{method:"other"},{path:"instant"},{skill:1},{funds:0.5},{support:1}])
    assert.throws(()=>D.run(p));
  assert.throws(()=>D.run({},17));
});
