"use strict";
// One logical tick is a calendar month in this author run. In-flight letters
// are retained as data. Restoring never replays a sale, trial or decision.
const IndustrialSignals = ((Clock,Mail,Archive,Watch)=>{
  function create(nodes,lanes,options,start,save,receive) {
    const clock=Clock.create(Math.max(0,start-1));
    const links=[], actors=["clerk","office"];
    const link=(from,to,delay)=>links.push({from,to,delay,id:from+">"+to});
    for (const n of nodes) {
      actors.push(n.id,"market/"+n.id);
      link("market/"+n.id,n.id,options.delay);
    }
    const routes=new Map();
    for(const lane of lanes) {
      if(!lane.goods.includes(4) || lane.capacity<=0) continue;
      const key=lane.start+">"+lane.end;
      if(!routes.has(key)) {
        const delay=options.delay+Math.ceil(lane.days/30);
        routes.set(key,delay);
        link(lane.start,lane.end,delay);
      }
    }
    link("clerk","office",options.delay);
    const net=Mail.network({actors,links});
    const byLink=new Map(links.map(l=>[l.id,l]));
    let pending=[], reports=0;
    const archive=Archive.create("ruhr");
    let seal=save?.seal??null, answer=save?.answer??null;
    let weight=save?.weight??null;
    if (seal) {archive.apply(seal);archive.apply(weight);}

    function send(from,to,topic,sent,asOf=sent) {
      const via=from+">"+to, out=net.office(from);
      const due=sent+byLink.get(via).delay;
      net.advance(sent);
      out.send(via,out.issue(from,[{topic,asOf,value:true}]));
      pending.push({from,to,topic,sent,asOf,due});
    }
    for(const p of save?.pending??[]) {
      if (p.sent>=start || p.due<start) throw new Error("Stale letter");
      send(p.from,p.to,p.topic,p.sent,p.asOf);
      if(pending.at(-1).due!==p.due) throw new Error("Changed delivery");
    }
    function deliver(m) {
      net.advance(m);
      const destinations=new Set(pending.filter(p=>p.due===m).map(p=>p.to));
      pending=pending.filter(p=>p.due>m);
      for(const to of destinations) {
        for(const packet of net.office(to).read()) {
          const memory=Mail.memory(), [claim]=packet.letter.claims;
          memory.add(packet.letter);
          const group=source=>!options.trust && source.startsWith("market/")?null:source;
          if(memory.assess(claim.topic,claim.asOf,{group}).decision!=="accept") continue;
          if(to==="office") {
            answer={read:m,asOf:claim.asOf,kg:Number(claim.topic.split("/")[1])};
          } else if(options.read) {
            receive(to,packet.from,claim.topic,claim.asOf);
            reports++;
          }
        }
      }
    }
    // A single, explicitly addressed question. The clerk can only consult
    // the local entry after the actual arrival gate. No global track.
    const check=options.ask===null?null:options.ask+1;
    const watch=Watch.create({clock,open:address=>({
      read(at) {
        const record=archive.read(address.id);
        if(!record || record.sealedAt!==at) throw new Error("Missing receipt");
        return Number(record.addenda[0].text);
      }
    })});
    if(check!==null && check>=start) {
      watch.request({place:"ruhr",id:"ore",feature:"arrivals"},{at:check},
        sample=>send("clerk","office","ore/"+sample.value,sample.at));
    }
    function open(m,oreIn) {
      reports=0;
      if(m===check) {
        seal={to:"ruhr",book:"ore",kind:"seal",at:m,id:"entry/"+m,
          rows:oreIn?[{id:"ruhr/ore/"+m,arrived:m}]:[]};
        weight={to:"ruhr",book:"ore",kind:"addendum",at:m,id:"weight/"+m,text:String(oreIn)};
        archive.apply(seal);
        archive.apply(weight);
      }
      clock.schedule(m,0,deliver,"read");
      clock.advanceTo(m);
      return reports;
    }
    function notify(site,g,missing,m) {
      const stated=options.inflate?2*missing:missing;
      if(stated>0) send("market/"+site,site,"short/"+g+"/"+stated,m);
    }
    function share(site,m) {
      if(!options.share) return;
      for(const k of routes.keys()) {
        const [from,to]=k.split(">");
        if(from===site) send(site,to,"method/parts/1",m);
      }
    }
    return {open,notify,share,answer:()=>answer,
      snapshot:()=>structuredClone({pending,seal,weight,answer})};
  }
  return Object.freeze({create});
})(...(typeof module!=="undefined" && module.exports ?
  [require("../clock/clock"),require("../information/information"),require("../clock/archive"),
    require("../cone/observation")] : [SimulationClock,Information,PortArchive,Observation]));
if(typeof module!=="undefined" && module.exports) module.exports=IndustrialSignals;
