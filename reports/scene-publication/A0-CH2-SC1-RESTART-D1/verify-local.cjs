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
const sceneId = '9da3ac4e-d7ab-5fae-94d2-5a4713b59b6e';
const snapshotId = '66cda81f-6a3a-4c8b-a226-c7169ffd2710';
const readerSceneId = 'f53f1704';
const version = 'A0-CH2-SC1-RESTART-D1';
const approvedHash = '7e39b3a31ea435c829709af348167368bb75d1663689933890feda60bb53fc54';
const workingHash = '0909f72bec808c27191fdde2a7404572fc98f65e1526be5fd60cd2a6fc8ec259';
const readerHash = '5bd67e1d4017bcbb0646746b00ce86bc42840c94a7341720b3b7a8dbb69f0737';

const approved = read('approved.md');
const text = approved.toString('utf8');
const handoffBytes = read('source-handoff.txt');
assert.equal(digest(handoffBytes), '287e51c33e898f61a7183d397e8ace30678f254746e246c5ed2356c185cb2336');
assert.equal(handoffBytes.length, 30698);
const matches = [...handoffBytes.toString('utf8').matchAll(/^BEGIN MANUSCRIPT\n([\s\S]*?)^END MANUSCRIPT$/gm)];
assert.equal(matches.length, 1);
assert.ok(Buffer.from(matches[0][1], 'utf8').equals(approved), 'Exact handoff manuscript extraction');
assert.equal(digest(approved), approvedHash);
assert.equal(approved.length, 19875);
assert.ok(Buffer.from(text, 'utf8').equals(approved), 'Valid UTF-8 round trip');
assert.ok(!text.startsWith('\uFEFF') && !text.includes('\r'), 'UTF-8 without BOM, LF only');
assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'), 'One final LF');
assert.ok(!text.includes('\\n\\n') && !text.includes('\n\n\n'), 'Exact paragraph separators');
const blocks = text.slice(0, -1).split('\n\n');
assert.equal(blocks.length, 367);
assert.ok(blocks.every((body) => body.length > 0));
assert.equal(blocks.filter((body) => body.startsWith('$$')).length, 0);
assert.equal(text.trim().split(/\s+/).length, 3048);
assert.equal(blocks[0], 'By 05:12, the apartment no longer looked inhabited.');
assert.equal(blocks.at(-1), 'The causation was not.');


const specialBlocks = new Map([
  [
    1,
    "By 05:12, the apartment no longer looked inhabited."
  ],
  [
    18,
    "05:18."
  ],
  [
    34,
    "At 05:43, her sister called."
  ],
  [
    70,
    "NATIONAL SECURITY AUTHORITIES JOIN HELIOS SABOTAGE INVESTIGATION"
  ],
  [
    76,
    "The television clock read 06:08. Less than sixteen hours after the collapse."
  ],
  [
    94,
    "At 06:31, Seo-yeon used the rest area's public telephone. Ian could hear only her side."
  ],
  [
    97,
    "\"He called us at 03:41. Then somebody has a record.\""
  ],
  [
    116,
    "Forty-eight minutes later, they met Han Min-seok in a rented conference room at a business hotel near Gimpo Airport. He had represented Seo-yeon's employer in a customs-seizure dispute three years earlier. He was not a criminal-defense specialist. He had, however, answered her call at 05:57."
  ],
  [
    119,
    "\"That Ji-man called at 03:41. That I want counsel before questioning.\""
  ],
  [
    148,
    "At 07:26, Min-seok's phone rang. He began typing as he listened."
  ],
  [
    172,
    "At 08:10, Seo-yeon bought two notebooks from the hotel business center. On the first page of hers she wrote:"
  ],
  [
    173,
    "KNOWN EVENTS"
  ],
  [
    174,
    "YESTERDAY"
  ],
  [
    175,
    "10:04–10:20 approx. — Ji-man taken from the office, according to the office account. Exact time unconfirmed."
  ],
  [
    176,
    "14:17 — Helios structural failure begins."
  ],
  [
    177,
    "~14:44 — office informs Seo-yeon Ji-man was taken before noon."
  ],
  [
    178,
    "On returning home — work files missing; study disturbed. Time and identity of prior entry unknown."
  ],
  [
    179,
    "Evening — police-led search with civilian investigators."
  ],
  [
    180,
    "TODAY"
  ],
  [
    181,
    "03:41 — call from Ji-man. Duration 1:47."
  ],
  [
    182,
    "05:43 — sister reports police waiting near her residence."
  ],
  [
    183,
    "06:08 — search of Ji-man's consulting office shown on television."
  ],
  [
    184,
    "07:26 — counsel told Ji-man transferred; inquiry reclassified as potential terrorism."
  ],
  [
    185,
    "Below a line:"
  ],
  [
    186,
    "UNCONFIRMED"
  ],
  [
    187,
    "explosive residue"
  ],
  [
    188,
    "reason for Ji-man's initial detention"
  ],
  [
    189,
    "identity of first investigators"
  ],
  [
    190,
    "exact detention location"
  ],
  [
    191,
    "basis for terrorism designation"
  ],
  [
    192,
    "materials allegedly seized"
  ],
  [
    205,
    "KNOWN"
  ],
  [
    206,
    "According to Appa's office, investigators took him before Helios collapsed."
  ],
  [
    207,
    "Counsel was told today that the inquiry had become terrorism-related."
  ],
  [
    208,
    "He started a third sentence, then put it below the other heading."
  ],
  [
    209,
    "UNCONFIRMED"
  ],
  [
    210,
    "They knew beforehand."
  ],
  [
    212,
    "At 09:02, three knocks sounded at the conference-room door. A pause. Two more."
  ],
  [
    337,
    "At 13:36, Min-seok received the first written confirmation of Ji-man's status. He read it twice before handing it to Seo-yeon."
  ],
  [
    355,
    "THE ORDER MATTERS."
  ],
  [
    356,
    "Investigation → detention → collapse → terrorism classification"
  ]
]);
for (const [position, expected] of specialBlocks) assert.equal(blocks[position - 1], expected, 'Approved independent heading/note/time/arrow block ' + position);

const before = json('preflight.json');
const identity = json('identity-preflight.json');
assert.equal(before.unit.id, sceneId);
assert.equal(before.unit.source_path, 'act-3/ch-2/sc-1');
assert.equal(before.unit.title, '[Scene 1: The Raid]');
assert.equal(before.expected_snapshot.id, snapshotId);
assert.equal(before.expected_snapshot.code, 'B1_v1.1_STRUCT_DRAFT');
assert.equal(before.expected_snapshot.state, 'draft');
assert.equal(before.expected_scene.id, readerSceneId);
assert.equal(before.expected_scene.title, '[Scene 1: The Raid]');
assert.equal(before.expected_scene.number, 1);
assert.equal(before.prior_checkpoints.length, 0);
assert.equal(before.prior_version_count, 0);
assert.equal(identity.reader_candidates.length, 1);
const candidate = identity.reader_candidates[0];
assert.equal(candidate.document_id, 'quantum-vibration-novel-en-act-3');
assert.equal(candidate.document_title, 'ACT 0: THE BROKEN VARIABLE');
assert.equal(candidate.chapter_index, 1);
assert.equal(candidate.chapter_title, 'Chapter 1: The Architectural Flaw');
assert.equal(candidate.scene_index, 0);
assert.equal(candidate.scene_id, readerSceneId);
same(candidate.paragraphs, before.expected_scene.paragraphs, 'Independent Reader identity preflight');


// The known duplicate Chapter title must be preserved. Neighbor evidence is
// required and read separately; an absent file fails closed.
const boundaries = json('boundaries-preflight.json').boundaries;
assert.equal(boundaries.length, 3);
assert.equal(boundaries[0].scene_id, '89b8150d');
assert.equal(boundaries[0].chapter_index, 0);
assert.equal(boundaries[0].scene_index, 1);
assert.equal(boundaries[0].scene_title, '[Scene 2: The Collapse]');
assert.equal(boundaries[0].last_content.split('\n\n').at(-1), 'He had not yet learned what people would do to make a center disappear.');
assert.equal(boundaries[1].scene_id, readerSceneId);
assert.equal(boundaries[1].scene_title, '[Scene 1: The Raid]');
assert.equal(boundaries[1].chapter_index, 1);
assert.equal(boundaries[1].scene_index, 0);
assert.equal(boundaries[1].chapter_title, 'Chapter 1: The Architectural Flaw');
assert.equal(boundaries[2].scene_title, '[Scene 2: The Official Verdict]');
assert.equal(boundaries[2].scene_id, '605986cc');
assert.equal(boundaries[2].first_content.split('\n\n')[0], 'At 16:09, the government stopped calling Kim Ji-man a material witness.');
assert.equal(boundaries[2].chapter_index, 1);
assert.equal(boundaries[2].scene_index, 1);
assert.equal(boundaries[2].chapter_title, 'Chapter 1: The Architectural Flaw');
assert.ok(boundaries.every((entry) => entry.document_id === 'quantum-vibration-novel-en-act-3'));
// Historical Kim Ji-man identifies the unchanged adjacent Reader preimage;
// it is not copied into the new approved body or normalized in its own Scene.

assert.equal(before.old_blocks.length, 779);
same(before.old_blocks.map((entry) => entry.map), before.expected_map, 'Complete preflight mapping');
const oldByUnit = new Map(before.old_blocks.map((entry) => [entry.map.unit_id, entry]));
const oldByVersion = new Map(before.old_blocks.map((entry) => [entry.version.id, entry]));
assert.equal(oldByUnit.size, 779);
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
assert.equal(Buffer.byteLength(workingBefore), 26289);
assert.equal(before.expected_scene.paragraphs.length, 1);
assert.equal(before.expected_scene.paragraphs[0].activeVersion, 'v_en');
assert.equal(before.expected_scene.paragraphs[0].id, '4b601dc5');
const readerBefore = active(before.expected_scene.paragraphs[0]) + '\n';
assert.equal(digest(readerBefore), readerHash);
assert.equal(Buffer.byteLength(readerBefore), 26288);
const readerBodies = readerBefore.slice(0, -1).split('\n\n');
assert.equal(readerBodies.length, 779);
const differences = oldBodies.flatMap((body, index) => body === readerBodies[index] ? [] : [index + 1]);
same(differences, [206, 208, 486, 506, 554, 635, 714], 'Only the seven recorded Canon differences');
const canonChanges = [
  [206, 'Yoo Seo-yeon', 'Jeon Seo-yeon', 'd7da8489-a52b-4b44-bead-a5d1af88a158'],
  [208, 'Kim Ji-man', 'Yoo Ji-man', '6b30f9ed-4ad6-4ee8-8885-ef5c2e5d2103'],
  [486, 'Mrs. Yoo', 'Ms. Jeon', '4bca078a-d183-4d87-9380-27a72e7b6c69'],
  [506, 'Mrs. Yoo', 'Ms. Jeon', '431c00c3-b33e-4de5-a666-ad9942505bd4'],
  [554, 'Mr. Kim', 'Mr. Yoo', 'f2a99307-3b2b-4e4f-8c10-8e23043491fe'],
  [635, 'Mrs. Yoo', 'Ms. Jeon', '6e759417-af90-4c17-83c4-31042b1b0dff'],
  [714, 'Kim Ji-man', 'Yoo Ji-man', '46fc8518-931e-4a44-9344-1cbc0df8a11e']
];
for (const [position, historical, current, previousId] of canonChanges) {
  assert.ok(readerBodies[position - 1].includes(historical));
  assert.equal(readerBodies[position - 1].split(historical).length, 2);
  assert.equal(oldBodies[position - 1], readerBodies[position - 1].replace(historical, current), 'Exact historical-to-working Canon change ' + position);
  assert.equal(before.old_blocks[position - 1].version.id, previousId);
}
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
const sourceComparison = json('source-comparison.json');
assert.equal(sourceComparison.current_working_sha256, workingHash);
assert.equal(sourceComparison.current_reader_sha256, readerHash);
const derivedCanonDifferences = differences.map((position) => ({
  position,
  reader: readerBodies[position - 1],
  working: oldBodies[position - 1],
  working_version: before.old_blocks[position - 1].version
}));
same(sourceComparison.differences, derivedCanonDifferences, 'Canon evidence independently derived from both raw preimages');
same(payload.canon_differences, derivedCanonDifferences, 'Actual SQL exact seven Canon differences and full current Version evidence');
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
assert.equal(new Set(plan.map((entry) => entry.unit_id)).size, 367);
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
  same(item.old_positions, item.parent_version_ids.map((parent) => oldByVersion.get(parent).map.position), 'Parent position/Version order at approved block ' + item.position);
  if (item.reuse) {
    assert.ok(item.body === old.version.body_markdown, 'Reused body unchanged');
    assert.equal(item.change_type, 'reuse');
    assert.equal(item.parent_version_ids.length, 1);
  } else {
    assert.ok(['rewrite', 'merge'].includes(item.change_type));
    if (item.change_type === 'rewrite') assert.equal(item.parent_version_ids.length, 1);
    if (item.change_type === 'merge') assert.ok(item.parent_version_ids.length > 1);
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
  proseBlocks: 367, displayEquations: 0, contentBlocks: 367, words: 3048,
  exactHandoffExtraction: true, distinctPreimageHashesVerified: true,
  approvedSpecialBlocksVerified: specialBlocks.size, neighboringReaderMetadataVerifiedAsPreflight: true,
  exactCanonDifferencePositions: differences,
  sqlPayloadApprovedExact: true, sqlPayloadPlanExact: true, sqlPayloadPreimageExact: true,
  sqlPayloadCanonEvidenceExact: true, parentVersionScopeAndPositionOrderVerified: true,
  reusedVersions: reused, newVersions: changed, lineageEdges: edges,
  excludedMaps: excludedCount, unreferencedOldUnits: unreferencedCount
};

if (!process.argv.includes('--preflight-only')) {
  for (const name of ['db-working-readback.md', 'db-reader-readback.md']) {
    assert.ok(read(name).equals(approved), name + ': exact approved bytes');
  }
  const evidence = json('db-readback.json');
  const saved = evidence.verification;
  assert.equal(saved.working_blocks.length, 779);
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
  assert.equal(saved.backup_snapshot.code, 'PRE_A0_CH2_SC1_RESTART_D1');
  assert.equal(saved.backup_snapshot.snapshot_kind, 'audit');
  for (const flag of ['is_canonical', 'is_current_release', 'is_primary_working']) assert.equal(saved.backup_snapshot[flag], false);
  same(saved.reader_scene.publicationHistory.at(-1).scene, before.expected_scene, 'History preserves raw Reader preimage, including historical names');
  assert.equal(saved.reader_scene.id, readerSceneId);
  assert.equal(saved.reader_scene.title, before.expected_scene.title);
  assert.equal(saved.reader_scene.paragraphs.length, 367);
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
