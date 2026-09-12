-- Metadata only; omit policy expressions, trigger arguments, job commands, user mappings and secrets.
BEGIN READ ONLY;
SET LOCAL statement_timeout = '10s';
SELECT jsonb_build_object(
  'observed_at_utc',clock_timestamp(),
  'schemas',(SELECT jsonb_agg(jsonb_build_object('name',n.nspname,'owner',pg_get_userbyid(n.nspowner),
    'tables',(SELECT count(*) FROM pg_class c WHERE c.relnamespace=n.oid AND c.relkind IN ('r','p')),
    'views',(SELECT count(*) FROM pg_class c WHERE c.relnamespace=n.oid AND c.relkind IN ('v','m')),
    'functions',(SELECT count(*) FROM pg_proc p WHERE p.pronamespace=n.oid)) ORDER BY n.nspname)
    FROM pg_namespace n WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname<>'information_schema'),
  'extensions',(SELECT jsonb_agg(jsonb_build_object('name',e.extname,'version',e.extversion,'schema',n.nspname) ORDER BY e.extname)
    FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace),
  'auth_storage_policies',(SELECT coalesce(jsonb_agg(jsonb_build_object('schema',n.nspname,'table',c.relname,'name',p.polname,'command',p.polcmd) ORDER BY n.nspname,c.relname,p.polname),'[]'::jsonb)
    FROM pg_policy p JOIN pg_class c ON c.oid=p.polrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('auth','storage')),
  'auth_storage_triggers',(SELECT coalesce(jsonb_agg(jsonb_build_object('schema',n.nspname,'table',c.relname,'name',t.tgname,'function',p.oid::regprocedure::text,'function_schema',pn.nspname,'enabled',t.tgenabled) ORDER BY n.nspname,c.relname,t.tgname),'[]'::jsonb)
    FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace
      JOIN pg_proc p ON p.oid=t.tgfoid JOIN pg_namespace pn ON pn.oid=p.pronamespace
    WHERE n.nspname IN ('auth','storage') AND NOT t.tgisinternal),
  'event_triggers',(SELECT coalesce(jsonb_agg(jsonb_build_object('name',evtname,'event',evtevent,'enabled',evtenabled,'function',evtfoid::regprocedure::text) ORDER BY evtname),'[]'::jsonb) FROM pg_event_trigger),
  'cron_job_table_present',to_regclass('cron.job') IS NOT NULL
) AS review;
COMMIT;
