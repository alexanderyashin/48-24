"""One composed scene -> independently consumable products."""

import json
import shutil
import subprocess
from pathlib import Path
from xml.sax.saxutils import escape

from .core import save


def mesh(g):
    import mapbox_earcut as ear
    import numpy as np
    import shapely as geo

    vertices = []
    indices = []
    for poly in geo.get_parts(g):
        rings = [
            np.asarray(r.coords, dtype="float64")[:-1]
            for r in [poly.exterior, *poly.interiors]
        ]
        points = np.concatenate(rings)
        ends = np.cumsum([len(r) for r in rings], dtype="uint32")
        tri = ear.triangulate_float64(points, ends).reshape(-1, 3)
        if not len(tri):
            raise ValueError("Untriangulated polygon")
        a, b, c = points[tri].transpose((1, 0, 2))
        area = (
            abs(
                (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1])
                - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
            ).sum()
            / 2
        )
        if not np.isclose(poly.area, area, rtol=1e-6, atol=1e-10):
            raise ValueError(f"Triangulation area mismatch: {poly.area}, {area}")
        indices.extend((tri.astype("int64") + len(vertices)).flatten().tolist())
        vertices.extend(points.tolist())
    return {"vertices": vertices, "indices": indices}


def game(layers, out):
    import networkx as nx
    import shapely as geo

    graph = nx.MultiGraph()
    polys = []
    data = []
    nodes = {}
    for key, fc in layers.items():
        for f in fc["features"]:
            g = geo.geometry.shape(f["geometry"])
            p = f["properties"]
            item = {"layer": key, "id": f["id"], "properties": p}
            if g.geom_type.endswith("Polygon"):
                item.update(mesh(g))
                if key == "politics":
                    polys.append((f["id"], g))
            else:
                item["geometry"] = f["geometry"]
            data.append(item)
            if key == "places":
                nodes[f["id"]] = g
    for f in layers.get("transport", {}).get("features", []):
        p = f["properties"]
        a, b = p["start"], p["end"]
        g = geo.geometry.shape(f["geometry"])
        if g.geom_type != "LineString":
            raise ValueError("Split network into edges first")
        for n, point in [(a, g.coords[0]), (b, g.coords[-1])]:
            if n not in nodes or nodes[n].distance(geo.Point(point)) > 1e-6:
                raise ValueError(f"Disconnected endpoint {n}")
        graph.add_edge(a, b, key=f["id"])
    tree = geo.STRtree([g for _, g in polys])
    borders = []
    for i, (name, g) in enumerate(polys):
        for j in tree.query(g):
            if j > i and g.intersection(polys[j][1]).length > 1e-7:
                borders.append([name, polys[j][0]])
    state = layers["politics"]
    save(
        out / "game.json",
        {
            "schema": 1,
            "scenario": state["scenario"],
            "date": state["date"],
            "fixture": state["fixture"],
            "coordinates": "EPSG:4326 lon,lat +Y north, CCW, local zero-based indices",
            "features": data,
            "shared_edges": sorted(borders),
            "transport": [list(e) for e in graph.edges(keys=True)],
            "components": [sorted(c) for c in nx.connected_components(graph)],
        },
    )


def gis(layers, out):
    import geopandas as gp

    for k, fc in layers.items():
        if not fc["features"]:
            continue
        frame = gp.GeoDataFrame.from_features(fc, crs="EPSG:4326")
        frame["map_date"] = fc["date"]
        frame["map_test"] = fc["fixture"]
        frame["map_id"] = [f["id"] for f in fc["features"]]
        frame.to_file(
            out / "atlas.gpkg", layer=k, driver="GPKG", engine="pyogrio", index=False
        )


def artwork(layers, folder, width, flags, when, fixture):
    import cairosvg
    import shapely as geo
    from shapely.geometry import shape

    def coords(ls):
        return "M" + " ".join(
            f"{(x + 180) * 10:.4f},{(90 - y) * 10:.4f}" for x, y in ls.coords
        )

    a = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="3600" height="1800" viewBox="0 0 3600 1800">'
    ]
    a.append(f"<title>48/24 · {when} · {'TEST' if fixture else 'DRAFT'}</title>")
    for name, fc in layers.items():
        a.append(f'<g id="{name}" stroke-linejoin="round" fill-rule="evenodd">')
        for f in fc["features"]:
            color = f["properties"].get("fill", fc["style"]["color"])
            a.append(f'<g id="{name}-{f["id"]}">')
            for g in geo.get_parts(shape(f["geometry"])):
                if g.geom_type == "Polygon":
                    path = "".join(coords(r) + "Z" for r in [g.exterior, *g.interiors])
                    stroke = "#344b55" if name == "politics" else color
                    alpha = 0.54 if name == "geology" else 1
                    a.append(
                        f'<path fill="{color}" fill-opacity="{alpha}" stroke="{stroke}" stroke-width="0.8" d="{path}"/>'
                    )
                elif g.geom_type == "LineString":
                    thickness = 1.1 if name == "rivers" else 4
                    a.append(
                        f'<path d="{coords(g)}" fill="none" stroke="{color}" stroke-width="{thickness}"/>'
                    )
                else:
                    a.append(
                        f'<circle cx="{(g.x + 180) * 10}" cy="{(90 - g.y) * 10}" r="8" fill="{color}"/>'
                    )
            a.append("</g>")
        a.append("</g>")
    a.append("</svg>")
    svg = "\n".join(a)
    if "svg" in flags:
        (folder / "map.svg").write_text(svg, encoding="utf-8")
    stamp = escape(when + ("   /   TEST" if fixture else "   /   DRAFT"))
    proof = svg.replace(
        "</svg>",
        f'<text x="52" y="1750" font-family="DejaVu Sans" font-size="46" fill="#183641">48/24   ·   {stamp}</text></svg>',
    ).encode()
    if "pdf" in flags:
        cairosvg.svg2pdf(
            bytestring=proof,
            background_color="#e2eff1",
            write_to=str(folder / "map.pdf"),
        )
    if "png" in flags:
        cairosvg.svg2png(
            bytestring=svg.encode(),
            output_width=width,
            output_height=width // 2,
            write_to=str(folder / "overlay.png"),
        )
    if "video" in flags:
        cairosvg.svg2png(
            bytestring=proof,
            output_width=width,
            output_height=width // 2,
            background_color="#e2eff1",
            write_to=str(folder / "frame.png"),
        )


def video(out, dates):
    if not shutil.which("ffmpeg"):
        raise ValueError("Install ffmpeg or omit video")
    playlist = out / "frames.txt"
    playlist.write_text(
        "".join(f"file '{d}/frame.png'\nduration 1\n" for d in dates)
        + f"file '{dates[-1]}/frame.png'\n",
        encoding="ascii",
    )
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-f",
            "concat",
            "-safe",
            "1",
            "-i",
            "frames.txt",
            "-r",
            "24",
            "-t",
            str(len(dates)),
            "-pix_fmt",
            "yuv420p",
            "-c:v",
            "libvpx-vp9",
            "-threads",
            "3",
            "-crf",
            "20",
            "-b:v",
            "0",
            "atlas.webm",
        ],
        cwd=out,
        check=True,
    )


def web(out, scenes, fixture):
    # Store each geometry once even when dozens of years reference it.
    features = []
    lookup = {}
    snapshots = {}
    for day, layers in scenes.items():
        snap = {}
        for name, fc in layers.items():
            refs = []
            for f in fc["features"]:
                key = json.dumps(f, sort_keys=True)
                if key not in lookup:
                    lookup[key] = len(features)
                    features.append(f)
                refs.append(lookup[key])
            snap[name] = {"style": fc["style"], "ids": refs}
        snapshots[day] = snap
    payload = json.dumps(
        {"features": features, "dates": snapshots, "fixture": fixture},
        ensure_ascii=False,
        separators=(",", ":"),
    ).replace("<", r"\u003c")
    template = Path(__file__).with_name("viewer.html").read_text(encoding="utf-8")
    (out / "viewer.html").write_text(
        template.replace('"MAP_PAYLOAD"', payload), encoding="utf-8"
    )
