const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const here = __dirname;
const readJson = (n) => JSON.parse(fs.readFileSync(path.join(here, n), 'utf8'));
const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const shaFile = (n) => crypto.createHash('sha256').update(fs.readFileSync(path.join(here, n))).digest('hex');
const assert = (v, m) => { if (!v) throw new Error(m); };
const plan = readJson('correction-plan.json');
const summary = readJson('preflight-summary.json');
const readerPre = readJson('reader-preimage.json');
const approved = fs.readFileSync(path.join(here, '..', 'A2-CH3-SC2-RESTART-D1', 'approved.md'), 'utf8');
const blocks = approved.slice(0, -1).split('\n\n');
const trial = fs.readFileSync(path.join(here, 'trial.sql'), 'utf8');
const apply = fs.readFileSync(path.join(here, 'apply-correction.sql'), 'utf8');
const active = ['001-045','046-090','091-135','136-180','181-230'].flatMap((r) => readJson(`preflight-active-${r}.json`));
const excluded = ['001-200','201-400','401-585'].flatMap((r) => readJson(`preflight-excluded-${r}.json`));

assert(shaFile('source-approval.txt') === '5681ffe2daec2d4c6edc391d34e33a247689ca3275e096a04fa13ebfd19ac55a', 'C01 file hash');
assert(sha256(approved) === '759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77', 'H02 manuscript hash');
assert(Buffer.byteLength(approved) === 21404 && blocks.length === 230, 'H02 shape');
assert(active.length === 230 && excluded.length === 585, 'preflight row counts');
assert(new Set(active.map((x) => x.unit_id)).size === 230, 'active duplicate unit');
assert(new Set(excluded.map((x) => x.unit_id)).size === 585, 'excluded duplicate unit');
assert(excluded.every((x) => x.is_included === false), 'excluded flag');

for (const r of active) {
  const body = blocks[r.position - 1];
  const independentCount = body.trim() === '' ? 0 : body.trim().split(/\s+/u).length;
  assert(sha256(body) === r.body_sha256, `working/H02 SHA at ${r.position}`);
  assert(r.body_sha256 === r.reader_body_sha256, `Reader SHA at ${r.position}`);
  assert(independentCount === r.correct_word_count, `independent word count at ${r.position}`);
  assert(r.unit_id === r.reader_paragraph_id && r.old_version_id === r.reader_revision_version_id, `link at ${r.position}`);
}

const errors = active.filter((x) => x.old_word_count !== x.correct_word_count);
const stable = active.filter((x) => x.old_word_count === x.correct_word_count);
const sum = (xs, k) => xs.reduce((n, x) => n + x[k], 0);
assert(errors.length === 142 && stable.length === 88, '142/88 split');
assert(sum(errors, 'old_word_count') === 952 && sum(errors, 'correct_word_count') === 2844, 'error sums');
assert(plan.correction_rows.length === 142 && plan.stable_rows.length === 88, 'plan split');
assert(plan.correction_rows.every((x, i) => x.old_version_id === errors[i].old_version_id && x.new_base_version_id === errors[i].old_version_id), 'plan predecessor links');

const rp = readerPre.scene.paragraphs;
const readerBody = `${rp.map((x) => x.versions[x.activeVersion].content).join('\n\n')}\n`;
assert(sha256(readerBody) === sha256(approved), 'Reader preimage body');
assert(rp.length === 230 && rp.every((x, i) => x.id === active[i].unit_id && x.revisionVersionId === active[i].old_version_id), 'Reader preimage links');
assert(summary.target_summary.mismatches === 142 && summary.target_summary.stored_sum === 1291 && summary.target_summary.correct_sum === 3183, 'remote summary');
assert(summary.outside_stored === 198709 && summary.outside_correct === 198755, 'outside contribution');

const normalizeEnd = (s) => s.replace(/(?:ROLLBACK|COMMIT);\n$/u, 'END;\n');
assert(normalizeEnd(trial) === normalizeEnd(apply), 'trial/apply structural identity');
assert(trial.endsWith('ROLLBACK;\n') && apply.endsWith('COMMIT;\n'), 'transaction terminators');
assert(!/UPDATE\s+public\.paragraph_versions/iu.test(apply), 'existing Version UPDATE forbidden');
assert(!/DELETE\s+FROM\s+public\.paragraph_versions/iu.test(apply), 'Version DELETE forbidden');
assert(!/DISABLE\s+TRIGGER|ALTER\s+TABLE|CREATE\s+(?:TABLE|TYPE|FUNCTION|TRIGGER)/iu.test(apply), 'schema/trigger mutation forbidden');
assert(apply.includes("'[[:space:]]+'") && !apply.includes("E'\\s+'"), 'unambiguous whitespace regex');
assert(!apply.includes('UPDATE public.revision_content_map SET is_included') && !apply.includes('position=100000+position'), 'mapping membership/order mutation forbidden');
assert(apply.includes("change_type,change_note,word_count") && apply.includes("'calibration'") && apply.includes("'rewritten_from'"), 'calibration lineage path');
assert(apply.includes("SET paragraph_version_id=vid") && apply.includes("revisionVersionId"), 'authorized link updates');

const result = {
  verified_at: new Date().toISOString(),
  status: 'PASS',
  checks: {
    c01_approval_hash: true,
    h02_body_hash_bytes_blocks: true,
    independent_per_block_word_counts: true,
    working_reader_h02_per_block_hashes: true,
    exact_error_set_142: true,
    stable_set_88: true,
    excluded_set_585: true,
    S5: plan.summary.S5_correct_d1_stored_sum,
    error_stored_before: sum(errors, 'old_word_count'),
    error_correct_after: sum(errors, 'correct_word_count'),
    correction_delta: sum(errors, 'correct_word_count') - sum(errors, 'old_word_count'),
    trial_apply_same_except_terminator: true,
    no_old_version_update_delete: true,
    no_schema_or_trigger_changes: true,
    whitespace_pattern: '[[:space:]]+',
    change_type: 'calibration',
    lineage_relation_type: 'rewritten_from'
  }
};
fs.writeFileSync(path.join(here, 'local-precommit-verification.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
