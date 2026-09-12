const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const dir = __dirname;
const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8');
const json = (name) => JSON.parse(read(name));
const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const bytes = (s) => Buffer.byteLength(s, 'utf8');
const tokens = (s) => s.trim() ? s.trim().split(/\s+/u).length : 0;
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const approved = read('approved.md');
const checks = json('approved-block-checks.json');
const pre = json('preflight-summary.json');
const fp = json('preflight-fingerprints.json');
const readerPre = json('preflight-reader-scene.json');
const planDoc = json('plan.json');
const review = json('mapping-review.json');
const plan = planDoc.plan;
const oldRows = [
  'preflight-active-001-200.json',
  'preflight-active-201-400.json',
  'preflight-active-401-600.json',
  'preflight-active-601-800.json',
  'preflight-active-801-942.json',
].flatMap(json);

assert(!approved.startsWith('\uFEFF'), 'approved body contains BOM');
assert(!approved.includes('\r'), 'approved body contains CR');
assert(approved.endsWith('\n') && !approved.endsWith('\n\n'), 'approved final LF boundary invalid');
const blocks = approved.slice(0, -1).split('\n\n');
assert(blocks.length === 233, 'approved block count');
assert(bytes(approved) === 22894, 'approved byte count');
assert(sha256(approved) === 'e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8', 'approved sha256');
assert(tokens(approved) === 3406, 'approved token count');
assert(JSON.stringify(checks.formula_positions) === JSON.stringify([12,14,16,18,26,118,120,122]), 'formula positions');
assert(checks.prose_words === 3361 && checks.formula_tokens === 45 && checks.all_whitespace_tokens === 3406, 'approved token statistics');
assert(checks.block_checks.length === blocks.length, 'block check count');
for (let i = 0; i < blocks.length; i++) {
  const c = checks.block_checks[i];
  assert(c.position === i + 1, `block ${i + 1} position`);
  assert(c.tokens === tokens(blocks[i]), `block ${i + 1} tokens`);
  assert(c.bytes === bytes(blocks[i]), `block ${i + 1} bytes`);
  assert(c.sha256 === sha256(blocks[i]), `block ${i + 1} sha256`);
}

assert(oldRows.length === 942, 'preflight row count');
oldRows.sort((a,b) => a.map.position - b.map.position);
assert(oldRows.every((r,i) => r.map.position === i + 1 && r.map.is_included), 'preflight position/inclusion');
assert(oldRows.every(r => r.map.paragraph_version_id === r.version.id && r.map.unit_id === r.version.paragraph_unit_id), 'preflight map/version links');
assert(oldRows.every(r => r.version.word_count === tokens(r.version.body_markdown)), 'preflight individual word counts');
const oldBody = oldRows.map(r => r.version.body_markdown).join('\n\n') + '\n';
assert(bytes(oldBody) === 29908 && tokens(oldBody) === 4277, 'preflight body stats');
assert(sha256(oldBody) === '11047e39eee7f186b95b7739faf1dd3257f426e854bd30db41a945e7777cf9e0', 'preflight body hash');

const rp = readerPre.scene;
const readerOldBody = rp.paragraphs.map(p => p.versions[p.activeVersion].content).join('\n\n') + '\n';
assert(readerOldBody === oldBody, 'preflight working/Reader body equality');
assert(rp.id === '7b33b295' && rp.title === '[Scene 3: Test Forty-Two]', 'Reader identity');

assert(plan.length === 233, 'plan count');
assert(plan.every((q,i) => q.position === i + 1 && q.body === blocks[i]), 'plan approved body/positions');
assert(new Set(plan.map(q => q.unit_id)).size === 233, 'plan unit uniqueness');
const oldByUnit = new Map(oldRows.map(r => [r.map.unit_id, r]));
const oldVersionIds = new Set(oldRows.map(r => r.version.id));
let reuse = 0, created = 0, lineage = 0, reuseTokens = 0, newTokens = 0;
for (const q of plan) {
  const old = oldByUnit.get(q.unit_id);
  assert(old, `plan unit missing at ${q.position}`);
  assert(old.version.id === q.previous_version_id, `previous Version mismatch at ${q.position}`);
  if (q.reuse) {
    reuse++;
    assert(q.parent_version_ids.length === 0, `reuse parents at ${q.position}`);
    assert(old.version.body_markdown === q.body, `reuse body at ${q.position}`);
    assert(old.version.word_count === tokens(q.body), `reuse wc at ${q.position}`);
    reuseTokens += tokens(q.body);
  } else {
    created++;
    assert(['rewrite','merge'].includes(q.change_type), `change type at ${q.position}`);
    assert(q.parent_version_ids.length >= 1 && q.parent_version_ids[0] === q.previous_version_id, `base/parent order at ${q.position}`);
    assert(q.parent_version_ids.every(id => oldVersionIds.has(id)), `parent outside target at ${q.position}`);
    lineage += q.parent_version_ids.length;
    newTokens += tokens(q.body);
  }
}
assert(reuse === 64 && created === 169 && lineage === 587, 'plan aggregate counts');
assert(reuseTokens === 276 && newTokens === 3130 && reuseTokens + newTokens === 3406, 'plan token sums');
assert(planDoc.expected_reused_versions === 64 && planDoc.expected_new_versions === 169 && planDoc.expected_lineage_edges === 587 && planDoc.expected_excluded_maps === 709, 'plan declared counts');
assert(planDoc.expected_sha256 === sha256(approved), 'plan declared hash');
assert(review.status === 'PASS' && review.initial_plan_adjustments === 0, 'mapping review status');
assert(review.word_count_checks.all_942_current_versions_individually_correct && review.word_count_checks.all_64_reused_versions_individually_correct, 'mapping review word counts');

const applySql = read('apply.sql');
const trialSql = read('trial.sql');
const extractPayload = (sql) => {
  const m = sql.match(/\$approved_payload\$([\s\S]*?)\$approved_payload\$::jsonb/);
  assert(m, 'SQL payload delimiter');
  return JSON.parse(m[1]);
};
const payload = extractPayload(applySql);
const trialPayload = extractPayload(trialSql);
assert(JSON.stringify(payload) === JSON.stringify(trialPayload), 'apply/trial payload mismatch');
assert(payload.approved === approved, 'SQL approved body');
assert(JSON.stringify(payload.checks) === JSON.stringify(checks.block_checks), 'SQL block checks');
assert(JSON.stringify(payload.plan) === JSON.stringify(plan), 'SQL plan');
assert(JSON.stringify(payload.pre) === JSON.stringify(pre), 'SQL preflight payload');
assert(JSON.stringify(payload.fingerprints) === JSON.stringify(fp), 'SQL fingerprint payload');
assert(JSON.stringify(payload.reader_pre) === JSON.stringify(readerPre), 'SQL Reader preimage payload');
assert(applySql.endsWith('COMMIT;\n') && trialSql.endsWith('ROLLBACK;\n'), 'transaction endings');
assert(applySql.slice(0,-'COMMIT;\n'.length) === trialSql.slice(0,-'ROLLBACK;\n'.length), 'trial/apply differ beyond terminator');
assert(applySql.includes("'[[:space:]]+'"), 'safe token regexp absent');
assert(!applySql.includes("E'\\\\s+'") && !applySql.includes("E'\\s+'"), 'unsafe token regexp present');
assert(!applySql.includes('A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01') || applySql.includes("change_note LIKE '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'"), 'C01 referenced outside read-only precondition');
assert(applySql.includes("WHERE id='quantum-vibration-novel-en-act-5'"), 'English Reader target missing');
assert(!applySql.includes("UPDATE public.paragraph_versions SET") && !applySql.includes("DELETE FROM public.paragraph_versions"), 'existing Version mutation');
assert(!applySql.includes("DELETE FROM public.paragraph_version_lineage") && !applySql.includes("UPDATE public.paragraph_version_lineage"), 'existing lineage mutation');

assert(pre.snapshot.word_count === 201892 && pre.snapshot_aggregate.stored_sum === 201892, 'fresh snapshot prevalue');
assert(pre.outside_target.stored_sum === 197615 && pre.outside_target.raw_sum === 197661, 'fresh outside prevalues');
assert(pre.outside_target.stored_sum + 3406 === 201021, 'expected stored aggregate');
assert(pre.outside_target.raw_sum + 3406 === 201067, 'expected raw aggregate');
assert(fp.outside_mismatch_count === 7 && fp.outside_mismatch_delta === 46, 'outside residual precondition');

const result = {
  status: 'PASS',
  approved: { blocks: blocks.length, formula_positions: checks.formula_positions, bytes: bytes(approved), sha256: sha256(approved), all_whitespace_tokens: tokens(approved), prose_words: checks.prose_words },
  preimage: { blocks: oldRows.length, bytes: bytes(oldBody), sha256: sha256(oldBody), all_whitespace_tokens: tokens(oldBody), all_version_word_counts_correct: true },
  plan: { reused_versions: reuse, new_versions: created, lineage_edges: lineage, excluded_preserved_maps: 709, reused_token_sum: reuseTokens, new_token_sum: newTokens },
  sql: { apply_bytes: bytes(applySql), trial_bytes: bytes(trialSql), payload_bytes: bytes(JSON.stringify(payload)), apply_trial_only_terminator_diff: true, safe_space_regex: true },
  aggregates: { snapshot_pre_stored: pre.snapshot.word_count, target_pre_stored: 4277, target_post_expected: 3406, outside_stored_unchanged: 197615, snapshot_post_expected_stored: 201021, outside_raw_unchanged: 197661, snapshot_post_expected_raw: 201067, outside_mismatch_count_unchanged: 7, outside_delta_unchanged: 46 },
};
console.log(JSON.stringify(result, null, 2));
