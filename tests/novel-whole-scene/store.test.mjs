import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {readWhole,changeWhole} from '../../lib/novel-whole-scene/store.mjs';import {sha} from '../../lib/novel-local-review/store.mjs';
test('whole manuscripts: independent languages, idempotency, stale writes and no implicit adoption',async()=>{
 const root=await mkdtemp(join(tmpdir(),'whole-'));const scene='A0-C02-S02',user='test-author';
 try{
 const texts={ko:'국문 하나\n\n둘\n',en:'One.'};const input={action:'register',family:'FUNERAL-D1',texts,hashes:{ko:sha(texts.ko),en:sha(texts.en)},revision:0};
 let s=await changeWhole(scene,user,input,root);assert.equal(s.decisions.length,0);assert.equal(s.versions[0].text,texts.ko);assert.equal(s.sets[0].alignmentStatus,'UNALIGNED');
 assert.deepEqual(await changeWhole(scene,user,{...input,revision:1},root),s);
 const pair=s.sets[0];s=await changeWhole(scene,user,{action:'decide',revision:1,setId:pair.id,language:'ko',decision:'adopt-whole',sha256:sha(texts.ko),note:''},root);
 assert.equal(s.decisions.length,1);assert.equal(s.decisions[0].language,'ko');
 const en='Changed English.';s=await changeWhole(scene,user,{...input,revision:2,texts:{...texts,en},hashes:{ko:sha(texts.ko),en:sha(en)}},root);
 assert.equal(s.versions.length,3);assert.equal(s.sets[1].ko,pair.ko);assert.equal(s.decisions.length,1);
 const decision={action:'decide',revision:3,setId:s.sets[1].id,language:'en',decision:'request-revision',sha256:sha(en),note:'revise'};
 const concurrent=await Promise.allSettled([changeWhole(scene,user,decision,root),changeWhole(scene,user,decision,root)]);assert.equal(concurrent.filter(r=>r.status==='fulfilled').length,1);
 await assert.rejects(changeWhole(scene,user,{...input,revision:0},root),/REVISION_CONFLICT/);
 assert.equal((await readWhole(scene,'other-user',root)).versions.length,0);
 assert.equal((await readWhole(scene,user,root)).revision,4);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('language-only edition preserves pairs, rejects reused external ID and does not adopt',async()=>{
 const root=await mkdtemp(join(tmpdir(),'whole-en-'));
 try{
 const input={action:'register-language',revision:0,family:'FUNERAL-D3',language:'en',text:'Fragment.\n\nAnother.\n',sha256:sha('Fragment.\n\nAnother.\n'),externalContentId:'A0-C02-S02-FUNERAL-D3-EN'};
 const s=await changeWhole('A0-C02-S02','test',input,root);
 assert.equal(s.sets.length,0);assert.equal(s.decisions.length,0);assert.equal(s.versions[0].text,input.text);
 assert.deepEqual(await changeWhole('A0-C02-S02','test',{...input,revision:1},root),s);
 await assert.rejects(changeWhole('A0-C02-S02','test',{...input,revision:1,text:'different',sha256:sha('different')},root),/EXTERNAL_ID_CONTENT_CONFLICT/);
 assert.deepEqual(await readWhole('A0-C02-S02','test',root),s);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('provided translation map reuses source and preserves review metadata without adoption',async()=>{
 const root=await mkdtemp(join(tmpdir(),'translation-')); const scene='A0-C02-S02',user='test';
 try {
 let s=await changeWhole(scene,user,{action:'register-language',revision:0,family:'FUNERAL-D3',language:'en',text:'A😀.',sha256:sha('A😀.'),externalContentId:'source'},root);
 const source=s.versions[0];const ko='가😀.';
 const alignment={sceneKey:scene,externalAlignmentId:'t01',interRowWhitespace:{ko:[],en:[]},offsetUnit:'UTF16_CODE_UNITS',rowCount:1,status:'TRANSLATOR_REVIEWED_AUTHOR_PENDING',versions:{en:{reportedLocalLanguageVersionId:source.id,sha256:source.sha256},ko:{sha256:sha(ko),externalId:'translation'}},rows:[{id:'stable-row',en:[{start:0,end:4}],ko:[{start:0,end:4}],texts:{en:source.text,ko},review:{pairing:'TRANSLATOR_REVIEWED_D3_T01',authorTranslationApproval:false}}]};
 const input={action:'register-translation-alignment',revision:s.revision,koText:ko,alignment};
 await assert.rejects(changeWhole(scene,user,{...input,alignment:{...alignment,versions:{...alignment.versions,en:{...alignment.versions.en,sha256:'wrong'}}}},root),/SOURCE_CHANGED/);
 assert.deepEqual(await readWhole(scene,user,root),s);
 s=await changeWhole(scene,user,input,root);assert.deepEqual(s.versions[0],source);assert.deepEqual(s.alignments[0].delivery,alignment);assert.equal(s.decisions.length,0);
 assert.deepEqual(await changeWhole(scene,user,{...input,revision:s.revision},root),s);
 const a=s.alignments[0];s=await changeWhole(scene,user,{action:'alignment-comment',revision:s.revision,alignmentId:a.id,rowId:'stable-row',note:'QA'},root);
 const saved=await readWhole(scene,user,root);assert.deepEqual(saved.alignmentComments[0].versions,a.versions);assert.equal(saved.alignmentComments[0].rowId,'stable-row');assert.equal(saved.decisions.length,0);
 }finally{await rm(root,{recursive:true,force:true});}
});
