const fs = require('fs');
const path = require('path');
const dir = __dirname;
const templatePath = path.resolve(dir, '../A2-CH2-SC2-RESTART-D1/apply.sql');
const template = fs.readFileSync(templatePath, 'utf8');
const marker = '$approved_payload$';
const first = template.indexOf(marker);
const second = template.indexOf(marker, first + marker.length);
if (first < 0 || second < 0) throw new Error('template payload markers missing');
const prefix = template.slice(0, first + marker.length);
let tail = template.slice(second);
const payload = {
  pre: JSON.parse(fs.readFileSync(path.join(dir, 'preflight.json'), 'utf8')),
  scope: JSON.parse(fs.readFileSync(path.join(dir, 'scope-preflight.json'), 'utf8')),
  plan: JSON.parse(fs.readFileSync(path.join(dir, 'plan.json'), 'utf8')).plan,
  approved: fs.readFileSync(path.join(dir, 'approved.md'), 'utf8')
};
const replacements = [
  ['61c8f2ab-e98a-5179-9de3-106312c64c3e', '984b038a-3d0a-525b-afb5-1e90d948beab'],
  ['PRE_A2_CH2_SC2_RESTART_D1', 'PRE_A2_CH3_SC1_RESTART_D1'],
  ['Pre The Phase Fold D1 audit checkpoint', 'Pre Test Fourteen D1 audit checkpoint'],
  ['Preserved B1 working mappings before A2-CH2-SC2-RESTART-D1; not whole database backup', 'Preserved B1 working mappings before A2-CH3-SC1-RESTART-D1; not whole database backup'],
  ['A2-CH2-SC2-RESTART-D1', 'A2-CH3-SC1-RESTART-D1'],
  ['9f4f13f7af829a2b5be98bb91fecff047f3af6728cf83c831e43302005ecdea1', '2b1f154f45127a8d68b15ec56929e4046185a64046228f2957ef0dc4e0a9e1b1'],
  ['16944', '23724'],
  ['191', '270'],
  ["{chapters,1,scenes,1}", "{chapters,2,scenes,0}"],
  ['2571b97a', 'f7cf08b2'],
  ['<>131', '<>171'],
  ['<>381', '<>508'],
  ["'new_versions',131", "'new_versions',171"],
  ["'reused_versions',60", "'reused_versions',99"],
  ["'lineage_edges',381", "'lineage_edges',508"]
];
for (const [from, to] of replacements) {
  if (!tail.includes(from)) throw new Error(`template token missing: ${from}`);
  tail = tail.split(from).join(to);
}
const sql = prefix + JSON.stringify(payload) + tail;
if (!sql.includes("sid uuid:='984b038a-3d0a-525b-afb5-1e90d948beab'")) throw new Error('scene id not replaced');
if (!sql.includes("oldscene:=doc#>'{chapters,2,scenes,0}'")) throw new Error('reader path not replaced');
if (!sql.includes("oldscene->>'id'<>'f7cf08b2'")) throw new Error('reader id not replaced');
if (!sql.includes("jsonb_array_length(p->'plan')<>270")) throw new Error('block count not replaced');
if (!sql.includes("octet_length(p->>'approved')<>23724")) throw new Error('byte count not replaced');
if (!/COMMIT;\n+$/.test(sql)) throw new Error('unexpected terminator');
fs.writeFileSync(path.join(dir, 'apply.sql'), sql);
fs.writeFileSync(path.join(dir, 'trial.sql'), sql.replace(/COMMIT;\n+$/, 'ROLLBACK;\n'));
