import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAlignment,validateAlignment} from '../../lib/novel-whole-scene/alignment.mjs';
import {sha} from '../../lib/novel-local-review/store.mjs';
test('alignment preserves full source ranges and rejects wrong hashes and overlaps',()=>{
 const versions=['ko','en'].map(l=>({id:l,language:l,text:l==='ko'?'첫 문장. 다음 문장.\n\n“말.”':'First sentence. Second sentence.\n\n“Speech.”'})).map(v=>({...v,sha256:sha(v.text)}));
 const state={versions},pair={id:'pair',ko:'ko',en:'en'};const a=makeAlignment('A0-C03-S02',state,pair);assert.equal(validateAlignment(a,state),true);assert.ok(a.rows.every(r=>r.status==='UNREVIEWED'));
 const bad=structuredClone(a);bad.versions.ko.sha256='wrong';assert.throws(()=>validateAlignment(bad,state));
 const overlap=structuredClone(a);overlap.rows[1].ko[0].start=0;assert.throws(()=>validateAlignment(overlap,state));
});
