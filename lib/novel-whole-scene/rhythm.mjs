import {randomUUID} from 'node:crypto';
import {hasCompleteRhythmDecisions} from './rhythmFinalization.mjs';
import {diffArrays} from 'diff';
import {sha} from '../novel-local-review/store.mjs';
export const RHYTHM_SCENES={'A1-C03-S01':{family:'A1-RHYTHM-R01',rows:156,readerId:'b8ced2bc',title:'검증과 데시메이션',revision:'R01'},'A1-C04-S03':{family:'A1-RHYTHM-R01',rows:184,readerId:'52902ef2',title:'인과의 한계',revision:'R01'},'A1-C04-S02':{family:'A1-RHYTHM-R01',rows:244,readerId:'b3d54f9e',title:'파열의 계산법',revision:'R01'},'A1-C04-S01':{family:'A1-RHYTHM-R01',rows:158,readerId:'e858f9a3',title:'위상 불변량 일치',revision:'R01'},'A1-C03-S03':{family:'A1-RHYTHM-R01',rows:204,readerId:'2a1a4b0d',title:'세 번째 시계와 분해',revision:'R01'},'A1-C03-S02':{family:'A1-RHYTHM-R01',rows:153,readerId:'43676a32',title:'두 번째 시계',revision:'R01'},'A1-C02-S02':{family:'A1-RHYTHM-R01',rows:266,readerId:'f18137d0',title:'도착과 히든 노드',revision:'R01'},'A1-C02-S01':{family:'A1-RHYTHM-R01',rows:232,readerId:'039dff61',title:'관료적 억압',revision:'R01'},'A1-C01-S01':{family:'A1-RHYTHM-R02',rows:152,readerId:'74eb2b3c',title:'고립의 계산법',revision:'R02'},'A1-C01-S02':{family:'A1-RHYTHM-R01',rows:174,readerId:'e1ea29cd',title:'6개월의 상관관계',revision:'R01'}};
const langs=['en','ko'];
export function baselineFingerprint(scenes){return sha(JSON.stringify(['EN','KO'].map(l=>{const s=scenes[l];return {language:l,id:s.id,compositionId:s.compositionId??null,generation:s.generation??null,paragraphs:s.paragraphs.map(p=>({id:p.id,versionId:p.versionId,text:p.text}))};})));}
function release(scene,p){const c=RHYTHM_SCENES[scene];if(!c)return null;if(p.family===c.family&&p.translationRevision==='KOT01')return {...c,translation:'KOT01'};if(['A1-C01-S02','A1-C03-S01','A1-C03-S03'].includes(scene)&&p.family==='A1-RHYTHM-R02'&&p.translationRevision==='KOT02')return {...c,family:p.family,revision:'R02',translation:'KOT02'};return null;}

const fail=(s)=>{throw Object.assign(Error(s),{status:409});};
export function paragraphMap(text){let start=0;const out=[];for(const m of text.matchAll(/\n{2,}/g)){out.push({text:text.slice(start,m.index),separatorAfter:m[0],start,end:m.index});start=m.index+m[0].length;}if(start<text.length)out.push({text:text.slice(start),separatorAfter:'',start,end:text.length});return out;}
function verifyParagraphs(text,paragraphs){let pos=0;for(const p of paragraphs){const r=p.rangeUtf16;if(r.start!==pos||r.end!==pos+p.text.length||text.slice(r.start,r.end)!==p.text||typeof p.separatorAfter!=='string')fail('PARAGRAPH_RANGE');pos=r.end+p.separatorAfter.length;}if(paragraphs.map(p=>p.text+p.separatorAfter).join('')!==text||pos!==text.length)fail('PARAGRAPH_RECONSTRUCTION');}
export function diffMap(before,after,trace){let changes;
 if(trace){if(trace.before_sha256!==sha(before)||trace.after_sha256!==sha(after))fail('TRACE_HASH');changes=trace.changes.map(c=>({id:c.id,before:c.before_range_utf16,after:c.after_range_utf16,beforeText:c.before,afterText:c.after}));}
 else {const tokens=t=>paragraphMap(t).map(p=>p.text+p.separatorAfter);let b=0,a=0;changes=[];let pending=null;for(const part of diffArrays(tokens(before),tokens(after))){const text=part.value.join('');if(!part.added&&!part.removed){if(pending){changes.push(pending);pending=null;}b+=text.length;a+=text.length;}else{pending ||= {before:{start:b,end:b},after:{start:a,end:a},beforeText:'',afterText:''};if(part.removed){pending.beforeText+=text;b+=text.length;pending.before.end=b;}else{pending.afterText+=text;a+=text.length;pending.after.end=a;}}}if(pending)changes.push(pending);changes.forEach(c=>c.id='diff-'+sha(JSON.stringify(c)).slice(0,16));}
 let b=0,a=0;for(const c of changes){if(c.before.start<b||c.after.start<a||before.slice(b,c.before.start)!==after.slice(a,c.after.start)||before.slice(c.before.start,c.before.end)!==c.beforeText||after.slice(c.after.start,c.after.end)!==c.afterText)fail('DIFF_RANGE');b=c.before.end;a=c.after.end;}if(before.slice(b)!==after.slice(a))fail('DIFF_COVERAGE');
 return {beforeSha256:sha(before),afterSha256:sha(after),offsetUnit:'UTF16_CODE_UNITS',rangeConvention:'0-based [start,end)',status:'EXACT_RANGE_VALIDATED',semanticStatus:'AUTHOR_REVIEW_REQUIRED',changes};
}
function content(state,l,text,now){let v=state.versions.find(v=>v.language===l&&v.text===text);if(!v){v={id:randomUUID(),language:l,text,sha256:sha(text),createdAt:now};state.versions.push(v);}return v;}
export function registerRhythm(state,scene,user,p,now){
 const config=release(scene,p);if(!config)fail('INVALID_RHYTHM_FAMILY');
 if(p.translationRevision==='KOT02'&&(!p.previousSetId||!p.sourceSnapshot?.scenes||baselineFingerprint(p.sourceSnapshot.scenes)!==p.expectedBaselineFingerprint))fail('BASELINE_BINDING');
 const digest=sha(JSON.stringify(p));const existing=state.reviewSessions?.find(s=>s.externalId===p.externalId);if(existing){if(existing.deliveryHash!==digest)fail('DELIVERY_CONFLICT');return false;}
 if(scene==='A1-C04-S03'&&(!p.managedParent||p.baseline))fail('BASELINE_BINDING');
 let capturedParent=false;
 // S10 has managed language sources but no pre-existing bilingual review set.
 // Preserve those sources directly; do not invent a baseline set or DB identity.
 let managedParent=null;
 if(scene==='A1-C04-S03'&&p.managedParent){
  const b=p.managedParent;
  if(state.sets.length||p.parentSetId!==null||p.previousSetId!==null||b.scene!==scene||!b.captureId||!b.capturedAt||!b.managed?.managed_scene_id||baselineFingerprint(b.scenes)!==p.expectedBaselineFingerprint)fail('BASELINE_BINDING');
  const vv={};for(const l of langs){const src=b.scenes[l.toUpperCase()];if(src?.id!==RHYTHM_SCENES[scene].readerId||!src.paragraphs?.length)fail('BASELINE_SCOPE');const text=src.paragraphs.map(x=>x.text).join('\n\n');if(sha(text)!==p.parentHashes[l])fail('BASELINE_HASH');vv[l]=content(state,l,text,now);vv[l].source={kind:'AUTHENTICATED_MANAGED_CAPTURE',captureId:b.captureId,capturedAt:b.capturedAt,scene:src};}
  managedParent={id:null,en:vv.en.id,ko:vv.ko.id};
 }

 if(p.baseline&&!state.sets.some(s=>s.id===p.parentSetId)){
  if(state.sets.length&&state.sets.at(-1).id!==p.previousSetId)fail('PARENT_SET_CHANGED');
  capturedParent=true;
  const b=p.baseline;if(b.scene!==scene||!b.captureId||!b.capturedAt||!b.scenes)fail('BASELINE_SOURCE');
  const vv={};for(const l of langs){const src=b.scenes[l.toUpperCase()];if(src?.id!==RHYTHM_SCENES[scene].readerId||!Array.isArray(src.paragraphs)||!src.paragraphs.length)fail('BASELINE_SCOPE');const text=src.paragraphs.map(x=>x.text).join('\n\n');if(sha(text)!==p.parentHashes[l])fail('BASELINE_HASH');vv[l]=content(state,l,text,now);vv[l].sourceSnapshot={captureId:b.captureId,capturedAt:b.capturedAt,scene:src};}
  const id='baseline-'+sha(JSON.stringify({scene,hashes:p.parentHashes,captureId:b.captureId}));if(id!==p.parentSetId)fail('BASELINE_ID');
  state.sets.push({id,family:'CAPTURED-LOCAL-BASELINE',en:vv.en.id,ko:vv.ko.id,alignmentStatus:'SOURCE_REFERENCE_ONLY',createdAt:now});
 }
 const parent=managedParent||state.sets.find(s=>s.id===p.parentSetId);if(!parent||(!managedParent&&state.sets.at(-1).id!==(capturedParent?parent.id:(p.previousSetId||parent.id))))fail('PARENT_SET_CHANGED');
 const texts={};for(const l of langs){const v=state.versions.find(v=>v.id===parent[l]);if(v?.sha256!==p.parentHashes[l]||sha(v.text)!==v.sha256)fail('PARENT_CHANGED');texts[l]=p.texts[l];if(typeof texts[l]!=='string'||sha(texts[l])!==p.hashes[l]||Buffer.byteLength(texts[l])>1000000)fail('MANUSCRIPT_HASH');verifyParagraphs(texts[l],p.paragraphs[l]);}
 const al=p.alignment;if(['A1-C03-S01','A1-C03-S03'].includes(scene)&&p.translationRevision==='KOT02'&&al.alignmentRevision!=='R02-KOT02-AL2')fail('ALIGNMENT_RELEASE_BINDING');if(al.sceneKey!==scene||al.enBodySha256!==p.hashes.en||al.koBodySha256!==p.hashes.ko||al.rangeUnit!=='UTF16_CODE_UNITS'||al.rows.length!==RHYTHM_SCENES[scene].rows)fail('ALIGNMENT_BINDING');
 const ids=new Set();for(const row of al.rows){if(ids.has(row.id))fail('DUPLICATE_ROW');ids.add(row.id);}
 for(const l of langs){let end=0;for(const row of al.rows){const c=row[l],r=c.rangeUtf16;if(!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<end||r.end<=r.start||r.end>texts[l].length||texts[l].slice(end,r.start).trim()||texts[l].slice(r.start,r.end)!==c.text||sha(c.text)!==c.sha256)fail('ALIGNMENT_RANGE');end=r.end;}if(texts[l].slice(end).trim())fail('ALIGNMENT_MISSING');}
 const versions=Object.fromEntries(langs.map(l=>[l,content(state,l,texts[l],now)]));const pair={id:randomUUID(),family:p.family+'-'+p.translationRevision,en:versions.en.id,ko:versions.ko.id,alignmentStatus:'REVIEWER_CHECKED_AUTHOR_PENDING',createdAt:now};
 const a={id:randomUUID(),scene,setId:pair.id,revision:1,externalAlignmentId:al.alignmentRevision,offsetUnit:'UTF16_CODE_UNITS',versions:Object.fromEntries(langs.map(l=>[l,{id:versions[l].id,sha256:versions[l].sha256}])),rows:al.rows.map(row=>({id:row.id,en:[row.en.rangeUtf16],ko:[row.ko.rangeUtf16],texts:{en:row.en.text,ko:row.ko.text},reviewerMeaningReview:row.reviewerMeaningReview,authorMeaningReview:row.authorMeaningReview,reviewerNote:row.reviewerNote})),delivery:al};a.sha256=sha(JSON.stringify(a));
 const session={scene,readerId:RHYTHM_SCENES[scene].readerId,title:RHYTHM_SCENES[scene].title,candidateRevision:config.revision,translationRevision:p.translationRevision,previousSetId:p.previousSetId||null,sourceSnapshot:p.sourceSnapshot||null,meaningGroups:config.rows,alignmentUnit:al.rows.every(row=>row.kind==='READING_PARAGRAPH_PAIR')?'READING_PARAGRAPH_PAIR':'MEANING_GROUP',alignmentGranularity:al.granularity,readingParagraphCounts:Object.fromEntries(langs.map(l=>[l,p.paragraphs[l].length])),id:randomUUID(),externalId:p.externalId,deliveryHash:digest,setId:pair.id,parentSetId:parent.id,parentVersions:{en:parent.en,ko:parent.ko},parentHashes:p.parentHashes,candidateVersions:{en:pair.en,ko:pair.ko},alignmentId:a.id,maps:{},history:[],finals:[],createdAt:now};
 for(const l of langs)session.maps[l]=diffMap(state.versions.find(v=>v.id===parent[l]).text,texts[l],l==='en'?p.enTrace:p.koTrace);
 if(managedParent){session.managedParent=p.managedParent;delete session.sourceSnapshot;}
 state.sets.push(pair);(state.alignments ||= []).push(a);(state.reviewSessions ||= []).push(session);session.history.push(materialize(state,session,{},[],user,now,'REGISTER'));
 return true;
}
// Narrow a paragraph-preserving edit to its changed paragraphs. Keep the conservative
// merged range whenever paragraph structure or existing row boundaries differ.
function paragraphEdits(change,rows,language){
 const before=paragraphMap(change.afterText),after=paragraphMap(change.replacement);
 if(before.length!==after.length||before.some((p,i)=>p.separatorAfter!==after[i].separatorAfter))return [change];
 const edits=[];
 for(let i=0;i<before.length;i++)if(before[i].text!==after[i].text){
  const start=change.after.start+before[i].start,end=change.after.start+before[i].end;
  if(start===end||!rows.some(r=>r[language][0].start<=start&&r[language].at(-1).end>=end))return [change];
  edits.push({...change,after:{start,end},afterText:before[i].text,replacement:after[i].text});
 }
 return edits;
}
function materialize(state,s,choices,confirmed,user,now,reason){
 const initial=state.alignments.find(a=>a.id===s.alignmentId);const original=Object.fromEntries(langs.map(l=>[l,state.versions.find(v=>v.id===s.candidateVersions[l]).text]));
 const changes={};const texts={};for(const l of langs){changes[l]=s.maps[l].changes.map(c=>{const choice=choices[l+':'+c.id];return {...c,replacement:choice?.mode==='before'?c.beforeText:choice?.mode==='edit'?choice.text:c.afterText};}).filter(c=>c.replacement!==c.afterText).flatMap(c=>choices[l+':'+c.id]?.mode==='edit'?paragraphEdits(c,initial.rows,l):[c]);let t=original[l];for(const c of [...changes[l]].reverse())t=t.slice(0,c.after.start)+c.replacement+t.slice(c.after.end);texts[l]=t;}
 // Merge only candidate rows touched by a replacement. No semantic auto-certification.
 const parent=initial.rows.map((_,i)=>i);const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));const union=(a,b)=>{parent[find(b)]=find(a);};
 for(const l of langs)for(const c of changes[l]){let touched=initial.rows.map((r,i)=>({r:r[l][0],i})).filter(({r})=>r.end>c.after.start&&r.start<c.after.end).map(x=>x.i);if(!touched.length){const i=initial.rows.findIndex(r=>r[l][0].start>=c.after.start);touched=[i<0?initial.rows.length-1:i];}for(const i of touched)union(touched[0],i);}
 const groups=[];for(let i=0;i<initial.rows.length;i++){const last=groups.at(-1);if(last&&find(last[0])===find(i))last.push(i);else groups.push([i]);}
 const transform=(l,pos,end=false)=>{let offset=0;for(const c of changes[l]){if(c.after.start===c.after.end&&pos===c.after.start)return pos+offset+(end?c.replacement.length:0);if(pos>=c.after.end){offset+=c.replacement.length-(c.after.end-c.after.start);}else if(pos>c.after.start||(pos===c.after.start&&end&&c.after.start===c.after.end)){return c.after.start+offset+(end?c.replacement.length:0);}else break;}return pos+offset;};
 const rows=groups.map(g=>{const sourceRows=g.map(i=>initial.rows[i]);const row={id:g.length===1?sourceRows[0].id:'group-'+sha(sourceRows.map(r=>r.id).join('|')).slice(0,16),sourceRowIds:sourceRows.map(r=>r.id),texts:{},ranges:{}};
 for(const l of langs){let start=sourceRows[0][l][0].start,end=sourceRows.at(-1)[l].at(-1).end;for(const c of changes[l])if(c.after.start<end&&c.after.end>start){start=Math.min(start,c.after.start);end=Math.max(end,c.after.end);}row.ranges[l]={start:transform(l,start),end:transform(l,end,true)};row.texts[l]=texts[l].slice(row.ranges[l].start,row.ranges[l].end);}
 const untouched=g.length===1&&langs.every(l=>row.texts[l]===sourceRows[0].texts[l]);row.binding=sha(JSON.stringify({source:row.sourceRowIds,texts:row.texts}));row.status=untouched?'REVIEWER_CHECKED':confirmed.includes(row.binding)?'AUTHOR_CORRESPONDENCE_CHECKED':'CORRESPONDENCE_REQUIRED';return row;});
 for(const l of langs){let end=0;for(const r of rows){if(r.ranges[l].start<end||texts[l].slice(end,r.ranges[l].start).trim())fail('WORKING_RANGE_OVERLAP');end=r.ranges[l].end;}if(texts[l].slice(end).trim())fail('WORKING_RANGE_MISSING');}
 const versions=Object.fromEntries(langs.map(l=>{const v=content(state,l,texts[l],now);return [l,{id:v.id,sha256:v.sha256}];}));const alignment={id:sha(JSON.stringify({versions,rows})),revision:s.history.length+1,versions,rows,offsetUnit:'UTF16_CODE_UNITS'};
 return {revision:s.history.length+1,versions,alignment,choices:structuredClone(choices),confirmed:[...confirmed],actor:user,at:now,reason};
}
export function changeRhythm(state,input,user,now){const s=state.reviewSessions?.find(x=>x.id===input.sessionId);if(!s)fail('REVIEW_SESSION_NOT_FOUND');const current=s.history.at(-1);if(input.workRevision!==current.revision)fail('WORK_REVISION_CONFLICT');
 if(input.action==='rhythm-rebuild-alignment'){
  if(input.alignmentId!==current.alignment.id||JSON.stringify(input.versions)!==JSON.stringify(current.versions))fail('ALIGNMENT_CHANGED');
  const rebuilt=materialize(state,s,current.choices,current.confirmed,user,now,input.action);
  if(JSON.stringify(rebuilt.versions)!==JSON.stringify(current.versions))fail('REBUILD_TEXT_CHANGED');
  rebuilt.alignmentLineage={previousAlignmentId:current.alignment.id,previousRevision:current.alignment.revision,
   rows:current.alignment.rows.map(r=>({previousRowId:r.id,sourceRowIds:r.sourceRowIds,newRowIds:rebuilt.alignment.rows.filter(n=>n.sourceRowIds.some(id=>r.sourceRowIds.includes(id))).map(n=>n.id)}))};
  s.history.push(rebuilt);return;
 }
 if(input.action==='rhythm-comment'){
  const row=current.alignment.rows.find(r=>r.id===input.rowId);if(!row||input.alignmentId!==current.alignment.id||typeof input.note!=='string'||!input.note.trim()||input.note.length>10000)fail('INVALID_COMMENT');
  (state.reviewComments ||= []).push({id:randomUUID(),sessionId:s.id,workRevision:current.revision,alignmentId:current.alignment.id,rowId:row.id,ranges:row.ranges,versions:current.versions,note:input.note,actor:user,at:now});return;
 }
 if(input.action==='rhythm-finalize'){
  if(input.confirm!==true||!hasCompleteRhythmDecisions(s,current)||Object.values(current.choices).some(c=>c.mode==='hold')||current.alignment.rows.some(r=>r.status==='CORRESPONDENCE_REQUIRED'))fail('FINALIZATION_BLOCKED');
  const final={id:randomUUID(),workRevision:current.revision,versions:current.versions,alignment:current.alignment,parentVersions:s.parentVersions,parentHashes:s.parentHashes,decisionHistory:structuredClone(s.history),actor:user,at:now};final.sha256=sha(JSON.stringify(final));s.finals.push(final);s.selectedFinalId=final.id;s.finalSelectionHistory ||= [];s.finalSelectionHistory.push({id:final.id,actor:user,at:now});return;
 }
 if(input.action==='rhythm-restore-final'){if(!s.finals.some(f=>f.id===input.finalId))fail('FINAL_NOT_FOUND');s.selectedFinalId=input.finalId;(s.finalSelectionHistory ||= []).push({id:input.finalId,actor:user,at:now});return;}
 const choices=structuredClone(current.choices);const confirmed=[...current.confirmed];
 if(input.action==='rhythm-decide'){
  if(!langs.includes(input.language)||!['before','after','edit','hold'].includes(input.mode))fail('INVALID_DECISION');const c=s.maps[input.language].changes.find(c=>c.id===input.changeId);if(!c)fail('INVALID_CHANGE');if(input.mode==='edit'&&(typeof input.text!=='string'||Buffer.byteLength(input.text)>100000||!input.reason?.trim()))fail('EDIT_REASON_REQUIRED');
  choices[input.language+':'+c.id]={mode:input.mode,...(input.mode==='edit'?{text:input.text}:{}),reason:input.reason||'',relatedCommentIds:input.relatedCommentIds||[],actor:user,at:now,baseVersion:s.candidateVersions[input.language],baseHash:s.maps[input.language].afterSha256,range:c.after};
 }else if(input.action==='rhythm-confirm-alignment'){const r=current.alignment.rows.find(r=>r.id===input.rowId);if(!r||r.binding!==input.binding)fail('ALIGNMENT_CHANGED');confirmed.push(r.binding);}
 else fail('INVALID_RHYTHM_ACTION');s.history.push(materialize(state,s,choices,confirmed,user,now,input.action));
}
export function reviewExport(state,sessionId,revision,finalId,language){const s=state.reviewSessions?.find(s=>s.id===sessionId);if(!s)fail('SESSION_NOT_FOUND');const snap=finalId?s.finals.find(f=>f.id===finalId):s.history.find(h=>h.revision===Number(revision));if(!snap)fail('SNAPSHOT_NOT_FOUND');if(language==='manifest')return {sessionId,finalId:finalId||null,workRevision:snap.revision||snap.workRevision,status:finalId?'LOCAL_SCENE_FINAL':'REVIEW',versions:snap.versions,alignmentId:snap.alignment.id,alignmentSha256:sha(JSON.stringify(snap.alignment)),parentVersions:s.parentVersions};if(!langs.includes(language))fail('INVALID_LANGUAGE');const v=state.versions.find(v=>v.id===snap.versions[language].id);if(!v||sha(v.text)!==snap.versions[language].sha256)fail('EXPORT_INTEGRITY');return v;}
