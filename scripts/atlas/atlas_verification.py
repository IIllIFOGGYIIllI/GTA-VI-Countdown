"""Classify coordinate evidence separately from completion and source coverage."""
from collections import Counter
import math
from datetime import date
from urllib.parse import urlparse

STATUSES=('confirmed','cross_referenced','conflicting','needs_verification','reported_incorrect')

def validate_record(record):
    if not isinstance(record,dict) or record.get('status') not in ('confirmed','reported_incorrect'):
        raise ValueError('Invalid reviewed verification status')
    if record.get('method')!='gameplay_evidence':
        raise ValueError('Reviewed status requires gameplay evidence')
    if not isinstance(record.get('note'),str) or not record['note'].strip():
        raise ValueError('Reviewed status requires evidence explanation')
    parsed=urlparse(record.get('evidenceUrl',''))
    if parsed.scheme!='https' or not parsed.netloc:
        raise ValueError('Reviewed status requires HTTPS evidence URL')
    date.fromisoformat(record['reviewedAt'])
    coords=record.get('coordinates')
    if not isinstance(coords,list) or len(coords)!=2 or not all(isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v) and abs(v)<=16384 for v in coords):
        raise ValueError('Reviewed status requires original coordinates')

def review(pin,record=None):
    refs=pin.get('sourceComparisons') or ([pin['comparison']] if pin.get('comparison') else [])
    distances=[r['distance'] for r in refs if isinstance(r.get('distance'),(int,float)) and not isinstance(r['distance'],bool) and math.isfinite(r['distance']) and r['distance']>=0]
    name_agreement=any(r.get('matchMethod') in ('Name','Reviewed Alias') and isinstance(r.get('distance'),(int,float)) and not isinstance(r['distance'],bool) and 0<=r['distance']<=15 for r in refs)
    conflict=any(d>50 for d in distances)
    result={'status':'needs_verification','sourceCount':1+int(bool(refs)), 'maxDisagreement':max(distances,default=None),'sourceEvidence':pin.get('verification') or 'unknown','referenceScreenshot':bool(pin.get('photoUrl') or pin.get('hasReferenceScreenshot'))}
    if conflict:
        result['status']='conflicting'
    elif name_agreement and not pin.get('communityCandidate'):
        result['status']='cross_referenced'
    if record:
        validate_record(record)
        if record['coordinates']==[pin['x'],pin['y']]:
            result.update({k:record[k] for k in ('status','reviewedAt','evidenceUrl','note','method')})
        else:
            result['staleEvidence']=True
    return result

def apply_reviews(items,ledger):
    if ledger.get('schema')!=1 or not isinstance(ledger.get('records'),dict):
        raise ValueError('Invalid verification ledger')
    records=ledger['records']
    for record in records.values():
        validate_record(record)
    counts=Counter()
    for pin in items:
        pin['verificationReview']=review(pin,records.get(pin['key']))
        counts[pin['verificationReview']['status']]+=1
    if sum(counts.values())!=len(items):
        raise ValueError('Incomplete verification accounting')
    return {status:counts[status] for status in STATUSES}
