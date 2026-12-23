import {sha} from '../novel-local-review/store.mjs';
export function makeAlignment(scene,state,pair){
 const versions=Object.fromEntries(['ko','en'].map(l=>[l,state.versions.find(v=>v.id===pair[l])]));
 const paragraphs={};
 for(const l of ['ko','en']){let offset=0;paragraphs[l]=versions[l].text.split('\n\n').map(text=>{const p={start:offset,end:offset+text.length,text};offset+=text.length+2;return p;});}
 const exception=scene==='A0-C02-S02'?406:scene==='A0-C03-S01'?196:0;
 const groups=[];let k=0,e=0;
 while(k<paragraphs.ko.length&&e<paragraphs.en.length){const count=k+1===exception?2:1;groups.push({ko:paragraphs.ko.slice(k,k+count),en:[paragraphs.en[e]],exception:count===2});k+=count;e++;}
 if(k!==paragraphs.ko.length||e!==paragraphs.en.length)throw Error('ALIGNMENT_COVERAGE_REQUIRED');
 const segments=(p,l)=>{const seg=new Intl.Segmenter(l,{granularity:'sentence'});return [...seg.segment(p.text)].map(x=>({start:p.start+x.index,end:p.start+x.index+x.segment.length}));};
 const rows=[];
 for(const g of groups){const ko=g.ko.flatMap(p=>segments(p,'ko')),en=g.en.flatMap(p=>segments(p,'en'));
 // Equal sentence counts are only an automatic candidate, never semantic certification.
 const n=!g.exception&&ko.length===en.length?ko.length:1;
 for(let i=0;i<n;i++)rows.push({id:`row-${rows.length+1}`,status:'UNREVIEWED',basis:g.exception?'AUTHOR_REPORTED_EXCEPTION':'AUTOMATIC_CANDIDATE',ko:n===1?ko:[ko[i]],en:n===1?en:[en[i]]});
 }
 const basis={schema:1,scene,setId:pair.id,offsetUnit:'UTF16_CODE_UNITS',versions:Object.fromEntries(['ko','en'].map(l=>[l,{id:versions[l].id,sha256:versions[l].sha256}])),rows};
 return {...basis,id:sha(JSON.stringify(basis)),status:'CANDIDATE_UNREVIEWED'};
}
export function validateAlignment(a,state){
 for(const l of ['ko','en']){const v=state.versions.find(v=>v.id===a.versions[l].id);if(!v||sha(v.text)!==a.versions[l].sha256)throw Error('ALIGNMENT_CONTENT_CHANGED');let end=0;
 for(const row of a.rows)for(const r of row[l]){if(!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<end||r.end<=r.start||r.end>v.text.length||v.text.slice(end,r.start).trim())throw Error('ALIGNMENT_RANGE_ERROR');end=r.end;}
 if(v.text.slice(end).trim())throw Error('ALIGNMENT_MISSING_TEXT');}
 return true;
}
