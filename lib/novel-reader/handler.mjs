import {readCatalog,readAccess,readerIndex,readScene,changeAccess,isOwner,readerError,readerRoot} from './store.mjs';
import {validateSearchParams,searchAuthorizedScenes} from './search.mjs';
export function createReaderHandler({authenticate,root=readerRoot(),enabled=()=>true,captureFrontMatter=undefined,readAsset=undefined,sceneAssets=undefined,syncAssets=undefined}) {
 return async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Authorization');res.setHeader('X-Content-Type-Options','nosniff');
  if(!enabled(req))return res.status(404).end();
  if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).end();}
  try {
   let identity=null;if(req.headers.authorization)identity=await authenticate(req.headers.authorization);
   const catalog=await readCatalog(root);
   if(req.method==='POST') {
    if(!identity)throw readerError('READER_LOGIN_REQUIRED',401);
    const origin=req.headers.origin;let parsed;try{parsed=new URL(origin);}catch{}
    if(!parsed||!['http:','https:'].includes(parsed.protocol)||parsed.host!==req.headers.host)throw readerError('READER_ORIGIN_DENIED',403);
    let input=req.body;
    if(input?.action==='sync-illustrations'){
     if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
     if(!syncAssets)throw readerError('READER_UNAVAILABLE',503);
     return res.json(await syncAssets(req,identity));
    }
    if(input.action==='release-front-matter') {
     if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
     if(!captureFrontMatter||input.confirmFinalReaderEdition!==true)throw readerError('FINAL_READER_CONFIRM_REQUIRED');
     const captured=await captureFrontMatter(req,identity);
     if(captured.captureHash!==input.captureHash)throw readerError('READER_SOURCE_CHANGED',409);
     input={...input,sceneIds:captured.editions.map(e=>e.sceneId),editions:captured.editions};
    }
    const state=await changeAccess(identity,input,root);return res.json({index:readerIndex(catalog,state,identity),state});
   }
   if(req.query.captureFrontMatter==='1') {
    if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
    if(!captureFrontMatter)throw readerError('READER_UNAVAILABLE',503);
    return res.json(await captureFrontMatter(req,identity));
   }
   if(req.query.admin==='1') {
    if(!isOwner(catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
    const state=await readAccess(root);return res.json({index:readerIndex(catalog,state,identity),state});
   }
   if(req.query.asset){
    if(!readAsset)throw readerError('INVALID_ILLUSTRATION',404);
    const asset=await readAsset(req.query.scene,req.query.asset,identity,root);
    res.setHeader('Content-Type','image/png');res.setHeader('X-Content-SHA256',asset.sha256);return res.send(asset.bytes);
   }
   if(req.query.search!==undefined){
    const {query,langFilter}=validateSearchParams(req.query.search,req.query.searchLang);
    const effectiveLangs=langFilter==='all'?['ko','en']:[langFilter];
    const idxData=readerIndex(catalog,await readAccess(root),identity);
    const allowedScenes=(idxData.scenes||[]).filter(s=>s.ready&&s.canRead);
    return res.json(await searchAuthorizedScenes({
     query,
     languages:effectiveLangs,
     scenes:allowedScenes,
     loadText:async(sceneId,lang)=>{
      const sc=await readScene(sceneId,lang,identity,root);
      return sc?.text||null;
     },
    }));
   }
   if(req.query.scene) {
    const scene=await readScene(req.query.scene,req.query.lang||'ko',identity,root);
    if(req.query.download==='1'){res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="${scene.sceneId}-${scene.language}.txt"`);return res.send(Buffer.from(scene.text));}
    return res.json({...scene,illustrations:sceneAssets?await sceneAssets(scene.sceneId,root):[]});
   }
   return res.json(readerIndex(catalog,await readAccess(root),identity));
  }catch(e){const status=[400,401,403,404,409].includes(e.status)?e.status:503;return res.status(status).json({error:status===503?'READER_UNAVAILABLE':e.message});}
 };
}
