"""Build a static site without changing any public page URLs."""
import argparse
import shutil
from pathlib import Path
from site_layout import page_routes, asset_routes

ROOT = Path(__file__).resolve().parents[1]
STATIC_FILES = ("styles.css", "app.js", "sw.js", "manifest.webmanifest")
STATIC_DIRS = ("assets", "data", "obs", "broadcast")

def build(root, output):
    root, output = Path(root).resolve(), Path(output).resolve()
    routes = page_routes(root)
    assets = asset_routes(root)
    if output == root or output in root.parents or any(output == root / part or root / part in output.parents for part in (*STATIC_DIRS, "pages", "scripts", "tests", ".github", ".git", "docs")):
        raise ValueError("Build output must be separate from source files")
    output.mkdir(parents=True, exist_ok=True)
    # Remove only obsolete generated top-level HTML, not user/source files.
    marker = output / ".vch-generated-routes"
    if marker.exists():
        for route in marker.read_text(encoding="utf-8").splitlines():
            if Path(route).name == route and route.endswith(".html") and route not in routes:
                (output / route).unlink(missing_ok=True)
    for route, source in routes.items():
        shutil.copy2(root / source, output / route)
    for name in STATIC_FILES:
        shutil.copy2(root / name, output / name)
    for name in STATIC_DIRS:
        if name != "assets":
            shutil.copytree(root / name, output / name, dirs_exist_ok=True)
    for route, source in assets.items():
        target = output / route
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / source, target)
    marker.write_text("\n".join(sorted(routes)) + "\n", encoding="utf-8")
    print(f"Built {len(routes)} public pages and {len(assets)} assets in {output}")
    return routes

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", default="dist")
    args = parser.parse_args()
    build(ROOT, args.output)
