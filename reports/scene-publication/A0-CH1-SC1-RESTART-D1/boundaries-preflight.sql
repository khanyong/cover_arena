select jsonb_build_object(
'queried_at',now(),
'boundaries',(
 select jsonb_agg(jsonb_build_object(
 'document_id',d.id,'act_title',d.data->>'title',
 'chapter_index',ch.n-1,'chapter_title',ch.v->>'title',
 'scene_index',sc.n-1,'scene_id',sc.v->>'id','scene_title',sc.v->>'title',
 'first_content',sc.v#>>array['paragraphs','0','versions',sc.v#>>'{paragraphs,0,activeVersion}','content'],
 'last_content',sc.v#>>array['paragraphs',(jsonb_array_length(sc.v->'paragraphs')-1)::text,'versions',sc.v#>>array['paragraphs',(jsonb_array_length(sc.v->'paragraphs')-1)::text,'activeVersion'],'content']
 ))
 from public.novel_documents d
 cross join lateral jsonb_array_elements(d.data->'chapters') with ordinality ch(v,n)
 cross join lateral jsonb_array_elements(ch.v->'scenes') with ordinality sc(v,n)
 where (d.id='quantum-vibration-novel-en-act-2' and ch.n=4 and sc.n=2)
 or (d.id='quantum-vibration-novel-en-act-3' and ch.n=1 and sc.n in (1,2))
)) as boundaries;
