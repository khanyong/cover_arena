BEGIN READ ONLY; SET LOCAL statement_timeout='30s';
WITH backup_id AS (SELECT id FROM public.revision_snapshots WHERE code='PRE_A2_CH3_SC1_RESTART_D1')
SELECT jsonb_build_object(
'queried_at',now(),
'snapshot',(select to_jsonb(s) from public.revision_snapshots s where id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'backup',(select to_jsonb(s) from public.revision_snapshots s where id=(select id from backup_id)),
'backup_map_count',(select count(*) from public.revision_content_map where snapshot_id=(select id from backup_id)),
'backup_map_hash',(select md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id','66cda81f-6a3a-4c8b-a226-c7169ffd2710'))::text,'|' order by unit_id)) from public.revision_content_map m where snapshot_id=(select id from backup_id)),
'working_map_count',(select count(*) from public.revision_content_map where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'target_maps',(select jsonb_agg(to_jsonb(m) order by position) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id='984b038a-3d0a-525b-afb5-1e90d948beab'),
'blocks',(select jsonb_agg(jsonb_build_object('map',to_jsonb(m),'version',to_jsonb(v)) order by m.position) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id where m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.parent_unit_id='984b038a-3d0a-525b-afb5-1e90d948beab' and m.is_included),
'old_versions',(select jsonb_agg(to_jsonb(v) order by v.id) from public.paragraph_versions v join public.revision_content_map m on m.paragraph_version_id=v.id where m.snapshot_id=(select id from backup_id) and m.parent_unit_id='984b038a-3d0a-525b-afb5-1e90d948beab'),
'lineages',(select jsonb_agg(to_jsonb(l) order by child_version_id,sequence_no) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A2-CH3-SC1-RESTART-D1%'),
'scene',(select data#>'{chapters,2,scenes,0}' from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
'restored_document_md5',(select md5(jsonb_set(data,'{chapters,2,scenes,0}',data#>'{chapters,2,scenes,0,publicationHistory,-1,scene}')::text) from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
'outside_working_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id is distinct from '984b038a-3d0a-525b-afb5-1e90d948beab'::uuid and unit_id<>'984b038a-3d0a-525b-afb5-1e90d948beab'),
'other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-5'),
'units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
'other_snapshots_hash',(select md5(string_agg(to_jsonb(s)::text,'|' order by id)) from public.revision_snapshots s where id not in ('66cda81f-6a3a-4c8b-a226-c7169ffd2710',(select id from backup_id))),
'new_version_count',(SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC1-RESTART-D1%'),
'scene_map',(SELECT to_jsonb(m) FROM public.revision_content_map m WHERE snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' AND unit_id='984b038a-3d0a-525b-afb5-1e90d948beab'),
'calculated_word_count',(SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' AND m.is_included),
'calculated_manifest',(SELECT encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' ORDER BY m.parent_unit_id NULLS FIRST,m.position,m.unit_id),'UTF8')),'hex') FROM public.revision_content_map m LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'matrices_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by to_jsonb(m)::text)) from public.scene_matrices m)
) as readback; COMMIT;
