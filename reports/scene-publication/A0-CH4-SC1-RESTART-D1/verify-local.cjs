const fs = require('node:fs');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const read = n => fs.readFileSync(path.join(__dirname,n),'utf8');
const json = n => JSON.parse(read(n));
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const source = read('source-handoff.txt');
const body = source.split('\nBEGIN MANUSCRIPT\n')[1].split('END MANUSCRIPT')[0];
assert.equal(body,read('approved.md'));
assert.equal(sha(body),'a8ef637b2cf6f1b15450d696f6cd4d5572f43080b6abeb29b3b500b8fe7a6ade');
assert.equal(Buffer.byteLength(body),16872);
assert.equal(body.trimEnd().split('\n\n').length,218);
assert.equal(body.split(/\s+/).filter(Boolean).length,2705);
assert(!body.includes('\r') && body.endsWith('\n') && !body.endsWith('\n\n'));
const pre=json('preflight.json'), plan=json('plan.json');
const payload=JSON.parse(read('apply.sql').split('$payload$')[1]);
assert.deepEqual(payload,{...pre,...plan,approved:body});
assert.equal(plan.plan.map(q=>q.body).join('\n\n')+'\n',body);
assert.equal(new Set(plan.plan.map(q=>q.unit_id)).size,218);
plan.plan.forEach((q,i)=>{
 assert.equal(q.position,i+1);
 const old=pre.old_blocks.find(o=>o.map.unit_id===q.unit_id);
 assert(old); assert.equal(old.version.id,q.previous_version_id);
 if(q.reuse)assert.equal(old.version.body_markdown,q.body);
 for(const id of q.parent_version_ids)assert(pre.old_blocks.some(o=>o.version.id===id));
});
const p=pre.expected_scene.paragraphs[0];
const oldReader=p.versions[p.activeVersion].content.replace(/\n$/,'').split('\n\n');
assert.equal(oldReader.length,pre.old_blocks.length);
const differences=[];
oldReader.forEach((s,i)=>{if(s!==pre.old_blocks[i].version.body_markdown)differences.push(i+1);});
assert.deepEqual(differences,[3,261,277]);
for(const i of differences){assert.equal(pre.old_blocks[i-1].version.change_type,'canon_normalization');assert.match(pre.old_blocks[i-1].version.change_note,/CANON_DECISION_FAMILY_NAMES_001/);}
const result={preflight:'PASS',approved_sha256:sha(body),blocks:218,bytes:16872,words:2705};
if(fs.existsSync(path.join(__dirname,'db-readback.json'))){
 const {commit,verification:v}=json('db-readback.json');
 const active=v.working_blocks.filter(o=>o.map.is_included);
 const work=active.map(o=>o.version.body_markdown).join('\n\n')+'\n';
 const reader=v.reader_scene.paragraphs.map(p=>p.versions[p.activeVersion].content).join('\n\n')+'\n';
 assert.equal(work,body);assert.equal(reader,body);assert.equal(active.length,218);
 assert.equal(read('db-working-readback.md'),body);assert.equal(read('db-reader-readback.md'),body);
 assert.deepEqual(v.reader_scene.publicationHistory.at(-1).scene,pre.expected_scene);
 assert.equal(v.backup_snapshot.state,'locked');assert.equal(v.backup_map_count,pre.expected_working_map_count);
 assert.equal(v.backup_map_hash,commit.previous_map_copy_md5);
 assert.deepEqual(v.backup_target_map,pre.expected_map.map(({snapshot_id,...rest})=>rest));
 assert.equal(v.outside_working_map_hash,pre.expected_outside_working_map_hash);
 assert.equal(v.other_documents_hash,pre.expected_other_documents_hash);
 assert.equal(v.content_units_hash,pre.expected_content_units_hash);
 assert.equal(v.document_except_target_restored_md5,pre.expected_document_md5);
 assert.equal(v.working_map_count,pre.expected_working_map_count);
 assert.equal(v.new_versions.length,plan.expected_new_versions);
 assert.equal(v.new_lineages.length,plan.expected_lineage_edges);
 assert.equal(v.content_units_count,pre.expected_content_units_count);
 for(const key of ['state','is_canonical','is_current_release','is_primary_working','locked_at','locked_by','snapshot_kind'])assert.deepEqual(v.working_snapshot[key],pre.expected_snapshot[key]);
 const selected=new Set(plan.plan.map(q=>q.unit_id));
 for(const old of pre.expected_map){
  if(selected.has(old.unit_id))continue;
  const now=v.working_blocks.find(o=>o.map.unit_id===old.unit_id).map;
  assert.deepEqual(now,{...old,is_included:false,position:100000+old.position});
 }
 for(const o of pre.old_blocks)assert.deepEqual(v.old_target_versions.find(x=>x.id===o.version.id),o.version);
 active.forEach((o,i)=>{
  const q=plan.plan[i],rp=v.reader_scene.paragraphs[i];
  assert.equal(o.map.position,i+1);assert.equal(o.map.unit_id,q.unit_id);
  assert.equal(rp.id,q.unit_id);assert.equal(rp.revisionVersionId,o.version.id);
  if(q.reuse)assert.equal(o.version.id,q.previous_version_id);
  else {assert.equal(o.version.base_version_id,q.previous_version_id);
   const edges=v.new_lineages.filter(l=>l.child_version_id===o.version.id).sort((a,b)=>a.sequence_no-b.sequence_no);
   assert.deepEqual(edges.map(e=>e.parent_version_id),q.parent_version_ids);
   assert.equal(o.version.body_hash,sha(q.body));
  }
 });
 Object.assign(result,{post_commit:'PASS',workingEqualsApproved:true,readerEqualsApproved:true,historyEqualsOld:true,backupEqualsOld:true,outsideSceneUnchanged:true,versionLinksVerified:true});
}
console.log(JSON.stringify(result,null,2));
