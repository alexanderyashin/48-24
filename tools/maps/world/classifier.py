"""Shared vocabulary, qualitative links and executable levels for the 1911 case."""

import csv
import hashlib
import json
from collections import defaultdict
from copy import deepcopy
from math import isclose
from pathlib import Path

from ..core import load, token
from .model import number, require

SCHEMA = Path(__file__).with_name("classifier.sql")
UNITS = {"t", "kg", "m2", "m3", "pc", "head", "pair", "kWh"}


def vocabulary(db, rows, context):
    """Parents precede children, so missing parents and cycles fail closed."""
    db.executescript(SCHEMA.read_text(encoding="utf-8"))
    for ref, (title, url) in context.items():
        require(url.startswith("https://") and title, "Bad context link")
        db.execute("INSERT INTO reading VALUES (?,?,?)", (token(ref), title, url))
    index = {}
    units = defaultdict(set)
    for row in rows:
        require(
            None not in row and None not in row.values(), "Malformed classification row"
        )
        key = token(row["id"])
        parent, kind = row["parent"], row["kind"]
        require(
            key not in index and row["ru"].strip() and row["en"].strip(),
            "Invalid class " + key,
        )
        require(
            not parent or (parent in index and index[parent]["kind"] == kind),
            "Invalid parent " + key,
        )
        require(row["context"] in context, "Unknown reference")
        if kind == "material":
            require(
                (not row["unit"] or row["unit"] in UNITS)
                and not row["inputs"]
                and not row["outputs"],
                "Invalid material " + key,
            )
        else:
            require(kind == "process" and not row["unit"], "Invalid process " + key)
        depth = 1 + index[parent]["depth"] if parent else 1
        require(depth <= 4, "Unsupported tree depth")
        db.execute(
            "INSERT INTO class VALUES(?,?,?,?,?,?,?,?)",
            (
                key,
                kind,
                parent or None,
                depth,
                row["ru"],
                row["en"],
                row["unit"] or None,
                row["context"],
            ),
        )
        index[key] = {**row, "depth": depth}
        if parent:
            units[parent].add(row["unit"])
    for key, r in index.items():
        if r["kind"] == "material":
            if key in units:
                expected = next(iter(units[key])) if len(units[key]) == 1 else ""
                require(r["unit"] == expected, "Incompatible child units " + key)
            else:
                require(r["unit"], "Missing unit " + key)
        else:
            require(key in units or r["outputs"], "Missing product " + key)
            for role in ("inputs", "outputs"):
                for item in r[role].split():
                    require(
                        item in index and index[item]["kind"] == "material",
                        "Unknown material " + item,
                    )
                    db.execute(
                        "INSERT INTO process_link VALUES (?,?,?)", (key, item, role)
                    )
    return index


def chain(tech, index, slots):
    """Compute each stage's capacity per unit of final capacity, upstream first."""
    stages = {}
    for step in tech["stages"]:
        key = step["product"]
        proc = index[step["process"]]
        require(
            key not in stages and key in proc["outputs"].split() and step["inputs"],
            "Duplicate or invalid stage",
        )
        require(
            index[key]["unit"] == "t"
            and all(
                index[k]["unit"] == "t" and number(v) > 0
                for k, v in step["inputs"].items()
            ),
            "Expected positive t/t",
        )
        stages[key] = step
    target = tech["target"]
    require(
        target in slots and set(slots).intersection(stages) == {target},
        "Ambiguous coarse outputs",
    )
    order = []

    def visit(k, path):
        require(k not in path, "Cyclic recipe")
        if k not in stages:
            require(k in slots, "Missing input " + k)
            return
        if k not in order:
            for dep in stages[k]["inputs"]:
                visit(dep, path | {k})
            order.append(k)

    visit(target, set())
    require(len(order) == len(stages), "Unreachable stage")
    scale = defaultdict(float)
    scale[target] = 1
    for k in reversed(order):
        for dep, ratio in stages[k]["inputs"].items():
            scale[dep] += scale[k] * ratio
    return order, scale, stages


def collapse(stages, product, keep):
    totals = defaultdict(float)

    def add(key, quantity):
        if key in keep or key not in stages:
            totals[key] += quantity
        else:
            for dep, factor in stages[key]["inputs"].items():
                add(dep, quantity * factor)

    for key, quantity in stages[product]["inputs"].items():
        add(key, quantity)
    return dict(totals)


def expand(raw, slots, index, tech, plan):
    order, scale, stages = chain(tech, index, slots)
    target = tech["target"]
    extra = plan["retain"]
    require(
        len(extra) == len(set(extra)) and set(extra) <= set(order) - {target},
        "Invalid retained products",
    )
    ids = slots + extra
    for key in ids:
        require(
            index[key]["kind"] == "material" and index[key]["unit"] == "t",
            "Only tonnes in flow engine",
        )
        ancestor = index[key]["parent"]
        while ancestor:
            require(ancestor not in ids, "Parent and descendant both active")
            ancestor = index[ancestor]["parent"]
    processes = dict(tech["existing"])
    steps = []
    for key in order:
        if key not in ids:
            continue
        row = collapse(stages, key, set(extra))
        steps.append((ids.index(key), scale[key], [row.get(k, 0) for k in ids]))
        if extra:
            processes[key] = stages[key]["process"]
    if extra and len(extra) < len(stages) - 1:
        # The iron stage also includes coking when coke is not tracked.
        for key in extra:
            if any(k in stages and k not in extra for k in stages[key]["inputs"]):
                processes[key] = index[processes[key]]["parent"]
    data = deepcopy(raw)
    data["goods"] += [index[k]["ru"] for k in extra]
    original = collapse(stages, target, set())
    for n in data["nodes"]:
        for category in ("initial", "target", "supply", "demand"):
            n[category] += [0] * len(extra)
        plants = []
        for p in n["plants"]:
            if slots[p["out"]] == target:
                require(
                    all(
                        isclose(v, original.get(k, 0), abs_tol=1e-10)
                        for k, v in zip(slots, p["inputs"], strict=True)
                    ),
                    "Coarse inputs do not reconcile",
                )
                if extra:
                    plants.extend(
                        {"out": out, "inputs": inputs, "rate": factor * p["rate"]}
                        for out, factor, inputs in steps
                    )
                    continue
            p["inputs"] += [0] * len(extra)
            plants.append(p)
        n["plants"] = plants
    return data, ids, processes


def register_classification(db, folder, profiles):
    with (folder / "classifier-1911.csv").open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream))
    tech = load(folder / "technology-1911.json")
    require(
        tech["year"] == 1911 and tech["source"] == "demo",
        "Check edition and assumptions",
    )
    index = vocabulary(db, rows, tech["context"])
    digest = hashlib.sha256(
        json.dumps([rows, tech], sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()
    db.execute(
        "INSERT INTO classification VALUES(?,?,?)", (tech["edition"], 1911, digest)
    )
    slots = [k for (k,) in db.execute("SELECT id FROM commodity ORDER BY slot")]
    require(
        tech["plans"][0]["id"] == "base" and not tech["plans"][0]["retain"],
        "Missing reference plan",
    )
    # Saved rules address numeric slots. A retained intermediate must never
    # refer to a different commodity when the plan changes.
    slots_by_offset = {}
    for plan in tech["plans"]:
        for i, k in enumerate(plan["retain"]):
            require(slots_by_offset.setdefault(i, k) == k, "Unstable intermediate slot")
    for geography, reference in list(profiles.items()):
        for plan in tech["plans"]:
            name = token(plan["id"])
            key = geography if name == "base" else geography + "-" + name
            data, items, processes = expand(reference["s"], slots, index, tech, plan)
            if name != "base":
                require(key not in profiles and plan["retain"], "Invalid profile")
                version = hashlib.sha256(
                    (reference["version"] + digest + key).encode()
                ).hexdigest()
                profiles[key] = {**reference, "s": data, "version": version}
                db.execute(
                    "INSERT INTO profile VALUES(?,?,?,'plan')",
                    (key, reference["name"] + " · " + plan["name"], version),
                )
                db.execute(
                    "INSERT INTO membership SELECT ?,leaf,pool FROM membership WHERE profile=?",
                    (key, geography),
                )
            db.execute(
                "INSERT INTO model_scale VALUES(?,?,?,?)",
                (key, geography, name, plan["name"]),
            )
            db.executemany(
                "INSERT INTO active_material VALUES(?,?,?)",
                [(key, i, k) for i, k in enumerate(items)],
            )
            profiles[key].update(
                geography=geography, technology=name, items=items, processes=processes
            )
            for node in data["nodes"]:
                for plant in node["plants"]:
                    product = items[plant["out"]]
                    proc = processes[product]
                    require(index[proc]["kind"] == "process", "Invalid process")
                    coords = (key, node["id"], product)
                    db.execute(
                        "INSERT INTO process_rate VALUES(?,?,?,?,?,?)",
                        (*coords, proc, plant["rate"], tech["source"]),
                    )
                    db.executemany(
                        "INSERT INTO process_input VALUES(?,?,?,?,?)",
                        [
                            (*coords, k, coef)
                            for k, coef in zip(items, plant["inputs"], strict=True)
                            if coef
                        ],
                    )
    require(
        not db.execute("PRAGMA foreign_key_check").fetchall(),
        "Broken classification links",
    )
    db.commit()
    return {
        "edition": tech["edition"],
        "context": tech["context"],
        "plans": tech["plans"],
        "classes": index,
    }
