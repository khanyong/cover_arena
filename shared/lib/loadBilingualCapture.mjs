/** Hydrate a hash-pinned MVCC manifest without one enormous database JSON value.
 * All calls retain the caller's authentication and RLS. Any drift fails closed. */
export async function loadBilingualCapture(client, {signal,onProgress=()=>{}} = {}) {
 const rpc = async (name, args) => {
  onProgress(name+':start');
  let query = client.rpc(name, args);
  if (signal && query.abortSignal) query = query.abortSignal(signal);
  const result = await query;onProgress(name+':'+(result.error?'error':'end'));
  if (result.error) throw result.error;
  return result.data;
 };
 try {
  const manifest = await rpc('ros_bilingual_capture_book');
  if (manifest?.format === 'ros-bilingual-book-capture-v1') return {data: manifest,error:null};
  if (manifest?.format !== 'ros-bilingual-book-manifest-v2' || !Array.isArray(manifest.documents) || !Array.isArray(manifest.managed))
   throw new Error('BILINGUAL_BOOK_MANIFEST_INVALID');
  // Limit concurrent fragment reads; retain manifest order and hash checks.
  const ordered = async (entries, read) => {
   const output = new Array(entries.length);let next=0;
   await Promise.all(Array.from({length:Math.min(2,entries.length)}, async()=>{
    while(next<entries.length){const index=next++;output[index]=await read(entries[index]);}
   }));
   return output;
  };
  const documents = await ordered(manifest.documents,async entry=>({id:entry.id,slug:entry.slug,data:JSON.parse(await rpc('ros_bilingual_capture_document',{p_id:entry.id,p_sha256:entry.sha256}))}));
  const managed = await ordered(manifest.managed,async entry=>JSON.parse(await rpc('ros_bilingual_capture_scene',{p_id:entry.id,p_sha256:entry.sha256})));
  return {data:{format:'ros-bilingual-book-capture-v1',documents,managed},error:null};
 } catch(error) {return {data:null,error};}
}
