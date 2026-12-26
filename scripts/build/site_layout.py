"""Resolve public routes to their organised source files."""
import json
from pathlib import Path

def page_routes(root):
    root = Path(root)
    routes = json.loads((root / "pages/routes.json").read_text(encoding="utf-8"))
    if not isinstance(routes, dict) or routes.get("index.html") != "index.html":
        raise ValueError("Invalid route manifest")
    sources = set()
    for route, source in routes.items():
        if not isinstance(route, str) or Path(route).name != route or not route.endswith(".html"):
            raise ValueError("Invalid public page route: " + str(route))
        p = Path(source)
        if p.is_absolute() or ".." in p.parts or p.name != route or (source != "index.html" and (len(p.parts) != 3 or p.parts[0] != "pages")):
            raise ValueError("Invalid page source: " + str(source))
        if source in sources or not (root / p).is_file():
            raise ValueError("Duplicate or missing page source: " + source)
        sources.add(source)
    actual = {p.relative_to(root).as_posix() for p in (root / "pages").rglob("*.html")}
    if actual != sources - {"index.html"}:
        raise ValueError("Unregistered or missing organised page")
    if {p.name for p in root.glob("*.html")} != {"index.html"}:
        raise ValueError("Unexpected HTML file in repository root")
    return routes

def asset_routes(root):
    root = Path(root)
    routes = json.loads((root / "assets/routes.json").read_text(encoding="utf-8"))
    if not isinstance(routes, dict) or not routes:
        raise ValueError("Invalid asset route manifest")
    sources = set()
    for route, source in routes.items():
        r, p = Path(route), Path(source)
        if (route not in ("app.js", "styles.css") and (len(r.parts) != 2 or r.parts[0] != "assets" or r.name == "routes.json")) or len(p.parts) != 3 or p.parts[0] != "assets" or p.name != r.name or ".." in p.parts or p.is_absolute():
            raise ValueError("Invalid asset mapping: " + str(route))
        if source in sources or not (root / p).is_file():
            raise ValueError("Duplicate or missing asset source: " + source)
        sources.add(source)
    actual = {p.relative_to(root).as_posix() for p in (root / "assets").rglob("*") if p.is_file() and p.name != "routes.json"}
    if actual != sources:
        raise ValueError("Unregistered or missing organised asset")
    return routes

def data_routes(root):
    root = Path(root)
    routes = json.loads((root / "data/routes.json").read_text(encoding="utf-8"))
    if not isinstance(routes, dict) or not routes:
        raise ValueError("Invalid data route manifest")
    sources = set()
    for route, source in routes.items():
        r, p = Path(route), Path(source)
        if r.is_absolute() or ".." in r.parts or len(r.parts) not in (2, 3) or r.parts[0] != "data" or r.suffix != ".json" or r.name == "routes.json" or len(p.parts) != 3 or p.parts[0] != "data" or p.name != r.name or ".." in p.parts or p.is_absolute():
            raise ValueError("Invalid data mapping: " + str(route))
        if source in sources or not (root / p).is_file():
            raise ValueError("Duplicate or missing data source: " + source)
        sources.add(source)
    actual = {p.relative_to(root).as_posix() for p in (root / "data").rglob("*") if p.is_file() and p.name != "routes.json"}
    if actual != sources:
        raise ValueError("Unregistered or missing organised data")
    return routes

def source_path(root, route, routes=None):
    root = Path(root)
    routes = page_routes(root) if routes is None else routes
    route = str(route)
    if route.startswith("assets/") or route in ("app.js", "styles.css"):
        return root / asset_routes(root).get(route, route)
    if route.startswith("data/"):
        return root / data_routes(root).get(route, route)
    return root / routes.get(route, route)
