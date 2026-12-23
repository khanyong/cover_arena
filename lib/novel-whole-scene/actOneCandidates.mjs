import {sha} from '../novel-local-review/store.mjs';
import {RHYTHM_SCENES,paragraphMap} from './rhythm.mjs';
export const ACT_ONE_SCENES=Object.freeze(['A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03']);
const fail=message=>{throw Object.assign(Error(message),{status:409});};
// A read-only export of registered candidate versions. Working choices, selected
// finals, master/book pointers and sandbox stores never participate.
export function composeActOneCandidates(entries){
 if(entries.length!==10||entries.some((e,i)=>e.scene!==ACT_ONE_SCENES[i]))fail('ACT1_SCENE_ORDER');
 const scenes=entries.map(({scene,state},i)=>{
  const config=RHYTHM_SCENES[scene],session=state.reviewSessions?.at(-1);
  if(!session)fail('ACT1_CANDIDATE_MISSING:'+scene);
  const pair=state.sets.find(s=>s.id===session.setId);
  const match=session.externalId?.match(/-RHYTHM-(R\d+)-(KOT\d+)-(AL\d+)(?:-|$)/);
  const revision=session.candidateRevision||match?.[1],translation=session.translationRevision||match?.[2];
  if(!pair||!revision||!translation)fail('ACT1_CANDIDATE_IDENTITY:'+scene);
  const versions={};for(const l of ['en','ko']){
   const v=state.versions.find(v=>v.id===session.candidateVersions[l]);
   if(!v||v.id!==pair[l]||sha(v.text)!==v.sha256)fail('ACT1_CANDIDATE_INTEGRITY:'+scene);
   versions[l]={id:v.id,sha256:v.sha256,bytes:Buffer.byteLength(v.text),readingParagraphs:paragraphMap(v.text).length};
  }
  return {label:'S'+String(i+1).padStart(2,'0'),scene,title:config.title,readerId:config.readerId,setId:pair.id,sessionId:session.id,externalId:session.externalId,EN:revision,KO:translation,alignment:match?.[3]||'AL1',versions,url:'/novel/quantum-vibration-novel?editionScene='+scene+'&editionSet='+pair.id+'#scene-'+config.readerId};
 });
 const reviewId='ACT1-CANDIDATES-'+sha(JSON.stringify(scenes.map(s=>({scene:s.scene,setId:s.setId,versions:s.versions})))).slice(0,16);
 const output={};for(const l of ['en','ko']){
  let text=`제1막 최신 등록 후보 검토본 · ${l.toUpperCase()}\n작가 미확정 · 공개 게시·마스터·책 포인터 변경 없음\n검토 구성: ${reviewId}\n\n`;
  const ranges=[];for(const s of scenes){const entry=entries.find(e=>e.scene===s.scene),session=entry.state.reviewSessions.at(-1),v=entry.state.versions.find(v=>v.id===session.candidateVersions[l]);text+=`[${s.label} ${s.scene} · ${s.title} · EN ${s.EN} / KO ${s.KO} / ${s.alignment}]\n\n`;const start=text.length;text+=v.text;ranges.push({scene:s.scene,rangeUtf16:{start,end:text.length},sha256:v.sha256});text+='\n\n';}
  output[l]={text,sha256:sha(text),bytes:Buffer.byteLength(text),readingParagraphs:scenes.reduce((n,s)=>n+s.versions[l].readingParagraphs,0),sceneRanges:ranges};
 }
 return {manifest:{format:'ROS_ACT1_REGISTERED_CANDIDATE_REVIEW_V1',reviewId,status:'AUTHOR_UNCONFIRMED',source:'registered candidate versions; not author working text or master composition',sceneCount:10,scenes,exports:Object.fromEntries(['en','ko'].map(l=>[l,{...output[l],text:undefined}]))},output};
}
