-- The lightweight gate runs every 15 minutes; actual YouTube research defaults
-- to once per 24 hours according to next_run_at, even if no browser is open.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

CREATE FUNCTION public.cover_arena_enqueue_research() RETURNS bigint
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE s public.coversong_research_settings%ROWTYPE; endpoint text; token text; request_id bigint;
BEGIN
 SELECT * INTO s FROM public.coversong_research_settings WHERE id FOR UPDATE;
 IF NOT s.enabled OR (s.next_run_at>now() AND NOT(s.lease_token IS NOT NULL AND s.lease_until<=now())) OR s.lease_until>now() OR s.last_dispatch_at>now()-interval '2 minutes' THEN RETURN null; END IF;
 SELECT decrypted_secret INTO endpoint FROM vault.decrypted_secrets WHERE name='cover_arena_research_url';
 SELECT decrypted_secret INTO token FROM vault.decrypted_secrets WHERE name='cover_arena_research_token';
 IF endpoint IS NULL OR token IS NULL THEN RAISE EXCEPTION 'Cover Arena research scheduler credentials are not configured'; END IF;
 SELECT net.http_post(url:=endpoint,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||token),body:='{}'::jsonb,timeout_milliseconds:=55000) INTO request_id;
 UPDATE public.coversong_research_settings SET last_dispatch_at=now() WHERE id;
 RETURN request_id;
END;
$$;
REVOKE ALL ON FUNCTION public.cover_arena_enqueue_research() FROM PUBLIC,anon,authenticated,service_role;
SELECT cron.schedule('cover-arena-daily-research','*/15 * * * *','select public.cover_arena_enqueue_research();');
