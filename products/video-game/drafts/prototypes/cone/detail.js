"use strict";
// One affected area at a time. Inputs describe actual contact with the character.
// The world scheduler supplies aggregate deadlines for the remaining areas.
const Detail = ((Slots, Ports) => {
  function level({ looking, local, checkDue, leg }) {
    if (looking) return 4;
    if (local) return 3;
    if (checkDue) return 2;
    if (leg) return 1;
    return 0;
  }

  // A model supplies its own next time. Switching drops the previous alarm
  // and representation. Only shared facts live outside the selected model.
  function bind(clock, models) {
    let current, value, cancel;
    function evaluate(t) {
      const result = models[current](t);
      value = result.value;
      cancel = result.next == null ? null : clock.schedule(result.next, 1, evaluate);
    }
    function contact(links) {
      clock.atPresent(t => {
        const selected = level(links);
        if (selected === current && selected !== 2) return;
        cancel?.();
        current = selected;
        evaluate(t);
      });
    }
    return { contact, read: () => ({ level: current, value }) };
  }

  // A straight test section, in metres and minutes. A timetable supplies
  // possible encounters. Only a look out of the window instantiates bodies.
  function railway(clock) {
    const due = 1440, route = "А → Б";
    let steps = 0;
    function train(head, speed, length) {
      return { head, speed, length, tail: head - Math.sign(speed) * length };
    }
    const model = bind(clock, {
      1: t => t < due ? { value: { route, due }, next: due } : { value: { station: "Б" } },
      4(t) {
        if (t >= due) return { value: { station: "Б" } };
        steps++;
        const own = train(600 * t, 600, 240);
        const meet = [1, 483].find(minute => Math.abs(minute - t) <= 2);
        const nearby = meet === undefined ? [] : [train(1200 * meet - 600 * t, -600, 180)];
        return { value: { own, nearby }, next: t + 1 };
      }
    });
    function passenger({ awake, atWindow }) {
      model.contact({ leg: true, looking: awake && atWindow });
    }
    return { passenger, read: () => ({ ...model.read(), steps }) };
  }

  // Same synthetic cohort as the inquiry. Local minutes on 7 May.
  // The chosen member has a six-day passage and arrives at 01:00.
  function harbour(clock) {
    const group = Slots.create({ seed: 1 });
    const day = 1440, today = 6 * day;
    function call() {
      const travel = group.days(16) * day;
      const times = Ports.times({ departed: 60, travel, wait: 30, service: 60 });
      return { arrival: times.arrival - today, ready: times.ready - today,
        departure: times.departure - today };
    }
    // The cohort's own daily work survives changes of focus. Reading a
    // member never posts a second shipment. Only the local model has rules.
    const daily = { close: 1080 };
    clock.schedule(daily.close, 0, () => { daily.arrivals = group.counts()[1]; });
    let localSteps = 0, registeredAt = null;
    const model = bind(clock, {
      0() { return { value: daily }; },
      1(t) {
        const { arrival, departure } = call();
        return { value: { arrival, departure }, next: [arrival, departure].find(x => x > t) };
      },
      2(t) {
        return { value: { at: t, present: Ports.inPort(call(), t) } };
      },
      3(t) {
        // Only job boundaries matter to a worker busy elsewhere in the port.
        const { arrival, ready, departure } = call();
        const bounds = [arrival, ready, departure];
        const stage = bounds.filter(x => t >= x).length;
        return { value: { job: ["ожидание судна", "подготовка", "обмен грузом", "завершено"][stage] },
          next: bounds[stage] };
      },
      4(t) {
        // Local shift only. One example of an ordered operation chain.
        const { arrival, ready, departure } = call();
        if (t >= departure) return { value: { task: "судно ушло" } };
        if (t < arrival) return { value: { task: "до прихода" }, next: arrival };
        const elapsed = t - arrival, work = t - ready;
        localSteps++;
        if (elapsed < 5 && registeredAt === null) registeredAt = t;
        const task = elapsed < 5 ? "регистрация" : elapsed < 15 ? "выбор причала" :
          work < 0 ? "лоцман" : work < 30 ? "выгрузка" : "погрузка";
        const transferred = work < 0 ? 0 : work < 30 ? Math.floor(work * 12 / 30) :
          Math.floor((work - 30) * 8 / 30);
        return { value: { task, transferred }, next: t + 1 };
      }
    });
    function worker({ inPort, onShift, facingQuay, checking, namedLeg }) {
      const local = inPort && onShift;
      model.contact({ looking: local && facingQuay, local, checkDue: checking, leg: namedLeg });
    }
    return { worker, read: () => {
      const { level, value } = model.read();
      return { level, value: { ...value }, localSteps, registeredAt };
    } };
  }
  return Object.freeze({ level, railway, harbour });
})(...(typeof module !== "undefined" && module.exports ?
  [require("../inquiry/slots"), require("./ports")] :
  [PassageSlots, PortGroups]));
if (typeof module !== "undefined" && module.exports) module.exports = Detail;
