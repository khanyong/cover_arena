BEGIN READ ONLY; SET LOCAL statement_timeout='20s';
WITH d AS (SELECT data FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-3'), s AS (SELECT data#>'{chapters,1,scenes,1}' AS scene,data FROM d)
SELECT jsonb_build_object('queried_at',now(),
'outside_target_restored_document_md5',(select md5(jsonb_set(data,'{chapters,1,scenes,1}',scene#>'{publicationHistory,-1,scene}',false)::text) from s),
'reader_version_mapping_mismatches',(select count(*) from s cross join lateral jsonb_array_elements(scene->'paragraphs') with ordinality x(v,n) left join public.revision_content_map m on m.snapshot_id='66cda81f-6a3a-4c8b-a226-c7169ffd2710' and m.parent_unit_id='ba701488-a4da-52c1-9ac8-33f60adccdb9' and m.is_included and m.position=x.n where m.unit_id::text is distinct from x.v->>'id' or m.paragraph_version_id::text is distinct from x.v->>'revisionVersionId'),
'previous_scene',(select jsonb_build_object('id',data#>>'{chapters,1,scenes,0,id}','publication',data#>'{chapters,1,scenes,0,publication}','last',(data#>'{chapters,1,scenes,0,paragraphs,-1}')#>>array['versions',data#>>'{chapters,1,scenes,0,paragraphs,-1,activeVersion}','content']) from d),
'next_scene',(select jsonb_build_object('id',data#>>'{chapters,2,scenes,0,id}','title',data#>>'{chapters,2,scenes,0,title}','first',split_part((data#>'{chapters,2,scenes,0,paragraphs,0}')#>>array['versions',data#>>'{chapters,2,scenes,0,paragraphs,0,activeVersion}','content'],E'\n\n',1)) from d)
) as scope; COMMIT;
