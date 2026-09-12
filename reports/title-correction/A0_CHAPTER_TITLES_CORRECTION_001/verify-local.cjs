// Read-only verification of captured pre/post data. Does not execute SQL.
const fs=require('fs'),assert=require('assert/strict');
const read=n=>JSON.parse(fs.readFileSync(__dirname+'/'+n,'utf8'));
const before=read('preflight.json'),after=read('db-readback.json'),plan=read('plan.json');
const a=before.state,b=after.post;
for(const k of ['versions_hash','lineage_hash','units_hash','snapshots_hash','other_docs_hash','doc_except_titles'])assert.equal(a[k],b[k],k);
assert.equal(before.invariants.map_invariant_hash,after.mp.map_invariant_hash);
assert.deepEqual(before.invariants.children,after.mp.children);
assert.deepEqual(a.snapshot,b.snapshot);
assert.deepEqual({...a.doc_meta,updated_at:b.doc_meta.updated_at},b.doc_meta);
for(const q of plan){
 const row=b.units.find(x=>x.unit.id===q.unit.id);
 assert.deepEqual(q.unit,row.unit);
 assert.deepEqual({...q.map,title_override:q.newTitle},row.map);
 assert.equal(b.chapters[q.index].title,q.newTitle);
}
for(let i=0;i<a.chapters.length;i++)assert.deepEqual({...a.chapters[i],title:b.chapters[i].title},b.chapters[i]);
assert.equal(a.chapters[0].title,b.chapters[0].title);
assert.equal(a.chapters[3].title,b.chapters[3].title);
assert.equal(after.commit.reader_rows,1);assert.equal(after.commit.working_title_override_rows,2);
assert.equal(read('trial.json').independent.unchanged,true);
console.log(JSON.stringify({result:'PASS',logicalTitleCorrections:2,readerRows:1,readerTitleFields:2,workingOverrideRows:2,paragraphVersionsUnchanged:true,lineagesUnchanged:true,allMapsExceptTwoTitleOverridesUnchanged:true,snapshotsUnchanged:true,sharedContentUnitsUnchanged:true,readerExceptTwoTitlesUnchanged:true,otherDocumentsUnchanged:true,userLocalhostReview:'PENDING'},null,2));
