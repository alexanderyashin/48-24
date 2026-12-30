"use strict";
const $ = (id) => document.getElementById(id),
  L = Logistics,
  clone = structuredClone,
  fmt = (n, d = 1) =>
    n === null ? "—" : n.toLocaleString("ru-RU", { maximumFractionDigits: d }),
  sum = L.sum,
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const palette = {
  river: "#1975a6",
  rail: "#34435b",
  horse: "#a06123",
  air: "#8757a2",
  road: "#b74c36",
};
const raw = JSON.parse($("data").textContent),
  base = L.run(raw),
  ink = (k) => palette[k] || "#007462",
  pct = (x) => (x.need ? (100 * x.met) / x.need : 100),
  keys = (o) => Object.keys(o),
  current = () => sim.rows[idx];
let config = clone(raw),
  sim = base,
  idx = Math.min(159, raw.days - 1),
  tab = "edge",
  edgeId = raw.edges[0].id,
  nodeId = raw.nodes.at(-1).id,
  goal = 1300,
  horizon = 30,
  scenario = 0,
  sheet = "lines",
  timer,
  scale = 1,
  hidden = new Set(),
  delay;
const presets = [
  "Исходный план",
  "Без речных рейсов",
  "Ранний ледостав",
  "Без дирижаблей",
  "Нет перевалки",
  "Спрос +25%",
];
function preset(i) {
  config = clone(raw);
  scenario = i;
  if (i === 2) {
    const ice = config.calendar.find((a) => a.name === "Ледостав");
    if (ice) ice.start = "10-10";
    idx = Math.min(278, raw.days - 1);
  }
  if ([1, 3, 4].includes(i))
    for (const e of config.edges)
      if (e.mode === { 1: "river", 3: "air", 4: "horse" }[i]) e.vehicles = 0;
  if (i === 5)
    for (const n of config.nodes)
      for (const g of keys(n.demand)) n.demand[g] *= 1.25;
  if (!config.edges.some((e) => e.id === edgeId)) edgeId = config.edges[0].id;
  if (!config.nodes.some((n) => n.id === nodeId))
    nodeId = config.nodes.at(-1).id;
  hidden.clear();
  scale = 1;
  recalc(true);
}
const selected = () => sim.model.lines.find((e) => e.id === edgeId),
  edge = () => config.edges.find((e) => e.id === edgeId),
  node = () => config.nodes.find((n) => n.id === nodeId);
function delta(value, old, invert = false, unit = " т") {
  const d = value - old;
  return Math.abs(d) < 0.00001
    ? "Как в исходном плане"
    : `<span class="${d > 0 !== invert ? "good" : "bad"}">${d > 0 ? "+" : ""}${fmt(d, 2)}${unit} к плану</span>`;
}
function scores() {
  const s = sim.stats,
    b = base.stats;
  const boxes = [
    [
      "Покрытие спроса",
      fmt(pct(s)) + " %",
      delta(pct(s), pct(b), false, " п. п."),
    ],
    [
      "Дефицит",
      fmt(s.need - s.met) + " т",
      delta(s.need - s.met, b.need - b.met, true),
    ],
    [
      "Выпуск изделий",
      fmt(s.outputs.goods || 0) + " т",
      delta(s.outputs.goods || 0, b.outputs.goods || 0),
    ],
    ["Грузооборот", fmt(s.tkm / 1000) + " тыс.", "т·км по всем плечам"],
    ["Фрахт", fmt(s.cost / 1000) + " тыс.", "у. е. за период"],
  ];
  $("scores").innerHTML = boxes
    .map(
      ([l, v, d]) =>
        `<div class="metric"><span>${l}</span><b>${v}</b><small>${d}</small></div>`,
    )
    .join("");
  $("subtitle").textContent =
    config.start +
    " — " +
    sim.rows.at(-1).date +
    "   ·   " +
    config.nodes.length +
    " узлов   /   " +
    config.edges.length +
    " линий   ·   " +
    (scenario < 0 ? "Свой расчёт" : presets[scenario]);
  $("presets").innerHTML = presets
    .map(
      (x, i) =>
        `<button data-index="${i}" class="${scenario === i ? "active" : ""}">${x}</button>`,
    )
    .join("");
}
function select(kind, id) {
  tab = kind;
  if (kind === "edge") edgeId = id;
  if (kind === "node") nodeId = id;
  form();
  paint();
  if (innerWidth < 1010 && kind !== "all")
    document
      .querySelector("aside")
      .scrollIntoView({ behavior: "smooth", block: "start" });
}
let inputs = [],
  generation = 0;
function field(text, obj, k, step = "any", min = 0, max = 1e9, def = 0) {
  const ix = inputs.push([obj, k]) - 1;
  return `<label>${esc(text)}<input data-ix="${ix}" type="number" step="${step}" min="${min}" max="${max}" value="${esc(obj[k] ?? def)}"></label>`;
}
const group = (html) => '<div class="fields">' + html + "</div>",
  line = (k, v) => `<div class="line"><span>${k}</span><b>${v}</b></div>`;
const opt = (k, v, id) =>
  `<option value="${esc(k)}" ${id === k ? "selected" : ""}>${esc(v)}</option>`;
const task = { goal, horizon, budget: 15, service: 90, limit: 12 };
function form() {
  generation++;
  inputs = [];
  document
    .querySelectorAll("[data-tab]")
    .forEach((el) => el.classList.toggle("active", el.dataset.tab === tab));
  const e = edge(),
    n = node(),
    g = config.goods;
  let html = "";
  if (tab === "edge") {
    const path = selected();
    html = `<select aria-label="Маршрут" id="picker">${config.edges.map((a) => opt(a.id, config.modes[a.mode] + " · " + a.name, e.id)).join("")}</select>
 <p class="hint">${esc(e.operator)} · ${e.goods.map((k) => esc(g[k])).join(", ")}</p>
 <div id="state" class="callout"></div>
 ${group(field("Парк, ед.", e, "vehicles", 1, 0, 1000000) + field("На единицу, т", e, "payload", "any", 0.00001) + field("Км в сутки", e, "kmDay", "any", 0.01, 5000) + field("На терминале, сут.", e, "terminalDays", 1, 0, 365))}
 <details><summary>Дальность, топливо и тариф</summary>
 ${group(field("Путь, км", e, "km", "any", 0.001, 50000, +path.mapKm.toFixed(3)) + field("Тариф, у. е. / т·км", e, "tariff") + field("Пустой ход, кг/км", e, "emptyKgKm") + field("Груз, кг/т·км", e, "loadKgTkm"))}
 <button id="distance" class="minor">Взять с карты · ${fmt(path.mapKm)} км</button>
 <p>Ресурс — ${esc(g[e.fuel])}. Базовый расход за оба направления плюс расход на груз в одну сторону. Тариф включает услуги перевозчика.</p></details>
 <h3>Сколько нужно для доставки?</h3>
 ${group(field("Груз, т", task, "goal") + field("Срок, суток", task, "horizon", 1, 1, 3660) + field("Запас ресурса, т", task, "budget"))}`;
  } else if (tab === "node") {
    html = `<select id="picker" aria-label="Узел">${config.nodes.map((a) => opt(a.id, a.name, n.id)).join("")}</select><div id="state" class="callout"></div>
 ${group(field("Обработка, т/сут.", n, "handling") + n.recipes.map((a) => field("Предел, партий/сут.", a, "rate")).join(""))}
 <h3>Запасы и потребности</h3><div class="scroll"><table class="mini"><thead><tr><th>Груз</th><th>Старт</th><th>Приток</th><th>Спрос</th><th>Цель</th></tr></thead><tbody>
 ${keys(g)
   .map(
     (k) =>
       "<tr><td>" +
       esc(g[k]) +
       "</td>" +
       ["stock", "supply", "demand", "target"]
         .map(
           (a) =>
             "<td>" +
             field("", n[a], k).replace(
               "<input",
               '<input aria-label="' + esc(g[k] + " " + a) + '"',
             ) +
             "</td>",
         )
         .join("") +
       "</tr>",
   )
   .join("")}</tbody></table></div>
 <p class="hint">Старт и цель в тоннах. Приток и спрос в тоннах за сутки. Цель учитывает остаток и груз в пути.</p>
 ${n.recipes
   .map(
     (a) =>
       "<details><summary>Рецепт · " +
       esc(a.id) +
       "</summary>" +
       group(
         keys(a.inputs)
           .map((k) => field("Вход · " + g[k], a.inputs, k))
           .join("") +
           keys(a.outputs)
             .map((k) => field("Выход · " + g[k], a.outputs, k))
             .join(""),
       ) +
       "</details>",
   )
   .join("")}`;
  } else {
    html =
      '<h3>Календарь сети</h3><p class="hint">Ежегодно. Первая дата входит в период, последняя открывает обычное движение. Доля от 0 до 1 ограничивает полезный груз.</p>';
    config.calendar.forEach((a, i) => {
      html += `<div class="line"><b>${esc(config.modes[a.mode] || a.edge)} · ${esc(a.name)}</b></div><div style="display:grid;grid-template-columns:1fr 1fr .65fr;gap:6px;margin-bottom:8px">${["start", "end"].map((k) => `<input aria-label="${k} ${i}" type="text" data-date="${i}" data-key="${k}" value="${esc(a[k])}" pattern="[0-9]{2}-[0-9]{2}" title="ММ-ДД">`).join("")}${field("", a, "factor", "any", 0, 1)}</div>`;
    });
    html += `<h3>Закрытие участка</h3><select style="width:100%" id="block">${config.edges.map((a) => opt(a.id, a.name, edgeId)).join("")}</select>
 <div class="fields"><label>С<input type="date" id="from" value="${current().date}"></label><label>До (не включая)<input type="date" id="until" value="${L.stamp(sim.model.first + idx + 14)}"></label></div>
 <button id="disable">Закрыть на период</button>
 ${config.events.map((a, i) => `<p>${esc(a.edge || a.mode)} · ${esc(a.start)} → ${esc(a.end)} <button data-remove="${i}" class="minor">Убрать</button></p>`).join("")}`;
  }
  $("form").innerHTML = html;
}
function answer() {
  generation++;
  const r = current(),
    s = sim.stats;
  if (tab === "edge") {
    inputs.length =
      inputs.findIndex(([o, k]) => o === task && k === "budget") + 1;
    const e = selected(),
      x = r.edges[e.id],
      span = Math.min(task.horizon, config.days - idx),
      p = L.plan(e, idx, task.goal, span, task.budget),
      minimum = L.minimumDays(e, idx, task.goal),
      fuel = config.goods[e.fuel];
    const totals = (k) =>
      sum(sim.rows.slice(idx, idx + span).map((row) => row.edges[e.id][k]));
    $("state").innerHTML =
      `<div class="flex spread"><b>${fmt(e.km)} км · оборот ${e.cycle} сут.</b><span>${fmt(x.factor * 100)}%</span></div>
 ${line("Отправлено / доступно", fmt(x.sent) + " / " + fmt(x.available) + " т")}
 ${line("Прибыло за день", fmt(x.arrived) + " т")}
 <p>${esc(x.reason)} · свободно до отправки ${x.free} из ${e.vehicles} · доставка за ${e.eta} сут.</p>`;
    $("answer").innerHTML = `<div class="callout">
 ${line("Требуется единиц", p.fleet === null ? '<span class="bad">Нет окна</span>' : "<strong>" + fmt(p.fleet, 0) + "</strong>")}
 ${line("Рейсы с грузом", fmt(p.trips, 0))}
 ${line(esc(fuel) + " для задания", p.fuel === null ? "—" : fmt(p.fuel, 3) + " т")}
 ${line("Фрахт за задание", fmt(p.cost, 0) + " у. е.")}
 ${line("Предел парка", fmt(p.possible) + " т")}
 ${line("С заданным запасом", fmt(p.funded) + " т")}
 ${line("Мин. срок текущим парком", minimum === null ? "За горизонтом" : fmt(minimum) + " сут.")}
 <button id="apply" class="minor" ${p.fleet === null || p.fleet > 1000000 ? "disabled" : ""}>Применить парк ко всему периоду</button></div>
 <p class="hint">От выбранной даты на ${span} сут.${span < task.horizon ? " (до конца модели)" : ""} При свободном парке и без ограничений складов. Запас ресурса ограничивает только строку «С заданным запасом» на выбранном графике. Срок считается до прибытия.</p>
 <h3>В сети за эти ${span} сут.</h3>
 ${line("Прибыло, включая ранние рейсы", fmt(totals("arrived")) + " т")}
 ${line(esc(fuel) + " на отправки", fmt(totals("fuel"), 3) + " т")}
 ${line("Фрахт", fmt(sum(sim.rows.slice(idx, idx + span).map((a) => a.edges[e.id].sent * e.km * e.tariff)), 0) + " у. е.")}
 <details id="optimizer"><summary>Подобрать парк по спросу всей сети</summary>
 <p>Меняется парк только этой линии. Каждый вариант пересчитывает все сутки. Цель — доля спроса по массе за весь период.</p>
 ${group(field("Покрытие, %", task, "service", "any", 0, 100) + field("Искать до, ед.", task, "limit", 1, 0, 250))}
 <button id="sweep">Рассчитать минимум</button><p id="sweepResult"></p>
 </details>`;
  } else if (tab === "node") {
    const n = r.nodes[nodeId];
    $("state").innerHTML =
      line(
        "Принято / выдано",
        fmt(sum(Object.values(n.arrived))) +
          " / " +
          fmt(sum(Object.values(n.sent))) +
          " т",
      ) + line("Обработка", fmt(n.used) + " из " + fmt(node().handling) + " т");
    $("answer").innerHTML =
      "<h3>На конец дня, т</h3>" +
      keys(config.goods)
        .map((k) =>
          line(
            esc(config.goods[k]),
            fmt(n.stock[k], 3) + " · в пути " + fmt(n.incoming[k], 2),
          ),
        )
        .join("") +
      line("Выпуск", fmt(sum(Object.values(n.output))) + " т");
  } else
    $("answer").innerHTML =
      "<h3>Ресурсы перевозчиков за период</h3>" +
      keys(s.fuel)
        .filter((k) => s.fuel[k] > 0)
        .map((k) => line(esc(config.goods[k]), fmt(s.fuel[k], 3) + " т"))
        .join("");
}
