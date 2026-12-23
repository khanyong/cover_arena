/** Bound each authenticated ACT read; never return a partial book on failure. */
export async function loadNovelActFragments(client, slugs, {onProgress=()=>{}}={}) {
  const rows = [];
  for (const slug of [...new Set(slugs)]) {
    const started = Date.now();
    onProgress(slug+':start');
    const {data, error} = await client.from('novel_documents')
      .select('id, slug, data').eq('slug', slug);
    onProgress(slug+':'+(error?'error:'+error.message:'end'));
    if (error) return {data:null,error:{...error,
      message:`ACT ${slug} (${Date.now()-started}ms): ${error.message || 'query failed'}`}};
    rows.push(...(data || []));
  }
  return {data:rows,error:null};
}
