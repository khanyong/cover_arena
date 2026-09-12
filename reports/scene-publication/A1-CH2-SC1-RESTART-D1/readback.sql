BEGIN READ ONLY; SET LOCAL statement_timeout='30s';
SELECT jsonb_build_object(
'queried_at',now(),
'snapshot',(select to_jsonb(s) from public.revision_snapshots s where id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'backup',(select to_jsonb(s) from public.revision_snapshots s where id='f1d5dfc3-0aa0-4d38-aeed-08333b27230e'),
'backup_map_count',(select count(*) from public.revision_content_map where snapshot_id='f1d5dfc3-0aa0-4d38-aeed-08333b27230e'),
'backup_map_hash',(select md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id','66cda81f-6a3a-4c8b-a226-c7169ffd2710'))::text,'|' order by unit_id)) from public.revision_content_map m where snapshot_id='f1d5dfc3-0aa0-4d38-aeed-08333b27230e'),
'working_map_count',(select count(*) from public.revision_content_map where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'target_maps',(select jsonb_agg(to_jsonb(m) order by position) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id='ae93c354-6b25-5549-a266-51d7cd9da5cd'),
'blocks',(select jsonb_agg(jsonb_build_object('map',to_jsonb(m),'version',to_jsonb(v)) order by m.position) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id where m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.parent_unit_id='ae93c354-6b25-5549-a266-51d7cd9da5cd' and m.is_included),
'old_versions',(select jsonb_agg(to_jsonb(v) order by v.id) from public.paragraph_versions v join public.revision_content_map m on m.paragraph_version_id=v.id where m.snapshot_id='f1d5dfc3-0aa0-4d38-aeed-08333b27230e' and m.parent_unit_id='ae93c354-6b25-5549-a266-51d7cd9da5cd'),
'lineages',(select jsonb_agg(to_jsonb(l) order by child_version_id,sequence_no) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A1-CH2-SC1-RESTART-D1%'),
'scene',(select data#>'{chapters,1,scenes,0}' from public.novel_documents where id='quantum-vibration-novel-en-act-4'),
'restored_document_md5',(select md5(jsonb_set(data,'{chapters,1,scenes,0}',data#>'{chapters,1,scenes,0,publicationHistory,-1,scene}')::text) from public.novel_documents where id='quantum-vibration-novel-en-act-4'),
'outside_working_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m where snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and parent_unit_id is distinct from 'ae93c354-6b25-5549-a266-51d7cd9da5cd'::uuid and unit_id<>'ae93c354-6b25-5549-a266-51d7cd9da5cd'),
'other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-4'),
'units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
'other_snapshots_hash',(select md5(string_agg(to_jsonb(s)::text,'|' order by id)) from public.revision_snapshots s where id not in ('66cda81f-6a3a-4c8b-a226-c7169ffd2710','f1d5dfc3-0aa0-4d38-aeed-08333b27230e')),
'matrices_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by to_jsonb(m)::text)) from public.scene_matrices m)
) as readback; COMMIT;
