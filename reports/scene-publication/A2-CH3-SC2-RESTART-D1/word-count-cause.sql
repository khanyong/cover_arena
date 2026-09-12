begin read only;
set local statement_timeout = '20s';

with affected as (
  select
    v.id,
    v.word_count,
    case
      when btrim(v.body_markdown) = '' then 0
      else cardinality(regexp_split_to_array(btrim(v.body_markdown), E'\\s+'))
    end as correct_whitespace_tokens,
    case
      when btrim(v.body_markdown) = '' then 0
      else cardinality(regexp_split_to_array(btrim(v.body_markdown), E'\s+'))
    end as generated_faulty_pattern_count
  from public.paragraph_versions v
  where v.change_note like '%A2-CH3-SC2-RESTART-D1%'
)
select jsonb_build_object(
  'queried_at', now(),
  'mode', 'READ ONLY',
  'sql_faulty_pattern_literal', E'\s+',
  'sql_correct_pattern_literal', E'\\s+',
  'new_version_rows', count(*),
  'stored_sum', sum(word_count),
  'correct_whitespace_token_sum', sum(correct_whitespace_tokens),
  'faulty_pattern_count_sum', sum(generated_faulty_pattern_count),
  'stored_matches_faulty_pattern_rows', count(*) filter (where word_count = generated_faulty_pattern_count),
  'stored_matches_correct_count_rows', count(*) filter (where word_count = correct_whitespace_tokens),
  'stored_mismatch_correct_count_rows', count(*) filter (where word_count is distinct from correct_whitespace_tokens),
  'total_deficit', sum(correct_whitespace_tokens - word_count)
) as word_count_cause
from affected;

commit;
