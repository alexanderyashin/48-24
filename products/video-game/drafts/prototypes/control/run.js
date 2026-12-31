"use strict";
// Usage: node run.js [--predict | --json]. The prediction path does not open observations.json.
const control=require("./control");
const world=require("../../../../../world/economy/drafts/resources-and-supply/flow-example.json");
const inputs=require("./conditions.json");
const mode=process.argv[2]||"--summary";
if(!["--summary","--predict","--json"].includes(mode) || process.argv.length>3)
  throw new Error("Usage: node run.js [--predict | --json]");
const run=control.predict(world,inputs);
if (mode==="--predict") {
  console.log(JSON.stringify(run,null,2));
} else {
  const report=control.report(run,require("./observations.json"));
  if (mode==="--json") console.log(JSON.stringify({run,report},null,2));
  else {
    const {months,dispatches,nodes,lanes,storageLimitKg}=run.network;
    const brief=({score,episode})=>({score,episode});
    console.log(JSON.stringify({protocol:run.protocol,months,dispatches,nodes,lanes,storageLimitKg,
      syntheticIndex:brief(report.network),conditionalCanada:brief(report.canada)},null,2));
  }
}
