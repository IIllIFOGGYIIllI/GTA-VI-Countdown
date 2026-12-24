// Pure merge engine: only changes since the last confirmed cloud snapshot are uploaded.
export const STORES=['vc-leonida-atlas-found-v1','vc-knowledge-progress-v1','vc-companion-v1','vc-guide-35-tracker-v1','vc-guide-planner-v1','vc-guide-targets-v1','vice-city-hub-collectible-plan-v1','vc-leonida-atlas-prefs-v1','vc-leonida-atlas-filter-presets-v1','vc-leonida-atlas-pins-v1','vc-leonida-atlas-activity-v1','vc-player-acquisition-v1','vc-atlas-route-v1','vc-playthrough-checklist-v1','vice-launch-preferences-v1','vch-profile-photo-v1'];
export const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const safe=k=>typeof k==='string'&&k.length<=200&&k.length>0&&!['__proto__','prototype','constructor'].includes(k);
function clean(v,depth=0){if(depth>12)throw Error('Invalid nested progress');if(v===null||typeof v==='boolean'||typeof v==='string'&&v.length<=8000||typeof v==='number'&&Number.isFinite(v))return v;if(Array.isArray(v)&&v.length<=50000)return v.map(x=>clean(x,depth+1));if(object(v)&&Object.keys(v).length<=50000)return Object.fromEntries(Object.entries(v).filter(([k])=>safe(k)).map(([k,x])=>[k,clean(x,depth+1)]));throw Error('Invalid progress value');}
export function sanitize(v){if(!object(v))throw Error('Invalid progress');return Object.fromEntries(STORES.filter(k=>Object.hasOwn(v,k)&&v[k]!==null).map(k=>[k,clean(v[k])]));}
export function capture(storage){const out={};for(const k of STORES){try{const v=JSON.parse(storage.getItem(k)||'null');if(v!==null)out[k]=v;}catch{}}return sanitize(out);}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Recursively preserve unrelated concurrent changes. Missing keys are explicit deletions
// only when present in the previous confirmed snapshot. Arrays are atomic.
export function diff(base,local,path=[]){if(eq(base,local))return [];if(object(local)&&(object(base)||base===undefined)){const a=base||{},keys=new Set([...Object.keys(a),...Object.keys(local)]);return [...keys].filter(safe).flatMap(k=>diff(a[k],local[k],[...path,k]));}return [{path,remove:local===undefined,...(local===undefined?{}:{value:local})}];}
export function apply(remote,ops){const result=structuredClone(remote);for(const op of ops){if(!op.path.length)throw Error('Invalid root operation');let at=result;for(const k of op.path.slice(0,-1)){if(!safe(k))throw Error('Invalid field');if(!object(at[k]))at[k]={};at=at[k];}const key=op.path.at(-1);if(!safe(key))throw Error('Invalid field');if(op.remove)delete at[key];else at[key]=structuredClone(op.value);}return sanitize(result);}
export function serialize(data){const payload=JSON.stringify(sanitize(data));if(new TextEncoder().encode(payload).length>700000)throw Error('Progress exceeds cloud capacity; export a local backup');return payload;}
export function parse(payload){return sanitize(JSON.parse(payload));}
export function readJSON(storage,key,fallback={}){try{return JSON.parse(storage.getItem(key)||'null')??fallback;}catch{return fallback;}}
export function writeSnapshot(storage,data){data=sanitize(data);for(const k of STORES){if(Object.hasOwn(data,k))storage.setItem(k,JSON.stringify(data[k]));else storage.removeItem(k);}}
