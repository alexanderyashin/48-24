"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const R = require("./registry");
const ship = {kind:"vessel",owner:"line",name:"N",place:"A",size:50,wear:8};
const mill = {...ship,kind:"mill",size:4,wear:0};
const ab = {key:"ab",owner:"line",origin:"A",destination:"B",depart:1,
  start:10,end:30,count:2,kg:81,dwell:5};
const bc = {...ab,key:"bc",origin:"B",destination:"C",depart:30,start:50,end:70};
const pin = (ref,rank,at) => ({id:ref.id,rev:ref.rev,rank,at});
const save = r => JSON.parse(JSON.stringify(r.snapshot()));

test("explicit succession survives sale, renaming, investment and reload",()=>{
  const r=R.create(), x=r.issue(mill,0), y=r.issue(mill,0);
  assert.notEqual(x.id,y.id);
  const a=r.change(x,1,"sell","other"), b=r.change(a,2,"rename","New");
  assert.throws(()=>r.change(x,3,"expand",8));
  assert.throws(()=>r.change(b,3,"move","B"));
  const c=r.change(b,3,"expand",7);
  const restored=R.create(save(r));
  assert.deepEqual(restored.get(x.id),c);
  assert.equal(c.rev,3);
  assert.equal(c.owner,"other");
  assert.equal(x.size,4);
  restored.close(c,4);
  assert.throws(()=>restored.change(c,5,"expand",10));
  const rebuilt=restored.issue(mill,5);
  assert.notEqual(rebuilt.id,x.id);
  assert.deepEqual(rebuilt.parents,[]);
});

test("split and fusion are atomic, conserve capacity and retire every predecessor",()=>{
  const r=R.create(), x=r.issue(mill,0), a={name:"a",owner:"A",size:2};
  const before=save(r);
  assert.throws(()=>r.replace([x],[a,{...a,size:1}],1));
  assert.throws(()=>r.replace([x,x],[mill],1));
  assert.deepEqual(save(r),before);
  const pair=r.replace([x],[a,a],1);
  assert.ok(pair.every(o=>o.id!==x.id && o.parents[0]===x.id));
  const [whole]=r.replace(pair,[mill],2);
  assert.notEqual(whole.id,x.id);
  assert.deepEqual(whole.parents,pair.map(o=>o.id));
  assert.equal(whole.size,x.size);
  assert.equal(R.create(save(r)).snapshot().rows.filter(x=>!x.closed).length,1);
});

test("one identity crosses two flows with different ranks, anonymous peers remain pooled",()=>{
  const r=R.create(), x=r.issue(ship,0);
  const f=r.book({...ab,pins:[pin(x,1,20)]});
  const first=f.inspect(10,30).result;
  assert.deepEqual(first.map(o=>o.id),[null,x.id]);
  assert.deepEqual(f.inspect(10,30,3).result,{kg:81,count:2});
  const ref=r.get(x.id);
  assert.throws(()=>r.change(ref,29,"sell","other"));
  const fixed=r.change(ref,30,"repair",0);
  const g=r.book({...bc,pins:[pin(fixed,0,50)]});
  assert.equal(g.inspect(50,51).result[0].id,first[1].id);
  const restored=R.create(save(r));
  assert.equal(restored.get(x.id).place,"C");
  assert.equal(restored.get(x.id).wear,0);
  assert.deepEqual(restored.inspect("ab",10,30).result,first);
  assert.equal(restored.snapshot().rows.length,1);
  restored.advance(30);
  assert.throws(()=>restored.inspect("ab",10,30));
  assert.equal(restored.inspect("bc",50,51).result[0].id,x.id);
});

test("busy interval covers the voyage, wrong port and stale claims cannot teleport a ship",()=>{
  const r=R.create(), x=r.issue(ship,0);
  r.book({...ab,pins:[pin(x,1,20)]});
  const pins=[pin(r.get(x.id),0,50)], before=save(r);
  for (const change of [{depart:29},{owner:"other"},{origin:"D"},{key:"ab"},
    {pins:[pin(x,0,50)]},{kg:101},{pins:[...pins,pin(r.get(x.id),1,60)]}])
    assert.throws(()=>r.book({...bc,pins,...change}));
  assert.deepEqual(save(r),before);
});

test("a failing second reservation changes neither ship",()=>{
  const r=R.create(), x=r.issue(ship,0), y=r.issue({...ship,place:"D"},0);
  const before=save(r);
  assert.throws(()=>r.book({...ab,pins:[pin(x,0,10),pin(y,1,20)]}));
  assert.deepEqual(save(r),before);
});

test("observation is inert, new evidence distinguishes exactly one of a million shares",()=>{
  const r=R.create(), f=r.book({...ab,count:1000000,kg:40000000,end:10000010});
  const t=5000010, before=save(r);
  assert.equal(f.inspect(t,t+1).examined,1);
  const [old]=f.inspect(t,t+10).result;
  assert.equal(old.id,null);
  assert.deepEqual(save(r),before);
  assert.throws(()=>r.distinguish("ab",old.rank,{name:"N",size:39}));
  const x=r.distinguish("ab",old.rank,{name:"N",size:40});
  assert.deepEqual(f.inspect(t,t+10).result,[{...old,id:x.id}]);
  assert.equal(x.at,10000010);
  assert.throws(()=>r.distinguish("ab",old.rank,ship));
  assert.equal(r.snapshot().rows.length,1);
  assert.equal(R.create(save(r)).inspect("ab",t,t+10).result[0].id,x.id);
});

test("an expired view never aliases a new dispatch that reuses the same label",()=>{
  const r=R.create(), old=r.book(ab);
  r.advance(30);
  const recent=r.book({...bc,key:ab.key});
  assert.equal(recent.inspect(50,70,3).result.count,2);
  assert.throws(()=>old.inspect(50,70,3),/Expired leg/);
});
