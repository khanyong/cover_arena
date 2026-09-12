WITH
params AS (
  SELECT
    '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid AS snapshot_id,
    'ab3816ac-7ba0-5dc7-a779-26ddf714fb0e'::uuid AS scene_id,
    '4eade0a2-efdb-4be3-857b-ae43c44d6326'::uuid AS checkpoint_id
),
working_body AS (
  SELECT string_agg(v.body_markdown,E'\n\n' ORDER BY m.position)||E'\n' AS body
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id AND m.is_included
  JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
reader AS (
  SELECT d.data,d.updated_at,d.data#>'{chapters,2,scenes,2}' AS scene
  FROM public.novel_documents d WHERE d.id='quantum-vibration-novel-en-act-5'
),
reader_body AS (
  SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'],E'\n\n' ORDER BY z.ord)||E'\n' AS body
  FROM reader r,jsonb_array_elements(r.scene->'paragraphs') WITH ORDINALITY z(x,ord)
),
snapshot_agg AS (
  SELECT
    count(*) FILTER(WHERE m.is_included) included_maps,
    count(*) FILTER(WHERE NOT m.is_included) excluded_maps,
    count(*) FILTER(WHERE m.is_included AND m.paragraph_version_id IS NULL) included_null_version,
    count(v.id) FILTER(WHERE m.is_included) join_rows,
    count(DISTINCT m.unit_id) FILTER(WHERE m.is_included AND v.id IS NOT NULL) distinct_joined_maps,
    count(DISTINCT v.id) FILTER(WHERE m.is_included) distinct_joined_versions,
    count(*) FILTER(WHERE m.is_included AND m.paragraph_version_id IS NOT NULL AND v.id IS NULL) missing_version_refs,
    count(*) FILTER(WHERE m.is_included AND v.id IS NOT NULL AND v.word_count IS NULL) null_word_counts,
    coalesce(sum(v.word_count) FILTER(WHERE m.is_included),0) stored_sum,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FILTER(WHERE m.is_included),0) raw_sum
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id
  LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
target_agg AS (
  SELECT
    count(*) FILTER(WHERE m.is_included) included_maps,
    count(*) FILTER(WHERE NOT m.is_included) excluded_maps,
    count(v.id) FILTER(WHERE m.is_included) join_rows,
    count(*) FILTER(WHERE m.is_included AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) token_mismatches,
    coalesce(sum(v.word_count) FILTER(WHERE m.is_included),0) stored_sum,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FILTER(WHERE m.is_included),0) raw_sum,
    count(*) FILTER(WHERE m.is_included AND v.change_note LIKE '%A2-CH3-SC3-RESTART-D1%') new_active,
    count(*) FILTER(WHERE m.is_included AND v.change_note NOT LIKE '%A2-CH3-SC3-RESTART-D1%') reused_active
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id
  LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
outside_agg AS (
  SELECT
    count(*) FILTER(WHERE m.is_included) included_maps,
    count(*) FILTER(WHERE m.is_included AND m.paragraph_version_id IS NULL) included_null_version,
    count(v.id) FILTER(WHERE m.is_included) join_rows,
    coalesce(sum(v.word_count) FILTER(WHERE m.is_included),0) stored_sum,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FILTER(WHERE m.is_included),0) raw_sum,
    count(*) FILTER(WHERE m.is_included AND v.id IS NOT NULL AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) mismatch_count,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))-v.word_count) FILTER(WHERE m.is_included AND v.id IS NOT NULL),0) mismatch_delta
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id IS DISTINCT FROM p.scene_id
  LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
old_versions AS (
  SELECT DISTINCT v.*
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.checkpoint_id AND m.parent_unit_id=p.scene_id
  JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
new_versions AS (
  SELECT v.* FROM public.paragraph_versions v WHERE v.change_note LIKE '%A2-CH3-SC3-RESTART-D1%'
),
new_lineages AS (
  SELECT l.* FROM public.paragraph_version_lineage l JOIN new_versions v ON v.id=l.child_version_id
)
SELECT jsonb_build_object(
  'queried_at',clock_timestamp(),
  'snapshot',(SELECT to_jsonb(s) FROM public.revision_snapshots s,params p WHERE s.id=p.snapshot_id),
  'checkpoint',(SELECT to_jsonb(s) FROM public.revision_snapshots s,params p WHERE s.id=p.checkpoint_id),
  'counts',jsonb_build_object(
    'working_maps',(SELECT count(*) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.snapshot_id),
    'checkpoint_maps',(SELECT count(*) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.checkpoint_id),
    'versions_total',(SELECT count(*) FROM public.paragraph_versions),
    'lineages_total',(SELECT count(*) FROM public.paragraph_version_lineage),
    'content_units_total',(SELECT count(*) FROM public.content_units),
    'locked_snapshots',(SELECT count(*) FROM public.revision_snapshots WHERE state='locked'),
    'new_versions',(SELECT count(*) FROM new_versions),
    'new_lineages',(SELECT count(*) FROM new_lineages),
    'rewrite_versions',(SELECT count(*) FROM new_versions WHERE change_type='rewrite'),
    'merge_versions',(SELECT count(*) FROM new_versions WHERE change_type='merge'),
    'merged_from_edges',(SELECT count(*) FROM new_lineages WHERE relation_type='merged_from'),
    'rewritten_from_edges',(SELECT count(*) FROM new_lineages WHERE relation_type='rewritten_from'),
    'old_target_versions',(SELECT count(*) FROM old_versions),
    'c01_versions',(SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
    'c01_active_links',(SELECT count(*) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.snapshot_id AND m.paragraph_version_id IN(SELECT id FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'))
  ),
  'body',jsonb_build_object(
    'working_bytes',(SELECT octet_length(body) FROM working_body),
    'working_sha256',(SELECT encode(sha256(convert_to(body,'UTF8')),'hex') FROM working_body),
    'working_tokens',(SELECT cardinality(regexp_split_to_array(trim(both E' \n\r\t' from body),'[[:space:]]+')) FROM working_body),
    'reader_bytes',(SELECT octet_length(body) FROM reader_body),
    'reader_sha256',(SELECT encode(sha256(convert_to(body,'UTF8')),'hex') FROM reader_body),
    'reader_tokens',(SELECT cardinality(regexp_split_to_array(trim(both E' \n\r\t' from body),'[[:space:]]+')) FROM reader_body)
  ),
  'target_aggregate',(SELECT to_jsonb(target_agg) FROM target_agg),
  'snapshot_aggregate',(SELECT to_jsonb(snapshot_agg) FROM snapshot_agg),
  'outside_aggregate',(SELECT to_jsonb(outside_agg) FROM outside_agg),
  'preservation',jsonb_build_object(
    'checkpoint_map_normalized_hash',(SELECT md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',p.snapshot_id))::text,'|' ORDER BY unit_id)) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.checkpoint_id),
    'checkpoint_target_map_normalized_hash',(SELECT md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',p.snapshot_id))::text,'|' ORDER BY unit_id)) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.checkpoint_id AND m.parent_unit_id=p.scene_id),
    'old_target_versions_hash',(SELECT md5(string_agg(to_jsonb(v)::text,'|' ORDER BY id)) FROM old_versions v),
    'reader_history_count',(SELECT jsonb_array_length(scene->'publicationHistory') FROM reader),
    'reader_preserved_scene_md5',(SELECT md5((scene#>'{publicationHistory,-1,scene}')::text) FROM reader),
    'reader_restored_document_md5',(SELECT md5(jsonb_set(data,'{chapters,2,scenes,2}',scene#>'{publicationHistory,-1,scene}')::text) FROM reader),
    'reader_unchanged_top_fields',(SELECT (scene-'paragraphs'-'publication'-'publicationHistory')=((scene#>'{publicationHistory,-1,scene}')-'paragraphs'-'publication'-'publicationHistory') FROM reader),
    'outside_map_hash',(SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) FROM public.revision_content_map m,params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id IS DISTINCT FROM p.scene_id AND m.unit_id<>p.scene_id),
    'content_units_hash',(SELECT md5(coalesce(string_agg(to_jsonb(u)::text,'|' ORDER BY id),'')) FROM public.content_units u)
  ),
  'reader',jsonb_build_object(
    'updated_at',(SELECT updated_at FROM reader),
    'scene_id',(SELECT scene->>'id' FROM reader),
    'scene_title',(SELECT scene->>'title' FROM reader),
    'paragraphs',(SELECT jsonb_array_length(scene->'paragraphs') FROM reader),
    'publication',(SELECT scene->'publication' FROM reader),
    'active_revision_links',(SELECT count(*) FROM reader r,jsonb_array_elements(r.scene->'paragraphs') x WHERE x->>'revisionVersionId' IS NOT NULL),
    'editorial_active_versions',(SELECT count(*) FROM reader r,jsonb_array_elements(r.scene->'paragraphs') x WHERE x->>'activeVersion'='A2-CH3-SC3-RESTART-D1'),
    'revision_links_match_working',(SELECT count(*)=233 FROM reader r,jsonb_array_elements(r.scene->'paragraphs') WITH ORDINALITY z(x,ord) JOIN params p ON true JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id AND m.is_included AND m.position=z.ord WHERE x->>'revisionVersionId'=m.paragraph_version_id::text)
  ),
  'manifest_recalculated',(SELECT encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' ORDER BY m.parent_unit_id NULLS FIRST,m.position,m.unit_id),'UTF8')),'hex') FROM public.revision_content_map m LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id,params p WHERE m.snapshot_id=p.snapshot_id)
) AS result;
