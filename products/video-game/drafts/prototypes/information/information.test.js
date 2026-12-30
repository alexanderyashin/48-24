"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { memory, network } = require("./information");
const { run } = require("../four-ports/material");
const lab = require("./lab");
const folder = path.resolve(__dirname, "../../../../../build/maps/world");
const { s } = require(path.join(folder, "networks.json"));

// A separate domain. A rail closure can be reported, contested and corrected.
const topic = "bridge-closed";
const report = (source, value, revision=0, asOf=3) =>
  ({ source, claims:[{topic, asOf, value, revision}] });
const audit = (m, rules) => m.assess(topic, 3, rules);
const two = { quorum:2 };

test("a local relay must receive and read a document before forwarding it", () => {
  const net = network({ actors:["guard","paper","reader"],links:[
    { id:"bag", from:"guard", to:"paper", delay:2 },
    { id:"print", from:"paper", to:"reader", delay:1 },
  ],start:3 });
  const a=net.office("guard"), b=net.office("paper"), c=net.office("reader");
  const input={...report("watch",true),hidden:"do not forward"};
  input.claims[0].intent="private";
  const letter=a.issue(input.source,input.claims);
  a.send("bag",letter);
  input.claims[0].value=false;
  assert.equal(b.unread(),0);
  assert.throws(()=>b.send("print",letter),/access/);
  assert.throws(()=>a.send("print",letter),/access/);
  net.advance(5);
  assert.equal(b.unread(),1);
  assert.throws(()=>b.send("print",letter),/access/);
  assert.equal(c.unread(),0);
  net.advance(7);
  const [delivered]=b.read();
  assert.deepEqual(delivered,{from:"guard",via:"bag",sent:3,received:5,readAt:7,
    letter:report("watch",true)});
  assert.notEqual(delivered.letter,letter);
  assert.throws(()=>{delivered.letter.claims[0].value=false},TypeError);
  b.send("print",delivered.letter);
  assert.equal(c.unread(),0);
  net.advance(10);
  const [copy]=c.read();
  assert.deepEqual(copy.letter,letter);
  assert.equal(copy.received,8);
  assert.equal(c.unread(),0);
  assert.ok(net.idle());
  assert.throws(()=>net.advance(9),/rewind/);
});

test("no receipt signal for a broken link, no instant transport", () => {
  const links=[{id:"rail",from:"x",to:"y",delay:t=>t<3?null:1}];
  const net=network({actors:["x","y"],links});
  const x=net.office("x"), y=net.office("y");
  const doc=x.issue("watch",report("watch",false).claims);
  const closed=x.send("rail",doc);
  net.advance(3);
  assert.equal(y.unread(),0);
  assert.equal(closed,x.send("rail",doc));
  net.advance(4);
  assert.equal(y.unread(),1);
  assert.equal(x.unread(),0);
  assert.throws(()=>network({actors:["x","y"],links:[{...links[0],delay:0}]}),/link/);
  assert.throws(()=>net.office("unregistered"));
});

test("a reprint circulating back to its first reader is not a new source", () => {
  const m=memory();
  assert.equal(audit(m).state,"unknown");
  const net=network({actors:["a","b"],links:[
    {id:"out",from:"a",to:"b",delay:1},{id:"back",from:"b",to:"a",delay:1}
  ]});
  let receiver=net.office("a"), letter=receiver.issue("watch",report("watch",true).claims);
  for (let t=1;t<=20;t++) {
    receiver.send(t%2 ? "out":"back",letter);
    net.advance(t);
    receiver=net.office(t%2?"b":"a");
    letter=receiver.read()[0].letter;
    if (t%2) m.add(letter);
  }
  assert.deepEqual(m.counts(),{copies:10,sources:1});
  assert.equal(audit(m,two).decision,"wait");
  m.add(report("newsdesk",true));
  assert.equal(audit(m,two).decision,"accept");
  assert.equal(audit(m,{...two,group:()=>"same office"}).decision,"wait");
});

test("unknown provenance is not corroboration and distrust does not establish a negation", () => {
  const m=memory();
  m.add(report(null,true));
  assert.equal(audit(m).state,"untrusted");
  m.add(report("watch",true));
  assert.equal(audit(m,two).decision,"wait");
  assert.equal(audit(m,{group:()=>null}).decision,"wait");
  assert.equal(audit(m).decision,"accept");
  assert.throws(()=>audit(m,{quorum:0}));
});

test("revisions supersede only the attributed source for the same proposition and date", () => {
  const a=memory();
  a.add(report("watch",true));
  a.add(report("rail",false));
  assert.equal(audit(a).decision,"review");
  a.add(report("rail",true,1));
  assert.equal(audit(a,two).decision,"accept");
  a.add(report("rail",false,0));
  a.add(report("rail",false,2,4));
  assert.equal(audit(a,two).decision,"accept");
  assert.equal(a.assess(topic,4).decision,"decline");
  a.add(report("rail",false,1));
  assert.equal(audit(a).decision,"review");
  assert.deepEqual(audit(a).against,["rail"]);
});

test("OC counterexample: same count and verdict are insufficient for the next document", () => {
  const x=memory(),y=memory();
  x.add(report("guard",true));
  y.add(report("engineer",true));
  assert.deepEqual(x.counts(),y.counts());
  assert.equal(audit(x,two).decision,audit(y,two).decision);
  for (const m of [x,y]) m.add(report("engineer",true));
  assert.equal(audit(x,two).decision,"accept");
  assert.equal(audit(y,two).decision,"wait");
});

const base={speech:"lie",policy:"accept",copies:true,evidence:true,mail:true};
const hearing=options=>lab.run(s,{...base,...options});
const voyage=(hearing, extra={})=>run(s,{mode:"loss",carrier:"road",hearing,...extra});

test("a lie and an honest error have identical public content, timings, beliefs and actions", () => {
  for (const policy of ["accept","verify","reject"]) {
    const a=hearing({policy}),b=hearing({policy,speech:"mistake"});
    assert.equal(a.length,16);
    const publicFields=({spoken,...visible})=>visible;
    assert.notEqual(a[5].spoken,b[5].spoken);
    assert.deepEqual(a.map(publicFields),b.map(publicFields));
  }
});

test("a port can refute the transmitted claim locally without telegraphing its ledger", () => {
  const a=voyage(base), b=voyage({...base,speech:"truth"});
  assert.deepEqual(a.result,b.result);
  assert.deepEqual(a.receipt,b.receipt);
  assert.match(a.timeline[7].destination,/противоречат/);
  assert.equal(a.timeline[10].copies,0);
  assert.equal(a.timeline[11].views[0].state,"unknown");
  assert.equal(a.timeline[11].views[1].state,"supported");
  assert.equal(a.timeline[11].entries[2].id,"V2");
  assert.deepEqual(a.traces.destination.docked,["V2"]);
  assert.equal(b.timeline[11].entries[2].id,"V1");
  assert.equal(a.timeline[11].claims.length,0);
  assert.equal(a.timeline[12].claims[0].id,"V2");
});

test("reprints do not meet the two-source rule, a separate observer can", () => {
  const a=voyage({...base,speech:"truth",policy:"verify"});
  assert.deepEqual(a.timeline.slice(11,15).map(d=>[d.copies,d.sources,d.removed]),
    [[1,1,0],[2,1,0],[3,1,0],[4,2,1]]);
  assert.equal(a.traces.entries[2].date,"1911-05-15");
  assert.equal(a.traces.claims[0].received,"1911-05-16");
  const b=voyage({...base,speech:"truth",policy:"reject",evidence:false});
  assert.equal(b.traces.removed,0);
  assert.equal(b.timeline[15].views[0].state,"untrusted");
  assert.equal(b.traces.claims.length,0);
});

test("the keeper's arrival opens a new dispute without rewriting earlier decisions", () => {
  const a=voyage(base), b=voyage({...base,evidence:false});
  const owner=({ownerMail,entries,claims,views,disputes})=>({ownerMail,entries,claims,views,disputes});
  assert.deepEqual(a.timeline.slice(0,14).map(owner),b.timeline.slice(0,14).map(owner));
  assert.deepEqual(a.traces.entries,b.traces.entries);
  assert.deepEqual(a.traces.disputes,[{id:"V2",opened:"1911-05-15"}]);
  assert.equal(a.timeline[14].claims[0].status,"open");
  assert.equal(a.timeline[15].claims[0].status,"review");
  assert.equal(a.traces.claims[0].received,"1911-05-13");
  assert.equal(a.traces.claims[0].notified,"1911-05-16");
  assert.equal(a.traces.removed,1);
  assert.equal(b.traces.claims[0].status,"open");
});

test("silence is indistinguishable from no contact, independent channels remain independent", () => {
  const silent=voyage({...base,speech:"silent",evidence:false});
  for (const carrier of ["none","forest"]) {
    const other=voyage({...base,evidence:false},{carrier});
    assert.deepEqual(silent.traces,other.traces);
    const publicFields=({truth,spoken,...visible})=>visible;
    assert.deepEqual(silent.timeline.map(publicFields),other.timeline.map(publicFields));
  }
  const onlyKeeper=voyage({...base,speech:"silent"});
  assert.equal(onlyKeeper.traces.entries[2].date,"1911-05-15");
  const isolated=voyage(base,{mail:false});
  assert.ok(isolated.traces.destination.reports.length);
  assert.equal(isolated.timeline[15].copies,0);
  assert.equal(isolated.traces.removed,0);
  assert.equal(isolated.traces.claims.length,0);
});

test("resolution and publication cannot alter material facts or received testimony", () => {
  const a=voyage(base);
  for (const resolution of ["macro","micro"]) {
    const b=voyage(base,{resolution});
    assert.deepEqual(a.timeline,b.timeline);
    assert.deepEqual(a.result,b.result);
    assert.deepEqual(a.traces,b.traces);
  }
  const c=voyage({...base,copies:false});
  assert.deepEqual(a.result,c.result);
  assert.deepEqual(a.traces.entries,c.traces.entries);
  assert.deepEqual(a.traces.claims,c.traces.claims);
});

test("the portable report embeds the actual kernel and needs no external scripts", () => {
  const html=fs.readFileSync(path.join(folder,"hearing-1911.html"),"utf8");
  for (const file of ["information.js","lab.js"])
    assert.ok(html.includes(fs.readFileSync(path.join(__dirname,file),"utf8")));
  assert.ok(!html.includes("<!--MODEL-->") && !/<script[^>]+src=/i.test(html));
});

test("visible attribution can mislead and a hidden pedigree cannot silently correct it", () => {
  const net=network({actors:["editor","customer"],links:[
    {id:"paper",from:"editor",to:"customer",delay:1}
  ]});
  const editor=net.office("editor"), reader=net.office("customer");
  for (const citation of ["trader-A","trader-B"])
    editor.send("paper",editor.issue(citation,[{topic:"price-rising",asOf:0,value:true}]));
  net.advance(1);
  const a=memory(),b=memory();
  for (const packet of reader.read()) {
    a.add(packet.letter);
    b.add(packet.letter);
  }
  assert.equal(a.assess("price-rising",0,two).decision,"accept");
  assert.equal(b.assess("price-rising",0,{...two,group:()=>"same firm"}).decision,"wait");
});

test("the keeper reports an uneventful passage without creating a casualty", () => {
  const a=voyage(base,{mode:"healthy"});
  assert.equal(a.timeline[14].sources,1);
  assert.deepEqual(a.timeline[14].views.map(v=>v.state),["opposed","opposed"]);
  assert.equal(a.traces.removed,0);
  assert.equal(a.traces.claims.length,0);
});
