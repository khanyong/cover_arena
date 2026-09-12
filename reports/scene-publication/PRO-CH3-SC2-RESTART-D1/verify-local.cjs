const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, name));
const json = (name) => JSON.parse(read(name).toString('utf8'));
const digest = (b) => crypto.createHash('sha256').update(b).digest('hex');
const approved = read('approved.md');
const text = approved.toString('utf8');
const handoff = read('source-handoff.txt').toString('utf8');
assert.equal(digest(read('source-handoff.txt')), '86b14478f57291408bbb7ab9d7f61670d38e1d60fe484ce9d1895cea42901c8a');
const matches = [...handoff.matchAll(/^BEGIN MANUSCRIPT\n([\s\S]*?)^END MANUSCRIPT$/gm)];
assert.equal(matches.length, 1);
assert.ok(Buffer.from(matches[0][1], 'utf8').equals(approved));
assert.equal(digest(approved), '736bde54debb1d88844e8b43282d361d6fced3b8baed582b40e631e547dec72b');
assert.equal(approved.length, 9999);
assert.ok(!text.startsWith('\uFEFF') && !text.includes('\r'));
assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'));
assert.ok(!text.includes('\\n\\n'));
const blocks = text.slice(0, -1).split('\n\n');
const isMath = (b) => b.startsWith('$$ ') && b.endsWith(' $$');
assert.equal(blocks.length, 126);
assert.equal(blocks.filter(isMath).length, 1);
assert.ok(isMath(blocks[93]));
assert.equal(text.trim().split(/\s+/).filter((w) => w !== '$$').length, 1519);
const before = json('preflight.json');
assert.equal(before.unit.id, 'a91813d6-bc60-56b8-86d7-114fee4c761e');
assert.equal(before.unit.source_path, 'act-2/ch-4/sc-2');
assert.equal(before.expected_scene.id, 'fb17794c');
const workingBefore = before.old_blocks.map((b) => b.version.body_markdown).join('\n\n') + '\n';
const readerParagraphs = before.expected_scene.paragraphs;
const active = (p) => p.versions[p.activeVersion].content;
assert.equal(readerParagraphs.length, 2);
assert.equal(readerParagraphs[1].id, 'p-65b91635-ea71-481e-b1be-96b0c5ed0815');
assert.equal(active(readerParagraphs[1]), '(새로운 단락 내용을 입력하세요)');
assert.equal(active(readerParagraphs[0]) + '\n', workingBefore);
assert.equal(digest(workingBefore), '9a419b63ae7ddb1bf076a4896c7dea895f0c629b3f5110bde898b4668749414c');
const readerBefore = readerParagraphs.map(active).join('\n\n') + '\n';
assert.equal(digest(readerBefore), '65517f546a4e21187c45997b2a125a8fede1cf57b5a0debfdf62e22ab9773613');
assert.deepEqual(blocks.filter(isMath), before.old_blocks.map((b) => b.version.body_markdown).filter(isMath));
// Check the actual SQL payload even before a trial; do not trust generated SQL
// merely because the standalone approved file passes its hash check.
const payload = JSON.parse(read('apply.sql').toString('utf8').split('$payload$')[1]);
assert.equal(payload.approved, text);
assert.deepEqual(payload.plan, json('plan.json').plan);
for (const key of Object.keys(before).filter((k) => k.startsWith('expected_'))) {
  assert.deepEqual(payload[key], before[key], key);
}
const result = {
  status: 'PASS', mode: 'preflight', bytes: approved.length, sha256: digest(approved),
  proseBlocks: 125, displayEquations: 1, equationPosition: 94,
  contentBlocks: 126, words: 1519, exactHandoffExtraction: true,
  workingPreimageMatches: true, readerOnlyPlaceholderIdentified: true,
  sqlPayloadApprovedExact: true, sqlPayloadPlanExact: true, sqlPayloadPreimageExact: true
};
if (!process.argv.includes('--preflight-only')) {
  const planDoc = json('plan.json');
  const plan = planDoc.plan;
  assert.deepEqual(plan, payload.plan);
  assert.equal(payload.approved, text);
  assert.deepEqual(plan.map((p) => p.body), blocks);
  assert.deepEqual(plan.map((p) => p.position), blocks.map((_, i) => i + 1));
  assert.equal(new Set(plan.map((p) => p.unit_id)).size, 126);
  for (const item of plan) {
    const old = before.old_blocks.find((b) => b.map.unit_id === item.unit_id);
    assert.ok(old);
    assert.equal(old.version.id, item.previous_version_id);
    if (item.reuse) assert.equal(old.version.body_markdown, item.body);
    for (const id of item.parent_version_ids) {
      assert.ok(before.old_blocks.some((b) => b.version.id === id));
    }
  }
  assert.equal(plan.filter((p) => p.reuse).length, 53);
  assert.equal(plan.filter((p) => !p.reuse).length, 73);
  assert.equal(plan.filter((p) => !p.reuse).reduce((n, p) => n + p.parent_version_ids.length, 0), payload.expected_lineage_edges);
  for (const name of ['db-working-readback.md', 'db-reader-readback.md']) {
    assert.ok(read(name).equals(approved), name + ' must match exact approved bytes');
  }
  const evidence = json('db-readback.json');
  const verified = evidence.verification;
  const included = verified.working_blocks.filter((b) => b.map.is_included).sort((a, b) => a.map.position - b.map.position);
  assert.deepEqual(included.map((b) => b.map.position), blocks.map((_, i) => i + 1));
  assert.deepEqual(included.map((b) => b.version.body_markdown), blocks);
  assert.equal(verified.working_blocks.length - included.length, 166);
  assert.equal(verified.new_versions.length, 73);
  assert.equal(verified.new_lineages.length, 168);
  assert.deepEqual(verified.reader_scene.paragraphs.map(active), blocks);
  assert.ok(included.every((b, i) => verified.reader_scene.paragraphs[i].id === b.map.unit_id && verified.reader_scene.paragraphs[i].revisionVersionId === b.version.id));
  for (const item of plan) {
    const saved = included[item.position - 1];
    assert.equal(saved.map.unit_id, item.unit_id);
    if (item.reuse) {
      assert.equal(saved.version.id, item.previous_version_id);
    } else {
      assert.equal(saved.version.base_version_id, item.previous_version_id);
      assert.equal(saved.version.change_type, item.change_type);
      const parents = verified.new_lineages.filter((e) => e.child_version_id === saved.version.id).sort((a, b) => a.sequence_no - b.sequence_no);
      assert.deepEqual(parents.map((e) => e.parent_version_id), item.parent_version_ids);
      assert.deepEqual(parents.map((e) => e.sequence_no), item.parent_version_ids.map((_, i) => i + 1));
    }
  }
  for (const excluded of verified.working_blocks.filter((b) => !b.map.is_included)) {
    const previous = before.old_blocks.find((b) => b.map.unit_id === excluded.map.unit_id);
    assert.ok(previous);
    assert.equal(excluded.map.position, 100000 + previous.map.position);
    assert.equal(excluded.map.paragraph_version_id, previous.map.paragraph_version_id);
    assert.deepEqual(excluded.version, previous.version);
  }
  for (const key of ['workingEqualsApproved', 'readerEqualsApproved', 'historyEqualsOld', 'backupMapEqualsOld', 'backupHashMatches', 'oldTargetVersionsUnchanged', 'outsideWorkingMapUnchanged', 'otherDocumentsUnchanged', 'unitsUnchanged', 'snapshotFlagsUnchanged', 'placeholderPreservedInHistory']) {
    assert.equal(evidence.checks[key], true, key);
  }
  assert.equal(evidence.verification.backup_map_count, 45647);
  assert.equal(evidence.verification.backup_snapshot.state, 'locked');
  for (const [key, value] of Object.entries(evidence.checks)) {
    if (typeof value === 'boolean') assert.equal(value, true, key);
  }
  assert.deepEqual(evidence.verification.reader_scene.publicationHistory.at(-1).scene, before.expected_scene);
  assert.equal(evidence.verification.reader_scene.paragraphs.length, 126);
  assert.ok(!evidence.verification.reader_scene.paragraphs.some((p) => active(p) === '(새로운 단락 내용을 입력하세요)'));
  const scope = json('post-commit-scope-check.json');
  assert.equal(scope.reader_version_mapping_mismatches, 0);
  assert.equal(scope.outside_target_within_document_unchanged, true);
  Object.assign(result, {
    mode: 'post-commit-readback', reusedVersions: 53, newVersions: 73,
    lineageEdges: payload.expected_lineage_edges,
    workingReadbackExact: true, readerReadbackExact: true,
    placeholderPreservedInHistory: true, placeholderNotInCurrentManuscript: true
  });
}
console.log(JSON.stringify(result, null, 2));
