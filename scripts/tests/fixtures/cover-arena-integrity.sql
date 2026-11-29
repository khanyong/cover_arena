-- Keep existing IDs/FKs intact; new entries get competition-scoped IDs.
ALTER TABLE public.coversong_videos DROP CONSTRAINT coversong_videos_youtube_id_key;
ALTER TABLE public.coversong_videos ADD CONSTRAINT coversong_videos_competition_youtube_key UNIQUE (competition_id, youtube_id);

CREATE TABLE public.coversong_guest_votes (
  guest_key text NOT NULL CHECK (length(guest_key) = 64),
  video_id text NOT NULL REFERENCES public.coversong_videos(id),
  competition_id integer NOT NULL REFERENCES public.coversong_competitions(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (guest_key, video_id, competition_id)
);
CREATE INDEX coversong_guest_votes_rate_idx ON public.coversong_guest_votes (guest_key, created_at);
ALTER TABLE public.coversong_guest_votes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.coversong_guest_votes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.coversong_guest_votes TO service_role;

CREATE TABLE public.coversong_final_results (
  competition_id integer PRIMARY KEY REFERENCES public.coversong_competitions(id),
  results jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.coversong_final_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public final results" ON public.coversong_final_results FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.coversong_final_results TO anon, authenticated;
GRANT ALL ON public.coversong_final_results TO service_role;

-- Close direct Data API bypasses as well as HTTP API vulnerabilities.
DROP POLICY IF EXISTS "Anyone can insert videos" ON public.coversong_videos;
DROP POLICY IF EXISTS "Anyone can update videos" ON public.coversong_videos;
DROP POLICY IF EXISTS "Anyone can insert likes" ON public.coversong_like_history;
DROP POLICY IF EXISTS "Authenticated users can insert topic votes" ON public.coversong_topic_votes;
DROP POLICY IF EXISTS "Anyone can insert config" ON public.coversong_config;
REVOKE INSERT, UPDATE, DELETE ON public.coversong_like_history, public.coversong_topic_votes FROM anon, authenticated;
-- Restrictive policies remain effective even if another permissive policy exists.
CREATE POLICY "Arena video write guard" ON public.coversong_videos AS RESTRICTIVE FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin));
CREATE POLICY "Arena title write guard" ON public.coversong_config AS RESTRICTIVE FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin));

-- A caller must not be able to grant themselves the role checked by the API.
CREATE FUNCTION public.cover_arena_protect_profile() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      IF coalesce(NEW.is_admin, false) THEN RAISE EXCEPTION 'Admin role is server-managed' USING ERRCODE = '42501'; END IF;
    ELSIF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
      RAISE EXCEPTION 'Admin role is server-managed' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER cover_arena_protect_profile BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.cover_arena_protect_profile();

CREATE FUNCTION public.cover_arena_set_title(p_title text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(318092, 1);
  IF p_title IS NULL OR length(trim(p_title)) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid title' USING ERRCODE = '22023'; END IF;
  UPDATE public.coversong_config SET value = trim(p_title) WHERE key = 'main_title';
  IF NOT FOUND THEN INSERT INTO public.coversong_config (key, value) VALUES ('main_title', trim(p_title)); END IF;
END;
$$;

CREATE FUNCTION public.cover_arena_vote(p_video_id text, p_competition_id integer, p_user_id uuid, p_guest_key text) RETURNS jsonb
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
    guest_likes = coalesce(guest_likes, 0) + CASE WHEN p_user_id IS NULL THEN 1 ELSE 0 END,
    site_score = coalesce(views, 0)::float8 + coalesce(likes, 0)::float8 * 100
      + (coalesce(arena_likes, 0)::float8 + CASE WHEN p_user_id IS NOT NULL THEN 1 ELSE 0 END) * 500
      + (coalesce(guest_likes, 0)::float8 + CASE WHEN p_user_id IS NULL THEN 1 ELSE 0 END) * 10
    WHERE id = p_video_id RETURNING * INTO v;
  WITH ranked AS (
    SELECT id, row_number() OVER (ORDER BY site_score DESC NULLS LAST, id) AS position
    FROM public.coversong_videos_filtered WHERE competition_id = p_competition_id
  ) UPDATE public.coversong_videos target SET rank = ranked.position FROM ranked WHERE target.id = ranked.id;
  RETURN jsonb_build_object('arena_likes', v.arena_likes, 'guest_likes', v.guest_likes);
END;
$$;

CREATE FUNCTION public.cover_arena_vote_topic(p_topic_id integer, p_user_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE total integer;
BEGIN
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'Login required' USING ERRCODE = '42501'; END IF;
  PERFORM 1 FROM public.coversong_topics WHERE id = p_topic_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Topic not found' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO public.coversong_topic_votes (user_id, topic_id) VALUES (p_user_id, p_topic_id);
  UPDATE public.coversong_topics SET votes_count = coalesce(votes_count, 0) + 1 WHERE id = p_topic_id RETURNING votes_count INTO total;
  RETURN jsonb_build_object('votes_count', total);
END;
$$;

CREATE FUNCTION public.cover_arena_announce(p_competition_id integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  c public.coversong_competitions%ROWTYPE;
  result_rows jsonb;
  round_no integer;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(318092, 1);
  SELECT * INTO c FROM public.coversong_competitions WHERE id = p_competition_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Competition not found' USING ERRCODE = 'P0002'; END IF;
  SELECT results INTO result_rows FROM public.coversong_final_results WHERE competition_id = p_competition_id;
  IF FOUND THEN RETURN jsonb_build_object('roundNumber', c.round_number, 'results', result_rows); END IF;
  IF c.status IS NULL OR c.status NOT IN ('active', 'ended') THEN RAISE EXCEPTION 'Competition is not ready' USING ERRCODE = '22023'; END IF;
  UPDATE public.coversong_videos SET final_rank = NULL WHERE competition_id = p_competition_id;
  WITH ranked AS (
    SELECT id, row_number() OVER (ORDER BY site_score DESC NULLS LAST, id) AS position
    FROM public.coversong_videos_filtered WHERE competition_id = p_competition_id
  ) UPDATE public.coversong_videos v SET final_rank = ranked.position FROM ranked WHERE v.id = ranked.id;
  SELECT coalesce(jsonb_agg(to_jsonb(v) ORDER BY v.final_rank), '[]'::jsonb) INTO result_rows
    FROM public.coversong_videos v WHERE competition_id = p_competition_id AND final_rank IS NOT NULL;
  SELECT coalesce(c.round_number, coalesce(max(round_number), 0) + 1) INTO round_no FROM public.coversong_competitions;
  INSERT INTO public.coversong_final_results (competition_id, results) VALUES (p_competition_id, result_rows);
  UPDATE public.coversong_competitions SET
    status = 'ended', updated_at = now(), round_number = round_no,
    announcement_date = now(), total_participants = jsonb_array_length(result_rows),
    winner_video_id = result_rows->0->>'id', winner_channel = result_rows->0->>'channel', winner_score = (result_rows->0->>'site_score')::numeric,
    runner_up_video_id = result_rows->1->>'id', runner_up_channel = result_rows->1->>'channel', runner_up_score = (result_rows->1->>'site_score')::numeric,
    third_place_video_id = result_rows->2->>'id', third_place_channel = result_rows->2->>'channel', third_place_score = (result_rows->2->>'site_score')::numeric
  WHERE id = p_competition_id;
  RETURN jsonb_build_object('roundNumber', round_no, 'results', result_rows);
END;
$$;

CREATE FUNCTION public.cover_arena_close() RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE comp record;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(318092, 1);
  FOR comp IN SELECT id FROM public.coversong_competitions WHERE status = 'active' ORDER BY id LOOP
    PERFORM public.cover_arena_announce(comp.id);
  END LOOP;
END;
$$;

CREATE FUNCTION public.cover_arena_start(p_topics text[], p_start timestamptz, p_end timestamptz, p_videos jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE comp_id integer;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(318092, 1);
  IF coalesce(cardinality(p_topics), 0) NOT BETWEEN 1 AND 5 OR p_start IS NULL OR p_end IS NULL OR p_end <= p_start OR p_end <= now()
    OR jsonb_typeof(p_videos) IS DISTINCT FROM 'array' OR jsonb_array_length(p_videos) NOT BETWEEN 1 AND 500 THEN
    RAISE EXCEPTION 'Invalid competition input' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.coversong_competitions (topic, start_time, end_time, status)
    VALUES (array_to_string(p_topics, ', '), p_start, p_end, 'preparing') RETURNING id INTO comp_id;
  INSERT INTO public.coversong_competition_topics (competition_id, topic) SELECT comp_id, unnest(p_topics);
  INSERT INTO public.coversong_videos (id, youtube_id, title, channel, channel_id, thumbnail, topic, competition_id, views, likes, arena_likes, guest_likes, candidate_score, site_score, rank)
  SELECT comp_id::text || ':' || (v->>'youtubeId'), v->>'youtubeId', v->>'title', v->>'channel', v->>'channelId', v->>'thumbnail', v->>'topic', comp_id,
    greatest(coalesce((v->>'views')::integer, 0), 0), greatest(coalesce((v->>'likes')::integer, 0), 0), 0, 0,
    coalesce((v->>'views')::float8, 0) + coalesce((v->>'likes')::float8, 0) * 100,
    coalesce((v->>'views')::float8, 0) + coalesce((v->>'likes')::float8, 0) * 100,
    row_number() OVER (ORDER BY coalesce((v->>'views')::float8, 0) + coalesce((v->>'likes')::float8, 0) * 100 DESC, v->>'youtubeId')
  FROM jsonb_array_elements(p_videos) v;
  -- All inserts must succeed before the old competition is finalized.
  PERFORM public.cover_arena_close();
  UPDATE public.coversong_competitions SET status = 'active' WHERE id = comp_id;
  PERFORM public.cover_arena_set_title(array_to_string(p_topics, ', '));
  RETURN jsonb_build_object('competitionId', comp_id, 'totalVideos', jsonb_array_length(p_videos));
END;
$$;

-- These are server-only entry points. SECURITY INVOKER deliberately avoids
-- creating any new RLS-bypassing function callable by a public client.
REVOKE ALL ON FUNCTION public.cover_arena_vote(text, integer, uuid, text), public.cover_arena_vote_topic(integer, uuid),
  public.cover_arena_start(text[], timestamptz, timestamptz, jsonb), public.cover_arena_announce(integer),
  public.cover_arena_close(), public.cover_arena_set_title(text), public.cover_arena_protect_profile() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_vote(text, integer, uuid, text), public.cover_arena_vote_topic(integer, uuid),
  public.cover_arena_start(text[], timestamptz, timestamptz, jsonb), public.cover_arena_announce(integer),
  public.cover_arena_close(), public.cover_arena_set_title(text) TO service_role;

CREATE FUNCTION public.cover_arena_refresh(p_competition_id integer, p_stats jsonb) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE c public.coversong_competitions%ROWTYPE;
BEGIN
  SELECT * INTO c FROM public.coversong_competitions WHERE id = p_competition_id FOR UPDATE;
  IF NOT FOUND OR c.status IS DISTINCT FROM 'active' OR now() < c.start_time OR now() >= c.end_time THEN RETURN; END IF;
  UPDATE public.coversong_videos v SET
    views = greatest(s.views, 0), likes = greatest(s.likes, 0),
    candidate_score = greatest(s.views, 0)::float8 + greatest(s.likes, 0)::float8 * 100,
    site_score = greatest(s.views, 0)::float8 + greatest(s.likes, 0)::float8 * 100
      + coalesce(v.arena_likes, 0)::float8 * 500 + coalesce(v.guest_likes, 0)::float8 * 10,
    previous_rank = v.rank
  FROM jsonb_to_recordset(p_stats) AS s(youtube_id text, views integer, likes integer)
  WHERE v.youtube_id = s.youtube_id AND v.competition_id = p_competition_id;
  WITH ranked AS (
    SELECT id, row_number() OVER (ORDER BY site_score DESC NULLS LAST, id) AS position
    FROM public.coversong_videos_filtered WHERE competition_id = p_competition_id
  ) UPDATE public.coversong_videos v SET rank = ranked.position FROM ranked WHERE v.id = ranked.id;
END;
$$;
REVOKE ALL ON FUNCTION public.cover_arena_refresh(integer, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_refresh(integer, jsonb) TO service_role;

-- Legacy counter functions are not alternate public write APIs.
REVOKE EXECUTE ON FUNCTION public.coversong_increment() FROM PUBLIC, anon, authenticated;

-- Old automation must fail rather than move an entry into a different round
-- or rewrite ended-round vote totals. Final-rank assignment remains permitted.
CREATE FUNCTION public.cover_arena_protect_entry() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF (NEW.id, NEW.youtube_id, NEW.competition_id) IS DISTINCT FROM (OLD.id, OLD.youtube_id, OLD.competition_id) THEN
    RAISE EXCEPTION 'Competition entry identity is immutable' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.coversong_competitions WHERE id = OLD.competition_id AND status = 'ended')
    AND (NEW.views, NEW.likes, NEW.arena_likes, NEW.guest_likes, NEW.site_score, NEW.candidate_score)
      IS DISTINCT FROM (OLD.views, OLD.likes, OLD.arena_likes, OLD.guest_likes, OLD.site_score, OLD.candidate_score) THEN
    RAISE EXCEPTION 'Ended competition scores are immutable' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER cover_arena_protect_entry BEFORE UPDATE ON public.coversong_videos
FOR EACH ROW EXECUTE FUNCTION public.cover_arena_protect_entry();
REVOKE ALL ON FUNCTION public.cover_arena_protect_entry() FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.cover_arena_initial_topic_votes() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN NEW.votes_count := 0; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER cover_arena_initial_topic_votes BEFORE INSERT ON public.coversong_topics
FOR EACH ROW EXECUTE FUNCTION public.cover_arena_initial_topic_votes();
REVOKE ALL ON FUNCTION public.cover_arena_initial_topic_votes() FROM PUBLIC, anon, authenticated;
