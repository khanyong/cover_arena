BEGIN READ ONLY; SET LOCAL statement_timeout='30s';
SELECT jsonb_build_object(
 'queried_at',now(),
 'document_except_target_restored_md5',(SELECT md5(jsonb_set(data,'{chapters,3,scenes,0}',data#>'{chapters,3,scenes,0,publicationHistory,0,scene}',false)::text) FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-3'),
 'working_blocks',(SELECT jsonb_agg(jsonb_build_object('map',to_jsonb(m),'version',to_jsonb(v)) ORDER BY m.position) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' AND m.parent_unit_id='63e8557e-16c2-509b-a3f6-067a1aa257bc'),
 'reader_scene',(SELECT data#>'{chapters,3,scenes,0}' FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-3'),
 'reader_updated_at',(SELECT updated_at FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-3'),
 'working_snapshot',(SELECT to_jsonb(s) FROM public.revision_snapshots s WHERE id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
 'working_scene_map',(SELECT to_jsonb(m) FROM public.revision_content_map m WHERE snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' AND unit_id='63e8557e-16c2-509b-a3f6-067a1aa257bc'),
 'backup_snapshot',(SELECT to_jsonb(s) FROM public.revision_snapshots s WHERE id=(SELECT id FROM public.revision_snapshots WHERE code='PRE_A0_CH4_SC1_RESTART_D1')),
 'backup_map_count',(SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=(SELECT id FROM public.revision_snapshots WHERE code='PRE_A0_CH4_SC1_RESTART_D1')),
 'backup_map_hash',(SELECT md5(string_agg((to_jsonb(m)-'snapshot_id')::text,'|' ORDER BY unit_id)) FROM public.revision_content_map m WHERE snapshot_id=(SELECT id FROM public.revision_snapshots WHERE code='PRE_A0_CH4_SC1_RESTART_D1')),
 'backup_target_map',(SELECT jsonb_agg(to_jsonb(m)-'snapshot_id' ORDER BY position) FROM public.revision_content_map m WHERE snapshot_id=(SELECT id FROM public.revision_snapshots WHERE code='PRE_A0_CH4_SC1_RESTART_D1') AND parent_unit_id='63e8557e-16c2-509b-a3f6-067a1aa257bc'),
 'outside_working_map_hash',(SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) FROM public.revision_content_map m WHERE snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' AND parent_unit_id IS DISTINCT FROM '63e8557e-16c2-509b-a3f6-067a1aa257bc'::uuid AND unit_id<>'63e8557e-16c2-509b-a3f6-067a1aa257bc'),
 'other_documents_hash',(SELECT md5(coalesce(string_agg(to_jsonb(d)::text,'|' ORDER BY id),'')) FROM public.novel_documents d WHERE id<>'quantum-vibration-novel-en-act-3'),
 'content_units_count',(SELECT count(*) FROM public.content_units),
 'content_units_hash',(SELECT md5(string_agg(to_jsonb(u)::text,'|' ORDER BY id)) FROM public.content_units u),
 'new_versions',(SELECT jsonb_agg(to_jsonb(v) ORDER BY id) FROM public.paragraph_versions v WHERE change_note LIKE 'A0-CH4-SC1-RESTART-D1;%'),
 'new_lineages',(SELECT jsonb_agg(to_jsonb(l) ORDER BY child_version_id,sequence_no) FROM public.paragraph_version_lineage l WHERE note LIKE 'A0-CH4-SC1-RESTART-D1;%'),
 'old_target_versions',(SELECT jsonb_agg(to_jsonb(v) ORDER BY id) FROM public.paragraph_versions v WHERE id IN (SELECT paragraph_version_id FROM public.revision_content_map WHERE snapshot_id=(SELECT id FROM public.revision_snapshots WHERE code='PRE_A0_CH4_SC1_RESTART_D1') AND parent_unit_id='63e8557e-16c2-509b-a3f6-067a1aa257bc')),
 'working_map_count',(SELECT count(*) FROM public.revision_content_map WHERE snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
 'locked_snapshot_count',(SELECT count(*) FROM public.revision_snapshots WHERE state='locked')
) AS verification;

COMMIT;
