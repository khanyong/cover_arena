import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {digest,readerError,mayRead,applyAccess} from './core.mjs';
export {digest,readerError,isOwner,mayRead,readerIndex,applyAccess} from './core.mjs';
export const readerRoot=()=>resolve(process.env.ROS_READER_ROOT||resolve(process.cwd(),'../ros-reader-store'));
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
export async function changeAccess(identity,input,root=readerRoot()) {
 const catalog=await readCatalog(root),state=await readAccess(root);
 const next=await applyAccess(catalog,state,identity,input,async release=>{
  await mkdir(resolve(root,'releases'),{recursive:true});
  await writeFile(resolve(root,'releases',release.id+'.json'),JSON.stringify(release),{flag:'wx',mode:0o600});
 });
 await mkdir(resolve(root,'revisions'),{recursive:true});
 try{await writeFile(resolve(root,'revisions',String(next.revision).padStart(8,'0')+'.json'),JSON.stringify({state:next,sha256:digest(JSON.stringify(next))}),{flag:'wx',mode:0o600});}catch(e){if(e.code==='EEXIST')throw readerError('READER_REVISION_CONFLICT',409);throw e;}
 return next;
}
