import {registerRhythm,changeRhythm} from './rhythm.mjs';
import {mkdir,readFile,readdir,writeFile,link,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {sha,storeRoot} from '../novel-local-review/store.mjs';
import {makeAlignment,validateAlignment} from './alignment.mjs';
export const SCENES=['A0-C01-S01','A0-C02-S01','A0-C01-S02','A0-C02-S02','A0-C03-S01','A0-C03-S02','A0-C04-S01','A0-C04-S02','A0-C05-S01','A0-C05-S02','A0-C06-S01','A0-C06-S02','A0-C06-S03','A0-C07-S01','A0-C07-S02','A0-C07-S03','PRO-C01-S01','PRO-C02-S01','PRO-C02-S02','PRO-C03-S01','PRO-C03-S02','A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S02','A1-C03-S01','A1-C03-S03','A1-C03-S04','A1-C04-S01','A1-C04-S02','A1-C04-S03','A2-C01-S01','A2-C01-S02','A2-C01-S03','A2-C02-S01','A2-C02-S02','A2-C02-S03','A2-C03-S01','A2-C03-S02','A2-C03-S03','A2-C04-S01','A2-C04-S02','A2-C04-S03','A2-C04-S04','A2-C04-S05','A2-C05-S01','A2-C05-S02','A2-C05-S03','A3-C01-S01','A3-C01-S02','A3-C01-S03','A3-C01-S04','A3-C02-S01','A3-C02-S02','A3-C02-S03','A3-C03-S01','A3-C03-S02','A3-C04-S01','A3-C04-S02','A4-C01-S01','A4-C01-S02','A4-C02-S01','A4-C02-S02','A4-C03-S01','A4-C03-S02','A4-C03-S03','A4-C04-S01','A4-C04-S02','A4-C04-S03','EPI-OPENING'];
const fail=(message,status=409)=>Object.assign(new Error(message),{status});
function directory(scene,user,root){if(!SCENES.includes(scene)||!user)throw fail('INVALID_SCOPE',400);return resolve(root,'whole-scenes',scene,sha(user));}
export async function readWhole(scene,user,root=storeRoot()){
 const dir=directory(scene,user,root);let names;
 try{names=(await readdir(dir)).filter(n=>/^\d{8}\.json$/.test(n)).sort();}catch(e){if(e.code!=='ENOENT')throw e;names=[];}
 if(!names.length)return {revision:0,versions:[],sets:[],decisions:[]};
 const raw=JSON.parse(await readFile(resolve(dir,names.at(-1)),'utf8'));
 if(sha(JSON.stringify(raw.state))!==raw.sha256)throw fail('INTEGRITY_ERROR');
 for(const v of raw.state.versions)if(sha(v.text)!==v.sha256)throw fail('INTEGRITY_ERROR');
 return raw.state;
}
export async function changeWhole(scene,user,input,root=storeRoot()){
 const old=await readWhole(scene,user,root);
 if(input.revision!==old.revision)throw fail('REVISION_CONFLICT');
 const next=structuredClone(old),now=new Date().toISOString();
 if(input.action==='register-rhythm'){
  if((input.candidate?.translationRevision==='KOT02'||['A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene))&&(!input.registrationGuard||input.registrationGuard.fingerprint!==input.candidate.expectedBaselineFingerprint||!input.registrationGuard.writeCheckedAt))throw fail('LIVE_BASELINE_GUARD_REQUIRED');
  if(!registerRhythm(next,scene,user,input.candidate,now))return old;
  if(input.registrationGuard)next.reviewSessions.at(-1).registrationGuard=input.registrationGuard;
 }else if(input.action?.startsWith('rhythm-')){
  changeRhythm(next,input,user,now);
 }else if(input.action==='register-ko-local-correction'){
  const p=input.candidate;
  if(p?.scene!==scene||!p.source||!Array.isArray(p.rows)||!Array.isArray(p.changes)||!p.changes.length)throw fail('INVALID_CORRECTION',400);
  if(sha(p.before.en)!==p.hashes.en||p.after.en!==p.before.en||sha(p.before.ko)!==p.hashes.beforeKo||sha(p.after.ko)!==p.hashes.ko)throw fail('SOURCE_CHANGED');
  let reconstructed=p.before.ko,previousEnd=0;
  for(const c of p.changes){if(c.start<previousEnd||p.before.ko.slice(c.start,c.end)!==c.before||typeof c.after!=='string'||c.before.split('\n\n').length!==c.after.split('\n\n').length)throw fail('INVALID_PATCH');previousEnd=c.end;}
  for(const c of [...p.changes].reverse())reconstructed=reconstructed.slice(0,c.start)+c.after+reconstructed.slice(c.end);
  if(reconstructed!==p.after.ko)throw fail('OUT_OF_SCOPE_CHANGE');
  const deliveryHash=sha(JSON.stringify(p));const prior=next.sets.find(s=>s.localCorrectionHash===deliveryHash);if(prior)return old;
  let en=next.versions.find(v=>v.id===p.existingEnId);
  if(p.existingEnId&&(!en||en.language!=='en'||en.sha256!==p.hashes.en))throw fail('SOURCE_CHANGED');
  if(!en){const id='source-en-'+sha(JSON.stringify({scene,source:p.source,sha256:p.hashes.en}));en=next.versions.find(v=>v.id===id);
   if(!en){en={id,language:'en',text:p.before.en,sha256:p.hashes.en,kind:'existing-source-reference',source:p.source,createdAt:now};next.versions.push(en);}}
  let ko=next.versions.find(v=>v.language==='ko'&&v.sha256===p.hashes.ko&&v.text===p.after.ko);
  if(!ko){ko={id:randomUUID(),language:'ko',text:p.after.ko,sha256:p.hashes.ko,parentSource:p.source,parentSha256:p.hashes.beforeKo,changes:p.changes,createdAt:now};next.versions.push(ko);}
  const pair={id:randomUUID(),family:'KO-LOCAL-FIX-R01',ko:ko.id,en:en.id,alignmentStatus:'LOCAL_KO_EDIT_REVIEW_PENDING',localCorrectionHash:deliveryHash,createdAt:now};
  const a={schema:1,scene,setId:pair.id,versions:{ko:{id:ko.id,sha256:ko.sha256},en:{id:en.id,sha256:en.sha256}},offsetUnit:'UTF16_CODE_UNITS',revision:1,status:'LOCAL_KO_EDIT_REVIEW_PENDING',source:p.source,rows:p.rows};
  if(new Set(a.rows.map(r=>r.id)).size!==a.rows.length)throw fail('DUPLICATE_ROW_ID');validateAlignment(a,next);
  for(const r of a.rows)for(const l of ['en','ko']){const text=l==='en'?en.text:ko.text;if(text.slice(r[l][0].start,r[l].at(-1).end)!==r.texts[l])throw fail('DISPLAY_TEXT_MISMATCH');}
  a.id=sha(JSON.stringify(a));next.sets.push(pair);next.alignments ||= [];next.alignments.push(a);
 }else if(input.action==='register-language'){
  if(!/^(?:FUNERAL-[A-Za-z0-9-]{1,64}|ENTRY-R01|BRIEFING-R01|CONSENT-URN-R01|CONSENT-URN-R01-TRANSITION-R01|ADDRESS-R1|DE-AI-R\d{2})$/.test(input.family||'')||!['ko','en'].includes(input.language)||typeof input.text!=='string'||!input.text.trim()||Buffer.byteLength(input.text)>1000000||sha(input.text)!==input.sha256||typeof input.externalContentId!=='string')throw fail('INVALID_MANUSCRIPT_OR_HASH',400);
  next.languageEditions ||= [];
  const existing=next.languageEditions.find(e=>e.externalContentId===input.externalContentId);
  if(existing){const v=next.versions.find(v=>v.id===existing.versionId);if(v?.sha256!==input.sha256||v.language!==input.language)throw fail('EXTERNAL_ID_CONTENT_CONFLICT');return old;}
  let v=next.versions.find(v=>v.language===input.language&&v.text===input.text);
  if(!v){v={id:randomUUID(),language:input.language,text:input.text,sha256:input.sha256,createdAt:now};next.versions.push(v);}
  next.languageEditions.push({id:randomUUID(),family:input.family,externalContentId:input.externalContentId,versionId:v.id,language:input.language,source:input.source||null,translationStatus:'REVIEW_PENDING',createdAt:now});
 }else if(input.action==='register'){
  if(typeof input.family!=='string'||!/^(?:FUNERAL-[A-Za-z0-9-]{1,64}|ENTRY-R01|BRIEFING-R01|CONSENT-URN-R01|CONSENT-URN-R01-TRANSITION-R01|ADDRESS-R1|DE-AI-R\d{2})$/.test(input.family))throw fail('INVALID_FAMILY',400);
  for(const l of ['ko','en'])if(typeof input.texts?.[l]!=='string'||!input.texts[l].trim()||Buffer.byteLength(input.texts[l])>1000000||sha(input.texts[l])!==input.hashes?.[l])throw fail('INVALID_MANUSCRIPT_OR_HASH',400);
  const pair={};
  for(const language of ['ko','en']){
   const text=input.texts[language],hash=sha(text);
   let v=next.versions.find(v=>v.language===language&&v.text===text);
   if(!v){v={id:randomUUID(),language,text,sha256:hash,createdAt:now};next.versions.push(v);}
   pair[language]=v.id;
  }
  if(next.sets.some(s=>s.family===input.family&&s.ko===pair.ko&&s.en===pair.en))return old;
  next.sets.push({id:randomUUID(),family:input.family,...pair,alignmentStatus:'UNALIGNED',createdAt:now});
 }else if(input.action==='register-translation-alignment'){
  const p=input.alignment;
  if(p?.sceneKey!==scene||p.offsetUnit!=='UTF16_CODE_UNITS'||!Array.isArray(p.rows)||p.rows.length!==p.rowCount)throw fail('INVALID_ALIGNMENT',400);
  const en=next.versions.find(v=>v.id===p.versions.en.reportedLocalLanguageVersionId);
  if(!en||en.language!=='en'||en.sha256!==p.versions.en.sha256||sha(en.text)!==en.sha256)throw fail('SOURCE_CHANGED');
  if(typeof input.koText!=='string'||sha(input.koText)!==p.versions.ko.sha256)throw fail('TRANSLATION_HASH_MISMATCH');
  const deliveryHash=sha(JSON.stringify(p));const prior=next.alignments?.find(a=>a.externalAlignmentId===p.externalAlignmentId);
  if(prior){if(prior.deliveryHash!==deliveryHash)throw fail('DELIVERY_ID_CONFLICT');return old;}
  let ko=next.versions.find(v=>v.language==='ko'&&v.text===input.koText);
  if(!ko){ko={id:randomUUID(),language:'ko',text:input.koText,sha256:p.versions.ko.sha256,externalContentId:p.versions.ko.externalId,translationRevision:'T01',createdAt:now};next.versions.push(ko);}
  if(input.family && !['ENTRY-R01-KO-T01','BRIEFING-R01-KO-T01','CONSENT-URN-R01-KO-T01','CONSENT-URN-R01-TRANSITION-R01-KO-T01','ADDRESS-R1-KO-T01','DE-AI-R01'].includes(input.family))throw fail('INVALID_FAMILY',400);
  const pair={id:randomUUID(),family:input.family||'FUNERAL-D3-KO-T01',ko:ko.id,en:en.id,alignmentStatus:p.status,createdAt:now};
  const a={schema:1,scene,setId:pair.id,versions:{ko:{id:ko.id,sha256:ko.sha256},en:{id:en.id,sha256:en.sha256}},offsetUnit:p.offsetUnit,revision:1,externalAlignmentId:p.externalAlignmentId,deliveryHash,status:p.status,rows:p.rows,interRowWhitespace:p.interRowWhitespace,delivery:p};
  if(new Set(a.rows.map(r=>r.id)).size!==a.rows.length)throw fail('DUPLICATE_ROW_ID');
  validateAlignment(a,next);
  for(const row of a.rows)for(const l of ['ko','en']){const v=l==='ko'?ko:en;if(v.text.slice(row[l][0].start,row[l].at(-1).end)!==row.texts[l])throw fail('DISPLAY_TEXT_MISMATCH');}
  a.id=sha(JSON.stringify(a));next.sets.push(pair);next.alignments ||= [];next.alignments.push(a);
 }else if(input.action==='apply-reviewed-alignment'){
  const p=input.proposal,source=next.alignments?.filter(a=>a.setId===p?.setId).at(-1);
  if(!p||p.scene!==scene||p.offsetUnit!=='UTF16_CODE_UNITS'||!source)throw fail('INVALID_ALIGNMENT',400);
  if(source.proposalId===p.proposed.proposalId)return old;
  if(source.id!==p.expectedSource.alignmentId||source.setId!==p.expectedSource.setId||JSON.stringify(source.versions)!==JSON.stringify(p.expectedSource.versions)||JSON.stringify(source)!==JSON.stringify(input.sourceSnapshot))throw fail('ALIGNMENT_SOURCE_CHANGED');
  if((next.alignmentComments||[]).some(c=>c.alignmentId===source.id))throw fail('COMMENT_LINK_REVIEW_REQUIRED');
  if(new Set(p.rows.map(r=>r.id)).size!==p.rows.length||p.rowReviews.length!==p.rows.length)throw fail('INVALID_ROWS',400);
  for(const r of p.rows){const review=p.rowReviews.find(x=>x.rowId===r.id);if(!review)throw fail('MISSING_REVIEW');
   for(const l of ['ko','en']){const v=next.versions.find(v=>v.id===p.versions[l].id);if(!v||v.sha256!==p.versions[l].sha256||v.text.slice(r[l][0].start,r[l].at(-1).end)!==review[l+'Text'])throw fail('REVIEW_TEXT_MISMATCH');}
   const prior=source.rows.find(x=>x.id===r.id);if(prior&&(JSON.stringify(prior.ko)!==JSON.stringify(r.ko)||JSON.stringify(prior.en)!==JSON.stringify(r.en)))throw fail('ROW_ID_RANGE_CHANGED');
  }
  const a={schema:1,scene,setId:source.setId,versions:source.versions,offsetUnit:'UTF16_CODE_UNITS',parentAlignmentId:source.id,revision:next.alignments.filter(x=>x.setId===source.setId).length+1,proposalId:p.proposed.proposalId,rows:p.rows.map(r=>({...source.rows.find(x=>x.id===r.id),...r})),rowReviews:p.rowReviews};
  validateAlignment(a,next);a.id=sha(JSON.stringify(a));next.alignments.push(a);
 }else if(input.action==='align'){
  const pair=next.sets.find(s=>s.id===input.setId);if(!pair)throw fail('INVALID_SET',400);
  const a=makeAlignment(scene,next,pair);validateAlignment(a,next);
  next.alignments ||= [];if(next.alignments.some(x=>x.id===a.id))return old;next.alignments.push(a);
 }else if(input.action==='alignment-comment'){
  const a=next.alignments?.find(a=>a.id===input.alignmentId);if(!a||!a.rows.some(r=>r.id===input.rowId)||typeof input.note!=='string'||!input.note.trim()||input.note.length>10000)throw fail('INVALID_COMMENT',400);
  validateAlignment(a,next);next.alignmentComments ||= [];next.alignmentComments.push({id:randomUUID(),alignmentId:a.id,rowId:input.rowId,versions:a.versions,note:input.note,at:now});
 }else if(input.action==='decide'){
  const set=next.sets.find(s=>s.id===input.setId);
  if(!set||!['ko','en'].includes(input.language)||!['adopt-whole','keep-current','request-revision'].includes(input.decision))throw fail('INVALID_DECISION',400);
  const v=next.versions.find(v=>v.id===set[input.language]);
  if(input.sha256!==v.sha256)throw fail('CONTENT_CHANGED');
  if(typeof input.note!=='string'||input.note.length>10000)throw fail('INVALID_NOTE',400);
  next.decisions.push({id:randomUUID(),setId:set.id,language:input.language,versionId:v.id,sha256:v.sha256,decision:input.decision,note:input.note,at:now});
 }else throw fail('INVALID_ACTION',400);
 next.revision++;
 const dir=directory(scene,user,root);await mkdir(dir,{recursive:true,mode:0o700});
 const tmp=resolve(dir,randomUUID()+'.tmp');
 await writeFile(tmp,JSON.stringify({sha256:sha(JSON.stringify(next)),state:next}),{flag:'wx',mode:0o600});
 try{await link(tmp,resolve(dir,String(next.revision).padStart(8,'0')+'.json'));}catch(e){if(e.code==='EEXIST')throw fail('REVISION_CONFLICT');throw e;}finally{await unlink(tmp);}
 return next;
}
