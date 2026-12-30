-- Reproducible snapshot, separate from the user's saved scenarios.
PRAGMA foreign_keys = ON;
PRAGMA user_version = 1;
CREATE TABLE edition (
    id TEXT PRIMARY KEY NOT NULL, since TEXT NOT NULL, until TEXT NOT NULL,
    geometry_sha256 TEXT NOT NULL, inputs_sha256 TEXT NOT NULL, CHECK(since < until));
CREATE TABLE source (
    id TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('synthetic','assumption','geometry','observed','estimate')),
    citation TEXT NOT NULL CHECK(length(trim(citation)) > 0));
CREATE TABLE place (
    id TEXT PRIMARY KEY NOT NULL, parent TEXT REFERENCES place, name TEXT NOT NULL,
    level TEXT NOT NULL CHECK(level IN ('world','territory','region','node')),
    lon REAL CHECK(lon BETWEEN -180 AND 180), lat REAL CHECK(lat BETWEEN -90 AND 90),
    source TEXT NOT NULL REFERENCES source,
    CHECK((parent IS NULL) = (level='world')),
    CHECK((level='node') = (lon IS NOT NULL AND lat IS NOT NULL)));
CREATE INDEX by_parent ON place(parent);
CREATE VIEW descendants AS
    WITH RECURSIVE tree(root,leaf) AS (
        SELECT id,id FROM place WHERE level='node'
        UNION ALL
        SELECT p.parent,t.leaf FROM tree t JOIN place p ON p.id=t.root WHERE p.parent IS NOT NULL
    ) SELECT * FROM tree;
CREATE TABLE commodity (
    id TEXT PRIMARY KEY NOT NULL, family TEXT NOT NULL, name TEXT NOT NULL, slot INTEGER NOT NULL UNIQUE);
CREATE TABLE metric (
    id TEXT PRIMARY KEY NOT NULL, unit TEXT NOT NULL,
    time_rule TEXT NOT NULL CHECK(time_rule IN ('opening','closing','rate','total')));
-- Half-open periods. Parent or alternative estimates are controls, never extra supply.
CREATE TABLE observation (
    id INTEGER PRIMARY KEY, place TEXT NOT NULL REFERENCES place,
    item TEXT NOT NULL REFERENCES commodity, metric TEXT NOT NULL REFERENCES metric,
    since TEXT NOT NULL, until TEXT NOT NULL, source TEXT NOT NULL REFERENCES source,
    role TEXT NOT NULL CHECK(role IN ('input','control')),
    amount REAL, low REAL, high REAL, CHECK(since < until),
    CHECK(amount IS NULL OR amount >= 0),
    CHECK(low IS NULL OR (amount IS NOT NULL AND low BETWEEN 0 AND amount)),
    CHECK(high IS NULL OR (amount IS NOT NULL AND high >= amount)),
    CHECK(role='control' OR amount IS NOT NULL),
    UNIQUE(place,item,metric,since,until,source,role));
CREATE UNIQUE INDEX one_input ON observation(place,item,metric) WHERE role='input';
CREATE INDEX by_metric ON observation(metric,item,place);
CREATE TABLE terminal (
    node TEXT PRIMARY KEY NOT NULL REFERENCES place, handling_t_day REAL NOT NULL CHECK(handling_t_day >= 0),
    source TEXT NOT NULL REFERENCES source);
CREATE TABLE plant (
    id TEXT PRIMARY KEY NOT NULL, node TEXT NOT NULL REFERENCES terminal,
    product TEXT NOT NULL REFERENCES commodity, capacity_t_day REAL NOT NULL CHECK(capacity_t_day >= 0),
    source TEXT NOT NULL REFERENCES source);
CREATE TABLE ingredient (
    plant TEXT NOT NULL REFERENCES plant, item TEXT NOT NULL REFERENCES commodity,
    tonnes_per_tonne REAL NOT NULL CHECK(tonnes_per_tonne > 0), PRIMARY KEY(plant,item));
CREATE TABLE route (
    id TEXT PRIMARY KEY NOT NULL, priority INTEGER UNIQUE NOT NULL,
    origin TEXT NOT NULL REFERENCES terminal, destination TEXT NOT NULL REFERENCES terminal,
    mode TEXT NOT NULL, km REAL NOT NULL CHECK(km>=0), lag_days INTEGER NOT NULL CHECK(lag_days BETWEEN 1 AND 366),
    capacity_t_day REAL NOT NULL CHECK(capacity_t_day>=0), kg_tkm REAL NOT NULL CHECK(kg_tkm>=0),
    via_json TEXT NOT NULL, source TEXT NOT NULL REFERENCES source, CHECK(origin<>destination));
CREATE TABLE cargo (
    route TEXT NOT NULL REFERENCES route, priority INTEGER NOT NULL, item TEXT NOT NULL REFERENCES commodity,
    PRIMARY KEY(route,item), UNIQUE(route,priority));
CREATE TABLE season (
    route TEXT NOT NULL REFERENCES route, month INTEGER NOT NULL CHECK(month BETWEEN 1 AND 12),
    factor REAL NOT NULL CHECK(factor>=0), PRIMARY KEY(route,month));
CREATE TABLE profile (
    id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, version TEXT UNIQUE, source TEXT NOT NULL REFERENCES source);
CREATE TABLE membership (
    profile TEXT NOT NULL REFERENCES profile, leaf TEXT NOT NULL REFERENCES terminal,
    pool TEXT NOT NULL REFERENCES place, PRIMARY KEY(profile,leaf));
CREATE INDEX by_pool ON membership(profile,pool);
CREATE VIEW pooled_inputs AS
    SELECT m.profile,m.pool,o.item,o.metric,sum(o.amount) AS amount
    FROM membership m JOIN observation o ON m.leaf=o.place
    WHERE o.role='input' GROUP BY m.profile,m.pool,o.item,o.metric;
CREATE VIEW projected_routes AS
    SELECT a.profile,r.id,a.pool AS origin,b.pool AS destination,a.pool=b.pool AS internal
    FROM route r JOIN membership a ON a.leaf=r.origin
    JOIN membership b ON b.leaf=r.destination AND a.profile=b.profile;
CREATE VIEW coverage AS
    SELECT p.id,p.name,p.level,count(d.leaf) AS modelled_nodes
    FROM place p LEFT JOIN descendants d ON d.root=p.id GROUP BY p.id;

-- Compare full-year controls with covered leaf inputs. A gap is never allocated implicitly.
CREATE VIEW reconciliation AS
    SELECT c.id,c.place,c.metric,c.item,c.amount AS reference,
           COUNT(i.id) AS covered_nodes,SUM(i.amount) AS modelled,
           c.amount-SUM(i.amount) AS gap
    FROM observation c CROSS JOIN edition e
    LEFT JOIN descendants d ON d.root=c.place
    LEFT JOIN observation i ON i.place=d.leaf AND i.role='input'
         AND i.metric=c.metric AND i.item=c.item AND i.since=c.since AND i.until=c.until
    WHERE c.role='control' AND c.since=e.since AND c.until=e.until
          AND c.metric IN ('initial','supply','demand','target')
    GROUP BY c.id;
