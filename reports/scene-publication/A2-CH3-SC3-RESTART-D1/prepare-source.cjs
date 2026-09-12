const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const source = '/Volumes/ACASIS/Downloads_ACASIS/Office/A2-CH3-SC3-RESTART-D1_APPROVED_COPY_ALL.txt';
const outputDir = __dirname;
const input = fs.readFileSync(source);
const begin = Buffer.from('BEGIN MANUSCRIPT\n');
const end = Buffer.from('END MANUSCRIPT\n');
const beginAt = input.indexOf(begin);
const endAt = input.indexOf(end);
if (beginAt < 0 || endAt < 0 || endAt <= beginAt) throw new Error('Unique manuscript markers not found in order');
if (input.indexOf(begin, beginAt + begin.length) !== -1 || input.indexOf(end, endAt + end.length) !== -1) throw new Error('Manuscript markers are not unique');

const body = input.subarray(beginAt + begin.length, endAt);
fs.writeFileSync(path.join(outputDir, 'source-handoff.txt'), input);
fs.writeFileSync(path.join(outputDir, 'approved.md'), body);

const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const text = body.toString('utf8');
const blocks = text.slice(0, -1).split('\n\n');
const isFormula = block => block.startsWith('$$\n') && block.endsWith('\n$$');
const tokenCount = block => block.trim() ? block.trim().split(/\s+/u).length : 0;
const result = {
  source_bytes: input.length,
  source_sha256: sha256(input),
  body_bytes: body.length,
  body_sha256: sha256(body),
  blocks: blocks.length,
  formula_positions: blocks.map((block, i) => isFormula(block) ? i + 1 : null).filter(Boolean),
  formula_tokens: blocks.filter(isFormula).reduce((sum, block) => sum + tokenCount(block), 0),
  prose_words: blocks.filter(block => !isFormula(block)).reduce((sum, block) => sum + tokenCount(block), 0),
  all_whitespace_tokens: blocks.reduce((sum, block) => sum + tokenCount(block), 0),
  block_checks: blocks.map((block, i) => ({position: i + 1, kind: isFormula(block) ? 'EQ' : 'TEXT', tokens: tokenCount(block), bytes: Buffer.byteLength(block), sha256: sha256(block)})),
  bom: body.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])),
  cr_count: (text.match(/\r/g) || []).length,
  final_lf_count: (text.match(/\n+$/) || [''])[0].length,
  first_blocks: blocks.slice(0, 2),
  last_blocks: blocks.slice(-2),
};
const expected = {
  source_bytes: 123433,
  source_sha256: 'ace246cfef9775b1672daf0a8342192f750345f1b359a7fe54f5efd49d97aaa7',
  body_bytes: 22894,
  body_sha256: 'e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8',
  blocks: 233,
  formula_positions: [12, 14, 16, 18, 26, 118, 120, 122],
  formula_tokens: 45,
  prose_words: 3361,
  all_whitespace_tokens: 3406,
};
for (const [key, value] of Object.entries(expected)) {
  if (JSON.stringify(result[key]) !== JSON.stringify(value)) throw new Error(`Mismatch for ${key}`);
}
if (result.bom || result.cr_count || result.final_lf_count !== 1) throw new Error('Encoding or final boundary mismatch');
fs.writeFileSync(path.join(outputDir, 'approved-block-checks.json'), JSON.stringify({status: 'PASS', ...result}, null, 2) + '\n');
process.stdout.write(JSON.stringify({status: 'PASS', ...result, block_checks: undefined}, null, 2) + '\n');
