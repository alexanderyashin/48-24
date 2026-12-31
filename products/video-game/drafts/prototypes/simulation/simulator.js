"use strict";
const Simulator = ((Solver,Industry,Control)=>{
  const defaults=Object.freeze({property:true,heirs:3,estatePct:1,compact:true,buyout:false,
    family:true,fertility:100,plots:true,aid:true,oddJobs:true,
    labour:true,migration:true,search:2,housing:20,fare:100,wage:100,crossBorder:true,
    money:true,sweep:true,freeze:null,wealth:100,saving:12,credit:true,rate:12,demand:100,retention:70,fund:1500000,delay:1,read:true,invest:true,
    risk:0,seed:1911,trust:true,inflate:false,research:true,share:true,pays:true,cut:null,after:50,ask:null,intervene:false,dry:false,change:false});
  const ranges={heirs:[1,3],estatePct:[1,100],fertility:[0,180],search:[1,24],housing:[0,100],fare:[0,500],wage:[50,200],freeze:[0,371],wealth:[0,300],saving:[0,100],rate:[0,60],risk:[0,1000],seed:[0,2147483647],demand:[50,200],retention:[0,100],fund:[0,10000000],delay:[1,12],
    cut:[0,371],after:[0,200],ask:[0,370]};
  function config(input) {
    if(!input || typeof input!=="object" || Array.isArray(input)) throw new Error("Invalid configuration");
    const options={...defaults};
    for (const [k,v] of Object.entries(input)) {
      if(!Object.hasOwn(defaults,k)) throw new Error("Unknown option "+k);
      if(v===null && defaults[k]===null) continue;
      const r=ranges[k];
      if(r ? !Number.isSafeInteger(v) || v<r[0] || v>r[1] : typeof v!=="boolean")
        throw new Error("Invalid option "+k);
      options[k]=v;
    }
    if(!options.money) options.labour=false;
    if(!options.labour) options.family=false;
    if(!options.family) options.property=false;
    if(options.intervene && options.ask===null) throw new Error("Select an addressed dispatch");
    return Object.freeze(options);
  }
  function run(world,input={}, {until=372,resume=null}={}) {
    const options=config(resume?.industry?{
      money:!!resume.industry.money,labour:!!resume.industry.labour,family:!!resume.industry.family,
      property:!!resume.industry.property,...input
    }:input);
    if(resume!==null && (!resume?.industry || resume.next!==resume.industry.registry?.floor+1 ||
        resume.next<1 || !Number.isSafeInteger(resume.next))) throw new Error("Invalid checkpoint");
    const mode=options.ask===null?"macro":options.intervene?"delay":"inspect";
    return Solver.run(world,{until,resume,mode,dry:options.dry,change:options.change,
      demand:options.demand,industry:Industry.create(options)});
  }

  function annual(series) {
    if(series.length!==372) throw new Error("Expected a complete run");
    const rows=[];
    for (let k=0;k<31;k++) {
      const months=series.slice(k*12,k*12+12);
      const year=1911+k;
      if(months.some((r,i)=>r.year!==year||r.month!==i+1)) throw new Error("Broken calendar");
      const total=fn=>months.reduce((a,r)=>a+fn(r),0);
      const last=months.at(-1).industry;
      const finance={};
      if(last.money) {
        const flows=["wages","dividends","saved","withdrawn","spent","houseService","consumerCredit",
          "projectCredit","principal","interest","defaults","returned","desiredValue","orderValue","surplus"];
        for(const key of flows) finance[key]=total(r=>r.industry.money[key]);
        for(const key of ["household","deposits","bankCash","equity","debt","houseDebt"])
          finance[key]=last.money[key];
        finance.wants=total(r=>r.industry.money.desired[4]);
        finance.orders=total(r=>r.industry.money.orders[4]);
        finance.bought=total(r=>r.industry.money.bought[4]);
      }
      const jobs={};
      if(last.labour) {
        for(const key of ["population","travelling","workforce","employed","unemployed","vacancies","longTerm","migrants"])
          jobs[key]=last.labour[key];
        for(const key of ["hired","laidOff","changed","departed","arrived","placed","stale","fares","payroll"])
          jobs[key]=total(r=>r.industry.labour[key]);
        jobs.joblessRate=100*jobs.unemployed/jobs.workforce;
        jobs.groups=last.labour.groups.map((g,j)=>({...g,
          income:total(r=>r.industry.labour.groups[j].income),
          spent:total(r=>r.industry.labour.groups[j].spent)}));
      }
      if(last.family) {
        const f=last.family;
        for(const key of ["young","adults","older","unfit","pantry","shortPeople","chronic","broke","longPoor","casual","gardeners"])
          jobs[key]=f[key];
        for(const key of ["births","deaths","matured","retired","kept","eaten","minimum","missing","spoiled","received","earned","bought"])
          jobs[key==="bought"?"grainBought":key]=total(r=>r.industry.family[key]);
        jobs.opening=months[0].industry.family.opening;
        jobs.openingFood=months[0].industry.family.openingFood;
        jobs.natural=jobs.births-jobs.deaths;
        jobs.gapRate=jobs.minimum?100*jobs.missing/jobs.minimum:0;
      }
      if(last.property) {
        for(const key of ["estates","divisions","custody","passedCash","passedDeposits","passedDebt","repassedDebt","passedLand",
          "handovers","buyouts","unfunded","compensation","ownerIncome","successorIncome","inheritedPaid","inheritedLost"])
          jobs[key]=total(r=>r.industry.property[key]);
        for(const key of ["continued","shared","blocked","inheritedBalance"]) jobs[key]=last.property[key];
      }
      rows.push({year,...jobs,...finance,steel:total(r=>r.output[3]),machines:total(r=>r.output[4]),
        shortage:total(r=>r.short[4]),investment:total(r=>r.industry.invested),
        mills:last.capacity[3]-last.removed[3],works:last.capacity[4]-last.removed[4],
        active:last.active,profit:total(r=>r.industry.profit)});
    }
    return rows;
  }
  // Score only after the run. The old stock ceiling is invalid once
  // construction, research and changes in plant capacity enter the ledger.
  function compare(output,baseline,observations) {
    const rows=annual(output.series), base=baseline.rows;
    if(observations.worldSource!=="SRC-IISI-1983" || observations.columns[1]!=="worldCrudeSteelMt" ||
      observations.rows.length!==31 || base.length!==31 || rows[0].steel<=0)
      throw new Error("Unmatched reference");
    for(const [i,row] of rows.entries()) {
      const [year,value]=observations.rows[i];
      if(year!==row.year || base[i].year!==year || !(value>0)) throw new Error("Mismatched year");
      row.observed=100*value/observations.rows[0][1];
      row.model=100*row.steel/rows[0].steel;
      row.fixed=100*base[i].steelKg/base[0].steelKg;
      row.flat=100;
    }
    const fixed=rows.map(r=>({...r,model:r.fixed}));
    return {rows,score:Control.score(rows,1912,1941),fixed:Control.score(fixed,1912,1941),
      episode:Control.episode(rows),events:output.series.flatMap(r=>r.industry.events)};
  }
  return Object.freeze({run,annual,compare,config,defaults});
})(...(typeof module!=="undefined" && module.exports ?
  [require("../transitions/horizon"),require("./industry"),require("../control/control")] :
  [Horizon,Industry,HistoricalControl]));
if(typeof module!=="undefined" && module.exports) module.exports=Simulator;
