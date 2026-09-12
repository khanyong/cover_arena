BEGIN READ ONLY; SET LOCAL statement_timeout='20s';
SELECT jsonb_build_object(
'chapters',(select jsonb_agg(jsonb_build_object('index',n-1,'id',v->>'id','title',v->>'title','scenes',(select jsonb_agg(jsonb_build_object('id',s->>'id','title',s->>'title')) from jsonb_array_elements(v->'scenes') s))) from public.novel_documents d cross join lateral jsonb_array_elements(data->'chapters') with ordinality c(v,n) where d.id='quantum-vibration-novel-en-act-3'),
'units',(select jsonb_agg(jsonb_build_object('unit',to_jsonb(u),'map',to_jsonb(m))) from public.content_units u join public.revision_content_map m on m.unit_id=u.id and m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' where u.project_id='707e3ae1-0817-467a-bb42-5401c646151e' and u.source_path in ('act-3/ch-2','act-3/ch-3')),
'snapshot',(select to_jsonb(s) from public.revision_snapshots s where id='66cda81f-6a3a-4c8b-a226-c7169ffd2710'),
'doc_hash',(select md5(data::text) from public.novel_documents where id='quantum-vibration-novel-en-act-3'),
'doc_except_titles',(select md5((data #- '{chapters,1,title}' #- '{chapters,2,title}')::text) from public.novel_documents where id='quantum-vibration-novel-en-act-3'),
'doc_meta',(select to_jsonb(d)-'data' from public.novel_documents d where id='quantum-vibration-novel-en-act-3'),
'versions_hash',(select md5(string_agg(md5(to_jsonb(v)::text),'|' order by id)) from public.paragraph_versions v),
'lineage_hash',(select md5(string_agg(to_jsonb(l)::text,'|' order by id)) from public.paragraph_version_lineage l),
'units_hash',(select md5(string_agg(md5(to_jsonb(u)::text),'|' order by id)) from public.content_units u),
'snapshots_hash',(select md5(string_agg(to_jsonb(s)::text,'|' order by id)) from public.revision_snapshots s),
'other_docs_hash',(select md5(string_agg(to_jsonb(d)::text,'|' order by id)) from public.novel_documents d where id<>'quantum-vibration-novel-en-act-3'),
'queried_at',now()) as state; COMMIT;
