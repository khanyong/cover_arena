const fs=require('fs');
const crypto=require('crypto');
const path=require('path');
const dir=__dirname;
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const json=n=>JSON.parse(read(n));
const sha=s=>crypto.createHash('sha256').update(s,'utf8').digest('hex');
const bytes=s=>Buffer.byteLength(s,'utf8');
const tokens=s=>s.trim()?s.trim().split(/\s+/u).length:0;
const assert=(x,m)=>{if(!x)throw new Error(m)};

const approved=read('approved.md');
const checks=json('approved-block-checks.json');
const plan=json('plan.json').plan;
const pre=json('preflight-summary.json');
const summary=json('readback.json');
const scope=json('scope-readback.json');
const rows=['readback-active-001-060.json','readback-active-061-120.json','readback-active-121-180.json','readback-active-181-233.json'].flatMap(json).sort((a,b)=>a.position-b.position);
const blocks=approved.slice(0,-1).split('\n\n');

assert(rows.length===233,'active row count');
assert(rows.every((r,i)=>r.position===i+1),'positions');
assert(new Set(rows.map(r=>r.map.unit_id)).size===233,'unique maps');
assert(new Set(rows.map(r=>r.version.id)).size===233,'unique active Versions');
let newCount=0,reused=0,edges=0,newTokenSum=0,reuseTokenSum=0;
for(let i=0;i<rows.length;i++){
  const r=rows[i],q=plan[i],c=checks.block_checks[i];
  assert(r.version.body_markdown===blocks[i]&&q.body===blocks[i],'body '+(i+1));
  assert(r.map.unit_id===q.unit_id&&r.version.paragraph_unit_id===q.unit_id,'unit '+(i+1));
  assert(r.map.paragraph_version_id===r.version.id&&r.map.position===i+1&&r.map.is_included,'map '+(i+1));
  assert(r.actual_tokens===c.tokens&&r.version.word_count===c.tokens&&tokens(r.version.body_markdown)===c.tokens,'tokens '+(i+1));
  assert(r.bytes===c.bytes&&r.sha256===c.sha256,'block fingerprint '+(i+1));
  assert(r.reader.id===q.unit_id&&r.reader.revisionVersionId===r.version.id&&r.reader.content===r.version.body_markdown,'Reader link '+(i+1));
  assert(r.reader.activeVersion==='A2-CH3-SC3-RESTART-D1','Reader activeVersion '+(i+1));
  if(q.reuse){
    reused++;
    assert(!r.is_new&&r.version.id===q.previous_version_id&&r.lineage.length===0,'reuse '+(i+1));
    reuseTokenSum+=r.version.word_count;
  }else{
    newCount++;
    assert(r.is_new&&r.version.id!==q.previous_version_id,'new Version '+(i+1));
    assert(r.version.base_version_id===q.previous_version_id&&r.version.change_type===q.change_type,'new base/type '+(i+1));
    assert(r.lineage.length===q.parent_version_ids.length,'lineage count '+(i+1));
    for(let j=0;j<r.lineage.length;j++){
      const l=r.lineage[j];
      assert(l.child_version_id===r.version.id&&l.parent_version_id===q.parent_version_ids[j]&&l.sequence_no===j+1,'lineage edge '+(i+1)+'/'+(j+1));
      assert(l.relation_type===(q.change_type==='merge'?'merged_from':'rewritten_from'),'lineage type '+(i+1));
    }
    edges+=r.lineage.length;
    newTokenSum+=r.version.word_count;
  }
}
const working=rows.map(r=>r.version.body_markdown).join('\n\n')+'\n';
const reader=rows.map(r=>r.reader.content).join('\n\n')+'\n';
assert(working===approved&&reader===approved,'full manuscript equality');
assert(sha(working)==='e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8'&&bytes(working)===22894&&tokens(working)===3406,'full body stats');
assert(newCount===169&&reused===64&&edges===587&&newTokenSum===3130&&reuseTokenSum===276,'active plan totals');
assert(summary.status==='PASS'&&summary.target_aggregate.token_mismatches===0,'readback summary');
assert(summary.body.working_sha256===sha(approved)&&summary.body.reader_sha256===sha(approved),'summary hashes');
assert(summary.target_aggregate.stored_sum===3406&&summary.target_aggregate.raw_sum===3406,'target aggregates');
assert(summary.snapshot.word_count===201021&&summary.snapshot_aggregate.stored_sum===201021,'snapshot stored aggregate');
assert(summary.snapshot_aggregate.raw_sum===201067,'snapshot raw aggregate');
assert(summary.outside_aggregate.stored_sum===pre.outside_target.stored_sum&&summary.outside_aggregate.raw_sum===pre.outside_target.raw_sum,'outside aggregates');
assert(summary.outside_aggregate.mismatch_count===7&&summary.outside_aggregate.mismatch_delta===46,'outside residual');
assert(summary.snapshot.manifest_hash===summary.manifest_recalculated,'manifest');
assert(summary.preservation.checkpoint_map_normalized_hash===pre.fingerprints.working_map_hash,'checkpoint maps');
assert(summary.preservation.checkpoint_target_map_normalized_hash===pre.fingerprints.target_map_hash,'checkpoint target maps');
assert(summary.preservation.old_target_versions_hash==='83b3f3d26b7f888ae6a0abf8658e7248','old Versions');
assert(summary.preservation.reader_preserved_scene_md5==='ba751d09e278fc87f0205de568b6373e','Reader preserved Scene');
assert(summary.preservation.reader_restored_document_md5===pre.document.md5,'Reader restored document');
assert(summary.preservation.reader_unchanged_top_fields===true,'Reader top fields');
assert(summary.preservation.outside_map_hash===pre.fingerprints.outside_map_hash,'outside maps');
assert(summary.preservation.content_units_hash===pre.fingerprints.content_units_hash,'content units');
assert(summary.counts.c01_versions===142&&summary.counts.c01_active_links===142,'C01 preservation');
assert(summary.checkpoint.state==='locked'&&summary.checkpoint.mappings===45647&&summary.checkpoint.word_count===201892,'checkpoint state');
assert(summary.reader.revision_links_match_working&&summary.reader.active_revision_links===233,'Reader connections');
assert(scope.status==='PASS'&&scope.preexisting_lineages_count===pre.counts.lineages&&scope.preexisting_lineages_hash==='65c018741f37588b387457722df127cb','preexisting lineages');
assert(scope.other_documents_hash===pre.fingerprints.other_documents_hash&&scope.other_snapshots_hash===pre.fingerprints.other_snapshots_hash,'other documents/snapshots');
assert(scope.matrices_hash===pre.fingerprints.matrices_hash&&scope.default_reader_target_md5===pre.default_target.md5,'matrices/default Reader');
assert(scope.new_versions_outside_target_units===0&&scope.new_lineage_parents_outside_target===0&&scope.new_content_units===0,'new row scope');

console.log(JSON.stringify({
  status:'PASS',
  workingEqualsApproved:true,
  readerEqualsApproved:true,
  active233WordCountsCorrect:true,
  versionLinksVerified:true,
  checkpointEqualsPreimage:true,
  readerHistoryEqualsOld:true,
  outsideSceneUnchanged:true,
  preexistingLineageUnchanged:true,
  otherDocumentsAndSnapshotsUnchanged:true,
  defaultReaderAndMatricesUnchanged:true,
  c01Unchanged:true,
  aggregatesVerified:true,
  manifestVerified:true,
  approved:{blocks:233,bytes:22894,sha256:sha(approved),tokens:3406,formula_positions:checks.formula_positions},
  versions:{reused:64,created:169,rewrite:64,merge:105,lineage_edges:587,new_token_sum:3130,reused_token_sum:276},
  maps:{included:233,excluded:709,total_working:45647},
  snapshot:{before:201892,after:201021,raw_after:201067,outside_stored:197615,outside_raw:197661,residual_count:7,residual_delta:46,manifest:summary.snapshot.manifest_hash},
  checkpoint_id:summary.checkpoint.id
},null,2));
