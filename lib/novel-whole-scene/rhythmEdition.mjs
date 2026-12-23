import {sha} from '../novel-local-review/store.mjs';
import {reviewExport,paragraphMap} from './rhythm.mjs';
export function composeRhythmEdition(books,state,sessionId,finalId){
 const manifest=reviewExport(state,sessionId,null,finalId,'manifest');if(!finalId)throw Error('FINAL_SELECTION_REQUIRED');
 const session=state.reviewSessions.find(s=>s.id===sessionId);const readerId=session.readerId||'74eb2b3c';
 const copy=structuredClone(books),entries=[];
 for(const l of ['en','ko']){let found=0;const book=copy[l.toUpperCase()];for(const act of book.acts)for(const ch of act.chapters)for(const scene of ch.scenes){
   if(scene.id===readerId){found++;const v=reviewExport(state,sessionId,null,finalId,l);const original=scene.paragraphs,used=new Set();scene.paragraphs=paragraphMap(v.text).map((p,i)=>{const matches=original.filter(x=>x.text===p.text);const id=matches.length===1&&!used.has(matches[0].id)?matches[0].id:`${scene.id}-${v.id}-${i}`;used.add(id);return {id,text:p.text,separatorAfter:p.separatorAfter,versionId:v.id};});scene.exactBody=v.text;scene.localFinalId=finalId;scene.contentVersionId=v.id;}
   const body=scene.exactBody??scene.paragraphs.map(p=>p.text).join('\n\n');entries.push({language:l,sceneId:scene.id,versionId:scene.contentVersionId||null,finalId:scene.localFinalId||null,sha256:sha(body),paragraphs:scene.paragraphs.map(p=>({id:p.id,versionId:p.versionId||null,sha256:sha(p.text)}))});
  }if(found!==1)throw Error('BOOK_SCENE_MAPPING');book.counts={scenes:book.acts.flatMap(a=>a.chapters.flatMap(c=>c.scenes)).length,paragraphs:book.acts.flatMap(a=>a.chapters.flatMap(c=>c.scenes.flatMap(s=>s.paragraphs))).length};book.reviewEdition=true;
 }
 return {createdAt:new Date().toISOString(),status:'REVIEW_COMPOSITION_NOT_WHOLE_BOOK_FINAL',books:copy,scenes:entries,selection:manifest};
}
export function rhythmMasterText(edition,l){const b=edition.books[l.toUpperCase()];return [b.title,...b.acts.flatMap(a=>[a.title,...a.chapters.flatMap(c=>[c.title,...c.scenes.flatMap(s=>[s.title,s.exactBody??s.paragraphs.map(p=>p.text).join('\n\n')])])])].join('\n\n');}
