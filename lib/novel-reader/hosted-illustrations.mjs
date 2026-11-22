import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {digest,readerError} from './core.mjs';
// Fixed, server-only asset directory; never trace or read an author/local store.
const assetDirectory=join(process.cwd(),'assets/novel-reader/illustrations');
const allowed=new Map([['ngc-aerial-v1','PRO-C01-S01'],['ngc-cutaway-v1','PRO-C01-S01'],['helios-complex-v1','A0-C01-S02']]);
async function entries(){return JSON.parse(await readFile(join(assetDirectory,'manifest.json'),'utf8')).entries;}
export async function listSceneIllustrations(scene){
 if(![...allowed.values()].includes(scene))return [];
 return (await entries()).filter(e=>e.scene===scene&&allowed.get(e.id)===scene).map(({id,width,height,position,caption})=>({id,width,height,position,caption}));
}
export async function readIllustrationBytes(scene,assetId){
 if(allowed.get(assetId)!==scene)throw readerError('INVALID_ILLUSTRATION',404);
 const entry=(await entries()).find(e=>e.scene===scene&&e.id===assetId);
 if(!entry||!/^[a-f0-9]{64}$/.test(entry.sha256)||entry.file!==assetId+'-'+entry.sha256+'.png')throw readerError('READER_ILLUSTRATION_INVALID',503);
 const bytes=await readFile(join(assetDirectory,entry.file));
 if(digest(bytes)!==entry.sha256)throw readerError('READER_ILLUSTRATION_INVALID',503);
 return {bytes,sha256:entry.sha256};
}
