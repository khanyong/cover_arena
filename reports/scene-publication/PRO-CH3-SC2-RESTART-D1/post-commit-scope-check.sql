WITH doc AS (
 SELECT data FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-2'
), target AS (
 SELECT data, data#>'{chapters,3,scenes,1}' AS scene FROM doc
), restore AS (
 SELECT data,scene,jsonb_set(data,'{chapters,3,scenes,1}',scene->'publicationHistory'->-1->'scene',false) AS preimage FROM target
)
SELECT jsonb_build_object(
 'queried_at',now(),
 'chapter_titles',(SELECT jsonb_agg(c.value->'title' ORDER BY c.ordinality) FROM doc CROSS JOIN LATERAL jsonb_array_elements(data->'chapters') WITH ORDINALITY c(value,ordinality)),
 'scene_titles',(SELECT jsonb_agg(s.value->'title' ORDER BY s.ordinality) FROM doc CROSS JOIN LATERAL jsonb_array_elements(data#>'{chapters,3,scenes}') WITH ORDINALITY s(value,ordinality)),
 'document_restored_preimage_md5',(SELECT md5(preimage::text) FROM restore),
 'outside_target_within_document_unchanged',(SELECT md5(preimage::text)='2a85465374d4b9dbc8ff5fbf1638cea2' FROM restore),
 'reader_version_mapping_mismatches',(
 SELECT count(*) FROM target
 CROSS JOIN LATERAL jsonb_array_elements(scene->'paragraphs') WITH ORDINALITY p(value,ordinality)
 FULL JOIN (
   SELECT m.unit_id,m.paragraph_version_id,m.position,v.body_markdown
   FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
   WHERE m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'
   AND m.parent_unit_id='a91813d6-bc60-56b8-86d7-114fee4c761e' AND m.is_included
 ) w ON w.position=p.ordinality
 WHERE p.value->>'id' IS DISTINCT FROM w.unit_id::text
 OR p.value->>'revisionVersionId' IS DISTINCT FROM w.paragraph_version_id::text
 OR p.value#>>ARRAY['versions',p.value->>'activeVersion','content'] IS DISTINCT FROM w.body_markdown
 ),
 'new_version_count',(SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE 'PRO-CH3-SC2-RESTART-D1;%'),
 'new_lineage_count',(SELECT count(*) FROM public.paragraph_version_lineage WHERE note LIKE 'PRO-CH3-SC2-RESTART-D1;%')
) AS verification;
