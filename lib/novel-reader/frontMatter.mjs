import {readCatalog,digest,readerError} from './store.mjs';
import {readWhole,SCENES} from '../novel-whole-scene/store.mjs';
import {readReview,storeRoot} from '../novel-local-review/store.mjs';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
// Matches the default whole-scene panel; otherwise matches the local reading overlay.
// This explicit reader designation never adopts or finalizes a source manuscript.
export async function captureCurrentFrontMatter(client,userId,readerStore,sourceRoot=storeRoot()) {
 const catalog=await readCatalog(readerStore),config=JSON.parse(await readFile(resolve(sourceRoot,'site-latest.json'),'utf8'));
 const targets=catalog.scenes.filter(s=>['PRO','A0'].includes(s.act)),editions=[];
 for(const s of targets) {
  const permission=await client.rpc('ros_ko_get_scene',{p_managed_scene_id:s.managedSceneId,p_composition_id:null,p_include_legacy:false});
  if(permission.error||permission.data?.scene_id!==s.readerId)throw readerError('READER_SOURCE_ACCESS_DENIED',403);
  let texts,source;
  if(SCENES.includes(s.id)) {
   const state=await readWhole(s.id,userId,sourceRoot),pair=state.sets.at(-1);
   if(pair){const versions=Object.fromEntries(['en','ko'].map(l=>[l,state.versions.find(v=>v.id===pair[l])]));
    if(!['en','ko'].every(l=>versions[l]&&digest(versions[l].text)===versions[l].sha256))throw readerError('READER_SOURCE_INTEGRITY',409);
    texts={en:versions.en.text,ko:versions.ko.text};source={kind:'site-default-whole-scene',setId:pair.id,revision:state.revision,versions:{en:pair.en,ko:pair.ko}};
   }
  }
  if(!texts){const entry=config.scenes.find(e=>e.sceneId===s.readerId||e.managedSceneId===s.managedSceneId);if(!entry)throw readerError('READER_SOURCE_NOT_FOUND',409);
   const review=await readReview(entry.reviewId,userId,sourceRoot);texts=Object.fromEntries(['en','ko'].map(l=>[l,review.after.map(b=>b[l]).join('\n\n')+'\n']));
   if(!['en','ko'].every(l=>digest(texts[l])===entry.hashes[l]))throw readerError('READER_SOURCE_INTEGRITY',409);
   source={kind:'site-local-latest-reading',reviewId:entry.reviewId,projectionId:config.id};
  }
  editions.push({sceneId:s.id,texts,label:'현재 사이트 프롤로그·제0막 독자 제공본',source,hashes:{en:digest(texts.en),ko:digest(texts.ko)}});
 }
 if(editions.length!==13)throw readerError('READER_SOURCE_INCOMPLETE',409);
 return {captureHash:digest(JSON.stringify(editions)),editions};
}
