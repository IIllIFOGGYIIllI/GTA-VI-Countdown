/* v4.7: consent-only media and documented community map embed. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),locked=()=>document.documentElement.classList.contains('vc-strict-spoilers');
const media=$('mission-image-panel'),toggle=$('mission-image-toggle'),mediaStatus=$('mission-image-status');
function hideMedia(){if(!media)return;media.querySelector('img')?.remove();media.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='Show Official Setting Screenshot';}
toggle?.addEventListener('click',()=>{
 if(locked()){hideMedia();mediaStatus.textContent='Strict Spoiler Lock is active. Change it in The App to view images.';return;}
 if(!media.hidden){hideMedia();return;}
 const url=new URL(media.dataset.image);if(url.protocol!=='https:'||url.hostname!=='www.rockstargames.com')return;
 const image=document.createElement('img');image.alt='Official promotional screenshot for regional context';image.decoding='async';image.referrerPolicy='no-referrer';image.addEventListener('error',()=>{hideMedia();mediaStatus.textContent='Image unavailable. Visit the official Rockstar media gallery.';});
 media.prepend(image);image.src=url.href;media.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.textContent='Hide Screenshot';mediaStatus.textContent='';
});
const frame=$('collect-map-frame'),load=$('collect-map-load'),close=$('collect-map-hide'),status=$('collect-map-status'),category=$('collect-map-category'),style=$('collect-map-style');
function hideMap(message){if(!frame)return;frame.replaceChildren();frame.hidden=true;close.hidden=true;load.setAttribute('aria-expanded','false');load.textContent='Load Interactive Map';status.textContent=message||'Map closed. Load it again whenever you need it.';}
function showMap(){
 if(locked()){hideMap('Strict Spoiler Lock is active. Change it in The App to load the location viewer.');return;}
 const selected=category.value.split(',').filter(x=>/^[a-z]+$/.test(x)).join(',');
 if(!selected)return;
 const url=new URL('https://fbritoferreira.github.io/gta6/');url.searchParams.set('embed','1');url.searchParams.set('style',style.value==='day'?'day':'night');url.searchParams.set('kinds',selected);
 const iframe=document.createElement('iframe');iframe.title='Open GTA 6 Map — interactive Leonida collectibles';iframe.referrerPolicy='no-referrer';iframe.allowFullscreen=true;iframe.src=url.href;
 frame.replaceChildren(iframe);frame.hidden=false;close.hidden=false;load.setAttribute('aria-expanded','true');load.textContent='Apply Map Selection';status.textContent='Community map requested. If it does not load, use Open Full Provider Map.';
}
load?.addEventListener('click',showMap);close?.addEventListener('click',()=>hideMap());
function prefs(){if(locked()){if(media){hideMedia();mediaStatus.textContent='Strict Spoiler Lock is active.';}if(frame)hideMap('Strict Spoiler Lock is active.');}}
document.addEventListener('vice:preferences',prefs);window.addEventListener('pageshow',prefs);prefs();
})();