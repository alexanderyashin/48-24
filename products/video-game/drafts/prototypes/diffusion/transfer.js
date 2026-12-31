"use strict";
// One transfer over two addressed links. Time, fees and tests are hypotheses.
const Diffusion = ((Mail,Methods,Proposals) => {
  const defaults=Object.freeze({method:"parts",path:"coach",funds:32,read:true,trust:true,
    travel:true,lab:false,support:true,pays:true,loss:"none",share:true,peerLab:true,reserve:false});
  const choices={method:Object.keys(Methods),path:["press","paper","guest","coach"],
    loss:["none","person","supply"]};
  function config(input) {
    for(const [k,v] of Object.entries(input)) {
      if(!Object.hasOwn(defaults,k) || !(k==="funds"?Number.isSafeInteger(v) && v>=0 && v<=100:
        Object.hasOwn(choices,k)?choices[k].includes(v):typeof v==="boolean"))
        throw new Error("Invalid transfer option");
    }
    return {...defaults,...input};
  }
  function localTrial(streak,pass) {
    const next=pass?streak+1:0;
    return {streak:next,qualified:next>=2};
  }
  function team(id,funds) {
    return {id,funds,spent:0,received:0,receivable:0,unsold:0,heard:false,believes:false,
      paper:false,setting:null,trained:false,crew:1,proof:null,streak:0,block:null,
      rounds:[],busy:false,paused:false};
  }
  function run(input={},until=16) {
    if(!Number.isInteger(until)||until<0||until>16) throw new Error("Invalid cut");
    const p=config(input), method=Methods[p.method];
    const host=team("host",p.funds), peer=team("peer",32);
    const mail=Mail.network({actors:["source","host","peer"],links:[
      {id:"out",from:"source",to:"host",delay:1},
      {id:"request",from:"host",to:"source",delay:1},
      {id:"onward",from:"host",to:"peer",delay:2}
    ]});
    const events=[], log=[], version=p.method+"/1";
    let now=0, mentor="source";
    const note=(who,what,extra={})=>log.push({t:now,who,what,...extra});
    function schedule(at,task) { events.push({at,task}); }
    function send(from,via,topic) {
      const sender=mail.office(from);
      sender.send(via,sender.issue(from,[{topic:version+"/"+topic,asOf:now,value:true}]));
    }
    function spend(s,n) {
      if(s.funds<n) { s.block="cash"; note(s.id,"cash"); return false; }
      s.funds-=n;
      s.spent+=n;
      return true;
    }
    function hasProof(s) {
      return [s.proof,s.backup?.proof].some(x=>x && x.crew===s.crew && x.version===version && x.site===s.id);
    }
    let article;
    function read(s) {
      const office=mail.office(s.id);
      if(!p.read && s===host) {note(s.id,"unread");return;}
      const memory=Mail.memory();
      for(const {letter} of office.read()) {
        memory.add(letter);
        const [{topic,asOf}]=letter.claims;
        if(!topic.startsWith(version+"/")) continue;
        const [, ,type,value]=topic.split("/");
        if(type==="report") {
          if(s===host) article=letter;
          s.heard=true;
          s.believes=memory.assess(topic,asOf,{group:x=>s===host&&!p.trust?null:x}).decision==="accept";
          note(s.id,s.believes?"heard":"distrust");
        }
        if(type==="guide" && s.believes) {
          s.paper=true;
          s.setting=Number(value);
          note(s.id,"guide",{setting:s.setting});
        }
      }
    }
    function relay(s) {
      if(s!==host || !p.share) return;
      send("host","onward","report");
      // A report may travel without a guide. No proof, personnel or equipment
      // is copied, even when the recipient gets a working local setting.
      if(s.paper) send("host","onward","guide/"+s.setting);
      note("host","sent");
      schedule(now+2,()=>{
        read(peer);
        if(peer.paper) start(peer);
      });
    }
    // A replacement uses the same workshop and budget. The incumbent shows
    // the local routine, then the substitute has to perform two fresh runs.
    function qualifyBackup(s) {
      s.backup={crew:2,setting:s.setting,streak:0,proof:null};
      note(s.id,"shadow");
      schedule(now+1,()=>start(s,true));
    }
    function start(s,backup=false) {
      const guest=s===host && mentor==="host";
      if(s.busy || (!guest && s.setting===null)) return;
      if(s===host && !p.support) {
        s.block=method.prerequisite; note(s.id,s.block);return;
      }
      if(!spend(s,method.cost)) return;
      const condition=s===host?method.local:method.peer;
      const operator=backup?s.backup:s;
      const setting=guest?condition:operator.setting;
      const row={from:now,crew:operator.crew,guest,setting,cost:method.cost};
      s.busy=true;
      s.rounds.push(row);
      note(s.id,"start",{guest,crew:operator.crew});
      schedule(now+1,()=>{
        const result=method.measure(setting,condition,s===peer || p.pays);
        Object.assign(row,result,{until:now});
        s.busy=false;
        s.received+=result.received??0;
        s.funds+=result.received??0;
        s.receivable+=result.receivable??0;
        s.unsold+=result.unsold??0;
        note(s.id,"finish",{guest,crew:operator.crew,good:result.good,pass:result.pass});
        if(backup) {
          if(!result.pass) return;
          if(++operator.streak===2) {
            operator.proof={site:s.id,version,crew:operator.crew,at:now};
            note(s.id,"backup");
          } else schedule(now+1,()=>start(s,true));
          return;
        }
        if(guest) {
          if(p.path==="coach") {
            s.trained=true;
            s.setting=setting;
            note(s.id,"trained");
          } else {
            s.block="guestOnly";
          }
          leave();
        } else {
          s.streak=localTrial(s.streak,result.pass).streak;
        }
        if(s.streak>=2) {
          s.proof={site:s.id,version,crew:s.crew,at:now};
          note(s.id,"proved");
          relay(s);
          if(s===host && p.reserve) qualifyBackup(s);
          return;
        }
        if(!result.pass) {
          if(result.receivable>0) {s.block="unpaid";return;}
          if(!(s===peer?p.peerLab:p.lab)) {s.block="mismatch";return;}
          if(!spend(s,1)) return;
          s.setting+=result.feedback;
          note(s.id,"correct",{setting:s.setting});
        }
        if(s.setting!==null && s.rounds.length<3) schedule(now+1,()=>start(s));
      });
    }
    function leave() {
      mentor="return";
      note("host","leave");
      schedule(now+1,()=>{mentor="source";note("source","back");});
    }
    function request() {
      read(host);
      if(!host.believes) return;
      // The first forwarded copy retains its publisher. It can start a
      // conversation at the next firm long before anyone has run a test.
      if(p.share) {
        mail.office("host").send("onward",article);
        note("host","forward");
        schedule(now+2,()=>read(peer));
      }
      if(p.path==="press") return;
      const guide=p.path!=="guest", visit=p.path!=="paper";
      const fee=Number(guide)+4*Number(visit);
      if(!spend(host,fee)) return;
      send("host","request",p.path);
      note("host","request",{fee});
      schedule(2,()=>{
        const received=mail.office("source").read();
        if(!received.length) return;
        if(guide) {
          send("source","out","guide/"+method.source);
          schedule(3,()=>read(host));
        }
        if(visit && p.travel) {
          mentor="outbound";
          note("source","travel");
          schedule(4,()=>{mentor="host";note("host","arrive");});
        } else if(visit) {
          note("source","cancel");
        }
        schedule(4,()=>{
          start(host);
          if(!host.busy && mentor==="host") leave();
          if(!host.busy && host.setting===null && !p.travel) host.block="absent";
        });
      });
    }
    send("source","out","report");
    schedule(1,request);
    if(p.loss!=="none") schedule(14,()=>{
      if(p.loss==="person") {
        host.crew++;
        host.trained=hasProof(host);
        host.streak=host.backup?.streak??0;
        host.setting=host.backup?.setting??null;
        host.block=host.trained?null:"replacement";
        note("host",host.trained?"retained":"replacement");
      } else {
        host.paused=true;
        note("host","pause");
        schedule(16,()=>{host.paused=false;note("host","resume");});
      }
    });
    while(events.length) {
      events.sort((a,b)=>a.at-b.at);
      const event=events.shift();
      if(event.at>until) break;
      now=event.at;
      mail.advance(now);
      event.task();
    }
    for(const s of [host,peer]) {
      s.unread=mail.office(s.id).unread();
      s.qualified=hasProof(s);
      s.ready=s.qualified && !s.paused && !s.busy && s.funds>=method.cost;
    }
    return {until,version,host,peer,mentor,log};
  }
  // Controlled follow-on experiment. Only the local team can offer to
  // fabricate in Katerynoslav. No remote site lead. No actual order is placed.
  function tender(input={},until=16) {
    const p=config(input);
    if(p.method!=="parts") return null;
    const {host}=run(p,until);
    const order=Proposals.run({engineer:host.ready,contact:0});
    return {actor:order.award?.actor,price:order.award?.price,site:order.award?.site};
  }
  return Object.freeze({run,tender,defaults,localTrial});
})(...(typeof module!=="undefined" && module.exports ?
  [require("../information/information"),require("./methods"),require("../proposals/proposals")] :
  [Information,Methods,Proposals]));
if(typeof module!=="undefined" && module.exports) module.exports=Diffusion;
