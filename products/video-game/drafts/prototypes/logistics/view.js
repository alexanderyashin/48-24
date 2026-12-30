function map() {
  const { lines, s } = sim.model,
    shown = lines.filter((e) => !hidden.has(e.mode)),
    r = current();
  const all = lines.flatMap((e) => e.xy),
    x = all.map((p) => p[0]),
    y = all.map((p) => p[1]),
    left = Math.min(...x),
    right = Math.max(...x),
    top = Math.max(...y),
    bottom = Math.min(...y);
  const cx = (left + right) / 2,
    cy = (top + bottom) / 2,
    c = Math.cos((cy * Math.PI) / 180),
    z = Math.min(
      650 / Math.max(0.001, (right - left) * c),
      305 / Math.max(0.001, top - bottom),
    );
  const xy = (p) => [450 + (p[0] - cx) * c * z, 214 - (p[1] - cy) * z],
    path = (ps) => "M" + ps.map((p) => xy(p).join(",")).join("L");
  let out = `<defs><pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#698a79" opacity=".16"/></pattern></defs><rect width="900" height="440" fill="url(#grid)"/>`;
  if (s.id === "volga") {
    const stream = base.model.lines[0].xy;
    out += `<path d="${path([[50.3, 53.8], [48.9, 54.95], ...stream, [43.4, 56.67], [42.2, 57.03]])}" stroke="#afd3da" fill="none" stroke-linejoin="round" stroke-width="16"/>
 <text x="400" y="156" font-size="15" font-weight="600" letter-spacing="6" fill="#38758c">ВОЛГА</text>`;
  }
  out += `<g transform="translate(854 25)" fill="#3d605c" text-anchor="middle" font-weight="600"><text>С</text><path d="M0 5L-7 28L0 22L7 28Z"/></g>`;
  const km =
    [0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 250, 500, 1000, 2500, 5000]
      .filter((k) => (k * z) / 111.2 < 128)
      .at(-1) || 0.001;
  out += `<g transform="translate(28 411)" fill="#4a6863"><text y="-8" font-size="14">${fmt(km, 3)} км</text><path d="M0 -4V0H${(km * z) / 111.2}V-4" stroke="#48645d" fill="none" stroke-width="2"/></g>`;
  for (const e of shown.sort(
    (a, b) => Number(a.id === edgeId) - Number(b.id === edgeId),
  )) {
    const a = r.edges[e.id],
      active = tab === "edge" && edgeId === e.id,
      closed = !a.factor || !e.vehicles,
      color = closed ? "#889593" : ink(e.mode),
      w = active ? 6 : 3.3;
    const d = path(e.xy),
      dash = closed
        ? "4 8"
        : e.mode === "air"
          ? "11 6"
          : e.mode === "horse"
            ? "5 4"
            : "none";
    out += `<g data-route="${e.id}" role="button" tabindex="0" aria-label="${esc(e.name)}"><title>${esc(e.name)} · ${fmt(a.sent, 2)} т · ${esc(a.reason)}</title><path d="${d}" fill="none" stroke="transparent" stroke-width="16"/>
 <path d="${d}" fill="none" stroke="${active ? "#ffcd70" : "#f8fcf6"}" stroke-linejoin="round" stroke-width="${w + (active ? 6 : 3)}"/>
 <path class="mark" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
    const i = Math.floor((e.xy.length - 1) / 2),
      [ax, ay] = xy(e.xy[i]),
      [bx, by] = xy(e.xy[i + 1]);
    out += `<path transform="translate(${(ax + bx) / 2} ${(ay + by) / 2}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI})" d="M-6 -7L7 0L-6 7Z" fill="${color}" stroke="white" stroke-width="1"/>`;
    for (let k = 0; k < e.eta && k <= idx; k++) {
      const load = sim.rows[idx - k].edges[e.id].sent;
      if (!load) continue;
      let t = (k + 0.5) / e.eta,
        full = L.length(e.xy) * t;
      for (let h = 1; h < e.xy.length; h++) {
        const seg = L.length(e.xy.slice(h - 1, h + 1));
        if (seg > 0 && full <= seg) {
          const [x0, y0] = xy(e.xy[h - 1]),
            [x1, y1] = xy(e.xy[h]);
          out += `<circle cx="${x0 + ((x1 - x0) * full) / seg}" cy="${y0 + ((y1 - y0) * full) / seg}" r="${Math.min(10, 4 + Math.sqrt(load) * 0.42)}" fill="${color}" stroke="white" stroke-width="2"><title>${fmt(load, 2)} т в пути</title></circle>`;
          break;
        }
        full -= seg;
      }
    }
    out += "</g>";
  }
  for (const n of s.nodes) {
    const [x0, y0] = xy(n.xy),
      a = r.nodes[n.id],
      short = sum(Object.values(a.short)),
      goods = sum(Object.values(a.stock));
    const right = n.id === "east",
      anchor = right ? "start" : n.id === "west" ? "end" : "middle",
      tx = right ? 14 : n.id === "west" ? -12 : 0,
      ty =
        n.id === "nng" ? -42 : n.id === "che" ? 32 : n.id === "kzn" ? 36 : 44;
    out += `<g data-node="${n.id}" role="button" tabindex="0" aria-label="${esc(n.name)}" transform="translate(${x0} ${y0})"><title>${esc(n.name)} · остаток ${fmt(goods)} т</title>
 <circle class="mark" r="13" stroke="${nodeId === n.id && tab === "node" ? "#ffbf57" : "white"}" stroke-width="4" fill="${short > 0 ? "#b64430" : "#123f3f"}"/><circle r="4" fill="white"/>
 <text class="label" x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="19">${esc(n.name)}</text>
 <text class="label" x="${tx}" y="${ty + 18}" text-anchor="${anchor}" font-size="14" style="fill:${short ? "#ac3b27" : "#477168"}">${short ? "Дефицит " + fmt(short, 2) : "Запас " + fmt(goods, 0)} т</text></g>`;
  }
  $("map").innerHTML = out;
  $("map").style.width = scale * 100 + "%";
  $("zoom").textContent = fmt(scale * 100, 0) + "%";
  $("period").textContent =
    r.date.split("-").reverse().join(".") +
    " · " +
    (r.edges.volga?.factor === 0
      ? "навигация закрыта"
      : fmt(r.inTransit) + " т в пути");
}
function time() {
  const rows = sim.rows,
    r = current(),
    w = 900 / rows.length,
    x = (idx + 0.5) * w;
  let d = `M0 82`,
    m = "";
  for (let i = 0; i < rows.length; i++) {
    const y = 82 - pct(rows[i]) * 0.74;
    d += `L${i * w} ${y}h${w}`;
    if (rows[i].date.endsWith("-01") && w > 0.8)
      m += `<text y="100" x="${i * w + 3}">${["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"][Number(rows[i].date.slice(5, 7)) - 1]}</text>`;
  }
  $("chart").innerHTML =
    `<rect y="8" width="900" height="74" fill="#c5704e"/><path d="${d}L900 82Z" fill="#2a8378"/>${m}<path d="M${x} 3V84" stroke="white" stroke-width="5"/><path d="M${x} 3V84" stroke="#163b3e" stroke-width="2"/><circle cx="${x}" cy="5" r="5" fill="#163b3e"/>`;
  $("date").value = r.date;
  $("time").value = idx;
  $("service").textContent = fmt(pct(r)) + " %";
  $("today").textContent =
    `За сутки · отправлено ${fmt(r.sent)} т  /  прибыло ${fmt(r.arrived)} т  /  в пути ${fmt(r.inTransit)} т  /  дефицит ${fmt(r.need - r.met)} т`;
}
function ledger() {
  const r = current(),
    s = sim.stats;
  let labels, rows, note;
  $("ledgerTitle").textContent =
    sheet === "goods" ? "За весь период, т" : "Сутки · " + r.date;
  if (sheet === "lines") {
    labels = [
      "Линия",
      "Путь, км",
      "Выпущено / парк",
      "Доступно, т",
      "Отправлено, т",
      "Прибыло, т",
      "Ресурс, кг",
      "Состояние",
    ];
    rows = sim.model.lines.map((e) => {
      const a = r.edges[e.id];
      return [
        `<span class="swatch" style="border-color:${ink(e.mode)}"></span>${esc(e.name)}`,
        fmt(e.km),
        a.trips + " / " + e.vehicles,
        fmt(a.available),
        fmt(a.sent, 3),
        fmt(a.arrived, 3),
        fmt(a.fuel * 1000) + " · " + esc(config.goods[e.fuel]),
        esc(a.reason),
      ];
    });
    note =
      "Доступно до погрузки с учётом свободного парка и сезона. Обработка, топливо, запасы и заявки ограничивают фактическую отправку. Точки на линиях показывают партии в пути.";
  } else if (sheet === "stores") {
    labels = [
      "Склад",
      "Остаток, т",
      "В пути к узлу, т",
      "Принято, т",
      "Отправлено, т",
      "Обработка, т",
      "Дефицит, т",
      "Выпуск, т",
    ];
    rows = config.nodes.map((n) => {
      const a = r.nodes[n.id];
      return [
        esc(n.name),
        ...["stock", "incoming", "arrived", "sent"].map((k) =>
          fmt(sum(Object.values(a[k]))),
        ),
        fmt(a.used) + " / " + n.handling,
        fmt(sum(Object.values(a.short))),
        fmt(sum(Object.values(a.output))),
      ];
    });
    note =
      "Выберите склад для изменения запасов и суточных нормативов. Загрузка и разгрузка используют один лимит на узел.";
  } else {
    labels = [
      "Ресурс",
      "Старт",
      "Приток",
      "Выпуск",
      "В производство",
      "Перевозчикам",
      "Потреблено",
      "На складах",
      "В пути",
      "Дефицит",
    ];
    rows = keys(config.goods).map((g) => [
      esc(config.goods[g]),
      ...[
        "initial",
        "supplied",
        "outputs",
        "inputs",
        "fuel",
        "consumed",
        "ending",
        "moving",
        "short",
      ].map((k) => fmt(s[k][g], 3)),
    ]);
    note =
      "Начальные запасы + приток + выпуск = сырьё + топливо и фураж + потребление + остаток + в пути. Дефицит учитывается отдельно. Максимальная невязка до округления " +
      s.residual.toExponential(2) +
      " т.";
  }
  $("table").innerHTML =
    "<table><thead><tr>" +
    labels.map((x) => "<th>" + x + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map((row, i) => {
        const attr =
          sheet === "lines"
            ? 'data-route="' + config.edges[i].id + '"'
            : sheet === "stores"
              ? 'data-node="' + config.nodes[i].id + '"'
              : "";
        return (
          "<tr " +
          attr +
          ' class="' +
          (sheet === "lines" && config.edges[i].id === edgeId ? "chosen" : "") +
          '">' +
          row.map((v) => "<td>" + v + "</td>").join("") +
          "</tr>"
        );
      })
      .join("") +
    "</tbody></table>";
  $("note").textContent = note;
}
function paint() {
  map();
  time();
  answer();
  ledger();
}
function setDay(i) {
  idx = Math.max(0, Math.min(sim.rows.length - 1, i));
  paint();
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "▶";
}
async function sweep(button) {
  stop();
  const tag = ++generation;
  const target = task.service,
    limit = task.limit;
  let best = null;
  button.disabled = true;
  try {
    for (const step of L.sizeFleet(config, edgeId, target, limit)) {
      if (tag !== generation) return;
      if (!best || best.service < step.service) best = step;
      $("sweepResult").textContent =
        "Проверено " + (step.fleet + 1) + " вариантов";
      if (step.meets) {
        $("sweepResult").innerHTML =
          "Минимум <b>" +
          step.fleet +
          " ед.</b> · покрытие " +
          fmt(step.service, 3) +
          ' % <button class="minor" id="adopt" data-count="' +
          step.fleet +
          '">Применить</button>';
        return;
      }
      await new Promise((r) => setTimeout(r, 0));
    }
    $("sweepResult").textContent =
      "Цель недостижима в диапазоне 0–" +
      limit +
      ". Максимум " +
      fmt(best.service, 3) +
      " % при парке " +
      best.fleet +
      " ед.";
  } catch (err) {
    $("error").textContent = err.message;
  } finally {
    button.disabled = false;
  }
}
function recalc(build = false) {
  clearTimeout(delay);
  stop();
  try {
    const result = L.run(config);
    sim = result;
    document.querySelector("h1").textContent =
      config.id === "volga" ? "Снабжение Поволжья" : config.name;
    document.title = "48/24 · " + config.name;
    idx = Math.min(idx, config.days - 1);
    $("time").max = config.days - 1;
    $("date").min = config.start;
    $("date").max = sim.rows.at(-1).date;
    $("legend").innerHTML = keys(config.modes)
      .map(
        (k) =>
          `<label><input type="checkbox" data-mode="${k}" ${hidden.has(k) ? "" : "checked"}><span class="swatch" style="border-color:${ink(k)}"></span>${esc(config.modes[k])}</label>`,
      )
      .join("");
    if (build) form();
    scores();
    paint();
    $("error").textContent = "";
  } catch (e) {
    $("error").textContent = "Расчёт не обновлён. " + e.message;
  }
}
function save(name, data, type = "application/json") {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("g[role=button]"))
    e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
});
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("button,[data-route],[data-node]");
  if (!el) return;
  const d = el.dataset;
  if (d.index !== undefined) preset(+d.index);
  if (d.tab) select(d.tab, d.tab === "node" ? nodeId : edgeId);
  if (d.route) select("edge", d.route);
  if (d.node) select("node", d.node);
  if (d.sheet) {
    sheet = d.sheet;
    document
      .querySelectorAll("[data-sheet]")
      .forEach((x) => x.classList.toggle("active", x === el));
    ledger();
  }
  if (d.remove !== undefined) {
    config.events.splice(+d.remove, 1);
    scenario = -1;
    recalc(true);
  }
  if (el.id === "sweep") {
    sweep(el);
    return;
  }
  if (el.id === "adopt") {
    edge().vehicles = Number(el.dataset.count);
    scenario = -1;
    recalc(true);
  }
  if (el.id === "disable") {
    const start = $("from").value,
      end = $("until").value;
    if (!start || start >= end) {
      $("error").textContent = "Нужна дата окончания после начала";
      return;
    }
    config.events.push({
      edge: $("block").value,
      start,
      end,
      factor: 0,
      name: "Закрыто",
    });
    scenario = -1;
    recalc(true);
  }
  if (el.id === "apply") {
    const p = L.plan(
      selected(),
      idx,
      task.goal,
      Math.min(task.horizon, config.days - idx),
    );
    if (p.fleet !== null) {
      edge().vehicles = p.fleet;
      scenario = -1;
      recalc(true);
    }
  }
  if (el.id === "distance") {
    delete edge().km;
    scenario = -1;
    recalc(true);
  }
  if (["plus", "minus", "zoom"].includes(el.id)) {
    scale =
      el.id === "zoom"
        ? 1
        : Math.max(1, Math.min(4, scale + (el.id === "plus" ? 0.5 : -0.5)));
    map();
  }
  if (el.id === "prev" || el.id === "next") {
    stop();
    setDay(idx + (el.id === "prev" ? -1 : 1));
  }
  if (el.id === "play") {
    if (timer) stop();
    else {
      if (idx === config.days - 1) setDay(0);
      el.textContent = "Ⅱ";
      timer = setInterval(() => {
        setDay(idx + 1);
        if (idx === config.days - 1) stop();
      }, 220);
    }
  }
});
document.querySelector("aside").addEventListener("input", (ev) => {
  const el = ev.target,
    d = el.dataset;
  if (d.ix === undefined && d.date === undefined) return;
  stop();
  if (!el.value || !el.checkValidity()) {
    $("error").textContent = "Завершите ввод. Сохранён последний расчёт.";
    return;
  }
  $("error").textContent = "";
  if (d.ix !== undefined) {
    const [obj, k] = inputs[+d.ix];
    obj[k] = +el.value;
    if (obj === task) {
      if (k === "service" || k === "limit") {
        generation++;
        $("sweepResult").textContent = "";
        $("sweep").disabled = false;
        return;
      }
      answer();
      return;
    }
  } else config.calendar[+d.date][d.key] = el.value;
  scenario = -1;
  clearTimeout(delay);
  delay = setTimeout(() => recalc(), 180);
});
$("form").addEventListener("change", (ev) => {
  if (ev.target.id === "picker") select(tab, ev.target.value);
});
$("legend").onchange = (e) => {
  const k = e.target.dataset.mode;
  e.target.checked ? hidden.delete(k) : hidden.add(k);
  map();
};
$("reset").onclick = () => {
  idx = Math.min(159, raw.days - 1);
  Object.assign(task, {
    goal: 1300,
    horizon: 30,
    budget: 15,
    service: 90,
    limit: 12,
  });
  edgeId = raw.edges[0].id;
  nodeId = raw.nodes.at(-1).id;
  tab = "edge";
  preset(0);
};
$("date").onchange = (e) => {
  stop();
  if (e.target.value) setDay(L.day(e.target.value) - sim.model.first);
};
$("time").oninput = (e) => {
  stop();
  setDay(+e.target.value);
};
$("chart").onclick = (e) => {
  stop();
  const rect = $("chart").getBoundingClientRect();
  setDay(Math.floor(((e.clientX - rect.left) * config.days) / rect.width));
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    if (f.size > 1000000) throw Error("Максимум 1 МБ");
    const next = JSON.parse(await f.text());
    L.compile(next);
    if (next.nodes.length * next.days + next.days * next.edges.length > 100000)
      throw Error("Разбейте модель на регионы или периоды");
    L.run(next);
    if (next.workspace) {
      const w = next.workspace;
      if (
        ![w.goal, w.budget, w.horizon, w.service, w.limit, w.idx].every(
          Number.isFinite,
        ) ||
        w.goal < 0 ||
        w.budget < 0 ||
        !Number.isInteger(w.horizon) ||
        w.horizon < 1 ||
        w.horizon > 3660 ||
        w.service < 0 ||
        w.service > 100 ||
        !Number.isInteger(w.limit) ||
        w.limit < 0 ||
        w.limit > 250 ||
        !Number.isInteger(w.idx) ||
        w.idx < 0 ||
        w.idx >= next.days
      )
        throw Error("Проверьте параметры расчёта");
      for (const k of keys(task)) task[k] = w[k];
      idx = w.idx;
    }
    config = next;
    scenario = -1;
    edgeId =
      config.edges.find((e) => e.id === next.workspace?.edgeId)?.id ||
      config.edges[0].id;
    nodeId = config.nodes[0].id;
    hidden.clear();
    tab = "edge";
    recalc(true);
  } catch (x) {
    $("error").textContent = "Сценарий не принят. " + x.message;
  }
  e.target.value = "";
};
$("save").onclick = () =>
  save(
    "scenario-4824.json",
    JSON.stringify({ ...config, workspace: { ...task, idx, edgeId } }, null, 2),
  );
$("geo").onclick = () => {
  const v = L.layers(sim, idx);
  save(
    "network-" + current().date + ".geojson",
    JSON.stringify({
      ...v.places,
      features: [...v.places.features, ...v.transport.features],
    }),
  );
};
$("csv").onclick = () => {
  const hd = [
    "date",
    "unmet_t",
    "demand_t",
    "served_t",
    "shipped_t",
    "arrived_t",
    "transit_t",
    "tkm",
    "freight",
    "trips",
    ...keys(config.goods).flatMap((k) => [
      "fuel_" + k + "_t",
      "output_" + k + "_t",
      "unmet_" + k + "_t",
    ]),
  ];
  const lines = sim.rows.map((r) =>
    [
      r.date,
      r.need - r.met,
      r.need,
      r.met,
      r.sent,
      r.arrived,
      r.inTransit,
      r.tkm,
      r.cost,
      r.trips,
      ...keys(config.goods).flatMap((k) => [
        r.fuel[k],
        r.outputs[k],
        r.short[k],
      ]),
    ]
      .map((x) => (typeof x === "number" ? +x.toFixed(7) : x))
      .join(","),
  );
  save(
    "logistics-4824.csv",
    "\uFEFF" + [hd.join(","), ...lines].join("\r\n"),
    "text/csv",
  );
};
recalc(true);
