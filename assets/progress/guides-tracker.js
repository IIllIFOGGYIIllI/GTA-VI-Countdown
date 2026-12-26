/* Detailed GTA VI completion tracker: loaded only after an explicit reveal. */
window.ViceGuideTracker=Object.freeze({
 render(panel,entry){
  'use strict';
  const req=entry.requirements;
  if(!Array.isArray(req)||req.length!==35)throw Error('Incomplete completion data');
  const key='vc-guide-35-tracker-v1';
  let saved={};
  try{const obj=JSON.parse(localStorage.getItem(key)||'{}');if(obj&&typeof obj==='object'&&!Array.isArray(obj))saved=obj;}catch{}
  const make=(tag,text,cls)=>{
   const el=document.createElement(tag);if(text!==null)el.textContent=text;
   if(cls)el.className=cls;return el;
  };
  const title=make('h3',entry.title);
  const warning=make('p',entry.warning,'guide-reveal-warning');
  const summary=make('p','','guide-tracker-summary');
  const progress=make('progress',null,'guide-tracker-progress');
  progress.max=req.length;progress.value=0;progress.setAttribute('aria-label','Completed requirement count');
  const controls=make('div',null,'guide-tracker-controls');
  const category=make('select');
  category.setAttribute('aria-label','Completion category');
  const cats=[['all','All Requirements'],['story','Story & Tasks'],['explore','Exploration & Activities'],['discovery','Discovery']];
  cats.forEach(([id,label])=>{const opt=make('option',label);opt.value=id;category.append(opt);});
  const outstanding=make('label',null,'guide-tracker-outstanding');
  const outstandingBox=make('input');outstandingBox.type='checkbox';
  outstanding.append(outstandingBox,make('span','Outstanding Only'));
  controls.append(category,outstanding);
  const list=make('div',null,'guide-tracker-list');
  const groups=new Map();
  cats.slice(1).forEach(([id,label])=>{
   const section=make('div',null,'guide-tracker-group');
   const heading=make('h4',label);
   section.dataset.group=id;section.append(heading);list.append(section);
   groups.set(id,{section,heading,label});
  });
  const fields=new Map();
  const clamp=(value,max)=>Math.max(0,Math.min(max,Number.isFinite(value)?value:0));
  req.forEach(item=>{
   const row=make('label',null,'guide-tracker-row');row.dataset.group=item.category;
   const texts=make('span',null,'guide-tracker-copy');
   texts.append(make('strong',item.label),make('small',item.hint||''));
   const right=make('span',null,'guide-tracker-value');
   const input=make('input');input.type='number';input.min='0';input.max=String(item.target);input.step='1';input.inputMode='numeric';
   input.dataset.req=item.id;input.setAttribute('aria-label',item.label+' progress');
   input.value=String(clamp(Number(saved[item.id]),item.target));
   right.append(input,make('span','/ '+(item.unit==='currency'?'$':'')+Number(item.target).toLocaleString('en-US')));
   row.append(texts,right);groups.get(item.category).section.append(row);
   const mapped=window.VCHMapProgress?.supported(item.id);let linked=null;if(mapped){linked=make('small','Loading map progress…','vch-linked-count');const a=make('a','Open Linked Map Checklist ↗','vch-linked-map');a.href=window.VCHMapProgress.link(item.id);texts.append(linked,a);}fields.set(item.id,{input,row,item,linked});
  });
  const note=make('p','Progress is saved on this device and synchronised when you use a verified cloud account. The tracker does not read your game save.','guide-source-note');
  const actions=make('div',null,'guide-tracker-actions');
  const exportButton=make('button','Export Progress (CSV)','guide-btn');exportButton.type='button';
  const resetButton=make('button','Reset Detailed Tracker','guide-btn');resetButton.type='button';
  actions.append(exportButton,resetButton);
  const citation=make('a',entry.source.label+' ↗','guide-source');
  citation.href=entry.source.url;citation.target='_blank';citation.rel='noopener noreferrer';
  panel.replaceChildren(title,warning,summary,progress,controls,list,actions,note,make('p',entry.note||'','guide-source-note'));if(window.VCHGuideSources)window.VCHGuideSources.add(panel,entry.source);else{const credit=make('details',null,'source-credit');credit.append(make('summary','Sources & Licence'),citation);panel.append(credit);}
  const refresh=(write=false)=>{
   let complete=0;
   const counts={story:0,explore:0,discovery:0};
   const total={story:0,explore:0,discovery:0};
   const out={};
   for(const [id,field] of fields){
    const manual=clamp(Number(field.input.value),field.item.target);const value=field.linked?window.VCHMapProgress.effective(id,manual,field.item.target):manual;if(field.linked){field.linked.textContent=window.VCHMapProgress.hint(id)+' Effective: '+value+' / '+field.item.target;field.input.title='Manual in-game total; map progress is included separately.';field.row.dataset.effective=String(value);}
    out[id]=manual;total[field.item.category]++;
    const finished=value>=field.item.target;
    if(finished){complete++;counts[field.item.category]++;}
    field.row.classList.toggle('is-complete',finished);
    field.row.hidden=(category.value!=='all'&&category.value!==field.item.category)||(outstandingBox.checked&&finished);
   }
   for(const [id,group] of groups){
    group.heading.textContent=group.label+' — '+counts[id]+'/'+total[id];
    group.section.hidden=(category.value!=='all'&&category.value!==id)||!group.section.querySelector('.guide-tracker-row:not([hidden])');
   }
   summary.textContent=complete+'/'+req.length+' requirements completed · '+Math.round(complete/req.length*100)+'% of requirements';
   progress.value=complete;
   if(write){try{localStorage.setItem(key,JSON.stringify(out));}catch{note.textContent='Storage unavailable: progress will not be retained.';}}
  };
  fields.forEach(({input})=>input.addEventListener('input',()=>refresh(true)));
  category.addEventListener('change',()=>refresh());
  outstandingBox.addEventListener('change',()=>refresh());
  exportButton.addEventListener('click',()=>{
   const rows=[['category','requirement','current','target','unit']];
   for(const field of fields.values()){
    rows.push([field.item.category,field.item.label,String(field.linked?window.VCHMapProgress.effective(field.item.id,field.input.value,field.item.target):field.input.value),String(field.item.target),field.item.unit]);
   }
   const csv=rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\r\n');
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
   const anchor=document.createElement('a');anchor.href=url;anchor.download='vice-city-hub-completion-progress.csv';anchor.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  resetButton.addEventListener('click',()=>{
   if(!confirm('Clear all 35 manually entered counts? Linked map progress will be retained.'))return;
   for(const field of fields.values())field.input.value='0';
   try{localStorage.removeItem(key);}catch{}
   refresh();
  });
  refresh();if(window.VCHMapProgress){window.VCHMapProgress.load().then(()=>{if(panel.contains(list))refresh();}).catch(()=>{if(panel.contains(list))refresh();});const update=e=>{if(!panel.contains(list)){window.removeEventListener('storage',update);return;}if(e.key==='vc-leonida-atlas-found-v1')refresh();else if(e.key===key){try{const latest=JSON.parse(localStorage.getItem(key)||'{}');for(const [id,field] of fields)field.input.value=String(clamp(Number(latest[id]),field.item.target));}catch{}refresh();}};window.addEventListener('storage',update);}
 }
});
