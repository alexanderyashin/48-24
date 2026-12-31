"use strict";
// Cash, deposits and liabilities settle in the existing accounts. Titles are
// rights, never extra cash. No real jurisdiction is represented here.
const Property=(()=>{
  const shares=10000, plots=160;
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const nat=x=>Number.isSafeInteger(x) && x>=0;
  const check=ok=>{if(!ok) throw new Error("Unbalanced property register");};
  const home=id=>id.slice(0,id.indexOf("@"));
  const birth=id=>Number(id.slice(id.indexOf("@")+1).split("#")[0]);
  const key=(h,year)=>h.key+"@"+year;
  const year=t=>1911+Math.floor(t/12);
  const origin=h=>h.key.split("/")[0];
  const sector=h=>h.role==="worker" || h.role==="farmer"?h.role:"business";
  const share=(q,n,i)=>Math.floor(q/n)+Number(i<q%n);
  const bookTotal=book=>sum(Object.values(book));
  function grant(book,id,q) {
    if(q) book[id]=(book[id]??0)+q;
  }
  // Divide only the deceased's block. Buyouts are a separate transaction.
  function transfer(book,from,heirs) {
    const units=book[from];
    check(units>0 && heirs.length>0 && !heirs.includes(from));
    delete book[from];
    return heirs.map((id,i)=>{
      const q=share(units,heirs.length,i);
      grant(book,id,q);
      return q;
    });
  }
  function create(state,options,family,divide,note,registry,start) {
    const {homes,bank}=state.money;
    const people=Object.values(homes);
    const fresh=!state.property;
    if(fresh) {
      check(state.total===null);
      state.property={heads:{},kin:{},replacements:{},land:{},equity:{},contracts:{},serial:0};
    }
    const p=state.property;
    let now=start-1, flow, receipts;
    // Distinguish a new adult tagged in the same birth cell. Only cells
    // still eligible for selection (through age 35) need a counter.
    function candidate(h,born) {
      const base=key(h,born), count=p.replacements[base];
      return count?base+"#"+(1+count):base;
    }
    // A branch appoints one financial representative. Other named owners
    // are tracked only while a specific block of land or equity survives.
    const circles=new Map();
    for(const h of people) {
      const scope=origin(h)+"/"+sector(h);
      if(!circles.has(scope)) circles.set(scope,[]);
      circles.get(scope).push(h);
    }
    for(const [i,h] of people.entries()) {
      const relatives=circles.get(origin(h)+"/"+sector(h));
      const j=relatives.indexOf(h);
      const expected=[...relatives.slice(j),...relatives.slice(0,j)].slice(0,3).map(x=>x.key);
      if(!fresh) {
        check(JSON.stringify(p.kin[h.key])===JSON.stringify(expected));
        continue;
      }
      p.kin[h.key]=expected;
      const id=key(h,1911-48-(i*7%25));
      p.heads[h.key]=id;
      if(h.role==="farmer") p.land[id]=plots;
    }
    function issue(f) {
      const list=people.filter(h=>h.site===f.site && h.role==="entrepreneur");
      const founder=p.heads[list[(Number(f.id.slice(1))-1)%list.length].key];
      const issuer=registry.get(f.id).owner;
      check(!p.equity[f.id]);
      p.equity[f.id]={issuer,founder,owners:{[founder]:shares},transfers:0};
    }
    if(fresh) for(const f of Object.values(state.firms)) issue(f);
    function approved(f) {
      const owners=p.equity[f.id].owners;
      return options.compact || Math.max(...Object.values(owners))>shares/2;
    }
    function payout(f,q,credit) {
      const owners=p.equity[f.id].owners;
      const paid=receipts[f.id]??={};
      divide(q,Object.keys(owners),id=>owners[id],(id,amount)=>{
        credit(homes[home(id)],amount);
        grant(paid,id,amount);
      });
      flow.ownerIncome+=q;
      if(p.equity[f.id].transfers) flow.successorIncome+=q;
    }
    function holders() {
      const ids=new Set(Object.values(p.heads));
      for(const token of Object.keys(p.land)) ids.add(token);
      for(const a of Object.values(p.equity)) for(const token of Object.keys(a.owners)) ids.add(token);
      return ids;
    }
    // A tagged adult is first in its birth cell for the mortality draw.
    // Once several birth years pool at 80+, remove the oldest tag first.
    function deaths() {
      const gone=[], losses=new Map();
      for(const id of [...holders()].sort()) {
        if(id.endsWith("@pool")) continue;
        const h=homes[home(id)];
        const age=Math.min(80,year(now)-birth(id));
        const cell=h.key+"/"+age;
        const n=losses.get(cell)??family.losses(h).filter(i=>i===age).length;
        if(!n) continue;
        losses.set(cell,n-1);
        gone.push(id);
      }
      return gone;
    }
    function successors(from,gone) {
      const h=homes[home(from)], heirs=[];
      const max=year(now)-birth(from)-16;
      for(const k of p.kin[h.key]) {
        const x=homes[k];
        // No instant inheritance across a route. The home branch travels
        // together. Other branches must be physically present at settlement.
        if(x!==h && (!x.site || x.site!==h.site)) continue;
        for(let a=Math.min(35,max);a>=17;a--) if(x.kin.age[a] && !gone.has(candidate(x,year(now)-a))) {
          heirs.push(candidate(x,year(now)-a));
          break;
        }
        if(heirs.length===options.heirs) break;
      }
      return heirs.length?heirs:[key(h,"pool")];
    }
    function refreshLand() {
      for(const h of people) if(h.role==="farmer") h.land=0;
      for(const [id,q] of Object.entries(p.land)) homes[home(id)].land+=q;
    }
    if(fresh) refreshLand();

    // A bank contract keeps its original identifier, instalment, rate and
    // principal. The wallet exposes a reconciled total across its positions.
    function openLoan(h) {
      const {left,slice}=h.loan;
      const id="D"+(++p.serial);
      p.contracts[id]={id,at:now,initial:left,slice,rate:options.rate,
        parts:[{key:h.key,left,missed:0,inherited:false}]};
      h.loan={left};
    }
    function syncDebt() {
      for(const h of people) h.loan=null;
      for(const d of Object.values(p.contracts)) for(const a of d.parts) {
        const h=homes[a.key];
        if(!h.loan) h.loan={left:0};
        h.loan.left+=a.left;
      }
    }
    function assignDebt(cases) {
      for(const d of Object.values(p.contracts)) {
        const next=[];
        for(const a of d.parts) {
          const e=cases.get(a.key);
          const principal=e?Math.floor(a.left*options.estatePct/100):0;
          if(!principal) {next.push(a);continue;}
          if(principal<a.left) next.push({...a,left:a.left-principal});
          e.debt+=principal;
          if(a.inherited) flow.repassedDebt+=principal;
          e.notes.push({id:d.id,amount:principal,missed:a.missed,repeat:a.inherited,
            origin:d.at,slice:d.slice,rate:d.rate});
          for(const [i,part] of e.parts.entries()) {
            const left=share(principal,e.parts.length,i);
            if(!left) continue;
            part.debt+=left;
            next.push({key:home(part.id),left,missed:a.missed,inherited:true});
          }
        }
        d.parts=next;
      }
      syncDebt();
    }
    function service(m,withdraw) {
      const paidBy=new Map();
      for(const d of Object.values(p.contracts)) {
        const total=sum(d.parts.map(a=>a.left));
        // Round exactly once per contract, even for several debtors.
        const fees=new Map(), due=new Map();
        divide(Math.ceil(total*d.rate/1200),d.parts,a=>a.left,(a,q)=>fees.set(a,q));
        divide(Math.min(d.slice,total),d.parts,a=>a.left,(a,q)=>due.set(a,q));
        for(const a of d.parts) {
          const h=homes[a.key], fee=fees.get(a)??0, principal=due.get(a)??0;
          withdraw(h,Math.min(h.deposit,Math.max(0,fee+principal-h.cash)));
          const paid=Math.min(h.cash,fee), q=Math.min(h.cash-paid,principal);
          h.cash-=paid+q;
          bank.cash+=paid+q;
          bank.loans-=q;
          bank.equity+=paid;
          paidBy.set(h,(paidBy.get(h)??0)+paid+q);
          m.houseService+=paid+q;
          m.interest+=paid;
          m.principal+=q;
          a.left-=q;
          if(a.inherited) flow.inheritedPaid+=q;
          if(principal) a.missed=q<principal?a.missed+1:0;
          if(a.missed<3) continue;
          if(a.inherited) flow.inheritedLost+=a.left;
          bank.loans-=a.left;
          bank.equity-=a.left;
          m.defaults+=a.left;
          note(h.site??h.trip.from,"default",{id:null,amount:a.left,contract:d.id,debtor:h.key});
          h.ban=now+13;
          a.left=0;
        }
        d.parts=d.parts.filter(a=>a.left);
        if(!d.parts.length) delete p.contracts[d.id];
      }
      syncDebt();
      return paidBy;
    }

    function equity(e,f) {
      const a=p.equity[f.id];
      const heirs=e.parts.map(x=>x.id);
      const lost=a.owners[e.from];
      const units=transfer(a.owners,e.from,heirs);
      a.transfers++;
      const price=Math.max(1,Math.ceil((f.cash+100*f.size-f.arrears-(f.loan?.left??0))/shares));
      const buyer=homes[home(heirs[0])], cost=(lost-units[0])*price;
      let paid=0;
      if(options.buyout && cost && buyer.cash>=cost) {
        for(let i=1;i<heirs.length;i++) {
          const id=heirs[i];
          if(!units[i]) continue;
          a.owners[id]-=units[i];
          if(!a.owners[id]) delete a.owners[id];
          grant(a.owners,heirs[0],units[i]);
          homes[home(id)].cash+=units[i]*price;
        }
        buyer.cash-=cost;
        flow.buyouts++;
        flow.compensation+=cost;
        paid=cost;
      } else if(options.buyout && cost) flow.unfunded++;
      flow.handovers++;
      e.firms.push({id:f.id,units,block:lost,price,paid,size:f.size,companyDebt:f.loan?.left??0});
    }
    function begin(t) {
      now=t;
      receipts={};
      flow={repassedDebt:0,openingInherited:0,estates:0,divisions:0,custody:0,passedCash:0,passedDeposits:0,passedDebt:0,passedLand:0,
        handovers:0,buyouts:0,unfunded:0,compensation:0,ownerIncome:0,successorIncome:0,
        inheritedPaid:0,inheritedLost:0,inheritedBalance:0,shared:0,blocked:0,continued:0,plants:[]};
      for(const d of Object.values(p.contracts)) for(const a of d.parts)
        if(a.inherited) flow.openingInherited+=a.left;
      const cases=new Map(), batch=[];
      const gone=new Set(deaths());
      for(const from of gone) {
        const h=homes[home(from)];
        const primary=p.heads[h.key]===from;
        const heirs=successors(from,gone);
        const fraction=primary?options.estatePct:0;
        const cash=Math.floor(h.cash*fraction/100), deposit=Math.floor(h.deposit*fraction/100);
        const land=p.land[from]??0;
        const parts=heirs.map((id,i)=>({id,cash:share(cash,heirs.length,i),
          deposit:share(deposit,heirs.length,i),land:share(land,heirs.length,i),debt:0}));
        const e={from,primary,cash,deposit,land,debt:0,notes:[],parts,firms:[]};
        if(primary) {
          cases.set(h.key,e);
          p.heads[h.key]=home(heirs[0])===h.key?heirs[0]:key(h,"pool");
        }
        batch.push(e);
      }
      if(now%12===0) for(const id of Object.keys(p.replacements))
        if(year(now)-birth(id)>35) delete p.replacements[id];
      for(const id of gone) if(year(now)-birth(id)<=35)
        grant(p.replacements,id.split("#")[0],1);
      // Freeze the opening claims before applying any same-month receipts.
      if(cases.size) assignDebt(cases);
      for(const e of batch) {
        const h=homes[home(e.from)];
        h.cash-=e.cash;
        h.deposit-=e.deposit;
        for(const x of e.parts) {
          homes[home(x.id)].cash+=x.cash;
          homes[home(x.id)].deposit+=x.deposit;
        }
        if(e.land) transfer(p.land,e.from,e.parts.map(x=>x.id));
      }
      for(const e of batch) {
        for(const [id,a] of Object.entries(p.equity)) if(a.owners[e.from]) equity(e,state.firms[id]);
        flow.estates++;
        if(e.parts.length>1) flow.divisions++;
        if(e.parts[0].id.endsWith("@pool")) flow.custody++;
        for(const k of ["cash","deposit","debt","land"]) check(sum(e.parts.map(x=>x[k]))===e[k]);
        flow.passedCash+=e.cash;
        flow.passedDeposits+=e.deposit;
        flow.passedDebt+=e.debt;
        flow.passedLand+=e.land;
        const h=homes[home(e.from)];
        note(h.site??h.trip.from,"estate",e);
      }
      if(flow.passedLand) refreshLand();
    }
    function close(f) {
      p.equity[f.id].owners={};
    }
    function finish() {
      for(const d of Object.values(p.contracts)) for(const a of d.parts)
        if(a.inherited) flow.inheritedBalance+=a.left;
      check(flow.openingInherited+flow.passedDebt-flow.repassedDebt===
        flow.inheritedPaid+flow.inheritedLost+flow.inheritedBalance);
      for(const f of Object.values(state.firms)) {
        if(f.closed) continue;
        const a=p.equity[f.id], canInvest=approved(f);
        if(a.transfers) flow.continued++;
        if(Object.keys(a.owners).length>1) flow.shared++;
        if(!canInvest) flow.blocked++;
        const paid=f.month.dividends+(f.month.released??0);
        const payouts=receipts[f.id]??{};
        check(bookTotal(payouts)===paid);
        flow.plants.push({id:f.id,site:f.site,founder:a.founder,owners:{...a.owners},transfers:a.transfers,
          canInvest,size:f.size,debt:f.loan?.left??0,output:f.made,staff:f.hands??0,paid,payouts});
      }
      return flow;
    }
    function verify() {
      check(nat(p.serial) && Object.keys(p.heads).length===people.length &&
        Object.keys(p.equity).length===Object.keys(state.firms).length);
      const plotsByHome={}, bySite={}, balances={}, cells={};
      const current=year(Math.max(0,now));
      for(const [id,n] of Object.entries(p.replacements)) {
        const h=homes[home(id)], age=current-birth(id);
        check(h && id===key(h,birth(id)) && nat(n) && n && age>=17 && age<=35);
      }
      for(const id of holders()) {
        const h=homes[home(id)];
        check(h);
        if(id===key(h,"pool")) continue;
        check(nat(birth(id)) && /^\d{4}(#[1-9]\d*)?$/.test(id.split("@")[1]) && id.split("@").length===2);
        const age=Math.min(80,current-birth(id));
        if(age<=35) check(id===candidate(h,birth(id)));
        const cell=h.key+"/"+age;
        grant(cells,cell,1);
        check(age>=17 && cells[cell]<=h.kin.age[age]);
      }
      for(const [id,q] of Object.entries(p.land)) {
        const h=homes[home(id)];
        check(h.role==="farmer" && nat(q) && q);
        grant(plotsByHome,h.key,q);
        grant(bySite,h.site,q);
      }
      for(const [id,a] of Object.entries(p.equity)) {
        const f=state.firms[id];
        check(f && a.issuer===registry.get(id).owner && nat(a.transfers) &&
          bookTotal(a.owners)===(f.closed?0:shares));
        for(const [holder,q] of Object.entries(a.owners)) {
          const h=homes[home(holder)];
          check(nat(q) && q && h.site===f.site && sector(h)==="business");
        }
      }
      for(const [id,d] of Object.entries(p.contracts)) {
        check(id===d.id && /^D[1-9][0-9]*$/.test(id) && Number(id.slice(1))<=p.serial &&
          nat(d.at) && d.at<=now && d.rate===options.rate &&
          nat(d.initial) && d.slice===Math.ceil(d.initial/12) && d.parts.length &&
          sum(d.parts.map(a=>a.left))<=d.initial);
        for(const a of d.parts) {
          check(Object.hasOwn(homes,a.key) && nat(a.left) && a.left && nat(a.missed) &&
            a.missed<3 && typeof a.inherited==="boolean");
          grant(balances,a.key,a.left);
        }
      }
      for(const h of people) {
        check(home(p.heads[h.key])===h.key);
        check((h.loan?.left??0)===(balances[h.key]??0));
        if(h.role==="farmer") {
          check((plotsByHome[h.key]??0)===h.land);
          bySite[h.site]=(bySite[h.site]??0)-plots;
        }
      }
      check(Object.values(bySite).every(x=>x===0));
    }
    return {begin,service,openLoan,issue,payout,approved,finish,verify,close};
  }
  return Object.freeze({create});
})();
if(typeof module!=="undefined" && module.exports) module.exports=Property;
