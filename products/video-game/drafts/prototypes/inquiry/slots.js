"use strict";
const PassageSlots = (() => {
  const size = 1000, outcomes = [5, 6, 7, null], day = 1440;
  const validRank = rank => Number.isInteger(rank) && rank >= 0 && rank < size;
  const validAmount = n => Number.isSafeInteger(n) && n >= 0;

  // For a standalone leg only. The caller supplies one stable uniform
  // variate per world/leg, never a new random value for a later inquiry.
  function single({ departed, risk, draw }) {
    if (!validAmount(departed + 7 * day) || !validAmount(departed) ||
        !Number.isFinite(risk) || risk < 0 || risk > 1 ||
        !Number.isFinite(draw) || draw < 0 || draw >= 1)
      throw new Error("Invalid passage");
    if (draw < risk) return null;
    const days = 5 + Math.min(2, Math.floor(3 * ((draw - risk) / (1 - risk))));
    return departed + days * day;
  }

  // Group members share a risk class and duration law. Only a homogeneous
  // dispatch (one departure, destination and payload) can use batch().
  function create({ seed = 1, fixed = [], risk = 0.01 } = {}) {
    if (!Number.isInteger(seed) || seed < 1 || seed > 999 || !Array.isArray(fixed))
      throw new Error("Invalid passage configuration");
    if (!Number.isFinite(risk) || risk < 0 || risk > 1 || risk !== Math.round(size * risk) / size)
      throw new Error("Invalid loss risk");
    const losses = Math.round(size * risk) || 0;
    const survivors = size - losses, each = Math.floor(survivors / 3);
    const quotas = [each + (survivors % 3 > 0), each + (survivors % 3 > 1), each, losses];

    // 449 is coprime to 1000, so no two ranks claim the same position.
    const position = rank => (449 * rank + 466 + 137 * (seed - 1)) % size;
    const anchors = new Map(), removed = [], left = quotas.slice();
    for (const { rank, days } of fixed) {
      const bucket = outcomes.indexOf(days);
      if (!validRank(rank) || bucket < 0) throw new Error("Invalid fixed passage");
      if (anchors.has(rank)) throw new Error("Duplicate fixed rank");
      if (--left[bucket] < 0) throw new Error("Passage quota exceeded");
      anchors.set(rank, days);
      removed.push(position(rank));
    }
    removed.sort((a, b) => a - b);

    function days(rank) {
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
      let index = pos - lo;
      for (let i = 0; i < 3; i++) {
        if (index < left[i]) return outcomes[i];
        index -= left[i];
      }
      return null;
    }

    // Only the three potential arrival dates and a loss total matter at this scale.
    function batch({ departed, tonnes }) {
      if (!validAmount(departed) || !validAmount(tonnes) || !validAmount(tonnes * size))
        throw new Error("Invalid departure or payload");
      const arrivals = [];
      for (let i = 0; i < 3; i++) {
        const count = quotas[i];
        if (!count) continue;
        const at = departed + outcomes[i] * day;
        if (!validAmount(at)) throw new Error("Arrival time out of range");
        arrivals.push(Object.freeze({ at, count, tonnes: count * tonnes }));
      }
      const lost = Object.freeze({ count: losses, tonnes: losses * tonnes });
      return Object.freeze({ arrivals: Object.freeze(arrivals), lost });
    }
    return Object.freeze({ days, counts: () => Object.freeze(quotas.slice()), batch });
  }
  return Object.freeze({ create, single });
})();
if (typeof module !== "undefined" && module.exports) module.exports = PassageSlots;
