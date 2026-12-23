import {ACT_ONE_SCENES,composeActOneCandidates} from '../../lib/novel-whole-scene/actOneCandidates.mjs';
import {composeRhythmEdition,rhythmMasterText} from '../../lib/novel-whole-scene/rhythmEdition.mjs';
import {saveEdition,readEdition,outputArtifact} from '../../lib/novel-local-review/editions.mjs';
import {loadBilingualBookCapture} from '../../lib/novel-book/loadBilingualBookCapture.mjs';
import {renderBookPdf} from '../../lib/novel-book/renderBookPdf.mjs';
import {renderBookEpub} from '../../lib/novel-book/renderBookEpub.mjs';
import {reviewExport,baselineFingerprint,RHYTHM_SCENES} from '../../lib/novel-whole-scene/rhythm.mjs';
import {createHash} from 'node:crypto';
import {authenticateBookRequest} from '../../lib/novel-book/loadBookSnapshot.mjs';
import {localRequest,storeRoot} from '../../lib/novel-local-review/store.mjs';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {SCENES,readWhole,changeWhole} from '../../lib/novel-whole-scene/store.mjs';
export const config={api:{bodyParser:{sizeLimit:'3mb'}}};
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Authorization');
 if(!localRequest(req))return res.status(404).end();
 if(!['GET','POST'].includes(req.method))return res.status(405).end();
 try{
  const {client,userId}=await authenticateBookRequest(req.headers.authorization);
  const scene=req.query.scene;if(!SCENES.includes(scene))return res.status(400).json({error:'INVALID_SCOPE'});
  const reviewRoot=req.query.reviewSandbox==='1'&&['A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene as string)?resolve(storeRoot(),'sandbox-tests'):storeRoot();
  // Existing owner allow-list and normal remote scene permission, never a service-role fallback.
  const manifest=JSON.parse(await readFile(resolve(storeRoot(),scene+'-r01','manifest.json'),'utf8'));
  if(!manifest.allowedUserIds.includes(userId))return res.status(403).json({error:'ACCESS_DENIED'});
  const {data,error}=await client.rpc('ros_ko_get_scene',{p_managed_scene_id:manifest.managedSceneId,p_composition_id:null,p_include_legacy:false});
  if(error||!data)return res.status(403).json({error:'ACCESS_DENIED'});
  if(req.method==='POST'&&req.headers.origin!==`http://${req.headers.host}`)return res.status(403).json({error:'ORIGIN_DENIED'});
  if(req.method==='GET'&&req.query.act1Candidates==='1'){
   const entries=await Promise.all(ACT_ONE_SCENES.map(async key=>{
    const scope=JSON.parse(await readFile(resolve(storeRoot(),key+'-r01','manifest.json'),'utf8'));
    if(!scope.allowedUserIds.includes(userId))throw Object.assign(Error('ACCESS_DENIED'),{status:403});
    const check=await client.rpc('ros_ko_get_scene',{p_managed_scene_id:scope.managedSceneId,p_composition_id:null,p_include_legacy:false});
    if(check.error||!check.data)throw Object.assign(Error('ACCESS_DENIED'),{status:403});
    return {scene:key,state:await readWhole(key,userId,storeRoot())};
   }));
   const result=composeActOneCandidates(entries),lang=String(req.query.lang||'manifest');
   res.setHeader('X-Review-Id',result.manifest.reviewId);
   if(lang==='manifest')return res.json(result.manifest);
   if(!['en','ko'].includes(lang))return res.status(400).json({error:'INVALID_LANGUAGE'});
   const artifact=result.output[lang];res.setHeader('X-Content-SHA256',artifact.sha256);res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="${result.manifest.reviewId}-${lang}.txt"`);return res.send(Buffer.from(artifact.text,'utf8'));
  }
  if(req.method==='GET'&&req.query.rhythmBaseline==='1'){
   if(!['A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene as string))return res.status(400).end();
   const capture=await loadBilingualBookCapture(client);
   const readerId=RHYTHM_SCENES[scene as string].readerId;
   const scenes=Object.fromEntries(['EN','KO'].map(l=>[l,capture.books[l].acts.flatMap(a=>a.chapters.flatMap(c=>c.scenes)).find(s=>s.id===readerId)]));
   return res.json({scene,capturedAt:new Date().toISOString(),captureId:capture.captureId,managed:data,scenes,local:await readWhole(scene,userId,reviewRoot)});
  }
  if(req.method==='POST'&&req.body?.action==='rhythm-compose-book'){
   if(req.body.confirmNewComposition!==true)throw Object.assign(Error('COMPOSITION_CONFIRM_REQUIRED'),{status:409});
   const state=await readWhole(scene,userId,reviewRoot);if(state.revision!==req.body.revision)throw Object.assign(Error('REVISION_CONFLICT'),{status:409});
   const capture=await loadBilingualBookCapture(client);
   const edition=await saveEdition(composeRhythmEdition(capture.books,state,req.body.sessionId,req.body.finalId),userId,resolve(reviewRoot,'rhythm-compositions'));
   return res.json({editionId:edition.id,status:edition.status,scenes:edition.scenes});
  }
  if(req.method==='GET'&&req.query.rhythmBook==='1'){
   const root=resolve(reviewRoot,'rhythm-compositions'),edition=await readEdition(req.query.editionId,userId,root),l=req.query.lang,format=req.query.format;
   if(format==='manifest')return res.json(edition);
   if(!['en','ko'].includes(l as string)||!['txt','pdf','epub'].includes(format as string))return res.status(400).end();
   const result=await outputArtifact(edition,userId,l,format,async()=>{if(format==='txt')return Buffer.from(rhythmMasterText(edition,l));
    const book=edition.books[String(l).toUpperCase()];const snapshot={...book,title:book.title+' · 고정 검토 조합본 — 전권 최종 채택본 아님',subtitle:(book.subtitle||'')+' · 구성 '+edition.id};const rendered=await(format==='pdf'?renderBookPdf:renderBookEpub)(snapshot,{pageSize:'book',fontSize:11});
    try{const reader=rendered.stream.getReader(),chunks=[];for(;;){const {value,done}=await reader.read();if(done)break;chunks.push(Buffer.from(value));}return Buffer.concat(chunks);}finally{await rendered.close();}
   },root);
   res.setHeader('Content-Type',format==='txt'?'text/plain; charset=utf-8':format==='pdf'?'application/pdf':'application/epub+zip');res.setHeader('X-Content-SHA256',result.receipt.fileHash);res.setHeader('Content-Disposition',`attachment; filename="ROS-review-${edition.id.slice(0,12)}-${l}.${format}"`);return res.send(result.bytes);
  }
  if(req.method==='GET' && req.query.koFixBundle==='1'){
   const dir=resolve(storeRoot(),'../ros-ko-local-fix-r01-20261115');
   const composition=JSON.parse(await readFile(resolve(dir,'FIXED-COMPOSITION.json'),'utf8'));
   await Promise.all(composition.entries.map(async entry=>{
    const scope=JSON.parse(await readFile(resolve(storeRoot(),entry.scene+'-r01/manifest.json'),'utf8'));
    if(!scope.allowedUserIds.includes(userId))throw Object.assign(Error('ACCESS_DENIED'),{status:403});
    const check=await client.rpc('ros_ko_get_scene',{p_managed_scene_id:scope.managedSceneId,p_composition_id:null,p_include_legacy:false});
    if(check.error||!check.data)throw Object.assign(Error('ACCESS_DENIED'),{status:403});
   }));
   const bundle=JSON.parse(await readFile(resolve(dir,'BUNDLE.json'),'utf8'));const bytes=await readFile(resolve(dir,bundle.filename));
   if(createHash('sha256').update(bytes).digest('hex')!==bundle.sha256)throw Error('EXPORT_HASH_MISMATCH');
   res.setHeader('Content-Type','application/zip');res.setHeader('Content-Disposition',`attachment; filename="${bundle.filename}"`);res.setHeader('X-Composition-Id',composition.compositionId);return res.send(bytes);
  }
  if(req.method==='GET' && req.query.timetable==='1'){
   const timeline=JSON.parse(await readFile(resolve(storeRoot(),'../ros-act0-timetable-20261115/TIMETABLE.json'),'utf8'));
   for(const key of Object.keys(timeline.sources)){
    const scope=JSON.parse(await readFile(resolve(storeRoot(),key+'-r01','manifest.json'),'utf8'));
    if(!scope.allowedUserIds.includes(userId))return res.status(403).json({error:'ACCESS_DENIED'});
    const check=await client.rpc('ros_ko_get_scene',{p_managed_scene_id:scope.managedSceneId,p_composition_id:null,p_include_legacy:false});
    if(check.error||!check.data)return res.status(403).json({error:'ACCESS_DENIED'});
   }
   return res.json(timeline);
  }
  if(req.method==='GET' && req.query.act0Export==='1'){
   const lang=req.query.lang;if(!['en','ko'].includes(lang as string))return res.status(400).end();
   // Frozen audited composition, never rebuilt from mutable Reader selections.
   const dir=resolve(storeRoot(),req.query.edition==='address-r1'?'../ros-address-reference-20261115':req.query.edition==='consent-urn-r01'?'../ros-consent-urn-r01-20261113':req.query.edition==='briefing-r01'?'../ros-briefing-r01-20261111':req.query.edition==='entry-r01'?'../ros-entry-r01-20261108':'../ros-act0-export-audit-20261106');
   const composition=JSON.parse(await readFile(resolve(dir,'FIXED-COMPOSITION.json'),'utf8'));
   const file=composition.files[lang as string];
   const bytes=await readFile(resolve(dir,file.filename));
   if(createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw new Error('EXPORT_HASH_MISMATCH');
   res.setHeader('Content-Type','text/plain; charset=utf-8');
   res.setHeader('Content-Disposition',`attachment; filename="${file.filename}"`);
   res.setHeader('X-Composition-Id',composition.compositionId);
   return res.send(bytes);
  }
  if(req.method==='GET'&&req.query.reviewExport==='1'){
   const state=await readWhole(scene,userId,reviewRoot);const result=reviewExport(state,req.query.session,req.query.workRevision,req.query.finalId,req.query.lang);
   if(req.query.lang==='manifest')return res.json(result);
   res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="${scene}-${req.query.lang}-${result.id}.txt"`);res.setHeader('X-Content-SHA256',result.sha256);return res.send(Buffer.from(result.text,'utf8'));
  }
  if(req.method==='POST'&&req.body?.action==='register-rhythm'&&(req.body.candidate?.translationRevision==='KOT02'||['A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene as string))){
   const candidate=req.body.candidate;
   if(!['A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene as string))return res.status(400).json({error:'INVALID_SCOPE'});
   const checks=[];
   for(let i=0;i<2;i++){
    const capture=await loadBilingualBookCapture(client);
    const scenes=Object.fromEntries(['EN','KO'].map(l=>[l,capture.books[l].acts.flatMap(a=>a.chapters.flatMap(c=>c.scenes)).find(s=>s.id===RHYTHM_SCENES[scene].readerId)]));
    const fingerprint=baselineFingerprint(scenes);
    if(fingerprint!==candidate.expectedBaselineFingerprint)return res.status(409).json({error:'LIVE_BASELINE_CHANGED',scenes,captureId:capture.captureId});
    checks.push({at:new Date().toISOString(),captureId:capture.captureId,fingerprint,scenes});
   }
   if(scene==='A1-C04-S03'&&(!candidate.managedParent||candidate.managedParent.captureId!==checks[1].captureId||baselineFingerprint(candidate.managedParent.scenes)!==checks[1].fingerprint||JSON.stringify(candidate.managedParent.managed)!==JSON.stringify(data)))return res.status(409).json({error:'LIVE_BASELINE_CHANGED'});
   const registrationGuard={fingerprint:checks[1].fingerprint,beforeCheckedAt:checks[0].at,writeCheckedAt:checks[1].at,checks};
   const state=await changeWhole(scene,userId,{...req.body,registrationGuard},reviewRoot);
   return res.json({scene,managedSceneId:manifest.managedSceneId,storage:'private-local-whole-scene',...state});
  }
  const state=req.method==='POST'?await changeWhole(scene,userId,req.body,reviewRoot):await readWhole(scene,userId,reviewRoot);
  return res.json({scene,managedSceneId:manifest.managedSceneId,storage:'private-local-whole-scene',...state});
 }catch(e){const status=[400,401,403,409].includes(e.status)?e.status:503;return res.status(status).json({error:status===503?'WHOLE_SCENE_UNAVAILABLE':e.message});}
}
