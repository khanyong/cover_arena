WITH newv AS (
  SELECT id FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC3-RESTART-D1%'
)
SELECT jsonb_build_object(
  'queried_at',clock_timestamp(),
  'preexisting_lineages_count',(SELECT count(*) FROM public.paragraph_version_lineage l WHERE l.child_version_id NOT IN(SELECT id FROM newv)),
  'preexisting_lineages_hash',(SELECT md5(coalesce(string_agg(to_jsonb(l)::text,'|' ORDER BY id),'')) FROM public.paragraph_version_lineage l WHERE l.child_version_id NOT IN(SELECT id FROM newv)),
  'other_documents_hash',(SELECT md5(coalesce(string_agg(to_jsonb(d)::text,'|' ORDER BY id),'')) FROM public.novel_documents d WHERE id<>'quantum-vibration-novel-en-act-5'),
  'other_snapshots_hash',(SELECT md5(coalesce(string_agg(to_jsonb(s)::text,'|' ORDER BY id),'')) FROM public.revision_snapshots s WHERE id NOT IN('66cda81f-6a3a-4c8b-a226-c7169ffd2710','4eade0a2-efdb-4be3-857b-ae43c44d6326')),
  'matrices_hash',(SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY to_jsonb(m)::text)) FROM public.scene_matrices m),
  'default_reader_target_md5',(SELECT md5((data#>'{chapters,2,scenes,2}')::text) FROM public.novel_documents WHERE id='quantum-vibration-novel-act-5'),
  'default_reader_target_title',(SELECT data#>>'{chapters,2,scenes,2,title}' FROM public.novel_documents WHERE id='quantum-vibration-novel-act-5'),
  'new_versions_outside_target_units',(SELECT count(*) FROM public.paragraph_versions v JOIN public.content_units u ON u.id=v.paragraph_unit_id WHERE v.id IN(SELECT id FROM newv) AND u.original_parent_id<>'ab3816ac-7ba0-5dc7-a779-26ddf714fb0e'),
  'new_lineage_parents_outside_target',(SELECT count(*) FROM public.paragraph_version_lineage l JOIN newv nv ON nv.id=l.child_version_id JOIN public.paragraph_versions p ON p.id=l.parent_version_id JOIN public.content_units u ON u.id=p.paragraph_unit_id WHERE u.original_parent_id<>'ab3816ac-7ba0-5dc7-a779-26ddf714fb0e'),
  'new_content_units',(SELECT count(*) FROM public.content_units WHERE created_at>(SELECT min(created_at) FROM public.paragraph_versions WHERE id IN(SELECT id FROM newv)))
) AS result;
