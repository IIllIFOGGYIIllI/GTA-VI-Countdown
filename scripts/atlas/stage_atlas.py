"""Publish licensed GTA6Help map records using game metres, no external screenshots."""
import datetime
import csv
import io
import json
import math
import os
import sys
import urllib.request
from pathlib import Path
from atlas_reconcile import reconcile
from atlas_verification import apply_reviews
from atlas_content import apply_operations
URL='https://gta6help.com/map/data/places.json'
MIN=10000
FALLBACK='https://raw.githubusercontent.com/clientswebynite-blip/gta6-leonida-data/main/data/map/places.csv'
def normalize(data):
    items=data['items']
    if not isinstance(items,list) or len(items)<MIN:
        raise ValueError('Incomplete map source')
    result=[]
    seen=set()
    for r in items:
        k=r.get('key')
        x,y=r.get('x'),r.get('y')
        if not isinstance(k,str) or not k or k in seen:
            raise ValueError('Invalid or duplicate pin key')
        if not all(isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v) and -16384<=v<=16384 for v in (x,y)):
            raise ValueError('Invalid game coordinates: '+k)
        seen.add(k)
        fields=('key','name','category','categoryName','group','x','y','area','near','note','source','verification','lastChecked','mapUrl','pageUrl','photoUrl')
        row={f:r.get(f) for f in fields}
        for f in ('name','category','categoryName','group','source'):
            if not isinstance(row[f],str) or not row[f]:
                raise ValueError('Missing field '+f+' for '+k)
        result.append(row)
    return result
def main():
    path=Path(sys.argv[1])/'data'/'atlas'/'places.json'
    path.parent.mkdir(parents=True,exist_ok=True)
    try:
        def download(url):
            req=urllib.request.Request(url,headers={'User-Agent':'ViceCityHub/5.2 (licensed map snapshot)'})
            with urllib.request.urlopen(req,timeout=40) as resp:
                raw=resp.read(35*1024*1024+1)
            if len(raw)>35*1024*1024:raise ValueError('Oversized map source')
            return raw
        actual=URL
        try:
            src=json.loads(download(URL))
            items=normalize(src)
        except Exception as live_error:
            print(f'::warning::Live atlas unavailable: {live_error}; trying versioned repository')
            actual=FALLBACK
            parsed=list(csv.DictReader(io.StringIO(download(FALLBACK).decode('utf-8-sig'))))
            for r in parsed:
                r['x']=float(r['x'])
                r['y']=float(r['y'])
            items=normalize({'items':parsed})
        secondary_path=Path(__file__).resolve().parents[2]/'data'/'atlas'/'secondary-locations.json'
        secondary=json.loads(secondary_path.read_text(encoding='utf-8'))
        if secondary.get('schema')!=1 or not secondary.get('items'):
            raise ValueError('Missing complete secondary map')
        primary_count=len(items)
        if secondary.get('input')!=len(secondary['items'])+secondary.get('invalid',0):
            raise ValueError('Secondary record count mismatch')
        items,audit=reconcile(items,secondary['items'],secondary['source'])
        audit['primaryRecords']=primary_count
        audit['secondaryInput']=secondary['input']
        audit['invalidSecondaryRecords']=secondary['invalid']
        audit['sourceRevision']=secondary['source']
        print('Full atlas reconciliation: '+json.dumps(audit['totals'],sort_keys=True))
        operation_reference=json.loads((Path(__file__).resolve().parents[2]/'data'/'atlas'/'operation-identities.json').read_text(encoding='utf-8'))
        audit['operationCoverage']=apply_operations(items,operation_reference,secondary['items'])
        ledger=json.loads((Path(__file__).resolve().parents[2]/'data'/'atlas'/'verification-ledger.json').read_text(encoding='utf-8'))
        verification_counts=apply_reviews(items,ledger)
        print('Atlas evidence classification: '+json.dumps(verification_counts,sort_keys=True))
        doc={'schema':1,'verificationSummary':verification_counts,'importedAt':datetime.datetime.now(datetime.timezone.utc).date().isoformat(),'source':URL,'snapshotSource':actual,'coverageAudit':audit,'attribution':'GTA6Help CC BY 4.0; GTAVIMap by jeanropke, Open GTA 6 Map by fbritoferreira CC BY 4.0; GTA VI Landmarks Data CC BY 4.0. Game artwork belongs to its owners.','items':items}
        temp=path.with_suffix('.tmp')
        temp.write_text(json.dumps(doc,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        os.replace(temp,path)
        print(f'Imported {len(items)} map pins, {len(set(r["category"] for r in items))} categories')
    except Exception as exc:
        if path.exists():
            old=json.loads(path.read_text(encoding='utf-8'))
            if old.get('schema')==1 and old.get('source')==URL and old.get('coverageAudit') and old.get('verificationSummary') and old.get('coverageAudit',{}).get('operationCoverage') and len(old.get('items',[]))>=MIN:
                print(f'::warning::Using validated map snapshot {old["importedAt"]}: {exc}')
                return
        raise RuntimeError('No complete map snapshot available') from exc
if __name__=='__main__':main()
