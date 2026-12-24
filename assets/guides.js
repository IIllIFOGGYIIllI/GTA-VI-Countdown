/* Vice City Hub Guides v4.7: explicit, nonpersistent spoiler reveals and local completion tracker. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const locked=()=>document.documentElement.classList.contains('vc-strict-spoilers');
const notice=$('guides-spoiler-status');
const revealControls=[...document.querySelectorAll('[data-guide-reveal]')];
let revealPromise=null;
const getSpoilers=()=>{
 if(!revealPromise)revealPromise=fetch('./data/guides-spoilers.json?v=4.6.0',{cache:'no-store'})
  .then(r=>{if(!r.ok)throw Error('Spoiler guide unavailable');return r.json();})
  .then(data=>{if(!data||data.schema!==2||!data.entries)throw Error('Invalid guide data');return data.entries;})
  .catch(err=>{revealPromise=null;throw err;});
 return revealPromise;
};
function conceal(button){
 const panel=$(button.getAttribute('aria-controls'));
 if(!panel)return;
 window.VCHGuideSources?.clear(panel);panel.hidden=true;panel.replaceChildren();button.setAttribute('aria-expanded','false');
 button.textContent=button.dataset.defaultLabel||'Reveal Spoilers';
}
const warning=(text)=>{
 if(notice){notice.textContent=text;notice.hidden=false;}
};
function renderEntry(panel,entry){
 if(Array.isArray(entry.requirements)){window.ViceGuideTracker?.render(panel,entry);return;}
 const title=document.createElement('h3');title.textContent=entry.title;
 const alert=document.createElement('p');alert.className='guide-reveal-warning';alert.textContent=entry.warning;
 const list=document.createElement('ol');list.className='guide-steps';
 for(const value of entry.items||[]){const li=document.createElement('li');li.textContent=value;list.append(li);}
 const note=document.createElement('p');note.className='guide-source-note';note.textContent=entry.note||'';
 const link=document.createElement('a');link.textContent=entry.source.label+' ↗';link.href=entry.source.url;
 link.target='_blank';link.rel='noopener noreferrer';link.className='guide-source';
 panel.replaceChildren(title,alert,list,note);if(window.VCHGuideSources)window.VCHGuideSources.add(panel,entry.source);else{const credit=document.createElement('details');credit.className='source-credit';const summary=document.createElement('summary');summary.textContent='Sources & Licence';credit.append(summary,link);panel.append(credit);}
 if(Array.isArray(entry.links)){const nav=document.createElement('div');nav.className='guide-footer-links';for(const item of entry.links){if(!/^\.\/mission-ch[2-5]-\d{2}\.html$/.test(item.url))continue;const a=document.createElement('a');a.href=item.url;a.textContent=item.label+' ↗';nav.append(a);}panel.append(nav);}
}
for(const button of revealControls){
 button.dataset.defaultLabel=button.textContent.trim();
 button.setAttribute('aria-expanded','false');
 button.addEventListener('click',async()=>{
  const panel=$(button.getAttribute('aria-controls'));
  if(!panel)return;
  if(locked()){revealControls.forEach(conceal);warning('Strict Spoiler Lock is enabled. Change it in The App to reveal walkthrough details.');return;}
  if(button.getAttribute('aria-expanded')==='true'){conceal(button);return;}
  button.disabled=true;button.textContent='Loading Selected Guide…';
  try{
   const entries=await getSpoilers();
   if(locked()){conceal(button);warning('Strict Spoiler Lock is enabled.');return;}
   const entry=entries[button.dataset.guideReveal];
   if(!entry)throw Error('Entry not found');
   renderEntry(panel,entry);
   panel.hidden=false;button.setAttribute('aria-expanded','true');
   button.textContent='Hide Spoilers';
   if(notice)notice.hidden=true;
  }catch{conceal(button);warning('This walkthrough could not load. The spoiler-free guidance is still available.');}
  finally{button.disabled=false;}
 });
}
const onPreferences=()=>{
 if(locked()){
  for(const button of revealControls)conceal(button);
  if(notice&&revealControls.length)warning('Strict Spoiler Lock is active. Walkthrough reveals are disabled.');
 }else if(notice){notice.hidden=true;notice.textContent='';}
};
document.addEventListener('vice:preferences',onPreferences);
window.addEventListener('pageshow',onPreferences);
onPreferences();
/* Search public guide titles, descriptions and keywords only, never spoiler data. */
const search=$('guides-search'),category=$('guides-category'),sort=$('guides-sort'),cards=[...document.querySelectorAll('.guide-directory-card')],directoryStatus=$('guide-directory-status');
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9%]+/g,' ').trim();
const filter=()=>{
 const terms=normalize(search?.value||'').split(/\s+/).filter(Boolean),chosen=category?.value||'all';
 const ordered=sort?.value==='az'?[...cards].sort((a,b)=>a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent)):cards;
 let count=0;
 for(const card of ordered){
  const hay=normalize(card.textContent+' '+(card.dataset.guideKeywords||''));
  const match=terms.every(term=>hay.includes(term))&&(chosen==='all'||card.dataset.guideCategory===chosen);
  card.hidden=!match;if(match)count++;
  card.parentElement.append(card);
 }
 if(directoryStatus)directoryStatus.textContent=count+' guide'+(count===1?'':'s')+' available';
 if($('guides-empty'))$('guides-empty').hidden=count!==0;
};
search?.addEventListener('input',filter);category?.addEventListener('change',filter);sort?.addEventListener('change',filter);
$('guides-reset')?.addEventListener('click',()=>{search.value='';category.value='all';sort.value='default';filter();search.focus();});
if(cards.length)filter();
/* This is a manual planning checklist, not actual Rockstar save-game data. */
const progress=[...document.querySelectorAll('input[data-guide-check]')];
const progressLabel=$('guide-progress');
const key='vc-guide-planner-v1';
let saved=[];
try{const s=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(s))saved=s.filter(x=>typeof x==='string');}catch{}
const renderProgress=()=>{if(progressLabel)progressLabel.textContent=progress.filter(x=>x.checked).length+' / '+progress.length+' Planned Tasks';};
const saveProgress=()=>{
 try{localStorage.setItem(key,JSON.stringify(progress.filter(x=>x.checked).map(x=>x.dataset.guideCheck)));}
 catch{const msg=$('guide-save-status');if(msg)msg.textContent='Storage unavailable; selections may not persist.';}
 renderProgress();
};
for(const input of progress){input.checked=saved.includes(input.dataset.guideCheck);input.addEventListener('change',saveProgress);}
$('guide-reset')?.addEventListener('click',()=>{for(const input of progress)input.checked=false;try{localStorage.removeItem(key);}catch{}renderProgress();});
if(progress.length)renderProgress();
/* Manual numeric 100% targets. Never claims to read console game-save data. */
const targetInputs=[...document.querySelectorAll('input[data-guide-target]')];
const targetStatus=$('guide-target-status');
const targetKey='vc-guide-targets-v1';
let targetSaved={};
try{
 const parsed=JSON.parse(localStorage.getItem(targetKey)||'{}');
 if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))targetSaved=parsed;
}catch{}
const normalise=(input,value)=>{
 const goal=Number(input.dataset.goal);
 const n=Number(value);
 return Number.isFinite(n)?Math.min(goal,Math.max(0,Math.floor(n))):0;
};
const renderTargets=()=>{
 let done=0;
 for(const input of targetInputs){
  const goal=Number(input.dataset.goal),manual=normalise(input,input.value),id=input.dataset.guideTarget,linked=window.VCHMapProgress?.supported(id),count=linked?window.VCHMapProgress.effective(id,manual,goal):manual;if(linked){let hint=input.closest('.guide-target')?.querySelector('.vch-linked-count');if(!hint){hint=document.createElement('small');hint.className='vch-linked-count';input.closest('.guide-target')?.append(hint);}if(hint)hint.textContent=window.VCHMapProgress.hint(id)+' Effective: '+count+' / '+goal;}
  const bar=input.closest('.guide-target')?.querySelector('progress');
  if(bar)bar.value=count;
  input.setAttribute('aria-valuetext',count+' of '+goal);
  if(count===goal)done++;
 }
 if(targetStatus)targetStatus.textContent=done+' of '+targetInputs.length+' goals reached · saved on this device only';
};
if(targetInputs.length){
 if(window.VCHMapProgress){window.VCHMapProgress.load().then(renderTargets).catch(renderTargets);window.addEventListener('storage',e=>{if(e.key==='vc-leonida-atlas-found-v1')renderTargets();});}
 for(const input of targetInputs){
  input.value=String(normalise(input,targetSaved[input.dataset.guideTarget]??0));
  input.addEventListener('input',()=>{
   const values={};
   for(const field of targetInputs)values[field.dataset.guideTarget]=normalise(field,field.value);
   try{localStorage.setItem(targetKey,JSON.stringify(values));}
   catch{if(targetStatus)targetStatus.textContent='Browser storage unavailable; progress may not persist';}
   renderTargets();
  });
  input.addEventListener('change',()=>{
   input.value=String(normalise(input,input.value));renderTargets();
  });
 }
 $('guide-target-reset')?.addEventListener('click',()=>{
  for(const input of targetInputs)input.value='0';
  try{localStorage.removeItem(targetKey);}catch{}
  renderTargets();
 });
 renderTargets();
}
})();