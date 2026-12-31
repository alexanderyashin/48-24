"use strict";
// One proposed operation and a local slice of the graph. The caller supplies
// free intervals [from, until) after reservations. A role occupies one unit.
// No hypothesis outcome, narrative target or actual invention date is an input.
const Opportunity = (() => {
  const name = x => typeof x==="string" && x.trim()!=="";
  const tick = n => Number.isSafeInteger(n) && n>=0;

  // Match every role to a different capacity unit. Reassign a versatile worker
  // if a more specialised one can do an earlier job.
  function assign(needs,free) {
    const users=new Map();
    function take(role,seen) {
      for (const item of free) {
        if (!item.roles.includes(needs[role]) || seen.has(item.id)) continue;
        seen.add(item.id);
        if (!users.has(item.id) || take(users.get(item.id),seen)) {
          users.set(item.id,role);
          return true;
        }
      }
      return false;
    }
    const ids=[];
    for (let i=0;i<needs.length;i++) if (!take(i,new Set())) return null;
    for (const [id,i] of users) ids[i]=id;
    return ids;
  }

  function first({site,now,until,duration,routes,offers}) {
    if (!name(site) || !tick(now) || !tick(until) || now>until || !tick(duration) || !duration ||
        !Array.isArray(routes) || !routes.length || !Array.isArray(offers)) throw new Error("Invalid operation");
    for (const r of routes) {
      if (!name(r.id) || !["supported","unknown","excluded"].includes(r.status) ||
          !Array.isArray(r.needs) || !r.needs.length || !r.needs.every(name) ||
          (r.status==="supported" && !name(r.source))) throw new Error("Invalid route");
    }
    for (const item of offers) {
      if (!name(item.site) || !name(item.id) || !tick(item.from) || !tick(item.until) || item.from>=item.until ||
          !Array.isArray(item.roles) || !item.roles.every(name)) throw new Error("Invalid offer");
    }
    const viable=routes.filter(r=>r.status==="supported");
    if (!viable.length) return {state:routes.some(r=>r.status==="unknown")?"unverified":"excluded"};
    const local=offers.filter(o=>o.site===site && o.until>now);
    const starts=new Set([now,...local.filter(o=>o.from>now).map(o=>o.from)]);
    for (const start of [...starts].sort((a,b)=>a-b)) {
      if (start>until-duration) break;
      const free=local.filter(o=>o.from<=start && o.until>=start+duration);
      for (const route of viable) {
        const ids=assign(route.needs,free);
        if (ids) return {state:"possible",route:route.id,source:route.source,start,finish:start+duration,ids};
      }
    }
    const missing=viable.map(r=>({route:r.id,roles:r.needs.filter(k=>!local.some(o=>o.roles.includes(k)))}));
    return {state:"blocked",missing};
  }
  return Object.freeze({first});
})();
if(typeof module!=="undefined" && module.exports) module.exports=Opportunity;
