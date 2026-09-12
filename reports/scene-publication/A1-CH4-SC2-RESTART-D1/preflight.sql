BEGIN READ ONLY; SET LOCAL statement_timeout='20s';
select jsonb_build_object(
'queried_at',now(),
'unit',(select to_jsonb(u) from public.content_units u where id='dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'expected_snapshot',(select to_jsonb(s) from public.revision_snapshots s where id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'expected_scene',(select data#>'{chapters,3,scenes,1}' from public.novel_documents where id='quantum-vibration-novel-en-act-4'),
'expected_document_md5',(select md5(data::text) from public.novel_documents where id='quantum-vibration-novel-en-act-4'),
'expected_map',(select jsonb_agg(to_jsonb(m) order by position) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id='dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'expected_scene_map',(select to_jsonb(m) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and unit_id='dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'old_blocks',(select jsonb_agg(jsonb_build_object('map',to_jsonb(m),'version',to_jsonb(v)) order by m.position) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id where m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.parent_unit_id='dd878a38-c82a-508a-9ce5-93c82a764b8c' and m.is_included),
'expected_working_map_count',(select count(*) from public.revision_content_map where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'expected_target_scene_map_count',(select count(*) from public.revision_content_map where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id='dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'expected_target_scene_map_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by unit_id)) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id='dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'expected_outside_working_map_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id is distinct from 'dd878a38-c82a-508a-9ce5-93c82a764b8c'::uuid and unit_id<>'dd878a38-c82a-508a-9ce5-93c82a764b8c'),
'expected_other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-4'),
'expected_content_units_count',(select count(*) from public.content_units),
'expected_content_units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
'expected_paragraph_versions_count',(select count(*) from public.paragraph_versions),
'expected_lineage_count',(select count(*) from public.paragraph_version_lineage),
'expected_locked_snapshot_count',(select count(*) from public.revision_snapshots where state='locked'),
'prior_checkpoints',(select coalesce(jsonb_agg(id),'[]') from public.revision_snapshots where code='PRE_A1_CH4_SC2_RESTART_D1'),
'prior_version_count',(select count(*) from public.paragraph_versions where change_note like '%A1-CH4-SC2-RESTART-D1%')
) as preflight;

COMMIT;

