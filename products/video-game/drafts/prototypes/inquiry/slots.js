"use strict";
const DelaySlots = (() => {
  const minutes = [0, 12, 30], quotas = [500, 300, 200];
  const validRank = rank => Number.isInteger(rank) && rank >= 0 && rank < 1000;

  // A cohort has stable ranks. Only physically fixed delays need individual storage.
  function create({ seed = 1, fixed = [] } = {}) {
    if (!Number.isInteger(seed) || seed < 1 || seed > 999 || !Array.isArray(fixed))
      throw new Error("Invalid delay configuration");

    // 449 is coprime to 1000, so no two ranks claim the same position.
    const position = rank => (449 * rank + 466 + 137 * (seed - 1)) % 1000;
    const anchors = new Map(), removed = [], left = quotas.slice();
    for (const { rank, delay } of fixed) {
      const bucket = minutes.indexOf(delay);
      if (!validRank(rank) || bucket < 0) throw new Error("Invalid fixed delay");
      if (anchors.has(rank)) throw new Error("Duplicate fixed rank");
      if (--left[bucket] < 0) throw new Error("Delay quota exceeded");
      anchors.set(rank, delay);
      removed.push(position(rank));
    }
    removed.sort((a, b) => a - b);

    function delay(rank) {
      if (!validRank(rank)) throw new Error("Invalid voyage rank");
      if (anchors.has(rank)) return anchors.get(rank);

      // Count removed positions strictly before this one, then use residual quotas.
      const pos = position(rank);
      let lo = 0, hi = removed.length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (removed[mid] < pos) lo = mid + 1;
        else hi = mid;
      }
      const index = pos - lo;
      return minutes[index < left[0] ? 0 : index < left[0] + left[1] ? 1 : 2];
    }
    return Object.freeze({ delay, counts: () => Object.freeze(quotas.slice()) });
  }
  return Object.freeze({ create });
})();
if (typeof module !== "undefined" && module.exports) module.exports = DelaySlots;
