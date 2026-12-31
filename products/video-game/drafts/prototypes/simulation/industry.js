"use strict";
// This extension owns investment decisions, not a second production loop.
// Supply, shipments, production and monthly mass checks remain in Horizon.
const Industry = ((Ledger,Growth,Proposals,Access,Discovery,Methods,Diffusion,Accounts,Signals,Risk,Circuit)=>{
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const goods=[3,4], name=g=>g===3?"mill":"works";
  const zeros=()=>[0,0,0,0,0];
  const recipe=g=>g===3?[0,.75,1.3,0,0]:[0,.18,0,1.2,0];
  const unit=500; // increment in kg/day
  const working=250000;
  function site(n,money) {
    const lots={};
    for(const g of goods) lots[g]=n.stock[g]?[{id:null,kg:n.stock[g],cost:0}]:[];
    const size=sum(n.plants.map(p=>Math.round(p.rate*1000)));
    return {cash:money,lots,job:null,lab:null,skill:false,heard:false,shifts:false,dealer:false,receivable:0,
      slots:size+4000,signals:{3:[],4:[]},counts:{},cooldown:0};
  }
  function create(options) {
    let ids,state,nodes,book,bus,circuit,t,post,stats,events;
    const active=n=>Object.values(state.firms).filter(f=>!f.closed && f.site===n.id);
    const note=(site,type,extra={})=>events.push({t,site,type,...extra});
    function issue(n,g,size,cash) {
      const row=ids.issue({kind:name(g),place:n.id,owner:n.id+"/"+state.serial++,
        name:name(g)+" "+n.id,size},t);
      const f={id:row.id,site:n.id,g,size,cash,closed:false,load:0,loss:0,unpaid:0,arrears:0,
        retained:0,profit:0,upgrades:0};
      state.firms[row.id]=f;
      return f;
    }
    function init(list,lanes,start,save) {
      nodes=list;
      t=start;
      if(start>0 && !save) throw new Error("Missing investment state");
      if(save) {
        const {registry,signals,...rest}=structuredClone(save);
        ids=Ledger.create(registry);
        state=rest;
        for(const f of Object.values(state.firms)) {
          const r=ids.get(f.id);
          if(r.size!==f.size || r.closed!==f.closed || r.place!==f.site || r.kind!==name(f.g))
            throw new Error("Stale plant");
        }
      } else {
        ids=Ledger.create();
        state={sites:{},firms:{},serial:1,clearing:options.money?0:100000000000,total:null,writeOff:0};
        for(const n of nodes) {
          state.sites[n.id]=site(n,options.fund);
          for(const p of n.plants) {
            if(!goods.includes(p.out) || p.inputs.some((v,i)=>v!==recipe(p.out)[i]))
              throw new Error("Unsupported plant recipe");
            const size=Math.round(p.rate*1000);
            issue(n,p.out,size,size*320);
          }
        }
      }
      circuit=options.money?Circuit.create(state,nodes,Accounts.price,options,note,lanes,ids,start):null;
      book=Accounts.create(state,nodes,options.retention,circuit);
      book.check();
      bus=Signals.create(nodes,lanes,options,start,save?.signals,receive);
    }
    function receive(place,from,topic,asOf) {
      const s=state.sites[place];
      if(topic==="method/parts/1") {
        if(!s.heard && !s.skill) {
          s.heard=true;
          note(place,"heard",{from,asOf});
        }
        return;
      }
      const [,g,kg]=topic.split("/"), records=s.signals[g];
      if(records.some(x=>x.asOf===asOf)) return;
      records.push({asOf,kg:Number(kg)});
      if(records.length>3) records.shift();
    }
    function snapshot() {
      return structuredClone({...state,registry:ids.snapshot(),signals:bus.snapshot()});
    }
    function stopJob(n,s,reason) {
      const job=s.job;
      circuit?.cancel(job);
      (job.owner?state.firms[job.owner]:s).cash+=job.escrow;
      note(n.id,"cancel",{g:job.g,reason,escrow:job.escrow});
      s.job=null;
      s.cooldown=t+3;
    }
    function install(n,s) {
      const j=s.job;
      if(!j) return;
      if(j.due!==null) {
        if(t<j.due) return;
        let f;
        if(j.owner) {
          f=state.firms[j.owner];
          if(f.closed || f.g!==j.g || j.escrow!==0) throw new Error("Invalid expansion");
          const row=ids.change(ids.get(f.id),t,"expand",f.size+j.size);
          f.size=row.size;
          f.upgrades++;
        } else {
          f=issue(n,j.g,j.size,j.escrow);
          book.reset(f);
        }
        if(!j.owner) circuit?.property?.issue(f);
        circuit?.commission(j,f);
        note(n.id,j.owner?"expand":"build",{id:f.id,g:j.g,added:j.size,from:j.at});
        stats.added[j.g]+=j.size;
        s.job=null;
        return;
      }
      if(t>=j.expires) return stopJob(n,s,"timeout");
      if(j.material.some((q,g)=>n.stock[g]<q)) return;
      const price=sum(j.material.map((q,g)=>q*Accounts.price(n,g)));
      const wallet=j.owner?state.firms[j.owner]:s;
      if(price>wallet.cash) return stopJob(n,s,"reprice");
      book.pay(wallet,price);
      for(const [g,q] of j.material.entries()) if(q) consume(n,g,q);
      // Labour and equipment are sunk now. New entrants' working capital
      // remains escrowed until commissioning.
      j.escrow-=j.cost;
      state.clearing+=j.cost;
      book.wages(n.id,j.cost);
      j.due=t+(j.owner?3:6)-(s.shifts?1:0);
      stats.invested+=price+j.cost;
      note(n.id,"start",{id:j.owner,g:j.g,due:j.due,cost:price+j.cost,material:j.material});
    }
    function consume(n,g,q) {
      if(n.stock[g]<q) throw new Error("Unfunded physical input");
      post(n,g,-q);
      stats.capital[g]+=q;
    }
    // A matched test of the setting of a parts gauge. The local offset is
    // hidden from the operator. Evidence must survive a different team and lot.
    function pilot(n,s,lab) {
      // The four good pieces from this same trial pass through a handover
      // and an independent outlet. Their steel was already charged once.
      const shifts=Methods.shifts, trade=Methods.consignment;
      const handover=shifts.measure(lab.resume,shifts.local);
      lab.resume+=handover.feedback;
      const passed=Diffusion.localTrial(lab.shifts,handover.pass);
      lab.shifts=passed.streak;
      s.shifts=passed.qualified;
      if(!handover.pass) return;
      const deal=trade.measure(lab.mix,lab.requested,options.pays && state.clearing>=12);
      book.pay(s,trade.cost);
      book.wages(n.id,trade.cost);
      state.clearing-=deal.received;
      s.cash+=deal.received;
      s.receivable+=deal.receivable;
      lab.mix+=deal.feedback;
      const sale=Diffusion.localTrial(lab.sales,deal.pass);
      lab.sales=sale.streak;
      s.dealer=sale.qualified;
      note(n.id,"pilot",{paid:deal.received,unpaid:deal.receivable,unsold:deal.unsold});
    }
    function learn(n,s) {
      if(!s.lab) return;
      if(t>s.lab.expires) {
        s.lab=null;
        s.cooldown=t+3;
        note(n.id,"abandon");
        return;
      }
      const lab=s.lab;
      if(lab.next>t || n.stock[3]<100 || n.stock[1]<20) return;
      const cost=2000+100*Accounts.price(n,3)+20*Accounts.price(n,1);
      if(s.cash<cost+Methods.consignment.cost) return;
      book.pay(s,cost);
      book.wages(n.id,2000);
      consume(n,3,100);
      consume(n,1,20);
      stats.research+=cost;
      const test=Methods.parts, offset=n.id.length%2?test.local:test.peer;
      const sample=test.measure(lab.setting,offset);
      lab.next=t+1;
      if(!lab.known) {
        const corrected=test.measure(lab.setting+sample.feedback,offset);
        const evidence={team:lab.first?"B":"A",batch:t,delta:corrected.good-sample.good};
        const interpret=trial=>trial.delta>0?"adjust":null;
        note(n.id,"test",{team:evidence.team,delta:evidence.delta});
        if(!lab.first) {lab.first=evidence;return;}
        if(!Discovery.reproduce(lab.first,evidence,interpret)) return;
        note(n.id,"discovery");
        lab.known=true;
        lab.setting+=sample.feedback;
        bus.share(n.id,t);
        return;
      }
      // A letter describes a method, never the recipient's calibration.
      const result=Diffusion.localTrial(lab.streak,sample.pass);
      lab.streak=result.streak;
      if(sample.pass) pilot(n,s,lab);
      if(!sample.pass) lab.setting+=sample.feedback;
      note(n.id,"trial",{good:sample.good,streak:result.streak});
      if(result.qualified && lab.streak>=4) {
        s.skill=true;
        s.lab=null;
        note(n.id,"qualified",{shifts:s.shifts,dealer:s.dealer});
      }
    }
    // Every 1,800 equivalent full-load days, one service kit falls due.
    // Deferred work reduces usable capacity, never the registered nameplate.
    function maintain(n,f) {
      f.parts=0;
      const interval=f.size*1800;
      const overdue=Math.floor(f.load/interval);
      if(!overdue) return f.size;
      const parts=Math.ceil(f.size*.15);
      const cost=parts*Accounts.price(n,4)+10*f.size;
      if(!f.arrears && f.cash>=cost) {
        if(n.stock[4]>=parts) {
          book.pay(f,cost);
          book.wages(n.id,10*f.size);
          consume(n,4,parts);
          f.month.overhead+=cost;
          f.load-=interval;
          stats.maintenance+=cost;
          note(n.id,"service",{id:f.id,g:f.g,parts,cost});
          return Math.floor(f.size/2);
        }
        f.parts=parts;
      }
      return Math.floor(f.size*Math.max(0,10-overdue)/10);
    }
    function risk(lane,g,m,q,late) {
      if(!options.risk || !["sea","river"].includes(lane.mode)) return;
      const count=Math.ceil(q/20000);
      // Same ranks as the contact projection. A deferred rank 0 cannot
      // disappear from both bookings. Risk is independent of inspection.
      const lost=Risk.casualties(count,options.risk/1000,options.seed,lane.id+"/"+g,m);
      const loss={normal:0,late:0};
      for(const id of lost) {
        const rank=Number(id.slice(1))-1;
        const kg=Math.floor(q/count)+Number(rank<q%count);
        if(late && rank===0) loss.late+=kg;
        else loss.normal+=kg;
      }
      return loss;
    }
    function open(month,posting,oreIn,lost) {
      t=month;
      post=posting;
      events=[];
      stats={events,lost,added:zeros(),removed:zeros(),capital:zeros(),capacity:zeros(),usable:zeros(),maintenance:0,
        invested:0,research:0,profit:0,receipts:0,sold:zeros(),dividends:0,
        opening:zeros().map((_,g)=>sum(nodes.map(n=>n.stock[g]+n.incoming[g]))+lost[g]),
        inputs:zeros(),consumption:zeros()};
      circuit?.begin(t);
      stats.reports=bus.open(t,oreIn);
      ids.advance(t);
      for(const n of nodes) {
        const s=state.sites[n.id];
        s.gap=zeros();
        for(const g of goods) s.signals[g]=s.signals[g].filter(x=>t-x.asOf<=options.delay+3);
        // Construction can purchase a local producer’s stock before production.
        for(const f of active(n)) book.reset(f);
        install(n,s);
        learn(n,s);
        s.available=[...n.stock];
        // Plants completed this month enter the real recipe loop now.
        circuit?.workforce?.match(n,active(n));
        n.plants=active(n).sort((a,b)=>a.g-b.g).map(f=>{
          book.open(f);
          stats.capacity[f.g]+=f.size;
          const maintained=maintain(n,f);
          const rate=circuit?.workforce?.capacity(f,maintained)??maintained;
          stats.usable[f.g]+=rate;
          return {id:f.id,out:f.g,rate:maintained/1000,inputs:recipe(f.g)};
        });
      }
      circuit?.move();
    }
    function budget(n,plans,days,crop) {
      if(!circuit) return 0;
      const kept=circuit.workforce?.family?.prepare(n,circuit.workforce.residents(n.id),crop)??0;
      n.need=circuit.orders(n,n.need);
      // The input order book excludes plans that cannot meet payroll.
      n.plants.forEach((p,i)=>{
        const slots=circuit.workforce?.limit(state.firms[p.id],days)??Infinity;
        plans[i]=book.affordable(n,p,Math.min(plans[i],slots));
      });
      return kept;
    }
    function procure(n) {
      const {job,lab}=state.sites[n.id];
      for(const f of active(n)) n.need[4]+=f.parts;
      if(job && job.due===null) job.material.forEach((v,g)=>n.need[g]+=v);
      if(lab) {n.need[3]+=100;n.need[1]+=20;}
    }
    function shortage(n,g,q) { state.sites[n.id].gap[g]+=q; }
    function produce(n,p,request,plan) {
      // Only a missing input to a funded machine order is a steel shortage.
      if(p.out===4 && request<plan) {
        const f=state.firms[p.id];
        const unfunded=f.arrears || f.cash<Accounts.bill(n,p,plan);
        if(!unfunded && n.stock[1]>=Math.ceil(.18*plan))
          shortage(n,3,Math.max(0,Math.ceil(1.2*plan)-n.stock[3]));
      }
      const made=book.produce(n,p,request);
      p.inputs.forEach((v,g)=>stats.inputs[g]+=Math.ceil(Math.round(v*1000)*made/1000));
      return made;
    }
    // One finite local workforce, one project at a time. Receipts open a
    // question. Neither those receipts nor estimated gains commit resources.
    function consider(n,s) {
      if(s.job || s.lab || t<s.cooldown || !options.invest) return;
      const all=active(n), free=circuit?.workforce?.room(n.id)??(s.slots-sum(all.map(f=>f.size)));
      const bids=[];
      for(const g of goods) {
        const records=s.signals[g];
        if(records.length<2) continue;
        const hasInput=g===3?s.available[2]+n.stock[2]>0:
          all.some(f=>f.g===3) || s.available[3]+n.stock[3]>0;
        if(!hasInput || !(s.available[1]+n.stock[1])) continue;
        const knowledge={incidents:new Set(records.map(r=>r.asOf)),order:false,
          contacts:new Map([["metal",[n.id]]])};
        const proposal=Proposals.ideas(knowledge,new Set(["fabricate"]))[0];
        if(!proposal) continue;
        const incumbents=all.filter(f=>f.g===g);
        const gap=Math.min(...records.slice(-2).map(r=>r.kg));
        const margin=Accounts.price(n,g)*1000-Accounts.bill(n,{out:g,inputs:recipe(g)},1000);
        const capable=incumbents.some(f=>f.upgrades<2 && f.loss<3);
        if(g===4 && capable && !s.skill && !s.tried && options.research &&
            margin>0 && free>=unit && s.cash>=12000) {
          const needs=s.heard?["bench","operator"]:["bench","operator","reviewer"];
          const roles=["bench","operator"];
          if(free>=2*unit) roles.push("reviewer");
          const gate=Access.first({site:n.id,now:t,until:t+9,duration:s.heard?5:6,
            routes:[{id:"parts",status:"supported",source:"GAME-DIFFUSION-001",needs}],
            offers:roles.map(role=>({id:n.id+"/"+role,site:n.id,roles:[role],from:t,until:t+9}))});
          if(gate.state==="possible") {
            s.lab={known:s.heard,setting:Methods.parts.source,first:null,streak:0,next:t+1,expires:t+8,
              resume:Methods.shifts.source,shifts:0,mix:Methods.consignment.source,sales:0,
              requested:gap<15000?Methods.consignment.local:Methods.consignment.peer};
            s.tried=true;
            note(n.id,"study",{basis:proposal.basis,received:s.heard});
            return;
          }
        }
        const offer=(owner,size,cost)=>{
          const material=owner?[0,100,0,500,150]:[0,300,0,1500,350];
          const estimate=sum(material.map((q,i)=>q*Accounts.price(n,i)));
          const escrow=cost+(owner?0:working);
          const wallet=owner??s;
          const gross=Math.floor(Math.min(size*28,gap)*margin*12/1000)-size*18*12-cost-estimate;
          const borrow=circuit?.quote(wallet,escrow,gross)??0;
          const gain=gross-12*Circuit.interest(borrow,options.rate);
          const reason=owner && circuit?.property && !circuit.property.approved(owner)?"control":
            free<size?"staff":wallet.cash+borrow<escrow+estimate?"cash":
            gain<=0?"return":owner && (owner.arrears || owner.loss>=3 || owner.upgrades>=2)?
              "risk":!owner && gap<size*8?"volume":null;
          bids.push({owner:owner?.id??null,size,g,cost,material,escrow,gain,reason,...(circuit?{borrow}:{}),
            basis:proposal.basis,at:t,due:null,expires:t+7});
        };
        for(const f of incumbents) if(g===3 || s.skill) offer(f,unit,50000);
        offer(null,2*unit,g===4 && s.dealer?150000:180000);
      }
      const best=Growth.choose(bids);
      if(!best) {
        if(bids.length) {
          const reason=bids[0].reason;
          s.counts[reason]=(s.counts[reason]??0)+1;
        }
        return;
      }
      const wallet=best.owner?state.firms[best.owner]:s;
      circuit?.finance(wallet,best,n.id);
      wallet.cash-=best.escrow;
      s.job=best;
      s.signals[best.g]=[];
      note(n.id,"commit",{id:best.owner,g:best.g,basis:best.basis,gain:best.gain,escrow:best.escrow});
    }
    function settle({stock,transit,source,output,fuel}) {
      for(let g=0;g<5;g++) {
        const used=stats.lost[g]+stats.inputs[g]+stats.consumption[g]+stats.capital[g]+(g===1?fuel:0);
        if(stats.opening[g]+source[g]+output[g]!==stock[g]+transit[g]+used)
          throw new Error("Unbalanced monthly resource account");
      }
      const bySite=[];
      for(const n of nodes) {
        const s=state.sites[n.id];
        const output=zeros(), size=zeros();
        let profit=0;
        for(const f of active(n)) {
          f.load+=f.made;
          profit+=book.settle(f);
          stats.receipts+=f.month.sales;
          stats.sold[f.g]+=f.month.sold;
          stats.dividends+=f.month.dividends;
          output[f.g]+=f.made;
          size[f.g]+=f.size;
          if(f.unpaid>=3 && s.job?.owner!==f.id && f.cash<f.arrears) {
            ids.close(ids.get(f.id),t);
            circuit?.workforce?.close(f);
            f.closed=true;
            circuit?.property?.close(f);
            f.arrears-=f.cash;
            circuit?.abandon(f,n.id);
            const paid=f.cash;
            book.pay(f,paid);
            book.wages(f.site,paid);
            state.writeOff+=f.arrears;
            stats.removed[f.g]+=f.size;
            note(n.id,"close",{id:f.id,g:f.g,removed:f.size,arrears:f.arrears});
          }
        }
        if(s.job && s.job.due===null) {
          const missed=Math.max(0,s.job.material[3]-n.stock[3]-n.incoming[3]);
          s.gap[3]+=missed;
        }
        for(const g of goods) bus.notify(n.id,g,s.gap[g],t);
        consider(n,s);
        stats.profit+=profit;
        bySite.push({site:n.id,steel:output[3],machines:output[4],mills:size[3],works:size[4],
          price:n.price.slice(3),gap:s.gap.slice(3),profit,skill:s.skill,job:s.job?.g??null});
      }
      if(circuit) {
        stats.money=circuit.finish();
        if(circuit.workforce) stats.labour=circuit.summary();
        if(circuit.property) stats.property=circuit.property.finish();
        if(circuit.workforce?.family) stats.family=circuit.households();
        nodes.forEach((n,i)=>{
          bySite[i].market=circuit.report(n);
          if(circuit.workforce) bySite[i].labour=circuit.workforce.report(n.id);
          if(stats.family) bySite[i].family=circuit.workforce.family.report(n.id);
        });
      }
      book.check();
      const firms=Object.values(state.firms);
      const sites=Object.values(state.sites);
      stats.active=firms.filter(f=>!f.closed).length;
      stats.cash=sum(firms.map(f=>f.cash));
      stats.funds=sum(sites.map(s=>s.cash));
      stats.escrow=sum(sites.map(s=>s.job?.escrow??0));
      stats.clearing=state.clearing;
      stats.writeOff=state.writeOff;
      stats.receivable=sum(sites.map(s=>s.receivable));
      stats.busy=sites.filter(s=>s.job || s.lab).length;
      stats.reply=bus.answer();
      stats.sites=bySite;
      return stats;
    }
    // A trusted earlier save retains its original model and signature.
    const {property,heirs,estatePct,compact,buyout,...v4}=options;
    const {family,fertility,plots,aid,oddJobs,...v3}=v4;
    const {labour,migration,search,housing,fare,wage,crossBorder,...v2}=v3;
    const {money,sweep,freeze,wealth,saving,credit,rate,...legacy}=v2;
    return {
      init,risk,open,budget,procure,shortage,produce,settle,snapshot,
      use:(n,g,q)=>{circuit?.buy(n,g,q);stats.consumption[g]+=q;},
      tradeLimit:(n,g,q)=>circuit?.tradeLimit(n,g,q)??q,
      raw:(n,g,q)=>circuit?.raw(n,g,q),
      goods:(...args)=>book.goods(...args),
      inspect:m=>options.ask===m,
      demand:(m,normal)=>options.cut!==null && m>=options.cut?options.after:normal,
      signature:property?["industry-v5",options]:family?["industry-v4",v4]:labour?["industry-v3",v3]:money?["industry-v2",v2]:["industry-v1",legacy]
    };
  }
  return Object.freeze({create});
})(...(typeof module!=="undefined" && module.exports ?
  [require("../identity/registry"),require("../identity/growth"),require("../proposals/proposals"),
   require("../discovery/opportunity"),require("../discovery/discovery"),require("../diffusion/methods"),
   require("../diffusion/transfer"),require("./accounts"),require("./signals"),require("../four-ports/risk"),require("./circuit")] :
  [Identity,Growth,Proposals,Opportunity,Discovery,Methods,Diffusion,IndustrialAccounts,IndustrialSignals,PassageRisk,Circuit]));
if(typeof module!=="undefined" && module.exports) module.exports=Industry;
