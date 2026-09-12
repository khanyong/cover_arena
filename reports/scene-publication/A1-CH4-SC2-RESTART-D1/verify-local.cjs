const fs=require('fs'),crypto=require('crypto'),assert=require('assert');
const dir=__dirname,read=n=>fs.readFileSync(dir+'/'+n,'utf8'),json=n=>JSON.parse(read(n)),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const original=fs.readFileSync('/Volumes/ACASIS/Downloads_ACASIS/Office/A1-CH4-SC2-RESTART-D1_APPROVED_COPY_ALL.txt');
assert(original.equals(fs.readFileSync(dir+'/source-handoff.txt')));
const a=read('approved.md'),source=original.toString('utf8');
assert.equal(source.split('\nBEGIN MANUSCRIPT\n')[1].split('END MANUSCRIPT')[0],a);
assert.equal(hash(a),'df85ad6a379e7f6b0974fb13b475c6c2039997fe6a1acb21af73e87ac0fa4d37');
assert.equal(Buffer.byteLength(a),21947);assert(!a.includes('\r'));assert(!a.startsWith('\ufeff'));assert(!a.endsWith('\n\n'));
const blocks=a.slice(0,-1).split('\n\n');assert.equal(blocks.length,248);
assert.equal(a.trim().split(/\s+/).filter(x=>x!=='$$').length,3307);
assert.deepEqual(blocks.map((x,i)=>x.startsWith('$$\n')?i+1:null).filter(Boolean),[18,23,34,95,102,108,120]);
const pre=json('preflight.json'),plan=json('plan.json'),sql=read('apply.sql'),p=JSON.parse(sql.split('$approved_payload$')[1]);
assert.deepEqual(p.pre,pre);assert.deepEqual(p.plan,plan.plan);assert.equal(p.approved,a);
assert.equal(plan.plan.map(x=>x.body).join('\n\n')+'\n',a);
assert.equal(new Set(plan.plan.map(x=>x.unit_id)).size,248);
const olds=new Map(pre.old_blocks.map(x=>[x.version.id,x]));
for(const [i,q] of plan.plan.entries()){
 assert.equal(q.position,i+1);assert.equal(olds.get(q.previous_version_id).map.unit_id,q.unit_id);
 assert.deepEqual(q.old_positions.map(n=>pre.old_blocks[n-1].version.id),q.reuse?[q.previous_version_id]:q.parent_version_ids);
 if(q.reuse)assert.equal(olds.get(q.previous_version_id).version.body_markdown,q.body);
 else {assert.equal(q.parent_version_ids[0],q.previous_version_id);q.parent_version_ids.forEach(id=>assert(olds.has(id)));}
}
assert.equal(plan.plan.filter(q=>q.reuse).length,66);assert.equal(plan.plan.reduce((n,q)=>n+q.parent_version_ids.length,0),536);
const oldbody=pre.old_blocks.map(x=>x.version.body_markdown).join('\n\n')+'\n';
assert.equal(hash(oldbody),plan.expected_current_sha256);
const oldReader=pre.expected_scene.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n').replace(/\n*$/,'')+'\n';
assert.equal(oldReader,oldbody);
let mode='preflight';
if(fs.existsSync(dir+'/readback.json')){
 const r=json('readback.json'); mode='post-commit';
 const w=r.blocks.map(x=>x.version.body_markdown).join('\n\n')+'\n',rr=r.scene.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n')+'\n';
 assert.equal(w,a);assert.equal(rr,a);assert.equal(r.blocks.length,248);
 assert.deepEqual(r.scene.publicationHistory.at(-1).scene,pre.expected_scene);
 for(const [i,q] of plan.plan.entries()){
  const b=r.blocks[i];assert.equal(b.map.unit_id,q.unit_id);assert.equal(b.map.position,q.position);
  assert.equal(r.scene.paragraphs[i].revisionVersionId,b.version.id);
  if(q.reuse)assert.equal(b.version.id,q.previous_version_id);
  else {
   assert.equal(b.version.base_version_id,q.previous_version_id);
   assert.equal(b.version.change_type,q.change_type);
   const edges=r.lineages.filter(x=>x.child_version_id===b.version.id).sort((a,b)=>a.sequence_no-b.sequence_no);
   assert.deepEqual(edges.map(x=>x.parent_version_id),q.parent_version_ids);
   assert(edges.every(x=>x.relation_type===(q.change_type==='merge'?'merged_from':'rewritten_from')));
  }
 }
 assert.deepEqual(r.old_versions,pre.old_blocks.map(x=>x.version).sort((a,b)=>a.id.localeCompare(b.id)));
 assert.equal(r.backup_map_hash,json('scope-preflight.json').working_map_hash);assert.equal(r.backup_map_count,45647);
 assert.equal(r.restored_document_md5,pre.expected_document_md5);
 assert.equal(r.outside_working_hash,pre.expected_outside_working_map_hash);
 assert.equal(r.other_documents_hash,pre.expected_other_documents_hash);
 assert.equal(r.units_hash,pre.expected_content_units_hash);
 assert.equal(r.other_snapshots_hash,json('scope-preflight.json').other_snapshots_hash);
 assert.equal(r.matrices_hash,json('scope-preflight.json').matrices_hash);
 assert.equal(r.backup.state,'locked');assert.equal(r.working_map_count,45647);
 assert.equal(r.snapshot.is_canonical,pre.expected_snapshot.is_canonical);assert.equal(r.snapshot.is_primary_working,pre.expected_snapshot.is_primary_working);assert.equal(r.snapshot.is_current_release,pre.expected_snapshot.is_current_release);
 const active=new Set(plan.plan.map(q=>q.unit_id));
 for(const m of r.target_maps.filter(m=>!active.has(m.unit_id))){
  const old=pre.expected_map.find(o=>o.unit_id===m.unit_id);
  assert.deepEqual(m,{...old,is_included:false,position:100000+old.position});
 }
 assert.equal(r.target_maps.filter(x=>!x.is_included).length,531);
}
console.log(JSON.stringify({status:'PASS',mode,blocks:248,words:3307,bytes:21947,math_positions:[18,23,34,95,102,108,120],sha256:hash(a),reused:66,new:182,lineages:536},null,2));
