/* Local evidence for binary propositions. No inputs from world truth or author intent. */
"use strict";
const Information = (() => {
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  const time = t => Number.isSafeInteger(t) && t >= 0;
  const name = x => typeof x === "string" && x.trim().length > 0;
  const key = (topic, asOf) => JSON.stringify([topic, asOf]);

  // Only public fields enter a document. Source is visible attribution, not
  // a hidden pointer to the actual observer. Relaying preserves the citation.
  function documentOf(source, claims) {
    check(source === null || name(source), "Invalid attribution");
    check(Array.isArray(claims) && claims.length, "Empty document");
    return Object.freeze({ source, claims: Object.freeze(claims.map(c => {
      const { topic, asOf, value, revision = 0 } = c;
      check(name(topic) && time(asOf) && typeof value === "boolean" && time(revision),
        "Invalid claim");
      return Object.freeze({ topic, asOf, value, revision });
    })) });
  }

  // The host advances the clock. Each participant gets only its own endpoint.
  // A delay function may return null for an unavailable route. No automatic
  // receipt or indication of the fate of a message travels back to the sender.
  function network({ actors, links, start = 0 }) {
    check(time(start) && actors.every(name) && new Set(actors).size === actors.length,
      "Invalid actors or start time");
    const boxes = new Map(actors.map(id => [id, []]));
    const lines = new Map(), pending = new Map(), offices = new Map();
    for (const { id, from, to, delay } of links) {
      check(name(id) && !lines.has(id) && boxes.has(from) && boxes.has(to) &&
        (typeof delay === "function" || (time(delay) && delay > 0)), "Invalid link");
      lines.set(id, { from, to, delay });
    }
    let now = start;
    function advance(t) {
      check(time(t) && t >= now, "Cannot rewind");
      const dates = [...pending.keys()].filter(at => at <= t).sort((a,b) => a-b);
      for (const at of dates) {
        for (const { to, packet } of pending.get(at)) boxes.get(to).push(packet);
        pending.delete(at);
      }
      now = t;
    }
    function office(id) {
      check(boxes.has(id), "No such office");
      if (offices.has(id)) return offices.get(id);
      // A holder can publish a new statement or forward a document it read.
      // No process-wide sequence numbers or object identities cross the link.
      const held = new WeakSet();
      function issue(source, claims) {
        const letter = documentOf(source, claims);
        held.add(letter);
        return letter;
      }
      function send(via, letter) {
        const link = lines.get(via);
        check(link?.from === id && held.has(letter), "No access to document or link");
        const dt = typeof link.delay === "function" ? link.delay(now) : link.delay;
        if (dt === null) return;
        check(time(dt) && dt > 0 && time(now + dt), "Invalid delay");
        const received = now + dt;
        if (!pending.has(received)) pending.set(received, []);
        const copy = documentOf(letter.source, letter.claims);
        pending.get(received).push({ to: link.to,
          packet: { from: id, via, sent: now, received, letter: copy } });
      }
      function read() {
        return boxes.get(id).splice(0).map(packet => {
          held.add(packet.letter);
          return Object.freeze({ ...packet, readAt: now });
        });
      }
      const endpoint = Object.freeze({ issue, send, read, unread: () => boxes.get(id).length });
      offices.set(id, endpoint);
      return endpoint;
    }
    return Object.freeze({ advance, office, idle: () => pending.size === 0 });
  }

  // Sufficient state for the declared queries: document counts, visible
  // attributions, latest version and polarities per question and source.
  // A source can amend its own account. Delayed reprints cannot undo that.
  function memory() {
    const questions = new Map(), sources = new Set();
    let copies = 0;
    function add(letter) {
      const { source, claims } = documentOf(letter.source, letter.claims);
      copies++;
      if (source !== null) sources.add(source);
      for (const {topic, asOf, revision, value} of claims) {
        const k = key(topic, asOf);
        if (!questions.has(k)) questions.set(k, new Map());
        const versions = questions.get(k);
        const old = versions.get(source);
        if (old && old.revision > revision) continue;
        const mask = old?.revision === revision ? old.mask : 0;
        versions.set(source, { revision, mask: mask | (value ? 1 : 2) });
      }
    }
    // A local rule can distrust a source or treat multiple named outlets
    // as one family of evidence. Anonymous reports never satisfy a quorum.
    function assess(topic, asOf, { group = source => source, quorum = 1 } = {}) {
      check(name(topic) && time(asOf) && time(quorum) && quorum > 0, "Invalid inquiry");
      const versions = questions.get(key(topic, asOf));
      const yes = new Set(), no = new Set();
      let ignored = 0;
      for (const [source, entry] of versions ?? []) {
        const family = source === null ? null : group(source, topic, asOf);
        check(family === null || name(family), "Invalid source group");
        if (family === null) { ignored++; continue; }
        if (entry.mask & 1) yes.add(family);
        if (entry.mask & 2) no.add(family);
      }
      const state = !versions ? "unknown" :
        !yes.size && !no.size ? "untrusted" :
        yes.size && no.size ? "conflict" :
        yes.size ? "supported" : "opposed";
      const decision = state === "conflict" ? "review" :
        yes.size >= quorum ? "accept" : no.size >= quorum ? "decline" : "wait";
      return { state, decision, for: [...yes].sort(), against: [...no].sort(), ignored };
    }
    return Object.freeze({ add, assess, counts: () => ({ copies, sources: sources.size }) });
  }
  return Object.freeze({ network, memory });
})();
if (typeof module !== "undefined" && module.exports) module.exports = Information;
