WITH
params AS (
  SELECT
    '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid AS snapshot_id,
    'ab3816ac-7ba0-5dc7-a779-26ddf714fb0e'::uuid AS scene_id
),
working_body AS (
  SELECT string_agg(v.body_markdown, E'\n\n' ORDER BY m.position) || E'\n' AS body
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id AND m.is_included
  JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
reader AS (
  SELECT d.data, d.data#>'{chapters,2,scenes,2}' AS scene
  FROM public.novel_documents d
  WHERE d.id='quantum-vibration-novel-en-act-5'
),
reader_body AS (
  SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'], E'\n\n' ORDER BY z.ord) || E'\n' AS body
  FROM reader r, jsonb_array_elements(r.scene->'paragraphs') WITH ORDINALITY z(x,ord)
),
target_versions AS (
  SELECT DISTINCT v.*
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id
  JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
snapshot_agg AS (
  SELECT
    count(*) FILTER (WHERE m.is_included) AS included_maps,
    count(*) FILTER (WHERE NOT m.is_included) AS excluded_maps,
    count(*) FILTER (WHERE m.is_included AND m.paragraph_version_id IS NULL) AS included_null_version,
    count(v.id) FILTER (WHERE m.is_included) AS join_rows,
    coalesce(sum(v.word_count) FILTER (WHERE m.is_included),0) AS stored_sum,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FILTER (WHERE m.is_included),0) AS raw_sum
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id
  LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
),
outside_agg AS (
  SELECT
    count(*) FILTER (WHERE m.is_included) AS included_maps,
    count(*) FILTER (WHERE m.is_included AND m.paragraph_version_id IS NULL) AS included_null_version,
    count(v.id) FILTER (WHERE m.is_included) AS join_rows,
    coalesce(sum(v.word_count) FILTER (WHERE m.is_included),0) AS stored_sum,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FILTER (WHERE m.is_included),0) AS raw_sum,
    count(*) FILTER (WHERE m.is_included AND v.id IS NOT NULL AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) AS mismatch_count,
    coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))-v.word_count) FILTER (WHERE m.is_included AND v.id IS NOT NULL),0) AS mismatch_delta
  FROM params p
  JOIN public.revision_content_map m ON m.snapshot_id=p.snapshot_id AND m.parent_unit_id IS DISTINCT FROM p.scene_id
  LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
)
SELECT jsonb_build_object(
  'queried_at', clock_timestamp(),
  'snapshot', (SELECT to_jsonb(s) FROM public.revision_snapshots s, params p WHERE s.id=p.snapshot_id),
  'counts', jsonb_build_object(
    'working_maps', (SELECT count(*) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id),
    'versions', (SELECT count(*) FROM public.paragraph_versions),
    'lineages', (SELECT count(*) FROM public.paragraph_version_lineage),
    'content_units', (SELECT count(*) FROM public.content_units),
    'locked_snapshots', (SELECT count(*) FROM public.revision_snapshots WHERE state='locked'),
    'target_maps', (SELECT count(*) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id),
    'target_included', (SELECT count(*) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id AND m.is_included),
    'target_versions', (SELECT count(*) FROM target_versions),
    'target_token_mismatches', (SELECT count(*) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id, params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id AND m.is_included AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))),
    'new_editorial_versions', (SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC3-RESTART-D1%'),
    'new_editorial_lineages', (SELECT count(*) FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id WHERE v.change_note LIKE '%A2-CH3-SC3-RESTART-D1%'),
    'checkpoint', (SELECT count(*) FROM public.revision_snapshots WHERE code='PRE_A2_CH3_SC3_RESTART_D1'),
    'c01_active_links', (SELECT count(*) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id AND m.paragraph_version_id IN (SELECT id FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'))
  ),
  'body', jsonb_build_object(
    'working_bytes', (SELECT octet_length(body) FROM working_body),
    'working_sha256', (SELECT encode(sha256(convert_to(body,'UTF8')),'hex') FROM working_body),
    'reader_bytes', (SELECT octet_length(body) FROM reader_body),
    'reader_sha256', (SELECT encode(sha256(convert_to(body,'UTF8')),'hex') FROM reader_body)
  ),
  'fingerprints', jsonb_build_object(
    'working_map_hash', (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id),
    'target_map_hash', (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id=p.scene_id),
    'outside_map_hash', (SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) FROM public.revision_content_map m, params p WHERE m.snapshot_id=p.snapshot_id AND m.parent_unit_id IS DISTINCT FROM p.scene_id AND m.unit_id<>p.scene_id),
    'target_versions_hash', (SELECT md5(string_agg(to_jsonb(tv)::text,'|' ORDER BY id)) FROM target_versions tv),
    'reader_document_md5', (SELECT md5(data::text) FROM reader),
    'reader_scene_md5', (SELECT md5(scene::text) FROM reader),
    'all_lineages_hash', (SELECT md5(coalesce(string_agg(to_jsonb(l)::text,'|' ORDER BY child_version_id,parent_version_id,sequence_no),'')) FROM public.paragraph_version_lineage l),
    'content_units_hash', (SELECT md5(coalesce(string_agg(to_jsonb(u)::text,'|' ORDER BY id),'')) FROM public.content_units u)
  ),
  'snapshot_aggregate', (SELECT to_jsonb(snapshot_agg) FROM snapshot_agg),
  'outside_aggregate', (SELECT to_jsonb(outside_agg) FROM outside_agg)
) AS result;
