import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
export const digest=value=>createHash('sha256').update(value).digest('hex');
export const readerRoot=()=>resolve(process.env.ROS_READER_ROOT||resolve(process.cwd(),'../ros-reader-store'));
export const readerError=(code,status=400)=>Object.assign(Error(code),{status});
export async function readCatalog(root=readerRoot()) {
 const c=JSON.parse(await readFile(resolve(root,'catalog.json'),'utf8'));
 if(c.format!=='ROS_READER_CATALOG_V1'||!c.ownerIds?.length||!Array.isArray(c.scenes))throw readerError('READER_UNAVAILABLE',503);
 return c;
}
export async function readAccess(root=readerRoot()) {
 const c=await readCatalog(root);let files=[];
 try{files=(await readdir(resolve(root,'revisions'))).filter(f=>/^\d{8}\.json$/.test(f)).sort();}catch(e){if(e.code!=='ENOENT')throw e;}
 if(!files.length)return {revision:0,scenes:Object.fromEntries(c.scenes.map(s=>[s.id,{policy:s.defaultPolicy,release:null}])),grants:[],history:[]};
 const w=JSON.parse(await readFile(resolve(root,'revisions',files.at(-1)),'utf8'));
 if(digest(JSON.stringify(w.state))!==w.sha256)throw readerError('READER_INTEGRITY',503);
 return w.state;
}
export const isOwner=(catalog,identity)=>!!identity&&catalog.ownerIds.includes(identity.id);
export function mayRead(catalog,state,sceneId,identity) {
 const row=state.scenes[sceneId];
 return !!row?.release&&(row.policy==='public'||isOwner(catalog,identity)||state.grants.some(g=>g.sceneId===sceneId&&identity?.verifiedEmail&&g.email===identity.verifiedEmail));
}
export function readerIndex(catalog,state,identity) {
 return {slug:catalog.slug,title:catalog.title,revision:state.revision,signedIn:!!identity,owner:isOwner(catalog,identity),scenes:catalog.scenes.map(s=>({id:s.id,act:s.act,title:s.title,policy:state.scenes[s.id]?.policy||s.defaultPolicy,ready:!!state.scenes[s.id]?.release,canRead:mayRead(catalog,state,s.id,identity)}))};
}
export async function readScene(sceneId,lang,identity,root=readerRoot()) {
 const catalog=await readCatalog(root),state=await readAccess(root);
 if(!['en','ko'].includes(lang)||!catalog.scenes.some(s=>s.id===sceneId))throw readerError('INVALID_SCENE');
 if(!state.scenes[sceneId].release)throw readerError('READER_NOT_READY',404);
 if(!mayRead(catalog,state,sceneId,identity))throw readerError(identity?'READER_ACCESS_REQUIRED':'READER_LOGIN_REQUIRED',identity?403:401);
 const id=state.scenes[sceneId].release;
 if(!/^[a-f0-9]{64}$/.test(id))throw readerError('READER_INTEGRITY',503);
 const release=JSON.parse(await readFile(resolve(root,'releases',id+'.json'),'utf8'));
 if(release.sceneId!==sceneId||digest(JSON.stringify({...release,id:undefined}))!==id)throw readerError('READER_INTEGRITY',503);
 for(const l of ['en','ko'])if(digest(release.texts[l])!==release.hashes[l])throw readerError('READER_INTEGRITY',503);
 // Deliberately return only the requested language of the selected release.
 return {sceneId,language:lang,title:catalog.scenes.find(s=>s.id===sceneId).title[lang],releaseId:id,text:release.texts[lang],sha256:release.hashes[lang]};
}
function email(value) {
 if(typeof value!=='string'||value.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(value.trim()))throw readerError('INVALID_EMAIL');
 return value.trim().toLowerCase();
}
export async function changeAccess(identity,input,root=readerRoot()) {
 const catalog=await readCatalog(root);if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
 const state=await readAccess(root);if(input.revision!==state.revision)throw readerError('READER_REVISION_CONFLICT',409);
 const ids=input.sceneIds;if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!catalog.scenes.some(s=>s.id===id)))throw readerError('INVALID_SCENE');
 const next=structuredClone(state),at=new Date().toISOString();let event={action:input.action,sceneIds:ids,by:identity.id,at};
 if(input.action==='policy') {
  if(!['public','restricted'].includes(input.policy))throw readerError('INVALID_POLICY');
  for(const id of ids)next.scenes[id].policy=input.policy;
  event.policy=input.policy;
 }else if(input.action==='grant'||input.action==='revoke') {
  const recipient=email(input.email);next.grants=next.grants.filter(g=>!(ids.includes(g.sceneId)&&g.email===recipient));
  if(input.action==='grant')for(const sceneId of ids)next.grants.push({sceneId,email:recipient,by:identity.id,at});
  event.email=recipient;
 }else if(input.action==='release') {
  if(ids.length!==1||input.confirmFinalReaderEdition!==true)throw readerError('FINAL_READER_CONFIRM_REQUIRED');
  const {texts,label}=input;if(typeof label!=='string'||!label.trim()||label.length>150||!['en','ko'].every(l=>typeof texts?.[l]==='string'&&texts[l].trim()&&Buffer.byteLength(texts[l])<=500000))throw readerError('INVALID_READER_EDITION');
  const release={sceneId:ids[0],label:label.trim(),texts:{en:texts.en,ko:texts.ko},hashes:{en:digest(texts.en),ko:digest(texts.ko)},designatedBy:identity.id,designatedAt:at,designation:'AUTHOR_DESIGNATED_FINAL_READER_EDITION'};
  const id=digest(JSON.stringify(release));await mkdir(resolve(root,'releases'),{recursive:true});
  await writeFile(resolve(root,'releases',id+'.json'),JSON.stringify({...release,id}),{flag:'wx',mode:0o600});next.scenes[ids[0]].release=id;event.releaseId=id;
 }else if(input.action==='release-front-matter') {
  if(input.confirmFinalReaderEdition!==true||ids.length!==13||ids.some(id=>!['PRO','A0'].includes(catalog.scenes.find(s=>s.id===id).act))||input.editions?.length!==13)throw readerError('FINAL_READER_CONFIRM_REQUIRED');
  await mkdir(resolve(root,'releases'),{recursive:true});
  for(const sceneId of ids){const e=input.editions.find(e=>e.sceneId===sceneId);if(!e||!['en','ko'].every(l=>typeof e.texts?.[l]==='string'&&e.texts[l].trim()&&digest(e.texts[l])===e.hashes[l]))throw readerError('READER_SOURCE_INTEGRITY',409);
   const release={...e,designatedBy:identity.id,designatedAt:at,designation:'AUTHOR_DESIGNATED_FINAL_READER_EDITION'},id=digest(JSON.stringify(release));
   await writeFile(resolve(root,'releases',id+'.json'),JSON.stringify({...release,id}),{flag:'wx',mode:0o600});next.scenes[sceneId]={policy:'public',release:id};
  }
  event.captureHash=input.captureHash;
 }else if(input.action==='withdraw') {
  for(const id of ids)next.scenes[id].release=null;
 }else throw readerError('INVALID_ACTION');
 next.revision++;next.history.push(event);await mkdir(resolve(root,'revisions'),{recursive:true});
 try{await writeFile(resolve(root,'revisions',String(next.revision).padStart(8,'0')+'.json'),JSON.stringify({state:next,sha256:digest(JSON.stringify(next))}),{flag:'wx',mode:0o600});}catch(e){if(e.code==='EEXIST')throw readerError('READER_REVISION_CONFLICT',409);throw e;}
 return next;
}
