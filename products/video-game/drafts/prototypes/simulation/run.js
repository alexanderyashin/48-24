"use strict";
const fs=require("node:fs");
const Simulator=require("./simulator");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const args=process.argv.slice(2);
let input, resume=null, until=372, mode;
const seen=new Set();
while(args.length) {
  const key=args.shift();
  if(seen.has(key)) throw new Error("Duplicate option "+key);
  seen.add(key);
  if(key==="--until") until=Number(args.shift());
  else if(key==="--options") input=JSON.parse(args.shift());
  else if(key==="--resume") {
    const saved=JSON.parse(fs.readFileSync(args.shift(),"utf8"));
    if(!saved.checkpoint || !saved.options || input!==undefined) throw new Error("Invalid saved run");
    input={money:!!saved.checkpoint.industry?.money,
      labour:!!saved.checkpoint.industry?.labour,family:!!saved.checkpoint.industry?.family,
      property:!!saved.checkpoint.industry?.property,...saved.options};
    resume=saved.checkpoint;
  } else if(!mode && ["--predict","--checkpoint","--json"].includes(key)) mode=key;
  else throw new Error("Unknown or conflicting argument "+key);
}
if(resume && seen.has("--options")) throw new Error("Use saved options on resume");
const options=Simulator.config(input===undefined?{}:input);
const output=Simulator.run(world,options,{until,resume});
const emit=value=>console.log(JSON.stringify(value));
if(mode==="--checkpoint") emit({options,checkpoint:output.checkpoint});
else if(mode==="--predict" || resume || until<372) emit({options,output});
else {
  const baseline=require("../control/control").free(world);
  const report=Simulator.compare(output,baseline,require("../control/observations.json"));
  if(mode==="--json") emit({options,output,report});
  else {
    const events={};
    for(const e of report.events) events[e.type]=(events[e.type]??0)+1;
    console.log(JSON.stringify({fixture:world.id,synthetic:true,months:output.series.length,
      initialPlants:output.series[0].industry.active,events,end:report.rows.at(-1),
      wapePercent:{model:report.score.model,fixed:report.fixed.model,flat:report.score.flat},
      directions:[report.score.hits,report.score.changes],episode:report.episode},null,2));
  }
}
