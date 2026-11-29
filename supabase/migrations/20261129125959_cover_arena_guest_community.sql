-- All raw identity hashes remain service-only. Public responses are explicit projections.
CREATE TABLE public.coversong_community_settings(id boolean PRIMARY KEY DEFAULT true CHECK(id),guest_enabled boolean NOT NULL DEFAULT true,started_at timestamptz NOT NULL DEFAULT now());
INSERT INTO public.coversong_community_settings(id) VALUES(true);
CREATE TABLE public.coversong_community_posts(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),kind text NOT NULL CHECK(kind IN('song','opinion')),
 title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 120),artist text NOT NULL DEFAULT '' CHECK(length(artist)<=80),body text NOT NULL DEFAULT '' CHECK(length(body)<=1000),
 nickname text NOT NULL DEFAULT '방문자' CHECK(length(nickname) BETWEEN 1 AND 24),actor_key text NOT NULL CHECK(actor_key ~ '^[0-9a-f]{64}$'),ip_key text NOT NULL CHECK(ip_key ~ '^[0-9a-f]{64}$'),
 status text NOT NULL DEFAULT 'published' CHECK(status IN('published','reviewing','planned','done','selected','hidden')),admin_reply text NOT NULL DEFAULT '' CHECK(length(admin_reply)<=1000),created_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX coversong_community_song_unique ON public.coversong_community_posts(lower(title),lower(artist)) WHERE kind='song' AND status<>'hidden';
CREATE INDEX coversong_community_posts_recent ON public.coversong_community_posts(created_at DESC);
CREATE INDEX coversong_community_posts_rate ON public.coversong_community_posts(ip_key,created_at);
CREATE TABLE public.coversong_community_comments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),post_id uuid NOT NULL REFERENCES public.coversong_community_posts(id),body text NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 500),nickname text NOT NULL CHECK(length(nickname) BETWEEN 1 AND 24),actor_key text NOT NULL,ip_key text NOT NULL,visible boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX coversong_community_comments_post ON public.coversong_community_comments(post_id,created_at);
CREATE INDEX coversong_community_comments_rate ON public.coversong_community_comments(ip_key,created_at);
CREATE TABLE public.coversong_community_reactions(post_id uuid NOT NULL REFERENCES public.coversong_community_posts(id),actor_key text NOT NULL,ip_key text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(post_id,actor_key));
CREATE INDEX coversong_community_reactions_rate ON public.coversong_community_reactions(ip_key,created_at);
CREATE TABLE public.coversong_community_visitors(visitor_key text PRIMARY KEY CHECK(visitor_key ~ '^[0-9a-f]{64}$'),first_seen_at timestamptz NOT NULL DEFAULT now(),last_seen_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.coversong_community_visit_days(visitor_key text NOT NULL REFERENCES public.coversong_community_visitors(visitor_key),day date NOT NULL,ip_key text NOT NULL,PRIMARY KEY(visitor_key,day));
CREATE INDEX coversong_community_visit_days_day ON public.coversong_community_visit_days(day);
ALTER TABLE public.coversong_community_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coversong_community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coversong_community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coversong_community_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coversong_community_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coversong_community_visit_days ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.coversong_community_settings,public.coversong_community_posts,public.coversong_community_comments,public.coversong_community_reactions,public.coversong_community_visitors,public.coversong_community_visit_days FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.coversong_community_settings,public.coversong_community_posts,public.coversong_community_comments,public.coversong_community_reactions,public.coversong_community_visitors,public.coversong_community_visit_days TO service_role;

CREATE FUNCTION public.cover_arena_community_stats(p_competition_id integer DEFAULT null) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE comp integer; members integer; guests integer;
BEGIN
 comp:=p_competition_id;
 IF comp IS NULL THEN SELECT id INTO comp FROM public.coversong_competitions WHERE status='active' ORDER BY start_time DESC LIMIT 1; END IF;
 SELECT count(DISTINCT user_id) INTO members FROM public.coversong_like_history WHERE competition_id=comp AND like_type='arena';
 SELECT count(DISTINCT guest_key) INTO guests FROM public.coversong_guest_votes WHERE competition_id=comp;
 RETURN jsonb_build_object('todayVisitors',(SELECT count(*) FROM public.coversong_community_visit_days WHERE day=(now() AT TIME ZONE 'Asia/Seoul')::date),
 'totalVisitors',(SELECT count(*) FROM public.coversong_community_visitors),'participants',members+guests,'competitionId',comp,
 'startedAt',(SELECT started_at FROM public.coversong_community_settings WHERE id));
END;$$;

CREATE FUNCTION public.cover_arena_community_action(p_action text,p_actor_key text,p_ip_key text,p_payload jsonb DEFAULT '{}'::jsonb,p_admin boolean DEFAULT false,p_member boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE post uuid; rows jsonb; entry public.coversong_community_posts%ROWTYPE; count_recent integer; n integer; enabled boolean; kind text; nick text; vtitle text; artist text; body text; visitor text;
BEGIN
 IF p_actor_key IS NULL OR p_actor_key !~ '^[0-9a-f]{64}$' OR p_ip_key IS NULL OR p_ip_key !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid identity' USING ERRCODE='22023'; END IF;
 SELECT guest_enabled INTO enabled FROM public.coversong_community_settings WHERE id;
 IF p_action IN('configure','moderate','admin') AND NOT p_admin THEN RAISE EXCEPTION 'Admin required' USING ERRCODE='42501'; END IF;
 IF p_action IN('post','comment','react','remove') AND NOT enabled AND NOT p_member AND NOT p_admin THEN RAISE EXCEPTION 'Login required' USING ERRCODE='42501'; END IF;
 IF p_action='configure' THEN
  IF jsonb_typeof(p_payload->'guestEnabled') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'Invalid setting' USING ERRCODE='22023'; END IF;
  UPDATE public.coversong_community_settings SET guest_enabled=(p_payload->>'guestEnabled')::boolean WHERE id;
  RETURN jsonb_build_object('success',true);
 ELSIF p_action='stats' THEN RETURN public.cover_arena_community_stats(nullif(p_payload->>'competitionId','')::integer);
 ELSIF p_action='visit' THEN
  visitor:=p_payload->>'visitorKey';
  IF visitor IS NULL OR visitor !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid visitor' USING ERRCODE='22023'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_ip_key,318094));
  SELECT count(*) INTO n FROM public.coversong_community_visit_days WHERE ip_key=p_ip_key AND day=(now() AT TIME ZONE 'Asia/Seoul')::date;
  IF n>=100 AND NOT EXISTS(SELECT 1 FROM public.coversong_community_visit_days WHERE visitor_key=visitor AND day=(now() AT TIME ZONE 'Asia/Seoul')::date) THEN RAISE EXCEPTION 'Rate limit' USING ERRCODE='P0001'; END IF;
  INSERT INTO public.coversong_community_visitors(visitor_key) VALUES(visitor) ON CONFLICT(visitor_key) DO UPDATE SET last_seen_at=now();
  INSERT INTO public.coversong_community_visit_days(visitor_key,day,ip_key) VALUES(visitor,(now() AT TIME ZONE 'Asia/Seoul')::date,p_ip_key) ON CONFLICT DO NOTHING;
  RETURN public.cover_arena_community_stats(nullif(p_payload->>'competitionId','')::integer);
 ELSIF p_action IN('feed','admin') THEN
  SELECT coalesce(jsonb_agg(row_to_json(q)),'[]'::jsonb) INTO rows FROM (
   SELECT p.id,p.kind,p.title,p.artist,p.body,p.nickname,p.status,p.admin_reply,p.created_at,p.actor_key=p_actor_key AS mine,
    (SELECT count(*) FROM public.coversong_community_reactions r WHERE r.post_id=p.id) AS likes,
    EXISTS(SELECT 1 FROM public.coversong_community_reactions r WHERE r.post_id=p.id AND r.actor_key=p_actor_key) AS liked,
    (SELECT count(*) FROM public.coversong_community_comments c WHERE c.post_id=p.id AND c.visible) AS comments
   FROM public.coversong_community_posts p WHERE p.status<>'hidden' OR p_action='admin' ORDER BY p.created_at DESC LIMIT 100
  ) q;
  RETURN jsonb_build_object('posts',rows,'guestEnabled',enabled);
 END IF;
 IF p_action IN('comments','comment','react','remove','moderate') THEN
  post:=(p_payload->>'postId')::uuid;
  SELECT * INTO entry FROM public.coversong_community_posts WHERE id=post FOR UPDATE;
  IF NOT FOUND OR (entry.status='hidden' AND NOT p_admin) THEN RAISE EXCEPTION 'Post not found' USING ERRCODE='P0002'; END IF;
 END IF;
 IF p_action='comments' THEN
  SELECT coalesce(jsonb_agg(row_to_json(q)),'[]'::jsonb) INTO rows FROM (SELECT c.id,c.body,c.nickname,c.created_at,c.actor_key=p_actor_key AS mine FROM public.coversong_community_comments c WHERE c.post_id=post AND c.visible ORDER BY c.created_at LIMIT 100) q;
  RETURN jsonb_build_object('comments',rows);
 ELSIF p_action='moderate' THEN
  IF p_payload->>'status' IS NULL OR p_payload->>'status' NOT IN('published','reviewing','planned','done','selected','hidden') OR length(coalesce(p_payload->>'reply',''))>1000 THEN RAISE EXCEPTION 'Invalid moderation' USING ERRCODE='22023'; END IF;
  UPDATE public.coversong_community_posts SET status=p_payload->>'status',admin_reply=coalesce(p_payload->>'reply','') WHERE id=post;
  RETURN jsonb_build_object('success',true);
 ELSIF p_action='remove' THEN
  IF NOT p_admin AND entry.actor_key<>p_actor_key THEN RAISE EXCEPTION 'Not owner' USING ERRCODE='42501'; END IF;
  UPDATE public.coversong_community_posts SET status='hidden' WHERE id=post;
  RETURN jsonb_build_object('success',true);
 ELSIF p_action IN('post','comment','react') THEN
  -- Serialize per-IP limits even if a caller resets their browser identifier.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_ip_key,318094));
  IF p_action='react' THEN
   IF EXISTS(SELECT 1 FROM public.coversong_community_reactions WHERE post_id=post AND actor_key=p_actor_key) THEN RETURN jsonb_build_object('success',true,'alreadyLiked',true); END IF;
   SELECT count(*) INTO count_recent FROM public.coversong_community_reactions WHERE (ip_key=p_ip_key OR actor_key=p_actor_key) AND created_at>now()-interval '10 minutes';
   IF count_recent>=60 THEN RAISE EXCEPTION 'Rate limit' USING ERRCODE='P0001'; END IF;
   INSERT INTO public.coversong_community_reactions(post_id,actor_key,ip_key) VALUES(post,p_actor_key,p_ip_key) ON CONFLICT DO NOTHING;
   RETURN jsonb_build_object('success',true);
  END IF;
  SELECT count(*) INTO count_recent FROM (SELECT ip_key,actor_key,created_at FROM public.coversong_community_posts UNION ALL SELECT ip_key,actor_key,created_at FROM public.coversong_community_comments) r WHERE (ip_key=p_ip_key OR actor_key=p_actor_key) AND created_at>now()-interval '10 minutes';
  IF count_recent>=10 THEN RAISE EXCEPTION 'Rate limit' USING ERRCODE='P0001'; END IF;
  nick:=coalesce(nullif(trim(p_payload->>'nickname'),''),'방문자'); body:=coalesce(trim(p_payload->>'body'),'');
  IF length(nick)>24 THEN RAISE EXCEPTION 'Invalid nickname' USING ERRCODE='22023'; END IF;
  IF p_action='comment' THEN
   IF length(body) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid comment' USING ERRCODE='22023'; END IF;
   INSERT INTO public.coversong_community_comments(post_id,body,nickname,actor_key,ip_key) VALUES(post,body,nick,p_actor_key,p_ip_key);
  ELSE
   kind:=p_payload->>'kind'; vtitle:=trim(p_payload->>'title'); artist:=coalesce(trim(p_payload->>'artist'),'');
   IF kind IS NULL OR kind NOT IN('song','opinion') OR vtitle IS NULL OR length(vtitle) NOT BETWEEN 1 AND 120 OR length(artist)>80 OR length(body)>1000 OR (kind='opinion' AND length(body)<1) THEN RAISE EXCEPTION 'Invalid post' USING ERRCODE='22023'; END IF;
   INSERT INTO public.coversong_community_posts(kind,title,artist,body,nickname,actor_key,ip_key) VALUES(kind,vtitle,artist,body,nick,p_actor_key,p_ip_key) RETURNING id INTO post;
  END IF;
  RETURN jsonb_build_object('success',true,'postId',post);
 END IF;
 RAISE EXCEPTION 'Invalid action' USING ERRCODE='22023';
END;$$;
REVOKE ALL ON FUNCTION public.cover_arena_community_stats(integer),public.cover_arena_community_action(text,text,text,jsonb,boolean,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cover_arena_community_stats(integer),public.cover_arena_community_action(text,text,text,jsonb,boolean,boolean) TO service_role;
