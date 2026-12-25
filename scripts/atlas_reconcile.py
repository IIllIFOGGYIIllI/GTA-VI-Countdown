"""Reconcile all licensed secondary-map records without destroying existing progress IDs."""
import collections
import math
import re
import unicodedata

def norm(name):
    name=unicodedata.normalize('NFKD',str(name)).lower()
    return ''.join(c for c in name if c.isascii() and c.isalnum())

def names(name):
    full=norm(name)
    short=norm(str(name).split(':',1)[-1])
    return {x for x in (full,short) if x}

def distance(a,b):
    return math.hypot(a['x']-b['x'],a['y']-b['y'])

def reconcile(items,secondary,revision):
    # Primary coordinates and IDs are immutable. A unique nearby name match
    # can add a reference, not silently replace a location.
    by_cat=collections.defaultdict(list)
    spatial=collections.defaultdict(list)
    by_name=collections.defaultdict(list)
    for p in items:
        cat=p['category']
        by_cat[cat].append(p)
        spatial[(cat,math.floor(p['x']/64),math.floor(p['y']/64))].append(p)
        for name in names(p['name']):
            by_name[(cat,name)].append(p)
    keys={p['key'] for p in items}
    report=collections.defaultdict(collections.Counter)
    added=[]
    claimed=set()
    # Preserve stable IDs for previously published secondary reports where possible.
    # A primary record may receive at most one second-source identity match.
    for s in secondary:
        cats=s['categories']
        cat=cats[0]
        stat=report[cat]
        stat['sourceRecords']+=1
        exact={}
        nearby={}
        gx,gy=math.floor(s['x']/64),math.floor(s['y']/64)
        for c in cats:
            for n in names(s['name']):
                for p in by_name.get((c,n),[]):
                    exact[p['key']]=p
            for i in range(gx-1,gx+2):
                for j in range(gy-1,gy+2):
                    for p in spatial.get((c,i,j),[]):
                        if distance(s,p)<=35:
                            nearby[p['key']]=p
        matches=sorted(exact.values(),key=lambda p:(distance(s,p),p['key']))
        near=sorted(nearby.values(),key=lambda p:(distance(s,p),p['key']))
        target=None
        # Ambiguous same-name records must be near the candidate.
        # Distinct named records can be compared over greater distances.
        # Never merge differently named locations solely because they are near.
        # Repeated names require a clear nearest match; no many-to-one merging.
        if matches:
            d=distance(s,matches[0])
            gap=distance(s,matches[1])-d if len(matches)>1 else float('inf')
            if d<=35 and gap>=8:
                target=matches[0]
            elif len(matches)==1 and d<=300 and s['kind'] not in ('loot','package','event','safe','meteorite','flamingo','scoop','doubloon','card'):
                target=matches[0]
        if target and target['key'] not in claimed and not s.get('legacy'):
            claimed.add(target['key'])
            d=round(distance(s,target))
            ref={'x':s['x'],'y':s['y'],'distance':d,'id':s['id'],'description':s['note'],'edition':s['edition'],'hasReferenceScreenshot':s['screenshot'],'source':'Open GTA 6 Map','sourceRevision':revision,'matchMethod':'Name'}
            references=target.setdefault('sourceComparisons',[])
            references.append(ref)
            if not target.get('comparison') or (ref['matchMethod']=='Name' and d<target['comparison']['distance']):
                target['comparison']=ref
            stat['matched']+=1
            stat['coordinateDisagreements']+=int(d>50)
            continue
        # Every unmatched source record is available, visibly labelled, and
        # separate from canonical completion counts. Never discard a remote
        # report because it might be a duplicate.
        key='community-report:'+s['id']
        if key in keys:
            raise ValueError('Duplicate secondary key '+key)
        keys.add(key)
        name=s['name']
        known=next((by_cat[c][0] for c in cats if by_cat[c]),None)
        label=known['categoryName'] if known else cat.replace('-',' ').title()
        if cat=='illegal-operations':
            label='Illegal Operations & Criminal Compounds'
        group=known['group'] if known else 'Additional Map Locations'
        rec={'key':key,'name':name,'category':'community-'+cat,'categoryName':label+' (Community Reports)','group':group,'x':s['x'],'y':s['y'],'area':s['area'],'near':'','note':s['note'],'source':'openmap','verification':'community_report','communityCandidate':True,'comparisonCategory':cat,'comparisonCategories':cats,'sourceId':s['id'],'sourceRevision':revision,'edition':s['edition'],'possibleDuplicate':bool(matches or near),'hasReferenceScreenshot':s['screenshot']}
        if target:
            rec['possibleDuplicate']=True
        if matches:
            rec['possibleMatchKey']=matches[0]['key']
            rec['possibleMatchDistance']=round(distance(s,matches[0]))
        added.append(rec)
        stat['additionalReports']+=1
        stat['possibleDuplicates']+=int(rec['possibleDuplicate'])
    totals={k:sum(s.get(k,0) for s in report.values()) for k in ('sourceRecords','matched','additionalReports','possibleDuplicates','coordinateDisagreements')}
    if totals['sourceRecords']!=len(secondary) or totals['matched']+totals['additionalReports']!=len(secondary):
        raise ValueError('Secondary coverage accounting failed')
    return items+added,{'totals':totals,'categories':{k:dict(v) for k,v in sorted(report.items())}}
