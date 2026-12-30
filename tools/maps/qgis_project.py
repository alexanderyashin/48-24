"""Generate a portable, styled project with the Python distributed by QGIS."""

import json
import sys
from pathlib import Path

from qgis.core import (
    Qgis,
    QgsApplication,
    QgsCoordinateReferenceSystem,
    QgsProject,
    QgsProperty,
    QgsSymbolLayer,
    QgsVectorLayer,
)
from qgis.PyQt.QtGui import QColor


def create(folder):
    folder = folder.resolve()
    data = folder / "atlas.gpkg"
    target = folder / "atlas.qgs"
    if target.exists() or target.is_symlink() or not data.is_file():
        raise ValueError("Provide a fresh copy of the dated GIS folder")
    scene = json.loads((folder.parent / "manifest.json").read_text(encoding="utf-8"))
    if folder.name not in scene["dates"]:
        raise ValueError("Unknown snapshot")
    project = QgsProject()
    project.setCrs(QgsCoordinateReferenceSystem("EPSG:4326"))
    project.setFilePathStorage(Qgis.FilePathType.Relative)
    project.setTitle(
        "48/24 · " + folder.name + (" · TEST" if scene["fixture"] else " · DRAFT")
    )
    for entry in scene["layers"]:
        name = entry.get("role", entry["id"])
        if name == "changes":
            continue
        layer = QgsVectorLayer(
            str(data) + "|layername=" + name, entry["ru"] + " / " + entry["en"], "ogr"
        )
        if not layer.isValid():
            # Empty time slices have no table.
            if name == "politics":
                raise ValueError("Missing political layer")
            continue
        symbol = layer.renderer().symbol()
        symbol.setColor(QColor(entry["color"]))
        if name == "politics":
            symbol.symbolLayer(0).setDataDefinedProperty(
                QgsSymbolLayer.PropertyFillColor, QgsProperty.fromField("fill")
            )
            symbol.symbolLayer(0).setStrokeWidth(0.10)
        if name == "geology":
            layer.setOpacity(0.54)
        if name == "rivers":
            symbol.setWidth(0.15)
        project.addMapLayer(layer)
    if not project.write(str(target)):
        raise ValueError("Cannot write QGIS project")
    check = QgsProject()
    if (
        not check.read(str(target))
        or not all(layer.isValid() for layer in check.mapLayers().values())
        or len(check.mapLayers()) != len(project.mapLayers())
    ):
        raise ValueError("Cannot reopen QGIS project")
    print(target, len(check.mapLayers()), "layers")


if __name__ == "__main__":
    app = QgsApplication([], False)
    app.initQgis()
    try:
        create(Path(sys.argv[1]))
    finally:
        app.exitQgis()
