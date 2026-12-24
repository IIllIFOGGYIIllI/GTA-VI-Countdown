/* Vice City Hub v4.6 — shared navigation, preferences and PWA lifecycle. */
(()=>{
 'use strict';
 const page=document.body.dataset.page||'home';
 const companion=page==='login'||page==='home'||page==='app'||page==='news'||page==='patch-notes'||page==='field-guide'||page==='guides'||page==='player-hub'||page.startsWith('guide-')||page.startsWith('mission-');
 if(companion){window.VCHMapActivity=(r,action,found)=>{if(!r||typeof r.key!=='string')return;const key='vc-leonida-atlas-activity-v1';try{const data=JSON.parse(localStorage.getItem(key)||'{}')||{},at=Date.now();data.last={key:r.key,at};if(action==='mark'){const events={...(data.events||{}),[r.key]:{key:r.key,name:String(r.name||'Map Location').slice(0,150),at,found:found===true}};data.events=Object.fromEntries(Object.entries(events).sort((a,b)=>(b[1]?.at||0)-(a[1]?.at||0)).slice(0,30));}localStorage.setItem(key,JSON.stringify(data));window.dispatchEvent(new StorageEvent('storage',{key,newValue:JSON.stringify(data)}));}catch{}};const css=document.createElement('link');css.rel='stylesheet';css.href='./assets/cloud-account.css?v=6.7.1';document.head.append(css);import('./cloud-sync.mjs?v=6.7.1').catch(()=>{document.querySelectorAll('[data-cloud-status],#cloud-status').forEach(e=>e.textContent='Cloud Service Unavailable — Local Progress Still Works');});document.body.classList.add('vc-companion');const style=document.createElement('link');style.rel='stylesheet';style.href='./assets/companion-theme.css?v=5.3.0';document.head.append(style);}
 if(page==='leonida-map'){location.replace('./guide-collectible-map.html'+location.search);return;}
 const map={home:'./index.html',archive:'./countdown-archive.html','launch-info':'./launch-info.html','after-launch':'./player-hub.html','player-hub':'./player-hub.html','launch-kit':'./launch-kit.html',news:'./news.html','patch-notes':'./patch-notes.html',history:'./vice-city-history.html',
  'leonida-files':'./leonida-files.html','leonida-map':'./leonida-map.html','story-journal':'./story-journal.html',media:'./media.html',app:'./app.html',guides:'./guides.html','guide-beginners':'./guides.html','guide-money-police':'./guides.html','guide-missions':'./guides.html','guide-completion':'./guides.html','guide-exploration':'./guides.html','guide-controls':'./guides.html','guide-chapter-2':'./guides.html','guide-chapter-3':'./guides.html','guide-chapter-4':'./guides.html','guide-chapter-5':'./guides.html','guide-trophies':'./guides.html','guide-collectibles':'./guides.html','guide-choices':'./guides.html'};
 const config={
  news:{selector:'.news-tools [data-filter]',values:['all','launch','preload','updates'],attr:'filter'},
  media:{selector:'#gallery-filters [data-category]',values:['All','Vice City','Characters','Leonida Keys','Port Gellhorn','Grassrivers','Ambrosia','Mount Kalaga'],attr:'category'},
  'leonida-files':{selector:'#guide-filters [data-guide-filter]',values:['all','story','characters','places','world'],attr:'guideFilter'}
 }[page];
 const updatePrefs=()=>{
  let prefs={};try{prefs=JSON.parse(localStorage.getItem('vice-launch-preferences-v1')||'{}')||{};}catch{}
  document.documentElement.classList.toggle('vc-strict-spoilers',prefs.strict===true);
  document.documentElement.classList.toggle('vc-low-motion',prefs.motion===true);
  document.dispatchEvent(new Event('vice:preferences'));
 };
 updatePrefs();
 window.addEventListener('storage',e=>{if(e.key==='vice-launch-preferences-v1')updatePrefs();});
 window.addEventListener('pageshow',updatePrefs);
 const navItems=[["./index.html","Home","home"],["./guide-collectible-map.html","Map","guide-collectible-map"],["./guide-progress.html","Progress","guide-progress"],["./field-guide.html","Guides","field-guide"],["./news.html","News","news"],["./patch-notes.html","Patch Notes","patch-notes"],["./login.html","Account","login"],["./app.html","Settings","app"]];
 const desktopMarkup="<a href=\"./index.html\">Home</a><a href=\"./guide-collectible-map.html\">Map</a><a href=\"./guide-progress.html\">Progress</a><a href=\"./field-guide.html\">Guides</a><a href=\"./news.html\">News</a><a href=\"./patch-notes.html\">Patch Notes</a><a href=\"./app.html\">Settings</a>";
 const mobileMarkup="<a href=\"./index.html\" class=\"mobile-tab-link\" data-section=\"home\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 10 12 3l9 7M5 9v12h14V9M9 21v-7h6v7\"/></svg><span>Home</span></a><a href=\"./guide-collectible-map.html\" class=\"mobile-tab-link\" data-section=\"guide-collectible-map\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14\"/></svg><span>Map</span></a><a href=\"./guide-progress.html\" class=\"mobile-tab-link\" data-section=\"guide-progress\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 4h16v16H4zM8 10l2 2 5-5M8 16h8\"/></svg><span>Progress</span></a><a href=\"./field-guide.html\" class=\"mobile-tab-link\" data-section=\"field-guide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 4h7v16H4zM13 4h7v16h-7z\"/></svg><span>Guides</span></a><a href=\"./news.html\" class=\"mobile-tab-link\" data-section=\"news\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 5h14v14H5zM8 9h8M8 12h8M8 15h5\"/></svg><span>News</span></a>";
 const activePage=page==='guide-collectible-map'?'guide-collectible-map':page==='guide-progress'||page==='player-hub'?'guide-progress':page==='news'||page==='patch-notes'||page==='app'||page==='home'||page==='login'?page:page.startsWith('guide')||page.startsWith('mission')||page==='field-guide'||page==='guides'?'field-guide':'home';
 const mainTarget=navItems.find(item=>item[2]===activePage)?.[0]||'./index.html';
 document.querySelectorAll('.desktop-nav,.site-pages-menu nav').forEach(el=>{el.innerHTML=desktopMarkup.replace('<a href="./index.html">Home</a>','').replace('<a href="./guide-collectible-map.html">Map</a>','<a href="./guide-collectible-map.html">Map</a><a href="./index.html">Home</a>').replace('<a href="./app.html">Settings</a>','<a href="./login.html">Account</a><a href="./app.html">Settings</a>');});
 document.querySelectorAll('.mobile-tabbar').forEach(el=>{el.innerHTML=mobileMarkup;const account=el.querySelector('[data-section="news"]');if(account){account.href='./login.html';account.dataset.section='login';account.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Account</span>'; }const map=el.querySelector('[data-section="guide-collectible-map"]');if(map)el.prepend(map);});
 document.querySelectorAll('a[href]').forEach(a=>{try{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&u.pathname.endsWith('/leonida-map.html'))a.href='./guide-collectible-map.html'+u.search;}catch{}});
 const cta=document.querySelector('.nav-cta');if(companion&&cta){cta.href='./login.html';cta.textContent='Sign In';cta.setAttribute('data-account-link','');}
 if(companion){const brand=document.querySelector('.brand');if(brand){brand.innerHTML="<span class=\"vch-wordmark\" aria-hidden=\"true\"><span class=\"vch-script\">Vice City</span><span class=\"vch-hub\">HUB</span></span>";brand.setAttribute('aria-label','Vice City Hub home');}document.querySelectorAll('.footer-bottom span:first-child').forEach(el=>{if(el.textContent.includes('Vice City Hub'))el.innerHTML='© <span id="current-year">2026</span> Vice City Hub · v7.0.1 · Unofficial fan project.';});}
 document.querySelectorAll('.desktop-nav a,.site-pages-menu a,.mobile-tabbar a').forEach(link=>{
  const active=new URL(link.getAttribute('href'),location.href).pathname===new URL(mainTarget,location.href).pathname;
  link.classList.toggle('is-active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 });
 if(companion){const style=document.createElement('link');style.rel='stylesheet';style.href='./assets/player-dashboard.css?v=6.4.0';document.head.append(style);const button=document.createElement('button');button.type='button';button.className='vch-global-search-button';button.setAttribute('data-global-search','');button.setAttribute('aria-label','Search Vice City Hub');button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';document.querySelector('.nav-wrap')?.insertBefore(button,document.querySelector('.nav-cta'));const script=document.createElement('script');script.src='./assets/player-dashboard.js?v=7.0.1';script.async=true;document.body.append(script);const pc=document.createElement('link');pc.rel='stylesheet';pc.href='./assets/acquisition-planner.css?v=6.5.2';document.head.append(pc);const ps=document.createElement('script');ps.src='./assets/acquisition-planner.js?v=6.5.2';ps.async=true;document.body.append(ps);if(document.querySelector('[data-garage-tracker],[data-playthrough]')){const cl=document.createElement('link');cl.rel='stylesheet';cl.href='./assets/playthrough-planner.css?v=6.6.0';document.head.append(cl);const pl=document.createElement('script');pl.src='./assets/playthrough-planner.js?v=6.6.0';document.body.append(pl);}}
 if(companion){document.body.classList.add('vch-polished');const polish=document.createElement('link');polish.rel='stylesheet';polish.href='./assets/interface-polish.css?v=7.0.1';document.head.append(polish);}
 const menu=document.querySelector('.site-pages-menu');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary')?.focus();}});
 document.addEventListener('click',e=>{if(menu?.open&&!menu.contains(e.target))menu.open=false;});
 const getCategory=()=>new URL(location.href).searchParams.get('category')||'all';
 // Never reload a visitor's final countdown or live celebration because a
 // newer PWA shell arrived in the background. The next navigation picks it up.
 const isLaunchProtected=()=>{
  if(document.body.classList.contains('vc-cinema-open'))return true;
  const state=window.ViceCountdown?.getState?.();
  if(!state||!Number.isFinite(state.release))return false;
  const msUntilRelease=state.release-Date.now();
  return msUntilRelease<=120000&&msUntilRelease>=-300000;
 };
 window.VicePageRouter=Object.freeze({page,getCategory,isLaunchProtected});
 const applyFilter=()=>{
  if(!config||page==='leonida-files')return; // Leonida is revealed only on deliberate opt-in.
  const category=getCategory();
  if(!config.values.includes(category))return;
  const target=[...document.querySelectorAll(config.selector)].find(b=>b.dataset[config.attr]===category);
  target?.click();
 };
 if(config){
  document.addEventListener('DOMContentLoaded',applyFilter,{once:true});
  const panel=document.querySelector(page==='news'?'.news-tools':page==='media'?'#gallery-filters':'#guide-filters');
  panel?.addEventListener('click',event=>{
   const button=event.target.closest('[data-'+config.attr.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+']');
   if(!button)return;
   const next=button.dataset[config.attr];if(!config.values.includes(next))return;
   const url=new URL(location.href);
   if(next==='all'||next==='All')url.searchParams.delete('category');
   else url.searchParams.set('category',next);
   history.replaceState({},'',url);
  });
  window.addEventListener('popstate',applyFilter);
 }
 // Keep update detection available on every page; installing SW never opens media.
 if('serviceWorker' in navigator){
  let hadController=Boolean(navigator.serviceWorker.controller),reloading=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(reloading)return;
   if(isLaunchProtected())return;
   if(!hadController){hadController=true;return;}
   try{
    // Rate-limit navigation refresh, not the entire version lifetime:
    // multiple future updates must each be allowed to refresh once.
    const key='vice-city-last-controller-reload';
    const recent=Number(sessionStorage.getItem(key)||0);
    if(Date.now()-recent<10000)return;
    sessionStorage.setItem(key,String(Date.now()));
   }catch{}
   reloading=true;location.reload();
  });
  window.addEventListener('load',async()=>{
   try{
    const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
    let last=0;
    const check=()=>{if(isLaunchProtected()||Date.now()-last<60000)return;last=Date.now();reg.update().catch(()=>{});};
    check();window.addEventListener('focus',check);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
    const button=document.getElementById('check-updates');
    if(button)button.addEventListener('click',async()=>{
     button.disabled=true;button.textContent='Checking for Updates…';
     try{
      await reg.update();
      const waiting=reg.waiting;
      if(waiting){
       const approved=window.confirm('A website update is ready. Apply it now?');
       if(approved)waiting.postMessage({type:'SKIP_WAITING'});
       else button.textContent='Update Ready — Apply Later';
      }else{
       button.textContent='Update Check Complete';
       setTimeout(()=>{button.textContent='Refresh to Latest Version';},2600);
      }
     }catch{button.textContent='Check Failed — Try Again';}
     finally{button.disabled=false;}
    });
   }catch{}
  });
 }


 /* One source disclosure per guide section. Keep independently relevant citations
    and remove reveal-only references when their corresponding panel closes. */
 if(page.startsWith('guide')||page.startsWith('mission')){
 const seen=new Set();
 const scopeOf=el=>el.closest('article,.guide-target-panel')||el.closest('section')||el.closest('main');
 const canonical=value=>{try{const u=new URL(value,location.href);return u.hostname.toLowerCase().replace(/^www\./,'')+u.pathname.replace(/\/+$/,'')+u.search+u.hash;}catch{return String(value);}};
 const credits=new WeakMap();
 const createCredit=(scope)=>{const credit=document.createElement('details');credit.className='source-credit';const summary=document.createElement('summary');summary.textContent='Sources & Licence';const links=document.createElement('div');links.className='source-credit-links';credit.append(summary,links);scope.append(credit);return {credit,links,staticKeys:new Set(),dynamic:new Map()};};
 function sectionCredit(scope){let record=credits.get(scope);if(!record){record=createCredit(scope);credits.set(scope,record);}return record;}
 function updateCredit(record){
  const unique=new Set(record.staticKeys);for(const node of record.links.querySelectorAll('[data-reveal-source]'))node.remove();
  for(const sources of record.dynamic.values())for(const source of sources){const key=canonical(source.url);if(unique.has(key))continue;unique.add(key);const a=document.createElement('a');a.href=source.url;a.textContent=source.label+' ↗';a.target='_blank';a.rel='noopener noreferrer';a.className='guide-source';a.dataset.revealSource='';record.links.append(a);}
  record.credit.hidden=!record.links.children.length;
 }
 window.VCHGuideSources=Object.freeze({
  add(panel,source){if(!source?.url||!source.label)return;const scope=scopeOf(panel);if(!scope)return;const record=sectionCredit(scope);record.dynamic.set(panel,[source]);updateCredit(record);},
  clear(panel){const scope=scopeOf(panel);const record=scope&&credits.get(scope);if(record){record.dynamic.delete(panel);updateCredit(record);}}
 });
 document.querySelectorAll('main a[href^="https://"]').forEach(a=>{
  if(a.closest('.source-credit'))return;
  const u=new URL(a.href);if(!/(?:^|\.)(powerpyx\.com|gtabase\.com|gta\.guide|openleonida\.com|pcgamer\.com|fbritoferreira\.github\.io)$/i.test(u.hostname))return;
  const scope=scopeOf(a);if(!scope)return;
  const record=sectionCredit(scope),key=canonical(a.href);
  const parent=a.parentElement;
  const inline=['P','SPAN','LI','STRONG','EM'].includes(parent.tagName);
  if(inline){const anchor=document.createElement('span');anchor.textContent=a.textContent.replace(/\s*↗\s*$/,'');a.replaceWith(anchor);}
  if(!record.staticKeys.has(key)){record.staticKeys.add(key);record.links.append(a);}else a.remove();
  updateCredit(record);
  const s=u.pathname.toLowerCase();let dest='./guide-knowledge.html',label='Browse Knowledge Base';
  if(/troph|achievement|platinum/.test(s)){dest='./guide-all-trophies.html';label='Browse All Trophies';}
  else if(/vehicle|car-list/.test(s)){dest='./guide-vehicles.html';label='Browse Vehicle Catalogue';}
  else if(/weapon|gun-list/.test(s)){dest='./guide-weapons.html';label='Browse Weapon Catalogue';}
  else if(/100-completion|100-percent|completion-checklist/.test(s)){dest='./guide-requirements.html';label='Browse All Completion Requirements';}
  else if(/collectib|map|stunt|flamingo|waink/.test(s)){dest='./guide-collectible-directory.html';label='Browse Collectible Locations';}
  else if(/endings|choices|consequences/.test(s)){dest='./guide-choices.html';label='Read Story Choices Guide';}
  else if(/mission|walkthrough/.test(s)){dest='./guide-mission-objectives.html';label='Browse Mission Objectives';}
  if(!seen.has(dest)&&new URL(dest,location.href).pathname!==location.pathname){const local=document.createElement('a');local.href=dest;local.textContent=label+' ↗';local.className='local-reference-link';record.credit.before(local);seen.add(dest);}
 });
 document.querySelectorAll('main .guide-source-note').forEach(p=>{if(p.querySelector('a[href^="https://creativecommons.org"]')&&!p.closest('details')){const scope=scopeOf(p);if(!scope)return;const record=sectionCredit(scope);record.links.append(p);updateCredit(record);}});
 }

 document.querySelector('#current-year')?.replaceChildren(String(new Date().getFullYear()));
})();
