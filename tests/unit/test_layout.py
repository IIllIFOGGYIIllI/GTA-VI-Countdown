"""Ensure organised source pages build to stable URLs without changing bytes."""
import tempfile
import unittest
from pathlib import Path
import sys
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "build"))
from site_layout import page_routes, asset_routes, data_routes
from build_site import build

class LayoutTests(unittest.TestCase):
    def test_public_routes_and_source_bytes(self):
        routes = page_routes(ROOT)
        assets = asset_routes(ROOT)
        data = data_routes(ROOT)
        self.assertIn("guide-collectible-map.html", routes)
        self.assertIn("guide-completion.html", routes)
        self.assertIn("login.html", routes)
        self.assertIn("countdown-archive.html", routes)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            build(ROOT, out)
            self.assertEqual({p.name for p in out.glob("*.html")}, set(routes))
            for route, src in routes.items():
                self.assertEqual((out / route).read_bytes(), (ROOT / src).read_bytes(), route)
            for name in ("manifest.webmanifest", "sw.js", "obs/countdown.html", "broadcast/index.html"):
                self.assertEqual((out / name).read_bytes(), (ROOT / name).read_bytes(), name)
            self.assertEqual({p.relative_to(out).as_posix() for p in (out / "assets").rglob("*") if p.is_file()}, {route for route in assets if route.startswith("assets/")})
            for route, src in {**assets, **data}.items():
                self.assertEqual((out / route).read_bytes(), (ROOT / src).read_bytes(), route)
            self.assertEqual({p.relative_to(out).as_posix() for p in (out / "data").rglob("*") if p.is_file()}, set(data))
            self.assertFalse((out / "data/routes.json").exists())
            self.assertFalse((out / "assets/routes.json").exists())
            self.assertFalse((out / "pages").exists())
            self.assertFalse((out / "tests").exists())

    def test_build_rejects_source_destination(self):
        with self.assertRaises(ValueError):
            build(ROOT, ROOT)
        with self.assertRaises(ValueError):
            build(ROOT, ROOT / "pages" / "accidental")
