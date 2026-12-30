"use strict";
// Optional single-user loopback service. The browser-only build needs no database.
const { DatabaseSync } = require("node:sqlite"),
  { createServer } = require("node:http");
const fs = require("node:fs"),
  path = require("node:path");
const { compile } = require("./flow.js");
function serve(file, port, html) {
  const bundle = JSON.parse(
    html
      .split('<script type="application/json" id="source">')[1]
      .split("</script>")[0],
  );
  const models = new Map();
  function network(key) {
    if (!Object.hasOwn(bundle.profiles, key)) throw Error("Invalid profile");
    if (!models.has(key)) {
      const profile = bundle.profiles[key],
        s = profile.s ?? bundle.s;
      models.set(key, { s, version: profile.version, model: compile(s) });
    }
    return models.get(key);
  }
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS hypothesis(
 id INTEGER PRIMARY KEY, version TEXT NOT NULL, label TEXT NOT NULL, parameters TEXT NOT NULL,
 created TEXT DEFAULT CURRENT_TIMESTAMP, lost_t REAL NOT NULL, machinery_t REAL NOT NULL, tkm REAL NOT NULL);
 CREATE TABLE IF NOT EXISTS balances(
 scenario INTEGER REFERENCES hypothesis(id), node TEXT, item TEXT,
 unmet_t REAL, output_t REAL, received_t REAL, sent_t REAL, stock_t REAL, transit_t REAL, fuel_t REAL,
 PRIMARY KEY(scenario,node,item)) WITHOUT ROWID;`);
  const sum = (a) => a.reduce((x, v) => x + v, 0);
  const store = db.prepare(
    "INSERT INTO hypothesis(version,label,parameters,lost_t,machinery_t,tkm) VALUES(?,?,?,?,?,?)",
  );
  const save = db.prepare("INSERT INTO balances VALUES(?,?,?,?,?,?,?,?,?,?)");
  const history = db.prepare(
    "SELECT version,label,parameters FROM hypothesis WHERE version=? ORDER BY id DESC LIMIT 40",
  );
  const server = createServer(async (req, res) => {
    function reply(status, data, type = "application/json") {
      res.writeHead(status, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
      });
      res.end(
        type === "text/html"
          ? data
          : JSON.stringify(data, (_, v) =>
              v instanceof Float64Array ? Array.from(v) : v,
            ),
      );
    }
    const host = "127.0.0.1:" + server.address().port;
    if (
      req.headers.host !== host ||
      (req.headers.origin && req.headers.origin !== "http://" + host)
    )
      return reply(403, { error: "Local only" });
    try {
      const [endpoint, params] = req.url.split("?");
      const { s, model, version } = network(
        new URLSearchParams(params).get("profile") ?? "nodes",
      );
      if (req.method === "GET") {
        if (endpoint === "/")
          return reply(
            200,
            html.replace(
              "<head>",
              "<head><script>window.localService=true</script>",
            ),
            "text/html",
          );
        if (endpoint === "/api/history")
          return reply(
            200,
            history.all(version).map((x) => ({
              version,
              label: x.label,
              changes: JSON.parse(x.parameters),
            })),
          );
      }
      if (
        req.method !== "POST" ||
        !["/api/run", "/api/save"].includes(endpoint)
      )
        return reply(404, { error: "Unknown endpoint" });
      if (req.headers["content-type"] !== "application/json")
        return reply(415, { error: "Use JSON" });
      let data = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        data += part;
        if (data.length > 16000) return reply(413, { error: "Plan too large" });
      }
      const { changes, label } = JSON.parse(data);
      if (!Array.isArray(changes)) throw Error();
      const r = model.run(changes, false);
      if (endpoint === "/api/run") return reply(200, r);
      if (typeof label !== "string" || label.length > 100) throw Error();
      db.exec("BEGIN IMMEDIATE");
      let id;
      try {
        id = store.run(
          version,
          label,
          JSON.stringify(changes),
          sum(r.gaps),
          sum(r.machines),
          r.tkm,
        ).lastInsertRowid;
        for (const [i, n] of s.nodes.entries())
          for (const [g, item] of s.goods.entries()) {
            save.run(
              id,
              n.id,
              item,
              ...[
                "lost",
                "output",
                "received",
                "sent",
                "stock",
                "transit",
                "burn",
              ].map((field) => r.stats[field][i * model.G + g]),
            );
          }
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
      reply(201, { id });
    } catch {
      reply(400, { error: "Invalid scenario or storage error" });
    }
  });
  server.once("close", () => db.close());
  server.listen(port, "127.0.0.1");
  return server;
}
if (require.main === module) {
  const folder = path.join(require("node:os").homedir(), ".4824");
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, "hypotheses.sqlite");
  const srv = serve(
    file,
    Number(process.argv[2] || 4824),
    fs.readFileSync(path.join(__dirname, "world.html"), "utf8"),
  );
  srv.once("listening", () =>
    console.log("http://127.0.0.1:" + srv.address().port, file),
  );
}
module.exports = { serve };
