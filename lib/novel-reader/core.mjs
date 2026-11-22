import {createHash} from 'node:crypto';
export const digest=value=>createHash('sha256').update(value).digest('hex');
export const readerError=(code,status=400)=>Object.assign(Error(code),{status});
export const isOwner=(catalog,identity)=>!!identity&&catalog.ownerIds.includes(identity.id);
export function mayRead(catalog,state,sceneId,identity) {
 const row=state.scenes[sceneId];
 return !!row?.release&&(row.policy==='public'||isOwner(catalog,identity)||state.grants.some(g=>g.sceneId===sceneId&&identity?.verifiedEmail&&g.email===identity.verifiedEmail));
}
export function readerIndex(catalog,state,identity) {
 return {slug:catalog.slug,title:catalog.title,revision:state.revision,signedIn:!!identity,owner:isOwner(catalog,identity),scenes:catalog.scenes.map(s=>({id:s.id,act:s.act,title:s.title,policy:state.scenes[s.id]?.policy||s.defaultPolicy,ready:!!state.scenes[s.id]?.release,canRead:mayRead(catalog,state,s.id,identity)}))};
}
function email(value) {
 if(typeof value!=='string'||value.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(value.trim()))throw readerError('INVALID_EMAIL');
 return value.trim().toLowerCase();
}
export async function applyAccess(catalog,state,identity,input,writeRelease) {
 if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
 if(input.revision!==state.revision)throw readerError('READER_REVISION_CONFLICT',409);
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
  const id=digest(JSON.stringify(release));await writeRelease({...release,id});next.scenes[ids[0]].release=id;event.releaseId=id;
 }else if(input.action==='release-front-matter') {
  if(input.confirmFinalReaderEdition!==true||ids.length!==13||ids.some(id=>!['PRO','A0'].includes(catalog.scenes.find(s=>s.id===id).act))||input.editions?.length!==13)throw readerError('FINAL_READER_CONFIRM_REQUIRED');
  for(const sceneId of ids){const e=input.editions.find(e=>e.sceneId===sceneId);if(!e||!['en','ko'].every(l=>typeof e.texts?.[l]==='string'&&e.texts[l].trim()&&digest(e.texts[l])===e.hashes[l]))throw readerError('READER_SOURCE_INTEGRITY',409);
   const release={...e,designatedBy:identity.id,designatedAt:at,designation:'AUTHOR_DESIGNATED_FINAL_READER_EDITION'},id=digest(JSON.stringify(release));
   await writeRelease({...release,id});next.scenes[sceneId]={policy:'public',release:id};
  }
  event.captureHash=input.captureHash;
 }else if(input.action==='withdraw') {
  for(const id of ids)next.scenes[id].release=null;
 }else throw readerError('INVALID_ACTION');
 next.revision++;next.history.push(event);return next;
}
