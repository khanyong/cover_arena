const fs=require('fs');
const path=require('path');
const dir=__dirname;
const rows=['readback-active-001-060.json','readback-active-061-120.json','readback-active-121-180.json','readback-active-181-233.json']
  .flatMap(n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'))).sort((a,b)=>a.position-b.position);
const working=rows.map(r=>r.version.body_markdown).join('\n\n')+'\n';
const reader=rows.map(r=>r.reader.content).join('\n\n')+'\n';
fs.writeFileSync(path.join(dir,'db-working-readback.md'),working);
fs.writeFileSync(path.join(dir,'db-reader-readback.md'),reader);
