import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.52.0';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceKey || req.headers.get('authorization') !== `Bearer ${serviceKey}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  const key = Deno.env.get('YOUTUBE_API_KEY');
  if (!key) return new Response('YouTube key missing', { status: 503 });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey);
  try {
    const { data: competitions, error } = await db.from('coversong_competitions').select('id').eq('status', 'active').lte('start_time', new Date().toISOString()).gt('end_time', new Date().toISOString());
    if (error) throw error;
    for (const competition of competitions || []) {
      const { data: videos, error: readError } = await db.from('coversong_videos')
        .select('youtube_id').eq('competition_id', competition.id);
      if (readError) throw readError;
      const stats = [];
      for (let offset = 0; offset < (videos || []).length; offset += 50) {
        const ids = videos!.slice(offset, offset + 50).map(v => v.youtube_id).join(',');
        const query = new URLSearchParams({ part: 'statistics', id: ids, key });
        const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${query}`, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`YouTube failed (${response.status})`);
        const data = await response.json();
        for (const item of data.items || []) stats.push({
          youtube_id: item.id,
          views: Math.min(Number(item.statistics.viewCount) || 0, 2147483647),
          likes: Math.min(Number(item.statistics.likeCount) || 0, 2147483647)
        });
      }
      // Only metrics change. Existing votes and ended competitions stay intact.
      const { error: updateError } = await db.rpc('cover_arena_refresh', { p_competition_id: competition.id, p_stats: stats });
      if (updateError) throw updateError;
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error('[update-videos]', error);
    return Response.json({ success: false }, { status: 500 });
  }
});
