const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const source = '/Volumes/ACASIS/Downloads_ACASIS/Office/A2-CH3-SC2-RESTART-D1_APPROVED_COPY_ALL.txt';
const outputDir = __dirname;
const handoff = path.join(outputDir, 'source-handoff.txt');
const approved = path.join(outputDir, 'approved.md');
const input = fs.readFileSync(source);
const begin = Buffer.from('BEGIN MANUSCRIPT\n');
const end = Buffer.from('END MANUSCRIPT\n');
const beginAt = input.indexOf(begin);
const endAt = input.indexOf(end);

if (beginAt < 0 || endAt < 0 || endAt <= beginAt) throw new Error('Unique manuscript markers not found in order');
if (input.indexOf(begin, beginAt + 1) !== -1 || input.indexOf(end, endAt + 1) !== -1) throw new Error('Manuscript markers are not unique');

const body = input.subarray(beginAt + begin.length, endAt);
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(handoff, input);
fs.writeFileSync(approved, body);

const text = body.toString('utf8');
const blocks = text.endsWith('\n') ? text.slice(0, -1).split('\n\n') : text.split('\n\n');
const formulaPositions = blocks
  .map((block, index) => block.startsWith('$$\n') && block.endsWith('\n$$') ? index + 1 : null)
  .filter(Boolean);
const proseWords = blocks
  .filter((block) => !(block.startsWith('$$\n') && block.endsWith('\n$$')))
  .join('\n\n')
  .trim()
  .split(/\s+/).length;
const allTokens = text.trim().split(/\s+/).length;
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const result = {
  source_bytes: input.length,
  source_sha256: sha256(input),
  body_bytes: body.length,
  body_sha256: sha256(body),
  blocks: blocks.length,
  formula_positions: formulaPositions,
  prose_words: proseWords,
  all_whitespace_tokens: allTokens,
  bom: body.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])),
  cr_count: (text.match(/\r/g) || []).length,
  final_lf_count: (text.match(/\n+$/) || [''])[0].length,
  first_block: blocks[0],
  last_blocks: blocks.slice(-3),
};

const expected = {
  body_bytes: 21404,
  body_sha256: '759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77',
  blocks: 230,
  formula_positions: [22, 86, 137],
  prose_words: 3163,
  all_whitespace_tokens: 3183,
};
for (const [key, value] of Object.entries(expected)) {
  if (JSON.stringify(result[key]) !== JSON.stringify(value)) throw new Error(`Mismatch for ${key}`);
}
if (result.bom || result.cr_count || result.final_lf_count !== 1) throw new Error('Encoding or final boundary mismatch');
process.stdout.write(JSON.stringify({ status: 'PASS', ...result }, null, 2) + '\n');
