-- Cover Arena only: round-scoped entries and server-verified atomic votes.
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


REVOKE ALL ON FUNCTION public.cover_arena_vote(text,integer,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_vote(text,integer,uuid,text) TO service_role;
REVOKE INSERT,UPDATE,DELETE ON public.coversong_videos,public.coversong_like_history FROM anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.coversong_increment() FROM PUBLIC,anon,authenticated;
