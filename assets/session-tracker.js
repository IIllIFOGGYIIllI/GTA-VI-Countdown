/* Optional, browser-local session tracker. Never writes game progression. */
(()=>{
'use strict';
const KEY='vch-play-session-v1',MAP='vc-leonida-atlas-found-v1',TROPHIES='vc-knowledge-progress-v1';
const labels={'waink-scans':'WAiNK Scans','ahol-street-art':'AHOL Street Art','murals':'1010 Murals','underwater':'Underwater Discoveries','cocaine-flamingos':'Cocaine Flamingos','basketball':'Basketball Hoops','stunt-jumps':'Stunt Jumps','under-the-bridge':'Under the Bridges','knife-flights':'Knife Flights','base-jumps':'BASE Jumps'};
const norm=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
function snapshot(rows,marks,trophies){
 const unique=new Map();
 for(const r of rows){if(marks[r.key]!==true||r.communityCandidate)continue;
  const card=String(r.category).startsWith('cards-'),id=card?'card:'+r.category+':'+norm(r.name):'pin:'+r.key;
  unique.set(id,{id,label:card?'Collectible Cards':labels[r.category]||String(r.categoryName||'Other Locations')});
 }
 return {items:[...unique.values()],trophies:Object.keys(trophies||{}).filter(k=>trophies[k]===true).sort()};
}
function delta(base,current){
 const old=new Set(base.items.map(x=>x.id)),trophies=new Set(base.trophies),counts=new Map();
 const items=current.items.filter(x=>!old.has(x.id));
 for(const item of items)counts.set(item.label,(counts.get(item.label)||0)+1);
 return {locations:items.length,trophies:current.trophies.filter(x=>!trophies.has(x)).length,trophyStart:base.trophies.length,trophyNow:current.trophies.length,groups:[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
}
window.VCHSessionMath=Object.freeze({snapshot,delta});
const root=document.getElementById('stream-session');if(!root)return;
const api=window.VCHMapProgress;if(!api)return;
const $=id=>document.getElementById(id),make=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
function read(){const raw=localStorage.getItem(KEY);if(!raw)return {active:null,history:[]};const data=JSON.parse(raw);if(!data||!Array.isArray(data.history)||data.active&&(!Array.isArray(data.active.base?.items)||!Array.isArray(data.active.base?.trophies)))throw Error('Invalid session record');return data;}
function current(){return snapshot(rows,api.read(),JSON.parse(localStorage.getItem(TROPHIES)||'{}')?.trophies||{});}
let rows=[],ready=false,busy=false;
const duration=ms=>{const s=Math.max(0,Math.floor(ms/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');};
const date=ms=>new Intl.DateTimeFormat('en-AU',{dateStyle:'medium',timeStyle:'short'}).format(ms);
function paint(){
 if(!ready)return;
 try{
  const state=read(),active=state.active,last=state.history[0],result=active?delta(active.base,current()):last?.result;
  $('session-start').hidden=!!active;$('session-end').hidden=!active;$('session-start').disabled=busy;$('session-end').disabled=busy;
  $('session-state').textContent=active?'Session active · Started '+date(active.started):last?'Last session · '+date(last.ended):'No active session';
  $('session-duration').textContent=active?duration(Date.now()-active.started):last?duration(last.ended-last.started):'00:00:00';
  $('session-locations').textContent=result?'+'+result.locations:'0';$('session-trophies').textContent=result?'+'+result.trophies:'0';
  $('session-trophy-total').textContent=result?result.trophyStart+' → '+result.trophyNow+' / 55 trophies':'Changes to your trophy checklist';
  $('session-groups').replaceChildren(...(result?.groups||[]).map(([name,n])=>{const row=make('li','');row.append(make('span',name),make('strong','+'+n));return row;}));
  $('session-groups').hidden=!result?.groups?.length;
  $('session-history').hidden=!state.history.length;
  $('session-history-list').replaceChildren(...state.history.map(h=>{const li=make('li','');li.append(make('strong',date(h.ended)),make('span',duration(h.ended-h.started)+' · '+h.result.locations+' locations · '+h.result.trophies+' trophies'));return li;}));
 }catch{$('session-status').textContent='Session data could not be read. Your game progress is unchanged.';$('session-start').disabled=true;$('session-end').disabled=true;}
}
function change(start){
 if(!ready||busy)return;busy=true;
 try{
  const state=read();if(start&&!state.active){state.active={started:Date.now(),base:current()};}
  else if(!start&&state.active){state.history=[{started:state.active.started,ended:Date.now(),result:delta(state.active.base,current())},...state.history].slice(0,10);state.active=null;}
  localStorage.setItem(KEY,JSON.stringify(state));$('session-status').textContent=start?'Session started. Your existing game progress is preserved.':'Session saved. Your game progress is unchanged.';
 }catch{$('session-status').textContent='Unable to save session. Your game progress is unchanged.';}
 finally{busy=false;paint();}
}
$('session-start').addEventListener('click',()=>change(true));$('session-end').addEventListener('click',()=>change(false));
async function load(){try{rows=await api.load();if(!rows.length)throw Error('Empty dataset');ready=true;$('session-status').textContent='';$('session-retry').hidden=true;paint();}catch{$('session-status').textContent='Map data unavailable. Session tracking is temporarily unavailable.';$('session-retry').hidden=false;}}
$('session-retry').addEventListener('click',load);
window.addEventListener('storage',e=>{if(!e.key||[KEY,MAP,TROPHIES].includes(e.key))paint();});window.addEventListener('pageshow',paint);window.addEventListener('focus',paint);setInterval(paint,1000);load();
})();