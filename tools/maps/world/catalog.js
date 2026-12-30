"use strict";
// The catalogue reads the current network. Browsing a hint never activates a recipe.
(() => {
  const { classes, context } = bundle.catalog,
    entries = Object.values(classes);
  const parts = (x) => (x ? x.split(" ") : []);
  const links = (title, keys) =>
    keys.length
      ? "<h3>" +
        title +
        "</h3>" +
        keys
          .map(
            (k) =>
              '<button data-class="' +
              k +
              '">' +
              esc(classes[k].ru) +
              "</button>",
          )
          .join(" ")
      : "";
  const path = (id) => {
    const out = [];
    for (let k = id; k; k = classes[k].parent) out.unshift(k);
    return out;
  };
  const activeIds = () =>
    new Set([
      ...profiles[active].items,
      ...Object.values(profiles[active].processes),
    ]);
  let chosen = "steel";
  function detail(id) {
    chosen = id;
    const c = classes[id],
      material = c.kind === "material";
    const [label, url] = context[c.context];
    const children = entries.filter((x) => x.parent === id).map((x) => x.id);
    const relations = (k) =>
      entries.filter((x) => parts(x[k]).includes(id)).map((x) => x.id);
    const connected = material
      ? links("Где получают", relations("outputs")) +
        links("Где используют", relations("inputs"))
      : links("Основные входы", parts(c.inputs)) +
        links("Основные выходы", parts(c.outputs));
    const p = profiles[active],
      g = p.items.indexOf(id);
    const codes = Object.entries(p.processes)
      .filter(([item, proc]) => id === proc || id === item)
      .map(([item]) => p.items.indexOf(item));
    let live = "";
    if (g >= 0)
      live =
        "<p>Запас на конец года · " +
        num(subtotal(current.stats.stock, all, g)) +
        " т</p>";
    for (const out of codes) {
      const processes = s.nodes.flatMap((n) =>
        n.plants.filter((plant) => plant.out === out),
      );
      if (!processes.length) continue;
      const variations = [
        ...new Set(
          processes.map((x) =>
            x.inputs
              .map((v, k) => (v ? num(v, 4) + " т · " + esc(s.goods[k]) : ""))
              .filter(Boolean)
              .join(" + "),
          ),
        ),
      ];
      live +=
        links("Расчётный процесс", [p.processes[p.items[out]]]) +
        "<p>На 1 т выпуска «" +
        esc(s.goods[out]) +
        "» в тестовой сети</p><strong>" +
        variations.join(" / ") +
        "</strong>" +
        "<p>Суммарная мощность " +
        num(sum(processes.map((x) => x.rate)), 3) +
        " т/сут. · Выпуск Б " +
        num(subtotal(current.stats.output, all, out)) +
        " т/год</p>";
    }
    $("card").innerHTML =
      "<small>" +
      esc(id) +
      " · Уровень " +
      c.depth +
      (c.unit ? " · " + esc(c.unit) : "") +
      "</small><h2>" +
      esc(c.ru) +
      "</h2><p>" +
      esc(c.en) +
      "</p>" +
      '<div class="live">' +
      (live || "Только справочник · отдельных объёмов в этом режиме нет") +
      "</div>" +
      links("Входит в", path(id).slice(0, -1)) +
      links("Детализация", children) +
      connected +
      '<hr><small>Связи качественные и могут быть неполными. Численные нормы условны. Источник по теме</small><p><a target="_blank" rel="noopener noreferrer" href="' +
      esc(url) +
      '">' +
      esc(label) +
      "</a></p>";
    $("card").scrollTop = 0;
    for (const btn of $("results").children)
      btn.classList.toggle("picked", btn.dataset.class === id);
  }
  function roots() {
    choices(
      $("branch"),
      [
        ["", "Все разделы"],
        ...entries
          .filter((c) => c.kind === $("category").value && !c.parent)
          .map((c) => [c.id, c.ru]),
      ],
      "",
    );
  }
  function render() {
    const term = $("query").value.trim().toLowerCase().replaceAll("ё", "е"),
      root = $("branch").value,
      live = activeIds();
    const matches = entries.filter(
      (c) =>
        c.kind === $("category").value &&
        (!root || path(c.id).includes(root)) &&
        (!$("tier").value || c.depth === +$("tier").value) &&
        (!$("inUse").checked || live.has(c.id)) &&
        (c.ru + " " + c.en + " " + c.id)
          .toLowerCase()
          .replaceAll("ё", "е")
          .includes(term),
    );
    $("count").textContent =
      "Найдено " +
      matches.length +
      " · зелёная точка отмечает коды текущего расчёта";
    $("results").innerHTML = matches
      .map(
        (c) =>
          '<button data-class="' +
          c.id +
          '"><small>' +
          c.depth +
          "</small> " +
          (live.has(c.id) ? '<span class="ok">● </span>' : "") +
          esc(c.ru) +
          "<small>" +
          esc(c.en) +
          "</small></button>",
      )
      .join("");
    if (!matches.length) {
      $("card").textContent = "Нет совпадений. Измените запрос или уровень.";
      return;
    }
    const selected = matches.find((c) => c.id === chosen) ?? matches[0];
    detail(selected.id);
    $("results").querySelector(".picked").scrollIntoView({ block: "nearest" });
  }
  $("catalogOpen").onclick = () => {
    $("catalog").showModal();
    render();
  };
  $("catalogClose").onclick = () => $("catalog").close();
  $("category").onchange = () => {
    roots();
    render();
  };
  $("query").oninput = render;
  for (const key of ["branch", "tier", "inUse"]) $(key).onchange = render;
  $("catalog").addEventListener("click", (e) => {
    const id = e.target.closest("[data-class]")?.dataset.class;
    if (!id) return;
    if ($("results").contains(e.target)) {
      detail(id);
      return;
    }
    chosen = id;
    $("query").value = $("tier").value = "";
    $("inUse").checked = false;
    $("category").value = classes[id].kind;
    roots();
    render();
  });
  roots();
})();
