-- Read-only catalog inspection. No business rows, function invocation, or remote writes.
BEGIN READ ONLY;
SET LOCAL statement_timeout = '10s';
WITH target_tables AS (
  SELECT c.*, n.nspname
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relname IN
    ('agent_access_tokens','novel_documents','paragraph_version_lineage','paragraph_versions','revision_content_map')
), target_functions AS (
  SELECT p.*, n.nspname
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname IN
    ('create_paragraph_checkpoint','clone_revision_snapshot','fn_complete_snapshot_copy','lock_revision_snapshot','fn_is_project_owner')
)
SELECT jsonb_build_object(
  'observed_at_utc', clock_timestamp(),
  'postgres_version', current_setting('server_version'),
  'history', jsonb_build_object(
    'schema_exists', to_regnamespace('supabase_migrations') IS NOT NULL,
    'migration_table_exists', to_regclass('supabase_migrations.schema_migrations') IS NOT NULL,
    'seed_table_exists', to_regclass('supabase_migrations.seed_files') IS NOT NULL),
  'tables', (SELECT jsonb_agg(jsonb_build_object(
    'name', t.nspname || '.' || t.relname, 'owner', pg_get_userbyid(t.relowner),
    'rls', t.relrowsecurity, 'force_rls', t.relforcerowsecurity, 'acl', t.relacl,
    'public_privileges', (SELECT coalesce(jsonb_agg(a.privilege_type ORDER BY a.privilege_type),'[]'::jsonb)
      FROM aclexplode(coalesce(t.relacl,acldefault('r',t.relowner))) a WHERE a.grantee=0),
    'role_privileges', (SELECT jsonb_object_agg(r, jsonb_build_object(
      'select',has_table_privilege(r,t.oid,'SELECT'), 'insert',has_table_privilege(r,t.oid,'INSERT'),
      'update',has_table_privilege(r,t.oid,'UPDATE'), 'delete',has_table_privilege(r,t.oid,'DELETE'),
      'truncate',has_table_privilege(r,t.oid,'TRUNCATE'), 'references',has_table_privilege(r,t.oid,'REFERENCES'),
      'trigger',has_table_privilege(r,t.oid,'TRIGGER'),
      'any_column_select',has_any_column_privilege(r,t.oid,'SELECT'),
      'any_column_insert',has_any_column_privilege(r,t.oid,'INSERT'),
      'any_column_update',has_any_column_privilege(r,t.oid,'UPDATE'),
      'any_column_references',has_any_column_privilege(r,t.oid,'REFERENCES')))
      FROM unnest(ARRAY['anon','authenticated','service_role']) r),
    'column_acl', (SELECT coalesce(jsonb_agg(jsonb_build_object('column',a.attname,'acl',a.attacl) ORDER BY a.attnum),'[]'::jsonb)
      FROM pg_attribute a WHERE a.attrelid=t.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attacl IS NOT NULL),
    'policies', (SELECT coalesce(jsonb_agg(jsonb_build_object(
      'name',p.polname,'command',p.polcmd,'permissive',p.polpermissive,
      'roles',(SELECT jsonb_agg(CASE WHEN r=0 THEN 'PUBLIC' ELSE pg_get_userbyid(r) END) FROM unnest(p.polroles) r),
      'using',pg_get_expr(p.polqual,p.polrelid),'check',pg_get_expr(p.polwithcheck,p.polrelid)) ORDER BY p.polname),'[]'::jsonb)
      FROM pg_policy p WHERE p.polrelid=t.oid)
  ) ORDER BY t.relname) FROM target_tables t),
  'functions', (SELECT jsonb_agg(jsonb_build_object(
    'signature',p.oid::regprocedure::text,'identity_arguments',pg_get_function_identity_arguments(p.oid),
    'owner',pg_get_userbyid(p.proowner),'security_definer',p.prosecdef,'language',(SELECT lanname FROM pg_language WHERE oid=p.prolang),
    'source_md5',md5(p.prosrc),'acl',p.proacl,
    'search_path',(SELECT jsonb_agg(c) FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%'),
    'public_execute',EXISTS(SELECT 1 FROM aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a WHERE a.grantee=0 AND a.privilege_type='EXECUTE'),
    'role_execute',(SELECT jsonb_object_agg(r,has_function_privilege(r,p.oid,'EXECUTE')) FROM unnest(ARRAY['anon','authenticated','service_role']) r)
  ) ORDER BY p.oid::regprocedure::text) FROM target_functions p),
  'default_privileges',(SELECT coalesce(jsonb_agg(jsonb_build_object(
    'owner',pg_get_userbyid(d.defaclrole),'schema',n.nspname,'object_type',d.defaclobjtype,'acl',d.defaclacl)
    ORDER BY pg_get_userbyid(d.defaclrole),n.nspname,d.defaclobjtype),'[]'::jsonb)
    FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid=d.defaclnamespace),
  'roles',(SELECT jsonb_agg(jsonb_build_object('name',rolname,'superuser',rolsuper,'inherit',rolinherit,'bypass_rls',rolbypassrls,'can_login',rolcanlogin) ORDER BY rolname)
    FROM pg_roles WHERE rolname IN ('anon','authenticated','service_role','postgres','authenticator','supabase_admin')),
  'role_memberships',(SELECT coalesce(jsonb_agg(jsonb_build_object('role',pg_get_userbyid(roleid),'member',pg_get_userbyid(member),'admin_option',admin_option) ORDER BY roleid,member),'[]'::jsonb) FROM pg_auth_members)
) AS review;
COMMIT;
