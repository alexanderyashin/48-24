"use strict";
// Each active question has one pending alarm. Only actual requests get here.
const Observation = (() => {
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const name = s => typeof s === "string" && s.trim().length;

  function create({ clock, open }) {
    const active = new Map();

    function arm(group) {
      if (!group.jobs.size) {
        group.cancel?.();
        group.probe?.close?.();
        active.delete(group.key);
        return;
      }
      let next = Infinity;
      for (const job of group.jobs) next = Math.min(next, job.at);
      if (group.cancel && group.next === next) return;
      group.cancel?.();
      group.next = next;
      group.cancel = clock.schedule(next, 1, now => {
        group.cancel = null;
        group.probe ??= open(group.address);
        const sample = Object.freeze({ at: now, value: group.probe.read(now) });
        const receivers = [];
        for (const job of group.jobs) {
          if (job.at !== now) continue;
          receivers.push(job.receive);
          if (job.every && job.every < job.until - now) job.at += job.every;
          else group.jobs.delete(job);
        }
        arm(group);
        for (const receive of receivers) receive(sample);
      }, "observation");
    }

    // One point, or a finite sequence in [at, until). No background poll.
    function request({ place, id, feature }, { at, every, until }, receive) {
      return clock.atPresent(now => {
        const once = every === undefined && until === undefined;
        if (![place, id, feature].every(name) || typeof receive !== "function" ||
            !valid(at) || at <= now ||
            (!once && (!valid(every) || !every || !valid(until) || until <= at)))
          throw new Error("Invalid observation request");
        const key = JSON.stringify([place, id, feature]);
        if (!active.has(key)) active.set(key, {
          key, address: Object.freeze({ place, id, feature }), jobs: new Set()
        });
        const group = active.get(key);
        const job = { at, every, until, receive };
        group.jobs.add(job);
        arm(group);
        return () => clock.atPresent(() => {
          if (!group.jobs.delete(job)) return false;
          arm(group);
          return true;
        });
      });
    }

    function next({ place, id, feature }) {
      return active.get(JSON.stringify([place, id, feature]))?.next ?? null;
    }
    return Object.freeze({ request, next });
  }
  return Object.freeze({ create });
})();
if (typeof module !== "undefined" && module.exports) module.exports = Observation;
