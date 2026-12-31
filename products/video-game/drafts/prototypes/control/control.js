"use strict";
// First produce two runs without the answer sheet. Only evaluate() sees the
// post-1910 steel observations. Scores for the two scopes must stay separate.
const HistoricalControl = (Solver => {
  const first=1911, last=1941, steel=3, machines=4;
  const months=(last-first+1)*12;
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const kg=t=>Math.round(t*1000);
  const days=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
  const valid=(test,why)=>{ if (!test) throw new Error(why); };
  function sequence(rows,start,end,width) {
    valid(Array.isArray(rows) && rows.length===end-start+1,"Incomplete period");
    for(let i=0;i<rows.length;i++){
      const row=rows[i];
      valid(Array.isArray(row) && row.length===width && row[0]===start+i &&
        row.slice(1).every(v=>Number.isFinite(v) && v>0),"Check date, coverage and units");
    }
  }

  // This bound belongs to world-demo-01 only. Its only steel sink is
  // machinery. Freight changes the location, never the global balance.
  function limits(world) {
    valid(world.id==="world-demo-01" && world.fixture===true &&
      world.goods[steel]==="Сталь" && world.goods[machines]==="Машины","Wrong network or goods");
    let store=0, opening=0;
    const users=[];
    for (const n of world.nodes) {
      valid(n.demand[steel]===0 && n.supply[steel]===0,"Unaccounted steel flow");
      let maxNeed=0;
      for(const p of n.plants) {
        valid(p.rate>0 && Number.isFinite(p.rate),"Bad rate");
        if (!p.inputs[steel]) continue;
        valid(p.out===machines && p.inputs[steel]===1.2,"Changed steel recipe");
        users.push(p.rate);
        maxNeed+=Math.ceil(p.inputs[steel]*kg(p.rate*31));
      }
      const target=kg(n.target[steel]), start=kg(n.initial[steel]);
      // Local production fills room to 3T + need. Freight can order up to
      // T + 1.6 need before discounts. Both count booked incoming stock.
      store+=Math.max(start,3*target+maxNeed,Math.round(target+1.6*maxNeed));
      opening+=start;
    }
    const maxUse=d=>sum(users.map(rate=>Math.ceil(1200*kg(d*rate)/1000)));
    return {opening,store,maxUse};
  }

  function annual(world,series) {
    valid(series.length===months,"Expected 372 monthly results");
    const {opening,store,maxUse}=limits(world);
    const rows=[];
    let inventory=opening,used=0,made=0,max=0;
    for (let i=0;i<series.length;i++) {
      const row=series[i], year=first+Math.floor(i/12), month=i%12+1;
      valid(row.year===year && row.month===month,"Missing or duplicate month");
      const out=row.output[steel], close=row.stock[steel]+row.transit[steel];
      const consumed=inventory+out-close, ceiling=maxUse(days(year,month));
      valid([out,close,consumed].every(x=>Number.isSafeInteger(x) && x>=0) &&
        close<=store && consumed<=ceiling,"Steel balance outside fixture limits");
      inventory=close;
      used+=consumed;
      made+=out;
      max+=ceiling;
      if (month===12) {
        rows.push({year,steelKg:made,usedKg:used,closingKg:inventory,maxKg:max+store});
        used=made=max=0;
      }
    }
    valid(rows[0].steelKg>0,"Cannot index zero output");
    return {openingKg:opening,storageLimitKg:store,rows};
  }

  function free(world) {
    // All scenario switches are fixed. No knowledge-discovery story,
    // prescribed drought, political boundary or delayed shipment.
    const options={mode:"macro",dry:false,change:false,demand:100};
    const run=Solver.run(world,{...options,until:months});
    const result=annual(world,run.series);
    return {...result,options,months:run.series.length,dispatches:run.groups,
      nodes:world.nodes.length,lanes:world.routes.length};
  }

  // A separate empirical comparator. This is not a steel recipe: imports,
  // scrap, inventories and other consumers are all outside the regression.
  function conditioned(c) {
    valid(c.source==="SRC-CA-STEEL-1956" && c.unit==="thousand-net-tons" &&
      JSON.stringify(c.fitColumns)==='["year","pigIron","steel"]' &&
      JSON.stringify(c.inputColumns)==='["year","pigIron"]',"Wrong Canadian inputs");
    sequence(c.fit,1906,1910,3);
    sequence(c.input,first,last,2);
    const ratio=sum(c.fit.map(r=>r[2]))/sum(c.fit.map(r=>r[1]));
    return {ratio,anchor:c.fit.at(-1)[2],previous:1910,
      rows:c.input.map(([year,pig])=>({year,pig,estimate:pig*ratio}))};
  }

  function predict(world,conditions) {
    return {protocol:"control-1911-v1",network:free(world),canada:conditioned(conditions)};
  }

  function evaluate(run,obs) {
    valid(run.protocol==="control-1911-v1" && obs.worldSource==="SRC-IISI-1983" &&
      obs.canadaSource==="SRC-CA-STEEL-1956" && JSON.stringify(obs.columns)===
      '["year","worldCrudeSteelMt","canadaSteelThousandNetTons"]',"Unmatched reference");
    sequence(obs.rows,first,last,3);
    valid(run.network.rows.length===obs.rows.length && run.canada.rows.length===obs.rows.length,
      "Unmatched period");
    const anchor=run.network.rows[0].steelKg, observedBase=obs.rows[0][1];
    const network=[], canada=[];
    for (const [i,[year,mt,tons]] of obs.rows.entries()) {
      const row=run.network.rows[i], ca=run.canada.rows[i];
      valid(row.year===year && ca.year===year && Number.isSafeInteger(row.steelKg) &&
        row.steelKg>=0 && row.steelKg<=row.maxKg && Number.isFinite(ca.estimate) &&
        ca.estimate>=0 && anchor>0,"Invalid prediction");
      network.push({year,observed:100*mt/observedBase,model:100*row.steelKg/anchor,flat:100,
        sourceMt:mt,upper:100*row.maxKg/anchor,...row});
      canada.push({year,observed:tons,model:ca.estimate,flat:run.canada.anchor,pig:ca.pig});
    }
    return {network,canada};
  }

  function score(rows,from,to) {
    valid(Number.isInteger(from) && Number.isInteger(to) &&
      from>=first && from<=to && to<=last,"Bad scoring interval");
    const section=rows.filter(r=>r.year>=from && r.year<=to);
    valid(section.length===to-from+1 && section.every((r,i)=>r.year===from+i &&
      [r.observed,r.model,r.flat].every(v=>Number.isFinite(v) && v>=0) && r.observed>0),
      "Missing observation or estimate");
    const total=sum(section.map(r=>r.observed));
    const error=k=>100*sum(section.map(r=>Math.abs(r[k]-r.observed)))/total;
    const model=error("model"), flat=error("flat");
    const bias=100*sum(section.map(r=>r.model-r.observed))/total;
    const worst=section.reduce((x,r)=>Math.abs(r.model-r.observed)>Math.abs(x.model-x.observed)?r:x);
    // Material year-to-year movement, using the same inclusive 5% threshold
    // for the two series. Never compare across a selected window boundary.
    const move=(a,b)=>a===0?Math.sign(b):Math.abs(b-a)+1e-10>=.05*a?Math.sign(b-a):0;
    let hits=0,changes=0,falseAlarms=0;
    for(let i=1;i<section.length;i++){
      const a=section[i-1], b=section[i];
      const observed=move(a.observed,b.observed),computed=move(a.model,b.model);
      if (observed) {
        changes++;
        if (observed===computed) hits++;
      } else if (computed) falseAlarms++;
    }
    return {from,to,n:section.length,model,flat,bias,worst:worst.year,
      hits,changes,falseAlarms,above:section.filter(r=>r.upper!==undefined && r.observed>r.upper).map(r=>r.year)};
  }

  function episode(rows,peak=1929,trough=1932) {
    const before=rows.find(r=>r.year===peak), after=rows.find(r=>r.year===trough);
    valid(before && after && trough>peak,"Outside reference interval");
    function change(k) {
      const rate=before[k]>0?100*(after[k]/before[k]-1):null;
      const recovery=rate!==null && rate<0 ?
        rows.find(r=>r.year>trough && r[k]>=before[k])?.year??null:null;
      return {rate,recovery};
    }
    return {observed:change("observed"),model:change("model")};
  }
  // Sensitivity to initial stock build-up. Same run, different index basis.
  function rebase(rows,year) {
    const base=rows.find(r=>r.year===year);
    valid(base && base.observed>0 && base.model>0,"Invalid base");
    return rows.filter(r=>r.year>=year).map(r=>({...r,observed:100*r.observed/base.observed,
      model:100*r.model/base.model,upper:100*r.upper/base.model,flat:100}));
  }

  function report(run,obs) {
    const rows=evaluate(run,obs);
    const result={};
    for (const key of ["network","canada"]) {
      const start=key==="network"?1912:1911;
      result[key]={rows:rows[key],score:score(rows[key],start,1941),episode:episode(rows[key])};
    }
    result.network.laterBase=score(rebase(rows.network,1912),1913,1941);
    return result;
  }
  return Object.freeze({free,annual,conditioned,predict,evaluate,score,episode,rebase,report});
})(typeof module!=="undefined" && module.exports ? require("../transitions/horizon") : Horizon);
if(typeof module!=="undefined" && module.exports) module.exports=HistoricalControl;
