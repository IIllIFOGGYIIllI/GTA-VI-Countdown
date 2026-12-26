import importlib.util
import json
import unittest
from pathlib import Path
from urllib.parse import urlparse
from scripts.build.site_layout import page_routes, source_path
ROOT=Path(__file__).resolve().parents[2]
ROUTES = page_routes(ROOT)
spec=importlib.util.spec_from_file_location('knowledge',ROOT/'scripts/catalogues/stage_knowledge.py')
kb=importlib.util.module_from_spec(spec)
spec.loader.exec_module(kb)
class KnowledgeTests(unittest.TestCase):
    def test_normalization_preserves_fields_and_records(self):
        data={'rows':[{'id':'one','name':'Example','class':'Muscle','price':10},{'id':'two','title':'Other','chapter':2}]}
        rows=kb.normalize(data,2)
        self.assertEqual(len(rows),2)
        self.assertEqual(rows[0]['fields'],data['rows'][0])
        self.assertEqual(rows[1]['group'],'2')
        self.assertEqual(rows[0]['id'],kb.normalize(data,2)[0]['id'])
        with self.assertRaises(ValueError):kb.normalize(data,3)
    def test_hidden_trophy_names_keep_saved_ids(self):
        mapping=json.loads((ROOT/'data/catalogues/trophy-names.json').read_text())['names']
        self.assertEqual(len(mapping),28)
        raw={'entries':[{'slug':slug,'name':'Hidden trophy '+slug.split('-')[1],'description':entry['description']} for slug,entry in mapping.items()]}
        rows=kb.normalize(raw,28)
        ids=[r['id'] for r in rows]
        kb.restore_trophy_names(rows)
        self.assertEqual([r['id'] for r in rows],ids)
        self.assertEqual([r['name'] for r in rows],[entry['name'] for entry in mapping.values()])
        self.assertEqual(len(set(r['name'] for r in rows)),28)
        self.assertEqual(rows[0]['fields']['name'],'Hidden trophy 1')
        kb.restore_trophy_names(rows)
        with self.assertRaises(ValueError):
            kb.restore_trophy_names([{'name':'Hidden trophy 1','fields':{'slug':'hidden-1','description':'Incorrect objective'}}])
    def test_trophy_unlock_guide_coverage(self):
        doc=json.loads((ROOT/'data/guides/trophy-guides.json').read_text())
        guides=doc['guides']
        self.assertEqual(len(guides),55)
        self.assertEqual(len({g['name'] for g in guides}),55)
        for guide in guides:
            self.assertTrue(guide['steps'] and guide['tip'] and guide['when'])
            self.assertTrue(guide['source'].startswith('https://'))
            with self.subTest(trophy=guide['name'], link=guide['link']):
                destination=urlparse(guide['link'])
                self.assertFalse(destination.scheme or destination.netloc, 'Expected a local guide URL')
                self.assertTrue(destination.path and source_path(ROOT,destination.path,ROUTES).is_file(), 'Missing guide destination: '+guide['link'])
        hidden=json.loads((ROOT/'data/catalogues/trophy-names.json').read_text())['names']
        self.assertTrue({entry['name'] for entry in hidden.values()} <= {g['name'] for g in guides})
        self.assertIn('./data/trophy-guides.json',(ROOT/'sw.js').read_text())
    def test_all_catalogues_deploy_and_spoiler_safe(self):
        config=kb.CONFIG['catalogues']
        self.assertEqual(len(config),15)
        sw=(ROOT/'sw.js').read_text()
        deploy=(ROOT/'.github/workflows/deploy-pages.yml').read_text()
        for key,item in config.items():
            filename=item['slug']+'.html'
            html=source_path(ROOT,filename,ROUTES).read_text()
            self.assertIn('data-catalogue="'+key+'"',html)
            self.assertIn('id="knowledge-panel" hidden',html)
            self.assertIn('./'+filename,sw)
            self.assertIn(filename,ROUTES)
        self.assertIn("url.pathname.includes('/data/knowledge/')",sw)
        self.assertIn('stage_knowledge.py dist',deploy)
