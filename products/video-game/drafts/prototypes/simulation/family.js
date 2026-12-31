"use strict";
// Calendar-year cohorts, integer people, kg of grain and the same money
// as Circuit. Every parameter is a test assumption for world-demo-01.
const Family=(()=>{
  const sum=(xs,fn)=>xs.reduce((a,x)=>a+fn(x),0);
  const nat=x=>Number.isSafeInteger(x) && x>=0;
  const requireBalance=ok=>{if(!ok) throw new Error("Unbalanced family account");};
  const bands=[[0,1,90],[1,17,9],[17,61,10],[61,81,65]];
  function count(a,start=0,end=a.length) {
    let n=0;
    for(let i=start;i<end;i++) n+=a[i];
    return n;
  }
  function seed(h,i) {
    const age=Array(81).fill(0);
    // At the January boundary no one belongs to this year's birth class yet.
    for(const [lo,hi,total] of [[1,17,90],[17,61,168],[61,81,42]])
      for(let j=0;j<total;j++) age[lo+(j+i)%(hi-lo)]++;
    h.kin={age,size:300,crew:100,strain:0,pantry:0,plot:[0,0,0],
      expected:Array(9).fill(count(age,19,41)),birthRemainder:i*137%12000,
      deathRemainder:bands.map((_,k)=>(i*613+k*2983)%12000),
      cursor:bands.map((_,k)=>i+k),distinct:0,unmoved:null};
  }
  function ageOneYear(a) {
    a[79]+=a[80];
    a.pop();
    a.unshift(0);
  }
  // With annual age bins the first complete working year follows the
  // sixteenth birthday. This year's newborns never supply labour.
  function census(k,t,options) {
    const age=k.age;
    const flow={opening:k.size,births:0,deaths:0,matured:0,retired:0};
    if(options.property) flow.losses=[];
    if(t && t%12===0) {
      flow.matured=age[16];
      flow.retired=age[60];
      ageOneYear(age);
      if(k.unmoved) ageOneYear(k.unmoved);
    }
    for(let b=0;b<bands.length;b++) {
      const [lo,hi,rate]=bands[b];
      const n=count(age,lo,hi);
      k.deathRemainder[b]+=n*(rate+3*k.strain);
      let losses=Math.min(n,Math.floor(k.deathRemainder[b]/12000));
      k.deathRemainder[b]%=12000;
      flow.deaths+=losses;
      // Rotate the sampling position within each age band.
      while(losses>0) {
        const j=lo+(k.cursor[b]++%(hi-lo));
        if(!age[j]) continue;
        if(k.unmoved?.[j]) k.unmoved[j]--;
        flow.losses?.push(j);
        age[j]--;
        losses--;
      }
    }
    const due=k.expected[t%9];
    k.expected[t%9]=Math.floor(count(age,19,41)*(24-k.strain)/24);
    k.birthRemainder+=due*options.fertility;
    flow.births=Math.floor(k.birthRemainder/12000);
    k.birthRemainder%=12000;
    age[0]+=flow.births;
    if(k.unmoved) k.unmoved[0]+=flow.births;
    k.size+=flow.births-flow.deaths;
    const young=count(age,0,17), adults=count(age,17,61), older=k.size-young-adults;
    const fit=adults-Math.floor(adults*k.strain/24);
    k.crew=Math.floor(fit*3/5);
    return {...flow,young,adults,older,unfit:adults-fit,helpers:fit-k.crew};
  }
  function move(h) {
    const k=h.kin;
    k.distinct+=k.unmoved?count(k.unmoved):k.size;
    k.unmoved=Array(81).fill(0);
    // Stored grain moves with the group. Work on the old plot is lost.
    k.plot.fill(0);
  }
  function check(h) {
    const k=h.kin;
    requireBalance(k && k.age.length===81 && k.age.every(nat) && count(k.age)===k.size &&
      [k.pantry,k.strain,k.crew,k.distinct,k.birthRemainder].every(nat) &&
      k.strain<=12 && k.crew<=count(k.age,17,61) && k.birthRemainder<12000 &&
      k.expected.length===9 && k.expected.every(nat) && k.plot.length===3 && k.plot.every(nat) &&
      k.deathRemainder.length===4 && k.deathRemainder.every(v=>nat(v)&&v<12000) &&
      k.cursor.length===4 && k.cursor.every(nat) &&
      (h.moves?k.unmoved?.length===81 && k.unmoved.every((v,i)=>nat(v)&&v<=k.age[i]):k.unmoved===null));
  }
  const fields=["opening","births","deaths","matured","retired","young","adults","older","unfit",
    "openingFood","kept","bought","eaten","minimum","missing","spoiled","received","given","earned","paid",
    "casual","gardeners","foodIn","foodOut","pantry","shortPeople","chronic","broke","longPoor","cropLimit"];
  const blank=()=>Object.fromEntries(fields.map(key=>[key,0]));
  const beforeMove=["opening","births","deaths","matured","retired","openingFood","spoiled"];
  const add=(a,x)=>{for(const key of fields) a[key]+=x[key];};
  const longSearch=h=>h.role==="worker" && !h.job && h.spell>=6;
  function create(state,people,options,divide) {
    if(!state.family) {
      if(state.total!==null) throw new Error("Missing family checkpoint");
      people.forEach(seed);
      state.family={population:people.length*300,food:0};
    }
    let month, rows, local;
    function verify() {
      people.forEach(check);
      requireBalance(sum(people,h=>h.kin.size)===state.family.population &&
        sum(people,h=>h.kin.pantry)===state.family.food);
    }
    function start(t) {
      month=t;
      local={};
      rows=new Map();
      const days=new Date(Date.UTC(1911,t+1,0)).getUTCDate();
      for(const h of people) {
        const k=h.kin;
        const row={...blank(),...census(k,t,options),origin:h.site,openingFood:k.pantry};
        row.spoiled=Math.floor(k.pantry/100);
        k.pantry-=row.spoiled;
        row.minimum=Math.ceil(days*(4*row.young+6*row.adults+5*row.older)/10);
        row.goal=row.minimum;
        rows.set(h,row);
      }
    }
    // Neighbours with spare cash buy services from another adult in a
    // jobless household. Payment becomes spendable on the following tick.
    function services(group) {
      if(!options.oddJobs) return;
      const earners=[], buyers=[];
      for(const h of group) {
        const r=rows.get(h);
        if(h.role==="worker" && !h.job && h.spell>=3) {
          r.offered=Math.floor(r.helpers/2);
          if(r.offered) earners.push(h);
        } else {
          r.budget=Math.floor(Math.max(0,h.cash-h.income-4*r.minimum)/10);
          if(r.budget) buyers.push(h);
        }
      }
      const places=Math.min(sum(earners,h=>rows.get(h).offered),
        Math.floor(sum(buyers,h=>rows.get(h).budget)/100));
      divide(places*100,buyers,h=>rows.get(h).budget,(h,q)=>{
        h.cash-=q;
        rows.get(h).paid=q;
      });
      divide(places,earners,h=>rows.get(h).offered,(h,q)=>{
        const r=rows.get(h);
        r.casual=q;
        r.earned=100*q;
        h.cash+=r.earned;
        h.income+=r.earned;
      });
    }
    // One finite grain potential. Home retention is removed before the
    // market supply loop. The crop is net of seed and comes from past work.
    function prepare(n,group,limit) {
      services(group);
      const summer=[1,1,1,2,2,3,4,5,6,5,2,1][(month+(n.xy[1]<0?6:0))%12];
      for(const h of group) {
        const r=rows.get(h), k=h.kin;
        const free=r.helpers-r.casual;
        const spare=h.role==="worker" && !h.job?k.crew:0;
        r.gardeners=options.plots && n.supply[0]>0?
          Math.floor(free/2)+(h.role==="farmer"?k.crew:Math.floor(spare*(longSearch(h)?0.8:0.35))):0;
        if(h.land!==undefined) r.gardeners=Math.min(r.gardeners,h.land);
        const mature=k.plot.shift();
        k.plot.push(r.gardeners);
        r.claim=mature*summer*14;
      }
      const kept=Math.min(Math.floor(limit*.45),sum(group,h=>rows.get(h).claim));
      divide(kept,group,h=>rows.get(h).claim,(h,q)=>{
        rows.get(h).kept=q;
        h.kin.pantry+=q;
      });
      local[n.id]=blank();
      local[n.id].cropLimit=limit;
      return kept;
    }
    function order(h,want) {
      const r=rows.get(h);
      r.goal=Math.max(r.minimum,want);
      return Math.max(0,r.goal-h.kin.pantry);
    }
    function purchase(h,amount) {
      rows.get(h).bought+=amount;
      h.kin.pantry+=amount;
    }
    function share(group) {
      const spare=h=>Math.max(0,h.kin.pantry-2*rows.get(h).minimum);
      const need=h=>Math.max(0,rows.get(h).minimum-h.kin.pantry);
      const quantity=Math.min(sum(group,spare),sum(group,need));
      divide(quantity,group,spare,(h,q)=>{
        h.kin.pantry-=q;
        rows.get(h).given=q;
      });
      divide(quantity,group,need,(h,q)=>{
        h.kin.pantry+=q;
        rows.get(h).received=q;
      });
    }
    function finish(nodes,residents) {
      if(options.aid) for(const n of nodes) share(residents(n.id));
      const result=blank();
      result.transit=blank();
      result.trace=[];
      for(const h of people) {
        const k=h.kin,r=rows.get(h);
        // Keep a reserve up to one minimum basket before discretionary use.
        r.eaten=Math.min(k.pantry,Math.max(r.minimum,Math.min(r.goal,k.pantry-r.minimum)));
        r.missing=Math.max(0,r.minimum-r.eaten);
        k.pantry-=r.eaten;
        r.pantry=k.pantry;
        k.strain=Math.min(12,Math.max(0,k.strain+(r.missing*10>r.minimum?1:-1)));
        if(r.missing) r.shortPeople=k.size;
        if(k.strain>=6) r.chronic=k.size;
        if(longSearch(h) && h.site) {
          if(!h.cash && !h.deposit) r.broke=k.crew;
          if(r.missing) r.longPoor=k.crew;
        }
        requireBalance(r.openingFood+r.kept+r.bought+r.received===
          r.eaten+r.pantry+r.spoiled+r.given);
        const start=r.origin?local[r.origin]:result.transit;
        const end=h.site?local[h.site]:result.transit;
        add(end,r);
        if(start!==end) {
          for(const key of beforeMove) {
            start[key]+=r[key];
            end[key]-=r[key];
          }
          const carried=r.openingFood-r.spoiled;
          start.foodOut+=carried;
          end.foodIn+=carried;
        }
        // One fixed diagnostic sample per origin. No household log in saves.
        if(h.key.endsWith("/worker/1")) result.trace.push({key:h.key,site:h.site,job:h.job,
          people:k.size,crew:k.crew,spell:h.spell,cash:h.cash,savings:h.deposit,debt:h.loan?.left??0,
          income:h.income,earned:r.earned,kept:r.kept,received:r.received,bought:r.bought,
          openingFood:r.openingFood,spoiled:r.spoiled,given:r.given,eaten:r.eaten,
          pantry:k.pantry,minimum:r.minimum,missing:r.missing,strain:k.strain});
      }
      add(result,result.transit);
      for(const n of nodes) {
        const r=local[n.id];
        requireBalance(r.given===r.received && r.paid===r.earned && r.kept<=r.cropLimit);
        add(result,r);
      }
      requireBalance(result.opening===state.family.population && result.openingFood===state.family.food &&
        result.foodIn===result.foodOut);
      state.family.population=result.opening+result.births-result.deaths;
      state.family.food=result.pantry;
      return result;
    }
    return {start,move,verify,prepare,order,purchase,finish,losses:h=>rows.get(h).losses,report:id=>local[id]};
  }
  return Object.freeze({create});
})();
if(typeof module!=="undefined" && module.exports) module.exports=Family;
