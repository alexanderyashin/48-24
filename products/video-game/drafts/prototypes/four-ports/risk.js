"use strict";
const PassageRisk = (() => {
  // Independent exposure per passage. Geometric gaps skip whole runs of
  // survivors. Only casualties need physical identities. Stable fleet order,
  // unaffected by which hold happens to be open. Synthetic PRNG for replay.
  function casualties(n, probability, seed, district, date) {
    if(!(Number.isSafeInteger(n) && n > 0 && Number.isFinite(probability) &&
      probability >= 0 && probability <= 1 && Number.isSafeInteger(seed))) throw new Error("Invalid risk");
    if (probability === 0) return [];
    let state = seed | 0;
    for (const c of district + "/" + date) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
    function draw() {
      state = (state + 0x6d2b79f5) | 0;
      let z = Math.imul(state ^ (state >>> 15), state | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return (((z ^ (z >>> 14)) >>> 0) + 0.5) / 4294967296;
    }
    const ids = [], logSurvival = Math.log1p(-probability);
    for (let i = 0; i < n;) {
      i += 1 + Math.floor(Math.log(draw()) / logSurvival);
      if (i <= n) ids.push("V" + i);
    }
    return ids;
  }

  return Object.freeze({ casualties });
})();
if (typeof module !== "undefined" && module.exports) module.exports = PassageRisk;
