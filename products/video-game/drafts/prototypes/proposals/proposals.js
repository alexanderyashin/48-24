"use strict";
// One illustrative parts tender after the historical cutoff. Discrete event
// times are relative periods, not dates assigned to historical people.
const Proposals = ((Region, Mail, Registry) => {
  const defaults = Object.freeze({archive:false,replenish:1,second:"independent",contact:2,capital:44,
    freight:1,metal:"available",workers:2,energy:4,land:true,stock:4,budget:48,
    engineer:true,withdraw:false,read:true,tender:true});
  const kinds = {second:["independent","copy","lost"],metal:["available","unknown","busy"]};
  const bounds = {replenish:8,contact:12,capital:100,freight:20,workers:50,energy:100,stock:100,budget:100};
  const close=8, due=12, units=4;
  function check(ok) { if (!ok) throw new Error("Invalid trial settings"); }
  function options(input) {
    for(const [k,v] of Object.entries(input)) {
      check(Object.hasOwn(defaults,k));
      if (Object.hasOwn(bounds,k)) check(Number.isSafeInteger(v) && v>=0 && v<=bounds[k]);
      else if (Object.hasOwn(kinds,k)) check(kinds[k].includes(v));
      else check(typeof v==="boolean");
    }
    return {...defaults,...input};
  }

  // Local pattern matching. No world, cash, site capacity, tender result or
  // undisclosed quote is in scope. Two reports of one failure count once.
  const methods=[
    {skill:"fabricate",input:"metal",action:"build",repeat:2,requiresOrder:false},
    {skill:"trade",input:"stock",action:"buy",repeat:0,requiresOrder:true}
  ];
  function ideas(knowledge,skills) {
    const out=[];
    const incidents = [...knowledge.incidents].sort((a,b)=>a-b);
    for(const rule of methods) {
      if(!skills.has(rule.skill) || incidents.length<rule.repeat ||
        (rule.requiresOrder && !knowledge.order)) continue;
      for(const [role,places] of knowledge.contacts) {
        if(role!==rule.input) continue;
        for(const site of places) out.push({action:rule.action,site,
          basis:rule.repeat?incidents.slice(-rule.repeat):["order"]});
      }
    }
    return out;
  }

  function run(input={},until=due) {
    const p=options(input);
    check(Number.isSafeInteger(until) && until>=0 && until<=due);
    const ledger=Registry.create(), events=[], log=[], bids=[], edges=[], plans=new Map();
    const accounts={engineer:p.capital,merchant:45,buyer:p.budget,fees:0,expenses:0,escrow:0};
    const resources={
      kam:{metal:p.metal==="unknown"?null:p.metal==="busy"?0:4,workers:p.workers,
        energy:p.energy,land:Number(p.land),freight:p.freight},
      eka:{metal:4,workers:2,energy:4,land:1,freight:2,stock:p.stock}
    };
    const receipts=[];
    let previousStock=2;
    let now=0, award=null, visits=0, opened=null, delivered=0;
    function state() {
      return {time:until,log,receipts,plans:[...plans.values()],bids,award,edges,opened,
        records:ledger.snapshot().rows,delivered,visits,
        accounts:p.archive?null:accounts,resources:p.archive?null:resources};
    }
    if (p.archive) return state();
    const actors=["engineer","merchant"];
    const local=Object.fromEntries(actors.map(id=>[id,{
      contacts:new Map(),incidents:new Set(),order:false,beliefs:Mail.memory(),
      skills:new Set(id==="merchant"?["trade"]:p.engineer?["fabricate"]:[])
    }]));
    function schedule(at,task,priority=0) {
      events.push({at,task,priority});
    }
    const note=(type,data={})=>log.push({t:now,type,...data});
    // A site visit checks an offered bundle for this one lot. A real resource
    // basin does not imply a sale, an available wagon, or powered equipment.
    function offer(plan) {
      const r=resources[plan.site];
      if(plan.action==="buy") return r.stock>=units ?
        {cost:10*units,needs:{stock:units}} : {reason:"stock"};
      const district=Region.context(plan.site);
      if(!district) return {reason:"evidence"};
      const needs={metal:units,workers:2,energy:units,land:1};
      for(const [k,n] of Object.entries(needs)) {
        if(r[k]===null) return {reason:"unknown"};
        if(r[k]<n) return {reason:k};
      }
      return {cost:12+(4+r.freight)*units,needs,mill:district.mill};
    }
    // A tender and an estimate can arrive in either order. Dispatch only once.
    function submit(plan) {
      if(!local[plan.actor].order || plan.stage!=="estimated") return;
      if(now+1>close) {plan.stage="late";note("late",{id:plan.id});return;}
      if(accounts[plan.actor]<plan.quote.cost) {
        plan.stage="capital";note("capital",{id:plan.id});return;
      }
      plan.stage="sent";
      const bid={id:plan.id,price:plan.quote.cost+4};
      note("sent",bid);
      schedule(now+1,()=>{bids.push({...bid,at:now});note("received",bid);});
    }
    function consider(actor) {
      const k=local[actor];
      visits++;
      for(const candidate of ideas(k,k.skills)) {
        const id=[actor,candidate.action,candidate.site].join("/");
        if(plans.has(id)) continue;
        const plan={...candidate,actor,id,at:now,stage:"idea"};
        plans.set(id,plan);
        note("idea",{id,basis:plan.basis});
        if(k.order && now>=close) {plan.stage="late";note("late",{id});continue;}
        if(!accounts[actor]) {plan.stage="noFee";note("noFee",{id});continue;}
        accounts[actor]--;
        accounts.fees++;
        plan.stage="checking";
        note("survey",{id});
        schedule(now+1,()=>{
          const answer=offer(plan);
          schedule(now+1,()=>{
            plan.quote=answer;
            plan.stage=answer.reason??"estimated";
            note("reply",{id,...answer});
            submit(plan);
          });
        });
      }
      if(k.order) for(const plan of plans.values()) if(plan.actor===actor) submit(plan);
    }

    // Two earlier calls on the regular supplier. A complaint needs an
    // actual short delivery. A lost copy cannot repair the physical shortage.
    for(const t of [0,2]) schedule(t,()=>{
      const available=previousStock+(t===2?p.replenish:0);
      const filled=Math.min(units,available);
      previousStock=available-filled;
      receipts.push({at:t,available,filled,missing:units-filled,left:previousStock});
    });
    // Only the addressee reads the actual copies. Delivery does not equal reading.
    const letters=[
      ["customer","engineer","failure",0,1],
      ["customer","engineer","failure",2,3],
      ["agent","engineer","metal/kam",0,p.contact],
      ["agent","engineer","metal/eka",0,2],
      ["agent","merchant","stock/eka",0,2],
      ...(p.tender?actors.map(id=>["customer",id,"order",4,5]):[])
    ].filter((x,i)=>x[4] && !(i===1 && p.second==="lost"));
    const mail=Mail.network({actors:["agent","customer",...actors],
      links:letters.map(([from,to,,,at],i)=>({id:"L"+i,from,to,delay:at-letters[i][3]}))});
    letters.forEach(([from,to,topic,sent,at],i)=>{
      const office=mail.office(from);
      schedule(sent,()=>{
        const asOf=topic==="failure" && sent===2 && p.second==="copy" ? 0 : sent;
        if(topic==="failure" && !receipts.some(x=>x.at===asOf && x.missing>0)) return;
        office.send("L"+i,office.issue(from,[{topic,asOf,value:true}]));
      });
      schedule(at,()=>{
        const box=mail.office(to);
        if(to==="engineer" && !p.read) {
          if(box.unread()) note("unread",{actor:to,count:box.unread()});
          return;
        }
        const k=local[to], packets=box.read();
        if(!packets.length) return;
        for(const {letter} of packets) {
          const [claim]=letter.claims, {topic,asOf}=claim;
          k.beliefs.add(letter);
          if(k.beliefs.assess(topic,asOf).decision!=="accept") continue;
          note("read",{actor:to,topic,asOf});
          if(topic==="failure") k.incidents.add(asOf);
          else if(topic==="order") k.order=true;
          else {
            const [role,site]=topic.split("/");
            if(!k.contacts.has(role)) k.contacts.set(role,new Set());
            k.contacts.get(role).add(site);
          }
        }
        consider(to);
      });
    });

    // A single, indivisible, funded order. Recheck the winning reservation
    // against current supply. Neither a losing idea nor a quote ties up a site.
    if(p.withdraw) schedule(close,()=>{resources.kam.metal=0;note("withdraw");},1);
    if(p.tender) schedule(close,()=>{
      const sorted=bids.slice().sort((a,b)=>a.price-b.price || a.at-b.at || (a.id<b.id?-1:1));
      for(const bid of sorted) {
        const plan=plans.get(bid.id), {actor,action,site,quote}=plan;
        const current=offer(plan);
        const reason=bid.price>accounts.buyer?"budget":
          accounts[actor]<quote.cost?"capital":current.reason ||
          (current.cost!==quote.cost?"reprice":"");
        if(reason) {note("reject",{id:bid.id,reason});continue;}
        accounts.buyer-=bid.price;
        accounts.escrow+=bid.price;
        accounts[actor]-=quote.cost;
        accounts.expenses+=quote.cost;
        for(const [k,n] of Object.entries(quote.needs)) resources[site][k]-=n;
        award={...bid,actor,site,action,at:now};
        note("award",{id:bid.id,price:bid.price});
        edges.push({type:"contract",from:actor,to:"customer",units,at:now,due});
        if(action==="build") schedule(now+3,()=>{
          opened=ledger.issue({kind:"works",place:site,owner:actor,name:"Детали",size:units},now);
          edges.push({type:"process",requires:[quote.mill,"power/"+site,"labour/"+site,"plot/"+site],
            facility:opened.id,product:"parts",at:now});
          note("commission",{object:opened.id,id:bid.id});
        });
        schedule(due,()=>{
          if(action==="build" && !opened) throw new Error("Not commissioned");
          delivered=units;
          accounts[actor]+=accounts.escrow;
          accounts.escrow=0;
          edges.push({type:"delivery",from:opened?.id??"stock/"+site,to:"customer",units,at:now});
          note("paid",{id:bid.id,price:bid.price});
        });
        return;
      }
      note("none");
    },2);
    // The small local queue skips all quiet periods. Deliveries precede close.
    while(events.length) {
      events.sort((a,b)=>a.at-b.at || a.priority-b.priority);
      const event=events.shift();
      if(event.at>until) break;
      now=event.at;
      mail.advance(now);
      event.task();
    }
    return state();
  }
  return Object.freeze({run,defaults,ideas,close,due});
})(...(typeof module!=="undefined" && module.exports ?
  [require("./region"),require("../information/information"),require("../identity/registry")] :
  [Dnieper,Information,Identity]));
if(typeof module!=="undefined" && module.exports) module.exports=Proposals;
