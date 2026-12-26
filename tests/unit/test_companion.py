import json
import re
import unittest
from pathlib import Path

from scripts.build.site_layout import page_routes, source_path
ROOT = Path(__file__).resolve().parents[2]
ROUTES = page_routes(ROOT)

class CompanionTests(unittest.TestCase):
    def test_mission_shells_and_spoiler_links(self):
        entries = json.loads((ROOT/'data/guides/guides-spoilers.json').read_text())['entries']
        seen = set()
        for chapter in range(2, 6):
            for link in entries[f'chapter-{chapter}-milestones']['links']:
                path = link['url'][2:]
                self.assertRegex(path, r'^mission-ch[2-5]-\d{2}\.html$')
                html = source_path(ROOT,path,ROUTES).read_text()
                self.assertNotIn(link['label'], html)
                self.assertIn('id="mission-steps" hidden', html)
                key = re.search(r'data-guide-reveal="([^"]+)"', html).group(1)
                self.assertIn(key, entries)
                self.assertTrue(entries[key]['source']['url'].startswith('https://'))
                self.assertNotIn(path, seen)
                seen.add(path)
        self.assertEqual(len(seen), 11)
        worker = (ROOT/'sw.js').read_text()
        deploy = (ROOT/'.github/workflows/deploy-pages.yml').read_text()
        for path in seen | {'guide-progress.html','guide-vehicles.html','guide-weapons.html','guide-missables.html'}:
            self.assertIn('./'+path, worker)
            self.assertIn(path, ROUTES)
    def test_new_planner_fields(self):
        html = source_path(ROOT,'guide-progress.html',ROUTES).read_text()
        self.assertEqual(html.count('data-companion-count='), 12)
        self.assertEqual(html.count('data-companion-check="trophy-'), 11)
        self.assertIn('id="companion-export"', html)
        self.assertIn('id="companion-import"', html)
        self.assertIn('playwright', (ROOT/'.github/workflows/browser-qa.yml').read_text())
