// Read-only evidence verifier. Never executes SQL or changes the DB.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const dir=__dirname,read=n=>fs.readFileSync(path.join(dir,n)),json=n=>JSON.parse(read(n));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const source=read('source-handoff.txt'),approved=read('approved.md');
const body=source.toString('utf8').match(/^BEGIN MANUSCRIPT\n([\s\S]*?)^END MANUSCRIPT/m)[1];
const expected='732b333cce7554d36188ddb85c83a0cf3918d78710196b3e4b6d3d21778eaf57';
assert.equal(sha(approved),expected);assert.equal(approved.length,28100);assert.equal(body,approved.toString());
const blocks=body.slice(0,-1).split('\n\n');assert.equal(blocks.length,360);assert.equal(body.trim().split(/\s+/).length,4376);assert.equal(blocks.filter(x=>x==='↓').length,4);assert(!body.includes('\r'));assert(!body.includes('\\n'));assert(body.endsWith('\n')&&!body.endsWith('\n\n'));
const p=json('preflight.json'),pl=json('plan.json'),db=json('db-readback.json'),v=db.verification,c=db.commit;
const payload=JSON.parse(read('apply.sql').toString().match(/p jsonb := \$payload\$([\s\S]*?)\$payload\$::jsonb;/)[1]);
assert.deepEqual(payload.plan,pl.plan);assert.equal(payload.approved,body);
for(const[k,val]of Object.entries(p))assert.deepEqual(payload[k],val);
const inc=v.working_blocks.filter(x=>x.map.is_included).sort((a,b)=>a.map.position-b.map.position);
assert.equal(inc.length,360);assert.equal(v.reader_scene.paragraphs.length,360);
const working=inc.map(x=>x.version.body_markdown).join('\n\n')+'\n';
const reader=v.reader_scene.paragraphs.map(x=>x.versions[x.activeVersion].content).join('\n\n')+'\n';
assert.equal(working,body);assert.equal(reader,body);
assert.equal(read('db-working-readback.md').toString(),body);assert.equal(read('db-reader-readback.md').toString(),body);
assert.equal(new Set(pl.plan.map(x=>x.unit_id)).size,360);
for(let i=0;i<360;i++){
 const q=pl.plan[i],actual=inc[i],r=v.reader_scene.paragraphs[i];
 assert.equal(q.position,i+1);assert.equal(actual.map.position,i+1);assert.equal(actual.map.unit_id,q.unit_id);assert.equal(actual.version.body_markdown,q.body);assert.equal(q.body,blocks[i]);
 assert.equal(r.id,q.unit_id);assert.equal(r.revisionVersionId,actual.version.id);assert.equal(r.activeVersion,'A0-CH2-SC2-RESTART-D3');
 assert(p.old_blocks.some(x=>x.map.unit_id===q.unit_id&&x.version.id===q.previous_version_id));
 if(q.reuse){assert.equal(actual.version.id,q.previous_version_id);assert.equal(actual.version.body_markdown,p.old_blocks.find(x=>x.version.id===q.previous_version_id).version.body_markdown);}
 else {
  assert.equal(actual.version.base_version_id,q.previous_version_id);assert.equal(actual.version.change_type,q.change_type);assert.equal(actual.version.body_hash,sha(Buffer.from(q.body)));
  const edges=v.new_lineages.filter(x=>x.child_version_id===actual.version.id).sort((a,b)=>a.sequence_no-b.sequence_no);
  assert.deepEqual(edges.map(x=>x.parent_version_id),q.parent_version_ids);
  edges.forEach((e,j)=>{assert.equal(e.sequence_no,j+1);assert.equal(e.relation_type,q.change_type==='merge'?'merged_from':'rewritten_from');assert(p.old_blocks.some(x=>x.version.id===e.parent_version_id));});
 }
}
for(const old of p.old_blocks)assert.deepEqual(v.old_target_versions.find(x=>x.id===old.version.id),old.version);
assert.deepEqual(v.backup_target_map,p.expected_map.map(({snapshot_id,...rest})=>rest));
assert.deepEqual(v.reader_scene.publicationHistory.at(-1).scene,p.expected_scene);
for(const[k,val]of Object.entries(p.expected_scene))if(!['paragraphs','publication','publicationHistory'].includes(k))assert.deepEqual(v.reader_scene[k],val);
for(const b of v.working_blocks.filter(x=>!x.map.is_included)){
 const old=p.expected_map.find(x=>x.unit_id===b.map.unit_id);assert.deepEqual(b.map,{...old,is_included:false,position:100000+old.position});
}
assert.equal(v.new_versions.length,217);assert.equal(v.new_lineages.length,461);assert.equal(pl.expected_reused_versions,143);assert.equal(v.working_blocks.filter(x=>!x.map.is_included).length,535);
assert.equal(v.backup_snapshot.state,'locked');assert.equal(v.backup_map_count,45647);assert.equal(v.working_map_count,45647);assert.equal(v.backup_map_hash,c.previous_map_copy_md5);
assert.equal(v.outside_working_map_hash,p.expected_outside_working_map_hash);assert.equal(v.other_documents_hash,p.expected_other_documents_hash);assert.equal(v.content_units_hash,p.expected_content_units_hash);assert.equal(v.content_units_count,p.expected_content_units_count);
for(const field of ['is_canonical','is_current_release','is_primary_working','state'])assert.equal(v.working_snapshot[field],p.expected_snapshot[field]);
const scope=json('post-commit-scope-check.json');assert.equal(scope.outside_target_restored_document_md5,p.expected_document_md5);assert.equal(scope.reader_version_mapping_mismatches,0);
const comp=json('source-comparison.json');assert.equal(comp.unexplainedDifferences,0);assert.equal(comp.differences.length,17);
for(const d of comp.differences)assert.equal(comp.canonBaseVersions.find(x=>x.id===d.base_version_id).body_markdown,d.reader);
assert.equal(json('rollback-check.json').allPreflightFieldsUnchanged,true);
console.log(JSON.stringify({result:'PASS',sha256:expected,blocks:360,bytes:28100,words:4376,arrows:4,workingEqualsApproved:true,readerEqualsApproved:true,backupAndHistoryPreserved:true,outsideScenePreserved:true,readerVersionMismatches:0,newVersions:217,reusedVersions:143,lineageEdges:461,excludedMaps:535,userLocalhostReview:'PENDING'},null,2));
