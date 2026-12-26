/* Vice City Hub v4.6 — shared navigation, preferences and PWA lifecycle. */
(()=>{
 'use strict';
 const page=document.body.dataset.page||'home';

 /* Shared map identity and derived progress. Manual game totals remain independent
    of location flags; an exact mapped record has one canonical completion value. */
 const mapStore='vc-leonida-atlas-found-v1';
 const rawMapRead=()=>{try{const x=JSON.parse(localStorage.getItem(mapStore)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}catch{return {};}};
 const mapNotify=()=>window.dispatchEvent(new StorageEvent('storage',{key:mapStore,newValue:JSON.stringify(rawMapRead())}));
 const mapWrite=(id,value)=>{if(typeof id!=='string'||!id||['__proto__','constructor','prototype'].includes(id))throw Error('Invalid location');const state=rawMapRead();for(const key of cardAliases.get(id)||operationAliases.get(id)||[id])state[key]=value===true;localStorage.setItem(mapStore,JSON.stringify(state));mapNotify();return mapRead();};
 const mapGroups={operations:['illegal-operations','criminal-compounds'],waink:['waink-scans'],underwater:['underwater'],flamingos:['cocaine-flamingos'],hoops:['basketball'],stunts:['stunt-jumps','under-the-bridge','knife-flights','base-jumps']};
 const reqGroups={r03:'operations',r14:'cards',r15:'waink',r16:'underwater',r19:'flamingos',r28:'hoops',r30:'stunts'};
 const cardTargets=Object.freeze({'cards-jack-of-hearts':36,'cards-nine1nine':36,'cards-delights':18,'cards-hooker':24,'cards-ratface':36,'cards-eduni':36,'cards-amhero':36,'cards-bywrestling':12,'cards-clubfutbol':30,'cards-flamingos':24,'cards-manatees':24,'cards-narcos':24,'cards-penetrators':24,'cards-swingers':24,'cards-wrath':24,'cards-corkers':24,'cards-panic':24,'cards-pounders':24});
 let mapRows=null,mapLoading=null,mapIndex=null,cardAliases=new Map(),cardSets=[],operationAliases=new Map();
 function cardIdentity(r){return String(r.name||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();}
 function buildCards(rows){
  cardAliases=new Map();const sets=new Map();
  for(const r of rows){if(!Object.hasOwn(cardTargets,r.category)||!cardIdentity(r))continue;let set=sets.get(r.category);if(!set){set={id:r.category,name:r.categoryName,target:cardTargets[r.category],cards:new Map()};sets.set(r.category,set);}const identity=cardIdentity(r);if(!set.cards.has(identity))set.cards.set(identity,[]);set.cards.get(identity).push(r);}
  cardSets=Object.keys(cardTargets).map(id=>sets.get(id)||{id,name:id.replace(/^cards-/,'').replaceAll('-',' '),target:cardTargets[id],cards:new Map()});
  for(const set of cardSets)for(const copies of set.cards.values()){const keys=copies.map(r=>r.key);for(const key of keys)cardAliases.set(key,keys);}
 }
 function buildOperationAliases(rows){operationAliases=new Map();const canonical=new Map(rows.filter(r=>(r.operationRequired===false||r.operationRequired===true&&Number.isInteger(r.operationNumber)&&r.operationNumber>=1&&r.operationNumber<=39)).map(r=>[r.key,[r.key]]));for(const r of rows){if(r.communityCandidate&&canonical.has(r.operationAliasFor))canonical.get(r.operationAliasFor).push(r.key);}for(const keys of canonical.values())if(keys.length>1)for(const key of keys)operationAliases.set(key,keys);}
 function mapRead(){const state=rawMapRead();for(const keys of new Set(operationAliases.values()))if(keys.some(k=>state[k]===true))for(const k of keys)state[k]=true;for(const set of cardSets)for(const copies of set.cards.values()){if(copies.some(r=>state[r.key]===true))for(const r of copies)state[r.key]=true;}return state;}
 function cardProgress(){if(!mapRows)return null;const state=rawMapRead();return cardSets.map(set=>{const cards=[...set.cards.values()].map(copies=>({name:copies[0].name,copies,found:copies.some(r=>state[r.key]===true)}));const found=cards.filter(c=>c.found).length;return {id:set.id,name:set.name,target:set.target,mapped:cards.length,pins:cards.reduce((n,c)=>n+c.copies.length,0),found,complete:cards.length===set.target&&found===set.target,cards};});}

 const normMap=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const coordinate=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)?x+','+y:null;
 const number=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))?Number(v):null;
 function buildMapIndex(rows){mapRows=rows;buildCards(rows);buildOperationAliases(rows);mapIndex=new Map();for(const row of rows){const xy=coordinate(row.x,row.y);if(!xy)continue;const name=normMap(row.name),key=xy+'|'+name;const list=mapIndex.get(key)||[];list.push(row);mapIndex.set(key,list);}return rows;}
 async function loadMapProgress(){if(mapRows)return mapRows;if(!mapLoading)mapLoading=fetch('./data/atlas/places.json').then(r=>{if(!r.ok)throw Error('Map unavailable');return r.json();}).then(d=>{if(d.schema!==1||!Array.isArray(d.items))throw Error('Invalid map');return buildMapIndex(window.VCHNoFlushers?.merge(d.items)||d.items);}).finally(()=>{mapLoading=null;});return mapLoading;}
 function matchingMapRecord(record){if(!mapRows||!mapIndex)return null;const fields=record.fields||{};const name=normMap(record.name);const typeNames=new Set([record.group,fields.category,fields.categoryName,fields.group,fields.type,fields.kind].map(normMap).filter(Boolean));for(const source of [fields,fields.coordinates,fields.coords,fields.position,fields.location,fields.map_coordinates,fields.mapCoordinates]){if(!source||typeof source!=='object'||Array.isArray(source))continue;const x=number(source.x??source.map_x??source.mapX),y=number(source.y??source.map_y??source.mapY);if(x===null||y===null)continue;const candidates=(mapIndex.get(coordinate(x,y)+'|'+name)||[]).filter(r=>[r.category,r.categoryName,r.group].some(v=>typeNames.has(normMap(v))));if(candidates.length===1)return candidates[0];}return null;}
 function mapCount(group){if(group==='cards'){const sets=cardProgress();return sets?sets.filter(s=>s.complete).length:null;}if(!mapRows||!mapGroups[group])return null;const found=mapRead(),unique=new Set();if(group==='operations'){for(const r of mapRows)if(r.operationRequired===true&&Number.isInteger(r.operationNumber)&&r.operationNumber>=1&&r.operationNumber<=39&&found[r.key]===true)unique.add(r.operationNumber);return unique.size;}for(const r of mapRows){if(found[r.key]===true&&mapGroups[group].includes(r.category))unique.add(r.category+'|'+(coordinate(r.x,r.y)||r.key));}return unique.size;}
 const mappedGroup=id=>reqGroups[id]||id;
 function mapEffective(id,manual,target){const n=mapCount(mappedGroup(id));return Math.min(target,Math.max(0,Number(manual)||0,n??0));}
 function mapHint(id){const group=mappedGroup(id);const n=mapCount(group);return n===null?'Map progress unavailable or loading.':n+(group==='cards'?' completed card '+(n===1?'set':'sets'):group==='operations'?' marked required '+(n===1?'operation':'operations'):' marked map '+(n===1?'location':'locations'))+' · Manual totals are retained.';}
 const mapLink=id=>{const group=mappedGroup(id);if(group==='cards')return './guide-collection-sets.html#card-sets';if(group==='operations')return './guide-collectible-map.html?category=illegal-operations';return mapGroups[group]?.length===1?'./guide-collectible-map.html?category='+encodeURIComponent(mapGroups[group][0]):'./guide-collectible-directory.html?category='+encodeURIComponent(group);};
 const atlasCategoryMatch=(r,id)=>{if(!id)return true;if(id==='illegal-operations'&&r.operationListed===false)return false;return r.category===id||(id==='illegal-operations'&&(r.category==='criminal-compounds'||r.comparisonCategory==='illegal-operations'))||(r.communityCandidate&&(r.comparisonCategory===id||r.comparisonCategories?.includes(id)));};
 window.VCHAtlasCategoryMatch=atlasCategoryMatch;
 window.VCHMapProgress=Object.freeze({read:mapRead,mark:mapWrite,notify:mapNotify,load:loadMapProgress,register:buildMapIndex,match:matchingMapRecord,count:mapCount,effective:mapEffective,hint:mapHint,link:mapLink,group:mappedGroup,cards:cardProgress,supported:id=>mappedGroup(id)==='cards'||Object.hasOwn(mapGroups,mappedGroup(id))});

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
 const activePage=page==='guide-collectible-map'?'guide-collectible-map':['guide-progress','player-hub','guide-session','guide-wishlist','guide-garages','guide-playthrough','guide-map-progress','guide-map-coverage','guide-verification','guide-collection-targets','guide-backups'].includes(page)?'guide-progress':page==='news'||page==='patch-notes'||page==='app'||page==='home'||page==='login'?page:page.startsWith('guide')||page.startsWith('mission')||page==='field-guide'||page==='guides'?'field-guide':'home';
 const mainTarget=navItems.find(item=>item[2]===activePage)?.[0]||'./index.html';
 document.querySelectorAll('.desktop-nav,.site-pages-menu nav').forEach(el=>{el.innerHTML=desktopMarkup.replace('<a href="./index.html">Home</a>','').replace('<a href="./guide-collectible-map.html">Map</a>','<a href="./guide-collectible-map.html">Map</a><a href="./index.html">Home</a>').replace('<a href="./app.html">Settings</a>','<a href="./login.html">Account</a><a href="./app.html">Settings</a>');});
 document.querySelectorAll('.mobile-tabbar').forEach(el=>{el.innerHTML=mobileMarkup;const account=el.querySelector('[data-section="news"]');if(account){account.href='./login.html';account.dataset.section='login';account.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Account</span>'; }const map=el.querySelector('[data-section="guide-collectible-map"]');if(map)el.prepend(map);});
 document.querySelectorAll('a[href]').forEach(a=>{try{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&u.pathname.endsWith('/leonida-map.html'))a.href='./guide-collectible-map.html'+u.search;}catch{}});
 const cta=document.querySelector('.nav-cta');if(companion&&cta){cta.href='./login.html';cta.textContent='Sign In';cta.setAttribute('data-account-link','');}
 if(companion){const version=document.querySelector('meta[name="app-version"]');if(version)version.content='0.1.1';const brand=document.querySelector('.brand');if(brand){brand.innerHTML="<span class=\"vch-wordmark\" aria-hidden=\"true\"><span class=\"vch-script\">Vice City</span><span class=\"vch-hub\">HUB</span></span>";brand.setAttribute('aria-label','Vice City Hub home');}document.querySelectorAll('.footer-bottom span:first-child').forEach(el=>{if(el.textContent.includes('Vice City Hub'))el.innerHTML='© <span id="current-year">2026</span> Vice City Hub · v0.1.1 · Unofficial fan project.';});}
 document.querySelectorAll('.desktop-nav a,.site-pages-menu a,.mobile-tabbar a').forEach(link=>{
  const active=new URL(link.getAttribute('href'),location.href).pathname===new URL(mainTarget,location.href).pathname;
  link.classList.toggle('is-active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 });
 if(companion){const style=document.createElement('link');style.rel='stylesheet';style.href='./assets/player-dashboard.css?v=6.4.0';document.head.append(style);const button=document.createElement('button');button.type='button';button.className='vch-global-search-button';button.setAttribute('data-global-search','');button.setAttribute('aria-label','Search Vice City Hub');button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';document.querySelector('.nav-wrap')?.insertBefore(button,document.querySelector('.nav-cta'));const script=document.createElement('script');script.src='./assets/player-dashboard.js?v=7.2.0';script.async=true;document.body.append(script);const pc=document.createElement('link');pc.rel='stylesheet';pc.href='./assets/acquisition-planner.css?v=6.5.2';document.head.append(pc);const ps=document.createElement('script');ps.src='./assets/acquisition-planner.js?v=6.5.2';ps.async=true;document.body.append(ps);if(document.querySelector('[data-garage-tracker],[data-playthrough]')){const cl=document.createElement('link');cl.rel='stylesheet';cl.href='./assets/playthrough-planner.css?v=6.6.0';document.head.append(cl);const pl=document.createElement('script');pl.src='./assets/playthrough-planner.js?v=6.6.0';document.body.append(pl);}}
 if(companion){document.body.classList.add('vch-polished');const polish=document.createElement('link');polish.rel='stylesheet';polish.href='./assets/interface-polish.css?v=7.4.1';document.head.append(polish);}

 // Shared navigation workspace. Map filters retain their dedicated layout.
 if(companion){
 const main=document.querySelector('main');
 if(main){
 const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
 const groups=[
 ['Workspace',[['Home','index.html'],['Interactive Map','guide-collectible-map.html'],['My Progress','guide-progress.html'],['Play Session','guide-session.html']]],
 ['Completion',[['100% Checklist','guide-completion.html'],['Trophy Checklist','guide-all-trophies.html'],['Chapter Checklist','guide-playthrough.html'],['Mission Checklist','guide-all-missions.html'],['Collection Targets','guide-collection-targets.html']]],
 ['Collections',[['Card Sets','guide-collection-sets.html'],['Collectible Checklist','guide-collectible-directory.html'],['Map Progress','guide-map-progress.html'],['Map Coverage','guide-map-coverage.html'],['Location Verification','guide-verification.html'],['Location Directory','guide-location-directory.html'],['Wildlife','guide-wildlife.html'],['Challenges','guide-challenges.html'],['No Flushers','guide-no-flushers.html']]],
 ['Vehicles & Properties',[['Acquisition Wishlist','guide-wishlist.html'],['Garage Tracker','guide-garages.html'],['Vehicle Catalogue','guide-vehicles.html'],['Property Catalogue','guide-properties.html'],['Weapons','guide-weapons.html']]],
 ['Gameplay Guides',[['Field Guide','field-guide.html'],['Guide Library','guides.html'],['Mission Guides','guide-missions.html'],['Missable Content','guide-missables.html'],['Getting Started','guide-beginners.html'],['Controls','guide-controls.html'],['Exploration','guide-exploration.html'],['Money & Police','guide-money-police.html'],['Knowledge Base','guide-knowledge.html'],['Characters','guide-characters.html'],['Interiors','guide-interiors.html'],['Cheats','guide-cheats.html']]],
 ['Updates & Account',[['News','news.html'],['Patch Notes','patch-notes.html'],['Account','login.html'],['Settings','app.html'],['Progress Backups','guide-backups.html'],['Media','media.html'],['Vice City History','vice-city-history.html']]]
 ];
 const file=location.pathname.split('/').pop()||'index.html';
 const build=()=>{
 const navigation=make('nav','vch-workspace-nav');navigation.setAttribute('aria-label','Companion navigation');
 for(const [name,entries] of groups){
 const section=make('details','vch-nav-group');section.open=name==='Workspace'||entries.some(([,url])=>url===file)||(page.startsWith('mission-')&&name==='Gameplay Guides');
 section.append(make('summary','',name));const links=make('div','vch-nav-links');
 for(const [label,url] of entries){const a=make('a','',label);a.href='./'+url;if(url===file)a.setAttribute('aria-current','page');links.append(a);}section.append(links);navigation.append(section);
 }
 const local=make('details','vch-nav-group vch-page-sections');local.open=true;local.append(make('summary','','On This Page'));const list=make('div','vch-nav-links');
 let count=0;for(const article of main.querySelectorAll('article.guide-article,section.guide-hero')){
 const heading=article.querySelector('h1,h2');if(!heading||heading.closest('[hidden]')||count>=12)continue;
 if(!article.id){let id='section-'+(++count);while(document.getElementById(id))id+='-item';article.id=id;}else count++;
 const a=make('a','','Jump to: '+heading.textContent.trim());a.href='#'+article.id;list.append(a);
 }
 if(list.childNodes.length>1){local.append(list);navigation.append(local);}
 return navigation;
 };
 const layout=make('div','vch-workspace-layout');if(page==='guide-collectible-map')layout.classList.add('vch-workspace-map');
 const side=make('aside','vch-workspace-sidebar');side.setAttribute('aria-label','Website sections');const top=make('div','vch-sidebar-heading');top.append(make('strong','','Vice City Hub'),make('small','','PLAYER WORKSPACE'));side.append(top,build());
 const content=make('div','vch-workspace-content');main.before(layout);layout.append(side,content);content.append(main);
 const dialog=make('dialog','vch-navigation-drawer');dialog.setAttribute('aria-labelledby','vch-nav-drawer-title');const head=make('div','vch-drawer-heading');const title=make('strong','','Browse Vice City Hub');title.id='vch-nav-drawer-title';const close=make('button','guide-btn','Close');close.type='button';head.append(title,close);dialog.append(head,build());document.body.append(dialog);
 const open=make('button','guide-btn vch-nav-open','☰ Browse Pages');open.type='button';open.setAttribute('aria-haspopup','dialog');
 if(page==='guide-collectible-map'){const bar=main.querySelector('.atlas-compact-account'),previous=bar?.querySelector('a[href="./guide-progress.html"]');open.textContent='☰ Pages';open.setAttribute('aria-label','Browse Pages');if(previous)previous.replaceWith(open);else if(bar)bar.append(open);else content.prepend(open);}else content.prepend(open);
 open.addEventListener('click',()=>dialog.showModal());close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('a'))dialog.close();});dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
 }
 }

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
