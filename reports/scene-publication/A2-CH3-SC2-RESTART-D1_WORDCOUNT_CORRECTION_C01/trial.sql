BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
LOCK TABLE public.revision_snapshots, public.revision_content_map, public.paragraph_versions, public.paragraph_version_lineage, public.novel_documents IN SHARE ROW EXCLUSIVE MODE;

DO $correction$
DECLARE
  wid uuid := '66cda81f-6a3a-4c8b-a226-c7169ffd2710';
  sid uuid := 'f69327d2-29d5-5118-aa1a-32ceac117618';
  bid uuid := gen_random_uuid();
  correction text := 'A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01';
  p jsonb := $payload${"expected_snapshot":{"id":"66cda81f-6a3a-4c8b-a226-c7169ffd2710","code":"B1_v1.1_STRUCT_DRAFT","name":"Book 1 v1.1 Structural Revision Draft","state":"draft","locked_at":null,"locked_by":null,"created_at":"2026-09-03T03:51:20.430952+00:00","project_id":"707e3ae1-0817-467a-bb42-5401c646151e","updated_at":"2026-09-12T11:30:12.358334+00:00","word_count":200000,"description":"Working draft cloned from B1_v1.0_LOCKED","is_canonical":true,"manifest_hash":"d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f","snapshot_kind":"formal","base_snapshot_id":"1f54a517-1921-5d5d-8a16-048597a41a93","is_current_release":false,"is_primary_working":true},"expected_scene_map":{"unit_id":"f69327d2-29d5-5118-aa1a-32ceac117618","position":2,"is_included":true,"snapshot_id":"66cda81f-6a3a-4c8b-a226-c7169ffd2710","parent_unit_id":"793afd2f-abf2-5f36-94b3-ccc52bff9edd","title_override":null,"metadata_override":{"publication":{"applied_at":"2026-09-12T11:30:12.358334+00:00","checkpoint_id":"4ca3882a-2d13-4232-b26f-e91014ae2a03","approved_sha256":"759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77","editorial_version":"A2-CH3-SC2-RESTART-D1","working_snapshot_id":"66cda81f-6a3a-4c8b-a226-c7169ffd2710"}},"paragraph_version_id":null},"expected_document_md5":"be848d36546391df491bb8eb58cc95e0","expected_reader_scene_md5":"9d8685b330cb9355532803d79d6d622a","expected_whole_map_hash":"a41575d85ddb3bfffd7aaeff7ffe94f1","expected_outside_map_hash":"8722590c2ae5c5b0075446f36bbb882b","expected_other_documents_hash":"39cf91b8bd2cccc8c81a060c780a40e1","expected_other_snapshots_hash":"b496a8190b415b27ea7e915dd6265254","expected_units_hash":"8ec369ffab0b257d17d4a6f7f5d1ca43","expected_matrices_hash":"d0e07891a5c201ccfd7f70c9414f1fb5","expected_versions_count":49785,"expected_lineage_count":11039,"expected_d1_versions_hash":"88712a3ba02f761d31416ada1674304f","expected_d1_lineage_hash":"58b820ece1ad77b816530438d3a69034","expected_active_fingerprint":"217f029a9756ce4fd577ced07852f05d","expected_error_fingerprint":"c8a03686e2c32769e60e1b69e713c9d1","expected_stable_fingerprint":"b1c8d4e083ab7f614e26daddf3e143e0","expected_excluded_fingerprint":"1a4ffd3f81df38c46ededd7666a9b0b4","expected_reader_fingerprint":"af1dc2bfffbad73d52e8c217611fb47f","expected_manifest":"d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f","approved_sha256":"759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77"}$payload$::jsonb;
  snap public.revision_snapshots%ROWTYPE;
  doc jsonb;
  oldscene jsonb;
  newscene jsonb;
  rowj jsonb;
  errors jsonb;
  q jsonb;
  changes jsonb := '[]'::jsonb;
  vid uuid;
  vno integer;
  n integer;
  wc integer;
  h text;
  body text;
  tx_started timestamptz := clock_timestamp();
BEGIN
  SELECT * INTO STRICT snap FROM public.revision_snapshots WHERE id=wid;
  IF to_jsonb(snap) IS DISTINCT FROM p->'expected_snapshot' OR snap.state<>'draft' THEN RAISE EXCEPTION 'Snapshot precondition changed'; END IF;
  IF EXISTS(SELECT 1 FROM public.revision_snapshots WHERE code='PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01')
     OR EXISTS(SELECT 1 FROM public.paragraph_versions WHERE change_note LIKE '%'||correction||'%') THEN
    RAISE EXCEPTION 'Correction already applied or partial';
  END IF;
  IF (SELECT to_jsonb(m) FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.unit_id=sid) IS DISTINCT FROM p->'expected_scene_map' THEN RAISE EXCEPTION 'Scene map changed'; END IF;
  IF (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid)<>45647 THEN RAISE EXCEPTION 'Working map count changed'; END IF;
  SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid;
  IF h IS DISTINCT FROM p->>'expected_whole_map_hash' THEN RAISE EXCEPTION 'Working map changed'; END IF;
  SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid AND parent_unit_id IS DISTINCT FROM sid AND unit_id<>sid;
  IF h IS DISTINCT FROM p->>'expected_outside_map_hash' THEN RAISE EXCEPTION 'Outside working map changed'; END IF;

  IF (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid)<>815
     OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid AND is_included)<>230
     OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid AND NOT is_included)<>585 THEN
    RAISE EXCEPTION 'Target map cardinality changed';
  END IF;
  SELECT md5(string_agg(m.unit_id||':'||m.position||':'||m.paragraph_version_id||':'||v.word_count||':'||
    (CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END)||':'||v.body_hash,'|' ORDER BY m.position))
    INTO h FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF h IS DISTINCT FROM p->>'expected_active_fingerprint' THEN RAISE EXCEPTION 'Active target fingerprint changed'; END IF;
  SELECT md5(string_agg(m.unit_id||':'||m.position||':'||m.paragraph_version_id||':'||v.word_count||':'||
    (CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END)||':'||v.body_hash,'|' ORDER BY m.position))
    INTO h FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included
      AND v.word_count IS DISTINCT FROM CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END;
  IF h IS DISTINCT FROM p->>'expected_error_fingerprint' THEN RAISE EXCEPTION 'Error set changed'; END IF;
  SELECT md5(string_agg(m.unit_id||':'||m.position||':'||m.paragraph_version_id||':'||v.word_count||':'||v.body_hash,'|' ORDER BY m.position))
    INTO h FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included
      AND v.word_count = CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END;
  IF h IS DISTINCT FROM p->>'expected_stable_fingerprint' THEN RAISE EXCEPTION 'Stable set changed'; END IF;
  SELECT md5(string_agg(m.unit_id||':'||m.position||':'||m.paragraph_version_id||':'||coalesce(m.title_override,'')||':'||coalesce(m.metadata_override::text,''),'|' ORDER BY m.position,m.unit_id))
    INTO h FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND NOT m.is_included;
  IF h IS DISTINCT FROM p->>'expected_excluded_fingerprint' THEN RAISE EXCEPTION 'Excluded set changed'; END IF;

  SELECT data INTO STRICT doc FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-5';
  oldscene := doc#>'{chapters,2,scenes,1}';
  IF md5(doc::text) IS DISTINCT FROM p->>'expected_document_md5'
     OR md5(oldscene::text) IS DISTINCT FROM p->>'expected_reader_scene_md5'
     OR oldscene->>'id'<>'ec639075' THEN RAISE EXCEPTION 'Reader precondition changed'; END IF;
  SELECT md5(string_agg((x->>'id')||':'||(x->>'revisionVersionId')||':'||encode(sha256(convert_to(x#>>ARRAY['versions',x->>'activeVersion','content'],'UTF8')),'hex'),'|' ORDER BY ord))
    INTO h FROM jsonb_array_elements(oldscene->'paragraphs') WITH ORDINALITY z(x,ord);
  IF h IS DISTINCT FROM p->>'expected_reader_fingerprint' THEN RAISE EXCEPTION 'Reader fingerprint changed'; END IF;
  IF EXISTS(
    SELECT 1 FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    JOIN LATERAL (SELECT x,ord FROM jsonb_array_elements(oldscene->'paragraphs') WITH ORDINALITY z(x,ord) WHERE ord=m.position) rp ON true
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included
      AND ((rp.x->>'id') IS DISTINCT FROM m.unit_id::text OR (rp.x->>'revisionVersionId') IS DISTINCT FROM v.id::text
        OR (rp.x#>>ARRAY['versions',rp.x->>'activeVersion','content']) IS DISTINCT FROM v.body_markdown)
  ) THEN RAISE EXCEPTION 'Reader and working links diverged'; END IF;
  SELECT string_agg(v.body_markdown,E'

' ORDER BY m.position)||E'
' INTO body
    FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF encode(sha256(convert_to(body,'UTF8')),'hex') IS DISTINCT FROM p->>'approved_sha256' OR octet_length(body)<>21404 THEN RAISE EXCEPTION 'Approved manuscript changed'; END IF;

  IF (SELECT count(*) FROM public.paragraph_versions)<>(p->>'expected_versions_count')::bigint
     OR (SELECT count(*) FROM public.paragraph_version_lineage)<>(p->>'expected_lineage_count')::bigint THEN RAISE EXCEPTION 'Version or lineage table changed'; END IF;
  SELECT md5(string_agg(to_jsonb(v)::text,'|' ORDER BY v.id)) INTO h FROM public.paragraph_versions v
    WHERE v.change_note LIKE '%A2-CH3-SC2-RESTART-D1%' AND v.change_note NOT LIKE '%WORDCOUNT_CORRECTION_C01%';
  IF h IS DISTINCT FROM p->>'expected_d1_versions_hash' THEN RAISE EXCEPTION 'Original D1 versions changed'; END IF;
  SELECT md5(string_agg(to_jsonb(l)::text,'|' ORDER BY l.child_version_id,l.sequence_no)) INTO h
    FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id
    WHERE v.change_note LIKE '%A2-CH3-SC2-RESTART-D1%' AND v.change_note NOT LIKE '%WORDCOUNT_CORRECTION_C01%';
  IF h IS DISTINCT FROM p->>'expected_d1_lineage_hash' THEN RAISE EXCEPTION 'Original D1 lineage changed'; END IF;

  SELECT jsonb_agg(jsonb_build_object(
      'position',m.position,'unit_id',m.unit_id,'old_version_id',v.id,'old_word_count',v.word_count,
      'correct_word_count',CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END,
      'body_hash',v.body_hash,'body_sha256',encode(sha256(convert_to(v.body_markdown,'UTF8')),'hex')
    ) ORDER BY m.position) INTO errors
    FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included
      AND v.word_count IS DISTINCT FROM CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END;
  IF jsonb_array_length(errors)<>142
     OR (SELECT sum((x->>'old_word_count')::int) FROM jsonb_array_elements(errors)x)<>952
     OR (SELECT sum((x->>'correct_word_count')::int) FROM jsonb_array_elements(errors)x)<>2844
     OR EXISTS(SELECT 1 FROM jsonb_array_elements(errors)x JOIN public.paragraph_versions v ON v.id=(x->>'old_version_id')::uuid WHERE v.change_note NOT LIKE '%A2-CH3-SC2-RESTART-D1%') THEN
    RAISE EXCEPTION 'Unexpected error set';
  END IF;

  rowj := to_jsonb(snap)||jsonb_build_object(
    'id',bid,'code','PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01',
    'name','Pre The Current-Sharing Boundary word_count C01 audit checkpoint',
    'description','Preserved B1 working mappings immediately before A2-CH3-SC2 word_count C01; not whole database backup',
    'state','draft','base_snapshot_id',wid,'locked_at',null,'locked_by',null,
    'created_at',now(),'updated_at',now(),'snapshot_kind','audit',
    'is_canonical',false,'is_current_release',false,'is_primary_working',false);
  INSERT INTO public.revision_snapshots SELECT * FROM jsonb_populate_record(NULL::public.revision_snapshots,rowj);
  INSERT INTO public.revision_content_map(snapshot_id,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override)
    SELECT bid,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override
    FROM public.revision_content_map WHERE snapshot_id=wid;
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>45647 THEN RAISE EXCEPTION 'Checkpoint map count invalid'; END IF;
  SELECT md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',wid))::text,'|' ORDER BY unit_id)) INTO h
    FROM public.revision_content_map m WHERE snapshot_id=bid;
  IF h IS DISTINCT FROM p->>'expected_whole_map_hash' THEN RAISE EXCEPTION 'Checkpoint map mismatch'; END IF;
  UPDATE public.revision_snapshots SET state='locked',locked_at=now() WHERE id=bid;

  newscene := oldscene;
  FOR q IN SELECT value FROM jsonb_array_elements(errors) ORDER BY (value->>'position')::int LOOP
    SELECT coalesce(max(version_no),0)+1 INTO vno FROM public.paragraph_versions WHERE paragraph_unit_id=(q->>'unit_id')::uuid;
    INSERT INTO public.paragraph_versions(paragraph_unit_id,version_no,body_markdown,body_hash,base_version_id,change_type,change_note,word_count)
      SELECT oldv.paragraph_unit_id,vno,oldv.body_markdown,oldv.body_hash,oldv.id,'calibration',
        correction||' | same-body word_count metadata correction; predecessor='||oldv.id,
        CASE WHEN btrim(coalesce(oldv.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(oldv.body_markdown),'[[:space:]]+')) END
      FROM public.paragraph_versions oldv WHERE oldv.id=(q->>'old_version_id')::uuid
      RETURNING id,word_count INTO vid,wc;
    IF wc<>(q->>'correct_word_count')::int THEN RAISE EXCEPTION 'Inserted word_count mismatch'; END IF;
    INSERT INTO public.paragraph_version_lineage(child_version_id,parent_version_id,relation_type,sequence_no,note)
      VALUES(vid,(q->>'old_version_id')::uuid,'rewritten_from',1,correction||' | metadata-only calibration; body unchanged');
    UPDATE public.revision_content_map SET paragraph_version_id=vid
      WHERE snapshot_id=wid AND parent_unit_id=sid AND unit_id=(q->>'unit_id')::uuid
        AND paragraph_version_id=(q->>'old_version_id')::uuid AND is_included;
    GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'Mapping correction cardinality'; END IF;
    IF newscene#>>ARRAY['paragraphs',((q->>'position')::int-1)::text,'id'] IS DISTINCT FROM q->>'unit_id'
       OR newscene#>>ARRAY['paragraphs',((q->>'position')::int-1)::text,'revisionVersionId'] IS DISTINCT FROM q->>'old_version_id' THEN
      RAISE EXCEPTION 'Reader correction target mismatch';
    END IF;
    newscene := jsonb_set(newscene,ARRAY['paragraphs',((q->>'position')::int-1)::text,'revisionVersionId'],to_jsonb(vid::text),false);
    changes := changes||jsonb_build_array(jsonb_build_object(
      'position',(q->>'position')::int,'unit_id',q->>'unit_id','old_version_id',q->>'old_version_id',
      'new_version_id',vid,'old_word_count',(q->>'old_word_count')::int,'new_word_count',wc,
      'body_hash',q->>'body_hash','body_sha256',q->>'body_sha256'));
  END LOOP;
  IF jsonb_array_length(changes)<>142 THEN RAISE EXCEPTION 'Correction count invalid'; END IF;
  newscene := newscene||jsonb_build_object('publicationHistory',coalesce(oldscene->'publicationHistory','[]'::jsonb)||jsonb_build_array(jsonb_build_object(
    'preserved_at',now(),'checkpoint_id',bid,'correction_id',correction,
    'reason','pre-word_count-correction Reader Scene preimage; manuscript unchanged','scene',oldscene)));
  UPDATE public.novel_documents SET data=jsonb_set(doc,'{chapters,2,scenes,1}',newscene),updated_at=now()
    WHERE id='quantum-vibration-novel-en-act-5';
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'Reader update cardinality'; END IF;

  UPDATE public.revision_snapshots SET
    word_count=(SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included),
    manifest_hash=(SELECT encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' ORDER BY m.parent_unit_id NULLS FIRST,m.position,m.unit_id),'UTF8')),'hex') FROM public.revision_content_map m LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid),
    updated_at=now() WHERE id=wid;

  IF (SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%'||correction||'%')<>142
     OR (SELECT count(*) FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id WHERE v.change_note LIKE '%'||correction||'%')<>142 THEN
    RAISE EXCEPTION 'New correction version or lineage count invalid';
  END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(changes)x JOIN public.paragraph_versions nv ON nv.id=(x->>'new_version_id')::uuid JOIN public.paragraph_versions ov ON ov.id=(x->>'old_version_id')::uuid
    WHERE nv.body_markdown IS DISTINCT FROM ov.body_markdown OR nv.body_hash IS DISTINCT FROM ov.body_hash OR nv.base_version_id IS DISTINCT FROM ov.id
      OR nv.word_count IS DISTINCT FROM (x->>'new_word_count')::int OR nv.change_type<>'calibration') THEN RAISE EXCEPTION 'New correction Version invalid'; END IF;
  IF EXISTS(SELECT 1 FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id
    WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included
      AND v.word_count IS DISTINCT FROM CASE WHEN btrim(coalesce(v.body_markdown,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')) END) THEN
    RAISE EXCEPTION 'Active target word_count remains incorrect';
  END IF;
  IF (SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included)<>3183 THEN RAISE EXCEPTION 'Target aggregate invalid'; END IF;
  IF (SELECT word_count FROM public.revision_snapshots WHERE id=wid) IS DISTINCT FROM
    (SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included) THEN RAISE EXCEPTION 'Snapshot aggregate invalid'; END IF;
  IF (SELECT manifest_hash FROM public.revision_snapshots WHERE id=wid) IS DISTINCT FROM p->>'expected_manifest' THEN RAISE EXCEPTION 'Manifest changed unexpectedly'; END IF;
  SELECT string_agg(v.body_markdown,E'

' ORDER BY m.position)||E'
' INTO body FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF encode(sha256(convert_to(body,'UTF8')),'hex') IS DISTINCT FROM p->>'approved_sha256' THEN RAISE EXCEPTION 'Working manuscript changed'; END IF;
  SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'],E'

' ORDER BY ord)||E'
' INTO body FROM jsonb_array_elements(newscene->'paragraphs') WITH ORDINALITY z(x,ord);
  IF encode(sha256(convert_to(body,'UTF8')),'hex') IS DISTINCT FROM p->>'approved_sha256' OR newscene#>'{publicationHistory,-1,scene}' IS DISTINCT FROM oldscene THEN RAISE EXCEPTION 'Reader manuscript or preimage invalid'; END IF;
  IF EXISTS(SELECT 1 FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id JOIN LATERAL(SELECT x,ord FROM jsonb_array_elements(newscene->'paragraphs')WITH ORDINALITY z(x,ord)WHERE ord=m.position)rp ON true WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included AND ((rp.x->>'id')IS DISTINCT FROM m.unit_id::text OR (rp.x->>'revisionVersionId')IS DISTINCT FROM v.id::text OR (rp.x#>>ARRAY['versions',rp.x->>'activeVersion','content'])IS DISTINCT FROM v.body_markdown)) THEN RAISE EXCEPTION 'Reader links invalid after correction'; END IF;
  SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid AND parent_unit_id IS DISTINCT FROM sid AND unit_id<>sid;
  IF h IS DISTINCT FROM p->>'expected_outside_map_hash' THEN RAISE EXCEPTION 'Outside working map changed during correction'; END IF;
  SELECT md5(coalesce(string_agg(to_jsonb(d)::text,'|' ORDER BY id),'')) INTO h FROM public.novel_documents d WHERE id<>'quantum-vibration-novel-en-act-5';
  IF h IS DISTINCT FROM p->>'expected_other_documents_hash' THEN RAISE EXCEPTION 'Other Reader documents changed'; END IF;
  SELECT md5(coalesce(string_agg(to_jsonb(s)::text,'|' ORDER BY id),'')) INTO h FROM public.revision_snapshots s WHERE id NOT IN(wid,bid);
  IF h IS DISTINCT FROM p->>'expected_other_snapshots_hash' THEN RAISE EXCEPTION 'Other snapshots changed'; END IF;
  SELECT md5(string_agg(to_jsonb(u)::text,'|' ORDER BY id)) INTO h FROM public.content_units u;
  IF h IS DISTINCT FROM p->>'expected_units_hash' THEN RAISE EXCEPTION 'Content units changed'; END IF;
  SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY to_jsonb(m)::text)) INTO h FROM public.scene_matrices m;
  IF h IS DISTINCT FROM p->>'expected_matrices_hash' THEN RAISE EXCEPTION 'Scene matrices changed'; END IF;
  SELECT md5(string_agg(to_jsonb(v)::text,'|' ORDER BY v.id)) INTO h FROM public.paragraph_versions v WHERE v.change_note LIKE '%A2-CH3-SC2-RESTART-D1%' AND v.change_note NOT LIKE '%WORDCOUNT_CORRECTION_C01%';
  IF h IS DISTINCT FROM p->>'expected_d1_versions_hash' THEN RAISE EXCEPTION 'Original D1 versions mutated'; END IF;
  SELECT md5(string_agg(to_jsonb(l)::text,'|' ORDER BY l.child_version_id,l.sequence_no)) INTO h FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id WHERE v.change_note LIKE '%A2-CH3-SC2-RESTART-D1%' AND v.change_note NOT LIKE '%WORDCOUNT_CORRECTION_C01%';
  IF h IS DISTINCT FROM p->>'expected_d1_lineage_hash' THEN RAISE EXCEPTION 'Original D1 lineage mutated'; END IF;

  PERFORM set_config('app.correction_result',jsonb_build_object(
    'transaction_started_at',tx_started,'status','PASS','correction_id',correction,
    'checkpoint_id',bid,'new_versions',142,'new_lineage',142,
    'mapping_links_changed',142,'reader_links_changed',142,'stable_links_unchanged',88,
    'excluded_links_unchanged',585,'target_word_count',(SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included),
    'snapshot_word_count',(SELECT word_count FROM public.revision_snapshots WHERE id=wid),
    'manifest_hash',(SELECT manifest_hash FROM public.revision_snapshots WHERE id=wid),
    'changes',changes)::text,true);
END $correction$;

SELECT current_setting('app.correction_result')::jsonb AS result;
ROLLBACK;
