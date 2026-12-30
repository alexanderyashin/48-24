/* 48/24 · one traveller. Only the local view and physically available actions leave this module. */
"use strict";
const Journey = (() => {
  const engine = typeof module !== "undefined" && module.exports
    ? require("./engine.js") : window.Voyage;
  const departure = 1200, radio = 1320, junction = 1800, leave = 1820;
  const arrival = 1980, last = 3360;
  const places = {
    office: "Речная контора", station: "Вокзал отправления",
    train: "Вагон поезда", platform: "Узловая станция", destination: "Вокзал у порта C",
    quay: "Набережная порта C", aboard: "На борту судна", missed: "Узловая станция",
  };
  const pad = x => String(x).padStart(2, "0");
  const stamp = t => "D" + (1 + Math.floor(t / 1440)) + " " +
    pad(Math.floor(t / 60) % 24) + ":" + pad(t % 60);

  function start({ blocked = true, stop = false } = {}) {
    const voyage = engine.create({ blocked, stop });
    let at = 480, place = "office", cash = 10, ticket = false;
    let opened = null, pocket = null, paper = null, wire = null, sight = null;
    const known = [], log = [];
    voyage.advanceTo(at);
    const record = msg => log.push(stamp(at) + " · " + msg);
    record("Нужно застать судно в порту C. На руках служебный пропуск. Поезд уходит в 20:00.");
    const learn = fact => {
      if (!known.some(f => f.source === fact.source && f.observed === fact.observed
          && f.note === fact.note)) known.push({ ...fact });
      record(fact.source + ". " + fact.note + " Сведения на " + stamp(fact.observed) + ".");
    };
    // These are source observations, not the traveller's knowledge.
    function atQuay(time, source) {
      const t = voyage.read().truth;
      const present = t.port === "C";
      const alongside = present && t.phase === "service";
      const note = alongside ? "Судно у причала C." :
        present ? "Судно на рейде порта C." : "В порту C судна не видно.";
      return { port: "C", observed: time, source, note, present, alongside };
    }
    function advance(until) {
      if (until < at || until > last) throw new Error("Outside journey");
      // A paid request reaches the port even if its sender sleeps. The reply
      // records what was true then, never a later position at collection time.
      if (wire && !wire.reply && wire.observed <= until) {
        voyage.advanceTo(wire.observed);
        wire.reply = atQuay(wire.observed, "Телеграмма из C");
      }
      voyage.advanceTo(until);
      at = until;
      if (place === "train" && at >= arrival) {
        place = "destination";
        record("Поезд прибыл. Вы вышли на вокзале у порта C.");
      } else if (place === "platform" && at >= leave) {
        place = "missed";
        record("Поезд ушёл без вас. Следующий рейс за пределами этой пробы.");
      }
    }
    function bulletin(cutoff, source) {
      // Separate press wire: a port dispatch takes three hours to reach the editor.
      const e = voyage.read().truth.events.filter(e =>
        e.kind === "depart" && e.time + 180 <= cutoff).at(-1);
      if (!e) return null;
      return { observed: e.time, port: e.place, source,
        note: "Судно вышло из порта " + e.place + "." };
    }
    function change(next, minutes, message) {
      opened = null;
      advance(at + minutes);
      place = next;
      record(message);
    }
    function scene() {
      if (at >= last) return "Время пробы истекло. Сохранились только полученные сведения.";
      switch (place) {
        case "office": return at < departure
          ? "Утренний лист лежит на столе. До вокзала 35 минут пешком."
          : "Поезд до C уже ушёл. На столе лежит новый выпуск.";
        case "station": return at < departure
          ? "Поезд до C отходит в 20:00. На входе в вагон проверяют билет."
          : "Поезд ушёл. Других поездов до C в этой пробе нет.";
        case "train": return at < junction
          ? "Поезд в пути. Следующая остановка в 06:00. В вагоне есть приёмник. Выход закрыт."
          : at < leave ? "Стоянка до 06:20. В вагон принесли свежий выпуск. На перроне есть телеграф."
          : "Поезд в пути до 09:00. Выйти между станциями нельзя.";
        case "platform": return "Поезд отправится в 06:20. До этого можно вернуться в вагон. Ответ телеграфа выдают на вокзале у порта C.";
        case "destination": return "До пристани 30 минут пешком. На вокзале продают утренний выпуск.";
        case "quay": return "С набережной видны рейд и причал. Для посадки понадобится пропуск и разрешение вахтенного.";
        case "aboard": return "Вахтенный проверил пропуск. Вы поднялись по трапу. Здесь проба заканчивается.";
        case "missed": return "Вы остались на перроне. Здесь проба заканчивается.";
      }
    }

    // One authority for both the advertised action list and actual execution.
    function options() {
      const actions = new Map();
      function add(id, label, fn) { actions.set(id, { label, fn }); }
      function wait(id, until, label, msg) {
        if (at < until && until <= last) add(id, label, () => {
          advance(until);
          record(msg);
        });
      }
      const here = place;
      if (at >= last || here === "missed" || here === "aboard") return actions;
      if (here === "office") {
        if (!opened && at + 2 <= last) add("sheet", "Развернуть суточную карту · 2 мин", () => {
          advance(at + 2);
          opened = voyage.office();
          const r = opened.report;
          if (r) learn({ port: r.port, observed: r.observed, source: "Конторская сводка",
            note: "Судно вышло из порта " + r.port + "." });
          else record("На листе пока нет донесений.");
        });
        if (at < departure) add("duty", "Остаться до D2 08:00 · поезд уйдёт", () => {
          opened = null;
          advance(1920);
          record("За время дежурства сменился выпуск карты. Новый лист ещё свёрнут.");
        });
        if (at + 35 < departure) add("walk", "Пешком на вокзал · 35 мин", () =>
          change("station", 35, "Карта осталась на столе. Вы пришли на вокзал."));
      }
      if ((here === "office" || here === "station") && !ticket && at + 10 < departure && cash >= 5) {
        add("ticket", "Купить билет до C · 5 ед. · 10 мин", () => {
          cash -= 5;
          ticket = true;
          advance(at + 10);
          record("Билет куплен. Отправление D1 20:00, прибытие D2 09:00.");
        });
      }
      if (here === "station" && at < departure) {
        if (ticket) add("board", "Дождаться поезда и сесть · D1 20:00", () => {
          advance(departure);
          place = "train";
          record("Билет проверен. Поезд отправился.");
        });
        if (at + 35 < departure) add("return", "Вернуться в контору · 35 мин", () =>
          change("office", 35, "Вы вернулись в контору."));
      }
      if (here === "train" && at < junction) {
        if (at <= radio) add("radio", "Послушать радиосводку · D1 22:00", () => {
          advance(radio + 5);
          const f = bulletin(radio, "Радиосводка D1");
          if (f) learn(f);
          else record("В эфире о рейсе ничего не сказали.");
        });
        wait("junction", junction, "Не спать до станции · D2 06:00", "Стоянка на узловой станции.");
      }
      if (here === "train") {
        wait("sleep", arrival, "Спать до вокзала у порта C · D2 09:00", "Вы проспали дорогу. Никто не передал вам новостей.");
        if (at >= junction && at + 1 < leave)
          add("exit", "Выйти на перрон · 1 мин", () => change("platform", 1, "Вы на перроне."));
        if (at >= junction) wait("ride", arrival, "Ехать до C · D2 09:00", "Конечная станция.");
      }
      if (here === "platform") {
        if (!wire && cash >= 2 && at + 5 < leave)
          add("wire", "Запросить порт C · 2 ед. · 5 мин", () => {
            cash -= 2;
            advance(at + 5);
            wire = { observed: at + 20, due: at + 140, reply: null, collected: false };
            record("Запрос принят. Квитанция на руках. Ответ получите на конечной станции.");
          });
        if (at + 1 <= leave) add("back", "Вернуться в свой вагон · 1 мин", () => {
          place = "train";
          advance(at + 1);
          record("Вы снова в вагоне.");
        });
        wait("stay", leave, "Остаться на перроне до 06:20", "Посадка закончена.");
      }
      if (here === "destination") {
        if (wire && !wire.collected && at + 5 <= last)
          add("collect", "Предъявить квитанцию · 5 мин", () => {
            advance(at + 5);
            if (at < wire.due) return record("Ответ пока не поступил.");
            wire.collected = true;
            learn(wire.reply);
          });
        if (at + 30 <= last) add("port", "Дойти до порта C · 30 мин", () =>
          change("quay", 30, "Вы на набережной. Расписание могло измениться."));
      }
      if (!paper && cash >= 1 && at + 2 < 2880 && (here === "destination" ||
        (here === "train" && at >= junction && at + 2 < leave))) {
        add("buy", "Купить утреннюю газету · 1 ед. · 2 мин", () => {
          cash--;
          advance(at + 2);
          paper = { read: false, text: bulletin(junction, "Газета D2") };
          record("Сложенная газета у вас в кармане.");
        });
      }
      if (paper && !paper.read && at + 12 <= last)
        add("read", "Прочесть газету · 12 мин", () => {
          advance(at + 12);
          paper.read = true;
          if (paper.text) learn(paper.text);
          else record("В выпуске о рейсе ничего нет.");
        });
      if (here === "quay") {
        if (at + 5 <= last) add("look", "Осмотреть рейд и причал · 5 мин", () => {
          voyage.demand("eyewitness", true);
          advance(at + 5);
          sight = atQuay(at, "Личное наблюдение");
          learn(sight);
          voyage.demand("eyewitness", false);
        });
        // Availability depends on a past sighting, even if the ship has since left.
        if (sight?.alongside && at + 10 <= last)
          add("pass", "Дойти до трапа и предъявить пропуск · 10 мин", () => {
            advance(at + 10);
            sight = atQuay(at, "У трапа");
            if (!sight.alongside) return learn(sight);
            voyage.demand("aboard", true);
            place = "aboard";
            record("Вахтенный пропустил вас на борт.");
          });
        wait("wait", at + 60, "Ждать на набережной · 1 ч", "Прошёл час. Можно снова осмотреть рейд.");
      }
      const latest = known.at(-1);
      if (latest && latest.present !== false && at + 1 <= last &&
          (!pocket || pocket.source !== latest.source || pocket.observed !== latest.observed)) {
        add("mark", "Нанести на карманную карту · 1 мин", () => {
          advance(at + 1);
          pocket = { ...latest, marked: at };
          record("На бумаге отмечен порт " + pocket.port + " по сведениям на " + stamp(pocket.observed) + ".");
        });
      }
      return actions;
    }

    function view() {
      const items = ["Карманная карта", "Служебный пропуск"];
      if (ticket) items.push("Билет до C");
      if (paper) items.push(paper.read ? "Газета D2 · прочитана" : "Газета D2 · не открыта");
      if (wire) items.push(wire.collected ? "Ответ порта C" : "Квитанция телеграфа");
      const actions = Array.from(options(), ([id, a]) => ({ id, label: a.label }));
      return structuredClone({ at, place: places[place], scene: scene(), cash, items,
        actions, log, office: place === "office" ? opened : null, pocket, known });
    }
    function act(id) {
      const action = options().get(id);
      if (!action) throw new Error("Действие недоступно");
      action.fn();
    }
    return Object.freeze({ view, act });
  }
  return Object.freeze({ start });
})();
if (typeof module !== "undefined" && module.exports) module.exports = Journey;
if (typeof window !== "undefined") window.Journey = Journey;
