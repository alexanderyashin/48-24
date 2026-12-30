/* A call is a local task with a return path. The player's endpoint has
   no access to the traffic index, the archive, or the scheduler queue. */
"use strict";
const Inquiry = ((Clock, Archive, Reports, Traffic) => {
  const START = 600, LINK = 2, DAY = 1440;
  // The phone clock starts on 7 May. Passage dates count from 1 May.
  const shift = 6 * DAY;
  const date = t => (1 + Math.floor(t / DAY)) + " мая в " + stamp(t % DAY);
  const stamp = t => (t >= 1440 ? "+" + Math.floor(t / 1440) + " дн. " : "") +
    String(Math.floor(t / 60) % 24).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");

  function create({ seed = 1, risk = 0.01, shared = false, cut = false, outbound = true,
                    clock = Clock.create(START), fixed = [], rows = [{ id: "Б-18", arrived: 595 }] } = {}) {
    if (clock.now() !== START) throw new Error("Wrong shift");
    const archive = Archive.create("Y");
    archive.apply({ to: "Y", id: "morning", kind: "seal", book: "07-05",
      at: START, rows });
    // These are the only two calls at Y from this 1,000-voyage cohort.
    const ids = ["Б-17", "Б-18"];
    const routes = ids.map((id, i) => ({ id, rank: 16 + i, anchor: i ? 595 : 617,
      berth: shared ? "Y-1" : "Y-" + (i + 1), service: 30 }));
    // Independent physical anchor for Б-18. Changing the text of the journal
    // must not change actual arrivals or implicitly constrain the allocator.
    const traffic = Traffic.create({ routes, seed, risk, fixed: [{ rank: 17, days: 6 }, ...fixed] });
    const questions = { arrival: ["journal","quay"], journal: ["journal"], quay: ["quay"] };

    // The path terminates at the first adequate local source. Neither
    // opening the author page nor selecting a telephone number runs it.
    const sources = {
      journal: {
        walk: 6, back: 2,
        open(id) {
          return {
            path: ["Утренняя ведомость"],
            read() {
              const book = archive.read("07-05");
              return { asOf: book.sealedAt, value: book.rows.some(r => r.id === id) };
            },
            dependencies: () => [], close() {}
          };
        }
      },
      quay: {
        walk: 18, fromJournal: 12, back: 5,
        open(id) {
          const scope = traffic.open(id);
          const route = routes[ids.indexOf(id)];
          return { path: ["Отход " + date(route.anchor), "Проверка прихода"],
            read(at) {
              const { value } = scope.observe(shift + at);
              return { value, asOf: at };
            },
            explain: scope.explain, dependencies: scope.dependencies, close: scope.close };
        }
      }
    };
    const network = Reports.network({ actors: ["office","port"], start: START, links: [
      { id: "order", from: "office", to: "port", delay: () => outbound ? LINK : null },
      { id: "promise", from: "port", to: "office", delay: LINK },
      { id: "reply", from: "port", to: "office", delay: () => cut ? null : LINK }
    ] });
    const office = network.office("office"), port = network.office("port");
    let status = "idle", current = null, last = null, timeout;
    let task = "idle", path = [], local = null;
    const available = () => status === "idle" || status === "answered" || status === "timeout";

    // One outstanding question on this line. Deliveries carry only a
    // public proposition, the stated time and the identity of the speaker.
    function send(via, topic, claim, receive) {
      const t = clock.now();
      network.advance(t);
      const outgoing = via === "order";
      const from = outgoing ? office : port, to = outgoing ? port : office;
      from.send(via, from.issue(outgoing ? "office" : "port", [{ topic, ...claim }]));
      if (network.idle()) return;
      clock.schedule(t + LINK, 1, at => {
        network.advance(at);
        const [packet] = to.read();
        const [statement] = packet.letter.claims;
        receive(statement, at);
      });
    }
    function answer(statement, at) {
      const [id, source] = JSON.parse(statement.topic);
      last = Object.freeze({ id, source, value: statement.value, asOf: statement.asOf, heardAt: at });
      status = "answered";
      timeout();
    }
    function accept(order, at) {
      const [id, source] = JSON.parse(order.topic);
      const steps = questions[source];
      path = ["Порт Y", id];
      send("promise", order.topic, { asOf: at, value: true }, () => { status = "promised"; });

      function visit(i, now) {
        const kind = steps[i], method = sources[kind], job = method.open(id);
        task = kind;
        path.push(...job.path);
        const walk = i === 0 ? method.walk : method.fromJournal;
        clock.schedule(now + walk, 0, checked => {
          const sample = job.read(checked);
          const dependencies = job.dependencies();
          const reason = job.explain?.() ?? null;
          job.close();
          if (!sample.value && i + 1 < steps.length) {
            path.push("Записи нет");
            visit(i + 1, checked);
            return;
          }
          local = { ...sample, checked, source: kind, ids: dependencies, reason };
          for (const other of dependencies) if (other !== id) path.push("Общая очередь · " + other);
          task = "returning";
          clock.schedule(checked + method.back, 0, () => {
            task = cut ? "lost" : "sent";
            send("reply", JSON.stringify([id,kind]), sample, answer);
          });
        });
      }
      visit(0, at);
    }

    function call(id, source = "arrival") {
      return clock.atPresent(at => {
        if (!ids.includes(id) || typeof source !== "string" || !Object.hasOwn(questions, source) || !available())
          throw new Error("Invalid or busy line");
        current = Object.freeze({ id, source, asked: at });
        status = "calling";
        task = outbound ? "connecting" : "unreachable";
        path = ["Контора", "Телефон", "Порт Y"];
        local = null;
        timeout = clock.schedule(at + 35, 2, () => { status = "timeout"; });
        send("order", JSON.stringify([id,source]), { asOf: at, value: true }, accept);
      });
    }
    function player() {
      const at = clock.now();
      return { at, current, status, last, canCall: available() };
    }
    function inspect() {
      const at = clock.now();
      return { ...traffic.stats(), at, path: [...path], task,
        local: local && { ...local, ids: [...local.ids], reason: local.reason && { ...local.reason } },
        next: clock.peek() };
    }
    return Object.freeze({ phone: Object.freeze({ call, player }), inspect });
  }

  function words({ id, source, value, asOf }) {
    if (source === "journal") return "В ведомости на " + stamp(asOf) +
      (value ? " есть запись о приходе " : " нет записи о приходе ") + id + ".";
    return "В " + stamp(asOf) + (value ? " видел " : " не видел ") + id + " у причала.";
  }
  function explain(id, { checked, reason }) {
    if (reason.state === "lost") return "Исход участка для " + id +
      " — гибель. Прихода нет. Место и время крушения не вычисляются. У порта нет сведений о причине.";
    if (reason.state === "noArrivalYet") return "К " + stamp(checked) + " приход " + id +
      " ещё не наступил. Между портами положение судна не задано.";
    const position = {
      waiting: "ждёт на рейде. У причала стоит " + reason.occupying,
      berthed: "стоит у причала",
      departed: "уже освободила причал"
    }[reason.state];
    return "Переход занял " + reason.days + " суток. " + id +
      " подошла " + date(reason.arrived) + ". При осмотре в " + stamp(checked) + " она " + position +
      ". После проверки рейсы возвращены в общий поток.";
  }
  function openLine(options = {}) {
    const clock = Clock.create(START);
    const trial = create({ ...options, clock });
    function step() {
      const next = clock.peek();
      if (next) clock.advanceTo(next.at);
    }
    function view() {
      const { at, current, last, status, canCall } = trial.phone.player();
      const { path, next, task, active, pooled, total, computed, counts, local } = trial.inspect();
      const promise = {
        arrival: "«Сперва гляну в журнал. Если записи нет, схожу на причал. Перезвоню»",
        journal: "«Подниму утреннюю ведомость и перезвоню»",
        quay: "«Схожу на причал, посмотрю и перезвоню»"
      };
      const [stage, heard] = {
        idle: ["Линия свободна", "Выберите судно и попросите служащего проверить его приход."],
        calling: ["Вызов порта", "Ждём ответа служащего."],
        promised: ["Порт принял поручение", promise[current?.source]],
        answered: ["Обратный звонок", "Порт на связи. Можно задать следующий вопрос."],
        timeout: ["Время ожидания истекло", "Ответа нет. Причина неизвестна."]
      }[status];
      const detail = {
        idle: "Телефон доступен. Нет поручения, нет расчёта рейсов.",
        connecting: "Запрос передаётся. Порт ещё не приступил к работе.",
        unreachable: "Запрос не дошёл до порта.",
        journal: "Служащий идёт за ведомостью. Считать переход не требуется.",
        quay: "Служащий идёт к причалу. Уточняется исход одного перехода.",
        returning: "Служащий возвращается к телефону. Результат проверки уже зафиксирован.",
        sent: last?.heardAt === at ? "Ответ получен в конторе." : "Ответ передаётся в контору.",
        lost: "Обратный звонок сорвался. Сведения остались в порту."
      }[task];
      const summary = local ? (local.source === "journal" ?
        "В " + stamp(local.checked) + " проверена ведомость на " + stamp(local.asOf) +
          ". " + (local.value ? "Запись найдена." : "Записи нет.") + " Переход не уточнялся." :
        explain(current.id, local)) :
        "В группе 1 000 рейсов. Только два из них ведут в этот порт.";
      const previous = last ? stamp(last.heardAt) + " · " + words(last) : "Сообщений пока нет.";
      return { time: stamp(at), canCall, canStep: !!next, stage, heard, previous, detail, path,
        active, pooled, total, computed, summary,
        distribution: "За 5 суток — " + counts[0] + " · за 6 — " + counts[1] +
          " · за 7 — " + counts[2] + " · потери — " + counts[3] };
    }
    return Object.freeze({ call: trial.phone.call, step, view });
  }
  return Object.freeze({ create, openLine });
})(...(typeof module !== "undefined" && module.exports ?
  [require("../clock/clock"), require("../clock/archive"), require("../information/information"),
    require("./traffic")] : [SimulationClock, PortArchive, Information, BerthTraffic]));
if (typeof module !== "undefined" && module.exports) module.exports = Inquiry;
