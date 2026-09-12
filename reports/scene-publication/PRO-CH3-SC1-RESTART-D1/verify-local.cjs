const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, name));
const json = (name) => JSON.parse(read(name).toString('utf8'));
const digest = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const approved = read('approved.md');
const text = approved.toString('utf8');
const handoff = read('source-handoff.txt').toString('utf8');
const matches = [...handoff.matchAll(/^BEGIN MANUSCRIPT\n([\s\S]*?)^END MANUSCRIPT$/gm)];
assert.equal(matches.length, 1);
assert.ok(Buffer.from(matches[0][1], 'utf8').equals(approved));
assert.equal(digest(approved), 'b23988a375f6ea3e7d77a76895ddea4fa82c2b823fd1ba8ec48e92f95a37754c');
assert.equal(approved.length, 13600);
assert.ok(!text.startsWith('\uFEFF') && !text.includes('\r'));
assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'));
assert.ok(!text.includes('\\n\\n'));
const blocks = text.slice(0, -1).split('\n\n');
assert.equal(blocks.length, 207);
assert.equal(blocks.filter((b) => b.startsWith('$$ ') && b.endsWith(' $$')).length, 2);
assert.equal(text.trim().split(/\s+/).filter((w) => w !== '$$').length, 1961);
const plan = json('plan.json').plan;
const payload = JSON.parse(read('apply.sql').toString('utf8').split('$payload$')[1]);
assert.deepEqual(plan, payload.plan);
assert.equal(payload.approved, text);
assert.deepEqual(plan.map((p) => p.body), blocks);
assert.deepEqual(plan.map((p) => p.position), blocks.map((_, i) => i + 1));
assert.equal(new Set(plan.map((p) => p.unit_id)).size, 207);
const before = json('preflight.json');
for (const item of plan) {
  const old = before.old_blocks.find((b) => b.map.unit_id === item.unit_id);
  assert.ok(old);
  assert.equal(old.version.id, item.previous_version_id);
  if (item.reuse) assert.equal(old.version.body_markdown, item.body);
  for (const id of item.parent_version_ids) {
    assert.ok(before.old_blocks.some((b) => b.version.id === id));
  }
}
assert.equal(plan.filter((p) => p.reuse).length, 107);
assert.equal(plan.filter((p) => !p.reuse).length, 100);
assert.equal(plan.filter((p) => !p.reuse).reduce((n, p) => n + p.parent_version_ids.length, 0), 173);
for (const name of ['db-working-readback.md', 'db-reader-readback.md']) {
  assert.ok(read(name).equals(approved), name + ' must match exact approved bytes');
}
const evidence = json('db-readback.json');
assert.equal(evidence.verification.backup_map_count, 45647);
assert.equal(evidence.verification.backup_snapshot.state, 'locked');
for (const [key, value] of Object.entries(evidence.checks)) {
  if (typeof value === 'boolean') assert.equal(value, true, key);
}
const scope = json('post-commit-scope-check.json');
assert.equal(scope.reader_version_mapping_mismatches, 0);
assert.equal(scope.outside_target_within_document_unchanged, true);
console.log(JSON.stringify({
  status: 'PASS', bytes: approved.length, sha256: digest(approved),
  proseBlocks: 205, displayEquations: 2, contentBlocks: 207, words: 1961,
  reusedVersions: 107, newVersions: 100, lineageEdges: 173,
  exactHandoffExtraction: true, workingReadbackExact: true, readerReadbackExact: true
}, null, 2));
