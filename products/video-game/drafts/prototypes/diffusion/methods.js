"use strict";
// Three small, synthetic acceptance tests. The solver sees the local condition.
// A recipient gets the observation and diagnostic, never that condition up front.
const Methods = (() => {
  function countOnce(boundary, resume) {
    const jobs=[1,2,3,4], work=[...jobs.slice(0,boundary),...jobs.slice(resume,resume+4-boundary)];
    return jobs.filter(id=>work.filter(x=>x===id).length===1).length;
  }
  const specs={
    parts:{
      cost:3, source:0, local:2, peer:-2, prerequisite:"gauge",
      measure(setting, offset) {
        const deviations=[-1,0,0,1].map(x=>x+offset-setting);
        const good=deviations.filter(x=>Math.abs(x)<=1).length;
        const feedback=deviations.reduce((a,b)=>a+b)/4;
        return {good,pass:good===4,feedback};
      }
    },
    shifts:{
      cost:1, source:1, local:2, peer:3, prerequisite:"authority",
      measure(resume, completed) {
        const good=countOnce(completed,resume);
        return {good,pass:good===4,feedback:completed-resume};
      }
    },
    consignment:{
      cost:8, source:2, local:3, peer:1, prerequisite:"dealer",
      measure(small, requested, pays) {
        // Four units costing 2 each. Sell matching sizes, net 3 per sale.
        const good=Math.min(small,requested)+Math.min(4-small,4-requested);
        const received=pays?good*3:0;
        return {good,received,receivable:good*3-received,unsold:4-good,
          pass:good===4 && received>=8,feedback:requested-small};
      }
    }
  };
  Object.values(specs).forEach(Object.freeze);
  return Object.freeze(specs);
})();
if(typeof module!=="undefined" && module.exports) module.exports=Methods;
