import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {applyAccess,readerIndex,readerError,isOwner,digest} from './core.mjs';
import {readIllustrationBytes,listSceneIllustrations} from './hosted-illustrations.mjs';
import {generateInviteCredentials,validateInviteRequest,buildInviteEmailDraft,dispatchInviteEmail} from './invites.mjs';
import {validateSearchParams,searchAuthorizedScenes} from './search.mjs';

const editionTextCache=new Map();
function cacheEditionText(releaseId,lang,text){
 if(!releaseId||!lang||typeof text!=='string')return;
 if(editionTextCache.size>260)editionTextCache.clear();
 editionTextCache.set(`${releaseId}:${lang}`,text);
}

let bundledListCache=null;
let bundledItemsCache=null;
async function loadBundledPacketList(){
 if(bundledListCache)return bundledListCache;
 try{
  const packetPath=resolve(process.cwd(),'assets/novel-reader/de-ai-r01-full-52.json');
  const arr=JSON.parse(await readFile(packetPath,'utf8'));
  if(Array.isArray(arr)){
   bundledListCache=arr;
   return arr;
  }
  return [];
 }catch{
  return [];
 }
}
async function loadBundledPacketMap(){
 if(bundledItemsCache)return bundledItemsCache;
 const arr=await loadBundledPacketList();
 const m=new Map();
 for(const it of arr)m.set(it.sceneId,it);
 if(arr.length)bundledItemsCache=m;
 return m;
}

const LEGACY_DB_SCENE_BY_BUNDLED={'A2-C05-S01':'A2-C04-S03'};
function resolveDbSceneId(sceneId,catalogIdSet){
 if(catalogIdSet?.has(sceneId))return sceneId;
 const leg=LEGACY_DB_SCENE_BY_BUNDLED[sceneId];
 if(leg&&(!catalogIdSet||catalogIdSet.has(leg)))return leg;
 return sceneId;
}

async function mergeBundledContinuumScenes(idxData){
 if(!idxData||!Array.isArray(idxData.scenes)||idxData.scenes.length<50)return idxData;
 const bundledList=await loadBundledPacketList();
 if(!bundledList.length)return idxData;
 const dbById=new Map(idxData.scenes.map(s=>[s.id,s]));
 const needsOrderOrOverlay=bundledList.some((it,i)=>!dbById.has(it.sceneId)||idxData.scenes[i]?.id!==it.sceneId||idxData.scenes[i]?.title?.ko!==it.title?.ko||idxData.scenes[i]?.title?.en!==it.title?.en);
 if(!needsOrderOrOverlay)return idxData;
 const seen=new Set();
 const merged=[];
 for(const it of bundledList){
  const dbId=dbById.has(it.sceneId)?it.sceneId:LEGACY_DB_SCENE_BY_BUNDLED[it.sceneId];
  seen.add(it.sceneId);
  if(dbId)seen.add(dbId);
  if(dbId&&dbById.has(dbId)){
   const prev=dbById.get(dbId);
   merged.push({...prev,id:it.sceneId,title:it.title||prev.title});
  }else{
   const policy=it.defaultPolicy||'restricted';
   const canRead=policy==='public'||Boolean(idxData.owner);
   merged.push({
    id:it.sceneId,
    act:it.act,
    title:it.title,
    policy,
    ready:true,
    canRead,
   });
  }
 }
 for(const s of idxData.scenes){
  if(!seen.has(s.id))merged.push(s);
 }
 return {...idxData,scenes:merged};
}

async function rpc(client,name,args={}){
 const {data,error}=await client.rpc(name,args);
 if(error){
  const code=error.message||'READER_UNAVAILABLE';
  const status=/LOGIN_REQUIRED/.test(code)?401:/AUTHOR_ONLY|ACCESS_REQUIRED|^INVITE_(INVALID|EXPIRED|REVOKED|LANGUAGE_DENIED|SCENE_DENIED|DOWNLOAD_DENIED)$/.test(code)?403:/NOT_READY/.test(code)?404:/CONFLICT|SOURCE_CHANGED/.test(code)?409:/^INVALID_|^FINAL_READER_CONFIRM_REQUIRED$/.test(code)?400:503;
  throw readerError(code,status);
 }
 return data;
}

let verifiedBundleSignature='';

function sceneContentTag(item){
 return digest(item.sceneId+'\n'+item.texts.ko+'\n---\n'+item.texts.en).slice(0,12);
}

async function autoSeedMissingEditionsForAuthor(client,identity){
 if(!identity)return false;
 try{
  const packetPath=resolve(process.cwd(),'assets/novel-reader/de-ai-r01-full-52.json');
  const rawPacket=await readFile(packetPath,'utf8');
  const bundleSig=digest(rawPacket).slice(0,16);
  if(verifiedBundleSignature===bundleSig)return false;

  const data=await rpc(client,'ros_reader_admin');
  if(!data?.catalog||!isOwner(data.catalog,identity))return false;
  if(!Array.isArray(data.catalog.scenes)||data.catalog.scenes.length<50)return false;
  const rawItems=JSON.parse(rawPacket);
  const catalogIds=new Set(data.catalog.scenes.map(s=>s.id));
  const allItems=rawItems.map(it=>{const dbId=resolveDbSceneId(it.sceneId,catalogIds);return dbId!==it.sceneId?{...it,sceneId:dbId}:it;});

  const latestTagByScene=new Map();
  for(const ev of (data.state?.history||[])){
   if(typeof ev?.label==='string'&&ev.label.startsWith('R1|')&&Array.isArray(ev.sceneIds)){
    const tags=ev.label.slice(3).split(',');
    ev.sceneIds.forEach((sid,idx)=>{if(tags[idx])latestTagByScene.set(sid,tags[idx]);});
   }
  }

  const toPublish=allItems.filter(it=>{
   if(!catalogIds.has(it.sceneId))return false;
   const hasRelease=Boolean(data.state?.scenes?.[it.sceneId]?.release);
   return !hasRelease||latestTagByScene.get(it.sceneId)!==sceneContentTag(it);
  });

  if(!toPublish.length){
   verifiedBundleSignature=bundleSig;
   return false;
  }

  let curState=data.state;
  const CHUNK=8;
  for(let i=0;i<toPublish.length;i+=CHUNK){
   const slice=toPublish.slice(i,i+CHUNK);
   const label='R1|'+slice.map(sceneContentTag).join(',');
   const editions=[];
   const nextState=await applyAccess(
    data.catalog,
    curState,
    identity,
    {
     action:'release-batch',
     revision:curState.revision,
     sceneIds:slice.map(x=>x.sceneId),
     items:slice,
     label,
     confirmFinalReaderEdition:true,
    },
    async r=>editions.push(r)
   );
   await rpc(client,'ros_reader_commit',{p_expected_revision:curState.revision,p_state:nextState,p_editions:editions});
   curState=nextState;
  }
  verifiedBundleSignature=bundleSig;
  return true;
 }catch{
  return false;
 }
}

export function createHostedReaderHandler({getClient,sendEmail=dispatchInviteEmail,publicBaseUrl=process.env.ROS_PUBLIC_BASE_URL||''}){
 return async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('Vary','Authorization, X-Ros-Invite');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(!['GET','POST'].includes(req.method))return res.status(405).end();
  try{
   const {client,identity}=await getClient(req.headers.authorization);
   if(req.method==='POST'){
    if(!identity)throw readerError('READER_LOGIN_REQUIRED',401);
    let origin;try{origin=new URL(req.headers.origin);}catch{}
    if(!origin||!['http:','https:'].includes(origin.protocol)||origin.host!==req.headers.host)throw readerError('READER_ORIGIN_DENIED',403);
    const before=await rpc(client,'ros_reader_admin');
    if(!isOwner(before.catalog,identity))throw readerError('READER_AUTHOR_ONLY',403);
    const input=req.body||{};

    if(input.action==='create-invite'){
     const valid=validateInviteRequest(before.catalog,input);
     const {rawToken,tokenHash}=generateInviteCredentials();
     const created=await rpc(client,'ros_reader_create_invite',{
      p_email:valid.recipientEmail,
      p_note:valid.note,
      p_languages:valid.languages,
      p_scene_ids:valid.sceneIds,
      p_expires_at:valid.expiresAt,
      p_token_hash:tokenHash,
     });
     const base=(publicBaseUrl||origin.origin).replace(/\/+$/,'');
     const firstScene=valid.sceneIds[0]||'';
     const inviteUrl=`${base}/read/quantum-vibration-novel?invite=${encodeURIComponent(rawToken)}&lang=${valid.defaultLang}${firstScene?`&scene=${encodeURIComponent(firstScene)}`:''}`;
     const emailDraft=buildInviteEmailDraft({
      catalog:before.catalog,
      recipientEmail:valid.recipientEmail,
      note:valid.note,
      languages:valid.languages,
      sceneIds:valid.sceneIds,
      inviteUrl,
      expiresAt:valid.expiresAt,
      mailLanguage:valid.mailLanguage,
     });
     let emailDelivery={sent:false,reason:'SKIPPED'};
     if(input.sendEmail!==false){
      emailDelivery=await sendEmail({to:valid.recipientEmail,subject:emailDraft.subject,text:emailDraft.text,html:emailDraft.html});
      if(emailDelivery.sent){
       await rpc(client,'ros_reader_mark_invite_sent',{p_invite_id:created.id,p_mode:emailDelivery.mode||'auto'});
      }
     }
     const refreshed=await rpc(client,'ros_reader_admin');
     return res.json({
      index:readerIndex(refreshed.catalog,refreshed.state,identity),
      state:refreshed.state,
      invites:refreshed.invites||[],
      createdInvite:{...created,inviteUrl,emailDraft},
      emailDelivery,
      capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)},
     });
    }

    if(input.action==='revoke-invite'){
     if(typeof input.inviteId!=='string'||!input.inviteId.trim())throw readerError('INVALID_INVITE',400);
     await rpc(client,'ros_reader_revoke_invite',{p_invite_id:input.inviteId.trim()});
     const refreshed=await rpc(client,'ros_reader_admin');
     return res.json({index:readerIndex(refreshed.catalog,refreshed.state,identity),state:refreshed.state,invites:refreshed.invites||[],capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)}});
    }

    if(input.action==='mark-invite-sent'){
     if(typeof input.inviteId!=='string'||!input.inviteId.trim())throw readerError('INVALID_INVITE',400);
     await rpc(client,'ros_reader_mark_invite_sent',{p_invite_id:input.inviteId.trim(),p_mode:typeof input.mode==='string'?input.mode:'manual-mail'});
     const refreshed=await rpc(client,'ros_reader_admin');
     return res.json({index:readerIndex(refreshed.catalog,refreshed.state,identity),state:refreshed.state,invites:refreshed.invites||[],capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)}});
    }

    if(input.action==='sync-bundled-packet'){
     const rawItems=await loadBundledPacketList();
     if(!Array.isArray(rawItems)||!rawItems.length)throw readerError('READER_UNAVAILABLE',503);
     const dbSceneIds=new Set((before.catalog?.scenes||[]).map(s=>s.id));
     const allItems=rawItems.map(it=>{const dbId=resolveDbSceneId(it.sceneId,dbSceneIds);return dbId!==it.sceneId?{...it,sceneId:dbId}:it;}).filter(it=>dbSceneIds.has(it.sceneId));
     if(!allItems.length)throw readerError('INVALID_READER_EDITION',400);
     const offset=Math.max(0,Number(input.offset)||0);
     const limit=Math.min(20,Math.max(1,Number(input.limit)||13));
     const slice=allItems.slice(offset,offset+limit);
     if(!slice.length){
      return res.json({index:readerIndex(before.catalog,before.state,identity),state:before.state,invites:before.invites||[],syncProgress:{done:true,total:allItems.length,processed:allItems.length},capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)}});
     }
     const editions=[];
     const batchInput={
      action:'release-batch',
      revision:before.state.revision,
      sceneIds:slice.map(x=>x.sceneId),
      items:slice,
      label:typeof input.label==='string'&&input.label.trim()?input.label.trim().slice(0,150):'DE-AI-R01',
      confirmFinalReaderEdition:true,
     };
     const state=await applyAccess(before.catalog,before.state,identity,batchInput,async r=>editions.push(r));
     await rpc(client,'ros_reader_commit',{p_expected_revision:before.state.revision,p_state:state,p_editions:editions});
     const nextProcessed=Math.min(offset+slice.length,allItems.length);
     const mergedIdx=await mergeBundledContinuumScenes(readerIndex(before.catalog,state,identity));
     return res.json({
      index:mergedIdx,
      state,
      invites:before.invites||[],
      syncProgress:{done:nextProcessed>=allItems.length,total:allItems.length,processed:nextProcessed},
      capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)},
     });
    }

    if(!['policy','grant','revoke','release','release-batch','withdraw'].includes(input?.action))throw readerError('INVALID_ACTION');
    const editions=[];const state=await applyAccess(before.catalog,before.state,identity,input,async r=>editions.push(r));
    await rpc(client,'ros_reader_commit',{p_expected_revision:before.state.revision,p_state:state,p_editions:editions});
    return res.json({index:readerIndex(before.catalog,state,identity),state,invites:before.invites||[],capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)}});
   }

   if(req.query.admin==='1'){
    if(!identity)throw readerError('READER_LOGIN_REQUIRED',401);
    let data=await rpc(client,'ros_reader_admin');
    if(data?.catalog&&isOwner(data.catalog,identity)&&Array.isArray(data.catalog.scenes)&&data.catalog.scenes.length>=50&&data.catalog.scenes.some(s=>!data.state?.scenes?.[s.id]?.release)){
     await autoSeedMissingEditionsForAuthor(client,identity);
     data=await rpc(client,'ros_reader_admin');
    }
    return res.json({index:await mergeBundledContinuumScenes(readerIndex(data.catalog,data.state,identity)),state:data.state,invites:data.invites||[],capabilities:{captureFrontMatter:false,autoEmailConfigured:Boolean(process.env.RESEND_API_KEY)}});
   }

   if(req.query.captureFrontMatter==='1')throw readerError('READER_AUTHOR_ONLY',403);

   const explicitQueryInvite=typeof req.query.invite==='string'&&req.query.invite.trim()?req.query.invite.trim():'';
   const rawHeaderInvite=req.headers['x-ros-invite'];
   let inviteToken=explicitQueryInvite||(typeof rawHeaderInvite==='string'&&rawHeaderInvite.trim()?rawHeaderInvite.trim():'');

   // If authenticated without an explicit ?invite= query, verify whether caller is the Author first
   // so stale invite storage never masks Author access and missing 52-scene editions auto-seed immediately.
   let preloadedIndex=null;
   if(identity&&!explicitQueryInvite&&!req.query.scene&&!req.query.asset){
    preloadedIndex=await rpc(client,'ros_reader_index');
    if(preloadedIndex?.owner){
     inviteToken='';
     if(Array.isArray(preloadedIndex.scenes)&&preloadedIndex.scenes.length>=50){
      if(await autoSeedMissingEditionsForAuthor(client,identity)){
       preloadedIndex=await rpc(client,'ros_reader_index');
      }
     }
    }
   }

   if(inviteToken){
    if(req.query.download==='1')throw readerError('INVITE_DOWNLOAD_DENIED',403);
    if(['TIMELINE','HISTORY','APP-A','APP-B','APP-C','EQ-NOTES'].includes(req.query.scene))throw readerError('INVITE_SCENE_DENIED',403);
    if(req.query.search!==undefined){
     const {query,langFilter}=validateSearchParams(req.query.search,req.query.searchLang);
     const invIdx=await rpc(client,'ros_reader_invite_index',{p_token:inviteToken});
     const allowedLangs=Array.isArray(invIdx?.invite?.languages)?invIdx.invite.languages:['en'];
     if(langFilter!=='all'&&!allowedLangs.includes(langFilter))throw readerError('INVITE_LANGUAGE_DENIED',403);
     const effectiveLangs=langFilter==='all'?allowedLangs:[langFilter];
     const allowedScenes=(invIdx?.scenes||[]).filter(s=>s.ready&&s.canRead);
     return res.json(await searchAuthorizedScenes({
      query,
      languages:effectiveLangs,
      scenes:allowedScenes,
      loadText:async(sceneId,lang)=>{
       const sc=await rpc(client,'ros_reader_invite_scene',{p_token:inviteToken,p_scene:sceneId,p_language:lang});
       cacheEditionText(sc?.releaseId,lang,sc?.text);
       return sc?.text||null;
      },
     }));
    }
    if(req.query.scene){
     if(!['ko','en'].includes(req.query.lang||'en'))throw readerError('INVALID_LANGUAGE');
     const scene=await rpc(client,'ros_reader_invite_scene',{p_token:inviteToken,p_scene:req.query.scene,p_language:req.query.lang||'en'});
     if(req.query.asset){
      const asset=await readIllustrationBytes(scene.sceneId,req.query.asset);
      res.setHeader('Content-Type','image/png');res.setHeader('X-Content-SHA256',asset.sha256);return res.send(asset.bytes);
     }
     return res.json({...scene,illustrations:await listSceneIllustrations(scene.sceneId)});
    }
    if(req.query.asset)throw readerError('INVALID_ILLUSTRATION',404);
    return res.json(await rpc(client,'ros_reader_invite_index',{p_token:inviteToken}));
   }

   if(req.query.search!==undefined){
    const {query,langFilter}=validateSearchParams(req.query.search,req.query.searchLang);
    const effectiveLangs=langFilter==='all'?['ko','en']:[langFilter];
    const idxData=await mergeBundledContinuumScenes(preloadedIndex||await rpc(client,'ros_reader_index'));
    const allowedScenes=(idxData?.scenes||[]).filter(s=>s.ready&&s.canRead);

    let ownerAdmin=null;
    let bundledMap=null;
    const syncedTagByScene=new Map();
    if(idxData?.owner&&identity){
     try{
      ownerAdmin=await rpc(client,'ros_reader_admin');
      bundledMap=await loadBundledPacketMap();
      for(const ev of (ownerAdmin?.state?.history||[])){
       if(typeof ev?.label==='string'&&ev.label.startsWith('R1|')&&Array.isArray(ev.sceneIds)){
        const tags=ev.label.slice(3).split(',');
        ev.sceneIds.forEach((sid,k)=>{if(tags[k])syncedTagByScene.set(sid,tags[k]);});
       }
      }
     }catch{}
    }

    return res.json(await searchAuthorizedScenes({
     query,
     languages:effectiveLangs,
     scenes:allowedScenes,
     loadText:async(sceneId,lang)=>{
      const dbSid=ownerAdmin?resolveDbSceneId(sceneId,new Set((ownerAdmin.catalog?.scenes||[]).map(s=>s.id))):sceneId;
      const inDb=Boolean(ownerAdmin?.state?.scenes?.[dbSid]);
      if(idxData?.owner&&!inDb&&bundledMap?.has(sceneId)){
       return bundledMap.get(sceneId)?.texts?.[lang]||null;
      }
      const relId=ownerAdmin?.state?.scenes?.[dbSid]?.release;
      if(relId&&editionTextCache.has(`${relId}:${lang}`)){
       return editionTextCache.get(`${relId}:${lang}`);
      }
      if(ownerAdmin&&bundledMap?.has(sceneId)){
       const bItem=bundledMap.get(sceneId);
       const mappedItem=dbSid!==sceneId?{...bItem,sceneId:dbSid}:bItem;
       if(bItem?.texts?.[lang]&&syncedTagByScene.get(dbSid)===sceneContentTag(mappedItem)){
        if(relId)cacheEditionText(relId,lang,bItem.texts[lang]);
        return bItem.texts[lang];
       }
      }
      let sc;
      try{
       sc=await rpc(client,'ros_reader_scene',{p_scene:sceneId,p_language:lang});
      }catch(err){
       const leg=LEGACY_DB_SCENE_BY_BUNDLED[sceneId];
       if(leg&&err?.message==='INVALID_SCENE')sc=await rpc(client,'ros_reader_scene',{p_scene:leg,p_language:lang});
       else throw err;
      }
      cacheEditionText(sc?.releaseId,lang,sc?.text);
      return sc?.text||null;
     },
    }));
   }

   if(req.query.scene){
    const reqLang=req.query.lang||'ko';
    if(!['ko','en'].includes(reqLang))throw readerError('INVALID_LANGUAGE');
    let scene;
    try{
     try{
      scene=await rpc(client,'ros_reader_scene',{p_scene:req.query.scene,p_language:reqLang});
     }catch(e0){
      const leg=LEGACY_DB_SCENE_BY_BUNDLED[req.query.scene];
      if(leg&&e0?.message==='INVALID_SCENE'){
       scene=await rpc(client,'ros_reader_scene',{p_scene:leg,p_language:reqLang});
       if(scene)scene={...scene,sceneId:req.query.scene};
      }else throw e0;
     }
     const bMapTitle=(await loadBundledPacketMap()).get(req.query.scene)?.title?.[reqLang];
     if(scene&&bMapTitle)scene={...scene,title:bMapTitle};
    }catch(err){
     if(identity&&err?.message==='READER_NOT_READY'&&await autoSeedMissingEditionsForAuthor(client,identity)){
      scene=await rpc(client,'ros_reader_scene',{p_scene:req.query.scene,p_language:reqLang});
     }else{
      const bMap=await loadBundledPacketMap();
      const bItem=bMap.get(req.query.scene);
      if(bItem&&(err?.message==='INVALID_SCENE'||err?.message==='READER_NOT_READY')){
       const idxCheck=await rpc(client,'ros_reader_index');
       const policy=bItem.defaultPolicy||'restricted';
       if(policy!=='public'&&!idxCheck?.owner){
        throw readerError(identity?'READER_ACCESS_REQUIRED':'READER_LOGIN_REQUIRED',identity?403:401);
       }
       const text=bItem.texts?.[reqLang];
       if(!text)throw err;
       scene={
        sceneId:bItem.sceneId,
        language:reqLang,
        title:bItem.title?.[reqLang]||bItem.sceneId,
        releaseId:digest(`${bItem.sceneId}:${bItem.texts.en}:${bItem.texts.ko}`),
        text,
        sha256:digest(text),
       };
      }else{
       throw err;
      }
     }
    }
    if(req.query.asset){const asset=await readIllustrationBytes(scene.sceneId,req.query.asset);res.setHeader('Content-Type','image/png');res.setHeader('X-Content-SHA256',asset.sha256);return res.send(asset.bytes);}
    if(req.query.download==='1'){res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="${scene.sceneId}-${scene.language}.txt"`);return res.send(Buffer.from(scene.text));}
    return res.json({...scene,illustrations:await listSceneIllustrations(scene.sceneId)});
   }
   if(req.query.asset)throw readerError('INVALID_ILLUSTRATION',404);
   return res.json(await mergeBundledContinuumScenes(preloadedIndex||await rpc(client,'ros_reader_index')));
  }catch(e){const status=[400,401,403,404,409].includes(e.status)?e.status:503;return res.status(status).json({error:status===503?'READER_UNAVAILABLE':e.message});}
 };
}
