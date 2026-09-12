begin read only;
set local statement_timeout='40s';

with p as (
  select
    '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid wid,
    'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid sid
), active as (
  select
    m.unit_id, m.parent_unit_id, m.position, m.is_included,
    m.paragraph_version_id, m.title_override, m.metadata_override,
    v.version_no, v.body_markdown, v.body_hash, v.base_version_id,
    v.change_type, v.change_note, v.word_count, v.created_at, v.created_by,
    case when btrim(coalesce(v.body_markdown,''))='' then 0
      else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end correct_word_count,
    encode(sha256(convert_to(v.body_markdown,'UTF8')),'hex') body_sha256
  from public.revision_content_map m
  cross join p
  left join public.paragraph_versions v on v.id=m.paragraph_version_id
  where m.snapshot_id=p.wid and m.parent_unit_id=p.sid
), reader as (
  select data#>'{chapters,2,scenes,1}' scene, data, updated_at
  from public.novel_documents where id='quantum-vibration-novel-en-act-5'
), reader_paragraphs as (
  select ord::int position, x paragraph,
    x->>'id' unit_id,
    x->>'revisionVersionId' revision_version_id,
    x#>>array['versions',x->>'activeVersion','content'] body
  from reader, jsonb_array_elements(scene->'paragraphs') with ordinality z(x,ord)
)
select jsonb_build_object(
  'queried_at',now(),
  'mode','READ ONLY',
  'hierarchy',(select jsonb_agg(to_jsonb(u) order by u.id) from public.content_units u
    where u.id in ('97ada920-0018-5af7-8b60-c0228f0c7ff4','793afd2f-abf2-5f36-94b3-ccc52bff9edd','f69327d2-29d5-5118-aa1a-32ceac117618')),
  'snapshot',(select to_jsonb(s) from public.revision_snapshots s,p where s.id=p.wid),
  'scene_map',(select to_jsonb(m) from public.revision_content_map m,p where m.snapshot_id=p.wid and m.unit_id=p.sid),
  'active_rows',(select jsonb_agg(to_jsonb(a)||jsonb_build_object('reader',rp.paragraph) order by a.position)
    from active a left join reader_paragraphs rp using(position) where a.is_included),
  'excluded_rows',(select jsonb_agg(jsonb_build_object(
      'unit_id',unit_id,'position',position,'is_included',is_included,
      'paragraph_version_id',paragraph_version_id,'title_override',title_override,'metadata_override',metadata_override
    ) order by position,unit_id) from active where not is_included),
  'target_summary',(select jsonb_build_object(
      'maps',count(*),'included',count(*) filter(where is_included),'excluded',count(*) filter(where not is_included),
      'stored_sum',sum(word_count) filter(where is_included),'correct_sum',sum(correct_word_count) filter(where is_included),
      'mismatches',count(*) filter(where is_included and word_count is distinct from correct_word_count),
      'd1_rows',count(*) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%'),
      'd1_mismatches',count(*) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%' and word_count is distinct from correct_word_count),
      'd1_correct_rows',count(*) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%' and word_count=correct_word_count),
      'd1_correct_stored',sum(word_count) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%' and word_count=correct_word_count),
      'd1_wrong_stored',sum(word_count) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%' and word_count is distinct from correct_word_count),
      'd1_wrong_correct',sum(correct_word_count) filter(where is_included and change_note like '%A2-CH3-SC2-RESTART-D1%' and word_count is distinct from correct_word_count)
    ) from active),
  'working_body',(select jsonb_build_object(
      'blocks',count(*),'bytes',octet_length(string_agg(body_markdown,E'\n\n' order by position)||E'\n'),
      'sha256',encode(sha256(convert_to(string_agg(body_markdown,E'\n\n' order by position)||E'\n','UTF8')),'hex'),
      'tokens',sum(correct_word_count)
    ) from active where is_included),
  'reader_scene',(select scene from reader),
  'reader_body',(select jsonb_build_object(
      'blocks',count(*),'bytes',octet_length(string_agg(body,E'\n\n' order by position)||E'\n'),
      'sha256',encode(sha256(convert_to(string_agg(body,E'\n\n' order by position)||E'\n','UTF8')),'hex')
    ) from reader_paragraphs),
  'previous_scene',(select data#>'{chapters,2,scenes,0}' from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
  'next_scene',(select data#>'{chapters,2,scenes,2}' from public.novel_documents where id='quantum-vibration-novel-en-act-5'),
  'correction_checkpoint',(select jsonb_agg(to_jsonb(s)) from public.revision_snapshots s where code='PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01'),
  'correction_versions',(select count(*) from public.paragraph_versions where change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
  'correction_lineage',(select count(*) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'),
  'whole_map_count',(select count(*) from public.revision_content_map m,p where m.snapshot_id=p.wid),
  'whole_map_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by unit_id)) from public.revision_content_map m,p where m.snapshot_id=p.wid),
  'outside_map_hash',(select md5(coalesce(string_agg(to_jsonb(m)::text,'|' order by unit_id),'')) from public.revision_content_map m,p where m.snapshot_id=p.wid and m.parent_unit_id is distinct from p.sid and m.unit_id<>p.sid),
  'outside_stored',(select sum(v.word_count) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.is_included and m.parent_unit_id is distinct from p.sid),
  'outside_correct',(select sum(case when btrim(coalesce(v.body_markdown,''))='' then 0 else cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) end) from public.revision_content_map m join public.paragraph_versions v on v.id=m.paragraph_version_id,p where m.snapshot_id=p.wid and m.is_included and m.parent_unit_id is distinct from p.sid),
  'document_md5',(select md5(data::text) from reader),
  'other_documents_hash',(select md5(coalesce(string_agg(to_jsonb(d)::text,'|' order by id),'')) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-5'),
  'versions_count',(select count(*) from public.paragraph_versions),
  'lineage_count',(select count(*) from public.paragraph_version_lineage),
  'd1_lineage_count',(select count(*) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A2-CH3-SC2-RESTART-D1%' and v.change_note not like '%WORDCOUNT_CORRECTION_C01%'),
  'd1_lineage_hash',(select md5(coalesce(string_agg(to_jsonb(l)::text,'|' order by l.child_version_id,l.sequence_no),'')) from public.paragraph_version_lineage l join public.paragraph_versions v on v.id=l.child_version_id where v.change_note like '%A2-CH3-SC2-RESTART-D1%' and v.change_note not like '%WORDCOUNT_CORRECTION_C01%'),
  'other_snapshots_hash',(select md5(coalesce(string_agg(to_jsonb(s)::text,'|' order by id),'')) from public.revision_snapshots s,p where s.id<>p.wid),
  'units_hash',(select md5(string_agg(to_jsonb(u)::text,'|' order by id)) from public.content_units u),
  'matrices_hash',(select md5(string_agg(to_jsonb(m)::text,'|' order by to_jsonb(m)::text)) from public.scene_matrices m),
  'constraints',(select jsonb_agg(jsonb_build_object('table',c.relname,'name',co.conname,'def',pg_get_constraintdef(co.oid)) order by c.relname,co.conname)
    from pg_constraint co join pg_class c on c.oid=co.conrelid join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname in ('paragraph_versions','paragraph_version_lineage','revision_content_map','revision_snapshots')),
  'triggers',(select jsonb_agg(jsonb_build_object('table',c.relname,'name',t.tgname,'definition',pg_get_triggerdef(t.oid),'function',pg_get_functiondef(t.tgfoid)) order by c.relname,t.tgname)
    from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname in ('revision_snapshots','revision_content_map','paragraph_versions','paragraph_version_lineage','novel_documents') and not t.tgisinternal)
) as preflight;

commit;
