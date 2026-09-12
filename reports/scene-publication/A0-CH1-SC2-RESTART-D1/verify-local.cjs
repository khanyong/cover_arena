// Read-only validation of the approved manuscript and stored application evidence.
// This script never executes SQL, contacts a service, or writes a file.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const read = (name) => fs.readFileSync(path.join(__dirname, name));
const json = (name) => JSON.parse(read(name).toString('utf8'));
const digest = (value) => crypto.createHash('sha256').update(value).digest('hex');
const same = (actual, expected, label) => assert.ok(isDeepStrictEqual(actual, expected), label);
const active = (paragraph) => paragraph.versions[paragraph.activeVersion].content;
const joinBlocks = (blocks) => blocks.join('\n\n') + '\n';
const sceneId = '9d37d99c-9471-5a3c-9cd0-edf60c36bb24';
const snapshotId = '66cda81f-6a3a-4c8b-a226-c7169ffd2710';
const readerSceneId = '89b8150d';
const version = 'A0-CH1-SC2-RESTART-D1';
const approvedHash = 'acd6b7f1bafa638fc2086f21c0a5d7935f8ab649125b7ca8ce78d2c21b691a66';
const workingHash = '21dc17fb65e63ca0d89c0d37bafe6c94dc7c971d30abe10ccff6e51c1c68ce59';
const readerHash = 'ad7bc0e3183d53b715af256cf4f274ac86653c86ac8811c3d0262c72df950dae';

const approved = read('approved.md');
const text = approved.toString('utf8');
const handoffBytes = read('source-handoff.txt');
assert.equal(digest(handoffBytes), '5d54f90e0584b44bfafbf97be7f636844411e26644ef5d7f0c65b554c10c9bf0');
assert.equal(handoffBytes.length, 23171);
const matches = [...handoffBytes.toString('utf8').matchAll(/^BEGIN MANUSCRIPT\n([\s\S]*?)^END MANUSCRIPT$/gm)];
assert.equal(matches.length, 1);
assert.ok(Buffer.from(matches[0][1], 'utf8').equals(approved), 'Exact handoff manuscript extraction');
assert.equal(digest(approved), approvedHash);
assert.equal(approved.length, 14838);
assert.ok(Buffer.from(text, 'utf8').equals(approved), 'Valid UTF-8 round trip');
assert.ok(!text.startsWith('\uFEFF') && !text.includes('\r'), 'UTF-8 without BOM, LF only');
assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'), 'One final LF');
assert.ok(!text.includes('\\n\\n') && !text.includes('\n\n\n'), 'Exact paragraph separators');
const blocks = text.slice(0, -1).split('\n\n');
assert.equal(blocks.length, 294);
assert.ok(blocks.every((body) => body.length > 0));
assert.equal(blocks.filter((body) => body.startsWith('$$')).length, 0);
assert.equal(text.trim().split(/\s+/).length, 2387);
assert.equal(blocks[0], 'The first warning was a vibration nobody on the street understood.');
assert.equal(blocks.at(-1), 'He had not yet learned what people would do to make a center disappear.');


const specialBlocks = new Map([
  [11, 'EMERGENCY SAFETY ALERT'],
  [12, 'STRUCTURAL INCIDENT — GANGNAM DISTRICT'],
  [13, 'AVOID HELIOS REDEVELOPMENT AREA'],
  [31, 'PARTIAL COLLAPSE AT HELIOS COMPLEX — CASUALTIES FEARED'],
  [103, 'AUTHORITIES INVESTIGATING POSSIBLE EXPLOSIVE RESIDUE AT HELIOS SITE'],
  [189, 'WHAT I KNOW'],
  [190, 'His office says government investigators took Appa before noon, around ten.'],
  [191, 'Helios began to fail at 14:17.'],
  [192, 'Work files were missing and the study had been disturbed before we returned.'],
  [193, 'News reports say officials are investigating possible explosive residue.'],
  [194, "The evening search team seized Appa's Helios records."],
  [195, 'Below it:'],
  [196, 'WHAT I THINK'],
  [197, 'The timing is connected.'],
  [198, 'Appa knew something.'],
  [199, 'The collapse did not look like the failure he described.'],
  [279, '01:47']
]);
for (const [position, expected] of specialBlocks) assert.equal(blocks[position - 1], expected, 'Approved independent status/note/time block ' + position);

const before = json('preflight.json');
const identity = json('identity-preflight.json');
assert.equal(before.unit.id, sceneId);
assert.equal(before.unit.source_path, 'act-3/ch-1/sc-2');
assert.equal(before.unit.title, '[Scene 2: The Collapse]');
assert.equal(before.expected_snapshot.id, snapshotId);
assert.equal(before.expected_snapshot.code, 'B1_v1.1_STRUCT_DRAFT');
assert.equal(before.expected_snapshot.state, 'draft');
assert.equal(before.expected_scene.id, readerSceneId);
assert.equal(before.expected_scene.title, '[Scene 2: The Collapse]');
assert.equal(before.expected_scene.number, 2);
assert.equal(before.prior_checkpoints.length, 0);
assert.equal(before.prior_version_count, 0);
assert.equal(identity.reader_candidates.length, 1);
const candidate = identity.reader_candidates[0];
assert.equal(candidate.document_id, 'quantum-vibration-novel-en-act-3');
assert.equal(candidate.document_title, 'ACT 0: THE BROKEN VARIABLE');
assert.equal(candidate.chapter_index, 0);
assert.equal(candidate.chapter_title, 'Chapter 1: The Architectural Flaw');
assert.equal(candidate.scene_index, 1);
assert.equal(candidate.scene_id, readerSceneId);
same(candidate.paragraphs, before.expected_scene.paragraphs, 'Independent Reader identity preflight');


const boundaries = json('boundaries-preflight.json').boundaries;
assert.equal(boundaries.length, 3);
same(boundaries.map((entry) => [entry.document_id, entry.chapter_index, entry.scene_index, entry.scene_id]), [
  ['quantum-vibration-novel-en-act-3', 0, 0, '836ceb36'],
  ['quantum-vibration-novel-en-act-3', 0, 1, readerSceneId],
  ['quantum-vibration-novel-en-act-3', 1, 0, 'f53f1704']
], 'Exact target and neighboring Reader positions');
assert.equal(boundaries[0].scene_title, '[Scene 1: The Silver Compass]');
assert.equal(boundaries[0].last_content.split('\n\n').at(-1), 'Then refuse to move it.');
assert.equal(boundaries[2].scene_title, '[Scene 1: The Raid]');
assert.equal(boundaries[2].first_content.split('\n\n')[0], 'By 05:12, the apartment no longer looked inhabited.');
// The existing Reader has a duplicated Chapter 1 title for The Raid.
// This known metadata discrepancy is recorded, not corrected by this operation.
assert.equal(boundaries[2].chapter_title, 'Chapter 1: The Architectural Flaw');

assert.equal(before.old_blocks.length, 615);
same(before.old_blocks.map((entry) => entry.map), before.expected_map, 'Complete preflight mapping');
const oldByUnit = new Map(before.old_blocks.map((entry) => [entry.map.unit_id, entry]));
const oldByVersion = new Map(before.old_blocks.map((entry) => [entry.version.id, entry]));
assert.equal(oldByUnit.size, 615);
before.old_blocks.forEach((entry, index) => {
  assert.equal(entry.map.position, index + 1);
  assert.equal(entry.map.parent_unit_id, sceneId);
  assert.equal(entry.map.snapshot_id, snapshotId);
  assert.equal(entry.map.is_included, true);
  assert.equal(entry.map.paragraph_version_id, entry.version.id);
  assert.equal(entry.version.paragraph_unit_id, entry.map.unit_id);
});
const oldBodies = before.old_blocks.map((entry) => entry.version.body_markdown);
const workingBefore = joinBlocks(oldBodies);
assert.equal(digest(workingBefore), workingHash);
assert.equal(Buffer.byteLength(workingBefore), 19178);
assert.equal(before.expected_scene.paragraphs.length, 1);
assert.equal(before.expected_scene.paragraphs[0].activeVersion, 'v_en');
assert.equal(before.expected_scene.paragraphs[0].id, 'c6ed77ea');
const readerBefore = active(before.expected_scene.paragraphs[0]) + '\n';
assert.equal(digest(readerBefore), readerHash);
assert.equal(Buffer.byteLength(readerBefore), 19177);
const readerBodies = readerBefore.slice(0, -1).split('\n\n');
assert.equal(readerBodies.length, 615);
const differences = oldBodies.flatMap((body, index) => body === readerBodies[index] ? [] : [index + 1]);
same(differences, [330], 'Only the previously recorded Canon difference');
assert.equal(readerBodies[329], '"Mrs. Yoo Seo-yeon?"');
assert.equal(oldBodies[329], '"Mrs. Jeon Seo-yeon?"');
assert.equal(before.old_blocks[329].version.id, 'cecaaa14-0648-40d4-b502-4a9dc59095ef');
assert.equal(blocks[138], '"Ms. Jeon Seo-yeon?"', 'Ms. is part of the new approved manuscript, not an automatic correction');
for (const position of differences) {
  const previous = before.old_blocks[position - 1].version;
  assert.equal(previous.change_type, 'canon_normalization');
  assert.ok(previous.change_note.includes('CANON_DECISION_FAMILY_NAMES_001'));
}

// Validate the exact generated SQL payload before allowing a trial. The source
// preimages intentionally differ; no manuscript normalization is performed.
const sql = read('apply.sql').toString('utf8');
const payloadParts = sql.split('$payload$');
assert.equal(payloadParts.length, 3, 'One dollar-quoted JSON payload');
const payload = JSON.parse(payloadParts[1]);
assert.ok(payload.approved === text, 'Actual SQL approved body matches source bytes');
assert.equal(payload.expected_sha256, approvedHash);
assert.equal(payload.expected_current_sha256, workingHash);
assert.equal(payload.expected_current_reader_sha256, readerHash);
for (const key of Object.keys(before).filter((key) => key.startsWith('expected_'))) {
  same(payload[key], before[key], 'Actual SQL preimage: ' + key);
}
same(payload.old_blocks, before.old_blocks, 'Actual SQL source blocks used for the historical Canon comparison');
for (const key of Object.keys(before).filter((key) => key in payload)) {
  same(payload[key], before[key], 'Actual SQL preflight field: ' + key);
}
const planDoc = json('plan.json');
assert.equal(planDoc.version, version);
const plan = planDoc.plan;
same(payload.plan, plan, 'Actual SQL plan matches reviewed plan');
same(plan.map((entry) => entry.body), blocks, 'Approved block text and order');
same(plan.map((entry) => entry.position), blocks.map((_, index) => index + 1), 'Approved positions');
assert.equal(new Set(plan.map((entry) => entry.unit_id)).size, 294);
const referencedUnits = new Set();
for (const item of plan) {
  const old = oldByUnit.get(item.unit_id);
  assert.ok(old, 'Target unit exists at approved position ' + item.position);
  assert.equal(item.previous_version_id, old.version.id);
  assert.ok(item.parent_version_ids.includes(item.previous_version_id));
  assert.equal(new Set(item.parent_version_ids).size, item.parent_version_ids.length);
  for (const parent of item.parent_version_ids) {
    assert.ok(oldByVersion.has(parent), 'Parent version belongs to this Scene');
    referencedUnits.add(oldByVersion.get(parent).map.unit_id);
  }
  if (item.reuse) {
    assert.ok(item.body === old.version.body_markdown, 'Reused body unchanged');
    assert.equal(item.change_type, 'reuse');
  } else {
    assert.ok(['rewrite', 'merge'].includes(item.change_type));
    if (item.change_type === 'rewrite') assert.equal(item.parent_version_ids.length, 1);
  }
}
const reused = plan.filter((item) => item.reuse).length;
const changed = plan.length - reused;
const edges = plan.filter((item) => !item.reuse).reduce((sum, item) => sum + item.parent_version_ids.length, 0);
const excludedCount = before.old_blocks.length - plan.length;
const unreferencedCount = before.old_blocks.length - referencedUnits.size;
assert.equal(payload.expected_reused_versions, reused);
assert.equal(payload.expected_new_versions, changed);
assert.equal(payload.expected_lineage_edges, edges);
assert.equal(payload.expected_excluded_maps, excludedCount);
assert.equal(payload.expected_lineage_unreferenced_units, unreferencedCount);
assert.equal(planDoc.plan_summary.exact_reuse, reused);
assert.equal(planDoc.plan_summary.new_versions, changed);
assert.equal(planDoc.plan_summary.new_lineage_edges, edges);
assert.equal(planDoc.plan_summary.excluded_maps, excludedCount);
assert.equal(planDoc.plan_summary.lineage_unreferenced_old_units, unreferencedCount);

const result = {
  status: 'PASS', mode: 'preflight', version,
  bytes: approved.length, sha256: digest(approved),
  proseBlocks: 294, displayEquations: 0, contentBlocks: 294, words: 2387,
  exactHandoffExtraction: true, distinctPreimageHashesVerified: true,
  approvedSpecialBlocksVerified: specialBlocks.size, neighboringReaderMetadataPreservedAsPreflight: true,
  exactCanonDifferencePositions: differences,
  sqlPayloadApprovedExact: true, sqlPayloadPlanExact: true, sqlPayloadPreimageExact: true,
  reusedVersions: reused, newVersions: changed, lineageEdges: edges,
  excludedMaps: excludedCount, unreferencedOldUnits: unreferencedCount
};

if (!process.argv.includes('--preflight-only')) {
  for (const name of ['db-working-readback.md', 'db-reader-readback.md']) {
    assert.ok(read(name).equals(approved), name + ': exact approved bytes');
  }
  const evidence = json('db-readback.json');
  const saved = evidence.verification;
  assert.equal(saved.working_blocks.length, 615);
  const included = saved.working_blocks.filter((entry) => entry.map.is_included).sort((a, b) => a.map.position - b.map.position);
  const excluded = saved.working_blocks.filter((entry) => !entry.map.is_included);
  assert.equal(excluded.length, excludedCount);
  same(included.map((entry) => entry.map.position), blocks.map((_, index) => index + 1), 'Readback included positions');
  same(included.map((entry) => entry.version.body_markdown), blocks, 'Working DB approved blocks');
  same(saved.reader_scene.paragraphs.map(active), blocks, 'Reader DB approved blocks');
  assert.equal(saved.new_versions.length, changed);
  assert.equal(saved.new_lineages.length, edges);
  const newVersionIds = new Set(saved.new_versions.map((entry) => entry.id));
  const plannedNewIds = new Set();
  for (const item of plan) {
    const stored = included[item.position - 1];
    const reader = saved.reader_scene.paragraphs[item.position - 1];
    assert.equal(stored.map.unit_id, item.unit_id);
    assert.equal(stored.map.parent_unit_id, sceneId);
    assert.equal(stored.map.snapshot_id, snapshotId);
    assert.equal(stored.map.paragraph_version_id, stored.version.id);
    assert.equal(stored.version.paragraph_unit_id, item.unit_id);
    assert.equal(reader.id, item.unit_id);
    assert.equal(reader.activeVersion, version);
    assert.equal(reader.revisionVersionId, stored.version.id);
    if (item.reuse) {
      same(stored.version, oldByUnit.get(item.unit_id).version, 'Reused Version preserved');
    } else {
      plannedNewIds.add(stored.version.id);
      assert.ok(newVersionIds.has(stored.version.id));
      assert.equal(stored.version.base_version_id, item.previous_version_id);
      assert.equal(stored.version.change_type, item.change_type);
      assert.equal(stored.version.body_hash, digest(item.body));
      assert.ok(stored.version.change_note.includes(version));
      const parents = saved.new_lineages.filter((edge) => edge.child_version_id === stored.version.id).sort((a, b) => a.sequence_no - b.sequence_no);
      same(parents.map((edge) => edge.parent_version_id), item.parent_version_ids, 'Saved lineage parents and order');
      same(parents.map((edge) => edge.sequence_no), item.parent_version_ids.map((_, index) => index + 1), 'Saved lineage sequence');
      assert.ok(parents.every((edge) => edge.relation_type === (item.change_type === 'merge' ? 'merged_from' : 'rewritten_from')));
    }
  }
  same([...newVersionIds].sort(), [...plannedNewIds].sort(), 'Only planned new Versions');
  assert.ok(saved.new_lineages.every((edge) => plannedNewIds.has(edge.child_version_id) && oldByVersion.has(edge.parent_version_id)), 'No outside-Scene or orphan new lineage');
  for (const entry of excluded) {
    const previous = oldByUnit.get(entry.map.unit_id);
    assert.ok(previous);
    same(entry.version, previous.version, 'Excluded Version preserved');
    same(entry.map, {...previous.map, is_included: false, position: 100000 + previous.map.position}, 'Excluded map retains original Version and metadata');
  }
  for (const key of ['workingEqualsApproved', 'readerEqualsApproved', 'historyEqualsOld', 'backupMapEqualsOld', 'backupHashMatches', 'oldTargetVersionsUnchanged', 'outsideWorkingMapUnchanged', 'otherDocumentsUnchanged', 'unitsUnchanged', 'snapshotFlagsUnchanged']) {
    assert.equal(evidence.checks[key], true, key);
  }
  for (const [key, value] of Object.entries(evidence.checks)) {
    if (typeof value === 'boolean') assert.equal(value, true, key);
  }
  assert.equal(saved.backup_map_count, 45647);
  assert.equal(saved.backup_snapshot.state, 'locked');
  assert.equal(saved.backup_snapshot.code, 'PRE_A0_CH1_SC2_RESTART_D1');
  assert.equal(saved.backup_snapshot.snapshot_kind, 'audit');
  for (const flag of ['is_canonical', 'is_current_release', 'is_primary_working']) assert.equal(saved.backup_snapshot[flag], false);
  same(saved.reader_scene.publicationHistory.at(-1).scene, before.expected_scene, 'History preserves raw Reader preimage, including historical names');
  assert.equal(saved.reader_scene.id, readerSceneId);
  assert.equal(saved.reader_scene.title, before.expected_scene.title);
  assert.equal(saved.reader_scene.paragraphs.length, 294);
  const scope = json('post-commit-scope-check.json');
  assert.equal(scope.reader_version_mapping_mismatches, 0);
  assert.equal(scope.outside_target_within_document_unchanged, true);
  assert.equal(scope.document_restored_preimage_md5, before.expected_document_md5);
  Object.assign(result, {
    mode: 'post-commit-readback', workingReadbackExact: true, readerReadbackExact: true,
    rawReaderPreimagePreserved: true, oldWorkingCanonVersionsPreserved: true,
    excludedMapsPreserved: true, savedLineageExact: true, outsideScenePreserved: true
  });
}
console.log(JSON.stringify(result, null, 2));

