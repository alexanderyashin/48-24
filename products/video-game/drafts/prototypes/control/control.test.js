"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {spawnSync}=require("node:child_process");
const path=require("node:path");
const H=require("../transitions/horizon");
const C=require("./control");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const inputs=require("./conditions.json"), truth=require("./observations.json");
const run=C.predict(world,inputs), report=C.report(run,truth);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+" vs "+y);

test("Full calendar 1941 extends the original 360 months unchanged",()=>{
  const base=H.run(world);
  const full=H.run(world,{until:372});
  const final=H.run(world,{until:372,resume:structuredClone(base.checkpoint)});
  assert.equal(base.series.length,360);
  assert.deepEqual(full.series,[...base.series,...final.series]);
  assert.deepEqual(full.checkpoint,final.checkpoint);
  assert.equal(final.series.at(-1).year,1941);
  assert.equal(final.series.at(-1).month,12);
  assert.throws(()=>H.run(world,{until:373}));
  assert.throws(()=>C.annual(world,base.series));
  const broken=structuredClone(full.series);
  broken[5]=broken[4];
  assert.throws(()=>C.annual(world,broken));
});

test("Annual production includes all steel plants and excludes receipts and resales",()=>{
  const a=run.network;
  assert.equal(a.months,372);
  assert.deepEqual(a.options,{mode:"macro",dry:false,change:false,demand:100});
  assert.equal(a.storageLimitKg,2827200);
  assert.equal(a.rows[0].steelKg,10251409);
  assert.equal(a.rows.at(-1).steelKg,8778742);
  assert.equal(a.rows[0].maxKg,16405200);
  assert.equal(a.rows[1].maxKg,16442400);
  let balance=a.openingKg;
  for(const row of a.rows) {
    balance+=row.steelKg-row.usedKg;
    assert.equal(balance,row.closingKg);
    assert.ok(balance<=a.storageLimitKg && row.steelKg<=row.maxKg);
  }
  assert.equal(report.network.rows[0].observed,100);
  assert.equal(report.network.rows[0].model,100);
  assert.equal(report.network.score.n,30);
});

test("Storage and consumption bounds hold under stress and reject a new sink",()=>{
  for (const demand of [50,200]) {
    const {series}=H.run(world,{until:372,change:true,dry:true,demand});
    const {rows}=C.annual(world,series);
    assert.ok(rows.every(r=>r.steelKg<=r.maxKg));
    series[0].stock[3]+=1e9;
    assert.throws(()=>C.annual(world,series));
  }
  const changed=structuredClone(world);
  changed.nodes[0].demand[3]=1;
  assert.throws(()=>C.free(changed),/steel flow/);
});

test("No post-1910 steel target enters either prediction",()=>{
  const copy=structuredClone(truth);
  copy.rows[10][1]*=3;
  copy.rows[10][2]*=4;
  const altered=C.report(run,copy);
  for (const k of ["canada","network"]) {
    assert.notEqual(altered[k].score.model,report[k].score.model);
    assert.deepEqual(altered[k].rows.map(r=>r.model),report[k].rows.map(r=>r.model));
  }
  assert.deepEqual(C.predict(world,inputs),run);
  const cmd=path.join(__dirname,"run.js");
  const child=spawnSync(process.execPath,["-e",`
    const M=require("node:module"), load=M._load;
    M._load=function(id,...args){
      if(id.includes("observations")) throw Error("forbidden target read");
      return load.call(this,id,...args);
    };
    process.argv.splice(1,1,${JSON.stringify(cmd)},"--predict");
    require(process.argv[1]);
  `],{encoding:"utf8"});
  assert.equal(child.status,0,child.stderr);
  assert.deepEqual(JSON.parse(child.stdout),run);
});

test("Conditional inputs affect Canada only, without future effects on earlier years",()=>{
  const other=structuredClone(inputs);
  other.input.at(-1)[1]*=2;
  const replay=C.predict(world,other);
  assert.deepEqual(replay.network,run.network);
  assert.deepEqual(replay.canada.rows.slice(0,-1),run.canada.rows.slice(0,-1));
  assert.equal(replay.canada.rows.at(-1).estimate,2*run.canada.rows.at(-1).estimate);
  assert.equal(report.canada.score.n,31);
  assert.equal(report.canada.rows[0].flat,822);
  near(run.canada.ratio,3512/3439);
});

test("No silent alignment, missing data, extra columns or unit conversion",()=>{
  for (const edit of [
    x=>x.rows.pop(),x=>x.rows[1][0]=1911,x=>x.rows[3][2]=null,
    x=>x.rows[2][1]=NaN,x=>x.columns.reverse(),x=>x.rows[5].push(10)
  ]) {
    const obs=structuredClone(truth);
    edit(obs);
    assert.throws(()=>C.report(run,obs));
  }
  for(const edit of [x=>x.unit="Mt",x=>x.fit.at(-1)[0]=1911,x=>x.input[0].push(882)]) {
    const c=structuredClone(inputs);edit(c);
    assert.throws(()=>C.conditioned(c));
  }
  assert.throws(()=>C.score(report.network.rows,1912,1942));
});

test("Error is weighted by total observed volume. A 5% move is material",()=>{
  const rows=[100,105,104].map((observed,i)=>({year:1911+i,observed,model:[100,106,98][i],flat:100}));
  const s=C.score(rows,1911,1913);
  near(s.model,700/309);
  near(s.bias,-500/309);
  assert.deepEqual([s.changes,s.hits,s.falseAlarms,s.worst],[1,1,1,1913]);
  const perfect=C.score(rows.map(r=>({...r,model:r.observed})),1911,1913);
  assert.equal(perfect.model,0);
  assert.equal(perfect.bias,0);
});

test("A close trough level can conceal an entirely missed contraction",()=>{
  const {score,episode,rows,laterBase}=report.network;
  near(score.model,42.9656448663);
  near(score.flat,34.75876380345);
  assert.equal(score.above.length,10);
  assert.equal(score.above[0],1927);
  assert.equal(score.hits,0);
  assert.equal(score.changes,24);
  near(episode.observed.rate,-58.02980132);
  near(episode.model.rate,.31844593);
  assert.equal(episode.observed.recovery,1936);
  assert.equal(episode.model.recovery,null);
  const a=rows.find(x=>x.year===1932);
  assert.ok(Math.abs(a.observed-a.model)<2.1);
  assert.equal(laterBase.from,1913);
  assert.equal(laterBase.hits,0);
  assert.deepEqual(laterBase.above,[1939,1940,1941]);
  assert.equal(rows[0].model,100);
});

test("Canada cannot stand in for global autonomous predictions",()=>{
  const {score,episode,rows}=report.canada;
  near(score.model,25.05887018);
  near(score.flat,36.69104610);
  assert.equal(score.hits,24);
  assert.equal(score.changes,29);
  assert.equal(episode.model.recovery,1940);
  assert.equal(episode.observed.recovery,1937);
  assert.equal(rows.at(-1).observed,2712);
  assert.deepEqual(score.above,[]);
});
