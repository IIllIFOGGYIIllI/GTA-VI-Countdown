"""Validate actual generated site datasets, not just fixtures."""
import json
import math
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse
root=Path(sys.argv[1])
def load(path):
    return json.loads((root/path).read_text(encoding='utf-8'))
def require(ok,message):
    if not ok:raise ValueError(message)
def unique(rows,field,label):
    values=[r.get(field) for r in rows]
    require(all(isinstance(v,str) and v for v in values) and len(set(values))==len(values),label+' duplicate or missing IDs')
atlas=load('data/atlas/places.json')
items=atlas['items']
unique(items,'key','atlas')
require(all(isinstance(r.get('x'),(int,float)) and isinstance(r.get('y'),(int,float)) and not isinstance(r['x'],bool) and not isinstance(r['y'],bool) and math.isfinite(r['x']) and math.isfinite(r['y']) and abs(r['x'])<=16384 and abs(r['y'])<=16384 for r in items),'Invalid atlas coordinates')
audit=atlas['coverageAudit']
tot=audit['totals']
require(tot['sourceRecords']==audit['secondaryInput']-audit['invalidSecondaryRecords'],'Unaccounted source records')
require(tot['sourceRecords']==tot['matched']+tot['additionalReports'],'Unaccounted matches')
require(len(items)==audit['primaryRecords']+tot['additionalReports']+audit['operationCoverage']['restored'],'Unexpected published atlas record count')
actual_reviews=Counter(r.get('verificationReview',{}).get('status') for r in items)
require(set(actual_reviews)<=set(atlas['verificationSummary']) and all(actual_reviews.get(k,0)==v for k,v in atlas['verificationSummary'].items()),'Verification summary does not match individual records')
require(sum(atlas['verificationSummary'].values())==len(items),'Verification summary incomplete')
for key in ('sourceRecords','matched','additionalReports','possibleDuplicates','coordinateDisagreements'):
    require(sum(c.get(key,0) for c in audit['categories'].values())==tot[key],'Category accounting mismatch: '+key)
ops=[r for r in items if r.get('operationRequired') is True]
require(sorted(r['operationNumber'] for r in ops)==list(range(1,40)),'Required gang operations incomplete')
require(sum(r.get('operationRequired') is False for r in items)==1,'Bonus operation count incorrect')
reference=load('data/atlas/operation-identities.json')['records']
actual_ops={r['key']:r for r in items if isinstance(r.get('operationRequired'),bool)}
require(set(actual_ops)=={r['key'] for r in reference},'Reviewed operation identities differ from published map')
for r in reference:
    actual=actual_ops[r['key']]
    require(actual.get('operationNumber')==r['number'] and actual.get('operationGroup')==r['gang'] and actual.get('operationRequired') is r['required'],'Operation identity mismatch: '+r['key'])
for r in items:
    if r.get('operationAliasFor'):
        require(r.get('communityCandidate') is True and r['operationAliasFor'] in actual_ops,'Invalid reviewed operation alias: '+r['key'])
cfg=load('data/knowledge-sources.json')
catalogues={}
for key,config in cfg['catalogues'].items():
    doc=load('data/knowledge/'+key+'.json')
    rows=doc['rows']
    unique(rows,'id',key)
    require(len(rows)>=config['expected'] and len(rows)==doc['sourceRecordCount'],key+' coverage mismatch')
    require(all(isinstance(r.get('name'),str) and r['name'].strip() for r in rows),key+' missing names')
    catalogues[key]={'rows':len(rows),'source':doc['source'],'importedAt':doc['importedAt']}
trophies=load('data/knowledge/trophies.json')['rows']
guide=load('data/trophy-guides.json')['guides']
def name(v):return ''.join(c for c in str(v).casefold() if c.isalnum())
require(len(trophies)==55 and len(guide)==55,'Trophy count mismatch')
missing=sorted({r['name'] for r in trophies if name(r['name']) not in {name(g['name']) for g in guide}})
for g in guide:
    require(g.get('steps') and isinstance(g.get('source'),str),'Incomplete trophy guide')
    path=urlparse(g.get('link','')).path
    require(path and (root/path).is_file(),'Broken trophy guide destination '+str(g.get('link')))
requirements=load('data/guides-spoilers.json')['entries']['completion-master-tracker']['requirements']
expected=[1,100,39,22,7,34,50,100000,100000,250000,8,200000,5,15,100,33,30,15,100,2,70,30,10,42,4,5,2,90,42,300,70,15,200,50,100]
require([r['target'] for r in requirements]==expected and [r['id'] for r in requirements]==['r%02d'%i for i in range(1,36)],'Completion requirements changed; review source')
garages=load('data/playthrough-planner.json')['garages']
require(len({g[0] for g in garages})==len(garages),'Duplicate garage identities')
buy=[g for g in garages if g[2]=='Buy']
require(len(buy)==8 and sum(g[6] for g in buy)==200000,'Garage list-price totals differ from reviewed data')
report={'schema':1,'mapRecords':len(items),'mapCategories':len({r['category'] for r in items}),'verificationSummary':atlas['verificationSummary'],'secondaryCoverage':tot,'operationCoverage':audit['operationCoverage'],'completionTargets':len(requirements),'catalogues':catalogues,'trophyGuideNameGaps':missing,'garageListPriceTotal':sum(g[6] for g in buy),'note':'Structural validation and selected source-backed identities; not independent gameplay verification.'}
(root/'data/content-integrity.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('Content integrity: '+json.dumps(report,sort_keys=True))
if missing: print('::warning::Trophy guides missing exact name matches: '+', '.join(missing))
