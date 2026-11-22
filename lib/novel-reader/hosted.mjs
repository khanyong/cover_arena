import {applyAccess,readerIndex,readerError} from './core.mjs';
import {readIllustrationBytes,listSceneIllustrations} from './hosted-illustrations.mjs';
async function rpc(client,name,args={}){
 const {data,error}=await client.rpc(name,args);
 if(error){const code=error.message||'READER_UNAVAILABLE';throw readerError(code,/LOGIN_REQUIRED/.test(code)?401:/AUTHOR_ONLY|ACCESS_REQUIRED/.test(code)?403:/NOT_READY/.test(code)?404:/CONFLICT|SOURCE_CHANGED/.test(code)?409:/^INVALID_|^FINAL_READER_CONFIRM_REQUIRED$/.test(code)?400:503);}
 return data;
}
export function createHostedReaderHandler({getClient}){
 return async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Authorization');res.setHeader('X-Content-Type-Options','nosniff');
  if(!['GET','POST'].includes(req.method))return res.status(405).end();
  try{
   const {client,identity}=await getClient(req.headers.authorization);
   if(req.method==='POST'){
    if(!identity)throw readerError('READER_LOGIN_REQUIRED',401);
    let origin;try{origin=new URL(req.headers.origin);}catch{}
    if(!origin||!['http:','https:'].includes(origin.protocol)||origin.host!==req.headers.host)throw readerError('READER_ORIGIN_DENIED',403);
    const before=await rpc(client,'ros_reader_admin');
    const input=req.body;
    if(!['policy','grant','revoke','release','withdraw'].includes(input?.action))throw readerError('INVALID_ACTION');
    const editions=[];const state=await applyAccess(before.catalog,before.state,identity,input,async r=>editions.push(r));
    await rpc(client,'ros_reader_commit',{p_expected_revision:before.state.revision,p_state:state,p_editions:editions});
    return res.json({index:readerIndex(before.catalog,state,identity),state,capabilities:{captureFrontMatter:false}});
   }
   if(req.query.admin==='1'){
    if(!identity)throw readerError('READER_LOGIN_REQUIRED',401);
    const data=await rpc(client,'ros_reader_admin');return res.json({index:readerIndex(data.catalog,data.state,identity),state:data.state,capabilities:{captureFrontMatter:false}});
   }
   if(req.query.captureFrontMatter==='1')throw readerError('READER_AUTHOR_ONLY',403);
   if(req.query.scene){
    if(!['ko','en'].includes(req.query.lang||'ko'))throw readerError('INVALID_LANGUAGE');
    const scene=await rpc(client,'ros_reader_scene',{p_scene:req.query.scene,p_language:req.query.lang||'ko'});
    if(req.query.asset){const asset=await readIllustrationBytes(scene.sceneId,req.query.asset);res.setHeader('Content-Type','image/png');res.setHeader('X-Content-SHA256',asset.sha256);return res.send(asset.bytes);}
    if(req.query.download==='1'){res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="${scene.sceneId}-${scene.language}.txt"`);return res.send(Buffer.from(scene.text));}
    return res.json({...scene,illustrations:await listSceneIllustrations(scene.sceneId)});
   }
   if(req.query.asset)throw readerError('INVALID_ILLUSTRATION',404);
   return res.json(await rpc(client,'ros_reader_index'));
  }catch(e){const status=[400,401,403,404,409].includes(e.status)?e.status:503;return res.status(status).json({error:status===503?'READER_UNAVAILABLE':e.message});}
 };
}
