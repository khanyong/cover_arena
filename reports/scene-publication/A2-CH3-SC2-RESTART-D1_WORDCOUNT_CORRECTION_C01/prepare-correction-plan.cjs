const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const here = __dirname;
const ranges = ['001-045', '046-090', '091-135', '136-180', '181-230'];
const rows = ranges.flatMap((r) => JSON.parse(fs.readFileSync(path.join(here, `preflight-active-${r}.json`), 'utf8')));
const approvedPath = path.join(here, '..', 'A2-CH3-SC2-RESTART-D1', 'approved.md');
const approved = fs.readFileSync(approvedPath, 'utf8');
const approvedBlocks = approved.endsWith('\n') ? approved.slice(0, -1).split('\n\n') : approved.split('\n\n');
const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(rows.length === 230, `expected 230 rows, got ${rows.length}`);
assert(approvedBlocks.length === 230, `expected 230 approved blocks, got ${approvedBlocks.length}`);
assert(sha256(approved) === '759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77', 'approved body SHA mismatch');

for (let i = 0; i < rows.length; i += 1) {
  const r = rows[i];
  assert(r.position === i + 1, `position mismatch at ${i + 1}`);
  assert(r.is_included === true, `inactive row in active plan at ${r.position}`);
  assert(r.unit_id === r.reader_paragraph_id, `Reader paragraph ID mismatch at ${r.position}`);
  assert(r.old_version_id === r.reader_revision_version_id, `Reader Version mismatch at ${r.position}`);
  assert(r.body_sha256 === r.reader_body_sha256, `Reader body mismatch at ${r.position}`);
  assert(r.body_sha256 === sha256(approvedBlocks[i]), `H02 body mismatch at ${r.position}`);
}

const errors = rows.filter((r) => r.old_word_count !== r.correct_word_count);
const stable = rows.filter((r) => r.old_word_count === r.correct_word_count);
const d1 = rows.filter((r) => (r.change_note || '').includes('A2-CH3-SC2-RESTART-D1'));
const d1Correct = d1.filter((r) => r.old_word_count === r.correct_word_count);

assert(errors.length === 142, `expected 142 errors, got ${errors.length}`);
assert(stable.length === 88, `expected 88 stable, got ${stable.length}`);
assert(d1.length === 147, `expected 147 D1 rows, got ${d1.length}`);
assert(d1Correct.length === 5, `expected 5 correct D1 rows, got ${d1Correct.length}`);
assert(errors.every((r) => (r.change_note || '').includes('A2-CH3-SC2-RESTART-D1')), 'error outside D1 set');

const sum = (xs, key) => xs.reduce((n, x) => n + x[key], 0);
assert(sum(errors, 'old_word_count') === 952, 'error stored sum mismatch');
assert(sum(errors, 'correct_word_count') === 2844, 'error corrected sum mismatch');
assert(sum(d1Correct, 'old_word_count') === 13, 'S5 mismatch');

const correctionRows = errors.map((r) => ({
  position: r.position,
  unit_id: r.unit_id,
  mapping_key: `66cda81f-6a3a-4c8b-a226-c7169ffd2710:${r.unit_id}`,
  old_version_id: r.old_version_id,
  old_base_version_id: r.old_base_version_id,
  old_version_no: r.version_no,
  old_word_count: r.old_word_count,
  correct_word_count: r.correct_word_count,
  delta: r.correct_word_count - r.old_word_count,
  body_hash: r.body_hash,
  body_sha256: r.body_sha256,
  reader_paragraph_id: r.reader_paragraph_id,
  reader_revision_version_id: r.reader_revision_version_id,
  reader_revision_version_path: `{chapters,2,scenes,1,paragraphs,${r.position - 1},revisionVersionId}`,
  new_version_id: null,
  new_base_version_id: r.old_version_id,
  new_change_type: 'calibration',
  new_lineage_relation_type: 'rewritten_from',
  correction_reason: 'A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01 | same-body word_count metadata correction'
}));

const stableRows = stable.map((r) => ({
  position: r.position,
  unit_id: r.unit_id,
  version_id: r.old_version_id,
  word_count: r.old_word_count,
  body_hash: r.body_hash,
  body_sha256: r.body_sha256,
  reader_paragraph_id: r.reader_paragraph_id,
  reader_revision_version_id: r.reader_revision_version_id,
  invariant: true
}));

const result = {
  correction_id: 'A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01',
  manuscript_id: 'A2-CH3-SC2-RESTART-D1',
  manuscript_sha256: sha256(approved),
  generated_at: new Date().toISOString(),
  source_queries: ranges.map((r) => `preflight-active-${r}.json`),
  summary: {
    active_rows: rows.length,
    erroneous_rows: errors.length,
    stable_rows: stable.length,
    original_d1_rows: d1.length,
    original_d1_correct_rows: d1Correct.length,
    S5_correct_d1_stored_sum: sum(d1Correct, 'old_word_count'),
    error_stored_before: sum(errors, 'old_word_count'),
    error_correct_after: sum(errors, 'correct_word_count'),
    correction_delta: sum(errors, 'correct_word_count') - sum(errors, 'old_word_count'),
    target_stored_before: sum(rows, 'old_word_count'),
    target_stored_after: sum(rows, 'correct_word_count'),
    expected_snapshot_before_if_preconditions_hold: 200000,
    expected_snapshot_after_computed_not_hardcoded: 201892,
    expected_manifest_unchanged: 'd86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f'
  },
  correction_rows: correctionRows,
  stable_rows: stableRows
};

fs.writeFileSync(path.join(here, 'correction-plan.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result.summary, null, 2));
