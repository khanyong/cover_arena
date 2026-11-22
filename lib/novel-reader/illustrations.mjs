import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {digest,readerRoot,readerError,readScene} from './store.mjs';
export const ILLUSTRATIONS=Object.freeze([
 {id:'ngc-aerial-v1',scene:'PRO-C01-S01',position:'before',path:'illustrations/prologue/ngc-facility/v1/ngc-geneva-basin-aerial-v1.png',width:1448,height:1086,caption:{ko:'NGC 시설 조감도 — 중앙 통제 센터와 검출기 부지의 개념적 배치.',en:'NGC aerial view — conceptual layout of the central control center and detector site.'}},
 {id:'ngc-cutaway-v1',scene:'PRO-C01-S01',position:'before',path:'illustrations/prologue/ngc-facility/v1/ngc-detector-control-cutaway-v1.png',width:1536,height:1024,caption:{ko:'NGC 지하 검출기와 제어 시설 — 지상 지원 시설·광섬유 연결·로컬 제어 및 보호 계통.',en:'NGC underground detector and control facilities — surface support, fiber links, local control and protection.'}},
 {id:'helios-complex-v1',scene:'A0-C01-S02',position:'before',path:'illustrations/A0-C01-S02/helios-complex/v1/Helios Complex Architectural Sketch.png',width:1254,height:1254,caption:{ko:'헬리오스 단지 — 붕괴 전 건축 스케치',en:'Helios Complex — Architectural Sketch Before the Collapse'}},
]);
export async function syncIllustrations(client,root=readerRoot()) {
 const entries=[];
 for(const asset of ILLUSTRATIONS){
  const {data,error}=await client.storage.from('novel-assets').download(asset.path);
  if(error||!data)throw readerError('READER_ILLUSTRATION_SOURCE_UNAVAILABLE',503);
  const bytes=Buffer.from(await data.arrayBuffer());
  if(bytes.length<24||bytes.length>20000000||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==asset.width||bytes.readUInt32BE(20)!==asset.height)throw readerError('READER_ILLUSTRATION_INVALID',409);
  const hash=digest(bytes),file=asset.id+'-'+hash+'.png';await mkdir(resolve(root,'illustrations'),{recursive:true});
  try{await writeFile(resolve(root,'illustrations',file),bytes,{flag:'wx',mode:0o600});}catch(e){if(e.code!=='EEXIST'||digest(await readFile(resolve(root,'illustrations',file)))!==hash)throw e;}
  entries.push({...asset,sha256:hash,bytes:bytes.length,file});
 }
 const value=JSON.stringify({format:'ROS_READER_ILLUSTRATIONS_V1',entries}),file=resolve(root,'illustrations','manifest.json');
 try{await writeFile(file,value,{flag:'wx',mode:0o600});}catch(e){if(e.code!=='EEXIST')throw e;if(await readFile(file,'utf8')!==value)throw readerError('READER_ILLUSTRATION_SOURCE_CHANGED',409);}
 return {status:'PASS',entries:entries.map(({path,file,...e})=>e)};
}
export async function listSceneIllustrations(scene,root=readerRoot()){
 const expected=ILLUSTRATIONS.filter(a=>a.scene===scene);if(!expected.length)return [];
 const manifest=JSON.parse(await readFile(resolve(root,'illustrations','manifest.json'),'utf8'));
 return expected.map(a=>{const entry=manifest.entries.find(e=>e.id===a.id&&e.scene===scene);if(!entry)throw readerError('READER_ILLUSTRATION_UNAVAILABLE',503);return {id:entry.id,width:entry.width,height:entry.height,position:entry.position,caption:entry.caption};});
}
export async function readIllustration(scene,assetId,identity,root=readerRoot()){
 // The image inherits the exact scene permission, including withdrawal/revocation.
 await readScene(scene,'ko',identity,root);
 return readIllustrationBytes(scene,assetId,root);
}
export async function readIllustrationBytes(scene,assetId,root=readerRoot()){
 const expected=ILLUSTRATIONS.find(a=>a.scene===scene&&a.id===assetId);if(!expected)throw readerError('INVALID_ILLUSTRATION',404);
 const manifest=JSON.parse(await readFile(resolve(root,'illustrations','manifest.json'),'utf8')),entry=manifest.entries.find(e=>e.id===assetId&&e.scene===scene);
 if(!entry||entry.file!==assetId+'-'+entry.sha256+'.png'||!/^[a-f0-9]{64}$/.test(entry.sha256))throw readerError('READER_ILLUSTRATION_INVALID',503);
 const bytes=await readFile(resolve(root,'illustrations',entry.file));if(digest(bytes)!==entry.sha256)throw readerError('READER_ILLUSTRATION_INVALID',503);
 return {bytes,sha256:entry.sha256};
}
