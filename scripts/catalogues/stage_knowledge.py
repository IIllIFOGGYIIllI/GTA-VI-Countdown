"""Stage openly licensed source snapshots; never substitute starter lists."""
import concurrent.futures
import datetime
import hashlib
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
CONFIG=json.loads((ROOT/'data/catalogues/knowledge-sources.json').read_text())
MAX_BYTES=35*1024*1024
def rows_from(data, expected):
    """Support common list, named-object and envelope shapes without truncation."""
    candidates=[]
    def visit(node,depth=0):
        if depth>4:return
        if isinstance(node,list):
            if node and all(isinstance(x,dict) for x in node):
                candidates.append(node)
            return
        if isinstance(node,dict):
            for v in node.values():
                if isinstance(v,(dict,list)):visit(v,depth+1)
            if len(node)>10 and all(isinstance(x,dict) for x in node.values()):
                candidates.append([dict(v,source_key=k) for k,v in node.items()])
    visit(data)
    if not candidates:raise ValueError('No record array found')
    found=max(candidates,key=len)
    if len(found)<expected:raise ValueError(f'Coverage regressed: {len(found)} < {expected}')
    return found
def text_value(value):
    if isinstance(value,(str,int,float)) and not isinstance(value,bool):
        return str(value).strip()
    if isinstance(value,dict):
        for k in ('en','name','title','label','value'):
            if k in value:
                t=text_value(value[k])
                if t:return t
    return ''
def field(row,names):
    fields={re.sub('[^a-z0-9]','',str(k).lower()):v for k,v in row.items()}
    for k in names:
        t=text_value(fields.get(k))
        if t:return t
    return ''
def normalize(data,expected):
    raw=rows_from(data,expected)
    rows=[]
    used=set()
    for pos,row in enumerate(raw):
        name=field(row,('name','title','displayname','missionname','vehiclename','weaponname','trophyname','achievementname','locationname','collectiblename','charactername','animalname','label','mission','vehicle','weapon','trophy','achievement','location','place','item','set','requirement','description','slug','id','sourcekey'))
        if not name:
            # Retain coordinate-only pins with an explicit category and number.
            name=field(row,('category','kind','type','group')) or 'Unnamed record'
            number=field(row,('number','index','id','sourcekey'))
            name+=' '+(number or str(pos+1))
        group=field(row,('chapter','vehicleclass','weaponclass','class','category','kind','group','grade','tier','county','region','area','type','set','station','protagonist'))
        identity=field(row,('id','slug','sourcekey','uid','key')) or json.dumps(row,sort_keys=True,ensure_ascii=False)
        stable=hashlib.sha256(identity.encode()).hexdigest()[:24]
        if stable in used:
            stable=hashlib.sha256((identity+'|'+json.dumps(row,sort_keys=True,ensure_ascii=False)+'|'+str(pos)).encode()).hexdigest()[:24]
        used.add(stable)
        source=field(row,('sourceurl','url','pageurl','page','link','href'))
        rows.append({'id':stable,'name':name,'group':group or 'Unclassified','source':source,'fields':row})
    return rows
def restore_trophy_names(rows):
    """Restore published names without changing stable progress IDs or source fields."""
    mapping=json.loads((ROOT/'data/catalogues/trophy-names.json').read_text(encoding='utf-8'))['names']
    def canonical(value):
        return ' '.join(re.sub(r'[^\w]+', ' ', str(value).casefold()).split())
    for row in rows:
        fields=row.get('fields',{})
        slug=field(fields,('slug',))
        entry=mapping.get(slug)
        if entry and re.fullmatch(r'hidden\s+trophy\s+\d+',row['name'],re.I):
            if canonical(field(fields,('description',))) != canonical(entry['description']):
                raise ValueError(f'Trophy description mismatch for {slug}; review mapping')
            row['name']=entry['name']
            row['nameSources']=['https://www.gamesradar.com/games/grand-theft-auto/gta-6-trophy-achievement-list/','https://press-start.com.au/news/2026/11/18/gta-6-trophy-list/']
        if re.fullmatch(r'hidden\s+trophy\s+\d+',row['name'],re.I):
            raise ValueError('Unresolved trophy name: '+row['name'])
    return rows
def load(url):
    request=urllib.request.Request(url,headers={'User-Agent':'ViceCityHub/5.0 (licensed dataset import; GitHub Pages)','Accept':'application/json'})
    with urllib.request.urlopen(request,timeout=25) as response:
        data=response.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES:raise ValueError('Dataset too large')
    return json.loads(data)
def stage(item,target):
    key,config=item
    provider=CONFIG['providers'][config['provider']]
    path=target/(key+'.json')
    try:
        source=load(config['url'])
        rows=normalize(source,config['expected'])
        if key=='trophies':
            if len(rows)!=55:raise ValueError('Expected 55 launch trophy records; review changed source')
            restore_trophy_names(rows)
        doc={'schema':1,'catalogue':key,'importedAt':datetime.datetime.now(datetime.timezone.utc).date().isoformat(),'source':config['url'],'attribution':provider['label'],'license':provider['license'],'licenseUrl':provider['licenseUrl'],'sourceRecordCount':len(rows),'rows':rows}
        if isinstance(source,dict):
            doc['sourceMetadata']={k:v for k,v in source.items() if not isinstance(v,list) and not (isinstance(v,dict) and len(v)>10)}
        temp=path.with_suffix('.tmp')
        temp.write_text(json.dumps(doc,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        os.replace(temp,path)
        print(f'{key}: {len(rows)} records imported')
    except Exception as exc:
        if not path.is_file():raise RuntimeError(f'{key}: source unavailable and no prior snapshot: {exc}') from exc
        old=json.loads(path.read_text(encoding='utf-8'))
        if old.get('schema')!=1 or old.get('source')!=config['url'] or len(old.get('rows',[]))<config['expected']:
            raise RuntimeError(f'{key}: cached snapshot invalid: {exc}') from exc
        if key=='trophies':
            restore_trophy_names(old['rows'])
            temp=path.with_suffix('.tmp')
            temp.write_text(json.dumps(old,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
            os.replace(temp,path)
        print(f'::warning::{key}: keeping dated snapshot {old["importedAt"]}: {exc}')
def main():
    dest=Path(sys.argv[1])/'data'/'knowledge'
    dest.mkdir(parents=True,exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        list(executor.map(lambda item:stage(item,dest),CONFIG['catalogues'].items()))
    manifest={k:{'rows':len(doc['rows']),'importedAt':doc['importedAt'],'source':doc['source'],'license':doc['license']} for k in CONFIG['catalogues'] for doc in [json.loads((dest/(k+'.json')).read_text(encoding='utf-8'))]}
    (dest/'index.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
if __name__=='__main__':main()
