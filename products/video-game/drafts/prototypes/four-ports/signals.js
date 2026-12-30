/* One physical voyage, separate locally available evidence for each recipient. */
"use strict";
const PassageReports = ((info) => {
  const ids = ["V1", "V2"];
  const display = iso => iso.split("-").reverse().join(".");
  const names = reports => reports.map(r => r.id).join(", ");
  function walk(route) {
    const goal = route === "road" ? 60 : 240;
    let km = 0;
    return () => {
      km = Math.min(goal, km + 20);
      return { km, reached: km === goal, died: km === 200 && km < goal };
    };
  }

  // This part belongs to the speaker. Only the spoken content can leave it.
  function account(seen, speech) {
    const other = seen === "V1" ? "V2" : "V1";
    const believed = speech === "mistake" ? other : seen;
    const stated = speech === "silent" ? null : speech === "lie" ? other : believed;
    return { believed, stated };
  }

  function run({ registry, dateAt, day, due, end, load, carrier, insured, post,
                 wrecks, docked, order, hearing = {} }) {
    const { speech = "truth", policy = "accept", copies = false, evidence = false } = hearing;
    if (!["truth","lie","mistake","silent"].includes(speech) ||
        !["accept","verify","reject"].includes(policy) || typeof copies !== "boolean" ||
        typeof evidence !== "boolean") throw Error("Invalid hearing");
    const accident = day + 2;
    const book = registry.create(), claims = [], disputes = [];
    let seq = 0;
    function record(id, t, action) {
      book.record({ seq: ++seq, id, action, date: dateAt(t),
        ...(action === "remove" && { reason: "loss" }) });
    }
    for (const id of ids) record(id, day, "admit");

    const origin = { departure: dateAt(day), order: null, reports: [] };
    const destination = { expected: dateAt(due), docked: null, reports: [] };
    const owner = { reports: [] }, ownerMail = [];
    const net = info.network({
      start: day,
      actors: ["station", "lighthouse", "destination", "origin", "owner", "insurer"],
      links: [
        { id:"courier", from:"station", to:"destination", delay:2 },
        { id:"logbook", from:"lighthouse", to:"destination", delay:8 },
        { id:"post", from:"destination", to:"origin", delay:t => {
          const arrival = post(t);
          return arrival === null ? null : arrival - t;
        } },
        { id:"messenger", from:"origin", to:"owner", delay:1 },
        { id:"gazette", from:"origin", to:"owner", delay:2 },
        { id:"bulletin", from:"origin", to:"owner", delay:3 },
        { id:"filing", from:"owner", to:"insurer", delay:1 },
      ],
    });
    const station = net.office("station"), light = net.office("lighthouse");
    const quay = net.office("destination"), office = net.office("origin");
    const firm = net.office("owner"), insurer = net.office("insurer");
    const atPort = info.memory(), atFirm = info.memory();
    const statement = (id, value) => ({ topic:id, asOf:accident, value });
    const rules = { quorum: policy === "verify" ? 2 : 1,
      group: source => policy === "reject" && source.startsWith("crew") ? null : source };

    // The port may contradict a report and still pass along its original text.
    // No implicit attachment of the local unloading record or the port's opinion.
    function note(ledger, packet) {
      for (const c of packet.letter.claims) if (c.value)
        ledger.reports.push({ id:c.topic, observed:dateAt(c.asOf), received:dateAt(packet.received) });
    }
    function collect() {
      for (const packet of quay.read()) {
        atPort.add(packet.letter);
        note(destination, packet);
        quay.send("post", packet.letter);
      }
      for (const packet of office.read()) {
        note(origin, packet);
        office.send("messenger", packet.letter);
        if (copies && packet.letter.source.startsWith("crew")) {
          office.send("gazette", packet.letter);
          office.send("bulletin", packet.letter);
        }
      }
      for (const packet of firm.read()) {
        note(owner, packet);
        atFirm.add(packet.letter);
        ownerMail.push({ source:packet.letter.source, received:dateAt(packet.received),
          claims:packet.letter.claims });
      }
    }

    function file(id, t, value) {
      if (insured) firm.send("filing", firm.issue("owner", [{ topic:id, asOf:t, value }]));
    }
    function decide(t) {
      // Read the entire day's mail before taking action. A contested earlier
      // write-off freezes this case. It cannot erase a register entry.
      const views = ids.map(id => ({ id, ...atFirm.assess(id, accident, rules) }));
      for (const v of views) {
        if (v.decision === "review" && book.status(v.id) === "removed" &&
          !disputes.some(d => d.id === v.id)) {
          disputes.push({ id:v.id, opened:dateAt(t) });
          file(v.id, t, false);
        }
      }
      if (!views.some(v => v.decision === "review") && !disputes.length) {
        for (const v of views) if (v.decision === "accept" && book.status(v.id) === "active") {
          record(v.id, t, "remove");
          file(v.id, t, true);
        }
      }
      return views;
    }
    function filings(t) {
      for (const packet of insurer.read()) {
        const { topic:id, value } = packet.letter.claims[0];
        if (value) claims.push({ id, owner:"F1", tonnes:load, status:"open", received:dateAt(t) });
        else {
          const i = claims.findIndex(c => c.id === id);
          if (i >= 0) claims[i] = { ...claims[i], status:"review", notified:dateAt(t) };
        }
      }
    }

    function portView() {
      if (destination.docked === null)
        return "По графику " + display(destination.expected) + " ожидаются V1 и V2. Подтверждения выхода нет.";
      const absent = ids.filter(id => !destination.docked.includes(id));
      let text = destination.docked.length ?
        "Разгрузили " + destination.docked.join(" и ") + "." : "Приёмки не было.";
      if (absent.length) text += " К сроку не дождались " + absent.join(" и ") + ".";
      for (const id of ids) {
        const { state, for: support } = atPort.assess(id, accident);
        if (state === "conflict") text += " Показания о гибели " + id + " противоречат записи о разгрузке.";
        if (state === "supported") text += " Получены показания о гибели " + id +
          (support.length > 1 ? " из двух источников." : ".");
      }
      if (absent.some(id => atPort.assess(id, accident).state === "unknown"))
        text += " Причина неизвестна.";
      return text;
    }
    function originView() {
      const request = origin.order ? " Получена заявка ещё на " + origin.order.tonnes + " т." : "";
      const news = origin.reports.length ? " Получены показания о гибели " + names(origin.reports) + "." : "";
      return display(origin.departure) + " в книге отметили выход V1 и V2." + request + news;
    }

    const timeline = [];
    let people = [], fate = "", spoken = "Показаний пока нет.";
    for (let t = day; t <= end; t++) {
      net.advance(t);
      // Optional observer has sight of both hulls on this stretch. It sends
      // its own account on schedule, even if the passage was uneventful.
      if (t === accident && evidence) light.send("logbook", light.issue("lighthouse",
        ids.map(id => statement(id, wrecks.includes(id)))));
      if (t === accident && wrecks.length) {
        if (carrier !== "none") people = wrecks.map((id, i) => ({
          move: walk(carrier), source: "crew" + (i + 1), seen: id,
        }));
        fate = people.length ? "Выжившие вышли на берег." : "Свидетелей с борта нет.";
      } else if (people.length) {
        people = people.filter(({ move, source, seen }) => {
          const { km, reached, died } = move();
          if (reached) {
            const { believed, stated } = account(seen, speech);
            if (stated) station.send("courier", station.issue(source,[statement(stated,true)]));
            spoken = !stated ? "Дошёл до станции, но промолчал." :
              stated !== believed ? "Помнит " + believed + ", намеренно назвал " + stated + "." :
              believed !== seen ? "Перепутал номера. Искренне назвал " + stated + "." :
              "На станции рассказал о гибели " + stated + ".";
            fate = stated ? "На 60-м км показания записали на почтовой станции." :
              "Выживший дошёл до станции.";
          } else if (died) {
            fate = "На 200-м км выжившие погибли. Передать известие не успели.";
          } else fate = "Выжившие прошли " + km + " км. Контакта пока нет.";
          return !reached && !died;
        });
      }
      if (t === due) {
        destination.docked = [...docked];
        // Positive identification at this quay rules out a total loss of that
        // hull on this passage. The absence of a hull proves no cause.
        if (docked.length) atPort.add(quay.issue("quay", docked.map(id => statement(id,false))));
      }
      if (order && order.day === t) origin.order = { tonnes: order.tonnes, received: dateAt(t) };
      collect();
      const views = decide(t);
      filings(t);
      if (t < day + 16) {
        const truth = t < accident || !wrecks.length ?
          (t < due ? "Обе баржи в пути." : "Обе баржи прибыли.") :
          display(dateAt(accident)) + (wrecks.length === 1 ? " затонула " : " затонули ") +
            wrecks.join(" и ") + ". " + fate;
        const removed = ids.filter(id => book.status(id) === "removed");
        timeline.push({ date: dateAt(t), truth, spoken,
          origin: originView(), destination: portView(),
          owner: removed.length ? "По показаниям сняли с баланса " +
            removed.join(" и ") + "." : "Оба судна на балансе. Списаний нет.",
          insurer: claims.length ? "Дата получения " + display(claims[0].received) + "." : "",
          entries: book.current().entries, ...book.counts(), claims: claims.slice(),
          views, ...atFirm.counts(), ownerMail: ownerMail.slice(), disputes: disputes.slice() });
      }
      if (t >= day + 15 && !people.length && net.idle() && (!order || order.day <= t)) break;
    }
    return { timeline, traces: { origin, destination, owner, claims, disputes,
      entries: book.current().entries, ...book.counts() } };
  }
  return Object.freeze({ run });
})(typeof module !== "undefined" && module.exports ? require("../information/information") : Information);
if (typeof module !== "undefined" && module.exports) module.exports = PassageReports;
