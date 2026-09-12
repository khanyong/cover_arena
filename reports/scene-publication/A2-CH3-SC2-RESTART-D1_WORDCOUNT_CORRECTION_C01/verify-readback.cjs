const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const here = __dirname;
const read = (n) => JSON.parse(fs.readFileSync(path.join(here, n), 'utf8'));
const assert = (v, m) => { if (!v) throw new Error(m); };
const ranges = ['001-045','046-090','091-135','136-180','181-230'];
const before = ranges.flatMap((r) => read(`preflight-active-${r}.json`));
const after = ranges.flatMap((r) => read(`readback-active-${r}.json`));
const plan = read('correction-plan.json');
const commit = read('commit.json');
const rb = read('readback.json');
const pre = read('preflight-summary.json');
const fp = read('preflight-fingerprints.json');
const commitByPosition = new Map(commit.changes.map((x) => [x.position, x]));

assert(after.length === 230 && before.length === 230, '230 rows');
const changed = after.filter((x) => x.link_changed);
const stable = after.filter((x) => !x.link_changed);
assert(changed.length === 142 && stable.length === 88, '142/88 link split');
assert(new Set(changed.map((x) => x.new_version_id)).size === 142, 'new Version uniqueness');
assert(commit.changes.length === 142 && commit.status === 'PASS', 'commit result');

for (let i = 0; i < after.length; i += 1) {
  const a = after[i], b = before[i];
  assert(a.position === b.position && a.unit_id === b.unit_id, `position/unit ${i + 1}`);
  assert(a.old_version_id === b.old_version_id, `checkpoint predecessor ${a.position}`);
  assert(a.old_word_count === b.old_word_count, `old word_count ${a.position}`);
  assert(a.correct_word_count === b.correct_word_count && a.new_word_count === b.correct_word_count, `new word_count ${a.position}`);
  assert(a.old_body_hash === b.body_hash && a.new_body_hash === b.body_hash, `body_hash ${a.position}`);
  assert(a.old_body_sha256 === b.body_sha256 && a.new_body_sha256 === b.body_sha256 && a.reader_body_sha256 === b.body_sha256, `body SHA ${a.position}`);
  assert(a.reader_paragraph_id === a.unit_id && a.reader_revision_version_id === a.new_version_id, `Reader link ${a.position}`);
  if (a.link_changed) {
    const c = commitByPosition.get(a.position);
    assert(c && c.unit_id === a.unit_id && c.old_version_id === a.old_version_id && c.new_version_id === a.new_version_id, `commit/readback link ${a.position}`);
    assert(a.new_base_version_id === a.old_version_id, `base Version ${a.position}`);
    assert(a.new_change_type === 'calibration' && a.new_change_note.includes('WORDCOUNT_CORRECTION_C01'), `calibration metadata ${a.position}`);
    assert(a.lineage_parent_version_id === a.old_version_id && a.lineage_relation_type === 'rewritten_from' && a.lineage_sequence_no === 1, `lineage ${a.position}`);
  } else {
    assert(a.new_version_id === a.old_version_id, `stable Version ${a.position}`);
    assert(a.new_base_version_id === b.old_base_version_id, `stable base ${a.position}`);
    assert(a.new_change_type === b.change_type && a.new_change_note === b.change_note, `stable metadata ${a.position}`);
  }
}

assert(rb.snapshot.word_count === 201892 && rb.snapshot_calculated_word_count === 201892, 'snapshot stored/recomputed');
assert(rb.snapshot_calculated_raw_tokens === 201938, 'whole raw tokens');
assert(rb.snapshot.manifest_hash === pre.snapshot.manifest_hash && rb.snapshot_calculated_manifest === pre.snapshot.manifest_hash, 'manifest unchanged');
assert(rb.snapshot.state === 'draft' && rb.snapshot.is_canonical === true && rb.snapshot.is_primary_working === true && rb.snapshot.is_current_release === false, 'snapshot flags');
assert(rb.target_active.rows === 230 && rb.target_active.mismatches === 0 && rb.target_active.stored_sum === 3183 && rb.target_active.correct_sum === 3183, 'target aggregate');
assert(rb.target_active.correction_versions === 142 && rb.target_active.correction_stored === 2844, 'correction aggregate');
assert(rb.target_active.unchanged_d1_correct_rows === 5 && rb.target_active.unchanged_d1_correct_sum === 13 && rb.target_active.reused_rows === 83, 'stable classes');
assert(rb.target_preimage.rows === 230 && rb.target_preimage.mismatches === 142 && rb.target_preimage.stored_sum === 1291 && rb.target_preimage.correct_sum === 3183, 'checkpoint preimage aggregate');
assert(rb.new_versions.count === 142 && rb.new_versions.stored_sum === 2844 && rb.new_versions.correct_sum === 2844, 'new Version sums');
for (const k of ['wrong_word_count','body_or_hash_mismatch','base_mismatch','wrong_change_type','lineage_mismatch']) assert(rb.new_versions[k] === 0, `new Version ${k}`);
assert(rb.new_versions.lineage_count === 142, 'new lineage count');
assert(rb.map_compare.changed === 142 && rb.map_compare.included_changed === 142 && rb.map_compare.excluded_changed === 0 && rb.map_compare.excluded_unchanged === 585, 'map scope');
assert(rb.map_compare.included_unchanged === 89 && rb.map_compare.scene_map_changed === 0, '88 paragraph links plus unchanged scene map');
assert(rb.reader_change_scope.revision_id_changes === 142 && rb.reader_change_scope.other_paragraph_changes === 0 && !rb.reader_change_scope.top_level_nonparagraph_nonhistory_changed, 'Reader allowed paths');
assert(rb.reader_change_scope.prior_history_preserved && rb.reader_change_scope.preimage_md5 === fp.reader_scene_md5 && rb.reader_change_scope.history_count === 2, 'Reader preimage history');
assert(rb.reader_change_scope.last_checkpoint_id === commit.checkpoint_id && rb.reader_change_scope.last_correction_id === plan.correction_id, 'Reader correction audit link');
assert(rb.reader_link_mismatches === 0, 'Reader/working link equality');
assert(rb.working_body.sha256 === plan.manuscript_sha256 && rb.reader_body.sha256 === plan.manuscript_sha256 && rb.working_body.bytes === 21404 && rb.reader_body.bytes === 21404, 'manuscript unchanged');
assert(rb.checkpoint.id === commit.checkpoint_id && rb.checkpoint.state === 'locked' && rb.checkpoint.snapshot_kind === 'audit' && !rb.checkpoint.is_canonical && !rb.checkpoint.is_primary_working && !rb.checkpoint.is_current_release, 'checkpoint metadata');
assert(rb.checkpoint.word_count === 200000 && rb.checkpoint.manifest_hash === pre.snapshot.manifest_hash && rb.checkpoint_map_count === 45647 && rb.checkpoint_normalized_map_hash === pre.whole_map_hash, 'checkpoint contents');
assert(rb.outside_aggregate.stored_sum === 198709 && rb.outside_aggregate.correct_sum === 198755 && rb.outside_aggregate.mismatches === 7, 'outside unresolved 46');
assert(rb.outside_aggregate.included_maps === 33644 && rb.outside_aggregate.join_rows === 33546 && rb.outside_aggregate.included_null_version_id === 98, 'outside join shape');
assert(rb.outside_map_hash === pre.outside_map_hash && rb.other_documents_hash === pre.other_documents_hash && rb.other_snapshots_hash === pre.other_snapshots_hash && rb.units_hash === pre.units_hash && rb.matrices_hash === pre.matrices_hash, 'outside hashes');
assert(rb.original_d1.versions_count === 147 && rb.original_d1.versions_hash === fp.original_d1_versions_hash && rb.original_d1.lineage_count === 514 && rb.original_d1.lineage_hash === fp.original_d1_lineage_hash, 'original D1 immutable history');
assert(rb.versions_count === pre.versions_count + 142 && rb.lineage_count === pre.lineage_count + 142, 'global authorized row deltas');

fs.writeFileSync(path.join(here, 'correction-links-readback.json'), `${JSON.stringify({
  correction_id: plan.correction_id,
  checkpoint_id: commit.checkpoint_id,
  changed_rows: changed,
  stable_rows: stable
}, null, 2)}\n`);

const result = {
  verified_at: new Date().toISOString(),
  status: 'PASS',
  manuscript_unchanged: true,
  correction: {
    changed_links: changed.length,
    stable_links: stable.length,
    excluded_unchanged: rb.map_compare.excluded_unchanged,
    new_versions: rb.new_versions.count,
    new_lineage: rb.new_versions.lineage_count,
    target_word_count_before: rb.target_preimage.stored_sum,
    target_word_count_after: rb.target_active.stored_sum,
    snapshot_word_count_before: rb.checkpoint.word_count,
    snapshot_word_count_after: rb.snapshot.word_count,
    whole_raw_tokens_unchanged: rb.snapshot_calculated_raw_tokens,
    outside_residual_deficit: rb.outside_aggregate.correct_sum - rb.outside_aggregate.stored_sum
  },
  checks: {
    active_230_each_correct: true,
    working_reader_approved_sha256: true,
    old_versions_unchanged: true,
    old_lineage_unchanged: true,
    correction_base_and_lineage: true,
    reader_revision_only_plus_history: true,
    checkpoint_preimage: true,
    snapshot_recalculation: true,
    manifest_unchanged: true,
    outside_scope_unchanged: true
  }
};
fs.writeFileSync(path.join(here, 'local-verification.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
