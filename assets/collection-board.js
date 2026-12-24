/* Map-linked card sets and live coverage report. No progress data is duplicated. */
(()=>{'use strict';
const board=document.querySelector('[data-collection-board]'),coverage=document.querySelector('[data-collection-coverage]'),api=window.VCHMapProgress;if(!api||(!board&&!coverage))return;
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
const fmt=n=>Number(n).toLocaleString('en-AU'),title=s=>String(s).replace(/\b[a-z]/g,c=>c.toUpperCase()),link=(text,href,cls='guide-btn')=>{const a=make('a',text,cls);a.href=href;return a;};
const mapLink=(id,remaining=false)=>'./guide-collectible-map.html?category='+encodeURIComponent(id)+(remaining?'&remaining=1':'');
const bar=(n,total,label)=>{const p=make('progress');p.max=Math.max(1,total);p.value=Math.min(total,n);p.setAttribute('aria-label',label);return p;};
const tile=(label,n,detail)=>{const e=make('div',undefined,'collection-stat');e.append(make('small',label),make('strong',n),make('span',detail));return e;};
let data=[],audit=null,ready=false,query='',remaining=false,sort='progress',openSets=new Set();
const expected=[
 ['waink-scans','WAiNK Scans',108,100,'locations'],['underwater','Underwater Discoveries',33,33,'locations'],['cocaine-flamingos','Cocaine Flamingos',125,100,'locations'],['ahol-street-art','AHOL Street Art',112,null,'locations'],['murals','1010 Murals',5,null,'locations'],['kenton-treasures','Kenton Treasure Sets',7,5,'reference'],['reading','Magazines, Books & Comics',34,30,'reference'],['meditations','Meditation Sessions',18,15,'reference'],['playlists','Unique Playlists',2,2,'reference'],['luxury-watches','Luxury Watches',34,null,'reference'],['basketball','Basketball Hoops',100,90,'locations'],['stunts','Stunts',397,300,'locations']
];
function renderBoard(){
 if(!board||!ready)return;const sets=api.cards()||[],found=sets.reduce((n,s)=>n+s.found,0),complete=sets.filter(s=>s.complete).length,mapped=sets.reduce((n,s)=>n+s.mapped,0);
 const stats=make('div',undefined,'collection-stats');stats.append(tile('Unique Cards Collected',fmt(found)+' / 480',fmt(mapped)+' distinct card identities mapped'),tile('100% Requirement',Math.min(complete,15)+' / 15','Completed card sets'),tile('Full Collection',complete+' / 18','All card sets'));
 const filter=board.querySelector('.collection-filters');let results=board.querySelector('.collection-grid');
 if(!filter){
  board.replaceChildren(stats);
  const controls=make('div',undefined,'collection-filters'),q=make('input');q.type='search';q.placeholder='Search card sets or cards';q.setAttribute('aria-label','Search card sets or cards');q.value=query;q.oninput=()=>{query=q.value;renderBoard();};
  const select=make('select');select.setAttribute('aria-label','Sort card sets');for(const [id,label] of [['progress','Closest to Complete'],['name','Name A–Z'],['smallest','Smallest Sets First']])select.append(new Option(label,id));select.value=sort;select.onchange=()=>{sort=select.value;renderBoard();};
  const lab=make('label',undefined,'collection-checkbox'),check=make('input');check.type='checkbox';check.checked=remaining;check.onchange=()=>{remaining=check.checked;renderBoard();};lab.append(check,make('span','Incomplete Only'));controls.append(q,select,lab);board.append(controls);results=make('div',undefined,'collection-grid');board.append(results);
 }else board.querySelector('.collection-stats').replaceWith(stats);
 const term=query.trim().toLowerCase(),matches=sets.filter(s=>(!remaining||!s.complete)&&(!term||s.name.toLowerCase().includes(term)||s.cards.some(c=>c.name.toLowerCase().includes(term))));
 matches.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='smallest'?a.target-b.target||a.name.localeCompare(b.name):Number(a.complete)-Number(b.complete)||b.found/b.target-a.found/a.target||a.target-b.target||a.name.localeCompare(b.name));
 const frag=document.createDocumentFragment();
 for(const s of matches){
  const card=make('article',undefined,'collection-set-card');card.dataset.set=s.id;card.classList.toggle('is-complete',s.complete);
  const head=make('div',undefined,'collection-set-head');head.append(make('h3',s.name),make('strong',s.found+' / '+s.target));card.append(head,bar(s.found,s.target,s.name+' collected'));
  const info=make('p',s.complete?'Complete':s.mapped!==s.target?'Coverage needs review: '+s.mapped+' mapped identities / '+s.target+' expected':(s.target-s.found)+' Remaining','collection-set-status');card.append(info);
  const actions=make('div',undefined,'collection-actions');actions.append(link('Open Map',mapLink(s.id)),link('Remaining Pins',mapLink(s.id,true)));card.append(actions);
  const detail=make('details',undefined,'collection-card-details');detail.open=openSets.has(s.id)||!!term;detail.append(make('summary','Individual Cards ('+s.cards.length+')'));
  detail.addEventListener('toggle',()=>{if(detail.open)openSets.add(s.id);else openSets.delete(s.id);});
  for(const c of [...s.cards].sort((a,b)=>Number(a.found)-Number(b.found)||a.name.localeCompare(b.name))){
   if(remaining&&c.found)continue;if(term&&!s.name.toLowerCase().includes(term)&&!c.name.toLowerCase().includes(term))continue;
   const row=make('div',undefined,'collection-card-row'),label=make('label'),check=make('input');check.type='checkbox';check.checked=c.found;check.setAttribute('aria-label','Collected '+c.name+' — '+s.name);
   check.addEventListener('change',()=>{try{api.mark(c.copies[0].key,check.checked);window.VCHMapActivity?.(c.copies[0],'mark',check.checked);}catch{check.checked=!check.checked;}});
   label.append(check,make('span',c.name));row.append(label);const links=make('div',undefined,'collection-card-links');c.copies.forEach((r,i)=>links.append(link(c.copies.length>1?'Pin '+(i+1):'Map Pin','./guide-collectible-map.html?pin='+encodeURIComponent(r.key),'collection-pin-link')));row.append(links);detail.append(row);
  }card.append(detail);frag.append(card);
 }
 if(!matches.length)frag.append(make('p','No matching card sets.'));results.replaceChildren(frag);
}
function renderCoverage(){
 if(!coverage||!ready)return;const groups=new Map(),state=api.read();for(const r of data){const g=groups.get(r.category)||{id:r.category,name:r.categoryName,group:r.group,pins:0,found:0};g.pins++;g.found+=Number(state[r.key]===true);groups.set(r.category,g);}
 const sets=api.cards()||[],unique=sets.reduce((n,s)=>n+s.mapped,0),cardPins=sets.reduce((n,s)=>n+s.pins,0),cardFound=sets.reduce((n,s)=>n+s.found,0),stats=make('div',undefined,'collection-stats');stats.append(tile('Published Map Pins',fmt(data.length),'Includes community and quest records'),tile('Map Categories',fmt(groups.size),'Current build'),tile('Card Identities',fmt(unique)+' / 480',fmt(cardPins)+' pickup locations'));
 const table=make('table',undefined,'collection-coverage-table'),head=make('thead'),tr=make('tr');for(const label of ['Collection','Mapped','In-Game Total','100% Target','Coverage'])tr.append(make('th',label));head.append(tr);table.append(head);const body=make('tbody');
 const entries=[['cards','Collectible Cards',480,15,'cards'],...expected];
 for(const [id,name,total,target,kind] of entries){
  const ids=id==='stunts'?['stunt-jumps','under-the-bridge','knife-flights','base-jumps']:[id],n=id==='cards'?unique:ids.reduce((sum,k)=>sum+(groups.get(k)?.pins||0),0);
  const row=make('tr');const nameCell=make('td');nameCell.append(link(name,id==='cards'?'#card-sets':id==='stunts'?'./guide-collectible-directory.html?category=stunts':mapLink(id),'collection-pin-link'));row.append(nameCell,make('td',fmt(n)),make('td',fmt(total)),make('td',target===null?'Optional':id==='cards'?target+' sets':fmt(target)));
  const status=kind==='reference'?'Different counting units':n===total?'Count matches':n<total?(total-n)+' below listed total':(n-total)+' extra locations';row.append(make('td',status));body.append(row);
 }table.append(body);const wrap=make('div',undefined,'guide-table-wrap');wrap.append(table);
 const auditPanel=make('div',undefined,'collection-audit');if(audit?.totals){const a=audit.totals;auditPanel.append(make('h3','Full Atlas Source Reconciliation'),make('p',fmt(audit.primaryRecords)+' primary records · '+fmt(a.sourceRecords)+' second-source records · '+fmt(a.matched)+' matches · '+fmt(a.additionalReports)+' additional reports. '+fmt(a.possibleDuplicates)+' possible alternates. These are not verified in-game totals.'));const detail=make('details');detail.append(make('summary','Review All '+Object.keys(audit.categories).length+' Source Category Families'));const at=make('table',undefined,'collection-coverage-table'),th=make('thead'),hr=make('tr');for(const label of ['Category','Source Records','Matched','Additional Reports','Possible Alternates'])hr.append(make('th',label));th.append(hr);at.append(th);const ab=make('tbody');for(const [id,row] of Object.entries(audit.categories)){const tr=make('tr');tr.append(make('td',title(id.replaceAll('-',' '))),make('td',fmt(row.sourceRecords||0)),make('td',fmt(row.matched||0)),make('td',fmt(row.additionalReports||0)),make('td',fmt(row.possibleDuplicates||0)));ab.append(tr);}at.append(ab);const aw=make('div',undefined,'guide-table-wrap');aw.append(at);detail.append(aw);auditPanel.append(detail,link('Explore Illegal Operations',mapLink('illegal-operations')));}const more=make('details',undefined,'collection-all-categories');more.append(make('summary','All '+groups.size+' Map Categories'));const list=make('div',undefined,'collection-all-grid');for(const g of [...groups.values()].sort((a,b)=>a.group.localeCompare(b.group)||a.name.localeCompare(b.name))){const e=link(title(g.name),mapLink(g.id),'collection-category-link');e.append(make('small',g.group),make('strong',fmt(g.found)+' / '+fmt(g.pins)+' pins'));list.append(e);}more.append(list);
 const wasOpen=coverage.querySelector('.collection-all-categories')?.open||false;more.open=wasOpen;coverage.replaceChildren(stats,auditPanel,wrap,make('p','Matching totals indicate numerical coverage, not independent verification of every coordinate. Different counting units and alternate pickups are not treated as missing items.','guide-source-note'),more);
}
async function start(){try{data=await api.load();if(coverage){try{const r=await fetch('./data/atlas/places.json');if(r.ok)audit=(await r.json()).coverageAudit||null;}catch{}}ready=true;renderBoard();renderCoverage();}catch{for(const root of [board,coverage])if(root){const retry=make('button','Retry Loading Map Data','guide-btn');retry.type='button';retry.onclick=start;root.replaceChildren(make('p','Map data unavailable. Your saved progress has not changed.'),retry);}}}
window.addEventListener('storage',e=>{if(e.key==='vc-leonida-atlas-found-v1'){renderBoard();renderCoverage();}});window.addEventListener('pageshow',()=>{renderBoard();renderCoverage();});start();
})();