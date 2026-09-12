const fs=require('fs'),crypto=require('crypto'),assert=require('assert');
const dir=__dirname,read=n=>fs.readFileSync(dir+'/'+n,'utf8'),json=n=>JSON.parse(read(n));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const original=fs.readFileSync('/Volumes/ACASIS/Downloads_ACASIS/Office/A2-CH2-SC2-RESTART-D1_APPROVED_COPY_ALL.txt');
assert(original.equals(fs.readFileSync(dir+'/source-handoff.txt')));
assert.equal(hash(original),'97c2dadc1aae5433a7002ba08bb758783fce3838cd177f411c8dd04648a3ad82');
const source=original.toString('utf8'),a=read('approved.md');
assert.equal([...source.matchAll(/^BEGIN MANUSCRIPT$/gm)].length,1);
assert.equal([...source.matchAll(/^END MANUSCRIPT$/gm)].length,1);
assert.equal(source.slice(source.indexOf('\nBEGIN MANUSCRIPT\n')+18,source.indexOf('\nEND MANUSCRIPT\n')+1),a);
assert.equal(hash(a),'9f4f13f7af829a2b5be98bb91fecff047f3af6728cf83c831e43302005ecdea1');
assert.equal(Buffer.byteLength(a),16944);assert(!a.includes('\r'));assert(!a.startsWith('\ufeff'));assert(a.endsWith('\n')&&!a.endsWith('\n\n'));
const blocks=a.slice(0,-1).split('\n\n');assert.equal(blocks.length,191);
assert.equal(a.trim().split(/\s+/).length,2450);
assert.equal(blocks.filter(x=>!x.startsWith('$$\n')).join('\n\n').trim().split(/\s+/).length,2397);
const expectedMath=[[64,"$$\n\\Delta t \\approx -60\\,\\mathrm{ps}\n$$"],[66,"$$\n\\Delta L_{\\mathrm{equiv}} \\approx \\frac{c\\,\\Delta t}{n_g}\n$$"],[68,"$$\nn_g \\approx 1.4682\n$$"],[70,"$$\n|\\Delta L_{\\mathrm{equiv}}| \\approx 12.3\\,\\mathrm{mm}\n$$"],[76,"$$\nc|\\Delta t| \\approx 18\\,\\mathrm{mm}\n$$"],[111,"$$\n\\Phi = \\int \\beta(s)\\,\\mathrm{d}s\n$$"],[113,"$$\n\\Phi_{\\mathrm{eff}} = \\int \\beta(s)\\,\\mathcal{C}(s)\\,\\mathrm{d}s\n$$"],[115,"$$\n\\mathcal{C}(s) \\approx 1\n$$"],[167,"$$\n\\Delta t \\to 0\n$$"]];
assert.deepEqual(blocks.map((x,i)=>x.startsWith('$$\n')?[i+1,x]:null).filter(Boolean),expectedMath);
for(const [n,t] of [[107,'WORKING SHORTHAND: PHASE FOLD'],[137,'FREE-SPACE TEST: INCONCLUSIVE'],[170,'PHASE FOLD — WORKING DEFINITION']]) assert.equal(blocks[n-1],t);
const pre=json('preflight.json'),sc=json('scope-preflight.json'),plan=json('plan.json'),sql=read('apply.sql');
const payload=JSON.parse(sql.split('$approved_payload$')[1]);
assert.deepEqual(payload.pre,pre);assert.deepEqual(payload.scope,sc);assert.deepEqual(payload.plan,plan.plan);assert.equal(payload.approved,a);
assert.equal(plan.plan.map(x=>x.body).join('\n\n')+'\n',a);
assert.equal(new Set(plan.plan.map(x=>x.unit_id)).size,191);
assert.equal(pre.unit.id,'61c8f2ab-e98a-5179-9de3-106312c64c3e');assert.equal(pre.unit.source_path,'act-5/ch-2/sc-2');
assert.equal(pre.expected_scene.id,'2571b97a');assert.equal(pre.expected_snapshot.code,'B1_v1.1_STRUCT_DRAFT');
const olds=new Map(pre.old_blocks.map(x=>[x.version.id,x]));
for(const [i,q] of plan.plan.entries()){
 assert.equal(q.position,i+1);assert.equal(olds.get(q.previous_version_id).map.unit_id,q.unit_id);
 assert.deepEqual(q.old_positions.map(n=>pre.old_blocks[n-1].version.id),q.reuse?[q.previous_version_id]:q.parent_version_ids);
 if(q.reuse){assert.equal(olds.get(q.previous_version_id).version.body_markdown,q.body);assert.equal(q.parent_version_ids.length,0);}
 else{assert.equal(q.parent_version_ids[0],q.previous_version_id);q.parent_version_ids.forEach(id=>assert(olds.has(id)));assert.equal(q.change_type,q.parent_version_ids.length>1?'merge':'rewrite');}
}
const reused=plan.plan.filter(q=>q.reuse).length,created=191-reused,edges=plan.plan.reduce((n,q)=>n+q.parent_version_ids.length,0);
assert.equal(reused,60);assert.equal(created,131);assert.equal(edges,381);
const oldbody=pre.old_blocks.map(x=>x.version.body_markdown).join('\n\n')+'\n';
assert.equal(hash(oldbody),'01828bd4e9b50947d70a126535894e5c0edb08ceb554f13cc2e475c0f2264081');
const oldReader=pre.expected_scene.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n').replace(/\n*$/,'')+'\n';
assert.equal(oldReader,oldbody);assert.equal(Buffer.byteLength(oldbody),19091);assert.equal(pre.old_blocks.length,573);
const prev=sc.previous.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n').replace(/\n*$/,'')+'\n';
assert.equal(hash(prev),'eab6063f30b70bf22fb905a85e07117cdba34070fdfa163ab66a2935bec5457a');
assert(sc.next.paragraphs[0].versions[sc.next.paragraphs[0].activeVersion].content.startsWith('Test One lasted eleven milliseconds.'));
let mode='preflight',checks={payloadEqualsApproved:true,oldLayersEqual:true,adjacentBoundaryVerified:true};
if(fs.existsSync(dir+'/readback.json')){
 const r=json('readback.json');mode='post-commit';
 const w=r.blocks.map(x=>x.version.body_markdown).join('\n\n')+'\n',rr=r.scene.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n').replace(/\n*$/,'')+'\n';
 assert.equal(w,a);assert.equal(rr,a);assert.equal(r.blocks.length,191);assert.equal(r.scene.paragraphs.length,191);
 assert.deepEqual(r.scene.publicationHistory.at(-1).scene,pre.expected_scene);
 assert.equal(r.scene.publicationHistory.length,(pre.expected_scene.publicationHistory||[]).length+1);
 assert.deepEqual(r.scene.publicationHistory.slice(0,-1),pre.expected_scene.publicationHistory||[]);
 assert.equal(r.scene.publication.approved_sha256,hash(a));assert.equal(r.scene.publication.editorial_version,'A2-CH2-SC2-RESTART-D1');
 assert.equal(r.scene.publication.checkpoint_id,r.backup.id);assert.equal(r.scene.publicationHistory.at(-1).checkpoint_id,r.backup.id);
 for(const [i,q] of plan.plan.entries()){
  const b=r.blocks[i];assert.equal(b.map.unit_id,q.unit_id);assert.equal(b.map.position,q.position);assert(b.map.is_included);
  assert.equal(r.scene.paragraphs[i].revisionVersionId,b.version.id);assert.equal(r.scene.paragraphs[i].id,q.unit_id);
  const prior=pre.expected_map.find(m=>m.unit_id===q.unit_id);assert.deepEqual(b.map,{...prior,position:q.position,is_included:true,paragraph_version_id:b.version.id});
  if(q.reuse)assert.equal(b.version.id,q.previous_version_id);else{
   assert.equal(b.version.base_version_id,q.previous_version_id);assert.equal(b.version.change_type,q.change_type);
   const ls=r.lineages.filter(x=>x.child_version_id===b.version.id).sort((a,b)=>a.sequence_no-b.sequence_no);
   assert.deepEqual(ls.map(x=>x.parent_version_id),q.parent_version_ids);assert.deepEqual(ls.map(x=>x.sequence_no),q.parent_version_ids.map((_,i)=>i+1));
   assert(ls.every(x=>x.relation_type===(q.change_type==='merge'?'merged_from':'rewritten_from')));
  }
 }
 assert.equal(r.lineages.length,edges);assert.equal(r.new_version_count,created);
 assert.deepEqual(r.old_versions,pre.old_blocks.map(x=>x.version).sort((a,b)=>a.id.localeCompare(b.id)));
 assert.equal(r.backup_map_hash,sc.working_map_hash);assert.equal(r.backup_map_count,45647);
 assert.equal(r.backup.code,'PRE_A2_CH2_SC2_RESTART_D1');assert.equal(r.backup.state,'locked');assert.equal(r.backup.snapshot_kind,'audit');
 assert.equal(r.backup.word_count,pre.expected_snapshot.word_count);assert.equal(r.backup.manifest_hash,pre.expected_snapshot.manifest_hash);
 assert(!r.backup.is_canonical&&!r.backup.is_primary_working&&!r.backup.is_current_release);
 assert.equal(r.restored_document_md5,pre.expected_document_md5);assert.equal(r.outside_working_hash,pre.expected_outside_working_map_hash);
 assert.equal(r.other_documents_hash,pre.expected_other_documents_hash);assert.equal(r.units_hash,pre.expected_content_units_hash);
 assert.equal(r.other_snapshots_hash,sc.other_snapshots_hash);assert.equal(r.matrices_hash,sc.matrices_hash);
 assert.equal(r.working_map_count,45647);assert.equal(r.target_maps.length,573);
 assert.equal(r.snapshot.is_canonical,pre.expected_snapshot.is_canonical);assert.equal(r.snapshot.is_primary_working,pre.expected_snapshot.is_primary_working);assert.equal(r.snapshot.is_current_release,pre.expected_snapshot.is_current_release);assert.equal(r.snapshot.state,'draft');
 assert.equal(r.snapshot.word_count,r.calculated_word_count);assert.equal(r.snapshot.manifest_hash,r.calculated_manifest);
 assert.deepEqual(r.scene_map,{...pre.expected_scene_map,metadata_override:{...(pre.expected_scene_map.metadata_override||{}),publication:r.scene.publication}});
 const active=new Set(plan.plan.map(q=>q.unit_id));
 for(const m of r.target_maps.filter(m=>!active.has(m.unit_id))){const old=pre.expected_map.find(o=>o.unit_id===m.unit_id);assert.deepEqual(m,{...old,is_included:false,position:100000+old.position});}
 assert.equal(r.target_maps.filter(x=>!x.is_included).length,382);
 checks={...checks,workingEqualsApproved:true,readerEqualsApproved:true,historyEqualsOld:true,backupMapEqualsOld:true,outsideSceneUnchanged:true,versionLinksVerified:true,aggregatesVerified:true};
}
console.log(JSON.stringify({status:'PASS',mode,blocks:191,words_excluding_formula_blocks:2397,raw_tokens:2450,bytes:16944,math_positions:expectedMath.map(x=>x[0]),sha256:hash(a),reused,new:created,lineages:edges,checks},null,2));

