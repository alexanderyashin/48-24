/* One shift, independent approaches. Only the author sees all endpoints. */
"use strict";
const PortTrial = ((Clock, Archive, Reports) => {
  const START = 480, URGENT = 630, CLOSE = 1080, DAY = 1440;
  const INPUT = 0, REGISTER = 1, RECEIVE = 2, PRINT = 3;
  const modes = new Map([["remote", DAY], ["district", 60], ["local", 1]]);
  const sample = [{ id: "Б-1", eta: 617 }, { id: "Б-2", eta: 643 }, { id: "Б-3", eta: 965 }];
  const valid = n => Number.isSafeInteger(n) && n > 0;
  function create({ mode = "remote", urgent = false, line = true, delay = 120,
                    routes = sample, clock = Clock.create(START) } = {}) {
    if (clock.now() !== START || (!modes.has(mode) && mode !== "visit") ||
        !valid(delay) || !valid(delay + CLOSE + DAY)) throw new Error("Invalid trial");
    const archive = Archive.create("port-archive");
    const net = Reports.network({ actors: ["port", "office"], start: START,
      links: [{ id: "wire", from: "port", to: "office", delay }] });
    const port = net.office("port"), office = net.office("office");
    const inbound = [], register = [], received = new Map();
    const demand = new Map(), stamps = new Map();
    let alarm = null, printing = false, printed = null;
    let batches = 0, sent = 0, delivered = 0, announced = 0;
    const validETA = t => valid(t) && t >= START && t <= CLOSE;
    const ids = new Set();
    for (const { id, eta } of routes) {
      if (typeof id !== "string" || !id.trim() || ids.has(id) || !validETA(eta))
        throw new Error("Invalid route");
      ids.add(id);
      inbound.push({ id, eta });
    }
    const order = (a,b) => a.eta - b.eta || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    inbound.sort(order);

    function receive(t) {
      net.advance(t);
      for (const { letter } of office.read()) {
        delivered++;
        for (const claim of letter.claims) received.set(claim.topic, claim.asOf);
      }
      if (printing) return;
      printing = true;
      const edition = START + DAY * Math.ceil((t - START) / DAY);
      clock.schedule(edition, PRINT, at => {
        printed = { at, ids: [...received.keys()] };
        printing = false;
      }, "выпуск карты");
    }
    function dispatch(t) {
      if (!line || announced === register.length) return;
      net.advance(t);
      const claims = register.slice(announced).map(row =>
        ({ topic: row.id, asOf: row.arrived, value: true }));
      port.send("wire", port.issue("port", claims));
      announced = register.length;
      sent++;
      clock.schedule(t + delay, RECEIVE, receive, "доставка в контору");
    }

    // The first unresolved approach determines the next routine wake.
    function cadence() {
      let minutes = modes.get(mode) ?? DAY;
      for (const period of demand.values()) minutes = Math.min(minutes, period);
      return minutes;
    }
    function collect(t) {
      if (register.length === inbound.length || inbound[register.length].eta > t) return;
      batches++;
      while (inbound[register.length]?.eta <= t) {
        const { id, eta } = inbound[register.length];
        register.push({ id, arrived: eta });
        stamps.set(id, t); // Author diagnostic, never sent or archived.
      }
    }
    function plan() {
      if (alarm) alarm();
      alarm = null;
      if (!inbound.length) return;
      const period = cadence(), first = inbound[register.length];
      const at = first && period !== DAY ? Math.ceil(first.eta / period) * period : CLOSE;
      alarm = clock.schedule(at, REGISTER, t => {
        alarm = null;
        collect(t);
        if (t < CLOSE) return plan();
        archive.apply({ to: "port-archive", kind: "seal", book: "D1",
          id: "seal-D1", at: t, rows: register });
        dispatch(t);
      }, at === CLOSE ? "закрытие ведомости" : "регистрация в порту");
    }

    // These are local inputs. They give no one remote access to the register.
    function attention(key, level) {
      const t = clock.now();
      if (t >= CLOSE || !key || (level !== null && !modes.has(level)))
        throw new Error("Invalid change of attention");
      const prior = cadence();
      if (level === null) demand.delete(key);
      else demand.set(key, modes.get(level));
      if (prior === cadence()) return;
      collect(t);
      plan();
    }
    function revise(id, eta) {
      const t = clock.now();
      const index = inbound.findIndex(r => r.id === id);
      if (index < 0 || inbound[index].eta <= t || (eta !== null && (!validETA(eta) || eta <= t)))
        throw new Error("Cannot revise an elapsed approach or add a past ETA");
      if (eta === null) inbound.splice(index, 1);
      else inbound[index].eta = eta;
      inbound.sort(order);
      plan();
    }
    function request(at) {
      if (!validETA(at) || at >= CLOSE) throw new Error("Invalid request");
      return clock.schedule(at, INPUT, t => {
        collect(t);
        dispatch(t);
        plan();
      }, "срочная сводка");
    }
    if (mode === "visit") {
      clock.schedule(630, INPUT, () => attention("visit", "local"), "приход героя в порт");
      clock.schedule(660, INPUT, () => attention("visit", null), "уход героя из порта");
    }
    if (urgent) request(URGENT);
    plan();

    function inspect() {
      const at = clock.now();
      return { at, cadence: cadence(), batches, operations: clock.count(), sent, delivered,
        book: archive.read("D1"), sheet: printed && { at: printed.at, ids: [...printed.ids] },
        next: clock.peek(), vessels: inbound.map(({ id, eta }) =>
          ({ id, eta, present: eta <= at, registered: stamps.get(id) ?? null })) };
    }
    return Object.freeze({ clock, request, inspect,
      attention: (key, level) => clock.atPresent(() => attention(key, level)),
      revise: (id, eta) => clock.atPresent(() => revise(id, eta)) });
  }

  function time(t) {
    const pad = x => String(x).padStart(2, "0");
    return (t >= DAY ? (5 + Math.floor(t / DAY)) + " мая " : "") +
      pad(Math.floor(t / 60) % 24) + ":" + pad(t % 60);
  }
  function run({ mode = "remote", urgent = false, line = true, at = CLOSE } = {}) {
    function replay(mode) {
      const trial = create({ mode, urgent, line });
      trial.clock.advanceTo(at);
      return trial.inspect();
    }
    const labels = { remote: "Раз в сутки", district: "Раз в час", local: "Поминутно" };
    const trials = new Map([...modes.keys()].map(k => [k, replay(k)]));
    const s = trials.get(mode) ?? replay(mode);
    const names = { 1: labels.local, 60: labels.district, 1440: labels.remote };
    const note = !line && at >= CLOSE ? "Ведомость закрыта. Без связи она остаётся в порту. Контора ничего не получила." :
      at >= CLOSE ? "Ведомость закрыта. В ней сохранено время каждого прихода." :
      urgent && at < URGENT ? "Ближайшее поручение требует сводки в 10:30." :
      s.cadence === DAY ? "Порт ждёт вечерней ведомости. Уже прибывшие суда могут ещё не попасть в неё." :
      s.cadence === 60 ? "Порт отмечает приходы к концу часа. Пустые часы пропускает." :
      "Порт отмечает каждый новый приход сразу. Пустые минуты пропускает.";
    return { cadence: names[s.cadence], note,
      vessels: s.vessels.map(v => ({ id: v.id, arrival: time(v.eta),
        physical: v.present ? "Прибыло" : "Нет прихода",
        registered: v.registered === null ? "—" : time(v.registered) })),
      batches: s.batches, operations: s.operations, sent: s.sent, delivered: s.delivered,
      archive: s.book ? "Ведомость от " + time(s.book.sealedAt) + " · судов " + s.book.rows.length :
        "Пока нет закрытой ведомости",
      sheet: s.sheet ? time(s.sheet.at) + " · " + s.sheet.ids.join(", ") :
        s.delivered ? "Старый лист. Сведения ждут выпуска" : "Старый лист. Новых сведений нет",
      next: s.next ? time(s.next.at) + " · " + s.next.label : "Нет назначенных действий",
      comparison: [...trials].map(([key, { batches, operations }]) =>
        ({ name: labels[key], batches, operations })) };
  }
  return Object.freeze({ create, run });
})(...(typeof module !== "undefined" && module.exports ?
  [require("./clock"), require("./archive"), require("../information/information")] :
  [SimulationClock, PortArchive, Information]));
if (typeof module !== "undefined" && module.exports) module.exports = PortTrial;
