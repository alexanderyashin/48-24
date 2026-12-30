/* One timeline, ordered by minute, phase and insertion. Only future work is stored. */
"use strict";
const SimulationClock = (() => {
  const valid = x => Number.isSafeInteger(x) && x >= 0;
  const before = (a, b) => a.at !== b.at ? a.at < b.at :
    a.phase !== b.phase ? a.phase < b.phase : a.order < b.order;

  function create(start = 0) {
    if (!valid(start)) throw new Error("Invalid start");
    let now = start, phase = null, completed = -1, order = 0, count = 0;
    const queue = [];

    // Keep an index on each pending entry so a changed ETA can withdraw
    // its alarm immediately, even when it is below the root of the heap.
    function put(i, event) {
      queue[i] = event;
      event.index = i;
    }
    function insert(i, event) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (!before(event, queue[parent])) break;
        put(i, queue[parent]);
        i = parent;
      }
      put(i, event);
    }
    function remove(event) {
      let i = event.index;
      if (i < 0) return false;
      event.index = -1;
      const last = queue.pop();
      if (last === event) return true;
      while (2 * i + 1 < queue.length) {
        let child = 2 * i + 1;
        if (child + 1 < queue.length && before(queue[child+1], queue[child])) child++;
        if (!before(queue[child], last)) break;
        put(i, queue[child]);
        i = child;
      }
      insert(i, last);
      return true;
    }
    function schedule(at, rank, action, label = "") {
      if (!valid(at) || !valid(rank) || typeof action !== "function" || at < now ||
          (at === now && rank <= completed)) {
        throw new Error("Invalid or retroactive signal");
      }
      const event = { at, phase: rank, action, label, order: order++ };
      insert(queue.length, event);
      return () => remove(event);
    }
    function advanceTo(target) {
      if (phase !== null || !valid(target) || target < now) throw new Error("Invalid advance");
      while (queue.length && queue[0].at <= target) {
        const event = queue[0];
        remove(event);
        now = event.at;
        completed = event.phase;
        phase = event.phase;
        count++;
        try { event.action(now); } finally { phase = null; }
      }
      if (target > now) completed = -1;
      now = target;
    }
    function peek() {
      if (!queue.length) return null;
      const { at, phase, label } = queue[0];
      return { at, phase, label };
    }
    return Object.freeze({ now: () => now, atPresent: action => action(now), schedule, advanceTo, peek,
      pending: () => queue.length, count: () => count });
  }

  // Gameplay adapter. No virtual advance or speed control on this interface.
  function live({ start = 0, nowMs = () => performance.now(),
                  setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
    const clock = create(start), origin = nowMs();
    let alarm = null, due = null, running = false;
    const minute = () => start + Math.floor((nowMs() - origin) / 60000);
    function arm() {
      const next = clock.peek()?.at ?? null;
      if (running || due === next) return;
      if (due !== null) clearTimer(alarm);
      due = next;
      if (next === null) return;
      const delay = (next - start) * 60000 - (nowMs() - origin);
      alarm = setTimer(() => {
        due = null;
        sync();
      }, Math.min(2147483647, Math.max(0, delay)));
    }
    // Read the host clock once for the whole input, including nested
    // cancellations. A minute boundary mid-edit must not run a stale alarm.
    function atPresent(action) {
      if (running) return action(clock.now());
      running = true;
      try {
        clock.advanceTo(minute());
        return action(clock.now());
      } finally {
        running = false;
        arm();
      }
    }
    function sync() {
      return atPresent(t => t);
    }
    function schedule(...args) {
      const cancel = atPresent(() => clock.schedule(...args));
      return () => atPresent(cancel);
    }
    return Object.freeze({ now: sync, atPresent, schedule, peek: clock.peek,
      pending: clock.pending, count: clock.count });
  }
  return Object.freeze({ create, live });
})();
if (typeof module !== "undefined" && module.exports) module.exports = SimulationClock;
