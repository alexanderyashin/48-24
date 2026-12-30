/* A bounded author comparison. Only the diagnostic view sees all recipients. */
"use strict";
const PassageReports = (() => {
  // Synthetic distance, pace and endurance. A person carries only what
  // they saw aboard their own vessel. A stop before first contact is final.
  function walk(route) {
    const goal = route === "road" ? 60 : 240;
    let km = 0;
    return () => {
      km = Math.min(goal, km + 20);
      return { km, reached: km === goal, died: km === 200 && km < goal };
    };
  }

  function run({ registry, dateAt, day, due, end, load, carrier, insured, post,
                 wrecks, docked, order }) {
    const ids = ["V1", "V2"], book = registry.create(), claims = [];
    let seq = 0;
    function record(id, t, action) {
      book.record({ seq: ++seq, id, action, date: dateAt(t),
        ...(action === "remove" && { reason: "loss" }) });
    }
    for (const id of ids) record(id, day, "admit");

    // Local records have no field for a casualty or packet in transit.
    const origin = { departure: dateAt(day), order: null, reports: [] };
    const destination = { expected: dateAt(due), docked: null, reports: [] };
    const owner = { reports: [] };
    const queue = new Map(), timeline = [];
    function send(t, address, report) {
      if (t === null) return;
      if (!queue.has(t)) queue.set(t, []);
      queue.get(t).push({ address, report });
    }
    function deliver(t, { address, report }) {
      const known = { ...report, received: dateAt(t) };
      if (address === "destination") {
        destination.reports.push(known);
        send(post(t), "origin", report);
      } else if (address === "origin") {
        origin.reports.push(known);
        send(t + 1, "owner", report);
      } else if (address === "owner") {
        // Fixture policy: accept identified testimony upon receipt.
        owner.reports.push(known);
        record(report.id, t, "remove");
        if (insured) send(t + 1, "insurer", report);
      } else if (address === "insurer") {
        claims.push({ id: report.id, owner: "F1", tonnes: load,
          status: "open", received: dateAt(t) });
      }
    }

    const display = iso => iso.split("-").reverse().join(".");
    const names = reports => reports.map(r => r.id).join(", ");
    const reportText = reports => reports.length ?
      " Получены показания о гибели " + names(reports) + "." : "";
    function portView() {
      if (destination.docked === null)
        return "По графику " + display(destination.expected) + " ожидаются V1 и V2. Подтверждения выхода нет.";
      const absent = ids.filter(id => !destination.docked.includes(id));
      const arrived = destination.docked.length ?
        "Разгрузили " + destination.docked.join(" и ") + "." : "Приёмки не было.";
      return arrived + (absent.length ? " К сроку не дождались " + absent.join(" и ") + "." : "") +
        (destination.reports.length ? reportText(destination.reports) :
          absent.length ? " Причина неизвестна." : "");
    }
    function originView() {
      const request = origin.order ? " Получена заявка ещё на " + origin.order.tonnes + " т." : "";
      return display(origin.departure) + " в книге отметили выход V1 и V2." + request + reportText(origin.reports);
    }

    let people = [], fate = "";
    const accident = day + 2;
    for (let t = day; t <= end; t++) {
      if (t === accident && wrecks.length) {
        if (carrier !== "none") people = wrecks.map(id => ({
          move: walk(carrier), report: { id, observed: dateAt(t) },
        }));
        fate = people.length ? "Выжившие вышли на берег." : "Свидетелей нет.";
      } else if (people.length) {
        people = people.filter(({ move, report }) => {
          const { km, reached, died } = move();
          if (reached) {
            send(t + 2, "destination", report);
            fate = "На 60-м км показания записали на почтовой станции.";
          } else if (died) {
            fate = "На 200-м км выжившие погибли. Передать известие не успели.";
          } else fate = "Выжившие прошли " + km + " км. Контакта пока нет.";
          return !reached && !died;
        });
      }
      if (t === due) destination.docked = [...docked];
      if (order && order.day === t) origin.order = { tonnes: order.tonnes, received: dateAt(t) };
      for (const packet of queue.get(t) ?? []) deliver(t, packet);
      queue.delete(t);

      if (t < day + 14) {
        const truth = t < accident || !wrecks.length ?
          (t < due ? "Обе баржи в пути." : "Обе баржи прибыли.") :
          display(dateAt(accident)) + (wrecks.length === 1 ? " затонула " : " затонули ") +
            wrecks.join(" и ") + ". " + fate;
        timeline.push({ date: dateAt(t), truth, origin: originView(), destination: portView(),
          owner: owner.reports.length ? "По показаниям сняли с баланса " +
            names(owner.reports) + "." : "Оба судна на балансе. Сведений о гибели нет.",
          insurer: claims.length ? "Дата получения " + display(claims[0].received) + "." : "",
          entries: book.current().entries, ...book.counts(), claims: claims.slice() });
      }
      if (t >= day + 13 && !people.length && !queue.size && (!order || order.day <= t)) break;
    }
    return { timeline, traces: { origin, destination, owner, claims,
      entries: book.current().entries, ...book.counts() } };
  }
  return Object.freeze({ run });
})();
if (typeof module !== "undefined" && module.exports) module.exports = PassageReports;
