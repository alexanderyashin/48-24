-- Shared taxonomy. Vocabulary and qualitative links are distinct from numeric plans.
PRAGMA user_version=2;
CREATE TABLE classification (
    edition TEXT PRIMARY KEY NOT NULL, year INTEGER NOT NULL, digest TEXT NOT NULL);
CREATE TABLE reading (
    id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, url TEXT NOT NULL);
CREATE TABLE class (
    id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('material','process')),
    parent TEXT REFERENCES class, depth INTEGER NOT NULL CHECK(depth>=1),
    ru TEXT NOT NULL, en TEXT NOT NULL, unit TEXT, context TEXT NOT NULL REFERENCES reading);
CREATE INDEX class_children ON class(parent);
CREATE VIEW ancestry AS
    WITH RECURSIVE tree(item,ancestor) AS (
        SELECT id,id FROM class
        UNION ALL
        SELECT tree.item,c.parent FROM tree JOIN class c ON c.id=tree.ancestor
        WHERE c.parent IS NOT NULL
    ) SELECT * FROM tree;
CREATE TABLE process_link (
    process TEXT NOT NULL REFERENCES class, material TEXT NOT NULL REFERENCES class,
    role TEXT NOT NULL CHECK(role IN ('inputs','outputs')), PRIMARY KEY(process,material,role));
CREATE INDEX material_process ON process_link(material,role);
CREATE TABLE model_scale (
    profile TEXT PRIMARY KEY NOT NULL REFERENCES profile, geography TEXT NOT NULL REFERENCES profile,
    technology TEXT NOT NULL, label TEXT NOT NULL, UNIQUE(geography,technology));
CREATE TABLE active_material (
    profile TEXT NOT NULL REFERENCES profile, slot INTEGER NOT NULL,
    material TEXT NOT NULL REFERENCES class, PRIMARY KEY(profile,material), UNIQUE(profile,slot));
CREATE TABLE process_rate (
    profile TEXT NOT NULL, node TEXT NOT NULL REFERENCES place, product TEXT NOT NULL,
    process TEXT NOT NULL REFERENCES class, tonnes_day REAL NOT NULL CHECK(tonnes_day>=0),
    source TEXT NOT NULL REFERENCES source, PRIMARY KEY(profile,node,product),
    FOREIGN KEY(profile,product) REFERENCES active_material(profile,material));
CREATE TABLE process_input (
    profile TEXT NOT NULL, node TEXT NOT NULL, product TEXT NOT NULL, material TEXT NOT NULL,
    tonnes_per_tonne REAL NOT NULL CHECK(tonnes_per_tonne>0),
    PRIMARY KEY(profile,node,product,material),
    FOREIGN KEY(profile,node,product) REFERENCES process_rate(profile,node,product),
    FOREIGN KEY(profile,material) REFERENCES active_material(profile,material));
-- Use a single depth. Unspecified descendants stay at the most detailed available ancestor.
CREATE VIEW material_level AS
    SELECT a.profile,a.slot,a.material,d.depth,c.id AS bucket
    FROM active_material a JOIN class src ON src.id=a.material
    JOIN ancestry x ON x.item=a.material JOIN class c ON c.id=x.ancestor
    CROSS JOIN (SELECT DISTINCT depth FROM class WHERE kind='material') d
    WHERE c.depth=min(d.depth,src.depth);
CREATE VIEW process_level AS
    SELECT a.profile,a.node,a.product,a.process,d.depth,c.id AS bucket
    FROM process_rate a JOIN class src ON src.id=a.process
    JOIN ancestry x ON x.item=a.process JOIN class c ON c.id=x.ancestor
    CROSS JOIN (SELECT DISTINCT depth FROM class WHERE kind='process') d
    WHERE c.depth=min(d.depth,src.depth);
