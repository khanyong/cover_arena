begin read only;
set local statement_timeout = '35s';

with backup_id as (
  select id from public.revision_snapshots where code = 'PRE_A2_CH3_SC2_RESTART_D1'
)
select jsonb_build_object(
  'queried_at', now(),
  'snapshot', (select to_jsonb(s) from public.revision_snapshots s where id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
  'backup', (select to_jsonb(s) from public.revision_snapshots s where id = (select id from backup_id)),
  'backup_map_count', (select count(*) from public.revision_content_map where snapshot_id = (select id from backup_id)),
  'backup_map_hash', (select md5(string_agg((to_jsonb(m) || jsonb_build_object('snapshot_id', '66cda81f-6a3a-4c8b-a226-c7169ffd2710'))::text, '|' order by unit_id)) from public.revision_content_map m where snapshot_id = (select id from backup_id)),
  'working_map_count', (select count(*) from public.revision_content_map where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
  'target_maps', (select jsonb_agg(to_jsonb(m) order by position) from public.revision_content_map m where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618'),
  'blocks', (select jsonb_agg(jsonb_build_object('map', to_jsonb(m), 'version', to_jsonb(v)) order by m.position) from public.revision_content_map m join public.paragraph_versions v on v.id = m.paragraph_version_id where m.snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618' and m.is_included),
  'old_versions', (select jsonb_agg(to_jsonb(v) order by v.id) from public.paragraph_versions v join public.revision_content_map m on m.paragraph_version_id = v.id where m.snapshot_id = (select id from backup_id) and m.parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618'),
  'lineages', (select jsonb_agg(to_jsonb(l) order by child_version_id, sequence_no) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id = l.child_version_id where v.change_note like '%A2-CH3-SC2-RESTART-D1%'),
  'scene', (select data #> '{chapters,2,scenes,1}' from public.novel_documents where id = 'quantum-vibration-novel-en-act-5'),
  'restored_document_md5', (select md5(jsonb_set(data, '{chapters,2,scenes,1}', data #> '{chapters,2,scenes,1,publicationHistory,-1,scene}')::text) from public.novel_documents where id = 'quantum-vibration-novel-en-act-5'),
  'outside_working_hash', (select md5(coalesce(string_agg(to_jsonb(m)::text, '|' order by unit_id), '')) from public.revision_content_map m where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id is distinct from 'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid and unit_id <> 'f69327d2-29d5-5118-aa1a-32ceac117618'),
  'other_documents_hash', (select md5(coalesce(string_agg(to_jsonb(d)::text, '|' order by id), '')) from public.novel_documents d where id <> 'quantum-vibration-novel-en-act-5'),
  'units_hash', (select md5(string_agg(to_jsonb(u)::text, '|' order by id)) from public.content_units u),
  'other_snapshots_hash', (select md5(string_agg(to_jsonb(s)::text, '|' order by id)) from public.revision_snapshots s where id not in ('66cda81f-6a3a-4c8b-a226-c7169ffd2710', (select id from backup_id))),
  'new_version_count', (select count(*) from public.paragraph_versions where change_note like '%A2-CH3-SC2-RESTART-D1%'),
  'scene_map', (select to_jsonb(m) from public.revision_content_map m where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710' and unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618'),
  'calculated_word_count', (select sum(v.word_count) from public.revision_content_map m join public.paragraph_versions v on v.id = m.paragraph_version_id where m.snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.is_included),
  'calculated_manifest', (select encode(sha256(convert_to(string_agg(m.unit_id::text || ':' || coalesce(v.body_hash, 'none') || ':' || m.position::text, '|' order by m.parent_unit_id nulls first, m.position, m.unit_id), 'UTF8')), 'hex') from public.revision_content_map m left join public.paragraph_versions v on v.id = m.paragraph_version_id where m.snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
  'matrices_hash', (select md5(string_agg(to_jsonb(m)::text, '|' order by to_jsonb(m)::text)) from public.scene_matrices m)
) as readback;

commit;
