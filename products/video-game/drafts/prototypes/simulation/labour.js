"use strict";
// A stable lineage starts with 100 households. In the fixed #43
// control it keeps its original headcount and earning capacity.
const Labour = (Family=>{
  const families=100, persons=3*families, productivity=1000;
  const headcount=h=>h.kin?.size??persons;
  const labour=h=>h.kin?.crew??families;
  const capacityOf=f=>(f.hands??(f.staff*families))*(productivity/families);
  const roles=["worker","farmer","clerk","entrepreneur","owner"];
  const sum=(xs,fn)=>xs.reduce((a,x)=>a+fn(x),0);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const valid=x=>Number.isSafeInteger(x)&&x>=0;
  function verify(ok) {
    if(!ok) throw new Error("Unbalanced labour market");
  }
  // Weighted integer allocation by cumulative quota. Never lose a unit
  // on rounding and never allocate a unit to a zero-weight row.
  function divide(amount,rows,weight,assign) {
    const total=sum(rows,weight);
    if(!amount) return;
    verify(total>0 && valid(amount));
    let part=0, paid=0;
    for(const row of rows) {
      part+=weight(row);
      const next=Math.floor(amount*part/total);
      if(next>paid) assign(row,next-paid);
      paid=next;
    }
    verify(paid===amount);
  }
  function seed(state,nodes,options) {
    const sites={}, homes={};
    for(const n of nodes) {
      const base=state.money.homes[n.id];
      const count=Math.max(8,Math.round(n.demand[0]*2));
      const counts=[Math.round(count*.4),0,Math.max(1,Math.round(count*.12)),
        Math.max(1,Math.round(count*.06)),Math.max(1,Math.round(count*.05))];
      counts[1]=count-sum(counts,x=>x);
      const group=[];
      for(let r=0;r<roles.length;r++) for(let i=0;i<counts[r];i++) {
        const key=n.id+"/"+roles[r]+"/"+(i+1);
        const h={key,role:roles[r],site:n.id,job:null,trip:null,spell:0,
          cash:0,deposit:0,loan:null,ban:0,income:0};
        homes[key]=h;
        group.push(h);
      }
      divide(base.cash,group,h=>[3,4,5,9,12][roles.indexOf(h.role)],(h,q)=>h.cash=q);
      sites[n.id]={count,capacity:count+Math.floor(count*options.housing/100),
        weight:base.weight,baskets:sum(group,appetite),workers:counts[0],
        bid:100,turnover:null,loads:0,sharePay:12000};
    }
    state.money.homes=homes;
    state.labour={sites,notices:[],count:Object.keys(homes).length};
  }
  function appetite(h) {
    return {worker:1,farmer:6,clerk:2,entrepreneur:12,owner:4}[h.role];
  }
  function create(state,nodes,lanes,options,note,price) {
    if(!state.labour) {
      if(state.total!==null) throw new Error("Missing workforce");
      seed(state,nodes,options);
    }
    const ledger=state.labour, sites=ledger.sites, homes=state.money.homes;
    const people=Object.values(homes);
    const family=options.family?Family.create(state,people,options,divide):null;
    const routes=new Map(lanes.map(l=>[l.id,l]));
    const inbound=new Map(nodes.map(n=>[n.id,[]]));
    for(const lane of lanes) if(lane.capacity>0 && lane.mode!=="air") inbound.get(lane.end).push(lane);
    const around=id=>inbound.get(id);
    const residents={}, jobs=new Map(), available={}, inbox={};
    let t, stats, bySite, arrivals;
    const requested={};
    function check() {
      family?.verify();
      const beds={},staff={},hands={};
      for(const n of nodes) beds[n.id]=0;
      for(const ad of ledger.notices) verify(routes.has(ad.route) && valid(ad.sent) &&
        valid(ad.due) && ad.sent<ad.due && ad.due>(t??-1) && valid(ad.slots) && ad.slots>0 && valid(ad.wage));
      verify(ledger.count===people.length && sum(nodes,n=>sites[n.id].count)===ledger.count);
      for(const h of people) {
        verify(homes[h.key]===h && roles.includes(h.role) && h.key.split("/")[1]===h.role &&
          valid(h.spell) && valid(h.moves??0));
        if(h.trip) {
          const leg=routes.get(h.trip.route);
          verify(h.site===null && !h.job && h.role==="worker" && leg &&
            leg.start===h.trip.from && leg.end===h.trip.to && h.trip.sent<h.trip.due &&
            valid(h.trip.due) && h.trip.due>(t??-1) && h.moves>0);
          verify(h.trip.notice<h.trip.sent && h.trip.sent>=0);
          beds[h.trip.to]++;
        } else {
          verify(Object.hasOwn(sites,h.site));
          beds[h.site]++;
        }
        if(h.job) verify(h.role==="worker" && !h.spell && (h.job==="trade" || h.job.startsWith("I")));
        if(h.job?.startsWith("I")) {
          const f=state.firms[h.job];
          staff[h.job]=(staff[h.job]??0)+1;
          hands[h.job]=(hands[h.job]??0)+labour(h);
          verify(f && !f.closed && f.site===h.site && h.role==="worker" && !h.spell);
        }
      }
      for(const n of nodes) verify(beds[n.id]<=sites[n.id].capacity);
      for(const f of Object.values(state.firms)) {
        verify((staff[f.id]??0)===(f.staff??0));
        if(family) verify((hands[f.id]??0)===(f.hands??0));
      }
    }
    function start(month) {
      t=month;
      family?.start(t);
      stats={population:sum(people,headcount),travelling:0,travelCash:0,travelSavings:0,travelDebt:0,migrants:0,employed:0,unemployed:0,
        workforce:0,vacancies:0,hired:0,changed:0,laidOff:0,departed:0,arrived:0,fares:0,
        stale:0,placed:0,longTerm:0,blocked:0,payroll:0,staffed:[0,0,0,0,0]};
      if(family) stats.arrivalSeekers=0;
      bySite={};
      arrivals=new Set();
      jobs.clear();
      for(const n of nodes) {
        residents[n.id]=[];
        requested[n.id]={kg:0,remaining:0};
        available[n.id]=sites[n.id].capacity;
        inbox[n.id]=[];
        bySite[n.id]={population:0,employed:0,unemployed:0,vacancies:0,
          hired:0,changed:0,laidOff:0,departed:0,arrived:0,fares:0,bid:sites[n.id].bid,payroll:0};
      }
      for(const h of people) {
        if(h.trip && h.trip.due===t) {
          const {from,to,route}=h.trip;
          h.site=to;
          arrivals.add(h.key);
          h.trip=null;
          if(family) stats.arrivalSeekers+=labour(h);
          stats.arrived+=headcount(h);
          bySite[to].arrived+=headcount(h);
          note(to,"arrival",{key:h.key,from,route,people:headcount(h)});
        }
        available[h.trip?.to??h.site]--;
        if(h.site) residents[h.site].push(h);
      }
      for(const ad of ledger.notices) if(ad.due===t && options.read) {
        const lane=routes.get(ad.route);
        inbox[lane.start].push(ad);
      }
      ledger.notices=ledger.notices.filter(ad=>ad.due>t);
    }
    function release(h) {
      if(!h.job) return;
      h.previous=h.job;
      bySite[h.site].laidOff+=labour(h);
      stats.laidOff+=labour(h);
      h.job=null;
    }
    // A staffed plant buys labour before it can produce. Demand responds
    // to the last price and actual losses. Offers are capped by current cash.
    function minimum(h,cost) {
      return Math.ceil(cost*Math.max(10,20-2*h.spell)/100);
    }
    function match(n,firms) {
      const site=sites[n.id], log=bySite[n.id];
      const workers=residents[n.id].filter(h=>h.role==="worker");
      for(const h of workers) if(!labour(h)) release(h);
      const offers=firms.map(f=>{
        const load=clamp(.45+n.price[f.g]/250-.08*Math.min(5,f.loss),.2,1);
        const wage=Math.max(1,Math.round((f.g===3?14500:16500)*site.bid*options.wage/10000));
        const needed=Math.ceil(f.size*load/productivity);
        const slots=clamp(Math.floor((f.cash-f.arrears-f.size*4)/wage),0,needed);
        return {id:f.id,f,wage,slots};
      });
      // Local handling and workshops also use wage labour. Their openings
      // depend on last month's real sales, and earnings on current turnover.
      const share=site.turnover===null?1:site.turnover;
      const local=Math.floor(site.workers*.45*share);
      const docks=Math.ceil(Math.max(0,site.loads-site.count*20000)/300000);
      const quote=clamp(site.sharePay,7000,22000);
      offers.push({id:"trade",wage:quote,slots:local+docks});
      offers.sort((a,b)=>b.wage-a.wage);
      const free=new Set(workers);
      // Fixed pay must cover part of the local food and fuel basket.
      // A lengthy search lowers the reservation wage. Bonuses are uncertain.
      const cost=Math.ceil(30000*(n.demand[0]*price(n,0)+n.demand[1]*price(n,1))/site.count);
      log.basket=cost;
      const accepts=(h,offer)=>offer.wage>=minimum(h,cost);
      let vacant=0, high=0;
      for(const offer of offers) {
        const candidates=[...free].filter(h=>labour(h) && accepts(h,offer))
          .sort((a,b)=>Number(b.job===offer.id)-Number(a.job===offer.id) || b.spell-a.spell);
        const crew=[];
        let hands=0;
        for(const h of candidates) {
          if(crew.length>=offer.slots) break;
          const f=offer.f;
          const next=hands+labour(h);
          if(f && Math.ceil(next*offer.wage/families)>f.cash-f.arrears-f.size*4) continue;
          hands=next;
          crew.push(h);
        }
        for(const h of crew) {
          free.delete(h);
          if(h.job!==offer.id) {
            if(h.job) {
              log.changed+=labour(h);
              stats.changed+=labour(h);
            } else {
              log.hired+=labour(h);
              stats.hired+=labour(h);
            }
            h.job=offer.id;
          }
          h.spell=0;
        }
        vacant+=offer.slots-crew.length;
        if(offer.slots>crew.length) high=Math.max(high,offer.wage);
        if(!offer.f) {
          log.handlers=sum(crew.slice(local),labour);
          requested[n.id].remaining=site.count*20000+log.handlers*3000;
          continue;
        }
        const f=offer.f;
        jobs.set(f.id,crew);
        f.staff=crew.length;
        f.wanted=offer.slots;
        f.bid=offer.wage;
        if(family) f.hands=hands;
        f.payroll=Math.ceil(hands*f.bid/families);
        log.payroll+=f.payroll;
        stats.payroll+=f.payroll;
      }
      const released=new Map();
      for(const h of free) {
        if(h.job) released.set(h.job,(released.get(h.job)??0)+labour(h));
        release(h);
        if(labour(h)) h.spell++;
      }
      for(const [id,workers] of released) {
        if(id!=="trade") note(n.id,"layoff",{id,workers});
      }
      for(const h of workers) if(arrivals.has(h.key)) {
        if(h.job) stats.placed+=labour(h);
        else stats.stale+=labour(h);
        note(n.id,h.job?"placed":"miss",{key:h.key,work:h.job});
      }
      log.vacancies=vacant*families;
      stats.vacancies+=log.vacancies;
      site.bid=clamp(site.bid+(vacant?5:free.size?-3:0),75,160);
      if(options.migration && vacant) for(const lane of around(n.id)) {
        // A vacancy notice travels back along a connection. It is not a
        // reservation and may be obsolete by the time the family arrives.
        ledger.notices.push({route:lane.id,sent:t,due:t+options.delay+Math.ceil(lane.days/30)-1,
          wage:high,slots:vacant});
      }
    }
    // Previous requests inform hiring. A queue of goods cannot hire
    // a crew retroactively on the same tick.
    function handle(n,q) {
      if(q<=0) return q;
      const a=requested[n.id];
      a.kg+=q;
      const take=Math.min(q,a.remaining);
      a.remaining-=take;
      return take;
    }
    function capacity(f,rate) {
      const staffed=Math.min(rate,capacityOf(f));
      stats.staffed[f.g]+=staffed;
      return staffed;
    }
    function close(f) {
      const crew=jobs.get(f.id)??[];
      for(const h of crew) release(h);
      if(crew.length) note(f.site,"layoff",{id:f.id,workers:sum(crew,labour)});
      f.staff=0;
      if(family) f.hands=0;
      jobs.delete(f.id);
    }
    // Migration takes place after local hiring. Destination housing is
    // reserved at purchase. The worker cannot take a second route in transit.
    function move(payFare) {
      if(!options.migration) return;
      for(const n of nodes) {
        const ads=inbox[n.id].sort((a,b)=>b.wage-a.wage);
        const idle=residents[n.id].filter(h=>h.role==="worker" && !h.job && labour(h) && h.spell>=options.search);
        idle.sort((a,b)=>b.spell-a.spell);
        for(const ad of ads) {
          if(!idle.length) break;
          const lane=routes.get(ad.route), to=lane.end;
          if(!lane.season[t%12] || (!options.crossBorder && lane.a.area!==lane.b.area)) continue;
          const fare=Math.ceil((1500+lane.km)*options.fare/100);
          if(fare>=ad.wage*3) continue;
          const index=idle.findIndex(h=>ad.wage-Math.ceil(fare/3)>=minimum(h,bySite[n.id].basket) &&
            h.cash-h.income+Math.min(h.deposit,state.money.bank.cash)>=fare);
          if(available[to]<=0 || index<0) {stats.blocked+=labour(idle[0]);continue;}
          const [h]=idle.splice(index,1);
          payFare(h,fare);
          family?.move(h);
          const due=t+Math.max(1,Math.ceil(lane.days/30));
          h.moves=(h.moves??0)+1;
          h.trip={route:lane.id,from:n.id,to,sent:t,due,notice:ad.sent};
          h.site=null;
          available[to]--;
          available[n.id]++;
          stats.fares+=fare;
          stats.departed+=headcount(h);
          bySite[n.id].departed+=headcount(h);
          bySite[n.id].fares+=fare;
          note(n.id,"depart",{key:h.key,to,route:lane.id,people:headcount(h),notice:ad.sent,
            due,fare,offer:ad.wage,spell:h.spell,previous:h.previous??null});
        }
        residents[n.id]=residents[n.id].filter(h=>h.site!==null);
      }
    }
    function pay(id,amount,kind,firm,credit) {
      if(!amount) return;
      const group=residents[id];
      if(firm && kind==="wages") {
        divide(amount,jobs.get(firm.id),labour,credit);
        return;
      }
      if(kind==="dividends") {
        // Local operating profits belong to entrepreneurs. A portfolio
        // is held by capital owners. Neither is counted as a wage.
        const role=firm?"entrepreneur":"owner";
        divide(amount,group,h=>Number(h.role===role),credit);
        return;
      }
      // Self-employed producers, service clerks and hired handlers share
      // cooperative receipts. Jobseekers have no claim on this payroll.
      divide(amount,group,h=>labour(h)*(h.role==="farmer"?2:h.role==="clerk"?3:h.job==="trade"?2:0),credit);
    }
    function baskets(n,wish) {
      const group=residents[n.id], site=sites[n.id];
      const result=group.map(h=>({h,wish:[0,0,0,0,0]}));
      for(let g=0;g<5;g++) {
        if(!wish[g]) continue;
        const weight=x=>(g===4?appetite(x.h):1)*headcount(x.h);
        const demand=Math.round(wish[g]*sum(result,weight)/((g===4?site.baskets:site.count)*persons));
        divide(demand,result,weight,(x,q)=>{x.wish[g]=q;});
      }
      if(family) for(const x of result) x.wish[0]=family.order(x.h,x.wish[0]);
      return result;
    }
    // A site may plan one recruiting round beyond its available crews.
    function room(id) {
      const spare=residents[id].filter(h=>h.role==="worker" && (!h.job || h.job==="trade"));
      return sum(spare,labour)*(productivity/families)+
        Number(options.migration && available[id]>0 && around(id).length>0)*productivity;
    }
    function finish(sales) {
      const groups=roles.map(role=>({role,population:0,earners:0,income:0,spent:0,
        cash:0,deposits:0,debt:0,unemployed:0}));
      for(const h of people) {
        const g=groups[roles.indexOf(h.role)], row=bySite[h.site];
        g.population+=headcount(h);
        g.income+=h.income;
        g.spent+=sales(h);
        g.cash+=h.cash;
        g.deposits+=h.deposit;
        g.debt+=h.loan?.left??0;
        if(h.moves) stats.migrants+=h.kin?.distinct??persons;
        if(!row) {
          stats.travelling+=headcount(h);
          stats.travelCash+=h.cash;
          stats.travelSavings+=h.deposit;
          stats.travelDebt+=h.loan?.left??0;
          continue;
        }
        row.population+=headcount(h);
        if(h.role==="owner") continue;
        stats.workforce+=labour(h);
        if(h.role==="worker" && !h.job) {
          g.unemployed+=labour(h);
          stats.unemployed+=labour(h);
          row.unemployed+=labour(h);
          if(h.spell>=6) stats.longTerm+=labour(h);
        } else {
          g.earners+=labour(h);
          stats.employed+=labour(h);
          row.employed+=labour(h);
        }
      }
      for(const n of nodes) {
        const log=bySite[n.id];
        const trade=sum(residents[n.id],sales);
        sites[n.id].loads=requested[n.id].kg;
        const handlers=residents[n.id].filter(h=>h.job==="trade");
        if(handlers.length) sites[n.id].sharePay=Math.floor(sum(handlers,h=>h.income)/handlers.length);
        sites[n.id].turnover=clamp(trade/(sites[n.id].count*60000),0,1.3);
        log.workforce=log.employed+log.unemployed;
      }
      verify(stats.workforce===stats.employed+stats.unemployed);
      verify(stats.workforce===sum(people,h=>h.site && h.role!=="owner"?labour(h):0));
      verify(stats.fares===sum(nodes,n=>bySite[n.id].fares));
      verify(stats.population===sum(nodes,n=>bySite[n.id].population)+stats.travelling);
      verify(stats.placed+stats.stale===(family?stats.arrivalSeekers:stats.arrived/3));
      stats.offMarket=stats.population-stats.workforce;
      stats.groups=groups;
      return stats;
    }
    return {start,match,move,pay,handle,capacity,close,baskets,check,room,finish,
      family,limit:(f,days)=>days*capacityOf(f),
      residents:id=>residents[id],report:id=>bySite[id],
      weight:id=>sites[id].weight, saving:h=>family && h.role==="worker" && !h.job && h.spell>=3?0:Math.min(100,Math.round(options.saving*
        [0.5,0.8,1,1.5,2][roles.indexOf(h.role)]))};
  }
  return Object.freeze({create,divide,roles:Object.freeze(roles)});
})(typeof module!=="undefined" && module.exports?require("./family"):Family);
if(typeof module!=="undefined" && module.exports) module.exports=Labour;
