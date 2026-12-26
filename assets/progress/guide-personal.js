/* Vice City Hub v4.6 — local-only planning checklist for collectibles. */
(()=>{
 'use strict';
 const group=document.querySelector('[data-guide-progress-group]');
 if(!group)return;
 const key='vice-city-hub-collectible-plan-v1';
 const boxes=[...group.querySelectorAll('[data-progress-task]')];
 const status=group.parentElement?.querySelector('.guide-progress-status');
 const reset=group.parentElement?.querySelector('[data-guide-progress-reset]');
 let done=[];
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))done=saved.filter(s=>typeof s==='string');}catch{}
 const paint=()=>{if(status)status.textContent=boxes.filter(b=>b.checked).length+' of '+boxes.length+' planning tasks complete';};
 for(const box of boxes){box.checked=done.includes(box.dataset.progressTask);box.addEventListener('change',()=>{
  try{localStorage.setItem(key,JSON.stringify(boxes.filter(b=>b.checked).map(b=>b.dataset.progressTask)));}catch{if(status)status.textContent='Storage unavailable. Selections are temporary.';return;}
  paint();
 });}
 reset?.addEventListener('click',()=>{for(const b of boxes)b.checked=false;try{localStorage.removeItem(key);}catch{}paint();});
 paint();
})();
