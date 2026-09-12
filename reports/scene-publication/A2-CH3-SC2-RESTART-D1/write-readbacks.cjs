const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = __dirname;
const readback = JSON.parse(fs.readFileSync(path.join(dir, 'readback.json'), 'utf8'));
const working = readback.blocks.map((item) => item.version.body_markdown).join('\n\n') + '\n';
const reader = readback.scene.paragraphs
  .map((item) => item.versions[item.activeVersion].content)
  .join('\n\n') + '\n';
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

if (working !== reader) throw new Error('Working and Reader readbacks differ');
if (sha256(working) !== '759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77') {
  throw new Error('Readback hash mismatch');
}

fs.writeFileSync(path.join(dir, 'db-working-readback.md'), working, 'utf8');
fs.writeFileSync(path.join(dir, 'db-reader-readback.md'), reader, 'utf8');
console.log(JSON.stringify({
  status: 'PASS',
  bytes: Buffer.byteLength(working),
  sha256: sha256(working)
}, null, 2));
