begin read only; set local statement_timeout='25s'; select jsonb_build_object(
'queried_at',now(),
'hierarchy',(select jsonb_agg(to_jsonb(u) order by u.id) from public.content_units u where id in ('61c8f2ab-e98a-5179-9de3-106312c64c3e'::uuid,'9490bc34-fa07-5715-94f8-633dee1d677e'::uuid,'97ada920-0018-5af7-8b60-c0228f0c7ff4'::uuid)),
'previous',(select data#>'{chapters,1,scenes,0}' from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
'next',(select data#>'{chapters,2,scenes,0}' from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
'working_map_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by unit_id)) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'other_snapshots_hash',(select md5(string_agg(to_jsonb(s)::text,'|' order by id)) from public.revision_snapshots s where id<>'66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'matrices_hash',(select md5(string_agg(to_jsonb(s)::text,'|' order by to_jsonb(s)::text)) from public.scene_matrices s),
'triggers',(select jsonb_agg(jsonb_build_object('table',c.relname,'definition',pg_get_triggerdef(t.oid),'function',pg_get_functiondef(t.tgfoid)) order by c.relname,t.tgname) from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('revision_snapshots','revision_content_map','paragraph_versions','paragraph_version_lineage','novel_documents') and not t.tgisinternal)
) as scope; commit;

