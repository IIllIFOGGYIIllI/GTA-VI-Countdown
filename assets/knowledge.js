(()=>{'use strict';
const app=document.querySelector('[data-catalogue]');if(!app)return;
const $=id=>document.getElementById(id),type=app.dataset.catalogue,panel=$('knowledge-panel'),status=$('knowledge-status'),reveal=$('knowledge-reveal'),list=$('knowledge-list');
const key='vc-knowledge-progress-v1',own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
let state={};try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(obj(saved))state=saved;}catch{}
let payload=null,rows=[],page=0,seq=0,requestedRecord=new URLSearchParams(location.search).get('record')||'';const size=type==='trophies'?100:35;
const locked=()=>['missions','mission-objectives','characters'].includes(type)&&document.documentElement.classList.contains('vc-strict-spoilers');
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const label=x=>String(x).replace(/[_-]/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\b\w/g,c=>c.toUpperCase());
const flat=(v,depth=0)=>{if(v==null)return '';if(depth>6)return '';if(Array.isArray(v))return v.map(x=>flat(x,depth+1)).filter(Boolean).join('\n');if(obj(v))return Object.entries(v).map(([k,x])=>label(k)+': '+flat(x,depth+1)).join('\n');return String(v);};
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
let mapState=window.VCHMapProgress?.read()||{};const group=r=>r.group||'Unclassified',done=r=>r.mapRecord?mapState[r.mapRecord.key]===true:state[type]?.[r.id]===true;
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{status.textContent='Progress storage unavailable.';return false;}}
function setDone(r,v){if(r.mapRecord){try{mapState=window.VCHMapProgress.mark(r.mapRecord.key,v);window.VCHMapActivity?.(r.mapRecord,'mark',v);return true;}catch{status.textContent='Map progress could not be saved.';return false;}}const previous=state;const current=obj(state[type])?state[type]:{};state={...state,[type]:{...current,[r.id]:v}};if(!save()){state=previous;return false;}return true;}
function safeLink(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null;}catch{return null;}}
const trophy=type==='trophies';
const trophyKey=s=>norm(s).replace(/t\*\*s/g,'tits').replace(/[^a-z0-9]/g,'');
let trophyGuides=new Map(),guideLoad=null;
const guideFor=r=>trophyGuides.get(trophyKey(r.name));
const openGuides=new Set();
async function loadTrophyGuides(){if(!trophy)return;if(!guideLoad)guideLoad=fetch('./data/trophy-guides.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(d.schema!==1||!Array.isArray(d.guides))throw Error();trophyGuides=new Map(d.guides.map(g=>[trophyKey(g.name),g]));}).catch(()=>{guideLoad=null;});await guideLoad;}
function appendTrophyGuide(r,details){
 const guide=guideFor(r);
 if(!guide){details.append(make('p','Unlock guide unavailable. Your checklist is still available.','knowledge-description'));return;}
 const meta=make('div',undefined,'trophy-guide-meta');meta.append(make('span',guide.category),make('span',guide.when));details.append(meta);
 const heading=make('h4','How to Unlock');const steps=make('ol',undefined,'trophy-guide-steps');for(const step of guide.steps)steps.append(make('li',step));details.append(heading,steps);
 const tip=make('div',undefined,'trophy-guide-tip');tip.append(make('strong','Time-Saving Tip'),make('p',guide.tip));details.append(tip);
 if(guide.note){const warning=make('div',undefined,'trophy-guide-warning');warning.append(make('strong','Check Before Continuing'),make('p',guide.note));details.append(warning);}
 const actions=make('div',undefined,'trophy-guide-actions');const internal=make('a',guide.link.startsWith('guide-collectible-map')?'Open Interactive Map':'Open Related Hub Guide','guide-btn');internal.href='./'+guide.link;actions.append(internal);
 const source=make('a','Detailed Reference ↗','knowledge-source');source.href=guide.source;source.target='_blank';source.rel='noopener noreferrer';actions.append(source);details.append(actions);
}

const profiles={
 trophies:['Earned','Mark Earned','Trophy Grade'],vehicles:['Scanned','Mark Scanned','Vehicle Class'],weapons:['Collected','Mark Collected','Weapon Class'],wildlife:['Studied','Mark Studied','Category'],properties:['Recorded','Mark Recorded','Property Type'],collectibles:['Collected','Mark Collected','Category'],locations:['Visited','Mark Visited','Category'],interiors:['Visited','Mark Visited','Category'],challenges:['Completed','Mark Complete','Category'],missions:['Completed','Mark Complete','Chapter'],'mission-objectives':['Completed','Mark Complete','Chapter'],completion:['Completed','Mark Complete','Category'],'collection-sets':['Completed','Mark Complete','Category'],characters:['Reviewed','Mark Reviewed','Category'],cheats:['Reviewed','Mark Reviewed','Category']
};
const [actionName,actionLabel,groupLabel]=profiles[type]||['Completed','Mark Complete','Category'];
const fieldKey=k=>String(k).replace(/[^a-z0-9]/gi,'').toLowerCase();
const field=(r,...keys)=>{for(const k of keys){const entry=Object.entries(r.fields||{}).find(([n])=>fieldKey(n)===k);if(entry&&entry[1]!==null&&entry[1]!==undefined&&entry[1]!=='')return entry[1];}return undefined;};
const pretty=x=>String(x??'').replace(/[_]+/g,' ').replace(/^(.)/,c=>c.toUpperCase());
const grade=r=>pretty(field(r,'grade','tier')||group(r));
const displayGroup=r=>trophy?grade(r):pretty(group(r));
const hiddenKeys=new Set(['id','slug','name','title','sourcekey','uid','key','url','sourceurl','pageurl','page','link','href','image','imageurl','icon','iconurl','thumbnail','thumbnailurl','createdat','updatedat','gamerscore','hidden','missable','spoiler','grade','tier','group','description','summary','requirement','requirements','objective']);
function present(v,depth=0){if(v==null||depth>4)return '';if(typeof v==='boolean')return v?'Yes':'No';if(Array.isArray(v))return v.map(x=>present(x,depth+1)).filter(Boolean).join(' · ');if(obj(v))return Object.entries(v).filter(([k])=>!hiddenKeys.has(fieldKey(k))).map(([k,x])=>label(k)+': '+present(x,depth+1)).join('\n');return String(v).trim();}
function addDescription(r,name,details){
 const v=field(r,'description','summary','requirement','requirements','objective');const desc=present(v);
 if(desc)name.append(make('p',desc,'knowledge-description'));
 if(trophy){
  const facts=make('div',undefined,'knowledge-facts');
  const score=field(r,'gamerscore');if(Number(score)>0)facts.append(make('span',String(score)+' Gamerscore'));
  const hidden=field(r,'hidden');if(hidden===true||hidden==='true')facts.append(make('span','Hidden on Console'));
  const missable=field(r,'missable');if(missable===true||missable==='true')facts.append(make('span','Missable'));
  else if((missable===false||missable==='false')&&!guideFor(r)?.note)facts.append(make('span','Not Missable'));
  if(field(r,'spoiler')===true||field(r,'spoiler')==='true')facts.append(make('span','Story Spoilers'));
  if(facts.childNodes.length)details.append(facts);
  appendTrophyGuide(r,details);
  return;
 }
 const primary=new Set(['class','vehicleclass','weaponclass','category','type','price','cost','location','area','region','chapter','protagonist','reward','rewards','unlock','unlockrequirement','availability','capacity','slots','habitat','damage','speed','manufacturer','brand','platform','rarity','target','count','difficulty','controls','effect','code','input','method','howto','notes']);
 const facts=make('dl',undefined,'knowledge-facts-grid'),extra=make('dl');
 for(const [k,v] of Object.entries(r.fields||{})){const key=fieldKey(k);if(hiddenKeys.has(key))continue;const value=present(v);if(!value||/^https?:\/\//i.test(value))continue;const dest=primary.has(key)?facts:extra;dest.append(make('dt',label(k)),make('dd',value));}
 if(facts.childNodes.length)details.append(facts);
 if(extra.childNodes.length){const more=make('details',undefined,'knowledge-more');more.append(make('summary','Additional Information'),extra);details.append(more);}
}
app.classList.add('knowledge-'+type);
const groupCaption=$('knowledge-group').parentElement.firstChild;if(groupCaption?.nodeType===3)groupCaption.textContent=groupLabel+' ';
const guideCategory=$('trophy-guide-category');if(guideCategory)guideCategory.addEventListener('change',()=>{requestedRecord='';page=0;render();});
const outstandingCaption=$('knowledge-outstanding').nextSibling;if(outstandingCaption?.nodeType===3)outstandingCaption.textContent=trophy?' Not Earned Only':' Incomplete Only';
$('knowledge-search').placeholder=trophy?'Search trophies or requirements':'Search by name or details';

function summary(matches){const n=rows.filter(done).length;const total=rows.length;$('knowledge-count').textContent=matches.length.toLocaleString()+' matching '+(matches.length===1?'record':'records')+' · '+total.toLocaleString()+' total';let box=$('knowledge-progress-panel');if(!box){box=make('div',undefined,'knowledge-progress-panel');box.id='knowledge-progress-panel';box.setAttribute('role','status');panel.insertBefore(box,panel.firstChild);}const bar=make('progress');bar.max=Math.max(1,total);bar.value=n;bar.setAttribute('aria-label',trophy?'Trophies earned':'Catalogue completion');box.replaceChildren(make('strong',n.toLocaleString()+' / '+total.toLocaleString()+' '+actionName),bar,make('p',trophy?'Mark earned trophies and expand How to Unlock for the guide.':'Use each card to update your progress. Open Details for more information.'));}
function render(){if(!payload||locked()||panel.hidden)return;const q=norm($('knowledge-search').value).trim().split(/\s+/).filter(Boolean),g=$('knowledge-group').value,sort=$('knowledge-sort').value,remaining=$('knowledge-outstanding').checked;
 let matches=rows.filter(r=>(!requestedRecord||r.id===requestedRecord)&&(!g||(trophy?grade(r):group(r))===g)&&(!guideCategory?.value||guideFor(r)?.category===guideCategory.value)&&(!remaining||!done(r))&&q.every(t=>r.search.includes(t)));
 if(sort==='quick')matches.sort((a,b)=>{const rank=r=>({ 'Quick Unlocks':0,'Exploration':1,'Activities':2,'Collection':3,'Collectibles':4,'Side Missions':5,'Crime & Money':6,'Story':7,'Completion':8,'Platinum':9})[guideFor(r)?.category]??10;return rank(a)-rank(b)||a.name.localeCompare(b.name);});else if(sort!=='default')matches.sort((a,b)=>a.name.localeCompare(b.name)*(sort==='za'?-1:1));const pages=Math.max(1,Math.ceil(matches.length/size));page=Math.min(page,pages-1);
 summary(matches);
 $('knowledge-page').textContent='Page '+(page+1)+' of '+pages;$('knowledge-prev').disabled=page===0;$('knowledge-next').disabled=page>=pages-1;
 const fragment=document.createDocumentFragment();
 for(const r of matches.slice(page*size,(page+1)*size)){const item=make('article',undefined,'knowledge-record');item.classList.toggle('is-done',done(r));item.id='record-'+r.id;const row=make('div',undefined,'knowledge-row'),name=make('div',undefined,'knowledge-name');name.append(make('strong',r.name));const category=make('small',displayGroup(r),'knowledge-category');if(trophy)category.dataset.grade=grade(r).toLowerCase();name.append(category);const details=make('details',undefined,'knowledge-details');details.append(make('summary',trophy?'How to Unlock':'Details'));if(trophy){details.open=openGuides.has(r.id);details.addEventListener('toggle',()=>{if(details.open)openGuides.add(r.id);else openGuides.delete(r.id);});}row.append(name);item.append(row,details);
 addDescription(r,name,details);if(r.mapRecord){name.append(make('small','Linked to your map progress','knowledge-map-linked'));const a=make('a','Show On Map ↗','guide-btn');a.href='./guide-collectible-map.html?pin='+encodeURIComponent(r.mapRecord.key);details.append(a);}
 const l=make('label',undefined,'knowledge-mark');const check=make('input');check.type='checkbox';check.checked=done(r);check.setAttribute('aria-label',actionName+' '+r.name);const wording=make('span',check.checked?actionName:actionLabel);l.append(check,wording);check.addEventListener('change',()=>{if(!setDone(r,check.checked)){check.checked=!check.checked;return;}item.classList.toggle('is-done',check.checked);wording.textContent=check.checked?actionName:actionLabel;if(remaining||r.mapRecord)render();else summary(matches);});row.append(l);if(['vehicles','properties','collectibles','weapons','wildlife'].includes(type)){const b=make('button','Add To Wishlist','guide-btn');b.type='button';b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('vch:add-acquisition',{detail:{id:type+':'+r.id,name:r.name,kind:({vehicles:'Vehicle',properties:'Garage',collectibles:'Collectible',weapons:'Weapon',wildlife:'Other'})[type],recordId:r.id,catalogue:type,query:r.name}})));details.append(b);}
 const u=safeLink(r.source);if(u){const a=make('a','View Original Source ↗','knowledge-source');a.href=u;a.target='_blank';a.rel='noopener noreferrer';details.append(a);}fragment.append(item);}
 if(!matches.length)fragment.append(make('p','No matching records. Try another search or group.'));
 list.replaceChildren(fragment);}
function hide(){seq++;payload=null;rows=[];list.replaceChildren();panel.hidden=true;reveal.disabled=false;reveal.setAttribute('aria-expanded','false');reveal.textContent='Reveal Catalogue';status.textContent=locked()?'Strict Spoiler Lock is enabled. Change your preferences in Settings to reveal this catalogue.':'Catalogue hidden.';}
async function open(){if(locked()){hide();return;}if(!panel.hidden){hide();return;}const ticket=++seq;reveal.disabled=true;status.textContent='Loading the locally published catalogue…';try{const res=await fetch('./data/knowledge/'+type+'.json',{cache:'no-store'});if(!res.ok)throw Error('Unavailable');const data=await res.json();if(data.schema!==1||!Array.isArray(data.rows)||!data.rows.length)throw Error('Invalid catalogue');if(ticket!==seq||locked())return;await loadTrophyGuides();if(['collectibles','locations'].includes(type)&&window.VCHMapProgress){try{await window.VCHMapProgress.load();}catch{}}if(ticket!==seq||locked())return;payload=data;rows=data.rows.map(r=>({...r,search:norm(r.name+' '+r.group+' '+flat(r.fields)+' '+(guideFor(r)?[guideFor(r).category,guideFor(r).when,...guideFor(r).steps].join(' '):''))}));if(['collectibles','locations'].includes(type)&&window.VCHMapProgress){mapState=window.VCHMapProgress.read();for(const r of rows){r.mapRecord=window.VCHMapProgress.match(r);if(r.mapRecord&&state[type]?.[r.id]===true&&!Object.hasOwn(mapState,r.mapRecord.key)){try{mapState=window.VCHMapProgress.mark(r.mapRecord.key,true);}catch{}}}}if(guideCategory){guideCategory.replaceChildren(new Option('All Guide Types',''));for(const cat of [...new Set([...trophyGuides.values()].map(g=>g.category))].sort())guideCategory.append(new Option(cat,cat));}const select=$('knowledge-group');select.replaceChildren(new Option(trophy?'All Grades':'All Categories',''));for(const name of [...new Set(rows.map(trophy?grade:group))].sort((a,b)=>a.localeCompare(b)))select.append(new Option(pretty(name),name));panel.hidden=false;reveal.setAttribute('aria-expanded','true');reveal.textContent='Hide Catalogue';status.textContent=rows.length.toLocaleString()+' '+(trophy?'trophies':'entries')+' available';status.title='Source snapshot: '+data.importedAt+' · '+data.license;if(requestedRecord&&!rows.some(r=>r.id===requestedRecord))requestedRecord='';page=0;render();if(requestedRecord){const target=document.getElementById('record-'+requestedRecord);if(target){target.querySelector('.knowledge-details').open=true;target.scrollIntoView({block:'nearest'});}}}catch{if(ticket===seq)status.textContent='Unable to load the catalogue. Select Reveal Catalogue to retry. Your saved progress is unchanged.';}finally{if(ticket===seq)reveal.disabled=false;}}
reveal.addEventListener('click',open);document.addEventListener('vice:preferences',()=>{if(locked())hide();});window.addEventListener('pageshow',()=>{if(locked())hide();});
for(const id of ['knowledge-search','knowledge-group','knowledge-sort','knowledge-outstanding'])$(id).addEventListener(id==='knowledge-search'?'input':'change',()=>{requestedRecord='';page=0;render();});
$('knowledge-prev').addEventListener('click',()=>{page=Math.max(0,page-1);render();});$('knowledge-next').addEventListener('click',()=>{page++;render();});
$('knowledge-export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({schema:1,progress:state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=make('a');a.href=url;a.download='vice-city-hub-catalogue-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('knowledge-import').addEventListener('change',async e=>{try{const file=e.target.files[0];if(!file||file.size>2000000)throw Error();const data=JSON.parse(await file.text());if(data.schema!==1||!obj(data.progress))throw Error();const valid={};for(const [category,items] of Object.entries(data.progress)){if(!/^[a-z][a-z-]{0,30}$/.test(category)||['constructor','prototype','__proto__'].includes(category)||!obj(items))continue;valid[category]=Object.fromEntries(Object.entries(items).filter(([id,v])=>/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&!['constructor','prototype','__proto__'].includes(id)&&typeof v==='boolean'));}if(!confirm('Merge the catalogue progress backup?'))return;for(const [category,items] of Object.entries(valid))state={...state,[category]:{...(state[category]||{}),...items}};save();render();status.textContent='Catalogue progress restored.';}catch{status.textContent='Invalid progress backup.';}finally{e.target.value='';}});
window.addEventListener('storage',e=>{if(e.key==='vc-leonida-atlas-found-v1'&&['collectibles','locations'].includes(type)){mapState=window.VCHMapProgress?.read()||{};render();return;}if(e.key===key){try{const s=JSON.parse(e.newValue||'{}');if(obj(s))state=s;else state={};}catch{}render();}});if(locked())hide();else if(!['missions','mission-objectives','characters','collection-sets'].includes(type))open();
})();