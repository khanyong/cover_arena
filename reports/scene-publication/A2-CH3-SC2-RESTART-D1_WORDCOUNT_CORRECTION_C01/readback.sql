begin read only;
set local statement_timeout='55s';

with p as (
  select
    '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid wid,
    'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid sid,
    '0b8df80e-9bfb-4fdd-8e58-76e27f9c204e'::uuid bid
), current_scene as (
  select data#>'{chapters,2,scenes,1}' scene, data, updated_at
  from public.novel_documents where id='quantum-vibration-novel-en-act-5'
), old_scene as (
  select scene#>'{publicationHistory,-1,scene}' scene from current_scene
), active as (
  select m.*,v.*,
    case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end correct_wc
  from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p
  where m.snapshot_id=p.wid and m.parent_unit_id=p.sid and m.is_included
), backup_active as (
  select m.*,v.*,
    case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end correct_wc
  from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p
  where m.snapshot_id=p.bid and m.parent_unit_id=p.sid and m.is_included
), current_reader as (
  select ord::int position,x from current_scene,jsonb_array_elements(scene->'paragraphs') with ordinality z(x,ord)
), old_reader as (
  select ord::int position,x from old_scene,jsonb_array_elements(scene->'paragraphs') with ordinality z(x,ord)
), map_compare as (
  select c.unit_id,c.position,c.is_included,c.paragraph_version_id current_version_id,b.paragraph_version_id old_version_id,
    (to_jsonb(c) is distinct from (to_jsonb(b)||jsonb_build_object('snapshot_id',c.snapshot_id))) row_changed
  from public.revision_content_map c join public.revision_content_map b on b.unit_id=c.unit_id,p
  where c.snapshot_id=p.wid and b.snapshot_id=p.bid and (c.parent_unit_id=p.sid or c.unit_id=p.sid)
)
select jsonb_build_object(
  'queried_at',now(),'mode','INDEPENDENT READ ONLY AFTER COMMIT',
  'snapshot',(select to_jsonb(s) from public.revision_snapshots s,p where s.id=p.wid),
  'snapshot_calculated_word_count',(select sum(v.word_count) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.is_included),
  'snapshot_calculated_raw_tokens',(select sum(case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.is_included),
  'snapshot_calculated_manifest',(select encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' order by m.parent_unit_id nulls first,m.position,m.unit_id),'UTF8')),'hex') from public.revision_content_map m left join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid),
  'checkpoint',(select to_jsonb(s) from public.revision_snapshots s,p where s.id=p.bid),
  'checkpoint_count',(select count(*) from public.revision_snapshots where code='PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01'),
  'checkpoint_map_count',(select count(*) from public.revision_content_map m,p where m.snapshot_id=p.bid),
  'checkpoint_normalized_map_hash',(select md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',p.wid))::text,'|' order by unit_id)) from public.revision_content_map m,p where m.snapshot_id=p.bid group by p.wid),
  'current_map_count',(select count(*) from public.revision_content_map m,p where m.snapshot_id=p.wid),
  'map_compare',(select jsonb_build_object(
    'scoped_rows',count(*),'changed',count(*) filter(where row_changed),
    'included_changed',count(*) filter(where is_included and row_changed),
    'included_unchanged',count(*) filter(where is_included and not row_changed),
    'excluded_changed',count(*) filter(where not is_included and row_changed),
    'excluded_unchanged',count(*) filter(where not is_included and not row_changed),
    'scene_map_changed',count(*) filter(where unit_id='f69327d2-29d5-5118-aa1a-32ceac117618' and row_changed)
  ) from map_compare),
  'target_active',(select jsonb_build_object(
    'rows',count(*),'stored_sum',sum(word_count),'correct_sum',sum(correct_wc),
    'mismatches',count(*) filter(where word_count is distinct from correct_wc),
    'correction_versions',count(*) filter(where change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
    'correction_stored',sum(word_count) filter(where change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
    'unchanged_d1_correct_rows',count(*) filter(where change_note like '%A2-CH3-SC2-RESTART-D1%' and change_note not like '%WORDCOUNT_CORRECTION_C01%'),
    'unchanged_d1_correct_sum',sum(word_count) filter(where change_note like '%A2-CH3-SC2-RESTART-D1%' and change_note not like '%WORDCOUNT_CORRECTION_C01%'),
    'reused_rows',count(*) filter(where change_note not like '%A2-CH3-SC2-RESTART-D1%')
  ) from active),
  'target_preimage',(select jsonb_build_object('rows',count(*),'stored_sum',sum(word_count),'correct_sum',sum(correct_wc),'mismatches',count(*) filter(where word_count is distinct from correct_wc)) from backup_active),
  'working_body',(select jsonb_build_object('blocks',count(*),'bytes',octet_length(string_agg(body_markdown,E'\n\n' order by position)||E'\n'),'sha256',encode(sha256(convert_to(string_agg(body_markdown,E'\n\n' order by position)||E'\n','UTF8')),'hex')) from active),
  'reader_body',(select jsonb_build_object('blocks',count(*),'bytes',octet_length(string_agg(x#>>array['versions',x->>'activeVersion','content'],E'\n\n' order by position)||E'\n'),'sha256',encode(sha256(convert_to(string_agg(x#>>array['versions',x->>'activeVersion','content'],E'\n\n' order by position)||E'\n','UTF8')),'hex')) from current_reader),
  'reader_link_mismatches',(select count(*) from current_reader r join active a using(position) where (r.x->>'id') is distinct from a.unit_id::text or (r.x->>'revisionVersionId') is distinct from a.id::text or (r.x#>>array['versions',r.x->>'activeVersion','content']) is distinct from a.body_markdown),
  'reader_change_scope',(select jsonb_build_object(
    'revision_id_changes',count(*) filter(where (c.x->>'revisionVersionId') is distinct from (o.x->>'revisionVersionId')),
    'other_paragraph_changes',count(*) filter(where (c.x-'revisionVersionId') is distinct from (o.x-'revisionVersionId')),
    'top_level_nonparagraph_nonhistory_changed',((select scene-'paragraphs'-'publicationHistory' from current_scene) is distinct from (select scene-'paragraphs'-'publicationHistory' from old_scene)),
    'prior_history_preserved',((select (scene->'publicationHistory')-((jsonb_array_length(scene->'publicationHistory'))-1) from current_scene) = (select scene->'publicationHistory' from old_scene)),
    'preimage_md5',(select md5(scene::text) from old_scene),
    'history_count',(select jsonb_array_length(scene->'publicationHistory') from current_scene),
    'last_checkpoint_id',(select scene#>>'{publicationHistory,-1,checkpoint_id}' from current_scene),
    'last_correction_id',(select scene#>>'{publicationHistory,-1,correction_id}' from current_scene)
  ) from current_reader c join old_reader o using(position)),
  'new_versions',(select jsonb_build_object(
    'count',count(*),'stored_sum',sum(nv.word_count),'correct_sum',sum(case when btrim(coalesce(nv.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(nv.body_markdown),'[[:space:]]+')) end),
    'wrong_word_count',count(*) filter(where nv.word_count is distinct from case when btrim(coalesce(nv.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(nv.body_markdown),'[[:space:]]+')) end),
    'body_or_hash_mismatch',count(*) filter(where nv.body_markdown is distinct from ov.body_markdown or nv.body_hash is distinct from ov.body_hash),
    'base_mismatch',count(*) filter(where nv.base_version_id is distinct from ov.id),
    'wrong_change_type',count(*) filter(where nv.change_type<>'calibration'),
    'lineage_count',count(l.id),'lineage_mismatch',count(*) filter(where l.parent_version_id is distinct from ov.id or l.relation_type<>'rewritten_from' or l.sequence_no<>1)
  ) from public.paragraph_versions nv join public.paragraph_versions ov on ov.id=nv.base_version_id left join public.paragraph_version_lineage l on l.child_version_id=nv.id where nv.change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
  'original_d1',(select jsonb_build_object(
    'versions_count',count(*),'versions_hash',md5(string_agg(to_jsonb(v)::text,'|' order by v.id)),
    'lineage_count',(select count(*) from public.paragraph_version_lineage l join public.paragraph_versions x on x.id=l.child_version_id where x.change_note like '%A2-CH3-SC2-RESTART-D1%' and x.change_note not like '%WORDCOUNT_CORRECTION_C01%'),
    'lineage_hash',(select md5(string_agg(to_jsonb(l)::text,'|' order by l.child_version_id,l.sequence_no)) from public.paragraph_version_lineage l join public.paragraph_versions x on x.id=l.child_version_id where x.change_note like '%A2-CH3-SC2-RESTART-D1%' and x.change_note not like '%WORDCOUNT_CORRECTION_C01%')
  ) from public.paragraph_versions v where v.change_note like '%A2-CH3-SC2-RESTART-D1%' and v.change_note not like '%WORDCOUNT_CORRECTION_C01%'),
  'outside_aggregate',(select jsonb_build_object(
    'included_maps',count(*) filter(where m.is_included),'join_rows',count(v.id) filter(where m.is_included),
    'included_null_version_id',count(*) filter(where m.is_included and m.paragraph_version_id is null),
    'stored_sum',sum(v.word_count) filter(where m.is_included),
    'correct_sum',sum(case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end) filter(where m.is_included and v.id is not null),
    'mismatches',count(*) filter(where m.is_included and v.id is not null and v.word_count is distinct from case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end)
  ) from public.revision_content_map m left join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.parent_unit_id is distinct from p.sid),
  'outside_map_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m,p where m.snapshot_id=p.wid and m.parent_unit_id is distinct from p.sid and m.unit_id<>p.sid),
  'other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-5'),
  'other_snapshots_hash',(select md5(coalesce(string_agg(to_jsonb(s)::text,'|' order by id),'')) from public.revision_snapshots s,p where s.id not in(p.wid,p.bid)),
  'units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
  'matrices_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by to_jsonb(m)::text)) from public.scene_matrices m),
  'versions_count',(select count(*) from public.paragraph_versions),
  'lineage_count',(select count(*) from public.paragraph_version_lineage)
) readback;

commit;
