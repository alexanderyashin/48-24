"""Compile typed material accounts into disjoint networks for the daily solver."""

import hashlib
import json
import math
from collections import defaultdict
from pathlib import Path

from ..core import day, token

SCHEMA = Path(__file__).with_name("schema.sql")
INPUTS = {
    "initial": ("t", "opening"),
    "target": ("t", "closing"),
    "supply": ("t/day", "rate"),
    "demand": ("t/day", "rate"),
}
METRICS = {
    **INPUTS,
    "stock": ("t", "closing"),
    **{
        k: ("t", "total")
        for k in (
            "feed",
            "output",
            "used",
            "lost",
            "sent",
            "received",
            "burn",
            "inputs",
        )
    },
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def number(v):
    require(
        type(v) in (float, int) and math.isfinite(v) and v >= 0,
        "Expected finite non-negative value",
    )
    return v


def register(db, spec, raw, names, geometry):
    db.executescript(SCHEMA.read_text(encoding="utf-8"))
    start, end = spec["from"], spec["until"]
    require(
        start == raw["start"] == "1911-01-01"
        and end == "1912-01-01"
        and raw["days"] == 365
        and raw["fixture"] is True
        and raw["id"] == spec["fixture"],
        "Edition mismatch",
    )
    digest = hashlib.sha256(
        json.dumps([spec, raw], sort_keys=True, allow_nan=False).encode()
    ).hexdigest()
    db.execute(
        "INSERT INTO edition VALUES (?,?,?,?,?)",
        (token(spec["edition"]), start, end, geometry, digest),
    )
    db.executemany("INSERT INTO source VALUES (?,?,?)", spec["sources"])
    sources = {x[0]: x[1] for x in spec["sources"]}
    require(
        sources.get("demo") == "synthetic"
        and sources.get("atlas") == "geometry"
        and sources.get("plan") == "assumption",
        "Source mismatch",
    )
    db.executemany(
        "INSERT INTO metric VALUES (?,?,?)", [(k, *v) for k, v in METRICS.items()]
    )
    goods = [x[0] for x in spec["goods"]]
    require(
        goods[:5] == ["grain", "coal", "ore", "steel", "machinery"]
        and [x[2] for x in spec["goods"]] == raw["goods"],
        "Check solver slots",
    )
    db.executemany(
        "INSERT INTO commodity VALUES (?,?,?,?)",
        [(*x, i) for i, x in enumerate(spec["goods"])],
    )

    def item(g):
        require(type(g) is int and 0 <= g < len(goods), "Unknown commodity")
        return goods[g]

    def place(key, parent, name, level, source, xy=(None, None)):
        db.execute(
            "INSERT INTO place VALUES (?,?,?,?,?,?,?)",
            (token(key), parent, name, level, *xy, source),
        )

    place("world", None, "Мир", "world", "plan")
    for key, name in names.items():
        place(key, "world", name, "territory", "atlas")
    areas = {n["id"]: n["area"] for n in raw["nodes"]}
    parent = {}
    for region in spec["regions"]:
        key, area = region["id"], region["area"]
        require(area in names and region["members"], "Invalid region")
        place(key, area, region["name"], "region", "plan")
        for member in region["members"]:
            require(
                member not in parent and areas.get(member) == area,
                "Overlapping or cross-border region",
            )
            parent[member] = key
    for n in raw["nodes"]:
        key = n["id"]
        require(n["area"] in names, "Missing area")
        place(key, parent.get(key, n["area"]), n["name"], "node", "demo", n["xy"])
        db.execute(
            "INSERT INTO terminal VALUES (?,?,'demo')", (key, number(n["handling"]))
        )
        for k in INPUTS:
            require(len(n[k]) == len(goods), "Missing value in " + key)
            db.executemany(
                """INSERT INTO observation(place,item,metric,since,until,source,role,amount)
                VALUES (?,?,?,?,?,'demo','input',?)""",
                [(key, g, k, start, end, number(v)) for g, v in zip(goods, n[k])],
            )
        for p in n["plants"]:
            product = item(p["out"])
            pid = key + "." + product
            require(
                len(p["inputs"]) == len(goods) and any(p["inputs"]), "Invalid recipe"
            )
            db.execute(
                "INSERT INTO plant VALUES (?,?,?,?,'demo')",
                (pid, key, product, number(p["rate"])),
            )
            db.executemany(
                "INSERT INTO ingredient VALUES (?,?,?)",
                [(pid, g, v) for g, v in zip(goods, p["inputs"]) if number(v)],
            )
    for i, e in enumerate(raw["routes"]):
        key = token(e["id"])
        require(
            e["mode"] in raw["modes"]
            and type(e["days"]) is int
            and e["goods"]
            and len(e["season"]) == 12,
            "Invalid route " + key,
        )
        db.execute(
            "INSERT INTO route VALUES (?,?,?,?,?,?,?,?,?,?,'demo')",
            (
                key,
                i,
                e["start"],
                e["end"],
                e["mode"],
                number(e["km"]),
                e["days"],
                number(e["capacity"]),
                number(e["kgTkm"]),
                json.dumps(e["via"]),
            ),
        )
        db.executemany(
            "INSERT INTO cargo VALUES (?,?,?)",
            [(key, j, item(g)) for j, g in enumerate(e["goods"])],
        )
        db.executemany(
            "INSERT INTO season VALUES (?,?,?)",
            [(key, j, number(v)) for j, v in enumerate(e["season"], 1)],
        )
    selected = set()
    for role, f in [
        *(("control", row) for row in spec["controls"]),
        *(("input", row) for row in spec["overrides"]),
    ]:
        if role == "input":
            key = (f["place"], f["item"], f["metric"])
            require(
                f["from"] == start
                and f["until"] == end
                and f["metric"] in INPUTS
                and f["place"] in areas
                and f["source"] != "demo"
                and key not in selected,
                "Override must select a unique full-year leaf input",
            )
            selected.add(key)
            db.execute(
                "UPDATE observation SET role='control' WHERE place=? AND item=? AND metric=? AND role='input'",
                key,
            )
        require(
            start <= day(f["from"]) < day(f["until"]) <= end,
            "Invalid observation period",
        )
        require(
            f["metric"] in METRICS
            and f["unit"] == METRICS[f["metric"]][0]
            and sources.get(f["source"])
            in {"observed", "estimate", "assumption", "synthetic"},
            "Source or unit mismatch",
        )
        amounts = [f["amount"], f.get("low"), f.get("high")]
        db.execute(
            """INSERT INTO observation(place,item,metric,since,until,source,role,amount,low,high)
                    VALUES (?,?,?,?,?,?,?,?,?,?)""",
            (
                f["place"],
                f["item"],
                f["metric"],
                f["from"],
                f["until"],
                f["source"],
                role,
                *(number(v) if v is not None else None for v in amounts),
            ),
        )
    for profile in spec["profiles"]:
        key = token(profile["id"])
        db.execute(
            "INSERT INTO profile VALUES (?,?,NULL,'plan')", (key, profile["name"])
        )
        pools = profile["pools"]
        require(key != "nodes" or pools == [], "Reference must retain every node")
        if pools == "territories":
            pools = [
                r[0]
                for r in db.execute(
                    "SELECT id FROM coverage WHERE level='territory' AND modelled_nodes>1"
                )
            ]
        selected = {}
        for pool in pools:
            rows = db.execute(
                """SELECT leaf FROM descendants JOIN place p ON root=p.id
                               WHERE root=? AND level IN ('territory','region')""",
                (pool,),
            ).fetchall()
            require(rows, "Empty or invalid pool " + pool)
            for (leaf,) in rows:
                require(leaf not in selected, "Overlapping selection " + pool)
                selected[leaf] = pool
        db.executemany(
            "INSERT INTO membership VALUES (?,?,?)",
            [(key, node, selected.get(node, node)) for node in areas],
        )


def project(db, raw, profile):
    """Only leaf inputs are additive. Preserve external corridors and dispatch order."""
    groups = defaultdict(list)
    for pool, leaf in db.execute(
        "SELECT pool,leaf FROM membership WHERE profile=? ORDER BY rowid", (profile,)
    ):
        groups[pool].append(leaf)
    require(sum(map(len, groups.values())) == len(raw["nodes"]), "Incomplete partition")
    slots = dict(db.execute("SELECT id,slot FROM commodity"))
    amounts = {
        (p, g, k): a
        for p, g, k, a in db.execute(
            "SELECT pool,item,metric,amount FROM pooled_inputs WHERE profile=?",
            (profile,),
        )
    }
    names = dict(db.execute("SELECT id,name FROM place"))
    points_by_node = {
        key: (lon, lat)
        for key, lon, lat in db.execute(
            "SELECT id,lon,lat FROM place WHERE level='node'"
        )
    }
    areas = dict(
        db.execute(
            "SELECT d.leaf,d.root FROM descendants d JOIN place p ON p.id=d.root WHERE p.level='territory'"
        )
    )
    recipes = defaultdict(list)
    for pid, g, v in db.execute("SELECT * FROM ingredient"):
        recipes[pid].append((slots[g], v))
    plants = defaultdict(dict)
    for pool, pid, out, rate in db.execute(
        """SELECT m.pool,p.id,p.product,p.capacity_t_day FROM plant p
        JOIN membership m ON p.node=m.leaf WHERE m.profile=? ORDER BY p.rowid""",
        (profile,),
    ):
        coefficients = [0.0] * len(slots)
        for i, v in recipes[pid]:
            coefficients[i] = v
        p = plants[pool].setdefault(
            out, {"out": slots[out], "inputs": coefficients, "rate": 0}
        )
        require(
            p["inputs"] == coefficients, "Cannot pool distinct technologies for " + out
        )
        p["rate"] += rate
    handling = dict(db.execute("SELECT node,handling_t_day FROM terminal"))
    nodes = []
    for pool, leaves in groups.items():
        points = [points_by_node[n] for n in leaves]
        nodes.append(
            dict(
                id=pool,
                name=names[pool],
                area=areas[leaves[0]],
                xy=[sum(x) / len(points) for x in zip(*points)],
                handling=sum(handling[n] for n in leaves),
                plants=list(plants[pool].values()),
                **{
                    k: [amounts[pool, g, k] for g in sorted(slots, key=slots.get)]
                    for k in INPUTS
                },
            )
        )
    routes = []
    omitted = []
    cargo = defaultdict(list)
    for route, item in db.execute(
        "SELECT route,item FROM cargo ORDER BY route,priority"
    ):
        cargo[route].append(slots[item])
    months = defaultdict(list)
    for route, factor in db.execute(
        "SELECT route,factor FROM season ORDER BY route,month"
    ):
        months[route].append(factor)
    for (
        key,
        origin,
        destination,
        internal,
        mode,
        distance,
        lag,
        cap,
        burn,
        via,
    ) in db.execute(
        """SELECT p.id,p.origin,p.destination,p.internal,r.mode,r.km,r.lag_days,r.capacity_t_day,r.kg_tkm,r.via_json
            FROM projected_routes p JOIN route r ON r.id=p.id WHERE p.profile=? ORDER BY r.priority""",
        (profile,),
    ):
        if internal:
            omitted.append(key)
        else:
            routes.append(
                {
                    "id": key,
                    "start": origin,
                    "end": destination,
                    "mode": mode,
                    "km": distance,
                    "days": lag,
                    "capacity": cap,
                    "kgTkm": burn,
                    "via": json.loads(via),
                    "goods": cargo[key],
                    "season": months[key],
                }
            )
    return {
        "s": {**raw, "nodes": nodes, "routes": routes},
        "omitted": omitted,
        "members": dict(groups),
    }


def compile_models(db, spec, raw, names, geometry, engine):
    register(db, spec, raw, names, geometry)
    profiles = {}
    for key, name in db.execute("SELECT id,name FROM profile ORDER BY rowid"):
        model = project(db, raw, key)
        if key == "nodes" and not spec["overrides"]:
            require(model["s"] == raw, "Detailed network changed")
            model["s"] = (
                raw  # Preserve the #25 wire format and compatible saved experiments.
            )
        serialized = json.dumps(model["s"], sort_keys=True, ensure_ascii=False)
        version = hashlib.sha256(
            (geometry + serialized + engine + ("" if key == "nodes" else key)).encode()
        ).hexdigest()
        db.execute("UPDATE profile SET version=? WHERE id=?", (version, key))
        profiles[key] = dict(name=name, version=version, **model)
    require("nodes" in profiles, "Missing reference network")
    require(not db.execute("PRAGMA foreign_key_check").fetchall(), "Broken data links")
    db.commit()
    return profiles
