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
function prefs(){if(locked()&&media){hideMedia();mediaStatus.textContent='Strict Spoiler Lock is active.';}}document.addEventListener('vice:preferences',prefs);window.addEventListener('pageshow',prefs);prefs();
})();