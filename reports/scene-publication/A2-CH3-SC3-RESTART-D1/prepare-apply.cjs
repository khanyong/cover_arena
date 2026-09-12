const fs = require('fs');
const path = require('path');

const dir = __dirname;
const readJson = name => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
const payload = {
  pre: readJson('preflight-summary.json'),
  fingerprints: readJson('preflight-fingerprints.json'),
  reader_pre: readJson('preflight-reader-scene.json'),
  plan: readJson('plan.json').plan,
  checks: readJson('approved-block-checks.json').block_checks,
  approved: fs.readFileSync(path.join(dir, 'approved.md'), 'utf8'),
};
const delimiter = '$approved_payload$';
if (JSON.stringify(payload).includes(delimiter)) throw new Error('Payload contains SQL delimiter');

const sql = `BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
LOCK TABLE public.revision_snapshots, public.revision_content_map, public.paragraph_versions, public.paragraph_version_lineage, public.novel_documents IN SHARE ROW EXCLUSIVE MODE;
DO $phase_apply$
DECLARE
  p jsonb := ${delimiter}${JSON.stringify(payload)}${delimiter}::jsonb;
  pre jsonb:=p->'pre'; fp jsonb:=p->'fingerprints'; rp jsonb:=p->'reader_pre';
  sid uuid:='ab3816ac-7ba0-5dc7-a779-26ddf714fb0e';
  wid uuid:='66cda81f-6a3a-4c8b-a226-c7169ffd2710';
  bid uuid:=gen_random_uuid(); vid uuid; par jsonb; q jsonb; chk jsonb; rowj jsonb; ord bigint;
  editorial text:='A2-CH3-SC3-RESTART-D1';
  doc jsonb; oldscene jsonb; newscene jsonb; paras jsonb:='[]'::jsonb; pub jsonb;
  body text; h text; n int; vno int; expected_wc bigint; raw_wc bigint; snap public.revision_snapshots%ROWTYPE;
BEGIN
  IF encode(sha256(convert_to(p->>'approved','UTF8')),'hex')<>'e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8'
     OR octet_length(p->>'approved')<>22894 OR jsonb_array_length(p->'plan')<>233 OR jsonb_array_length(p->'checks')<>233 THEN
    RAISE EXCEPTION 'Approved payload invalid';
  END IF;
  SELECT string_agg(x->>'body',E'\\n\\n' ORDER BY (x->>'position')::int)||E'\\n' INTO body FROM jsonb_array_elements(p->'plan') x;
  IF body IS DISTINCT FROM p->>'approved' THEN RAISE EXCEPTION 'Plan body differs'; END IF;
  IF (SELECT count(DISTINCT x->>'unit_id') FROM jsonb_array_elements(p->'plan') x)<>233 THEN RAISE EXCEPTION 'Duplicate plan units'; END IF;
  FOR q IN SELECT value FROM jsonb_array_elements(p->'plan') ORDER BY (value->>'position')::int LOOP
    chk:=p#>ARRAY['checks',((q->>'position')::int-1)::text];
    IF chk IS NULL OR (chk->>'position')::int<>(q->>'position')::int
       OR encode(sha256(convert_to(q->>'body','UTF8')),'hex')<>chk->>'sha256'
       OR octet_length(q->>'body')<>(chk->>'bytes')::int
       OR cardinality(regexp_split_to_array(btrim(q->>'body'),'[[:space:]]+'))<>(chk->>'tokens')::int THEN
      RAISE EXCEPTION 'Block check failed at %',q->>'position';
    END IF;
  END LOOP;

  IF (SELECT to_jsonb(u) FROM public.content_units u WHERE id=sid) IS DISTINCT FROM pre->'target' THEN RAISE EXCEPTION 'Target changed'; END IF;
  IF (SELECT jsonb_agg(to_jsonb(u) ORDER BY u.source_path) FROM public.content_units u WHERE id IN ('97ada920-0018-5af7-8b60-c0228f0c7ff4','793afd2f-abf2-5f36-94b3-ccc52bff9edd',sid)) IS DISTINCT FROM pre->'hierarchy' THEN RAISE EXCEPTION 'Hierarchy changed'; END IF;
  SELECT * INTO STRICT snap FROM public.revision_snapshots WHERE id=wid;
  IF to_jsonb(snap) IS DISTINCT FROM pre->'snapshot' OR snap.state<>'draft' OR NOT snap.is_canonical OR NOT snap.is_primary_working OR snap.is_current_release THEN RAISE EXCEPTION 'Snapshot changed'; END IF;
  IF EXISTS(SELECT 1 FROM public.revision_snapshots WHERE code='PRE_A2_CH3_SC3_RESTART_D1') OR EXISTS(SELECT 1 FROM public.paragraph_versions WHERE change_note LIKE '%'||editorial||'%') THEN RAISE EXCEPTION 'Already applied or partial'; END IF;

  SELECT data INTO STRICT doc FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-5';
  oldscene:=doc#>'{chapters,2,scenes,2}';
  IF md5(doc::text)<>pre#>>'{document,md5}' OR oldscene IS DISTINCT FROM rp->'scene' OR md5(oldscene::text)<>fp->>'reader_scene_md5' OR oldscene->>'id'<>'7b33b295' THEN RAISE EXCEPTION 'Reader changed'; END IF;
  SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'],E'\\n\\n' ORDER BY z.ord)||E'\\n' INTO body FROM jsonb_array_elements(oldscene->'paragraphs') WITH ORDINALITY z(x,ord);
  IF encode(sha256(convert_to(body,'UTF8')),'hex')<>pre#>>'{reader,sha256}' OR octet_length(body)<>(pre#>>'{reader,bytes}')::int THEN RAISE EXCEPTION 'Reader body changed'; END IF;

  SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid;
  IF h<>pre#>>'{fingerprints,working_map_hash}' THEN RAISE EXCEPTION 'Working map changed'; END IF;
  SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid AND parent_unit_id=sid;
  IF h<>pre#>>'{fingerprints,target_map_hash}' OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid AND is_included)<>942 THEN RAISE EXCEPTION 'Target maps changed'; END IF;
  SELECT string_agg(v.body_markdown,E'\\n\\n' ORDER BY m.position)||E'\\n' INTO body FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF encode(sha256(convert_to(body,'UTF8')),'hex')<>pre#>>'{working,sha256}' OR octet_length(body)<>(pre#>>'{working,bytes}')::int THEN RAISE EXCEPTION 'Working body changed'; END IF;
  WITH tv AS (SELECT DISTINCT v.* FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid)
  SELECT md5(string_agg(to_jsonb(tv)::text,'|' ORDER BY id)) INTO h FROM tv;
  IF h<>fp->>'target_versions_hash' OR (SELECT count(DISTINCT paragraph_version_id) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid)<>(fp->>'target_versions_count')::int THEN RAISE EXCEPTION 'Target Versions changed'; END IF;
  IF (SELECT count(*) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')))<>0 THEN RAISE EXCEPTION 'Preimage target word count mismatch'; END IF;
  IF (SELECT count(*) FROM public.revision_content_map m WHERE m.snapshot_id=wid)<>(pre#>>'{counts,maps}')::int THEN RAISE EXCEPTION 'Map count changed'; END IF;
  IF (SELECT count(*) FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.paragraph_version_id IN (SELECT id FROM public.paragraph_versions WHERE change_note LIKE '%A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01%'))<>142 THEN RAISE EXCEPTION 'C01 links changed'; END IF;

  FOR q IN SELECT value FROM jsonb_array_elements(p->'plan') LOOP
    IF NOT EXISTS(SELECT 1 FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.unit_id=(q->>'unit_id')::uuid AND m.paragraph_version_id=(q->>'previous_version_id')::uuid AND m.is_included) THEN RAISE EXCEPTION 'Invalid target unit at %',q->>'position'; END IF;
    IF (q->>'reuse')::boolean THEN
      IF (SELECT body_markdown FROM public.paragraph_versions WHERE id=(q->>'previous_version_id')::uuid) IS DISTINCT FROM q->>'body' OR (SELECT word_count FROM public.paragraph_versions WHERE id=(q->>'previous_version_id')::uuid)<>(p#>>ARRAY['checks',((q->>'position')::int-1)::text,'tokens'])::int THEN RAISE EXCEPTION 'Reuse mismatch at %',q->>'position'; END IF;
    ELSE
      IF q#>>'{parent_version_ids,0}' IS DISTINCT FROM q->>'previous_version_id' THEN RAISE EXCEPTION 'Base parent mismatch'; END IF;
      FOR par IN SELECT value FROM jsonb_array_elements(q->'parent_version_ids') LOOP
        IF NOT EXISTS(SELECT 1 FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.paragraph_version_id=(par#>>'{}')::uuid AND m.is_included) THEN RAISE EXCEPTION 'Parent outside active target'; END IF;
      END LOOP;
    END IF;
  END LOOP;

  rowj:=to_jsonb(snap)||jsonb_build_object('id',bid,'code','PRE_A2_CH3_SC3_RESTART_D1','name','Pre Test Forty-Two D1 audit checkpoint','description','Preserved B1 working mappings before A2-CH3-SC3-RESTART-D1; not whole database backup','state','draft','base_snapshot_id',wid,'locked_at',null,'locked_by',null,'created_at',now(),'updated_at',now(),'snapshot_kind','audit','is_canonical',false,'is_current_release',false,'is_primary_working',false);
  INSERT INTO public.revision_snapshots SELECT * FROM jsonb_populate_record(NULL::public.revision_snapshots,rowj);
  INSERT INTO public.revision_content_map(snapshot_id,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override)
    SELECT bid,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override FROM public.revision_content_map WHERE snapshot_id=wid;
  SELECT md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',wid))::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=bid;
  IF h<>pre#>>'{fingerprints,working_map_hash}' OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=bid)<>(pre#>>'{counts,maps}')::int THEN RAISE EXCEPTION 'Backup mismatch'; END IF;
  UPDATE public.revision_snapshots SET state='locked',locked_at=now() WHERE id=bid;

  UPDATE public.revision_content_map SET is_included=false,position=100000+position WHERE snapshot_id=wid AND parent_unit_id=sid;
  FOR q IN SELECT value FROM jsonb_array_elements(p->'plan') ORDER BY (value->>'position')::int LOOP
    chk:=p#>ARRAY['checks',((q->>'position')::int-1)::text];
    IF (q->>'reuse')::boolean THEN vid:=(q->>'previous_version_id')::uuid;
    ELSE
      SELECT coalesce(max(version_no),0)+1 INTO vno FROM public.paragraph_versions WHERE paragraph_unit_id=(q->>'unit_id')::uuid;
      INSERT INTO public.paragraph_versions(paragraph_unit_id,version_no,body_markdown,body_hash,base_version_id,change_type,change_note,word_count)
      VALUES((q->>'unit_id')::uuid,vno,q->>'body',md5(q->>'body'),(q->>'previous_version_id')::uuid,q->>'change_type',editorial||' | approved exact manuscript; contextual storage lineage',cardinality(regexp_split_to_array(btrim(q->>'body'),'[[:space:]]+'))) RETURNING id INTO vid;
      IF (SELECT word_count FROM public.paragraph_versions WHERE id=vid)<>(chk->>'tokens')::int OR (SELECT body_markdown FROM public.paragraph_versions WHERE id=vid) IS DISTINCT FROM q->>'body' THEN RAISE EXCEPTION 'Inserted Version mismatch at %',q->>'position'; END IF;
      FOR par,ord IN SELECT value,ordinality FROM jsonb_array_elements(q->'parent_version_ids') WITH ORDINALITY LOOP
        INSERT INTO public.paragraph_version_lineage(child_version_id,parent_version_id,relation_type,sequence_no,note)
        VALUES(vid,(par#>>'{}')::uuid,CASE WHEN q->>'change_type'='merge' THEN 'merged_from' ELSE 'rewritten_from' END,ord::int,editorial||' | '||(q->>'mapping_note'));
      END LOOP;
    END IF;
    UPDATE public.revision_content_map SET paragraph_version_id=vid,position=(q->>'position')::int,is_included=true WHERE snapshot_id=wid AND unit_id=(q->>'unit_id')::uuid AND parent_unit_id=sid;
    GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'Map update cardinality'; END IF;
    paras:=paras||jsonb_build_array(jsonb_build_object('id',q->>'unit_id','versions',jsonb_build_object(editorial,jsonb_build_object('note',editorial,'content',q->>'body','version',editorial,'createdAt',now())),'activeVersion',editorial,'revisionVersionId',vid));
  END LOOP;

  pub:=jsonb_build_object('applied_at',now(),'checkpoint_id',bid,'approved_sha256','e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8','editorial_version',editorial,'working_snapshot_id',wid);
  newscene:=oldscene||jsonb_build_object('paragraphs',paras,'publication',pub,'publicationHistory',coalesce(oldscene->'publicationHistory','[]'::jsonb)||jsonb_build_array(jsonb_build_object('preserved_at',now(),'checkpoint_id',bid,'scene',oldscene)));
  UPDATE public.novel_documents SET data=jsonb_set(doc,'{chapters,2,scenes,2}',newscene),updated_at=now() WHERE id='quantum-vibration-novel-en-act-5';
  UPDATE public.revision_content_map SET metadata_override=coalesce(metadata_override,'{}'::jsonb)||jsonb_build_object('publication',pub) WHERE snapshot_id=wid AND unit_id=sid;
  UPDATE public.revision_snapshots SET word_count=(SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included),manifest_hash=(SELECT encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' ORDER BY m.parent_unit_id NULLS FIRST,m.position,m.unit_id),'UTF8')),'hex') FROM public.revision_content_map m LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid),updated_at=now() WHERE id=wid;

  SELECT string_agg(v.body_markdown,E'\\n\\n' ORDER BY m.position)||E'\\n' INTO body FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF body IS DISTINCT FROM p->>'approved' THEN RAISE EXCEPTION 'Working final mismatch'; END IF;
  SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'],E'\\n\\n' ORDER BY z.ord)||E'\\n' INTO body FROM jsonb_array_elements(newscene->'paragraphs') WITH ORDINALITY z(x,ord);
  IF body IS DISTINCT FROM p->>'approved' OR newscene#>'{publicationHistory,-1,scene}' IS DISTINCT FROM oldscene THEN RAISE EXCEPTION 'Reader or preservation mismatch'; END IF;
  SELECT md5(jsonb_set(data,'{chapters,2,scenes,2}',oldscene)::text) INTO h FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-5';
  IF h<>pre#>>'{document,md5}' THEN RAISE EXCEPTION 'Outside Reader changed'; END IF;
  SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid AND parent_unit_id IS DISTINCT FROM sid AND unit_id<>sid;
  IF h<>pre#>>'{fingerprints,outside_map_hash}' THEN RAISE EXCEPTION 'Outside working changed'; END IF;

  IF (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid)<>(pre#>>'{counts,maps}')::int
     OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid AND is_included)<>233
     OR (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid AND parent_unit_id=sid AND NOT is_included)<>709
     OR (SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%'||editorial||'%')<>169
     OR (SELECT count(*) FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id WHERE v.change_note LIKE '%'||editorial||'%')<>587 THEN RAISE EXCEPTION 'Final counts invalid'; END IF;
  IF EXISTS(SELECT 1 FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id JOIN LATERAL (SELECT p#>ARRAY['checks',(m.position-1)::text] chk) z ON true WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included AND (v.word_count<>(z.chk->>'tokens')::int OR encode(sha256(convert_to(v.body_markdown,'UTF8')),'hex')<>z.chk->>'sha256')) THEN RAISE EXCEPTION 'Active Version token/body mismatch'; END IF;
  SELECT sum(v.word_count),sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) INTO expected_wc,raw_wc FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
  IF expected_wc<>3406 OR raw_wc<>3406 THEN RAISE EXCEPTION 'Scene aggregate mismatch'; END IF;
  expected_wc:=(pre#>>'{outside_target,stored_sum}')::bigint+3406;
  IF (SELECT word_count FROM public.revision_snapshots WHERE id=wid)<>expected_wc OR (SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included)<>expected_wc THEN RAISE EXCEPTION 'Snapshot aggregate mismatch'; END IF;
  IF (SELECT sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included)<>(pre#>>'{outside_target,raw_sum}')::bigint+3406 THEN RAISE EXCEPTION 'Snapshot raw token mismatch'; END IF;
  IF (SELECT count(*) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id IS DISTINCT FROM sid AND m.is_included AND v.word_count<>cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+')))<>(fp->>'outside_mismatch_count')::int THEN RAISE EXCEPTION 'Outside mismatch count changed'; END IF;
  IF (SELECT coalesce(sum(cardinality(regexp_split_to_array(btrim(v.body_markdown),'[[:space:]]+'))-v.word_count),0) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id IS DISTINCT FROM sid AND m.is_included)<>(fp->>'outside_mismatch_delta')::int THEN RAISE EXCEPTION 'Outside mismatch delta changed'; END IF;

  PERFORM set_config('app.sealed_result',jsonb_build_object('transaction_started_at',now(),'phase_completed_at',clock_timestamp(),'checkpoint_id',bid,'status','PASS','new_versions',169,'reused_versions',64,'lineage_edges',587,'scene_tokens',3406,'snapshot_expected_word_count',expected_wc,'snapshot',(SELECT to_jsonb(s) FROM public.revision_snapshots s WHERE id=wid))::text,true);
END $phase_apply$;
SELECT current_setting('app.sealed_result')::jsonb AS result;
COMMIT;
`;

if (!sql.includes("sid uuid:='ab3816ac-7ba0-5dc7-a779-26ddf714fb0e'")) throw new Error('Target Scene ID missing');
if (!sql.includes("oldscene:=doc#>'{chapters,2,scenes,2}'")) throw new Error('Reader path missing');
if (!sql.includes("oldscene->>'id'<>'7b33b295'")) throw new Error('Reader Scene ID missing');
if (!sql.includes("'[[:space:]]+'")) throw new Error('Safe whitespace expression missing');
if (sql.includes("E'\\\\s+'")) throw new Error('Ambiguous whitespace expression present');
if (!/COMMIT;\n$/.test(sql)) throw new Error('Unexpected transaction terminator');
fs.writeFileSync(path.join(dir, 'apply.sql'), sql);
fs.writeFileSync(path.join(dir, 'trial.sql'), sql.replace(/COMMIT;\n$/, 'ROLLBACK;\n'));
console.log(JSON.stringify({status:'PASS',bytes:Buffer.byteLength(sql),payload_bytes:Buffer.byteLength(JSON.stringify(payload)),plan:payload.plan.length,checks:payload.checks.length},null,2));
