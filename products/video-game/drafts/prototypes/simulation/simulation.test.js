"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const S=require("./simulator");
const Accounts=require("./accounts");
const C=require("../control/control");
const obs=require("../control/observations.json");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const copy=x=>JSON.parse(JSON.stringify(x));
// Keep the full PR #41 suite against its original exogenous demand model.
const legacy=(options={})=>({...options,money:false});
const run=(options={},until=372)=>S.run(world,options && !Array.isArray(options)?legacy(options):options,{until});
const normal=run(), fixed=C.free(world);
const events=a=>a.series.flatMap(m=>m.industry.events);
const by=(a,type)=>events(a).filter(e=>e.type===type);
const at=(a,site)=>events(a).filter(e=>e.site===site);
const last=a=>a.series.at(-1).industry;

test("five material ledgers, working funds, clearing and escrow reconcile each month",()=>{
  for(const a of [normal,run({dry:true,change:true,risk:75,demand:200,delay:12,retention:100})]) {
    const {total}=a.checkpoint.industry;
    let previous=null;
    for(const r of a.series) {
      const i=r.industry;
      assert.equal(i.cash+i.funds+i.escrow+i.clearing,total);
      assert.ok([i.cash,i.funds,i.escrow,i.clearing].every(v=>v>=0 && Number.isSafeInteger(v)));
      for(let g=0;g<5;g++) {
        if(previous) assert.equal(i.opening[g],previous.stock[g]+previous.transit[g]);
        assert.equal(i.opening[g]+r.source[g]+r.output[g],
          r.stock[g]+r.transit[g]+i.lost[g]+i.inputs[g]+i.consumption[g]+i.capital[g]+(g===1?r.fuel:0));
      }
      previous=r;
    }
  }
});

test("changes explain all installed capacity, wear and repairs constrain actual output",()=>{
  const sizes=[0,0,0,80000,31000];
  let plants=22;
  for(const r of normal.series) {
    const i=r.industry;
    for(const g of [3,4]) {
      sizes[g]+=i.added[g];
      assert.equal(i.capacity[g],sizes[g]);
      sizes[g]-=i.removed[g];
      const days=new Date(Date.UTC(r.year,r.month,0)).getUTCDate();
      assert.ok(r.output[g]<=days*i.usable[g] && i.usable[g]<=i.capacity[g]);
    }
    for(const e of i.events) {
      if(e.type==="build") plants++;
      if(e.type==="close") plants--;
      if(e.type==="service") {
        assert.ok(i.capital[4]>=e.parts && i.maintenance>=e.cost);
        assert.ok(i.usable[e.g]<i.capacity[e.g]);
      }
    }
    assert.equal(i.active,plants);
  }
  assert.ok(by(normal,"service").some(e=>e.t>350));
  assert.deepEqual(sizes.slice(3),[65500,45000]);
});

test("storage, receipt, resale and closed estates cannot pay a producer twice",()=>{
  const n={id:"test",price:Array(5).fill(100),stock:Array(5).fill(0)};
  const f={id:"a",cash:1000,arrears:0,size:1};
  const site={cash:0,lots:{3:[],4:[]}};
  const a=Accounts.create({firms:{a:f},sites:{test:site},total:null,clearing:10000},[n],70);
  a.reset(f);
  const post=(q,p)=>{a.goods(n,3,q,p);n.stock[3]+=q;a.check();};
  post(10,{id:f.id,out:3,inputs:[0,.75,1.3,0,0]});
  assert.equal(f.month.sales,0);
  post(-7);
  const unit=Accounts.price(n,3);
  assert.equal(f.month.sales,7*unit);
  f.closed=true;
  post(-3);
  assert.equal(site.cash,3*unit);
  post(7);
  post(-7);
  assert.equal(site.cash,3*unit);
  assert.equal(f.cash,1000+7*unit);
  assert.throws(()=>post(-1),/without stock/);
});

test("project reserves cash, waits for materials, spends once and only then adds a new ID",()=>{
  const trace=at(normal,"kzn");
  const [commit,start,build]=["commit","start","build"].map(k=>trace.find(e=>e.type===k));
  assert.deepEqual(commit.basis,[0,1]);
  assert.equal(commit.escrow,430000);
  assert.ok(start.t>commit.t+1);
  assert.equal(build.t,start.due);
  assert.equal(build.from,commit.t);
  assert.equal(build.id,"I23");
  const before=run({},start.t).checkpoint.industry.sites.kzn.job;
  assert.equal(before.due,null);
  assert.equal(before.escrow,430000);
  const after=run({},start.t+1).checkpoint.industry.sites.kzn.job;
  assert.equal(after.escrow,250000);
  assert.equal(trace.filter(e=>e.type==="start" && e.t<=build.t).length,1);
  const m=normal.series[start.t].industry;
  assert.ok(start.material.every((q,g)=>m.capital[g]>=q));
  assert.equal(run({},build.t).checkpoint.industry.firms[build.id],undefined);
  assert.equal(run({},build.t+1).checkpoint.industry.firms[build.id].size,1000);
  const timeout=by(normal,"cancel")[0];
  assert.equal(timeout.reason,"timeout");
  assert.equal(timeout.escrow,430000);
  assert.ok(!at(normal,timeout.site).some(e=>e.t<=timeout.t && e.type==="start"));
});

test("reinvestment, technical skill and new entry have distinct effects on identity",()=>{
  const expansions=by(normal,"expand").filter(e=>e.id==="I12");
  assert.deepEqual(expansions.map(e=>e.t),[19,22]);
  const original=run({},1).checkpoint.industry.firms.I12;
  const row=normal.checkpoint.industry.registry.rows.find(r=>r.id==="I12");
  assert.equal(row.size,original.size+1000);
  assert.equal(row.place,"nng");
  assert.ok(at(normal,"nng").some(e=>e.type==="build" && e.t>22 && e.id!==row.id));
  const paid=run({retention:0});
  assert.ok(by(paid,"expand").length<by(normal,"expand").length);
  assert.ok(last(paid).active<last(normal).active);
  const bankrupt=by(paid,"close");
  for(const e of bankrupt) {
    assert.ok(e.arrears>0 && paid.checkpoint.industry.firms[e.id].closed);
    assert.ok(!events(paid).some(x=>x.t>e.t && x.id===e.id));
  }
});

test("unread reports, money and independent reproduction are binding",()=>{
  assert.equal(by(run({read:false},40),"commit").length,0);
  assert.equal(by(run({fund:0},40),"build").length,0);
  assert.equal(by(run({research:false},40),"qualified").length,0);
  assert.equal(by(run({share:false},40),"heard").length,0);
  const slow=run({delay:4},40);
  assert.ok(by(slow,"commit").every(e=>e.t>=5 && e.basis.every(m=>e.t-m>=4)));
  const trace=at(normal,"nng"), tests=trace.filter(e=>e.type==="test");
  assert.deepEqual(tests.map(e=>e.team),["A","B"]);
  assert.ok(tests[1].t>tests[0].t && trace.find(e=>e.type==="discovery").t===tests[1].t);
  const receipt=at(normal,"kzn").find(e=>e.type==="heard");
  assert.equal(receipt.from,"nng");
  assert.ok(receipt.t>receipt.asOf);
  const qualified=at(normal,"kzn").find(e=>e.type==="qualified");
  assert.ok(qualified.t>=receipt.t+4 && qualified.dealer && qualified.shifts);
  const bad=run({pays:false},40);
  assert.ok(last(bad).receivable>0);
  assert.ok(by(bad,"qualified").every(e=>!e.dealer));
  assert.ok(by(bad,"pilot").every(e=>e.paid===0));
  assert.ok(by(bad,"commit").filter(e=>!e.id).every(e=>e.escrow===430000));
});

test("no knowledge of a future shock, no construction when investment is off",()=>{
  const cut=run({cut:120,after:0}), off=run({invest:false});
  assert.deepEqual(cut.series.slice(0,120),normal.series.slice(0,120));
  assert.ok(last(cut).active<last(normal).active);
  assert.equal(by(off,"commit").length,0);
  assert.ok(by(off,"close").length>0);
  assert.ok(S.annual(off.series).at(-1).steel<S.annual(normal.series).at(-1).steel);
  assert.notDeepEqual(off.series[36].industry.sites.map(s=>s.price),normal.series[36].industry.sites.map(s=>s.price));
});

test("observation folds back without effect, intervention moves just one share, reply waits",()=>{
  const read=run({ask:1},8), hold=run({ask:1,intervene:true},8);
  assert.equal(read.visits,1);
  assert.equal(normal.visits,0);
  assert.equal(hold.delayed,19606);
  for(const [m,r] of read.series.entries()) {
    const row=copy(r);
    row.industry.reply=null;
    assert.deepEqual(row,normal.series[m]);
  }
  assert.equal(hold.series[2].industry.reply,null);
  assert.equal(read.series[2].oreIn-hold.series[2].oreIn,hold.delayed);
  assert.deepEqual(hold.series[3].industry.reply,{read:3,asOf:2,kg:hold.series[2].oreIn});
  assert.equal(hold.series[3].oreIn-read.series[3].oreIn,hold.delayed);
});

test("JSON restore through mail, construction, experiments, wear and the boundary change",()=>{
  const opts={risk:20,delay:2,ask:1,intervene:true,dry:true,change:true};
  const all=run(opts);
  let resume=null;
  for(const until of [1,2,3,6,9,16,19,70,120,180,371,372]) {
    const a=S.run(world,legacy(opts),{until,resume});
    assert.deepEqual(a.series,all.series.slice(resume?.next??0,until));
    resume=copy(a.checkpoint);
  }
  assert.deepEqual(resume,all.checkpoint);
  const mid=run({},6).checkpoint;
  assert.ok(mid.industry.sites.kzn.job.due && mid.industry.sites.nng.lab);
  assert.deepEqual(S.run(world,legacy(),{resume:copy(mid)}).checkpoint,normal.checkpoint);
});

test("reject malformed settings, changed scenarios and unbalanced records",()=>{
  for(const options of [null,[],{unknown:1},{delay:0},{demand:201},{cut:372},{ask:371},
    {read:1},{retention:-1},{intervene:true}]) assert.throws(()=>run(options,1));
  const resume=run({},4).checkpoint;
  assert.throws(()=>S.run(world,legacy({fund:0}),{resume}));
  assert.throws(()=>S.run(world,legacy(),{resume:{}}));
  resume.industry.firms.I1.cash++;
  assert.throws(()=>S.run(world,legacy(),{resume}),/Unbalanced settlement/);
});

test("post-run comparison preserves the fixed reference and exposes the missed downturn",()=>{
  const report=S.compare(normal,fixed,obs);
  assert.equal(report.rows.length,31);
  assert.equal(report.score.from,1912);
  assert.equal(report.fixed.model.toFixed(2),"42.97");
  assert.equal(report.score.model.toFixed(2),"26.29");
  assert.equal(report.score.hits,1);
  assert.equal(report.score.changes,24);
  assert.ok(report.episode.observed.rate<-58 && report.episode.model.rate>-1);
  assert.throws(()=>S.compare(run({},360),fixed,obs));
  const changed=copy(obs);
  changed.rows[20][1]*=2;
  assert.notEqual(S.compare(normal,fixed,changed).score.model,report.score.model);
});

test("command line prediction reads no answer sheet and restarts from disk",t=>{
  const fs=require("node:fs"), path=require("node:path"), os=require("node:os");
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"sim-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const cli=(...args)=>execFileSync(process.execPath,["-e",`
    const M=require("node:module"), load=M._load;
    M._load=function(name,...args) {
      if(name.includes("observations")) throw Error(name);
      return load.call(this,name,...args);
    };
    require("./run");`,"run.js",...args],{cwd:__dirname,encoding:"utf8"});
  const file=path.join(dir,"checkpoint.json");
  fs.writeFileSync(file,cli("--checkpoint","--options",JSON.stringify(legacy()),"--until","6"));
  const part=JSON.parse(cli("--predict","--resume",file,"--until","15"));
  assert.deepEqual(part.output.series,normal.series.slice(6,15));
  assert.equal(part.report,undefined);
});

test("risk stays in transit until due, preserves bookings and does not depend on looking",()=>{
  const risky=run({risk:100},12), ask=run({risk:100,ask:1},12);
  assert.deepEqual(risky.series[0],normal.series[0]);
  assert.ok(run({risk:100},1).checkpoint.bookings.some(b=>b.loss>0));
  assert.ok(risky.series[1].industry.lost.some(x=>x>0));
  assert.deepEqual(risky.series.map(m=>m.industry.lost),ask.series.map(m=>m.industry.lost));
  assert.deepEqual(risky.series.map(m=>m.stock),ask.series.map(m=>m.stock));
  assert.notDeepEqual(run({risk:100,seed:42},12).series[1].industry.lost,risky.series[1].industry.lost);
});

test("distortion changes investment only after a trusted delivery",()=>{
  const inflated=run({inflate:true},40), ignored=run({inflate:true,trust:false},40);
  assert.deepEqual(inflated.series.slice(0,2),normal.series.slice(0,2));
  assert.notDeepEqual(by(inflated,"commit"),by(run({},40),"commit"));
  assert.equal(by(ignored,"commit").length,0);
  assert.deepEqual(ignored.series,run({trust:false},40).series);
});
