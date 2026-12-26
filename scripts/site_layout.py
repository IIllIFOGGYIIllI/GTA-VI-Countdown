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

def source_path(root, route, routes=None):
    root = Path(root)
    routes = page_routes(root) if routes is None else routes
    return root / routes.get(str(route), str(route))
