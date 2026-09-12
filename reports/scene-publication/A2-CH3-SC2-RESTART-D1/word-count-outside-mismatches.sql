begin read only;
set local statement_timeout = '20s';

with rows as (
  select
    m.parent_unit_id,
    p.title as parent_title,
    p.source_path as parent_source_path,
    m.unit_id,
    m.position,
    v.id as version_id,
    v.change_note,
    v.word_count as stored_word_count,
    case
      when btrim(v.body_markdown) = '' then 0
      else cardinality(regexp_split_to_array(btrim(v.body_markdown), E'\\s+'))
    end as computed_tokens
  from public.revision_content_map m
  join public.paragraph_versions v on v.id = m.paragraph_version_id
  left join public.content_units p on p.id = m.parent_unit_id
  where m.snapshot_id = '66cda81f-6a3a-4c8b-a226-c7169ffd2710'
    and m.is_included
    and m.parent_unit_id is distinct from 'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid
),
mismatches as (
  select *, stored_word_count - computed_tokens as delta
  from rows
  where stored_word_count is distinct from computed_tokens
)
select jsonb_build_object(
  'queried_at', now(),
  'mode', 'READ ONLY',
  'row_count', count(*),
  'stored_sum', sum(stored_word_count),
  'computed_sum', sum(computed_tokens),
  'net_delta', sum(delta),
  'rows', jsonb_agg(to_jsonb(mismatches) order by parent_source_path, position)
) as outside_mismatches
from mismatches;

commit;
