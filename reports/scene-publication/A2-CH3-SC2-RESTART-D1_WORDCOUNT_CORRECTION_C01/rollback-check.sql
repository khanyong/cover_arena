begin read only;
set local statement_timeout='40s';
with p as (select '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid wid,'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid sid)
select jsonb_build_object(
  'queried_at',now(),
  'mode','READ ONLY AFTER ROLLBACK',
  'snapshot',(select to_jsonb(s) from public.revision_snapshots s,p where s.id=p.wid),
  'checkpoint_count',(select count(*) from public.revision_snapshots where code='PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01'),
  'correction_version_count',(select count(*) from public.paragraph_versions where change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
  'correction_lineage_count',(select count(*) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
  'working_map_count',(select count(*) from public.revision_content_map m,p where m.snapshot_id=p.wid),
  'working_map_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by unit_id)) from public.revision_content_map m,p where m.snapshot_id=p.wid),
  'outside_map_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m,p where m.snapshot_id=p.wid and m.parent_unit_id is distinct from p.sid and m.unit_id<>p.sid),
  'target_counts',(select jsonb_build_object(
    'maps',count(*),'included',count(*) filter(where m.is_included),'excluded',count(*) filter(where not m.is_included),
    'mismatches',count(*) filter(where m.is_included and v.word_count is distinct from case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end),
    'stored_sum',sum(v.word_count) filter(where m.is_included)
  ) from public.revision_content_map m left join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.parent_unit_id=p.sid),
  'document_md5',(select md5(data::text) from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
  'reader_scene_md5',(select md5((data#>'{chapters,2,scenes,1}')::text) from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
  'versions_count',(select count(*) from public.paragraph_versions),
  'lineage_count',(select count(*) from public.paragraph_version_lineage),
  'other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-5'),
  'other_snapshots_hash',(select md5(coalesce(string_agg(to_jsonb(s)::text,'|' order by id),'')) from public.revision_snapshots s,p where s.id<>p.wid),
  'units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
  'matrices_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by to_jsonb(m)::text)) from public.scene_matrices m)
) rollback_check;
commit;
