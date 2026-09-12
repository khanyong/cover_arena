begin read only;
set local statement_timeout = '40s';

with
params as (
  select
    '66cda81f-6a3a-4c8b-a226-c7169ffd2710'::uuid as current_snapshot_id,
    '4ca3882a-2d13-4232-b26f-e91014ae2a03'::uuid as checkpoint_snapshot_id,
    'f69327d2-29d5-5118-aa1a-32ceac117618'::uuid as target_scene_id
),
layers as (
  select 'pre_checkpoint'::text as layer, checkpoint_snapshot_id as snapshot_id from params
  union all
  select 'post_current', current_snapshot_id from params
),
base as (
  select
    l.layer,
    m.*,
    v.id as joined_version_id,
    v.word_count as version_word_count,
    v.change_note as version_change_note,
    v.body_markdown,
    case
      when v.id is null then null
      when btrim(coalesce(v.body_markdown, '')) = '' then 0
      else cardinality(regexp_split_to_array(btrim(v.body_markdown), E'\\s+'))
    end as computed_tokens
  from layers l
  join public.revision_content_map m on m.snapshot_id = l.snapshot_id
  left join public.paragraph_versions v on v.id = m.paragraph_version_id
),
scoped as (
  select b.*, 'all'::text as scope from base b
  union all
  select b.*, 'target_scene' from base b, params p
   where b.parent_unit_id = p.target_scene_id
  union all
  select b.*, 'outside_target' from base b, params p
   where b.parent_unit_id is distinct from p.target_scene_id
),
scope_aggregates as (
  select
    layer,
    scope,
    count(*) as map_rows,
    count(*) filter (where is_included) as included_map_rows,
    count(*) filter (where not is_included) as excluded_map_rows,
    count(*) filter (where is_included and paragraph_version_id is null) as included_null_version_id_rows,
    count(*) filter (where not is_included and paragraph_version_id is null) as excluded_null_version_id_rows,
    count(*) filter (where is_included and paragraph_version_id is not null) as included_nonnull_version_id_rows,
    count(*) filter (where is_included and paragraph_version_id is not null and joined_version_id is null) as included_missing_version_rows,
    count(joined_version_id) filter (where is_included) as inner_join_rows,
    count(distinct unit_id) filter (where is_included and joined_version_id is not null) as inner_join_distinct_map_rows,
    count(distinct joined_version_id) filter (where is_included) as inner_join_distinct_version_rows,
    count(joined_version_id) filter (where is_included)
      - count(distinct unit_id) filter (where is_included and joined_version_id is not null) as join_duplicate_rows,
    count(joined_version_id) filter (where is_included)
      - count(distinct joined_version_id) filter (where is_included) as repeated_version_join_rows,
    count(*) filter (where is_included and joined_version_id is not null and version_word_count is null) as joined_null_word_count_rows,
    sum(version_word_count) filter (where is_included and joined_version_id is not null) as stored_word_count_contribution,
    sum(computed_tokens) filter (where is_included and joined_version_id is not null) as computed_raw_token_contribution,
    sum(version_word_count - computed_tokens) filter (where is_included and joined_version_id is not null and version_word_count is not null) as stored_minus_computed,
    count(*) filter (where is_included and joined_version_id is not null and version_word_count is distinct from computed_tokens) as mismatched_word_count_rows
  from scoped
  group by layer, scope
),
snapshot_metadata as (
  select
    l.layer,
    jsonb_build_object(
      'snapshot_id', s.id,
      'code', s.code,
      'state', s.state,
      'stored_word_count', s.word_count,
      'manifest_hash', s.manifest_hash,
      'updated_at', s.updated_at
    ) as value
  from layers l
  join public.revision_snapshots s on s.id = l.snapshot_id
),
target_bodies as (
  select
    layer,
    count(*) as included_blocks,
    octet_length(string_agg(body_markdown, E'\n\n' order by position) || E'\n') as bytes,
    encode(sha256(convert_to(string_agg(body_markdown, E'\n\n' order by position) || E'\n', 'UTF8')), 'hex') as sha256,
    sum(computed_tokens) as raw_tokens,
    sum(version_word_count) as stored_version_word_count,
    sum(version_word_count - computed_tokens) as stored_minus_raw
  from base, params
  where parent_unit_id = target_scene_id
    and is_included
    and joined_version_id is not null
  group by layer
),
target_version_classes as (
  select
    layer,
    case
      when layer = 'pre_checkpoint' then 'preexisting_active_versions'
      when version_change_note like '%A2-CH3-SC2-RESTART-D1%' then 'new_D1_versions'
      else 'reused_existing_versions'
    end as version_class,
    count(*) as join_rows,
    count(distinct unit_id) as distinct_map_rows,
    count(distinct joined_version_id) as distinct_version_rows,
    sum(version_word_count) as stored_word_count_contribution,
    sum(computed_tokens) as computed_raw_token_contribution,
    sum(version_word_count - computed_tokens) as stored_minus_computed,
    count(*) filter (where version_word_count is distinct from computed_tokens) as mismatched_rows
  from base, params
  where parent_unit_id = target_scene_id
    and is_included
    and joined_version_id is not null
  group by layer, version_class
),
top_pre_mismatches as (
  select jsonb_agg(to_jsonb(x) order by abs(x.delta) desc, x.position) as value
  from (
    select
      unit_id,
      position,
      joined_version_id as version_id,
      version_word_count as stored_word_count,
      computed_tokens,
      version_word_count - computed_tokens as delta,
      left(replace(body_markdown, E'\n', ' '), 160) as body_preview
    from base, params
    where layer = 'pre_checkpoint'
      and parent_unit_id = target_scene_id
      and is_included
      and joined_version_id is not null
      and version_word_count is distinct from computed_tokens
    order by abs(version_word_count - computed_tokens) desc, position
    limit 25
  ) x
),
summary as (
  select
    (select stored_word_count_contribution from scope_aggregates where layer = 'pre_checkpoint' and scope = 'all') as pre_recalculated_snapshot,
    (select stored_word_count_contribution from scope_aggregates where layer = 'post_current' and scope = 'all') as post_recalculated_snapshot,
    (select stored_word_count_contribution from scope_aggregates where layer = 'pre_checkpoint' and scope = 'target_scene') as pre_target_stored,
    (select stored_word_count_contribution from scope_aggregates where layer = 'post_current' and scope = 'target_scene') as post_target_stored,
    (select computed_raw_token_contribution from scope_aggregates where layer = 'pre_checkpoint' and scope = 'target_scene') as pre_target_raw,
    (select computed_raw_token_contribution from scope_aggregates where layer = 'post_current' and scope = 'target_scene') as post_target_raw,
    (select stored_word_count_contribution from scope_aggregates where layer = 'pre_checkpoint' and scope = 'outside_target') as pre_outside_stored,
    (select stored_word_count_contribution from scope_aggregates where layer = 'post_current' and scope = 'outside_target') as post_outside_stored,
    (select computed_raw_token_contribution from scope_aggregates where layer = 'pre_checkpoint' and scope = 'outside_target') as pre_outside_raw,
    (select computed_raw_token_contribution from scope_aggregates where layer = 'post_current' and scope = 'outside_target') as post_outside_raw
)
select jsonb_build_object(
  'queried_at', now(),
  'mode', 'READ ONLY',
  'snapshot_metadata', (select jsonb_object_agg(layer, value) from snapshot_metadata),
  'scope_aggregates', (select jsonb_agg(to_jsonb(a) order by layer, scope) from scope_aggregates a),
  'target_bodies', (select jsonb_agg(to_jsonb(t) order by layer) from target_bodies t),
  'target_version_classes', (select jsonb_agg(to_jsonb(c) order by layer, version_class) from target_version_classes c),
  'top_pre_target_mismatches', (select value from top_pre_mismatches),
  'delta_reconciliation', (
    select jsonb_build_object(
      'stored_snapshot_delta', pre_recalculated_snapshot - post_recalculated_snapshot,
      'target_stored_word_count_delta', pre_target_stored - post_target_stored,
      'target_raw_token_delta', pre_target_raw - post_target_raw,
      'pre_target_stored_minus_raw', pre_target_stored - pre_target_raw,
      'post_target_stored_minus_raw', post_target_stored - post_target_raw,
      'difference_between_deltas', (pre_recalculated_snapshot - post_recalculated_snapshot) - (pre_target_raw - post_target_raw),
      'pre_outside_stored', pre_outside_stored,
      'post_outside_stored', post_outside_stored,
      'outside_stored_delta', pre_outside_stored - post_outside_stored,
      'pre_outside_raw', pre_outside_raw,
      'post_outside_raw', post_outside_raw,
      'outside_raw_delta', pre_outside_raw - post_outside_raw,
      'conditional_post_if_current_target_used_raw_tokens', pre_recalculated_snapshot - pre_target_stored + post_target_raw
    )
    from summary
  )
) as word_count_audit;

commit;
