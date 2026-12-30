"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const H = require("./horizon");
const s = require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const base = H.run(s);

test("30 years of observation preserve every monthly result and the closing state", () => {
  const expanded=H.run(s,{mode:"inspect"});
  assert.equal(base.series.length,360);
  assert.equal(base.series[0].year,1911);
  assert.equal(base.series.at(-1).year,1940);
  assert.equal(base.series.at(-1).month,12);
  assert.equal(base.visits,0);
  assert.equal(expanded.visits,359);
  assert.equal(expanded.sampleFlow.after.pooled,expanded.sampleFlow.quantity);
  assert.deepEqual(expanded.series,base.series);
  assert.deepEqual(expanded.checkpoint,base.checkpoint);
  assert.ok(base.checkpoint.bookings.length>0);
  assert.ok(base.fleets.some(x => x.tax>0 && x.repairs>0 && x.cargo>0));
  for (const row of base.series) {
    for (const x of [...row.stock,...row.transit,...row.output]) assert.ok(Number.isSafeInteger(x) && x>=0);
    assert.ok(row.output[3]>0 && row.output[4]>0 && row.traffic[4]>0);
  }
});

test("a delayed share moves once to a later settlement and stays in transit", () => {
  const changed=H.run(s,{mode:"delay"});
  const a=base.series, b=changed.series;
  assert.equal(changed.delayed,19606);
  assert.deepEqual(a.slice(0,2),b.slice(0,2));
  assert.equal(a[2].oreIn-b[2].oreIn,changed.delayed);
  assert.equal(b[3].oreIn-a[3].oreIn,changed.delayed);
  assert.equal(b[2].transit[2]-a[2].transit[2],changed.delayed);
  assert.equal(a[2].stock[2]-b[2].stock[2],changed.delayed);
  assert.equal(a[2].ruhrSteel,b[2].ruhrSteel);
});

test("save and resume across a delay, a climate pulse and a boundary event", () => {
  const opts={ mode:"delay", dry:true, change:true };
  const continuous=H.run(s,opts);
  for (const until of [2,121,180,359]) {
    const first=H.run(s,{...opts,until});
    const resume=JSON.parse(JSON.stringify(first.checkpoint));
    const last=H.run(s,{...opts,resume});
    assert.deepEqual([...first.series,...last.series],continuous.series);
    assert.deepEqual(last.checkpoint,continuous.checkpoint);
    assert.throws(()=>H.run(s,{resume}));
  }
});

test("a local supply shock propagates through prices, memberships lag, higher demand changes output", () => {
  const dry=H.run(s,{dry:true}), changed=H.run(s,{change:true});
  assert.deepEqual(dry.series.slice(0,120),base.series.slice(0,120));
  assert.ok(dry.series[121].local>base.series[121].local);
  assert.ok(dry.series[121].region>base.series[121].region);
  assert.ok(dry.series[121].national>base.series[121].national);
  assert.equal(changed.series[179].jurisdiction,"RUS");
  assert.equal(changed.series[180].jurisdiction,"V");
  assert.equal(changed.series[180].national,changed.series[180].region);
  assert.equal(base.series[0].sector.length,0);
  assert.ok(base.series[3].sector.length && base.series[3].regional.length);
  const produced = result => result.series.reduce((a,r)=>a+r.output[4],0);
  assert.ok(produced(H.run(s,{demand:150}))>produced(base));
  assert.throws(()=>H.run(s,{demand:Infinity}));
  assert.throws(()=>H.run(s,{region:["nng","nng"]}));
});
