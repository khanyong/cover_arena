-- Cover Arena scoring v2. Raw metrics and vote ledgers remain unchanged.
-- candidate_score is the cached YouTube relative score for this round;
-- site_score adds diminishing-return support. Closed rounds are immutable here.
CREATE FUNCTION public.cover_arena_recalculate_ranking(p_competition_id integer,p_refresh_youtube boolean DEFAULT false) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE c public.coversong_competitions%ROWTYPE;
BEGIN
 SELECT * INTO c FROM public.coversong_competitions WHERE id=p_competition_id FOR UPDATE;
 IF NOT FOUND OR c.status IS DISTINCT FROM 'active' OR now()<c.start_time OR now()>=c.end_time THEN RETURN; END IF;
 IF p_refresh_youtube THEN
  WITH maxima AS (SELECT max(greatest(coalesce(views,0),0))::float8 max_views,max(greatest(coalesce(likes,0),0))::float8 max_likes FROM public.coversong_videos_filtered WHERE competition_id=p_competition_id)
  UPDATE public.coversong_videos v SET candidate_score=
   CASE WHEN m.max_views>0 THEN 30*ln(1+greatest(coalesce(v.views,0),0)::float8)/ln(1+m.max_views) ELSE 0 END+
   CASE WHEN m.max_likes>0 THEN 70*ln(1+greatest(coalesce(v.likes,0),0)::float8)/ln(1+m.max_likes) ELSE 0 END
  FROM maxima m WHERE v.competition_id=p_competition_id AND EXISTS(SELECT 1 FROM public.coversong_videos_filtered f WHERE f.id=v.id);
 END IF;
 UPDATE public.coversong_videos SET site_score=coalesce(candidate_score,0)::float8+3*sqrt(2*greatest(coalesce(arena_likes,0),0)::float8+greatest(coalesce(guest_likes,0),0)::float8)
 WHERE competition_id=p_competition_id AND EXISTS(SELECT 1 FROM public.coversong_videos_filtered f WHERE f.id=coversong_videos.id);
 WITH ranked AS(SELECT id,row_number()OVER(ORDER BY site_score DESC NULLS LAST,id)::integer position FROM public.coversong_videos_filtered WHERE competition_id=p_competition_id)
 UPDATE public.coversong_videos v SET rank=r.position FROM ranked r WHERE v.id=r.id;
END;
$$;
REVOKE ALL ON FUNCTION public.cover_arena_recalculate_ranking(integer,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_recalculate_ranking(integer,boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.cover_arena_vote(p_video_id text, p_competition_id integer, p_user_id uuid, p_guest_key text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  c public.coversong_competitions%ROWTYPE;
  v public.coversong_videos%ROWTYPE;
  rate_count integer;
BEGIN
  -- Serialize finalization and votes for this competition; counters and history
  -- commit together. No read-modify-write counter in application code.
  SELECT * INTO c FROM public.coversong_competitions WHERE id = p_competition_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Competition not found' USING ERRCODE = 'P0002'; END IF;
  IF c.status IS DISTINCT FROM 'active' OR now() < c.start_time OR now() >= c.end_time THEN RAISE EXCEPTION 'Voting is closed' USING ERRCODE = '22023'; END IF;
  SELECT base.* INTO v FROM public.coversong_videos base WHERE base.id = p_video_id AND base.competition_id = p_competition_id
    AND EXISTS (SELECT 1 FROM public.coversong_videos_filtered visible WHERE visible.id = base.id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Video not found or blocked' USING ERRCODE = 'P0002'; END IF;
  IF p_user_id IS NOT NULL THEN
    INSERT INTO public.coversong_like_history (user_id, video_id, competition_id, like_type)
    VALUES (p_user_id, p_video_id, p_competition_id, 'arena');
  ELSE
    IF p_guest_key IS NULL OR p_guest_key !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid guest identity' USING ERRCODE = '22023'; END IF;
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_guest_key, 318092));
    SELECT count(*) INTO rate_count FROM public.coversong_guest_votes
      WHERE guest_key = p_guest_key AND created_at > now() - interval '1 minute';
    IF rate_count >= 20 THEN RAISE EXCEPTION 'Too many votes. Please try again later.' USING ERRCODE = 'P0001'; END IF;
    INSERT INTO public.coversong_guest_votes (guest_key, video_id, competition_id) VALUES (p_guest_key, p_video_id, p_competition_id);
  END IF;
  UPDATE public.coversong_videos SET
    arena_likes = coalesce(arena_likes, 0) + CASE WHEN p_user_id IS NOT NULL THEN 1 ELSE 0 END,
    guest_likes = coalesce(guest_likes, 0) + CASE WHEN p_user_id IS NULL THEN 1 ELSE 0 END
    WHERE id = p_video_id RETURNING * INTO v;
  PERFORM public.cover_arena_recalculate_ranking(p_competition_id,false);
  RETURN jsonb_build_object('arena_likes', v.arena_likes, 'guest_likes', v.guest_likes);
END;
$$;
-- Keep published dates and descriptions when syncing discoveries into active rounds.
CREATE OR REPLACE FUNCTION public.cover_arena_publish_research(p_token uuid,p_revision bigint,p_videos jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE s public.coversong_research_settings%ROWTYPE; added integer; comp record; synced integer:=0;
BEGIN
 SELECT * INTO s FROM public.coversong_research_settings WHERE id FOR UPDATE;
 IF p_token IS NULL OR s.lease_token IS NULL OR s.lease_token IS DISTINCT FROM p_token OR s.revision<>p_revision OR NOT s.enabled OR s.lease_until<=now() THEN RETURN jsonb_build_object('discarded',true); END IF;
 IF jsonb_typeof(p_videos) IS DISTINCT FROM 'array' OR jsonb_array_length(p_videos) NOT BETWEEN 1 AND 300 THEN
  RAISE EXCEPTION 'No publishable videos' USING ERRCODE='22023';
 END IF;
 SELECT count(*) INTO added FROM jsonb_array_elements(p_videos) v
  WHERE NOT EXISTS(SELECT 1 FROM public.coversong_discovery_videos d WHERE d.youtube_id=v->>'youtubeId' AND d.search_title=s.search_title);
 WITH ranks AS (SELECT youtube_id,rank FROM public.coversong_discovery_videos_public)
 UPDATE public.coversong_discovery_videos d SET previous_rank=r.rank FROM ranks r WHERE d.youtube_id=r.youtube_id;
 UPDATE public.coversong_discovery_videos SET is_current=false WHERE is_current;
 INSERT INTO public.coversong_discovery_videos(youtube_id,title,channel,channel_id,thumbnail,description,published_at,views,likes,search_title,is_current)
 SELECT v->>'youtubeId',v->>'title',v->>'channel',v->>'channelId',v->>'thumbnail',v->>'description',nullif(v->>'publishedAt','')::timestamptz,
  greatest(coalesce((v->>'views')::integer,0),0),greatest(coalesce((v->>'likes')::integer,0),0),s.search_title,true FROM jsonb_array_elements(p_videos) v
 ON CONFLICT(youtube_id) DO UPDATE SET title=excluded.title,channel=excluded.channel,channel_id=excluded.channel_id,thumbnail=excluded.thumbnail,
  description=excluded.description,published_at=excluded.published_at,views=excluded.views,likes=excluded.likes,search_title=excluded.search_title,
  previous_rank=CASE WHEN coversong_discovery_videos.search_title=excluded.search_title THEN coversong_discovery_videos.previous_rank ELSE null END,
  last_checked_at=now(),is_current=true;
 DELETE FROM public.coversong_discovery_videos WHERE NOT is_current;
 -- Only a matching, open round with the upgraded entry schema can receive discoveries.
 -- Legacy rounds and expired rounds are left intact.
 IF EXISTS(SELECT 1 FROM pg_catalog.pg_constraint WHERE conname='coversong_videos_competition_youtube_key' AND conrelid='public.coversong_videos'::regclass) THEN
  FOR comp IN SELECT id FROM public.coversong_competitions c WHERE c.status='active' AND c.start_time<=now() AND c.end_time>now()
   AND (c.topic=s.search_title OR EXISTS(SELECT 1 FROM public.coversong_competition_topics t WHERE t.competition_id=c.id AND t.topic=s.search_title)) ORDER BY id FOR UPDATE LOOP
   INSERT INTO public.coversong_videos(id,youtube_id,title,channel,channel_id,thumbnail,topic,competition_id,views,likes,candidate_score,site_score,description,published_at)
   SELECT comp.id::text||':'||d.youtube_id,d.youtube_id,d.title,d.channel,d.channel_id,d.thumbnail,s.search_title,comp.id,d.views,d.likes,
    d.views::float8+d.likes::float8*100,d.views::float8+d.likes::float8*100,d.description,d.published_at FROM public.coversong_discovery_videos d
    WHERE NOT EXISTS(SELECT 1 FROM public.coversong_videos v WHERE v.competition_id=comp.id AND v.youtube_id=d.youtube_id);
   UPDATE public.coversong_videos v SET views=d.views,likes=d.likes,title=d.title,thumbnail=d.thumbnail,channel_id=d.channel_id,description=d.description,published_at=d.published_at,
    candidate_score=d.views::float8+d.likes::float8*100,
    site_score=d.views::float8+d.likes::float8*100+coalesce(v.arena_likes,0)::float8*500+coalesce(v.guest_likes,0)::float8*10
   FROM public.coversong_discovery_videos d WHERE v.competition_id=comp.id AND v.youtube_id=d.youtube_id;
   PERFORM public.cover_arena_recalculate_ranking(comp.id,true);
   UPDATE public.coversong_competitions SET total_participants=(SELECT count(*) FROM public.coversong_videos_filtered WHERE competition_id=comp.id),updated_at=now() WHERE id=comp.id;
   synced:=synced+1;
  END LOOP;
 END IF;
 UPDATE public.coversong_research_settings SET published_title=search_title,last_success_at=now(),last_result_count=jsonb_array_length(p_videos),last_added_count=added,
  next_run_at=now()+make_interval(hours=>interval_hours),lease_token=null,lease_until=null,last_error=null,failures=0,updated_at=now() WHERE id;
 RETURN jsonb_build_object('count',jsonb_array_length(p_videos),'added',added,'competitionsSynced',synced,'discarded',false);
END;
$$;

-- Re-score only currently open rounds; never rewrite historical results.
DO $$ DECLARE c record; BEGIN
 FOR c IN SELECT id FROM public.coversong_competitions WHERE status='active' AND start_time<=now() AND end_time>now() ORDER BY id LOOP
  PERFORM public.cover_arena_recalculate_ranking(c.id,true);
 END LOOP;
END $$;
