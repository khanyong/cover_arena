// Read-only inspection of saved evidence. Does not execute SQL, connect, or write files.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const baseline = 'supabase/migrations/20260907163153_remote_schema.sql';
const expectedHash = '9a3001929bf264ba68e783680bcc4f64846c5ee10bad11472998465b3b2b8b34';
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const bytes = fs.readFileSync(path.join(root, baseline));
const source = bytes.toString('utf8');
assert.equal(bytes.length, 293666);
assert.equal(sha(bytes), expectedHash);
const lineAt = index => source.slice(0, index).split('\n').length;

function scan(text) {
  const patterns = {
    jwt: /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
    supabase_secret: /\b(?:sbp_[a-f0-9]{20,}|sb_secret_[A-Za-z0-9_-]{15,})\b/g,
    known_api_key: /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AIza[\w-]{30,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16})\b/g,
    private_key: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
    password_url: /\b(?:postgres(?:ql)?|mysql|redis|https?):\/\/[^\s'"/:]+:[^\s'"@]+@/gi,
    bearer_literal: /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+\/-]{12,}/gi,
    credential_assignment: /(?:password|passwd|api[_ -]?key|authorization|secret|access[_ -]?token|refresh[_ -]?token)\s*['"]?\s*(?::=|=>|=|:)\s*['"][^'"\r\n]{8,}['"]/gi,
  };
  const findings = [];
  for (const [type, pattern] of Object.entries(patterns)) {
    for (const m of text.matchAll(pattern)) {
      findings.push({ type, line: text.slice(0, m.index).split('\n').length });
    }
  }
  return findings;
}

const secretFindings = scan(source);
const tokenLikeLiteralCandidates = [...source.matchAll(/'([^'\n]{32,})'/g)]
  .filter(m => /^[A-Za-z0-9_+\/-]+={0,2}$/.test(m[1]) && /[A-Za-z]/.test(m[1]) && /\d/.test(m[1]))
  .map(m => ({ type: 'long_token_like_literal_review', line: lineAt(m.index) }));
if (secretFindings.length || tokenLikeLiteralCandidates.length) {
  console.log(JSON.stringify({ status: 'FINDINGS', secretFindings, tokenLikeLiteralCandidates }, null, 2));
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog-review.json'), 'utf8'));
const scope = JSON.parse(fs.readFileSync(path.join(__dirname, 'scope-review.json'), 'utf8'));
assert.equal(catalog.project_ref, 'iklsghevdtqqkjuaympc');
assert.equal(catalog.postgres_version, '15.8');
assert.deepEqual(catalog.history, { schema_exists: false, seed_table_exists: false, migration_table_exists: false });
const functions = [...source.matchAll(/^CREATE OR REPLACE FUNCTION "public"\."([^"]+)"([\s\S]*?)\n\s*AS \$([^$]*)\$([\s\S]*?)\$\3\$;/gm)]
  .map(m => ({ name: m[1], line: lineAt(m.index), header: m[2], source_md5: crypto.createHash('md5').update(m[4]).digest('hex') }));
assert.equal(functions.length, 44);
const functionComparison = catalog.functions.map(f => {
  const name = f.signature.split('(')[0];
  const candidates = functions.filter(x => x.name === name);
  assert.equal(candidates.length, 1);
  const local = candidates[0];
  assert.equal(local.source_md5, f.source_md5);
  assert.equal(f.owner, 'postgres');
  assert.equal(f.security_definer, true);
  assert.equal(f.search_path, null);
  assert.match(local.header, /SECURITY DEFINER/);
  assert.doesNotMatch(local.header, /SET\s+"?search_path/i);
  const helper = name === 'fn_is_project_owner';
  assert.equal(f.public_execute, helper);
  assert.deepEqual(f.role_execute, { anon: helper, service_role: true, authenticated: helper });
  if (!helper) {
    assert(source.split('\n').some(line => line.startsWith(`REVOKE ALL ON FUNCTION "public"."${name}"(`) && line.endsWith(' FROM PUBLIC;')));
    assert(!source.split('\n').some(line => line.startsWith(`GRANT ALL ON FUNCTION "public"."${name}"(`) && / TO "(?:anon|authenticated)";/.test(line)));
  }
  return { signature: f.signature, line: local.line, source_md5: f.source_md5, body_matches_catalog: true, security_definer: true, search_path: null };
});
assert.equal(functionComparison.length, 5);
const tableComparison = catalog.tables.map(t => {
  const name = t.name.split('.')[1];
  assert.equal(t.rls, true);
  assert.equal(t.force_rls, false);
  assert.equal(t.owner, 'postgres');
  assert.deepEqual(t.column_acl, []);
  assert.deepEqual(t.public_privileges, []);
  assert(source.includes(`ALTER TABLE "public"."${name}" ENABLE ROW LEVEL SECURITY;`));
  const readAllowed = !['agent_access_tokens', 'paragraph_version_lineage'].includes(name);
  for (const role of ['anon', 'authenticated']) {
    for (const [privilege, allowed] of Object.entries(t.role_privileges[role])) {
      assert.equal(allowed, readAllowed && ['select', 'any_column_select'].includes(privilege));
    }
  }
  assert(Object.values(t.role_privileges.service_role).every(Boolean));
  if (!readAllowed) assert.deepEqual(t.policies, []);
  if (name === 'novel_documents') {
    assert.equal(t.policies.length, 1);
    assert.equal(t.policies[0].name, 'novel_documents_public_read');
    assert.equal(t.policies[0].command, 'r');
    assert.equal(t.policies[0].using, 'true');
    assert.deepEqual(t.policies[0].roles, ['anon', 'authenticated']);
  }
  if (['paragraph_versions', 'revision_content_map'].includes(name)) {
    assert.equal(t.policies.length, 1);
    assert.equal(t.policies[0].command, 'r');
    assert.match(t.policies[0].using, /fn_is_project_owner/);
  }
  return { name: t.name, rls: true, owner: t.owner, browser_select: readAllowed, browser_write: false, public_privileges: [], column_acl: [] };
});
assert.equal(tableComparison.length, 5);
const counts = {
  tables: [...source.matchAll(/^CREATE TABLE IF NOT EXISTS "public"\."/gm)].length,
  sequences: [...source.matchAll(/^CREATE SEQUENCE IF NOT EXISTS "public"\."/gm)].length,
  functions: functions.length,
  views: [...source.matchAll(/^CREATE OR REPLACE VIEW "public"\."/gm)].length,
  policies: [...source.matchAll(/^CREATE POLICY /gm)].length,
  rls_enabled: [...source.matchAll(/^ALTER TABLE "public"\."[^"\n]+" ENABLE ROW LEVEL SECURITY;/gm)].length,
  triggers: [...source.matchAll(/^CREATE OR REPLACE TRIGGER /gm)].length,
};
const publicScope = scope.schemas.find(s => s.name === 'public');
assert.equal(counts.tables, publicScope.tables);
assert.equal(counts.functions, publicScope.functions);
assert.equal(counts.views, publicScope.views);
assert.equal(counts.rls_enabled, counts.tables);
const priorArtifacts = [];
for (const directory of ['LOCAL_SCHEMA_BASELINE_CAPTURE_20260907', 'LOCAL_SCHEMA_BASELINE_CAPTURE_20260908']) {
  const base = path.join(__dirname, '..', directory);
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'artifact-checks.json'), 'utf8'));
  priorArtifacts.push({ directory, manifest_fields: Object.keys(manifest), note: 'Historical artifact bytes checked separately in artifact-checks.json; no historical report rewritten.' });
}
console.log(JSON.stringify({
  status: 'PASS', checked_at_utc: new Date().toISOString(),
  scope: 'Saved-file integrity, static subset checks, and independent catalog evidence; not local SQL replay or whole-schema equivalence',
  baseline: { path: baseline, bytes: bytes.length, sha256: sha(bytes), lf_count: (source.match(/\n/g) || []).length, crlf_count: (source.match(/\r\n/g) || []).length },
  secret_scan: { status: 'NO_FINDINGS_IN_REVIEWED_SCOPE', findings: secretFindings, token_like_literal_candidates: tokenLikeLiteralCandidates, limitation: 'Pattern/heuristic scan, not proof of absence of all secrets; no remote data/secret-store scan.' },
  counts, functionComparison, tableComparison,
  remote_catalog_observed_at_utc: catalog.observed_at_utc,
  history: catalog.history,
  local_replay: 'NOT_PERFORMED', schema_permission_equivalence: 'NOT_VERIFIED',
  priorArtifacts,
}, null, 2));
