"use strict";
// 7 May. Local shift minutes start at midnight. Route times start on 1 May.
const ConeLab = ((Clock, Reports, Slots, Index, Observation, Ports) => {
  const START = 600, CLOSE = 1080, DAY = 1440, TODAY = 6 * DAY;
  const leg = Object.freeze({ destination: "Б", departed: 617,
    group: "А→Б/01.05", rank: 16, stay: 30 });
  const address = Object.freeze({ place: leg.destination, feature: "inPort",
    id: JSON.stringify([leg.group, leg.rank]) });
  const pad = x => String(x).padStart(2, "0");
  const stamp = t => pad(Math.floor(t / 60)) + ":" + pad(t % 60);

  function create({ mode = "call", seed = 1, clock = Clock.create(START) } = {}) {
    if (!["idle", "blocked", "call", "watch", "cut"].includes(mode) ||
        ![1, 3, 40].includes(seed) || clock.now() !== START)
      throw new Error("Invalid shift");

    const slots = Slots.create({ seed });
    const index = Index.create();
    // A group window is only a bound. It does not assert an arrival.
    index.put({ id: leg.group, place: leg.destination, feature: "inPort",
      from: leg.departed + 5 * DAY, until: leg.departed + 7 * DAY + leg.stay, count: 1000 });
    let balance = null, examined = 0, accepted = false, last = null;
    const checks = []; // author counters only, bounded by the test shift
    clock.schedule(CLOSE, 0, () => {
      const flow = slots.batch({ departed: leg.departed, tonnes: 1 });
      const today = flow.arrivals.find(row => TODAY <= row.at && row.at <= TODAY + CLOSE);
      const arrivals = today?.count ?? 0;
      const departures = today && today.at + leg.stay <= TODAY + CLOSE ? today.count : 0;
      balance = Object.freeze({ arrivals, departures, atClose: arrivals - departures,
        group: slots.counts().reduce((a,b) => a+b, 0) });
    }, "daily");

    const demand = Observation.create({ clock, open({ place, id, feature }) {
      if (id !== address.id) throw new Error("Unknown trip");
      // Cache the stable passage outcome only while this task is active.
      let visit;
      return { read(at) {
        const t = TODAY + at;
        if (!index.match({ id: leg.group, place, feature, at: t }).rows.length) return false;
        if (visit === undefined) {
          const days = slots.days(leg.rank);
          visit = days === null ? null : Ports.times({
            departed: leg.departed, travel: days * DAY, wait: 0, service: leg.stay
          });
          examined++;
        }
        return visit !== null && Ports.inPort(visit, t);
      } };
    } });

    const watch = mode === "watch";
    const network = Reports.network({ actors: ["office", "port"], start: START, links: [
      { id: "order", from: "office", to: "port", delay: () => mode === "blocked" ? null : 2 },
      { id: "reply", from: "port", to: "office", delay: () => mode === "cut" ? null : 7 }
    ] });
    const office = network.office("office"), port = network.office("port");
    function report(sample) {
      checks.push(sample);
      network.advance(sample.at);
      const claim = { topic: "inPort", asOf: sample.at, value: sample.value };
      port.send("reply", port.issue("port", [claim]));
      if (network.idle()) return;
      clock.schedule(sample.at + 7, 2, t => {
        network.advance(t);
        const [packet] = office.read();
        const [received] = packet.letter.claims;
        last = Object.freeze({ asOf: received.asOf, value: received.value, heard: t });
      }, "delivery");
    }
    if (mode !== "idle") {
      office.send("order", office.issue("office", [
        { topic: address.id, asOf: START, value: watch }
      ]));
      if (!network.idle()) clock.schedule(START + 2, 0, t => {
        network.advance(t);
        const [order] = port.read()[0].letter.claims;
        accepted = true;
        demand.request({ ...address, id: order.topic }, order.value ?
          { at: t + 8, every: 5, until: 660 } : { at: t + 18 }, report);
      }, "order");
    }

    // Only the received, dated statement updates the character's knowledge.
    function player() {
      const at = clock.now();
      if (last) return { at, last, report: "В " + stamp(last.heard) +
        " порт сообщил, что в " + stamp(last.asOf) +
        (last.value ? " баржа была в порту Б." : " баржи в порту Б не было.") };
      return { at, last: null, report: mode === "idle" ? "Свежих сведений о барже нет." :
        at < 635 ? "Запрос отправлен. Ответа пока нет." : "Ответ в срок не получен." };
    }
    function inspect() {
      const next = demand.next(address);
      const phase = mode === "idle" ? "Телефон доступен. Поручений нет." :
        mode === "blocked" ? "Поручение не дошло до порта." :
        !accepted ? "Поручение ещё в пути." :
        next !== null ? "Следующая проверка в " + stamp(next) + ". Остальные рейсы идут общим счётом." :
        mode === "cut" ? "В порту проверили. Обратная связь оборвалась." :
        last?.asOf !== checks.at(-1)?.at ? "Проверка закончена. Ответ ещё в пути." :
        "Поручение выполнено. Новых проверок нет.";
      return { phase, checks: checks.slice(), daily: Number(balance !== null), balance, examined, next,
        cadence: next === null ? "Раз в сутки по группе" : watch ?
          "Каждые 5 минут до 11:00" : "Один раз в 10:20" };
    }
    return Object.freeze({ player, inspect });
  }

  // Harness only. A slider replays the shift, never rewinds the game clock.
  function run({ at = 627, ...options } = {}) {
    if (!Number.isInteger(at) || at < START || at > CLOSE) throw new Error("Outside shift");
    const clock = Clock.create(START);
    const trial = create({ ...options, clock });
    clock.advanceTo(at);
    return { ...trial.player(), ...trial.inspect() };
  }
  return Object.freeze({ create, run });
})(...(typeof module !== "undefined" && module.exports ?
  [require("../clock/clock"), require("../information/information"), require("../inquiry/slots"),
    require("./index"), require("./observation"), require("./ports")] :
  [SimulationClock, Information, PassageSlots, ContactIndex, Observation, PortGroups]));
if (typeof module !== "undefined" && module.exports) module.exports = ConeLab;
