"""Reviewed game identities, not a claim of gameplay coordinate verification."""
import math

def apply_operations(items,reference,secondary):
    records=reference['records']
    required=[r for r in records if r['required']]
    if sorted(r['number'] for r in required)!=list(range(1,40)) or len(records)!=40 or len({r['key'] for r in records})!=40:
        raise ValueError('Expected 39 required operations and one bonus')
    by_key={r['key']:r for r in items}
    secondary_by_id={r['id']:r for r in secondary}
    restored=0
    for ref in records:
        p=by_key.get(ref['key'])
        if p is None:
            p={k:ref[k] for k in ('key','name','category','categoryName','group','x','y','area','near','source','verification','lastChecked')}
            p['restoredFromReference']=reference['referenceSnapshot']
            items.append(p)
            by_key[p['key']]=p
            restored+=1
        if p['category'] not in ('illegal-operations','criminal-compounds'):
            raise ValueError('Operation key has changed category: '+p['key'])
        p['operationNumber']=ref['number']
        p['operationGroup']=ref['gang']
        p['operationRequired']=ref['required']
        p['operationName']=ref['displayName']
        p['operationGuideUrl']=reference['source']
        if not ref['required']:
            p['edition']='Ultimate Edition'
        s=secondary_by_id.get(ref['secondaryId'])
        if s:
            d=round(math.hypot(p['x']-s['x'],p['y']-s['y']))
            if d<=60:
                comparison={'id':s['id'],'x':s['x'],'y':s['y'],'distance':d,'description':s['note'],'edition':s['edition'],'hasReferenceScreenshot':s['screenshot'],'source':'Open GTA 6 Map','matchMethod':'Reviewed Alias'}
                refs=p.setdefault('sourceComparisons',[])
                if not any(r.get('id')==s['id'] for r in refs):
                    refs.append(comparison)
                p['comparison']=comparison
                alias=by_key.get('community-report:'+s['id'])
                if alias:
                    alias['operationAliasFor']=p['key']
                    alias['possibleDuplicate']=True
    for r in items:
        if r.get('communityCandidate') and r.get('comparisonCategory')=='illegal-operations':
            r['operationListed']=False
    return {'required':len(required),'bonus':len(records)-len(required),'restored':restored,'source':reference['source'],'coordinateVerification':'source-derived'}
