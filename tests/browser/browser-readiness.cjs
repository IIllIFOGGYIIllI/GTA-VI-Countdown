/* Vice City Hub v4.6 — responsive, isolation, spoiler, PWA and midnight QA. */
'use strict';
const {chromium}=require('playwright');
const {spawn,execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.resolve(__dirname,'../..');
const BASE='http://127.0.0.1:4173/';
const SITE=path.join(ROOT,'.build','browser-readiness');
const SHOTS=path.join(ROOT,'browser-screenshots');
fs.mkdirSync(SHOTS,{recursive:true});
async function ready(){
 for(let i=0;i<80;i++){try{const res=await fetch(BASE);if(res.ok)return}catch{}
  await new Promise(resolve=>setTimeout(resolve,150));}
 throw Error('Local preview server failed to start');
}
// Inspect real rendered words, not only document scroll width. A normal wrap
// between words is fine; splitting ordinary words into three or more fragments
// is a layout defect. Long URLs and intentional truncation are excluded.
async function assertReadable(page,file){
 await page.evaluate(()=>document.fonts.ready);
 const failures=await page.evaluate(()=>{
  const out=[],root=document.querySelector('main');if(!root)return out;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;while((node=walker.nextNode())){
   const el=node.parentElement,txt=node.nodeValue||'';
   if(!el||!/[A-Za-z]{5,}/.test(txt)||el.closest('script,style,svg,canvas,pre,code,[hidden],.vch-sr,.sr-only,.visually-hidden'))continue;
   const style=getComputedStyle(el);if(style.visibility!=='visible'||style.textOverflow==='ellipsis'||el.closest('[aria-hidden="true"]'))continue;
   if(!el.getClientRects().length||!el.checkVisibility({checkVisibilityCSS:true}))continue;
   const range=document.createRange();
   for(const m of txt.matchAll(/\b[A-Za-z]{5,24}\b/g)){
    range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
    const boxes=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);
    if(boxes.length>=3){out.push({tag:el.tagName,word:m[0],fragments:boxes.length,context:txt.trim().slice(0,100)});break;}
   }
   if(out.length>=12)break;
  }
  return out;
 });
 assert.deepEqual(failures,[],file+' contains severely compressed text');
}
const failures=[];
async function runCase(name,fn){
 try{await fn();console.log('PASS '+name);}
 catch(e){failures.push(name);console.error('FAIL '+name+'\n'+(e.stack||e));}
}
async function main(){
 execFileSync('python3',['scripts/build/build_site.py',SITE],{cwd:ROOT,stdio:'inherit'});
 const server=spawn('python3',['-m','http.server','4173','--bind','127.0.0.1'],{
  cwd:SITE,stdio:['ignore','ignore','pipe']});
 let browser,serverLog='';
 server.stderr.on('data',chunk=>{serverLog+=String(chunk).slice(0,600)});
 try{
  await ready();
  browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
  const routes=[
   ['index.html','hub-intro'],
   ['countdown-archive.html','countdown'],
   ['player-hub.html','player-hub'],

   ['story-journal.html','story-intro'],
   ['guides.html','guides-intro'],
   ['guide-beginners.html','guide-beginners'],
   ['guide-money-police.html','guide-money-police'],
   ['guide-missions.html','guide-missions'],
   ['guide-completion.html','guide-completion'],
   ['guide-exploration.html','guide-exploration'],
   ['guide-controls.html','guide-controls'],
   ['guide-chapter-2.html','guide-chapter-2'],
   ['guide-chapter-3.html','guide-chapter-3'],
   ['guide-chapter-4.html','guide-chapter-4'],
   ['guide-chapter-5.html','guide-chapter-5'],
   ['guide-trophies.html','guide-trophies'],
   ['guide-collectibles.html','guide-collectibles'],
   ['guide-choices.html','guide-choices'],
   ['mission-gone-fishing.html','mission-gone-fishing'],
   ['mission-gear-up.html','mission-gear-up'],
   ['mission-lab-fees.html','mission-lab-fees'],
   ['mission-just-a-scratch.html','mission-just-a-scratch'],
   ['mission-unwanted-attention.html','mission-unwanted-attention'],
   ['mission-pipework.html','mission-pipework'],
   ['mission-feng-shui.html','mission-feng-shui'],
   ['mission-coming-home.html','mission-coming-home'],
   ['mission-shirleys-rum.html','mission-shirleys-rum'],
   ['mission-bigger-fish.html','mission-bigger-fish'],
   ['guide-collectible-map.html','guide-collectible-map'],
   ['launch-info.html','milestones'],
   ['launch-kit.html','launch-kit'],
   ['after-launch.html','after-launch'],
   ['news.html','news'],
   ['patch-notes.html','patch-notes'],
   ['mission-ch2-01.html','mission-ch2-01'],
   ['mission-ch2-02.html','mission-ch2-02'],
   ['mission-ch3-01.html','mission-ch3-01'],
   ['mission-ch3-02.html','mission-ch3-02'],
   ['mission-ch3-03.html','mission-ch3-03'],
   ['mission-ch3-04.html','mission-ch3-04'],
   ['mission-ch4-01.html','mission-ch4-01'],
   ['mission-ch4-02.html','mission-ch4-02'],
   ['mission-ch4-03.html','mission-ch4-03'],
   ['mission-ch5-01.html','mission-ch5-01'],
   ['mission-ch5-02.html','mission-ch5-02'],
   ['guide-progress.html','guide-progress'],
   ['guide-vehicles.html','guide-vehicles'],
   ['guide-weapons.html','guide-weapons'],
   ['guide-missables.html','guide-missables'],
   ['guide-knowledge.html','guide-knowledge'],
   ['guide-all-missions.html','guide-all-missions'],
   ['guide-all-trophies.html','guide-all-trophies'],
   ['guide-collectible-directory.html','guide-collectible-directory'],
   ['guide-location-directory.html','guide-location-directory'],
   ['guide-challenges.html','guide-challenges'],
   ['guide-cheats.html','guide-cheats'],
   ['guide-mission-objectives.html','guide-mission-objectives'],
   ['guide-characters.html','guide-characters'],
   ['guide-properties.html','guide-properties'],
   ['guide-interiors.html','guide-interiors'],
   ['guide-collection-sets.html','guide-collection-sets'],
   ['guide-requirements.html','guide-requirements'],
   ['guide-wildlife.html','guide-wildlife'],
   ['leonida-files.html','intel'],
   ['vice-city-history.html','history'],
   ['media.html','media'],
   ['app.html','app'],
   ['login.html','cloud-account']
  ];
  for(const width of [320,375,768,1366]){
   await runCase('page isolation and responsive navigation '+width+'px',async()=>{
    const ctx=await browser.newContext({viewport:{width,height:850},timezoneId:'Australia/Sydney',
      reducedMotion:'reduce',serviceWorkers:'block'});
    try{
     const page=await ctx.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     for(const [file,section] of routes){
      const response=await page.goto(BASE+file,{waitUntil:'load'});
      assert.equal(response.status(),200,file);
      const visible=await page.locator('#'+section).isVisible();
      assert.equal(visible,true,file+' has no visible primary section');
      const mainSections=await page.locator('main section[id]').evaluateAll(nodes=>nodes.map(n=>n.id));
      assert.ok(file==='vice-city-history.html'?mainSections.length===10:(file==='after-launch.html'?mainSections.length===4:mainSections.length<=3),file+' has unexpected sections: '+mainSections);
      const sizes=await page.evaluate(()=>({
       document:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(sizes.document>sizes.viewport+2){
       const bounds=await page.evaluate(()=>['.vh-years','.vh-timeline','#history-timeline','.vh-stat-strip','.vh-vehicles','.vh-culture','.vh-hero-grid','.vh-main']
         .map(selector=>{const el=document.querySelector(selector),r=el?.getBoundingClientRect();
          return {selector,left:Math.round(r?.left||0),right:Math.round(r?.right||0),width:Math.round(r?.width||0),scroll:el?.scrollWidth};}));
       const culprits=await page.evaluate(()=>[...document.querySelectorAll('body *')]
         .filter(el=>{const r=el.getBoundingClientRect();return !el.closest('.vh-years') && r.right>innerWidth+2 && r.width>0;})
         .slice(0,10).map(el=>({tag:el.tagName,classes:String(el.className).slice(0,70),right:Math.round(el.getBoundingClientRect().right)})));
       throw Error('Overflow '+file+' '+JSON.stringify(sizes)+' '+JSON.stringify(bounds)+' '+JSON.stringify(culprits));
      }
      assert.equal(await page.locator('.desktop-nav a[aria-current="page"],.site-pages-menu a[aria-current="page"]').count(),2,file);
      const title=await page.title();assert.ok(title.includes('GTA VI')||title.includes('Vice City'),file+' title');
      await assertReadable(page,file+' @ '+width+'px');
      if(width===375)await page.screenshot({
       path:path.join(SHOTS,'v31-'+file.replace('.html','')+'-mobile.png'),fullPage:true});
     }
     if(width<=1130){
      const menu=page.locator('.site-pages-menu');
      await menu.locator('summary').click();
      assert.equal(await menu.locator('nav').isVisible(),true);
      await menu.locator('nav a[href="./news.html"]').click();
      await page.waitForURL('**/news.html');
      assert.equal(await page.locator('#news').isVisible(),true);
     }
     assert.deepEqual(errors,[],'JavaScript exceptions: '+errors.join(' | '));
    }finally{await ctx.close();}
   });
  }
  await runCase('Source disclosures merge duplicate citations and remove reveal-only sources',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();await page.goto(BASE+'guide-completion.html');
    const result=await page.evaluate(()=>{
     const scope=document.getElementById('completion-master'),panel=document.getElementById('completion-master-reveal');
     const original=scope.querySelector('.source-credit a').href;
     const before=scope.querySelectorAll('.source-credit').length;
     window.VCHGuideSources.add(panel,{label:'Same source',url:original.replace(/\/$/,'')});
     const same=scope.querySelectorAll('.source-credit a').length;
     window.VCHGuideSources.add(panel,{label:'Distinct reference',url:'https://example.com/other-source'});
     const different=scope.querySelectorAll('.source-credit a').length;
     const merged=scope.querySelectorAll('.source-credit').length;
     window.VCHGuideSources.clear(panel);
     return {before,same,different,merged,after:scope.querySelectorAll('.source-credit a').length};
    });assert.deepEqual(result,{before:1,same:1,different:2,merged:1,after:1});
   }finally{await ctx.close();}
  });
  await runCase('Workspace sidebar and dedicated progression pages',async()=>{
   for(const width of [375,1366,1920]){
    const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try{
     const page=await ctx.newPage();await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false}}));
     await page.goto(BASE+'guide-progress.html');
     const sidebar=page.locator('.vch-workspace-sidebar'),drawer=page.locator('.vch-navigation-drawer');
     if(width>=1280){assert.equal(await sidebar.isVisible(),true);assert.equal(await page.locator('.vch-nav-open').isVisible(),false);await sidebar.getByText('Workspace',{exact:true}).waitFor();}
     else{assert.equal(await sidebar.isVisible(),false);await page.locator('.vch-nav-open').click();await drawer.waitFor({state:'visible'});assert.equal(await drawer.getByRole('link',{name:'Play Session',exact:true}).count(),1);assert.equal(await drawer.getByRole('link',{name:'Jump to: Play Session',exact:true}).count(),1);await drawer.getByRole('link',{name:'Play Session',exact:true}).click();await page.waitForURL('**/guide-session.html');}
     for(const [file,selector] of [["guide-session.html","#stream-session"],["guide-wishlist.html","[data-acquisition-planner]"],["guide-garages.html","[data-garage-tracker]"],["guide-playthrough.html","[data-playthrough]"],["guide-map-progress.html","[data-player-progress]"],["guide-map-coverage.html","#map-coverage"],["guide-collection-targets.html","[data-companion-count]"],["guide-backups.html","#companion-export"]]){
      const response=await page.goto(BASE+file);assert.equal(response.status(),200);assert.ok(await page.locator(selector).first().isVisible(),file);assert.equal(await page.locator('.vch-workspace-sidebar a[aria-current=page]').count(),1);const sizes=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(sizes.scroll<=sizes.w+2,file+JSON.stringify(sizes));await assertReadable(page,file+' '+width);
     }
     await page.goto(BASE+'guide-collectible-map.html');assert.equal(await sidebar.isVisible(),false);assert.equal(await page.locator('.vch-nav-open').isVisible(),true);await page.locator('.vch-nav-open').click();await drawer.waitFor({state:'visible'});await drawer.getByRole('link',{name:'My Progress',exact:true}).click();await page.waitForURL('**/guide-progress.html');
    }finally{await ctx.close();}
   }
  });
  await runCase('Remaining public website pages at mobile and desktop widths',async()=>{
   const covered=new Set(routes.map(([file])=>file));covered.add('leonida-map.html');
   const remaining=fs.readdirSync(SITE).filter(file=>file.endsWith('.html')&&!covered.has(file));
   for(const width of [375,1366]){
    const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
    try{
     const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
     for(const file of remaining){
      const response=await page.goto(BASE+file,{waitUntil:'load'});assert.equal(response.status(),200,file);
      assert.ok(await page.locator('main').isVisible(),file+' main content');
      const sizes=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(sizes.scroll<=sizes.width+2,file+' horizontal overflow '+JSON.stringify(sizes));
      await assertReadable(page,file+' @ '+width+'px');
      if(width===375)await page.screenshot({path:path.join(SHOTS,'v69-'+file.replace('.html','')+'-mobile.png'),fullPage:true});
     }
     assert.deepEqual(errors,[],'JavaScript exceptions');
    }finally{await ctx.close();}
   }
  });
  await runCase('Shared map marks update checklists and completion counts in both directions',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();
    const items=[{key:'scan-a',name:'Example Landmark',category:'waink-scans',categoryName:'WAiNK scans',group:'Collectibles',x:10,y:20,source:'test',verification:'game_files'},{key:'scan-b',name:'Example Landmark',category:'waink-scans',categoryName:'WAiNK scans',group:'Collectibles',x:20,y:30,source:'test',verification:'game_files'},{key:'vehicle-a',name:'Example vehicle',category:'standout-vehicles',categoryName:'Standout vehicles',group:'Cars and travel',x:40,y:50,source:'test',verification:'game_files'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));
    await page.route('**/data/knowledge/collectibles.json',r=>r.fulfill({json:{schema:1,importedAt:'test',license:'test',rows:[{id:'exact',name:'Example Landmark',group:'WAiNK scans',fields:{x:10,y:20}},{id:'unknown',name:'Example Landmark',group:'WAiNK scans',fields:{x:999,y:999}}]}}));
    await page.goto(BASE+'guide-collectible-directory.html?category=waink-scans');
    const exact=page.locator('#record-exact input[type=checkbox]');await exact.waitFor({state:'visible'});
    const mapCheck=page.locator('#player-location-list input[type=checkbox]').first();await mapCheck.waitFor({state:'visible'});
    await exact.check();assert.equal(await mapCheck.isChecked(),true);
    assert.equal(await page.locator('#record-unknown input[type=checkbox]').isChecked(),false);
    await mapCheck.uncheck();assert.equal(await exact.isChecked(),false);
    await exact.check();
    assert.equal(await page.evaluate(()=>window.VCHMapProgress.count('waink')),1);
    await page.goto(BASE+'guide-completion.html');
    await page.locator('[data-guide-reveal="completion-master-tracker"]').click();
    const row=page.locator('.guide-tracker-row').filter({has:page.locator('[data-req="r15"]')});
    await row.locator('.vch-linked-count').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('[data-req="r15"]').closest('.guide-tracker-row').dataset.effective==='1');
    assert.equal(await page.locator('[data-req="r15"]').inputValue(),'0');
    await page.evaluate(()=>window.VCHMapProgress.mark('scan-a',false));
    await page.waitForFunction(()=>document.querySelector('[data-req="r15"]').closest('.guide-tracker-row').dataset.effective==='0');
    await page.locator('[data-req="r15"]').fill('25');await page.evaluate(()=>window.VCHMapProgress.mark('scan-b',true));
    assert.equal(await row.getAttribute('data-effective'),'25');
   }finally{await ctx.close();}
  });
  await runCase('Required gang operations share progress with reviewed aliases and exclude bonus and uncertain reports',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();
    const row=(key,fields)=>({key,name:key,category:'illegal-operations',categoryName:'Illegal Operations',group:'Crime',x:10,y:20,source:'fixture',verification:'game_files',...fields});
    const items=[row('op1',{operationRequired:true,operationNumber:1}),row('op2',{operationRequired:true,operationNumber:2}),row('bonus',{operationRequired:false,operationNumber:null}),row('bonus-alias',{communityCandidate:true,category:'community-illegal-operations',operationAliasFor:'bonus'}),row('alias',{communityCandidate:true,category:'community-illegal-operations',operationAliasFor:'op1'}),row('uncertain',{communityCandidate:true,category:'community-illegal-operations'})];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));
    await page.addInitScript(()=>localStorage.setItem('vc-leonida-atlas-found-v1',JSON.stringify({alias:true,unrelated:true})));
    await page.goto(BASE+'guide-completion.html');await page.locator('[data-guide-reveal="completion-master-tracker"]').click();
    await page.waitForFunction(()=>document.querySelector('[data-req="r03"]')?.closest('.guide-tracker-row').dataset.effective==='1');
    const result=await page.evaluate(()=>{const a=window.VCHMapProgress;a.mark('bonus-alias',true);a.mark('uncertain',true);const initial=a.count('operations');a.mark('op2',true);const two=a.count('operations');a.mark('op1',false);return {initial,two,final:a.count('operations'),alias:a.read().alias,original:a.read().op1,unrelated:a.read().unrelated,bonus:a.read().bonus};});
    assert.deepEqual(result,{initial:1,two:2,final:1,alias:false,original:false,unrelated:true,bonus:true});
    const input=page.locator('[data-req="r03"]');assert.equal(await input.inputValue(),'0');await input.fill('5');assert.equal(await input.locator('..').locator('..').getAttribute('data-effective'),'5');
   }finally{await ctx.close();}
  });
  await runCase('Legacy map redirects to the only interactive map',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-19',items:[{key:'card-1',name:'Card 1',group:'Collectibles',category:'card',categoryName:'Cards',x:10,y:20,source:'gtavimap',verification:'game_files'}]}}));await page.goto(BASE+'leonida-map.html');await page.waitForURL('**/guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);assert.equal(await page.locator('#collect-map-canvas').isVisible(),true);await page.locator('[data-atlas-layer="collectibles"]').click();assert.match(await page.locator('#collect-map-page').textContent(),/1 [Rr]esults/);await page.locator('[data-atlas-layer="vehicles"]').click();assert.match(await page.locator('#collect-map-page').textContent(),/0 [Rr]esults/);await page.locator('[data-atlas-layer="all"]').click();assert.equal(await page.locator('#leonida-map-viewport').count(),0);await page.locator('#atlas-plus').click();await page.locator('#atlas-reset').click();}finally{await ctx.close();}
  });
  await runCase('Smart atlas overview, place labels and marker modes',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const items=Array.from({length:120},(_,i)=>({key:'map-'+i,name:'Collectible '+i,group:'Collectibles',category:'card',categoryName:'Cards',area:'Test District',x:-3500+(i%12)*20,y:1000+Math.floor(i/12)*20,source:'fixture',verification:'game_files'}));
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-19',items}}));await page.route('https://gta6.fbritoferreira.com/tiles/**',r=>r.abort());
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
    await page.waitForFunction(()=>document.getElementById('atlas-view-status').dataset.labels==='1');
    assert.equal(await page.locator('.mobile-tabbar a[href="./guide-collectible-map.html"]').getAttribute('aria-current'),'page');
    assert.equal(await page.locator('#atlas-view-status').getAttribute('data-markers'),'0');
    await page.locator('[data-atlas-layer="collectibles"]').click();await page.waitForFunction(()=>Number(document.getElementById('atlas-view-status').dataset.markers)>0);
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#atlas-density').selectOption('none');await page.waitForFunction(()=>document.getElementById('atlas-view-status').dataset.markers==='0');
    await page.locator('#atlas-labels').uncheck();await page.waitForFunction(()=>document.getElementById('atlas-view-status').dataset.labels==='0');
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#atlas-density').selectOption('all');await page.waitForFunction(()=>Number(document.getElementById('atlas-view-status').dataset.markers)>0);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Optional sessions count new marks once, retain progress and persist across navigation',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),items=[{key:'old',name:'Old Scan',category:'waink-scans'},{key:'new',name:'New Scan',category:'waink-scans'},{key:'card-a',name:'Same Card',category:'cards-bywrestling'},{key:'card-b',name:'Same Card',category:'cards-bywrestling'}].map((r,i)=>({...r,categoryName:r.category,group:'Collectibles',x:i+10,y:i+20,source:'fixture',verification:'game_files'}));
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false}}));
    await page.goto(BASE+'guide-progress.html#stream-session');await page.waitForFunction(()=>!document.getElementById('session-start').disabled);
    await page.evaluate(()=>window.VCHMapProgress.mark('old',true));await page.locator('#session-start').click();
    await page.evaluate(()=>{window.VCHMapProgress.mark('new',true);window.VCHMapProgress.mark('card-a',true);localStorage.setItem('vc-knowledge-progress-v1',JSON.stringify({trophies:{example:true}}));});
    await page.waitForFunction(()=>document.getElementById('session-locations').textContent==='+2'&&document.getElementById('session-trophies').textContent==='+1');
    await page.reload();await page.locator('#session-end').waitFor({state:'visible'});
    await page.evaluate(()=>window.VCHMapProgress.mark('card-b',false));await page.waitForFunction(()=>document.getElementById('session-locations').textContent==='+1');
    await page.locator('#session-end').click();assert.equal(await page.locator('#session-history').isVisible(),true);
    assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['old']),true);assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['new']),true);assert.match(await page.locator('#session-locations').textContent(),/\+1/);
    await assertReadable(page,'session panel');
   }finally{await ctx.close();}
  });
  await runCase('Card identity aliases, complete sets and coverage',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();const items=Array.from({length:12},(_,i)=>({key:'card-'+i,name:'Card '+i,category:'cards-bywrestling',categoryName:'Backyard Wrestling',group:'Collectible cards',x:i+10,y:i+20,source:'test',verification:'game_files'}));items.push({...items[0],key:'alternate-card-0',x:200,y:300});
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));
    await page.goto(BASE+'guide-collection-sets.html');const set=page.locator('[data-set="cards-bywrestling"]');await set.waitFor({state:'visible'});
    const result=await page.evaluate(()=>{const a=window.VCHMapProgress;for(let i=0;i<12;i++)a.mark('card-'+i,true);const s=a.cards().find(x=>x.id==='cards-bywrestling');const before={pins:s.pins,mapped:s.mapped,found:s.found,complete:s.complete,sets:a.count('cards'),alias:a.read()['alternate-card-0']};a.mark('alternate-card-0',false);const after={found:a.cards().find(x=>x.id==='cards-bywrestling').found,sets:a.count('cards'),original:a.read()['card-0']};return {before,after};});
    assert.deepEqual(result,{before:{pins:13,mapped:12,found:12,complete:true,sets:1,alias:true},after:{found:11,sets:0,original:false}});
    await set.locator('summary').click();await set.getByRole('checkbox',{name:'Collected Card 0 — Backyard Wrestling',exact:true}).check();
    assert.match(await set.textContent(),/12 \/ 12/);assert.ok(await page.locator('#collection-coverage').getByText('Current build',{exact:true}).isVisible());
   }finally{await ctx.close();}
  });
  await runCase('World anchored cluster grouping and direct cluster checklist',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),items=[{key:'a',name:'Scan A',x:-3500,y:1000},{key:'b',name:'Scan B',x:-3470,y:1030},{key:'c',name:'Scan C',x:-3000,y:1300}].map(r=>({...r,category:'waink-scans',categoryName:'WAiNK scans',group:'Collectibles',source:'test',verification:'game_files'}));
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));
    await page.route('https://raw.githubusercontent.com/rolux/gtadb.org/**',r=>r.abort());await page.route('https://gta6.fbritoferreira.com/tiles/**',r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('vc-leonida-atlas-prefs-v1',JSON.stringify({cx:405,cy:480,scale:2.4,category:'waink-scans'})));
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});
    const result=await page.evaluate(records=>{const build=window.VCHAtlasGrouping.build;const keys=(r,z)=>build(r,z,'smart',true).map(g=>g.items.map(x=>x.key).sort().join(',')).sort();return {first:keys(records,2.4),reversed:keys([...records].reverse(),2.4),close:keys(records,64),count:build(records,2.4,'smart',true).flatMap(g=>g.items).length};},items);
    assert.deepEqual(result.first,result.reversed);assert.equal(result.count,3);assert.ok(result.close.length>result.first.length);
    await page.waitForFunction(()=>Number(document.querySelector('#atlas-view-status').dataset.groups)>0);
    const target=await page.evaluate(records=>{const group=window.VCHAtlasGrouping.build(records,2.4,'smart',true).find(g=>g.items.length>1);const b=document.querySelector('#collect-map-canvas').getBoundingClientRect();return {x:(group.x-405)*2.4+b.width/2,y:(group.y-480)*2.4+b.height/2};},items);
    await page.locator('#collect-map-canvas').click({position:target});await page.locator('#atlas-cluster').waitFor({state:'visible'});
    assert.ok(await page.locator('#atlas-cluster-title').textContent().then(s=>s.includes('Nearby Locations')));
    const box=page.locator('#atlas-cluster-items input').first();await box.check();assert.match(await page.locator('#atlas-cluster-progress').textContent(),/1 Found/);
    await page.locator('#atlas-cluster-zoom').click();assert.equal(await page.locator('#atlas-cluster').isVisible(),false);
   }finally{await ctx.close();}
  });
  await runCase('Atlas title case, multi-category filters and preference persistence',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const items=[{key:'a',name:"joey's hidden package",group:'collectibles',category:'package',categoryName:'hidden packages',area:'vice city',x:-3500,y:1000,source:'fixture',verification:'game_files'},{key:'b',name:'WAiNK card',group:'collectibles',category:'card',categoryName:'trading cards',area:'vice city',x:-3480,y:1020,source:'fixture',verification:'game_files'},{key:'c',name:'spray can',group:'collectibles',category:'spray',categoryName:'spray cans',area:'vice city',x:-3460,y:1040,source:'fixture',verification:'game_files'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-19',items}}));await page.route('https://gta6.fbritoferreira.com/tiles/**',r=>r.abort());
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
    assert.match(await page.locator('#collect-map-list').textContent(),/Joey's Hidden Package/);assert.match(await page.locator('#collect-map-list').textContent(),/WAiNK Card/);
    await page.locator('#atlas-category-panel > summary').click();await page.locator('#atlas-category-clear').click();await page.locator('.atlas-category-option').filter({hasText:'Hidden Packages'}).locator('input').check();await page.locator('.atlas-category-option').filter({hasText:'Trading Cards'}).locator('input').check();
    assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#atlas-style').selectOption('night');await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vc-leonida-atlas-prefs-v1')||'{}').style==='night');
    await page.reload();await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);assert.equal(await page.locator('#atlas-style').inputValue(),'night');assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);
    await page.locator('#atlas-reset-filters').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/3 Locations/);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Atlas colour layer and semantic icons',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const requested=[];page.on('request',r=>requested.push(r.url()));
    const items=[{key:'a',name:'Flamingo 1',group:'Collectibles',category:'cocaine-flamingos',categoryName:'Cocaine Flamingos',area:'Vice City',x:-3500,y:1000,source:'fixture',verification:'game_files'},{key:'b',name:'Fuel Stop',group:'Cars and travel',category:'gas-stations',categoryName:'Gas Stations',area:'Vice City',x:-3400,y:1100,source:'fixture',verification:'game_files'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-19',items}}));await page.route('https://raw.githubusercontent.com/rolux/gtadb.org/**',r=>r.abort());await page.route('https://gta6.fbritoferreira.com/tiles/**',r=>r.abort());
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);assert.equal(await page.locator('#atlas-style').inputValue(),'colour');await page.waitForFunction(()=>document.getElementById('atlas-scale-label').textContent.length>0);assert.ok(requested.some(u=>u.includes('yanis,18')||u.includes('yanis%2C18')));
    assert.deepEqual(await page.evaluate(items=>items.map(x=>window.VCHAtlasIcons.type(x)),items),['flamingo','fuel']);assert.equal(await page.locator('#collect-map-list .atlas-type-icon').count(),2);
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#atlas-style').selectOption('day');await page.waitForFunction(()=>document.getElementById('atlas-style').value==='day');
   }finally{await ctx.close();}
  });
  await runCase('Atlas grouped layers, explicit hide all, region and saved presets',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const items=[{key:'a',name:'Card One',group:'Collectibles',category:'card',categoryName:'Cards',area:'Vice City',x:-3500,y:1000,source:'fixture',verification:'game_files'},{key:'b',name:'Flamingo One',group:'Collectibles',category:'flamingo',categoryName:'Flamingos',area:'Port Gellhorn',x:-3400,y:1100,source:'fixture',verification:'game_files'},{key:'c',name:'Fuel Stop',group:'Services',category:'gas-stations',categoryName:'Gas Stations',area:'Vice City',x:-3300,y:1200,source:'fixture',verification:'screenshot_derived'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-19',items}}));await page.route('https://raw.githubusercontent.com/rolux/gtadb.org/**',r=>r.abort());
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
    await page.locator('#atlas-category-panel > summary').click();await page.locator('#atlas-category-clear').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/0 Locations/);
    await page.locator('.atlas-layer-group').filter({hasText:'Collectibles'}).locator('summary').click();await page.locator('.atlas-layer-group').filter({hasText:'Collectibles'}).getByRole('button',{name:'Show Group'}).click();assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#atlas-area').selectOption('Vice City');assert.match(await page.locator('#atlas-results-summary').textContent(),/1 Locations/);
    await page.locator('#atlas-preset-name').fill('City Cards');await page.locator('#atlas-preset-save').click();await page.locator('#atlas-reset-filters').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/3 Locations/);
    await page.locator('#atlas-preset-select').selectOption('City Cards');await page.locator('#atlas-preset-load').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/1 Locations/);
    await page.locator('#atlas-completion').selectOption('found');assert.match(await page.locator('#atlas-results-summary').textContent(),/0 Locations/);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('No Flushers quest filters, coordinates, icon and shared progress',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE+'guide-no-flushers.html');await page.waitForFunction(()=>!!window.VCHNoFlushers);
   const items=await page.evaluate(()=>window.VCHNoFlushers.records);assert.equal(items.filter(r=>r.questRole==='tag').length,15);assert.equal(new Set(items.map(r=>r.key)).size,16);assert.equal(items.find(r=>r.questRole==='reward').x,814);assert.equal(items.find(r=>r.questRole==='reward').y,428);
   await page.locator('[data-nf-check]').first().check();assert.match(await page.locator('[data-nf-progress]').first().textContent(),/1 \/ 10 Required/);
   const unrelated={key:'other',name:'Other Place',category:'landmark-named',categoryName:'Named Buildings',group:'Landmarks',x:0,y:0,source:'fixture',verification:'game_files'};
   await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-22',items:[...items,unrelated]}}));await page.route('https://raw.githubusercontent.com/rolux/gtadb.org/**',r=>r.abort());
   await page.goto(BASE+'guide-collectible-map.html?quest=no-flushers');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);assert.match(await page.locator('#atlas-results-summary').textContent(),/16 Locations/);assert.equal(await page.locator('#atlas-no-flushers').count(),0);assert.equal(await page.evaluate(r=>window.VCHAtlasIcons.type(r),items[0]),'noflusher');await page.locator('#atlas-reset-filters').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/17 Locations/);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Unified progress preserves map identities and restores old and complete backups',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const items=[{key:'test-collectible',name:'Test Card',group:'Collectibles',category:'card',categoryName:'Cards',x:-3500,y:1000,area:'Vice City',source:'fixture',verification:'game_files'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-23',items}}));
    await page.goto(BASE+'guide-collectible-directory.html');await page.locator('#player-location-list input').first().check();
    await page.goto(BASE+'guide-progress.html');await page.locator('.progress-category').first().waitFor();assert.match(await page.locator('#player-map-count').textContent(),/1/);assert.match(await page.locator('.progress-category').first().textContent(),/1 \/ 1/);
    const result=await page.evaluate(()=>{const p=window.VCHPlayerProgress;p.restore({schema:1,found:{oldPin:true}});const backup=p.snapshot();p.restore({schema:2,app:'Vice City Hub',stores:{'vc-knowledge-progress-v1':{trophies:{t1:true}},'unrelated-secret':{x:1}}});return {found:backup.stores['vc-leonida-atlas-found-v1'],unrelated:localStorage.getItem('unrelated-secret'),trophies:JSON.parse(localStorage.getItem('vc-knowledge-progress-v1')).trophies};});
    assert.equal(result.found['test-collectible'],true);assert.equal(result.found.oldPin,true);assert.equal(result.unrelated,null);assert.equal(result.trophies.t1,true);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Illegal operation category includes compounds and related community reports',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();const items=[{key:'gang-a',name:'Test Operation',category:'illegal-operations',categoryName:'Illegal Operations',group:'Crime',x:10,y:20,source:'fixture',verification:'game_files'},{key:'gang-b',name:'Test Compound',category:'criminal-compounds',categoryName:'Criminal Compounds',group:'Crime',x:100,y:200,source:'fixture',verification:'game_files'},{key:'gang-c',name:'Extra Report',category:'community-illegal-operations',categoryName:'Illegal Operations (Community Reports)',group:'Crime',x:300,y:400,source:'openmap',verification:'community_report',communityCandidate:true,comparisonCategory:'illegal-operations',comparisonCategories:['illegal-operations','criminal-compounds'],sourceId:'test-report'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));await page.goto(BASE+'guide-collectible-map.html?category=illegal-operations');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('atlas-results-summary').textContent.includes('3 Locations'));assert.match(await page.locator('#atlas-filter-summary').textContent(),/1 Community Reports/);
    await page.locator('.atlas-result').filter({hasText:'Extra Report'}).getByRole('button').click();assert.match(await page.locator('#atlas-confidence').textContent(),/community report/);await page.locator('#atlas-quick-mark').click();assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['gang-c']),true);
   }finally{await ctx.close();}
  });
  await runCase('Evidence dashboard distinguishes source agreement from gameplay confirmation',async()=>{
   for(const width of [375,1366]){
    const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try{
     const page=await ctx.newPage(),items=[{key:'verify-a',name:'Verified Fixture A',category:'waink-scans',categoryName:'WAiNK Scans',group:'Collectibles',x:10,y:20,source:'fixture',verification:'game_files',verificationReview:{status:'cross_referenced',maxDisagreement:5}},{key:'verify-b',name:'Conflicting Fixture B',category:'waink-scans',categoryName:'WAiNK Scans',group:'Collectibles',x:100,y:200,source:'fixture',verification:'game_files',verificationReview:{status:'conflicting',maxDisagreement:95}}];
     await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));await page.goto(BASE+'guide-verification.html?pin=verify-b');
     await page.locator('#verification-report-form').waitFor({state:'visible'});assert.equal(await page.locator('.verify-stat[data-status=confirmed] strong').textContent(),'0');assert.equal(await page.locator('.verify-stat[data-status=conflicting] strong').textContent(),'1');await page.locator('#verification-report-note').fill('Fixture discrepancy');await page.locator('#verification-report-form button[type=submit]').click();await page.waitForFunction(()=>document.getElementById('verification-report-status').textContent.includes('saved in this browser'));assert.equal(await page.locator('.verify-stat[data-status=confirmed] strong').textContent(),'0');assert.equal(await page.evaluate(()=>!!window.VCHMapProgress.read()['verify-b']),false);await page.reload();await page.locator('#verification-report-form').waitFor({state:'visible'});assert.equal(await page.locator('#verification-report-note').inputValue(),'Fixture discrepancy');await assertReadable(page,'verification dashboard');
     await page.goto(BASE+'guide-collectible-map.html?pin=verify-b');await page.locator('#atlas-accuracy-panel').waitFor({state:'visible'});assert.equal(await page.locator('#atlas-review-status').textContent(),'Conflicting Coordinates');assert.match(await page.locator('#atlas-review-link').getAttribute('href'),/pin=verify-b/);
    }finally{await ctx.close();}
   }
  });
  await runCase('Map pin accuracy and coordinate correction details',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),items=[{key:'approx-test',name:'Approximate Store',category:'casual-street',categoryName:'Clothing Stores',group:'Shops',x:10,y:20,source:'gta6help',verification:'screenshot_derived',photoUrl:'https://gta6help.com/images/map/places/test.webp',comparison:{x:110,y:20,distance:100,id:'test-pin',description:'Check the entrance.'}}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));
    await page.goto(BASE+'guide-collectible-map.html?pin=approx-test');
    await page.locator('#atlas-accuracy-panel').waitFor({state:'visible'});
    assert.equal(await page.locator('#atlas-confidence').textContent(),'Approximate location');
    assert.match(await page.locator('#atlas-confidence-note').textContent(),/city block/);
    assert.equal(await page.locator('#atlas-source-photo').getAttribute('href'),items[0].photoUrl);
    assert.match(await page.locator('#atlas-source-pin').getAttribute('href'),/place=approx-test/);
    assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['approx-test']===true),false);assert.match(await page.locator('#atlas-comparison-distance').textContent(),/100 m/);assert.equal(await page.locator('#atlas-comparison-hint').textContent(),'Check the entrance.');await page.locator('#atlas-comparison-toggle').click();assert.equal(await page.locator('#atlas-comparison-toggle').getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['approx-test']===true),false);await page.locator('#atlas-comparison-toggle').click();assert.equal(await page.locator('#atlas-comparison-toggle').getAttribute('aria-pressed'),'false');
   }finally{await ctx.close();}
  });
  await runCase('WAiNK scans can be marked and undone directly on map',async()=>{
   for(const width of [375,1366]){
    const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try{
     const page=await ctx.newPage(),items=[{key:'scan-test-a',name:'Test Landmark',group:'Collectibles',category:'waink-scans',categoryName:'WAiNK scans',x:10,y:20,source:'fixture',verification:'game_files'},{key:'scan-test-b',name:'Second Landmark',group:'Collectibles',category:'waink-scans',categoryName:'WAiNK scans',x:100,y:200,source:'fixture',verification:'game_files'}];
     await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false}}));await page.route('https://raw.githubusercontent.com/rolux/gtadb.org/**',r=>r.abort());
     await page.goto(BASE+'guide-collectible-map.html?pin=scan-test-a&category=waink-scans&remaining=1');
     const button=page.locator('#atlas-quick-mark');await button.waitFor({state:'visible'});assert.equal(await button.textContent(),'Mark Scanned');
     await button.click();assert.equal(await button.textContent(),'Undo Scan');assert.match(await page.locator('#atlas-mark-feedback').textContent(),/Saved/);
     assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['scan-test-a']),true);assert.equal(await page.evaluate(()=>window.VCHMapProgress.count('waink')),1);
     await button.click();assert.equal(await button.textContent(),'Mark Scanned');assert.equal(await page.evaluate(()=>window.VCHMapProgress.count('waink')),0);
     await button.click();await page.goto(BASE+'guide-collectible-directory.html?category=waink-scans');
     await page.locator('#player-location-list input[type=checkbox]').first().waitFor({state:'visible'});assert.equal(await page.evaluate(()=>window.VCHMapProgress.read()['scan-test-a']),true);
     await page.goto(BASE+'guide-collectible-map.html?pin=scan-test-a');await button.waitFor({state:'visible'});assert.equal(await button.textContent(),'Undo Scan');
    }finally{await ctx.close();}
   }
  });
  await runCase('Real record layouts preserve readable names at narrow widths',async()=>{
   for(const width of [320,375,768,1366,1920]){
    const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try{
     const page=await ctx.newPage(),items=[{key:'layout-test',name:'Slinger',category:'waink-scans',categoryName:'Casual & Street Stores',group:'Collectibles',area:'Downtown, Vice City, Vice-Dale County',x:10,y:20,source:'fixture',verification:'game_files'},{key:'layout-long',name:'International Speedway Observation Platform',category:'waink-scans',categoryName:'WAiNK Scans',group:'Collectibles',area:'Port Gellhorn International Raceway',x:30,y:40,source:'fixture',verification:'game_files'}];
     await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'test',items}}));await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false}}));
     await page.goto(BASE+'guide-collectible-map.html?category=waink-scans');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
     const row=page.locator('.atlas-result').filter({hasText:'Slinger'});await row.waitFor({state:'visible'});
     const geometry=await row.evaluate(e=>{const name=e.querySelector('strong'),meta=e.querySelector('button small'),btn=e.querySelector('button'),r=name.getBoundingClientRect(),m=meta.getBoundingClientRect(),b=btn.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(name);return {lines:range.getClientRects().length,nameWidth:r.width,buttonWidth:b.width,titleBottom:r.bottom,metadataTop:m.top};});
     assert.equal(geometry.lines,1,JSON.stringify(geometry));assert.ok(geometry.nameWidth>geometry.buttonWidth*.6,JSON.stringify(geometry));assert.ok(geometry.metadataTop>=geometry.titleBottom-1,JSON.stringify(geometry));
     await assertReadable(page,'map results @ '+width+'px');await row.screenshot({path:path.join(SHOTS,'map-result-'+width+'.png')});
     await page.goto(BASE+'guide-collectible-directory.html?category=waink-scans');await page.locator('.progress-record').first().waitFor({state:'visible'});
     const record=page.locator('.progress-record').filter({hasText:'Slinger'}).first();const dimensions=await record.evaluate(e=>{const h=e.querySelector('.progress-record-head').getBoundingClientRect(),l=e.querySelector('label').getBoundingClientRect(),a=e.querySelector('a').getBoundingClientRect();return {head:h.width,label:l.width,labelBottom:l.bottom,actionTop:a.top};});
     assert.ok(dimensions.label>=dimensions.head*.95,JSON.stringify(dimensions));assert.ok(dimensions.actionTop>=dimensions.labelBottom-1,JSON.stringify(dimensions));await assertReadable(page,'collectible directory @ '+width+'px');
    }finally{await ctx.close();}
   }
  });
  await runCase('Map-first desktop workspace and mobile filter collapse',async()=>{
   for(const width of [375,1366]){
    const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try{const page=await ctx.newPage();const items=[{key:'workspace-test',name:'Test Card',group:'Collectibles',category:'card',categoryName:'Cards',x:10,y:20,source:'fixture',verification:'game_files'}];await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-23',items}}));await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-open-panel').waitFor({state:width<850?'visible':'hidden'});
     const b=await page.evaluate(()=>{const map=document.getElementById('atlas-stage').getBoundingClientRect(),p=document.getElementById('atlas-control-panel'),panel=p.getBoundingClientRect();return {mapTop:map.top,mapWidth:map.width,mapLeft:map.left,mapBottom:map.bottom,panelRight:panel.right,panelTop:panel.top,open:p.open,overflow:document.documentElement.scrollWidth-innerWidth};});
     assert.ok(b.mapTop<360,'Map should be immediately accessible '+JSON.stringify(b));assert.ok(b.overflow<=2,'Workspace overflow '+JSON.stringify(b));
     if(width>850){assert.equal(b.open,true);assert.ok(b.mapLeft>=b.panelRight);assert.ok(b.mapWidth>width*.6);}
     else{assert.equal(b.open,false);assert.ok(b.panelTop>b.mapBottom);await page.locator('#atlas-open-panel').click();assert.equal(await page.locator('#atlas-control-panel').evaluate(e=>e.open),true);await page.locator('#atlas-back-map').click();assert.equal(await page.locator('#atlas-control-panel').evaluate(e=>e.open),false);}
    }finally{await ctx.close();}
   }
  });
  await runCase('Player dashboard, pinned objective deep links and global search',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:850},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const items=[{key:'dash-card',name:'Test Card',category:'card',categoryName:'Trading Cards',group:'Collectibles',x:10,y:20,source:'fixture',verification:'game_files'},{key:'dash-card2',name:'Second Card',category:'card',categoryName:'Trading Cards',group:'Collectibles',x:30,y:40,source:'fixture',verification:'game_files'}];await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-23',items}}));await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false,firebase:null}}));await page.addInitScript(()=>{if(sessionStorage.getItem('dash-seed'))return;sessionStorage.setItem('dash-seed','yes');localStorage.setItem('vc-leonida-atlas-found-v1',JSON.stringify({'dash-card':true}));localStorage.setItem('vc-leonida-atlas-pins-v1',JSON.stringify({'category:card':{type:'category',name:'Trading Cards',value:'card'}}));});
    await page.goto(BASE+'index.html');await page.locator('[data-dash="objectives"] progress').waitFor();assert.match(await page.locator('[data-dash="objectives"]').textContent(),/1 \/ 2/);await page.locator('[data-dash="objectives"] a').first().click();await page.locator('#collect-map-frame').waitFor({state:'visible'});assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);await page.goto(BASE+'index.html');await page.locator('#vch-global-search').waitFor({state:'attached'});await page.locator('.vch-global-search-button').click();await page.locator('#vch-global-search input').fill('Second Card');await page.locator('#vch-global-search select').selectOption('map');await page.locator('#vch-global-search button[type=submit]').click();await page.locator('.vch-search-result').filter({hasText:'Second Card'}).click();await page.locator('#collect-map-frame').waitFor({state:'visible'});assert.match(await page.locator('#collect-map-selected').textContent(),/Second Card/);
   }finally{await ctx.close();}
  });
  await runCase('Acquisition wishlist and manual map route preserve progression',async()=>{
    const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
    try{const page=await ctx.newPage();const items=[{key:'route-a',name:'Route Car',category:'car',categoryName:'Standout Vehicles',group:'Vehicles',x:10,y:20,source:'fixture',verification:'game_files'},{key:'route-b',name:'Route Bike',category:'car',categoryName:'Standout Vehicles',group:'Vehicles',x:40,y:50,source:'fixture',verification:'game_files'}];await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-24',items}}));await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false,firebase:null}}));await page.goto(BASE+'guide-vehicles.html');await page.waitForFunction(()=>!!window.VCHAcquisition);await page.locator('[data-plan-starter]').click();assert.equal(await page.locator('.vch-plan-card').count(),16);await page.getByLabel('Vehicle Protection',{exact:true}).selectOption('both');assert.equal(await page.locator('.vch-plan-card').count(),2);assert.match(await page.locator('.vch-plan-card').filter({hasText:'Emancipator Stallion'}).textContent(),/Fixed roof/);await page.getByLabel('Vehicle Protection',{exact:true}).selectOption('all');await page.getByLabel('Unlock Chapter',{exact:true}).selectOption('3');assert.equal(await page.locator('.vch-plan-card').count(),3);await page.getByLabel('Unlock Chapter',{exact:true}).selectOption('all');await page.getByLabel("Vanessa's Growler Status",{exact:true}).selectOption('Registered / Completed');await page.reload();await page.waitForFunction(()=>!!window.VCHAcquisition);assert.match(await page.locator('[data-plan-summary]').textContent(),/1 \/ 16 Completed/);
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#collect-map-list button').filter({hasText:'Route Car'}).click();await page.locator('#atlas-route-add').click();await page.locator('#collect-map-list button').filter({hasText:'Route Bike'}).click();await page.locator('#atlas-route-add').click();assert.match(await page.locator('#atlas-route-count').textContent(),/2 Stops/);await page.reload();await page.locator('#collect-map-frame').waitFor({state:'visible'});assert.match(await page.locator('#atlas-route-count').textContent(),/2 Stops/);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vc-leonida-atlas-found-v1')||'{}')['route-a']===true),false);
    }finally{await ctx.close();}
  });
  await runCase('Pinned categories, exact locations and combined quick filters persist',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const items=[{key:'p-card',name:'Test Card',category:'card',categoryName:'Trading Cards',group:'Collectibles',x:10,y:20,source:'fixture',verification:'game_files'},{key:'p-car',name:'Test Car',category:'car',categoryName:'Standout Vehicles',group:'Vehicles',x:30,y:40,source:'fixture',verification:'game_files'},{key:'p-other',name:'Other Car',category:'car',categoryName:'Standout Vehicles',group:'Vehicles',x:50,y:60,source:'fixture',verification:'game_files'}];
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-23',items}}));await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-category-panel').evaluate(e=>e.open=true);await page.locator('#atlas-category-search').fill('Trading Cards');await page.getByRole('button',{name:'Pin Trading Cards',exact:true}).click();await page.locator('#atlas-category-panel').evaluate(e=>e.open=false);
    await page.locator('#collect-map-list button').filter({has:page.getByText('Test Car',{exact:true})}).click();await page.locator('#atlas-pin-location').click();assert.equal(await page.locator('.atlas-pin-shortcut').count(),2);
    await page.locator('[data-pin-id="category:card"]').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/1 Locations/);await page.locator('[data-pin-id="location:p-car"]').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);await page.locator('#atlas-reset-filters').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/3 Locations/);
    await page.reload();await page.locator('#collect-map-frame').waitFor({state:'visible'});assert.equal(await page.locator('.atlas-pin-shortcut').count(),2);await page.locator('#atlas-pinned-only').click();assert.match(await page.locator('#atlas-results-summary').textContent(),/2 Locations/);
    await page.getByRole('button',{name:'Unpin Test Car',exact:true}).click();assert.equal(await page.locator('.atlas-pin-shortcut').count(),1);assert.match(await page.locator('#atlas-results-summary').textContent(),/1 Locations/);
   }finally{await ctx.close();}
  });
  await runCase('Styled searchable atlas pickers retain native filter state',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();const items=Array.from({length:12},(_,i)=>({key:'picker-'+i,name:'Test '+i,group:'Collectibles',category:'card',categoryName:'Cards',x:-3500+i*20,y:1000,area:'Area '+i,source:'fixture',verification:'game_files'}));
    await page.route('**/data/atlas/places.json',r=>r.fulfill({json:{schema:1,importedAt:'2026-12-23',items}}));
    await page.goto(BASE+'guide-collectible-map.html');await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);
    await page.locator('[data-picker-for="atlas-area"]').click();await page.locator('#atlas-picker .atlas-picker-search').fill('Area 11');await page.locator('#atlas-picker .atlas-picker-option').filter({hasText:'Area 11'}).click();
    assert.equal(await page.locator('#atlas-area').inputValue(),'Area 11');assert.match(await page.locator('#atlas-results-summary').textContent(),/1 Locations/);assert.match(await page.locator('[data-picker-for="atlas-area"]').textContent(),/Area 11/);
    await page.locator('#atlas-reset-filters').click();assert.match(await page.locator('[data-picker-for="atlas-area"]').textContent(),/All Areas/);await page.locator('[data-picker-for="atlas-style"]').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#atlas-picker').isVisible(),false);
   }finally{await ctx.close();}
  });
  await runCase('Cloud accounts remain optional before provider activation',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{const page=await ctx.newPage();await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false,firebase:null}}));await page.goto(BASE+'login.html');await page.waitForFunction(()=>document.getElementById('cloud-status').textContent.includes('Not Yet Activated'));assert.equal(await page.locator('#cloud-unavailable').isVisible(),true);assert.equal(await page.locator('#cloud-guest').isVisible(),false);await page.goto(BASE+'guide-progress.html');await page.locator('.vch-backup-panel > summary').filter({hasText:'Progress Backup & Restore'}).click();assert.equal(await page.locator('#player-backup-export').isVisible(),true);}finally{await ctx.close();}
  });
  await runCase('Guides are separate pages with consent-only spoiler reveals',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'guides.html',{waitUntil:'load'});
    assert.equal(await page.locator('#guide-directory').isVisible(),true);
    assert.equal(await page.locator('.guide-directory-card:visible').count(),29);
    await page.locator('#guides-search').fill('unwanted attention');
    assert.equal(await page.locator('.guide-directory-card:visible').count(),1);
    await page.locator('#guides-reset').click();
    await page.goto(BASE+'guide-missions.html',{waitUntil:'load'});
    let networkCalls=0;
    page.on('request',request=>{if(request.url().includes('data/guides-spoilers.json'))networkCalls++;});
    const reveal=page.locator('[data-guide-reveal="unwanted-attention"]');
    const panel=page.locator('#mission-unwanted-reveal');
    assert.equal(await panel.isVisible(),false);
    assert.equal(networkCalls,0);
    await page.evaluate(()=>localStorage.setItem('vice-launch-preferences-v1',JSON.stringify({strict:true})));
    await page.reload({waitUntil:'load'});
    await page.locator('[data-guide-reveal="unwanted-attention"]').click();
    assert.equal(await page.locator('#mission-unwanted-reveal').isVisible(),false);
    assert.equal(networkCalls,0,'Strict lock must prevent spoiler JSON requests');
    await page.evaluate(()=>localStorage.setItem('vice-launch-preferences-v1',JSON.stringify({strict:false})));
    await page.reload({waitUntil:'load'});
    await page.locator('[data-guide-reveal="unwanted-attention"]').click();
    await page.locator('#mission-unwanted-reveal').waitFor({state:'visible'});
    assert.equal(networkCalls,1);
    assert.match(await page.locator('#mission-unwanted-reveal').textContent(),/Imponte Phoenix/i);
    await page.locator('[data-guide-reveal="unwanted-attention"]').click();
    assert.equal(await page.locator('#mission-unwanted-reveal').isVisible(),false);
    assert.equal(await page.locator('#mission-unwanted-reveal').textContent(),'');
    await page.goto(BASE+'guide-exploration.html',{waitUntil:'load'});
    assert.equal(await page.locator('#explore-cars').isVisible(),true);
    assert.equal(await page.locator('#controls-aim').count(),0);
    await page.goto(BASE+'guide-controls.html',{waitUntil:'load'});
    assert.equal(await page.locator('#controls-ui').isVisible(),true);
    await page.goto(BASE+'guide-completion.html',{waitUntil:'load'});
    const tracker=page.locator('#completion-master-reveal');
    assert.equal(await tracker.isVisible(),false);
    await page.locator('[data-guide-reveal="completion-master-tracker"]').click();
    await page.waitForFunction(()=>document.querySelectorAll('.guide-tracker-row').length===35);
    const sourceSection=page.locator('#completion-master');assert.equal(await sourceSection.locator('.source-credit').count(),1);assert.equal(await sourceSection.locator('.source-credit a[href*="gta-6-100-completion-checklist-guide"]').count(),1);
    assert.equal(await tracker.isVisible(),true);
    await page.locator('[data-req="r01"]').fill('1');
    assert.match(await page.locator('.guide-tracker-summary').textContent(),/1\/35/);
    await page.locator('.guide-tracker-controls select').selectOption('story');
    assert.equal(await page.locator('.guide-tracker-row:visible').count(),12);
    await page.locator('.guide-tracker-outstanding input').check();
    assert.equal(await page.locator('.guide-tracker-row:visible').count(),11);
    await page.reload({waitUntil:'load'});
    await page.locator('[data-guide-reveal="completion-master-tracker"]').click();
    await page.waitForFunction(()=>document.querySelectorAll('.guide-tracker-row').length===35);
    assert.equal(await page.locator('[data-req="r01"]').inputValue(),'1');
    await page.locator('input[data-guide-target="vehicles"]').fill('35');
    assert.equal(await page.locator('#guide-target-status').textContent(),'0 of 6 goals reached · saved on this device only');
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('input[data-guide-target="vehicles"]').inputValue(),'35');
    await page.locator('#guide-target-reset').click();
    assert.equal(await page.locator('input[data-guide-target="vehicles"]').inputValue(),'0');
    await page.locator('input[data-guide-check="story"]').check();
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('input[data-guide-check="story"]').isChecked(),true);
    await page.locator('#guide-reset').click();
    assert.equal(await page.locator('input[data-guide-check="story"]').isChecked(),false);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('later chapter guides, trophy reveals and collectible planning',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let spoilerRequests=0;
    page.on('request',r=>{if(r.url().includes('data/guides-spoilers.json'))spoilerRequests++;});
    await page.goto(BASE+'guide-chapter-2.html',{waitUntil:'load'});
    assert.equal(await page.locator('#guide-chapter-2').isVisible(),true);
    assert.equal(spoilerRequests,0,'No passive chapter spoiler loading');
    await page.locator('[data-guide-reveal="chapter-2-milestones"]').click();
    await page.locator('#chapter-2-route-panel').waitFor({state:'visible'});
    assert.equal(spoilerRequests,1);
    assert.match(await page.locator('#chapter-2-route-panel').textContent(),/Overnight Charges/);
    await page.goto(BASE+'guide-trophies.html',{waitUntil:'load'});
    assert.equal(await page.locator('#guide-trophies').isVisible(),true);
    await page.locator('[data-guide-reveal="trophy-story-examples"]').click();
    await page.locator('#trophy-choices-panel').waitFor({state:'visible'});
    assert.match(await page.locator('#trophy-choices-panel').textContent(),/Just Like Paradise/);
    await page.goto(BASE+'guide-choices.html',{waitUntil:'load'});
    assert.equal(await page.locator('#choices-endings-panel').isVisible(),false);
    await page.locator('[data-guide-reveal="choices-bridge"]').click();
    await page.locator('#choices-endings-panel').waitFor({state:'visible'});
    assert.match(await page.locator('#choices-endings-panel').textContent(),/Swim for it/);
    await page.goto(BASE+'guide-collectibles.html',{waitUntil:'load'});
    assert.equal(await page.locator('.guide-requirements-table tbody tr').count(),11);
    await page.locator('[data-progress-task="cards"]').check();
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('[data-progress-task="cards"]').isChecked(),true);
    await page.locator('[data-guide-progress-reset]').click();
    assert.equal(await page.locator('[data-progress-task="cards"]').isChecked(),false);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('mission pages and map load only on deliberate action',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();let requests=0;
    await page.route('**/data/atlas/places.json',route=>route.fulfill({json:{schema:1,importedAt:'2026-12-19',items:[{key:'test-card',name:'Card 1',group:'Collectibles',category:'card',categoryName:'Cards',x:10,y:20,source:'gtavimap',verification:'game_files'}]}}));
    await page.route('https://www.rockstargames.com/VI/_next/static/media/**',route=>route.abort());
    page.on('request',r=>{if(r.url().includes('guides-spoilers.json'))requests++;});
    await page.goto(BASE+'mission-gear-up.html');
    assert.equal(requests,0);
    assert.equal(await page.locator('#mission-steps').isVisible(),false);
    assert.equal(await page.locator('#mission-image-panel img').count(),0);
    await page.locator('[data-guide-reveal="gear-up"]').click();
    await page.locator('#mission-steps').waitFor({state:'visible'});
    assert.match(await page.locator('#mission-steps').textContent(),/Andrew/);
    await page.goto(BASE+'guide-collectible-map.html');
    await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
    assert.equal(await page.locator('#collect-map-canvas').isVisible(),true);
    await page.locator('#atlas-filter-settings').evaluate(e=>e.open=true);await page.locator('#collect-map-category').selectOption('card');
    assert.match(await page.locator('#collect-map-page').textContent(),/1 [Rr]esults/);
    await page.evaluate(()=>localStorage.setItem('vice-launch-preferences-v1',JSON.stringify({strict:true})));
    await page.reload();await page.locator('#collect-map-frame').waitFor({state:'visible'});await page.locator('#atlas-control-panel').evaluate(e=>e.open=true);
    assert.equal(await page.locator('#collect-map-frame iframe').count(),0);
    await page.locator('#collect-map-hide').click();
    assert.equal(await page.locator('#collect-map-frame iframe').count(),0);
   }finally{await ctx.close();}
  });
  await runCase('post-launch routes remain genuinely separate',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();
    await page.goto(BASE+'index.html',{waitUntil:'load'});
    assert.equal(await page.locator('#hub-intro').isVisible(),true);
    assert.equal(await page.locator('#count-grid').count(),0);
    assert.equal(await page.locator('#guide-content').count(),0);
    assert.equal(await page.locator('#gallery-grid').count(),0);
    await page.goto(BASE+'player-hub.html',{waitUntil:'load'});
    assert.equal(await page.locator('#player-checklist').isVisible(),true);
    assert.equal(await page.locator('#hub-news-grid').count(),0);
    await page.locator('[data-player-task="console"]').check();
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('[data-player-task="console"]').isChecked(),true);
    await page.locator('#player-reset').click();
    assert.equal(await page.locator('[data-player-task="console"]').isChecked(),false);
    await page.goto(BASE+'countdown-archive.html',{waitUntil:'load'});
    assert.equal(await page.locator('#countdown-panel').count(),1);
    assert.equal(await page.locator('#hub-intro').count(),0);
   }finally{await ctx.close();}
  });
  await runCase('Visible trophy completion, persistence and remaining filter',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();
    await page.route('**/assets/cloud-config.json',r=>r.fulfill({json:{enabled:false,firebase:null}}));
    await page.route('**/data/knowledge/trophies.json',r=>r.fulfill({json:{schema:1,importedAt:'test',license:'test',rows:[{id:'t1',name:'Example Trophy',group:'Bronze',fields:{description:'Example requirement',grade:'bronze',gamerscore:0,hidden:false,missable:false,spoiler:false,url:'https://example.com/trophy'}},{id:'t2',name:'Another Trophy',group:'Silver',fields:{description:'Another requirement'}}]}}));
    await page.route('**/data/trophy-guides.json',r=>r.fulfill({json:{schema:1,guides:[{name:'Example Trophy',category:'Quick Unlocks',when:'Free roam',steps:['Finish the example objective.'],tip:'Use the example shortcut.',link:'guide-progress.html',source:'https://example.com/guide'}]}}));
    await page.goto(BASE+'guide-all-trophies.html');
    const check=page.getByRole('checkbox',{name:'Earned Example Trophy',exact:true});
    await check.waitFor({state:'visible'});
    assert.equal(await page.locator('#record-t1 details').evaluate(e=>e.open),false);assert.ok(await page.getByText('Example requirement',{exact:true}).isVisible());await page.locator('#record-t1 details summary').click();assert.ok(await page.getByText('Not Missable',{exact:true}).isVisible());assert.ok(await page.getByText('Finish the example objective.',{exact:true}).isVisible());assert.ok(await page.getByText('Use the example shortcut.',{exact:true}).isVisible());assert.equal(await page.locator('#record-t1').getByText('false',{exact:true}).count(),0);
    await check.check();
    assert.ok((await page.locator('#knowledge-progress-panel').textContent()).includes('1 / 2 Earned'));
    await page.reload();await check.waitFor({state:'visible'});assert.equal(await check.isChecked(),true);
    await page.locator('#knowledge-outstanding').check();assert.equal(await check.count(),0);
    await page.locator('#knowledge-outstanding').uncheck();await check.uncheck();
    assert.ok((await page.locator('#knowledge-progress-panel').textContent()).includes('0 / 2 Earned'));
   }finally{await ctx.close();}
  });
  await runCase('regional midnight and background clock recovery',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},
    timezoneId:'Australia/Sydney',serviceWorkers:'block',reducedMotion:'reduce'});
   try{
    const page=await ctx.newPage();
    await page.clock.install({time:new Date('2026-11-18T12:59:58.000Z')});
    await page.goto(BASE+'countdown-archive.html',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.ViceCountdown);
    assert.equal((await page.evaluate(()=>window.ViceCountdown.getState())).launched,false);
    assert.equal(await page.evaluate(()=>window.VicePageRouter.isLaunchProtected()),true);
    assert.equal(await page.locator('#vc-cinema-preview').count(),0);
    assert.equal(await page.locator('#vc-cinema-sim-controls').count(),0);
    assert.equal(await page.locator('#vc-cinema-restart').count(),0);
    assert.equal((await page.evaluate(()=>window.ViceCinematicLaunch.getState())).mode,'real');
    assert.equal(await page.locator('#vc-cinema').isVisible(),true);
    await page.clock.runFor(2200);
    assert.equal((await page.evaluate(()=>window.ViceCountdown.getState())).launched,true);
    assert.equal(await page.evaluate(()=>window.VicePageRouter.isLaunchProtected()),true);
    assert.equal(await page.locator('#vc-cinema-welcome').isVisible(),true);
    assert.equal(await page.locator('#launch-state').isVisible(),true);
    assert.equal(await page.locator('#count-grid').isVisible(),false);
    const state=await page.evaluate(()=>window.ViceCountdown.getState());
    assert.equal(state.selectedZone,'Australia/Sydney');
    // At Sydney midnight, Los Angeles is still waiting for its own midnight.
    await page.locator('#timezone').selectOption('America/Los_Angeles');
    assert.equal((await page.evaluate(()=>window.ViceCountdown.getState())).launched,false);
    await page.locator('#timezone').selectOption('Australia/Sydney');
    assert.equal((await page.evaluate(()=>window.ViceCountdown.getState())).launched,true);
    // Moving ahead a full day must refresh elapsed time without 345,600 timer ticks.
    await page.clock.fastForward(24*60*60*1000);
    assert.ok((await page.locator('#launch-elapsed').textContent()).includes('1D'));
    // Switching the selected region already closed the cinema; the guard
    // should be inactive well after launch without clicking a hidden Exit.
    assert.equal(await page.evaluate(()=>window.VicePageRouter.isLaunchProtected()),false);
    assert.equal(await page.locator('#vc-cinema').isVisible(),false);
    await page.locator('#vc-cinema-reopen').click();
    assert.equal(await page.locator('#vc-cinema-welcome').isVisible(),true);
    await page.locator('#vc-cinema-close').click();
   }finally{await ctx.close();}
  });
  await runCase('late arrival still sees midnight welcome and can reopen it',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},
    timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-11-18T13:00:25.000Z')});
    await page.goto(BASE+'countdown-archive.html',{waitUntil:'load'});
    await page.waitForFunction(()=>window.ViceCinematicLaunch?.getState().phase==='launched');
    assert.equal((await page.evaluate(()=>window.ViceCountdown.getState())).launched,true);
    assert.equal(await page.locator('#vc-cinema-welcome').isVisible(),true);
    assert.equal(await page.locator('#vc-cinema-preview').count(),0);
    await page.locator('#vc-cinema-close').click();
    assert.equal(await page.locator('#vc-cinema-reopen').isVisible(),true);
    assert.ok((await page.locator('#vc-cinema-reopen').textContent()).includes('View Welcome Screen'));
    await page.locator('#vc-cinema-reopen').click();
    assert.equal(await page.locator('#vc-cinema-welcome').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.ViceCinematicLaunch.getState())).mode,'real');
    await page.locator('#vc-cinema-close').click();
    await page.clock.fastForward(12*60*1000);
    assert.equal(await page.locator('#vc-cinema-reopen').isVisible(),true);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('launch kit persists checklist and protects separate pages',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},
    timezoneId:'Australia/Sydney',acceptDownloads:true,serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'launch-kit.html',{waitUntil:'load'});
    await page.waitForFunction(()=>document.body.classList.contains('vc-launch-kit-ready'));
    assert.equal(await page.locator('#kit-check-items input').count(),6);
    assert.ok(await page.evaluate(()=>Number.isFinite(window.ViceCountdown.getState().release)));
    await page.locator('#kit-platform').selectOption('PS5');
    await page.locator('#kit-check-items input[data-task="preload"]').check();
    assert.equal(await page.locator('#kit-check-count').textContent(),'1 of 6 Ready');
    const dl=page.waitForEvent('download');
    await page.locator('#kit-calendar').click();
    const cal=await dl;
    assert.ok(cal.suggestedFilename().endsWith('.ics'));
    assert.ok(fs.readFileSync(await cal.path(),'utf8').includes('BEGIN:VCALENDAR'));
    await page.locator('#kit-strict').check();
    await page.goto(BASE+'leonida-files.html',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.ViceOfficialIntel);
    assert.equal(await page.locator('#guide-toggle').isDisabled(),true);
    assert.equal(await page.locator('#guide-content').isVisible(),false);
    await page.goto(BASE+'media.html',{waitUntil:'load'});
    assert.equal(await page.locator('#media-toggle').isDisabled(),true);
    await page.goto(BASE+'news.html',{waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelectorAll('#news-grid .news-card').length===27);
    assert.equal(await page.locator('#news-grid img.news-visual-image[src]').count(),0);
    await page.goto(BASE+'launch-kit.html',{waitUntil:'load'});
    await page.locator('#kit-strict').uncheck();
    assert.equal(await page.locator('#kit-check-count').textContent(),'1 of 6 Ready');
    assert.equal(await page.locator('#kit-platform').inputValue(),'PS5');
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('approved news categories, source links and image fallbacks',async()=>{
   const ctx=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'news.html?category=updates',{waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelectorAll('#news-grid .news-card').length===27);
    assert.equal(await page.locator('#news-grid .news-card:visible').count(),21);
    await page.locator('.news-tools [data-filter="preload"]').click();
    assert.equal(await page.locator('#news-grid .news-card:visible').count(),1);
    assert.equal(new URL(page.url()).searchParams.get('category'),'preload');
    assert.equal(await page.locator('#news-grid .news-card a[target="_blank"]').count(),27);
    assert.equal(await page.locator('#news-grid .news-visual img[data-official-image]').count(),22);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Leonida details loaded only after explicit reveal',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];let guideCalls=0;
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('/data/official-guide.json'))guideCalls++;});
    await page.goto(BASE+'leonida-files.html?category=places',{waitUntil:'load'});
    assert.equal(guideCalls,0);
    assert.equal(await page.locator('#guide-grid img').count(),0);
    await page.locator('#guide-toggle').click();
    await page.waitForFunction(()=>window.ViceOfficialIntel.getState().revealed);
    assert.equal(guideCalls,1);
    assert.equal(await page.locator('#guide-grid .vc-intel-card').count(),6);
    await page.locator('#guide-filters [data-guide-filter="characters"]').click();
    assert.equal(await page.locator('#guide-grid .vc-intel-card').count(),8);
    assert.equal(new URL(page.url()).searchParams.get('category'),'characters');
    await page.locator('#guide-hide').click();
    assert.equal(await page.locator('#guide-grid .vc-intel-card').count(),0);
    assert.equal(await page.locator('#guide-grid img').count(),0);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('media gallery opt-in, filtering and keyboard navigation',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'media.html?category=Characters',{waitUntil:'load'});
    assert.equal(await page.locator('#media-content').isVisible(),false);
    await page.locator('#media-toggle').click();
    await page.waitForFunction(()=>document.querySelectorAll('#gallery-grid .viewer-tile').length>0);
    assert.equal(await page.locator('#gallery-filters [data-category="Characters"]').getAttribute('aria-pressed'),'true');
    await page.locator('#gallery-grid .viewer-tile').first().click();
    assert.equal(await page.locator('#gallery-modal').evaluate(m=>m.open),true);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#gallery-modal').evaluate(m=>m.open),false);
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('Vice City history timeline, radio and opt-in comparison',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},
    timezoneId:'Australia/Sydney',serviceWorkers:'block',reducedMotion:'reduce'});
   try{
    const page=await ctx.newPage(),errors=[],requests=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(request.url().includes('/VI/_next/static/media/Vice_City_'))requests.push(request.url());});
    await page.goto(BASE+'vice-city-history.html',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.ViceHistory);
    assert.equal(await page.locator('[data-vh-era]:visible').count(),1);
    await page.locator('[data-vh-year="1997"]').click();
    assert.equal(await page.locator('[data-vh-era="1997"]').isVisible(),true);
    await page.locator('[data-vh-year="2012"]').click();
    assert.equal(await page.locator('[data-vh-era="2012"]').isVisible(),true);
    await page.locator('[data-vh-year="2006"]').click();
    assert.equal(await page.locator('[data-vh-era="2006"]').isVisible(),true);
    await page.locator('[data-vh-station="vrock"]').click();
    assert.equal(await page.locator('#vh-radio-name').textContent(),'V-Rock');
    // Archive filters and gallery remain accessible without the modern reveal.
    assert.equal(await page.locator('[data-vh-place]').count(),12);
    assert.equal(await page.locator('[data-vh-vehicle]').count(),12);
    assert.equal(await page.locator('[data-vh-gallery-index]').count(),8);
    assert.equal(await page.locator('.vh-place .vh-open-art img').count(),12);
    assert.equal(await page.locator('.vh-people .vh-open-art img').count(),4);
    assert.equal(await page.locator('.vh-vehicle-card .vh-open-art img').count(),12);
    assert.equal(await page.locator('.vh-era-photo img').count(),5);
    await page.locator('.vh-place .vh-open-art').first().click();
    assert.equal(await page.locator('#vh-visual-dialog').evaluate(el=>el.open),true);
    assert.ok((await page.locator('#vh-visual-image').getAttribute('src')).includes('OceanBeach'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#vh-visual-dialog').evaluate(el=>el.open),false);
    await page.locator('.vh-vehicle-card .vh-open-art').first().click();
    assert.ok((await page.locator('#vh-visual-image').getAttribute('src')).includes('infernus.webp'));
    await page.keyboard.press('Escape');
    await page.locator('[data-vh-year="2026"]').click();
    assert.equal(await page.locator('#vh-era-2026-image').getAttribute('src'),null);
    assert.equal(requests.length,0,'GTA VI images loaded without an explicit reveal');
    await page.locator('#vh-era-show-image').click();
    assert.ok((await page.locator('#vh-era-2026-image').getAttribute('src')).includes('Vice_City_01'));
    await page.locator('#vh-era-show-image').click();
    assert.equal(await page.locator('#vh-era-2026-image').getAttribute('src'),null);
    await page.locator('[data-vh-year="2006"]').click();
    await page.locator('[data-vh-station="wave"]').click();
    assert.ok((await page.locator('#vh-radio-art').getAttribute('src')).includes('Adam_Fist_Wave'));
    await page.locator('[data-vh-station="vrock"]').click();
    await page.locator('[data-vh-place-filter="nightlife"]').click();
    assert.equal(await page.locator('[data-vh-place]:visible').count(),2);
    await page.locator('[data-vh-place-filter="all"]').click();
    assert.equal(await page.locator('[data-vh-place]:visible').count(),12);
    await page.locator('[data-vh-vehicle-filter="bikes"]').click();
    assert.equal(await page.locator('[data-vh-vehicle]:visible').count(),3);
    await page.locator('[data-vh-vehicle-filter="all"]').click();
    assert.equal(await page.locator('[data-vh-vehicle]:visible').count(),12);
    await page.locator('[data-vh-gallery-index="0"]').click();
    assert.equal(await page.locator('#vh-gallery-dialog').evaluate(el=>el.open),true);
    assert.ok((await page.locator('#vh-gallery-full').getAttribute('src')).includes('ps2-23'));
    await page.keyboard.press('ArrowRight');
    assert.ok((await page.locator('#vh-gallery-full').getAttribute('src')).includes('ps2-01'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#vh-gallery-dialog').evaluate(el=>el.open),false);
    await page.locator('[data-vh-memory="0"]').check();
    await page.locator('[data-vh-memory="4"]').check();
    assert.equal(await page.locator('#vh-memory-count').textContent(),'2 / 8 Memories');
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>!!window.ViceHistory);
    assert.equal(await page.locator('[data-vh-memory="0"]').isChecked(),true);
    assert.equal(await page.locator('[data-vh-memory="4"]').isChecked(),true);
    await page.locator('#vh-memory-reset').click();
    assert.equal(await page.locator('#vh-memory-count').textContent(),'0 / 8 Memories');
    assert.ok(requests.length>=1,'The deliberately revealed timeline screenshot was never requested');
    await page.locator('[data-vh-compare="cars"]').click();
    assert.ok((await page.locator('#vh-then-image').getAttribute('src')).includes('ps2-09'));
    await page.locator('[data-vh-compare="city"]').click();
    assert.equal(await page.locator('#vh-preview-overlay').isVisible(),true);
    assert.equal(await page.locator('#vh-compare-reveal-inline').isVisible(),true);
    assert.equal(await page.locator('#vh-modern-image').getAttribute('src'),null);
    await page.locator('#vh-compare-reveal-inline').click();
    assert.equal((await page.evaluate(()=>window.ViceHistory.getState())).revealed,true);
    assert.equal(await page.locator('#vh-preview-overlay').isVisible(),false);
    assert.ok((await page.locator('#vh-modern-image').getAttribute('src')).includes('Vice_City_03'));
    await page.locator('[data-vh-compare="water"]').click();
    assert.ok((await page.locator('#vh-modern-image').getAttribute('src')).includes('Vice_City_05'));
    await page.locator('#vh-compare-reveal').click();
    assert.equal(await page.locator('#vh-modern-image').getAttribute('src'),null);
    await page.goto(BASE+'launch-kit.html',{waitUntil:'load'});
    await page.waitForFunction(()=>document.body.classList.contains('vc-launch-kit-ready'));
    await page.locator('#kit-strict').check();
    await page.goto(BASE+'vice-city-history.html',{waitUntil:'load'});
    assert.equal(await page.locator('#vh-compare-reveal').isDisabled(),true);
    assert.equal(await page.locator('#vh-compare-reveal-inline').isDisabled(),true);
    assert.equal(await page.locator('#vh-era-show-image').isDisabled(),true);
    assert.equal(await page.locator('#vh-era-2026-image').getAttribute('src'),null);
    assert.equal(await page.locator('#vh-modern-image').getAttribute('src'),null);
    assert.deepEqual(errors,[],'History page JavaScript errors');
   }finally{await ctx.close();}
  });
  await runCase('OBS Starting Soon, Countdown and Ending in 1920x1080 and scaled previews',async()=>{
   const browserSizes=[[1920,1080],[1280,720],[854,480]];
   for(const [width,height] of browserSizes){
    const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',
      timezoneId:'Australia/Sydney',reducedMotion:'reduce'});
    try{
     const page=await ctx.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     for(const scene of ['starting','countdown','ending']){
      const res=await page.goto(BASE+'obs/'+scene+'.html',{waitUntil:'load'});
      assert.equal(res.status(),200,scene+' page status');
      await page.waitForFunction(()=>!!window.OBSLaunchScenes);
      assert.equal(await page.evaluate(()=>window.OBSLaunchScenes.scene),scene);
      const bounds=await page.evaluate(()=>{
       const rect=document.getElementById('scene').getBoundingClientRect();
       return {left:rect.left,top:rect.top,width:rect.width,height:rect.height,
        overflow:document.documentElement.scrollWidth>innerWidth+1
        ||document.documentElement.scrollHeight>innerHeight+1};
      });
      assert.ok(!bounds.overflow,scene+' should never scroll');
      assert.ok(bounds.width<=width+1&&bounds.height<=height+1,scene+' scales to source size');
      assert.ok(bounds.width>width*.9&&bounds.height>height*.9,scene+' fills display');
      if(width===1920){
       const layout=await page.evaluate(()=>{
        const rect=selector=>{const b=document.querySelector(selector).getBoundingClientRect();
          return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,centerX:(b.left+b.right)/2};};
        return {content:rect('.content'),regions:rect('.region-status-board'),
          footer:rect('.scene-footer'),scene:rect('#scene')};
       });
       assert.ok(Math.abs(layout.content.centerX-960)<7,scene+' content centred');
       assert.ok(Math.abs(layout.regions.centerX-960)<7,scene+' release board centred');
       assert.ok(layout.content.bottom<layout.footer.top+1,scene+' content above footer');
       assert.ok(layout.regions.bottom<layout.content.top+10,scene+' region status clear of headline');
      }
      if(width===1920)await page.screenshot({
       path:path.join(SHOTS,'obs-'+scene+'-1920x1080.png'),fullPage:false});
     }
     assert.deepEqual(errors,[],'OBS scene JS exceptions');
    }finally{await ctx.close();}
   }
  });
  await runCase('OBS NZ and NSW release windows show correct live status',async()=>{
   const ctx=await browser.newContext({viewport:{width:1920,height:1080},
    timezoneId:'Pacific/Auckland',reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.clock.install({time:new Date('2026-11-18T10:59:58.000Z')});
    await page.goto(BASE+'obs/starting.html',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.OBSLaunchScenes);
    assert.equal(await page.locator('#obs-region-nz').getAttribute('data-status'),'upcoming');
    assert.equal(await page.locator('#obs-region-au').getAttribute('data-status'),'upcoming');
    assert.ok((await page.locator('#obs-nz-status').textContent()).includes('TO GO'));
    await page.clock.runFor(2200);
    assert.equal(await page.locator('#obs-nz-status').textContent(),'LIVE NOW');
    assert.equal(await page.locator('#obs-region-nz').getAttribute('data-status'),'live');
    assert.equal(await page.locator('#obs-region-au').getAttribute('data-status'),'upcoming');
    await page.clock.fastForward(2*60*60*1000);
    assert.equal(await page.locator('#obs-au-status').textContent(),'LIVE NOW');
    assert.equal(await page.locator('#obs-region-au').getAttribute('data-status'),'live');
    await page.goto(BASE+'obs/ending.html',{waitUntil:'load'});
    assert.equal(await page.locator('#obs-nz-status').textContent(),'LIVE NOW');
    assert.equal(await page.locator('#obs-au-status').textContent(),'LIVE NOW');
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('OBS Sydney midnight accuracy and launched state',async()=>{
   const ctx=await browser.newContext({viewport:{width:1920,height:1080},
    timezoneId:'Pacific/Auckland',reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    const page=await ctx.newPage();
    await page.clock.install({time:new Date('2026-11-18T12:59:58.000Z')});
    await page.goto(BASE+'obs/countdown.html',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.OBSLaunchScenes);
    assert.equal(await page.evaluate(()=>window.OBSLaunchScenes.getState().launched),false);
    assert.equal(await page.locator('#obs-hours').textContent(),'00');
    assert.equal(await page.locator('#obs-minutes').textContent(),'00');
    assert.ok(['02','01'].includes(await page.locator('#obs-seconds').textContent()));
    await page.clock.runFor(2200);
    assert.equal(await page.evaluate(()=>window.OBSLaunchScenes.getState().launched),true);
    assert.equal(await page.locator('#obs-launched').isVisible(),true);
    assert.equal(await page.locator('.countdown-tiles').isVisible(),false);
    assert.equal(await page.locator('#obs-launched').isVisible(),true);
    assert.equal(await page.locator('canvas').count(),0);
    const launchText=await page.locator('.launch-message strong').textContent();
    assert.ok(launchText.includes('WELCOME TO')&&launchText.includes('VICE CITY'));
    await page.goto(BASE+'obs/starting.html',{waitUntil:'load'});
    assert.equal(await page.locator('#obs-start-remaining').textContent(),'THE WAIT IS OVER');
   }finally{await ctx.close();}
  });
  await runCase('OBS transparent overlay and live scene styling',async()=>{
   const ctx=await browser.newContext({viewport:{width:1920,height:1080},
    serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'obs/countdown.html?overlay=1&channel=FOGGY',{waitUntil:'load'});
    await page.waitForFunction(()=>!!window.OBSLaunchScenes);
    const state=await page.evaluate(()=>({
     overlay:window.OBSLaunchScenes.overlay,
     body:document.body.classList.contains('is-overlay'),
     sceneBackground:getComputedStyle(document.querySelector('.scene')).backgroundColor,
     background:getComputedStyle(document.querySelector('.background')).display,
     channel:document.getElementById('obs-footer-right').textContent
    }));
    assert.equal(state.overlay,true);
    assert.equal(state.body,true);
    assert.equal(state.sceneBackground,'rgba(0, 0, 0, 0)');
    assert.equal(state.background,'none');
    assert.ok(state.channel.includes('FOGGY'));
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
  await runCase('PWA offline routes and updated shortcuts',async()=>{
   const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'allow',
    timezoneId:'Australia/Sydney'});
   try{
    const page=await ctx.newPage();
    await page.goto(BASE+'index.html',{waitUntil:'load'});
    await page.evaluate(async()=>await navigator.serviceWorker.ready);
    await page.waitForFunction(async()=>{
      const keys=await caches.keys();
      const key=keys.find(k=>/^vice-city-hub-v[1-9]\d*$/.test(k));
      if(!key||!navigator.serviceWorker.controller)return false;
      const cache=await caches.open(key);
      return !!(await cache.match('./news.html'))&&!!(await cache.match('./launch-kit.html'));
    });
    await ctx.setOffline(true);
    for(const route of ['news.html','launch-kit.html','media.html','vice-city-history.html']){
     const response=await page.goto(BASE+route,{waitUntil:'domcontentloaded'});
     assert.ok(response?.ok(),route+' offline navigation failed');
     assert.equal(await page.locator(route==='vice-city-history.html'?'#vh-title':'.page-lead h1').isVisible(),true);
    }
    assert.equal(await page.locator('[data-vh-year="2002"]').count(),1);
   }finally{await ctx.close();}
  });
 }finally{
  if(browser)await browser.close();
  server.kill('SIGTERM');
 }
 if(failures.length){console.error(failures.length+' readiness failure(s): '+failures.join(', '));
  console.error(serverLog.slice(0,350));process.exitCode=1;}
 else console.log('All v3.1 Chromium checks passed: responsive pages, midnight, spoilers, PWA and media.');
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});
