"""Keep public site URLs and the development version consistent after migration."""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class MigrationTests(unittest.TestCase):
    def test_no_retired_pages_or_repository_urls(self):
        for page in ROOT.rglob("*.html"):
            with self.subTest(page=page.relative_to(ROOT)):
                text = page.read_text(encoding="utf-8").lower()
                self.assertNotIn("iillifoggyiilli.github.io/gta-vi-countdown", text)
                self.assertNotIn("github.com/iillifoggyiilli/gta-vi-countdown", text)

    def test_release_identity(self):
        version = (ROOT / "index.html").read_text(encoding="utf-8").split('name="app-version" content="', 1)[1].split('"', 1)[0]
        self.assertRegex(version, r"^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$")
        for path in ("app.html", "login.html"):
            self.assertIn(f'name="app-version" content="{version}"', (ROOT / path).read_text(encoding="utf-8"))
        self.assertIn(f"Vice City Hub · v{version}", (ROOT / "assets/site-pages.js").read_text(encoding="utf-8"))
        self.assertIn(f"PWA v{version}", (ROOT / "sw.js").read_text(encoding="utf-8"))
