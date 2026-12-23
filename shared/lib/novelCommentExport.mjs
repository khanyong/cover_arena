// Read-only reviewer handoff. Never changes manuscript, decisions or comment anchors.
const languages=['en','ko'];
const fail=message=>{throw Error(message)};
const version=(state,id)=>state.versions.find(v=>v.id===id);
const refId=v=>typeof v==='string'?v:v?.id;
const plain=v=>v==null?'미제공':String(v);
const metadata=v=>JSON.stringify(v??null);
export function commentPacket({scene,title,selection,texts,comments,createdAt=new Date().toISOString(),scope='scene'}){
 for(const l of languages)if(texts[l]!=null&&typeof texts[l]!=='string')fail('INVALID_EXPORT_TEXT');
 return {format:'ROS_REVIEWER_COMMENTS_V1',createdAt,scope,scene,title:title||scene,selection,texts:{en:texts.en??null,ko:texts.ko??null},comments};
}
function boundComment(state,c,current,currentAlignment){
 const texts={},versions={},ranges={};let missing=false;
 for(const l of languages){const id=refId(c.versions?.[l]);versions[l]=id??null;const v=version(state,id),range=c.ranges?.[l];ranges[l]=range??null;
  if(v&&Number.isInteger(range?.start)&&Number.isInteger(range?.end)&&range.start>=0&&range.end>=range.start&&range.end<=v.text.length)texts[l]=v.text.slice(range.start,range.end);
  else {texts[l]=null;missing=true;}
 }
 return {id:c.id??null,rowId:c.rowId??null,alignmentId:c.alignmentId??null,workRevision:c.workRevision??null,versions,ranges,createdAt:c.at??null,note:c.note,status:missing?'ANCHOR_UNAVAILABLE':languages.every(l=>versions[l]===refId(current[l]))&&(!currentAlignment||c.alignmentId===currentAlignment)?'CURRENT':'HISTORICAL',texts};
}
function savedEditRecords(session,snap){
 const limit=snap.revision??snap.workRevision,records=[];
 for(const work of session.history.filter(w=>w.revision<=limit))for(const [key,choice] of Object.entries(work.choices||{})){
  if(choice.mode!=='edit'||!choice.reason)continue;
  const previous=session.history.find(w=>w.revision===work.revision-1);
  if(previous?.choices?.[key]?.at===choice.at&&previous.choices[key].text===choice.text)continue;
  let detail;try{detail=JSON.parse(choice.reason)}catch{continue}
  if(detail.instruction!=='S01_APPROVED_FIELD_TERMINOLOGY_20261124'||!Array.isArray(detail.records))continue;
  for(const record of detail.records){const row=work.alignment.rows?.find(r=>r.sourceRowIds?.includes(record.rowId));
   records.push({...record,storedDecisionKey:key,storedDecisionMode:choice.mode,actor:choice.actor,at:choice.at,
    beforeWorkRevision:previous?.revision??null,afterWorkRevision:work.revision,
    actualBeforeVersions:previous?.versions??null,actualAfterVersions:work.versions,
    afterAlignmentId:work.alignment.id,afterAlignmentRevision:work.alignment.revision,
    afterRowId:row?.id??null,afterSourceRowIds:row?.sourceRowIds??null,
    verification:row?.texts?.ko?.includes(record.after)?'EXACT_AFTER_PRESENT':'NOT_VERIFIED'});
  }
 }
 return records;
}
export function rhythmCommentPacket(state,sessionId,{revision,finalId,...options}={}){
 const session=state.reviewSessions?.find(s=>s.id===sessionId);if(!session)fail('SESSION_NOT_FOUND');
 const snap=finalId?session.finals.find(f=>f.id===finalId):session.history.find(s=>s.revision===revision);if(!snap)fail('SNAPSHOT_NOT_FOUND');
 const texts=Object.fromEntries(languages.map(l=>{const v=version(state,snap.versions[l].id);if(!v||v.sha256!==snap.versions[l].sha256)fail('EXPORT_SOURCE_CHANGED');return [l,v.text]}));
 const packet=commentPacket({...options,scene:session.scene,title:session.title,texts,selection:{sessionId,setId:session.setId,workRevision:snap.revision??snap.workRevision,finalId:finalId||null,alignmentId:snap.alignment.id,alignmentRevision:snap.alignment.revision,alignmentLineage:snap.alignmentLineage??null,versions:snap.versions},comments:(state.reviewComments||[]).filter(c=>c.sessionId===sessionId).map(c=>boundComment(state,c,snap.versions,snap.alignment.id))});
 return {...packet,savedEdits:savedEditRecords(session,snap).map(e=>{const row=snap.alignment.rows?.find(r=>r.sourceRowIds?.includes(e.rowId));return {...e,selectedAlignmentId:snap.alignment.id,selectedAlignmentRevision:snap.alignment.revision,selectedRowId:row?.id??null,selectedRanges:row?.ranges??null,selectedVersions:snap.versions};})};
}
export function wholeCommentPacket(state,setId,options={}){
 const pair=state.sets.find(s=>s.id===setId);if(!pair)fail('SET_NOT_FOUND');const texts=Object.fromEntries(languages.map(l=>{const v=version(state,pair[l]);if(!v)fail('VERSION_NOT_FOUND');return [l,v.text]}));
 const notes=(state.alignmentComments||[]).map(c=>{const a=state.alignments?.find(a=>a.id===c.alignmentId),row=a?.rows.find(r=>r.id===c.rowId);const ranges=Object.fromEntries(languages.map(l=>[l,row?.[l]?.length?{start:row[l][0].start,end:row[l].at(-1).end}:null]));return boundComment(state,{...c,versions:c.versions||a?.versions,ranges},pair,state.alignments?.filter(a=>a.setId===pair.id).at(-1)?.id)});
 for(const d of state.decisions||[])if(d.note?.trim()){const v=version(state,d.versionId);notes.push({id:d.id,rowId:'SCENE',versions:{[d.language]:d.versionId},createdAt:d.at,note:d.note,status:pair[d.language]===d.versionId?'CURRENT':'HISTORICAL',texts:{[d.language]:v?.text??null},decision:d.decision});}
 return commentPacket({...options,texts,selection:{setId,revision:state.revision,family:pair.family,versions:Object.fromEntries(languages.map(l=>[l,{id:pair[l],sha256:version(state,pair[l]).sha256}]))},comments:notes});
}
export function localCommentPacket(review,{mode='candidate',side='after',finalId='',...options}={}){
 const choices=review.decisions?.choices||{};
 const selected=(row,l)=>{const c=choices[l+':'+row.id];return c?.choice==='custom'?c.texts:row.content[l][c?.choice==='hold'?'before':c?.choice||review.manifest.defaultChoice||'after']};
 let texts=Object.fromEntries(languages.map(l=>[l,review.rows.flatMap(r=>['candidate','correspondence'].includes(mode)?selected(r,l):r.content[l][['d1','continuous'].includes(mode)?'after':side]).join('\n\n')+'\n']));
 if(mode==='final'){const f=[...(review.decisions?.adoptionHistory||[]),...(review.decisions?.confirmationHistory||[])].find(f=>f.id===finalId);if(!f)fail('FINAL_NOT_FOUND');texts=Object.fromEntries(languages.map(l=>[l,f.language?(f.language===l?f.paragraphs.join('\n\n')+'\n':null):f[l].paragraphs.join('\n\n')+'\n']));}

 const comments=(review.comments||[]).map((c,i)=>{const row=review.rows.find(r=>r.id===c.item);return {id:c.id||'comment-'+(i+1),rowId:c.item,note:c.text,createdAt:c.createdAt,status:row?'FIXED_REVIEW_BASELINE':'ANCHOR_UNAVAILABLE',baseline:c.baseline,reviewId:c.revision,texts:row?Object.fromEntries(languages.map(l=>[l,row.content[l].after.join('\n\n')])):{en:null,ko:null},before:row?Object.fromEntries(languages.map(l=>[l,row.content[l].before.join('\n\n')])):null}});
 return commentPacket({...options,scene:review.manifest.scene,title:review.manifest.title,texts,selection:{reviewId:review.manifest.id,revision:review.decisions?.revision??0,basis:review.decisions?.basis,mode,side,finalId:mode==='final'?finalId:null,body:mode==='final'?'selected fixed final': ['candidate','correspondence'].includes(mode)?'saved choices; unselected follows review default':'fixed '+(['d1','continuous'].includes(mode)?'after':side),commentAnchor:'fixed before/after baseline, not automatically attached to current edited text'},comments});
}
export function legacyCommentPacket(paragraph,selectedVersion,text,options={}){
 const versions=paragraph.versions||{},notes=(paragraph.aiPrompts||[]).map(c=>({id:c.id,rowId:paragraph.id,note:c.prompt,createdAt:c.createdAt,versions:{source:c.targetVersion},status:c.targetVersion===selectedVersion?'CURRENT':'HISTORICAL',texts:{source:versions[c.targetVersion]?.content??null}}));
 if(!paragraph.aiPrompts?.length&&paragraph.aiPrompt)notes.push({rowId:paragraph.id,note:paragraph.aiPrompt,status:'ANCHOR_UNAVAILABLE',texts:{source:null}});
 return commentPacket({...options,scope:'paragraph',scene:options.scene||paragraph.id,title:options.title||'단락 '+paragraph.id,texts:{ko:null,en:null},selection:{paragraphId:paragraph.id,version:selectedVersion,currentText:text},comments:notes});
}
export function legacySceneCommentPacket(scene,selectedVersions,language,getText,options={}){
 if(!languages.includes(language))fail('INVALID_LANGUAGE');
 const paragraphs=scene.paragraphs.map(p=>{const key=selectedVersions[p.id]||p.activeVersion;return {paragraph:p,key,text:getText(p,key)}});
 const text=paragraphs.map((x,i)=>x.text+(x.paragraph.separatorAfter??(i===paragraphs.length-1?'':'\n\n'))).join('');
 const comments=paragraphs.flatMap(x=>legacyCommentPacket(x.paragraph,x.key,x.text).comments);
 return commentPacket({...options,scene:scene.id,title:scene.title,texts:{[language]:text},selection:{paragraphs:paragraphs.map(x=>({id:x.paragraph.id,version:x.key}))},comments});
}
export async function enrichCommentPacket(packet){
 const hash=async s=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');
 const hashes={};for(const [l,t] of Object.entries(packet.texts))if(typeof t==='string'){hashes[l]=await hash(t);const expected=packet.selection?.versions?.[l]?.sha256;if(expected&&expected!==hashes[l])fail('EXPORT_INTEGRITY');}
 return {...packet,hashes};
}
export function commentPacketText(p){
 const out=['리뷰어 전달용 · 의견 포함 검토본',`장면: ${p.scene} · ${p.title}`,`범위: ${p.scope==='paragraph'?'단락 (장면 전문 아님)':'장면 전문'}`,`생성: ${p.createdAt}`,`판본: ${metadata(p.selection)}`,`본문 SHA256: ${metadata(p.hashes)}`,`저장된 의견: ${p.comments.length}건`,'','저장된 의견만 포함됩니다. 최종 승인·게시·자동 수정 지시가 아닙니다.','HISTORICAL은 이전 판본 의견입니다. 당시 문장을 기준으로 검토하세요.','ANCHOR_UNAVAILABLE은 원래 위치를 복원하지 못한 의견입니다. 현재 문장으로 추정하지 마세요.'];
 for(const l of languages){out.push('',`========== ${l.toUpperCase()} 전문 ==========`,p.texts[l]??'이 언어의 전문은 제공되지 않았습니다.');}
 if(p.scope==='paragraph')out.push('','========== 현재 단락 ==========',p.selection.currentText);
 if(p.savedEdits?.length){out.push('','========== 저장된 직접 수정 · 식별자 연결 ==========','변경 항목 ID와 대응행 ID는 서로 다른 식별자입니다. 문단·블록 ID가 null이면 독립 저장 ID가 없습니다.');for(const e of p.savedEdits)out.push('',metadata(e),'[변경 전 원문]',e.before,'[변경 후 문안]',e.after);}
 out.push('','========== 구간별 저장 의견 ==========');
 if(!p.comments.length)out.push('저장된 의견 없음');
 p.comments.forEach((c,i)=>{out.push('',`[의견 ${i+1}] ${plain(c.rowId)} · ${plain(c.status)}`,`ID: ${plain(c.id)} / 작성: ${plain(c.createdAt)}`,`버전: ${metadata(c.versions)} / 정렬: ${plain(c.alignmentId)} / 작업 revision: ${plain(c.workRevision)}`,`범위(UTF-16): ${metadata(c.ranges)}`);if(c.baseline)out.push(`고정 기준판: ${c.baseline} / 검토판: ${plain(c.reviewId)}`);for(const [l,t] of Object.entries(c.texts||{}))out.push(`[${c.status==='FIXED_REVIEW_BASELINE'?'고정 검토 기준 · 수정 후':'작성 당시 기준'} ${l.toUpperCase()} 구간]`,t??'기준 문장 미확보 · 현재 문장으로 대체하지 않음');if(c.before)for(const l of languages)out.push(`[비교 기준 ${l.toUpperCase()} 수정 전]`,c.before[l]);out.push('[의견]',c.note);});
 out.push('','리뷰어 회신에는 장면·의견 ID·대응행 ID·기준 버전을 유지하고, 원문/수정문/수정 이유를 함께 적어 주세요.','');return out.join('\n');
}
