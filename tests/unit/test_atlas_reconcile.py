import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts'/'atlas'))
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

    def test_unrelated_nearby_locations_do_not_inherit_directions(self):
        base=[dict(key='old',name='Warehouse A',category='garages',categoryName='Garages',group='Vehicles',x=100,y=200)]
        secondary=[dict(id='other',name='Warehouse B',categories=['garages'],kind='safehouse',x=101,y=201,area='',note='Other entrance',edition='',screenshot=True)]
        result,audit=reconcile(base,secondary,'test')
        self.assertNotIn('comparison',result[0])
        self.assertEqual(audit['totals']['matched'],0)
        self.assertEqual(result[1]['key'],'community-report:other')
    def test_two_reports_do_not_merge_into_one_pin(self):
        base=[dict(key='old',name='Flamingo',category='cocaine-flamingos',categoryName='Flamingos',group='Collectibles',x=100,y=200)]
        def item(id,x):
            return dict(id=id,name='Flamingo',categories=['cocaine-flamingos'],kind='flamingo',x=x,y=200,area='',note='',edition='',screenshot=True)
        result,audit=reconcile(base,[item('a',100),item('b',110)],'test')
        self.assertEqual(audit['totals']['matched'],1)
        self.assertEqual(audit['totals']['additionalReports'],1)
        self.assertEqual(result[1]['possibleMatchKey'],'old')
    def test_distant_same_name_is_not_automatically_merged(self):
        base=[dict(key='old',name='Warehouse',category='garages',categoryName='Garages',group='Vehicles',x=100,y=200)]
        secondary=[dict(id='far',name='Warehouse',categories=['garages'],kind='safehouse',x=600,y=200,area='',note='',edition='',screenshot=False)]
        result,audit=reconcile(base,secondary,'test')
        self.assertEqual(audit['totals']['matched'],0)
        self.assertEqual(result[1]['possibleMatchDistance'],500)
