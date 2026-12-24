import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from atlas_reconcile import reconcile

class AtlasReconciliationTests(unittest.TestCase):
    def test_full_accounting_and_stable_keys(self):
        base=[dict(key='old',name='The Gang: Warehouse',category='illegal-operations',categoryName='Illegal Operations',group='Crime',x=100,y=200)]
        secondary=[dict(id='same',name='Warehouse',categories=['illegal-operations','criminal-compounds'],kind='gang',x=110,y=200,area='',note='Reference',edition='',screenshot=True),dict(id='new',name='Other Compound',categories=['illegal-operations','criminal-compounds'],kind='gang',x=2000,y=2000,area='',note='',edition='',screenshot=False),dict(id='new-kind',name='Helipad',categories=['helipads'],kind='transport',x=300,y=400,area='',note='',edition='',screenshot=False)]
        result,audit=reconcile(base,secondary,'test')
        self.assertEqual(audit['totals']['sourceRecords'],3)
        self.assertEqual(audit['totals']['matched'],1)
        self.assertEqual(audit['totals']['additionalReports'],2)
        self.assertEqual(result[0]['key'],'old')
        self.assertEqual((result[0]['x'],result[0]['y']),(100,200))
        self.assertEqual(result[0]['comparison']['distance'],10)
        self.assertTrue(result[1]['communityCandidate'])
        self.assertEqual(result[2]['category'],'community-helipads')
