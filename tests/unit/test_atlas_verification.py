import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts'/'atlas'))
from atlas_verification import review,apply_reviews

class VerificationTests(unittest.TestCase):
    def test_source_agreement_is_not_gameplay_confirmation(self):
        p={'key':'one','x':10,'y':20,'verification':'game_files','sourceComparisons':[{'distance':5,'matchMethod':'Name'}]}
        self.assertEqual(review(p)['status'],'cross_referenced')
        p['sourceComparisons'].append({'distance':65,'matchMethod':'Name'})
        self.assertEqual(review(p)['status'],'conflicting')
    def test_proximity_and_source_claims_are_not_confirmation(self):
        self.assertEqual(review({'verification':'verified_in_game'})['status'],'needs_verification')
        self.assertEqual(review({'comparison':{'distance':1,'matchMethod':'Proximity'}})['status'],'needs_verification')
    def test_review_requires_evidence_and_current_coordinates(self):
        p={'key':'one','x':10,'y':20}
        ev={'status':'confirmed','method':'gameplay_evidence','note':'Test fixture','evidenceUrl':'https://example.com/evidence','reviewedAt':'2026-12-25','coordinates':[10,20]}
        self.assertEqual(review(p,ev)['status'],'confirmed')
        self.assertTrue(review({**p,'x':11},ev)['staleEvidence'])
        with self.assertRaises(ValueError):
            review(p,{**ev,'evidenceUrl':''})
        counts=apply_reviews([p,{'key':'two','x':40,'y':50}],{'schema':1,'records':{'one':ev}})
        self.assertEqual(sum(counts.values()),2)
        self.assertEqual(counts['confirmed'],1)

    def test_invalid_review_coordinates_and_alias_evidence(self):
        p={'key':'one','x':10,'y':20,'sourceComparisons':[{'distance':8,'matchMethod':'Reviewed Alias'}]}
        self.assertEqual(review(p)['status'],'cross_referenced')
        ev={'status':'confirmed','method':'gameplay_evidence','note':'Fixture','evidenceUrl':'https://example.com/evidence','reviewedAt':'2026-12-25','coordinates':[10,20]}
        for coords in ([float('nan'),20],[True,20],[20000,20]):
            with self.assertRaises(ValueError): review(p,{**ev,'coordinates':coords})
