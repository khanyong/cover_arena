begin read only;
set local statement_timeout = '30s';

with current_state as (
  select
    now() as queried_at,
    (select encode(sha256(convert_to(string_agg(v.body_markdown, E'\n\n' order by m.position) || E'\n', 'UTF8')), 'hex')
       from public.revision_content_map m
       join public.paragraph_versions v on v.id = m.paragraph_version_id
      where m.snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'
        and m.parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618'
        and m.is_included) as working_sha256,
    (select encode(sha256(convert_to((data #>> '{chapters,2,scenes,1,paragraphs,0,versions,v_en,content}') || E'\n', 'UTF8')), 'hex')
       from public.novel_documents where id = 'quantum-vibration-novel-en-act-5') as reader_sha256,
    (select count(*) from public.revision_content_map
      where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'
        and parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618'
        and is_included) as included_count,
    (select count(*) from public.revision_content_map
      where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710') as total_map_count,
    (select md5(string_agg(to_jsonb(m)::text, '|' order by unit_id)) from public.revision_content_map m
      where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'
        and parent_unit_id = 'f69327d2-29d5-5118-aa1a-32ceac117618') as target_map_hash,
    (select md5(coalesce(string_agg(to_jsonb(m)::text, '|' order by unit_id), '')) from public.revision_content_map m
      where snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'
        and parent_unit_id is distinct from 'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid
        and unit_id <> 'f69327d2-29d5-5118-aa1a-32ceac117618') as outside_map_hash,
    (select md5(data::text) from public.novel_documents where id = 'quantum-vibration-novel-en-act-5') as reader_doc_md5,
    (select md5(coalesce(string_agg(to_jsonb(d)::text, '|' order by id), '')) from public.novel_documents d
      where id <> 'quantum-vibration-novel-en-act-5') as other_docs_hash,
    (select word_count from public.revision_snapshots where id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710') as snapshot_word_count,
    (select manifest_hash from public.revision_snapshots where id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710') as snapshot_manifest,
    (select count(*) from public.revision_snapshots where code = 'PRE_A2_CH3_SC2_RESTART_D1') as checkpoint_count,
    (select count(*) from public.paragraph_versions where change_note like '%A2-CH3-SC2-RESTART-D1%') as new_version_count
)
select jsonb_build_object(
  'queried_at', queried_at,
  'status', case when
    working_sha256 = 'fa80face25b0acbbfeb5eb9b07d16b56ed55a73d42bec1548f9fab173dd2d6fe' and
    reader_sha256 = 'fa80face25b0acbbfeb5eb9b07d16b56ed55a73d42bec1548f9fab173dd2d6fe' and
    included_count = 815 and total_map_count = 45647 and
    target_map_hash = 'f68128e63a051e7494269f1f77c70f09' and
    outside_map_hash = '8722590c2ae5c5b0075446f36bbb882b' and
    reader_doc_md5 = '13222b6159335647bface9aaedbe648a' and
    other_docs_hash = '39cf91b8bd2cccc8c81a060c780a40e1' and
    snapshot_word_count = 202505 and
    snapshot_manifest = '9669613d93d1ea15475ca96c0f606e36a65af07d28b072baee9b325d44ce05a2' and
    checkpoint_count = 0 and new_version_count = 0
  then 'PASS' else 'FAIL' end,
  'working_sha256', working_sha256,
  'reader_sha256', reader_sha256,
  'included_count', included_count,
  'total_map_count', total_map_count,
  'target_map_hash', target_map_hash,
  'outside_map_hash', outside_map_hash,
  'reader_doc_md5', reader_doc_md5,
  'other_docs_hash', other_docs_hash,
  'snapshot_word_count', snapshot_word_count,
  'snapshot_manifest', snapshot_manifest,
  'checkpoint_count', checkpoint_count,
  'new_version_count', new_version_count
) as rollback_check
from current_state;

commit;
