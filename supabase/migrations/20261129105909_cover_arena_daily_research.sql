-- Independent of voting rounds: daily discovery continues when no round is open.
CREATE TABLE public.coversong_research_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  search_title text NOT NULL DEFAULT '' CHECK (length(search_title) <= 200),
  enabled boolean NOT NULL DEFAULT false,
  interval_hours integer NOT NULL DEFAULT 24 CHECK (interval_hours IN (1,6,24)),
  revision bigint NOT NULL DEFAULT 1,
  published_title text,
  next_run_at timestamptz,
  last_started_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  last_result_count integer NOT NULL DEFAULT 0,
  last_added_count integer NOT NULL DEFAULT 0,
  failures integer NOT NULL DEFAULT 0,
  lease_token uuid,
  lease_until timestamptz,
  last_dispatch_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.coversong_research_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.coversong_research_settings FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.coversong_research_settings TO service_role;
INSERT INTO public.coversong_research_settings(id) VALUES(true);

CREATE TABLE public.coversong_discovery_videos (
  youtube_id text PRIMARY KEY,
  title text NOT NULL,
  channel text NOT NULL,
  channel_id text,
  thumbnail text,
  description text,
  published_at timestamptz,
  views integer NOT NULL DEFAULT 0 CHECK(views >= 0),
  likes integer NOT NULL DEFAULT 0 CHECK(likes >= 0),
  search_title text NOT NULL,
  previous_rank integer,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_checked_at timestamptz NOT NULL DEFAULT now(),
  is_current boolean NOT NULL DEFAULT true
);
ALTER TABLE public.coversong_discovery_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public discovery videos" ON public.coversong_discovery_videos FOR SELECT TO anon,authenticated USING (true);
REVOKE ALL ON public.coversong_discovery_videos FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.coversong_discovery_videos TO anon,authenticated;
GRANT ALL ON public.coversong_discovery_videos TO service_role;
CREATE VIEW public.coversong_discovery_videos_public WITH (security_invoker=true) AS
 SELECT 'discovery:'||v.youtube_id AS id,v.youtube_id,v.title,v.channel,v.channel_id,v.thumbnail,v.description,v.published_at,
  v.views,v.likes,0::integer AS arena_likes,0::integer AS guest_likes,null::integer AS competition_id,
  v.search_title AS topic,v.first_seen_at AS created_at,v.last_checked_at AS updated_at,
  v.views::float8+v.likes::float8*100 AS site_score,
  row_number() OVER (ORDER BY v.views::float8+v.likes::float8*100 DESC,v.youtube_id)::integer AS rank,v.previous_rank
 FROM public.coversong_discovery_videos v
 WHERE v.is_current
  AND NOT EXISTS (SELECT 1 FROM public.coversong_blocked_videos b WHERE b.is_active AND b.youtube_id=v.youtube_id)
  AND NOT EXISTS (SELECT 1 FROM public.coversong_blocked_channels b WHERE b.is_active AND (b.channel_id=v.channel_id OR b.channel_name=v.channel));
GRANT SELECT ON public.coversong_discovery_videos_public TO anon,authenticated,service_role;
GRANT SELECT ON public.coversong_blocked_videos,public.coversong_blocked_channels TO anon,authenticated;

CREATE FUNCTION public.cover_arena_configure_research(p_title text,p_enabled boolean,p_interval_hours integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF p_title IS NULL OR length(trim(p_title)) NOT BETWEEN 1 AND 200 OR p_enabled IS NULL OR p_interval_hours IS NULL OR p_interval_hours NOT IN (1,6,24) THEN
  RAISE EXCEPTION 'Invalid search settings' USING ERRCODE='22023';
 END IF;
 UPDATE public.coversong_research_settings SET search_title=trim(p_title),enabled=p_enabled,interval_hours=p_interval_hours,
  revision=revision+1,next_run_at=CASE WHEN p_enabled THEN now() ELSE null END,
  lease_token=null,lease_until=null,last_error=null,failures=0,last_dispatch_at=null,updated_at=now() WHERE id;
 -- The existing manual title field now drives discovery through this separate setting.
 UPDATE public.coversong_config SET value=trim(p_title) WHERE key='main_title';
 IF NOT FOUND THEN INSERT INTO public.coversong_config(key,value) VALUES('main_title',trim(p_title)); END IF;
 SELECT to_jsonb(s)-'lease_token' INTO result FROM public.coversong_research_settings s WHERE id;
 RETURN result;
END;
$$;

CREATE FUNCTION public.cover_arena_claim_research(p_force boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE s public.coversong_research_settings%ROWTYPE; token uuid;
BEGIN
 SELECT * INTO s FROM public.coversong_research_settings WHERE id FOR UPDATE;
 IF NOT s.enabled OR length(trim(s.search_title))=0 OR s.lease_until>now() OR (NOT p_force AND s.next_run_at>now() AND NOT (s.lease_token IS NOT NULL AND s.lease_until<=now())) THEN RETURN null; END IF;
 token:=gen_random_uuid();
 UPDATE public.coversong_research_settings SET lease_token=token,lease_until=now()+interval '10 minutes',last_started_at=now(),last_error=null,
  next_run_at=now()+make_interval(hours=>s.interval_hours),updated_at=now() WHERE id;
 RETURN jsonb_build_object('token',token,'revision',s.revision,'searchTitle',s.search_title,'previousTitle',s.published_title);
END;
$$;

CREATE FUNCTION public.cover_arena_fail_research(p_token uuid,p_revision bigint,p_message text) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 UPDATE public.coversong_research_settings SET lease_token=null,lease_until=null,last_error=left(p_message,500),failures=failures+1,
  next_run_at=now()+interval '1 hour',updated_at=now() WHERE id AND lease_token=p_token AND revision=p_revision;
 RETURN FOUND;
END;
$$;

CREATE FUNCTION public.cover_arena_publish_research(p_token uuid,p_revision bigint,p_videos jsonb) RETURNS jsonb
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
 UPDATE public.coversong_discovery_videos SET is_current=false;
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
   INSERT INTO public.coversong_videos(id,youtube_id,title,channel,channel_id,thumbnail,topic,competition_id,views,likes,candidate_score,site_score)
   SELECT comp.id::text||':'||d.youtube_id,d.youtube_id,d.title,d.channel,d.channel_id,d.thumbnail,s.search_title,comp.id,d.views,d.likes,
    d.views::float8+d.likes::float8*100,d.views::float8+d.likes::float8*100 FROM public.coversong_discovery_videos d
    WHERE NOT EXISTS(SELECT 1 FROM public.coversong_videos v WHERE v.competition_id=comp.id AND v.youtube_id=d.youtube_id);
   UPDATE public.coversong_videos v SET views=d.views,likes=d.likes,title=d.title,thumbnail=d.thumbnail,channel_id=d.channel_id,
    candidate_score=d.views::float8+d.likes::float8*100,
    site_score=d.views::float8+d.likes::float8*100+coalesce(v.arena_likes,0)::float8*500+coalesce(v.guest_likes,0)::float8*10
   FROM public.coversong_discovery_videos d WHERE v.competition_id=comp.id AND v.youtube_id=d.youtube_id;
   WITH ranks AS(SELECT id,row_number()OVER(ORDER BY site_score DESC NULLS LAST,id)::integer AS rank FROM public.coversong_videos_filtered WHERE competition_id=comp.id)
   UPDATE public.coversong_videos v SET rank=r.rank FROM ranks r WHERE v.id=r.id;
   synced:=synced+1;
  END LOOP;
 END IF;
 UPDATE public.coversong_research_settings SET published_title=search_title,last_success_at=now(),last_result_count=jsonb_array_length(p_videos),last_added_count=added,
  next_run_at=now()+make_interval(hours=>interval_hours),lease_token=null,lease_until=null,last_error=null,failures=0,updated_at=now() WHERE id;
 RETURN jsonb_build_object('count',jsonb_array_length(p_videos),'added',added,'competitionsSynced',synced,'discarded',false);
END;
$$;

REVOKE ALL ON FUNCTION public.cover_arena_configure_research(text,boolean,integer),public.cover_arena_claim_research(boolean),
 public.cover_arena_fail_research(uuid,bigint,text),public.cover_arena_publish_research(uuid,bigint,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_configure_research(text,boolean,integer),public.cover_arena_claim_research(boolean),
 public.cover_arena_fail_research(uuid,bigint,text),public.cover_arena_publish_research(uuid,bigint,jsonb) TO service_role;
