/* Vice City Hub · PWA v7.7.1 · Multi-page archive, approved material and offline fallback */
const CACHE='vice-city-hub-v59';
const CORE=[
  "./",
  "./index.html",
  "./player-hub.html",
  "./field-guide.html",
  "./leonida-map.html",
  "./story-journal.html",
  "./guides.html",
  "./guide-beginners.html",
  "./guide-money-police.html",
  "./guide-missions.html",
  "./guide-completion.html",
  "./guide-exploration.html",
  "./guide-controls.html",
  "./guide-chapter-2.html",
  "./guide-chapter-3.html",
  "./guide-chapter-4.html",
  "./guide-chapter-5.html",
  "./guide-trophies.html",
  "./guide-collectibles.html",
  "./guide-choices.html",
  "./mission-gone-fishing.html",
  "./mission-gear-up.html",
  "./mission-lab-fees.html",
  "./mission-just-a-scratch.html",
  "./mission-unwanted-attention.html",
  "./mission-pipework.html",
  "./mission-feng-shui.html",
  "./mission-coming-home.html",
  "./mission-shirleys-rum.html",
  "./mission-bigger-fish.html",
  "./guide-collectible-map.html",
  "./countdown-archive.html",
  "./launch-info.html",
  "./launch-kit.html",
  "./after-launch.html",
  "./news.html",
  "./patch-notes.html",
  "./mission-ch2-01.html",
  "./mission-ch2-02.html",
  "./mission-ch3-01.html",
  "./mission-ch3-02.html",
  "./mission-ch3-03.html",
  "./mission-ch3-04.html",
  "./mission-ch4-01.html",
  "./mission-ch4-02.html",
  "./mission-ch4-03.html",
  "./mission-ch5-01.html",
  "./mission-ch5-02.html",
  "./guide-progress.html",
  "./guide-session.html",
  "./guide-wishlist.html",
  "./guide-garages.html",
  "./guide-playthrough.html",
  "./guide-map-progress.html",
  "./guide-map-coverage.html",
  "./guide-verification.html",
  "./assets/atlas-verification.js?v=7.6.1",
  "./assets/atlas-verification.css?v=7.6.1",
  "./guide-collection-targets.html",
  "./guide-backups.html",
  "./guide-knowledge.html",
  "./guide-all-missions.html",
  "./guide-all-trophies.html",
  "./guide-collectible-directory.html",
  "./guide-location-directory.html",
  "./guide-challenges.html",
  "./guide-cheats.html",
  "./guide-mission-objectives.html",
  "./guide-characters.html",
  "./guide-properties.html",
  "./guide-interiors.html",
  "./guide-collection-sets.html",
  "./guide-requirements.html",
  "./guide-wildlife.html",
  "./assets/knowledge.js?v=5.0.0",
  "./assets/native-collectibles.js?v=5.0.1",
  "./assets/atlas-icons.js?v=5.7.0",
  "./assets/leonida-atlas.js?v=7.7.0",
  "./assets/atlas-selectors.js?v=6.2.0",
  "./assets/player-progress.js?v=6.3.0",
  "./assets/cloud-core.mjs?v=6.7.1",
  "./assets/cloud-sync.mjs?v=6.7.1",
  "./assets/cloud-account.css?v=6.7.1",
  "./assets/cloud-config.json",
  "./assets/player-progress.css?v=5.8.0",
  "./assets/leonida-atlas.css?v=7.7.0",
  "./assets/knowledge.css?v=5.0.0",
  "./assets/field-guide.css?v=1.0.0",
  "./assets/companion-theme.css?v=5.3.0",
  "./assets/interface-polish.css?v=7.4.1",
  "./guide-vehicles.html",
  "./guide-no-flushers.html",
  "./assets/no-flushers.js?v=5.7.0",
  "./assets/no-flushers.js?v=5.7.1",
  "./assets/no-flushers.css?v=5.7.0",
  "./guide-weapons.html",
  "./guide-missables.html",
  "./assets/companion.js?v=4.9.0",
  "./assets/companion.css?v=4.9.0",
  "./assets/patch-notes.css?v=4.8.0",
  "./leonida-files.html",
  "./media.html",
  "./app.html",
  "./login.html",
  "./vice-city-history.html",
  "./assets/vice-city-history.css?v=3.4.2",
  "./assets/vice-city-history.js?v=3.4.3",
  "./styles.css?v=2.2.0",
  "./assets/vice-city-theme.css?v=2.2.0",
  "./assets/mobile-experience.css?v=2.3.0",
  "./assets/site-pages.css?v=4.1.0",
  "./assets/story-journal.css?v=4.3.0",
  "./assets/guides.css?v=4.6.0",
  "./assets/guides-tracker.js?v=4.5.0",
  "./assets/guides.js?v=4.6.0",
  "./assets/guides.js?v=4.7.0",
  "./assets/guide-library.js?v=4.7.0",
  "./assets/guide-library.css?v=4.7.0",
  "./assets/guide-personal.js?v=4.6.0",
  "./assets/leonida-map.css?v=4.2.0",
  "./assets/leonida-map.js?v=4.2.0",
  "./assets/hub-home.css?v=4.4.0",
  "./assets/hub-home.js?v=4.2.0",
  "./assets/player-dashboard.js?v=7.2.0",
  "./assets/acquisition-planner.js?v=6.5.2",
  "./assets/acquisition-planner.css?v=6.5.2",
  "./assets/playthrough-planner.js?v=7.7.0",
  "./assets/playthrough-planner.css?v=6.6.0",
  "./data/playthrough-planner.json",
  "./data/trophy-guides.json",
  "./assets/player-dashboard.css?v=6.4.0",
  "./assets/player-hub.js?v=4.0.0",
  "./assets/after-launch.css?v=1.0.1",
  "./assets/after-launch.js?v=4.2.0",
  "./assets/launch-mode.css?v=2.4.0",
  "./assets/cinematic-launch.css?v=3.8.1",
  "./assets/site-pages.js?v=4.6.0",
  "./assets/session-tracker.js?v=7.3.0",
  "./assets/collection-board.js?v=7.7.0",
  "./app.js?v=3.1.0",
  "./assets/cinematic-launch.js?v=3.7.1",
  "./assets/region-clock.js?v=3.1.0",
  "./assets/launch-week.css?v=2.5.0",
  "./assets/launch-week-core.js?v=2.5.0",
  "./assets/launch-week.js?v=3.1.0",
  "./assets/editorial-images.css?v=2.9.1",
  "./assets/news.js?v=4.2.0",
  "./assets/official-guide.css?v=2.8.0",
  "./assets/official-guide.js?v=3.1.0",
  "./assets/media.js?v=3.1.0",
  "./assets/install.js?v=3.1.0",
  "./data/news.json?v=4.2.0",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/vice-city-skyline.svg",
  "./privacy.html",
  "./terms.html",
  "./spoilers.html"
];
// Optional Leonida story data and full screenshots are not pre-fetched.
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // Avoid a browser/CDN's locally cached outdated app-shell resources.
    await cache.addAll(CORE.map(path=>new Request(path,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>(k.startsWith('vice-city-countdown-')||k.startsWith('vice-city-hub-'))&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;

  // Documents are network-first: installed PWAs cannot remain on old HTML
  // simply because they already have a cached copy.
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request,{cache:'no-store'});
        if(response.ok){
          const copy=response.clone();
          event.waitUntil(caches.open(CACHE).then(c=>c.put(request,copy)));
        }
        return response;
      }catch{
        return (await caches.match(request)) ||
          (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  if(url.pathname.endsWith('/assets/cloud-config.json')){event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>caches.match('./assets/cloud-config.json')));return;}
  // Knowledge datasets may contain spoilers: never prefetch or persist them.
  if(url.pathname.includes('/data/knowledge/')||url.pathname.includes('/data/atlas/')){
    event.respondWith(fetch(request,{cache:'no-store'}));return;
  }

  // Story walkthrough data is intentionally NEVER pre-cached or saved by our SW.
  // The Guides UI requests it only after explicit visitor consent.
  if(url.pathname.endsWith('/data/guides-spoilers.json')){
    event.respondWith(fetch(request,{cache:'no-store'}));
    return;
  }

  // Editor-approved news always tries the live published JSON first.
  if(url.pathname.endsWith('/data/news.json')){
    event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE).then(c=>c.put(request,copy)));
      }
      return response;
    }).catch(async()=>await caches.match('./data/news.json?v=4.2.0') ||
      new Response('{"articles":[]}',{headers:{'Content-Type':'application/json'}})));
    return;
  }

  // Versioned assets are cache-first for quick repeat launches. Changes
  // always get a new URL version and cache namespace.
  event.respondWith(caches.match(request).then(cached=>cached ||
    fetch(request).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE).then(c=>c.put(request,copy)));
      }
      return response;
    })
  ));
});
