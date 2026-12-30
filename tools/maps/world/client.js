"use strict";
const $ = (k) => document.getElementById(k),
  bundle = JSON.parse($("source").textContent),
  { names, profiles } = bundle;
let active = "nodes",
  s = bundle.s,
  version = bundle.version,
  M = Flow.compile(s),
  G = M.G;
const online =
  location.protocol === "http:" &&
  location.hostname === "127.0.0.1" &&
  window.localService === true;
const num = (n, d = 1) =>
    Number(Math.abs(n) < 1e-8 ? 0 : n).toLocaleString("ru-RU", {
      maximumFractionDigits: d,
    }),
  diff = (n) =>
    (n > 0.00001 ? "+" : "") + num(Math.abs(n) < 0.00001 ? 0 : n, 2);
const sum = (a) => a.reduce((x, v) => x + v, 0),
  subtotal = (a, ix = all, g = -1) =>
    ix.reduce(
      (v, i) => v + (g < 0 ? sum(a.slice(i * G, (i + 1) * G)) : a[i * G + g]),
      0,
    );
const xy = ([x, y]) => [((x + 180) * 10) / 3, ((84 - y) * 10) / 3],
  edgeName = (e) =>
    s.nodes[M.ids.get(e.start)].name +
    " → " +
    s.nodes[M.ids.get(e.end)].name +
    " · " +
    s.modes[e.mode];
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const presets = [
  ["supply", "tyne", 1, 0],
  ["supply", "odessa", 0, 0.35],
  ["route", "kzn-nng", 0, 0],
  ["demand", "spb", 0, 1.5],
  ["plant", "ruhr", 4, 0],
  ["plant", "ruhr", profiles["nodes-full"].items.indexOf("coke"), 0],
];
let base = M.run([], false),
  all = s.nodes.map((_, i) => i);
const reference = { model: M, base };

const views = {
  world: [0, 0, 1200, 510],
  eu: [531, 35, 300, 127.5],
  asia: [790, 80, 410, 174.25],
  atl: [250, 72, 540, 229.5],
};
let view = "world",
  sheet = "region",
  current = base,
  pinned = [],
  focus = "GBR",
  valid = [],
  seq = 0,
  wait,
  records = [];
const baselineDay = (i) => Flow.date(s.start, i);
function choices(el, pairs, selected) {
  el.replaceChildren(...pairs.map(([k, label]) => new Option(label, k)));
  if (pairs.some((x) => String(x[0]) === String(selected))) el.value = selected;
}
function itemOptions(item) {
  const k = $("kind").value,
    n = s.nodes[M.ids.get($("place").value)];
  const items =
    k === "plant"
      ? n.plants.map((x) => x.out)
      : ["demand", "supply"].includes(k)
        ? s.goods.map((_, g) => g).filter((g) => n[k][g] > 0)
        : [];
  choices(
    $("item"),
    items.map((x) => [x, s.goods[x]]),
    item,
  );
  $("goodsLabel").style.display = items.length ? "" : "none";
}
function fields(id, item) {
  const k = $("kind").value;
  const list =
    k === "route"
      ? s.routes.map((e) => [e.id, edgeName(e)])
      : s.nodes
          .filter(
            (n) =>
              k === "handling" ||
              (k === "plant" ? n.plants.length : n[k].some((x) => x > 0)),
          )
          .map((n) => [n.id, n.name]);
  choices($("place"), list, id);
  itemOptions(item);
}
function draft() {
  const t = (id) => (Date.parse($(id).value) - Date.parse(s.start)) / 86400000;
  if (
    !$("factor").value ||
    !$("factor").checkValidity() ||
    !$("from").value ||
    !$("to").value ||
    t("from") < 0 ||
    t("to") >= 365 ||
    t("from") > t("to")
  )
    throw Error("Проверьте даты и процент.");
  return {
    kind: $("kind").value,
    id: $("place").value,
    item: +$("item").value,
    from: t("from"),
    to: t("to"),
    factor: +$("factor").value / 100,
  };
}
function describe(q) {
  const e = s.routes[M.edges.get(q.id)],
    n = s.nodes[M.ids.get(q.id)];
  if (q.kind === "route") return [edgeName(e), e.capacity];
  if (q.kind === "handling") return [n.name + " · погрузка", n.handling];
  return [
    n.name +
      " · " +
      s.goods[q.item] +
      " · " +
      { supply: "приток", plant: "мощность", demand: "спрос" }[q.kind],
    q.kind === "plant"
      ? n.plants.find((x) => x.out === q.item).rate
      : n[q.kind][q.item],
  ];
}
async function request(url, body) {
  const res = await fetch(
    "/api/" + url + "?profile=" + encodeURIComponent(active),
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (!res.ok)
    throw Error(
      "Запрос отклонён. Проверьте параметры или доступность сервера.",
    );
  return res.json();
}
function exporting(enabled) {
  for (const k of ["store", "backup", "csv"]) $(k).disabled = !enabled;
}
function run() {
  exporting(false);
  clearTimeout(wait);
  const id = ++seq;
  $("status").textContent = "";
  $("bias").textContent = "";
  $("compare").disabled = true;

  try {
    const q = draft(),
      changes = q.factor === 1 ? [...pinned] : [...pinned, q];
    const [label, value] = describe(q);
    $("value").textContent =
      label +
      " · " +
      num(value, 3) +
      " → " +
      num(value * q.factor, 3) +
      " т/сут. до сезонных ограничений";
    $("rules").innerHTML = pinned
      .map(
        (r, j) =>
          `<div class="rule"><div class="space">${esc(describe(r)[0])} · <b>${num(100 * r.factor)}%</b><br><small>${baselineDay(r.from)} — ${baselineDay(r.to)}</small></div><button data-rm="${j}" aria-label="Убрать изменение">×</button></div>`,
      )
      .join("");
    $("add").disabled = q.factor === 1 || pinned.length >= 40;
    $("runtime").textContent = "Расчёт…";
    const start = performance.now();
    const apply = (result) => {
      if (id !== seq) return;
      current = result;
      valid = changes;
      exporting(true);
      $("compare").disabled = false;
      $("runtime").textContent =
        (online ? "Запрос и расчёт · " : "Расчёт · ") +
        num(performance.now() - start) +
        " мс";
      paint();
    };
    if (online)
      request("run", { changes })
        .then(apply)
        .catch((e) => {
          if (id === seq) fail(e);
        });
    else apply(M.run(changes, false));
  } catch (e) {
    fail(e);
  }
}
function fail(e) {
  $("status").textContent = "Показан предыдущий расчёт. " + e.message;
  $("runtime").textContent = "";
  $("add").disabled = true;
}
function preset(i) {
  if (i === 5 && profiles[active].technology !== "full") {
    switchScale(profileFor(profiles[active].geography, "full"), []);
  }
  const [k, id, g, f] = presets[i];
  $("kind").value = k;
  fields(id, g);
  pinned = [];
  $("from").value = baselineDay(50);
  $("to").value = baselineDay(230);
  $("slider").value = $("factor").value = 100 * f;
  focus =
    s.nodes[M.ids.get(k === "route" ? s.routes[M.edges.get(id)].start : id)]
      .area;
  run();
}
function cards() {
  const data = [
    ["Дефицит, т", (r) => sum(r.gaps)],
    ["Выпуск машин, т", (r) => sum(r.machines)],
    ["Грузооборот, тыс. т·км", (r) => r.tkm / 1000],
    ["Топливо, т у. т.", (r) => sum(r.fuel)],
    ["В пути на конец года, т", (r) => sum(r.stats.transit)],
  ];
  $("stats").innerHTML = data
    .map(([label, fn]) => {
      const a = fn(base),
        b = fn(current),
        d = b - a;
      return `<div><span>${label}</span><b>${num(b)}</b><small>База ${num(a)} · <strong class="${d > 0.00001 ? "bad" : d < -0.00001 ? "ok" : ""}">${diff(d)}</strong></small></div>`;
    })
    .join("");
}
function measure(ix) {
  const k = $("layer").value,
    a = subtotal(base.stats[k], ix),
    b = subtotal(current.stats[k], ix);
  return [a, b, b - a];
}
function map() {
  const attr = $("layer").value,
    viewBox = views[view],
    scale = viewBox[2] / 1200;
  $("scene").setAttribute("viewBox", viewBox.join(" "));
  const peak = Math.max(
    0,
    ...Object.values(M.groups).map((ix) => Math.abs(measure(ix)[2])),
  );
  $("scale").textContent = "Макс. |Δ| " + num(peak, 2) + " т";
  for (const shape of document.querySelectorAll("#scene [data-id]")) {
    const id = shape.dataset.id,
      ix = M.groups[id],
      d = ix ? measure(ix)[2] : 0;
    const c = !ix
      ? "#d2dcd7"
      : Math.abs(d) < 1e-6
        ? "#f5e6be"
        : d > 0
          ? Math.abs(d) > peak * 0.25
            ? "#ce613a"
            : "#efaa78"
          : Math.abs(d) > peak * 0.25
            ? "#138379"
            : "#68b7ac";
    shape.setAttribute("fill", c);
    shape.setAttribute("stroke-width", scale * (focus === id ? 2.3 : 0.65));
    shape.setAttribute("stroke", focus === id ? "#102f35" : "#91a7a4");
  }
  const changed = new Set();
  $("paths").innerHTML = $("routes").checked
    ? s.routes
        .map((e, j) => {
          const path = [
            s.nodes[M.ids.get(e.start)].xy,
            ...e.via,
            s.nodes[M.ids.get(e.end)].xy,
          ]
            .map((p) => xy(p).join(","))
            .join(" ");
          const d = current.freight[j] - base.freight[j],
            on = Math.abs(d) > 0.0001;
          if (on) {
            changed.add(e.start);
            changed.add(e.end);
          }
          return `<polyline data-route="${j}" points="${path}" fill="none" stroke="${on ? (d > 0 ? "#ab4220" : "#006956") : "#405e72"}" stroke-width="${(on ? 2 : 1.15) * scale}" opacity="${on ? 0.93 : 0.42}" stroke-dasharray="${on ? 5 * scale + " " + 2 * scale : "none"}"><title>${esc(edgeName(e))} · Δ ${diff(d)} т</title></polyline>`;
        })
        .join("")
    : "";
  const labels = {
    world: [
      "ny",
      "baires",
      "spb",
      "tyne",
      "sydney",
      "shanghai",
      "cape",
      "bombay",
      "rio",
      "kzn",
    ],
    eu: [
      "spb",
      "kzn",
      "nng",
      "tyne",
      "ruhr",
      "odessa",
      "lehavre",
      "genoa",
      "bos",
    ],
    atl: ["ny", "baires", "rio", "halifax", "tyne", "cape"],
    asia: ["kobe", "shanghai", "bombay", "sydney"],
  };
  $("marks").innerHTML = s.nodes
    .map((n) => {
      const [x, y] = xy(n.xy),
        bold = focus === n.area;
      const dx = ["tyne", "ny", "lehavre"].includes(n.id) ? -8 : 8,
        dy =
          { tyne: -6, spb: -9, kzn: 12, nng: 12, halifax: -6, lehavre: 13 }[
            n.id
          ] || -5;
      return `<g transform="translate(${x} ${y}) scale(${scale})"><circle data-city="${n.id}" style="cursor:pointer" r="${bold ? 5.8 : 3.9}" fill="${bold ? "#152c32" : "#345464"}" stroke="white" stroke-width="1.5"><title>${esc(n.name)}</title></circle>${labels[view].includes(n.id) || profiles[active].members[n.id].length > 1 ? `<text x="${dx}" y="${dy}" font-size="14" text-anchor="${dx < 0 ? "end" : "start"}">${esc(n.name)}</text>` : ""}</g>`;
    })
    .join("");
  const ix = M.groups[focus];
  if (!ix) {
    $("info").textContent =
      names[focus] +
      " · В этой территории нет расчётных узлов. Эффект неизвестен.";
    return;
  }
  const [a, b, d] = measure(ix);
  $("info").textContent =
    names[focus] +
    " · " +
    ix.map((i) => s.nodes[i].name).join(", ") +
    " · " +
    $("layer").selectedOptions[0].textContent.slice(2) +
    " за год: " +
    num(a, 2) +
    " → " +
    num(b, 2) +
    " т  (" +
    diff(d) +
    " т).";
}
function chart() {
  const peak = Math.max(1, ...current.gaps, ...base.gaps),
    line = (a) =>
      "M" +
      Array.from(a, (v, i) =>
        [(i * 999) / 364, 76 - (v * 68) / peak].join(","),
      ).join(" L");
  $("chart").innerHTML =
    valid
      .map(
        (q) =>
          `<rect x="${(q.from * 999) / 365}" width="${((q.to - q.from + 1) * 999) / 365}" height="77" fill="#ead897" opacity=".22"/>`,
      )
      .join("") +
    `<path fill="none" d="${line(base.gaps)}" stroke="#71878c" stroke-width="3"/><path fill="none" d="${line(current.gaps)}" stroke="#b64728" stroke-width="2"/><text x="0" y="12">${num(peak)}</text>` +
    [
      "Янв",
      "Фев",
      "Мар",
      "Апр",
      "Май",
      "Июн",
      "Июл",
      "Авг",
      "Сен",
      "Окт",
      "Ноя",
      "Дек",
    ]
      .map((m, i) => `<text x="${i * 83 + 4}" y="96">${m}</text>`)
      .join("");
}
function ledger() {
  const g = +$("filter").value;
  let header, rows;
  if (sheet === "process") {
    const ix = perimeters.get($("scope").value);
    const p = profiles[active],
      { classes } = bundle.catalog;
    const totals = new Map();
    for (const i of ix)
      for (const plant of s.nodes[i].plants) {
        let id = p.processes[p.items[plant.out]];
        while (classes[id].depth > +$("depth").value) id = classes[id].parent;
        const x = totals.get(id) ?? [0, 0, 0, 0];
        x[0]++;
        x[1] += plant.rate;
        x[2] += base.stats.output[i * G + plant.out];
        x[3] += current.stats.output[i * G + plant.out];
        totals.set(id, x);
      }
    header = [
      "Процесс",
      "Установок модели",
      "Мощность А, т/сут.",
      "Выпуск А, т",
      "Выпуск Б, т",
      "Δ выпуска, т",
    ];
    rows = [...totals].map(([key, v]) => ({
      delta: v[3] - v[2],
      v: [classes[key].ru, ...v, v[3] - v[2]],
    }));
  } else if (sheet === "classes") {
    const ix = perimeters.get($("scope").value);
    const groups = new Map();
    const { classes } = bundle.catalog;
    profiles[active].items.forEach((code, i) => {
      let k = code;
      while (classes[k].depth > +$("depth").value) k = classes[k].parent;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(i);
    });
    header = [
      "Группа · т",
      "Запас А",
      "Запас Б",
      "Δ запаса",
      "Приток Б",
      "Расход в производстве Б",
      "Потреблено Б",
      "Топливо Б",
      "Дефицит Б",
    ];
    rows = [...groups].map(([key, items]) => {
      const value = (r, field) =>
        sum(items.map((i) => subtotal(r.stats[field], ix, i)));
      const a = value(base, "stock"),
        b = value(current, "stock");
      return {
        delta: b - a,
        v: [
          classes[key].ru,
          a,
          b,
          b - a,
          ...["feed", "inputs", "used", "burn", "lost"].map((field) =>
            value(current, field),
          ),
        ],
      };
    });
  } else if (sheet === "balance") {
    header = [
      "Товар, т",
      "Начало",
      "Приток",
      "Выпуск",
      "Ввоз",
      "В производство",
      "Потреблено",
      "Топливо",
      "Вывоз",
      "Конец",
      "Внутри в пути",
      "Невязка",
    ];
    const id = $("scope").value;
    rows = Accounts.balances(s, M, current, perimeters.get(id)).map((r) => ({
      v: [
        r.name,
        r.opening,
        r.feed,
        r.output,
        r.imports,
        r.inputs,
        r.used,
        r.burn,
        r.exports,
        r.stock,
        r.internalTransit,
        r.error,
      ],
    }));
  } else if (sheet === "month") {
    header = [
      "Месяц",
      "Дефицит А, т",
      "Дефицит Б, т",
      "Δ дефицита, т",
      "Машины А, т",
      "Машины Б, т",
      "Δ выпуска машин, т",
    ];
    rows = Accounts.monthly(s.start, base, current).map((v) => ({ v }));
  } else if (sheet === "route") {
    header = [
      "Маршрут",
      "Км",
      "Сутки",
      "База, т",
      "Отправлено, т",
      "Δ отгрузки, т",
      "Получено, т",
      "В пути, т",
    ];
    rows = s.routes.map((e, i) => {
      const f = (r, k) => subtotal(r[k], [i], g),
        a = f(base, "out"),
        b = f(current, "out"),
        c = f(current, "delivered");
      return {
        i,
        v: [edgeName(e), e.km, e.days, a, b, b - a, c, b - c],
        delta: b - a,
      };
    });
  } else {
    header = [
      sheet === "region" ? "Территория" : sheet === "good" ? "Ресурс" : "Узел",
      "Дефицит А, т",
      "Дефицит Б, т",
      "Δ дефицита, т",
      "Δ выпуска, т",
      "Δ получено, т",
      "Δ отправлено, т",
      "Δ остатка, т",
    ];
    const groups =
      sheet === "region"
        ? Object.entries(M.groups).map(([id, ix]) => [names[id], ix, g, id])
        : sheet === "good"
          ? s.goods.map((name, i) => [name, all, i, ""])
          : s.nodes.map((n, i) => [n.name, [i], g, n.area]);
    rows = groups.map(([name, ix, k, id]) => {
      const f = (r, key) => subtotal(r.stats[key], ix, k),
        a = f(base, "lost"),
        b = f(current, "lost");
      return {
        id,
        v: [
          name,
          a,
          b,
          b - a,
          ...["output", "received", "sent", "stock"].map(
            (key) => f(current, key) - f(base, key),
          ),
        ],
        delta: b - a,
      };
    });
  }
  $("depth").hidden = !["process", "classes"].includes(sheet);
  $("scope").hidden = !["balance", "classes", "process"].includes(sheet);
  $("filter").hidden = [
    "good",
    "month",
    "balance",
    "classes",
    "process",
  ].includes(sheet);
  if (!["month", "balance"].includes(sheet))
    rows.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  $("filter").disabled = sheet === "good";
  $("ledger").innerHTML =
    "<table><thead><tr>" +
    header.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) =>
          "<tr " +
          (sheet === "route"
            ? 'data-route="' + r.i + '"'
            : r.id
              ? 'data-id="' + r.id + '"'
              : "") +
          ">" +
          r.v
            .map(
              (v, j) =>
                "<td>" +
                (j === 0
                  ? esc(v)
                  : header[j].startsWith("Δ")
                    ? diff(v)
                    : num(v, 2)) +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table>";
  $("comment").textContent =
    "А — исходное состояние. Б — гипотеза. Δ = Б − А. Сортировка по абсолютному изменению " +
    (sheet === "route"
      ? "отправок. Каждое плечо считается отдельно."
      : "дефицита. Показаны только узлы проверочной сети.") +
    " Фильтр товара действует на таблицу. Максимальная невязка баланса " +
    current.worst.toExponential(1) +
    " т.";
  if (sheet === "balance")
    $("comment").textContent =
      "Баланс Б за год по моделируемым узлам. Ввоз учитывается при прибытии, вывоз при отправке. Грузы между узлами внутри границы учитываются отдельно до прибытия. Значения округлены после проверки.";
  if (sheet === "month")
    $("comment").textContent =
      "Сеть целиком · суммы за календарный месяц по суточным расчётам. А — база, Б — гипотеза.";
  if (sheet === "classes")
    $("comment").textContent =
      "Запасы на конец года, потоки за год. Если точная разновидность неизвестна, сохраняется исходная группа. В сводке только активные позиции, каждая учитывается один раз.";
  if (sheet === "process")
    $("comment").textContent = rows.length
      ? "Валовой выпуск по операциям включает промежуточную продукцию. Установка модели обозначает одну операцию в расчётном узле. Группировка не меняет расчёт."
      : "В выбранной области нет производственных операций.";
  return [header, ...rows.map((r) => r.v)];
}
function paint() {
  cards();
  map();
  chart();
  ledger();
}
function save(name, bytes, mime = "application/json") {
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function pack() {
  return { version, profile: active, changes: valid };
}
function apply(input) {
  const key = input.profile ?? "nodes";
  if (!Object.hasOwn(profiles, key) || input.version !== profiles[key].version)
    throw Error("Версия исходных данных отличается");
  if (!Array.isArray(input.changes)) throw Error("Не заданы изменения");

  if (
    !input.changes.every(
      (r) => typeof r.kind === "string" && typeof r.id === "string",
    )
  )
    throw Error("Неверные параметры");
  switchScale(key, input.changes);
}
function neutral() {
  $("factor").value = $("slider").value = 100;
  run();
}
async function historyList() {
  const key = active;
  let loaded;
  try {
    loaded = online
      ? await request("history")
      : JSON.parse(localStorage.getItem("4824:" + version) || "[]");
  } catch {
    loaded = [];
  }
  if (active !== key) return;
  records = loaded.map((r) => ({ ...r, profile: key }));
  choices(
    $("saved"),
    [["", "Открыть вариант"], ...records.map((r, i) => [i, r.label])],
    "",
  );
}
$("store").onclick = async () => {
  try {
    const key = active;
    const label =
      "Вариант " +
      new Date().toLocaleTimeString("ru-RU") +
      " · " +
      num(sum(current.gaps), 0) +
      " т";
    if (online) await request("save", { changes: valid, label });
    else
      localStorage.setItem(
        "4824:" + version,
        JSON.stringify([{ label, ...pack() }, ...records].slice(0, 40)),
      );
    if (key !== active) return;
    await historyList();
    $("saved").value = "0";
    $("store").textContent = "Сохранено";
    setTimeout(() => ($("store").textContent = "Сохранить вариант"), 1500);
  } catch (e) {
    $("status").textContent = "Не удалось сохранить. Скачайте гипотезу в JSON.";
  }
};
$("saved").onchange = () => {
  if ($("saved").value !== "") apply(records[+$("saved").value]);
};
$("backup").onclick = () =>
  save("48-24-hypothesis.json", JSON.stringify(pack(), null, 2));
$("restore").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  try {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 100000) throw Error("Файл слишком большой");
    apply(JSON.parse(await f.text()));
  } catch (err) {
    fail(err);
  } finally {
    e.target.value = "";
  }
};
$("csv").onclick = () =>
  save(
    "48-24-" +
      active +
      "-" +
      sheet +
      (["balance", "classes", "process"].includes(sheet)
        ? "-" + ($("scope").value || "world")
        : "") +
      (["classes", "process"].includes(sheet) ? "-" + $("depth").value : "") +
      ".csv",
    "\uFEFF" +
      ledger()
        .map((r) =>
          r
            .map((v) =>
              typeof v === "number"
                ? v.toFixed(5)
                : '"' + v.replaceAll('"', '""') + '"',
            )
            .join(","),
        )
        .join("\r\n"),
    "text/csv",
  );
$("kind").onchange = () => {
  fields();
  run();
};
$("place").onchange = () => {
  itemOptions();
  run();
};
for (const k of ["item", "from", "to"]) $(k).onchange = run;
for (const k of ["slider", "factor"])
  $(k).oninput = () => {
    if ($(k).value !== "")
      $(k === "slider" ? "factor" : "slider").value = $(k).value;
    seq++;
    exporting(false);
    clearTimeout(wait);
    wait = setTimeout(run, 65);
  };
$("clear").onclick = () => {
  pinned = [];
  neutral();
};
$("neutral").onclick = neutral;
$("add").onclick = () => {
  try {
    const q = draft();
    if (q.factor !== 1) {
      M.run([...pinned, q], false);
      pinned.push(q);
      neutral();
    }
  } catch (e) {
    fail(e);
  }
};
$("filter").onchange = ledger;
$("layer").onchange = map;
$("routes").onchange = map;
document.onclick = (e) => {
  const d = e.target.dataset;
  if (d.test !== undefined) preset(+d.test);
  if (d.view) {
    view = d.view;
    document
      .querySelectorAll("[data-view]")
      .forEach((x) => x.classList.toggle("on", x === e.target));
    map();
  }
  if (d.table) {
    sheet = d.table;
    document
      .querySelectorAll("[data-table]")
      .forEach((x) => x.classList.toggle("on", x === e.target));
    ledger();
  }
  if (d.rm !== undefined) {
    pinned.splice(+d.rm, 1);
    run();
  }
  const el = e.target.closest("[data-route],[data-id],[data-city]");
  if (!el) return;
  const v = el.dataset;
  if (v.route !== undefined) {
    const j = +v.route,
      edge = s.routes[j];
    $("info").textContent =
      edgeName(edge) +
      " · " +
      edge.km +
      " км · " +
      edge.days +
      " сут. Отправки за год " +
      num(base.freight[j]) +
      " → " +
      num(current.freight[j]) +
      " т. Топливо " +
      num(base.fuel[j]) +
      " → " +
      num(current.fuel[j]) +
      " т у. т.";
  } else {
    focus = v.id || s.nodes[M.ids.get(v.city)].area;
    map();
  }
};
$("mode").textContent = online
  ? "Локальный сервер · SQLite"
  : "Автономно · расчёт в браузере";
choices(
  $("filter"),
  [[-1, "Все товары"], ...s.goods.map((g, i) => [i, g])],
  -1,
);

let perimeters;
function scopes() {
  const prev = $("scope").value;
  perimeters = new Map([["", all], ...Object.entries(M.groups)]);
  const labels = [
    ["", "Вся сеть"],
    ...Object.keys(M.groups).map((id) => [id, names[id]]),
  ];
  for (const area of bundle.regions) {
    const members = new Set(area.members);
    const covered = all.filter((i) =>
      profiles[active].members[s.nodes[i].id].every((n) => members.has(n)),
    );
    if (covered.length) {
      perimeters.set(area.id, covered);
      labels.push([area.id, "Регион · " + area.name]);
    }
  }
  for (const i of all) {
    const n = s.nodes[i];
    if (!perimeters.has(n.id)) {
      perimeters.set(n.id, [i]);
      labels.push([n.id, "Узел · " + n.name]);
    }
  }
  choices($("scope"), labels, prev);
}
function badges() {
  scopes();
  const p = profiles[active];
  $("coverage").textContent =
    Object.keys(M.groups).length +
    " из " +
    Object.keys(names).length +
    " территорий с данными";
  $("network").textContent =
    M.N +
    " расчётных узлов · " +
    M.E +
    " линий · исключено внутренних линий " +
    p.omitted.length;
  const merged = Object.entries(p.members)
    .filter(([, v]) => v.length > 1)
    .map(([id, leaves]) =>
      leaves
        .map((x) => bundle.s.nodes[reference.model.ids.get(x)].name)
        .join(" + "),
    );
  $("assumption").textContent = merged.length
    ? "Общий склад без внутренних перевозок · " + merged.join(" / ")
    : "Каждый узел хранит запасы отдельно. Сводка по территориям сохраняет внутренние перевозки.";
  $("technology").value = p.technology;
  $("network").textContent += " · " + G + " товаров";
  $("checkScale").hidden = p.geography === "nodes";
  if (p.technology !== "base")
    $("assumption").textContent +=
      " " +
      (p.technology === "full" ? "Кокс и чугун" : "Чугун") +
      " учитываются на месте. Нормы условны.";
  for (const button of $("profiles").children) {
    button.classList.toggle("on", button.dataset.scale === p.geography);
    button.setAttribute("aria-pressed", button.dataset.scale === p.geography);
  }
  for (const button of document.querySelectorAll("[data-test]")) {
    const [kind, id] = presets[+button.dataset.test];
    button.disabled = !(kind === "route" ? M.edges : M.ids).has(id);
    button.title = button.disabled ? "Нужна более подробная сеть" : "";
  }
}
function profileFor(geography, technology) {
  return Object.keys(profiles).find(
    (k) =>
      profiles[k].geography === geography &&
      profiles[k].technology === technology,
  );
}
function switchScale(key, changes, preview = null) {
  const next = profiles[key];
  const data = next.s ?? bundle.s;
  const model = key === "nodes" ? reference.model : Flow.compile(data);
  // Never silently spread a local intervention to a larger area.
  try {
    model.run(preview ? [...changes, preview] : changes, false);
  } catch {
    throw Error(
      "Параметры недоступны на этом уровне. Сохраните вариант и сбросьте изменения перед переходом.",
    );
  }
  active = key;
  s = data;
  M = model;
  G = M.G;
  choices(
    $("filter"),
    [[-1, "Все товары"], ...s.goods.map((g, i) => [i, g])],
    $("filter").value,
  );
  version = next.version;
  all = s.nodes.map((_, i) => i);
  base = key === "nodes" ? reference.base : M.run([], false);
  pinned = changes.slice();
  $("kind").value = preview?.kind ?? "supply";
  fields(preview?.id, preview?.item);
  $("from").value = baselineDay(preview?.from ?? 0);
  $("to").value = baselineDay(preview?.to ?? M.D - 1);
  $("slider").value = $("factor").value = preview
    ? Math.round(preview.factor * 100)
    : 100;
  badges();
  records = [];
  historyList();
  run();
}
$("compare").onclick = () => {
  try {
    const fine = profiles[profileFor("nodes", profiles[active].technology)];
    const model = fine.s ? Flow.compile(fine.s) : reference.model;
    const detailed = model.run(valid, false);
    const before = fine.s ? model.run([], false) : reference.base;
    const gap = sum(current.gaps) - sum(base.gaps);
    const exact = sum(detailed.gaps) - sum(before.gaps);
    $("bias").textContent =
      "Изменение дефицита по узлам " +
      diff(exact) +
      " т · здесь " +
      diff(gap) +
      " т · расхождение " +
      diff(gap - exact) +
      " т. Разница исходных дефицитов " +
      diff(sum(base.gaps) - sum(before.gaps)) +
      " т.";
  } catch {
    $("bias").textContent =
      "Изменение относится к общей группе. Для сравнения задайте его по отдельным узлам.";
  }
};
choices(
  $("technology"),
  bundle.catalog.plans.map((p) => [p.id, p.name]),
  "base",
);
$("depth").onchange = ledger;
$("technology").onchange = () => {
  const p = profiles[active];
  try {
    const q = draft();
    switchScale(
      profileFor(p.geography, $("technology").value),
      pinned,
      q.factor === 1 ? null : q,
    );
  } catch (e) {
    $("technology").value = p.technology;
    $("status").textContent = e.message;
  }
};
for (const [key, p] of Object.entries(profiles)) {
  if (p.technology !== "base") continue;
  const b = document.createElement("button");
  b.textContent = p.name;
  b.dataset.scale = key;
  b.onclick = () => {
    if (key === profiles[active].geography) return;
    try {
      const q = draft();
      switchScale(
        profileFor(key, profiles[active].technology),
        pinned,
        q.factor === 1 ? null : q,
      );
    } catch (e) {
      $("status").textContent = e.message;
    }
  };
  $("profiles").append(b);
}
$("scope").onchange = ledger;
badges();
preset(0);
historyList();
