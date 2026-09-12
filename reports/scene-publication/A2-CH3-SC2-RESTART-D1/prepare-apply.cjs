const fs = require('fs');
const path = require('path');

const dir = __dirname;
const payload = {
  pre: JSON.parse(fs.readFileSync(path.join(dir, 'preflight.json'), 'utf8')),
  scope: JSON.parse(fs.readFileSync(path.join(dir, 'scope-preflight.json'), 'utf8')),
  plan: JSON.parse(fs.readFileSync(path.join(dir, 'plan.json'), 'utf8')).plan,
  approved: fs.readFileSync(path.join(dir, 'approved.md'), 'utf8'),
};

const payloadMarker = '$approved_payload$';
if (JSON.stringify(payload).includes(payloadMarker)) throw new Error('Payload contains SQL delimiter');

const sql = `BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
LOCK TABLE public.revision_snapshots,public.revision_content_map,public.paragraph_versions,public.paragraph_version_lineage,public.novel_documents IN SHARE ROW EXCLUSIVE MODE;
DO $phase_apply$
DECLARE
p jsonb := ${payloadMarker}${JSON.stringify(payload)}${payloadMarker}::jsonb;
pre jsonb:=p->'pre'; sc jsonb:=p->'scope';
sid uuid:='f69327d2-29d5-5118-aa1a-32ceac117618';
wid uuid:='66cda81f-6a3a-4c8b-a226-c7169ffd2710';
bid uuid:=gen_random_uuid(); vid uuid; par jsonb; q jsonb; rowj jsonb; ord bigint;
editorial text:='A2-CH3-SC2-RESTART-D1';
doc jsonb; oldscene jsonb; newscene jsonb; paras jsonb:='[]'::jsonb; pub jsonb;
body text; h text; n int; vno int; snap public.revision_snapshots%ROWTYPE;
BEGIN
IF encode(sha256(convert_to(p->>'approved','UTF8')),'hex') <> '759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77'
 OR octet_length(p->>'approved')<>21404 OR jsonb_array_length(p->'plan')<>230 THEN RAISE EXCEPTION 'Approved payload invalid'; END IF;
SELECT string_agg(x->>'body',E'\\n\\n' ORDER BY (x->>'position')::int)||E'\\n' INTO body FROM jsonb_array_elements(p->'plan') x;
IF body IS DISTINCT FROM p->>'approved' THEN RAISE EXCEPTION 'Plan body differs'; END IF;
IF (SELECT count(DISTINCT x->>'unit_id') FROM jsonb_array_elements(p->'plan') x)<>230 THEN RAISE EXCEPTION 'Duplicate units'; END IF;
IF (SELECT to_jsonb(u) FROM public.content_units u WHERE id=sid) IS DISTINCT FROM pre->'unit' THEN RAISE EXCEPTION 'Target changed'; END IF;
IF (SELECT jsonb_agg(to_jsonb(u) ORDER BY u.id) FROM public.content_units u WHERE u.id IN (SELECT (x->>'id')::uuid FROM jsonb_array_elements(sc->'hierarchy') x)) IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x->>'id') FROM jsonb_array_elements(sc->'hierarchy') x) THEN RAISE EXCEPTION 'Parent hierarchy changed'; END IF;
SELECT * INTO STRICT snap FROM public.revision_snapshots WHERE id=wid;
IF to_jsonb(snap) IS DISTINCT FROM pre->'expected_snapshot' OR snap.state<>'draft' THEN RAISE EXCEPTION 'Snapshot changed'; END IF;
IF EXISTS(SELECT 1 FROM public.revision_snapshots WHERE code='PRE_A2_CH3_SC2_RESTART_D1') OR EXISTS(SELECT 1 FROM public.paragraph_versions WHERE change_note LIKE '%'||editorial||'%') THEN RAISE EXCEPTION 'Already applied or partial'; END IF;
SELECT data INTO STRICT doc FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-5';
oldscene:=doc#>'{chapters,2,scenes,1}';
IF md5(doc::text) IS DISTINCT FROM pre->>'expected_document_md5' OR oldscene IS DISTINCT FROM pre->'expected_scene' OR oldscene->>'id'<>'ec639075' THEN RAISE EXCEPTION 'Reader changed'; END IF;
SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid;
IF h IS DISTINCT FROM sc->>'working_map_hash' THEN RAISE EXCEPTION 'Working map changed'; END IF;
IF (SELECT jsonb_agg(jsonb_build_object('map',to_jsonb(m),'version',to_jsonb(v)) ORDER BY m.position) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included) IS DISTINCT FROM pre->'old_blocks' THEN RAISE EXCEPTION 'Old blocks changed'; END IF;
FOR q IN SELECT value FROM jsonb_array_elements(p->'plan') LOOP
 IF NOT EXISTS(SELECT 1 FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.unit_id=(q->>'unit_id')::uuid AND m.paragraph_version_id=(q->>'previous_version_id')::uuid AND m.is_included) THEN RAISE EXCEPTION 'Invalid target unit'; END IF;
 IF (q->>'reuse')::boolean THEN
  IF (SELECT body_markdown FROM public.paragraph_versions WHERE id=(q->>'previous_version_id')::uuid) IS DISTINCT FROM q->>'body' THEN RAISE EXCEPTION 'Reuse content mismatch'; END IF;
 ELSE
  IF q#>>'{parent_version_ids,0}' IS DISTINCT FROM q->>'previous_version_id' THEN RAISE EXCEPTION 'Base parent mismatch'; END IF;
  FOR par IN SELECT value FROM jsonb_array_elements(q->'parent_version_ids') LOOP
   IF NOT EXISTS(SELECT 1 FROM public.revision_content_map m WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.paragraph_version_id=(par#>>'{}')::uuid) THEN RAISE EXCEPTION 'Parent outside scene'; END IF;
  END LOOP;
 END IF;
END LOOP;
rowj:=to_jsonb(snap)||jsonb_build_object('id',bid,'code','PRE_A2_CH3_SC2_RESTART_D1','name','Pre The Current-Sharing Boundary D1 audit checkpoint','description','Preserved B1 working mappings before A2-CH3-SC2-RESTART-D1; not whole database backup','state','draft','base_snapshot_id',wid,'locked_at',null,'locked_by',null,'created_at',now(),'updated_at',now(),'snapshot_kind','audit','is_canonical',false,'is_current_release',false,'is_primary_working',false);
INSERT INTO public.revision_snapshots SELECT * FROM jsonb_populate_record(NULL::public.revision_snapshots,rowj);
INSERT INTO public.revision_content_map(snapshot_id,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override)
 SELECT bid,unit_id,parent_unit_id,position,paragraph_version_id,is_included,title_override,metadata_override FROM public.revision_content_map WHERE snapshot_id=wid;
SELECT md5(string_agg((to_jsonb(m)||jsonb_build_object('snapshot_id',wid))::text,'|' ORDER BY unit_id)) INTO h FROM public.revision_content_map m WHERE snapshot_id=bid;
IF h IS DISTINCT FROM sc->>'working_map_hash' THEN RAISE EXCEPTION 'Backup mismatch'; END IF;
UPDATE public.revision_snapshots SET state='locked',locked_at=now() WHERE id=bid;
UPDATE public.revision_content_map SET is_included=false,position=100000+position WHERE snapshot_id=wid AND parent_unit_id=sid;
FOR q IN SELECT value FROM jsonb_array_elements(p->'plan') ORDER BY (value->>'position')::int LOOP
 IF (q->>'reuse')::boolean THEN vid:=(q->>'previous_version_id')::uuid;
 ELSE
  SELECT coalesce(max(version_no),0)+1 INTO vno FROM public.paragraph_versions WHERE paragraph_unit_id=(q->>'unit_id')::uuid;
  INSERT INTO public.paragraph_versions(paragraph_unit_id,version_no,body_markdown,body_hash,base_version_id,change_type,change_note,word_count)
  VALUES((q->>'unit_id')::uuid,vno,q->>'body',md5(q->>'body'),(q->>'previous_version_id')::uuid,q->>'change_type',editorial||' | approved exact manuscript; contextual storage lineage',cardinality(regexp_split_to_array(btrim(q->>'body'),E'\\s+'))) RETURNING id INTO vid;
  FOR par,ord IN SELECT value,ordinality FROM jsonb_array_elements(q->'parent_version_ids') WITH ORDINALITY LOOP
   INSERT INTO public.paragraph_version_lineage(child_version_id,parent_version_id,relation_type,sequence_no,note) VALUES(vid,(par#>>'{}')::uuid,CASE WHEN q->>'change_type'='merge' THEN 'merged_from' ELSE 'rewritten_from' END,ord::int,editorial||' | '||(q->>'mapping_note'));
  END LOOP;
 END IF;
 UPDATE public.revision_content_map SET paragraph_version_id=vid,position=(q->>'position')::int,is_included=true WHERE snapshot_id=wid AND unit_id=(q->>'unit_id')::uuid AND parent_unit_id=sid;
 GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'Map update cardinality'; END IF;
 paras:=paras||jsonb_build_array(jsonb_build_object('id',q->>'unit_id','versions',jsonb_build_object(editorial,jsonb_build_object('note',editorial,'content',q->>'body','version',editorial,'createdAt',now())),'activeVersion',editorial,'revisionVersionId',vid));
END LOOP;
pub:=jsonb_build_object('applied_at',now(),'checkpoint_id',bid,'approved_sha256','759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77','editorial_version',editorial,'working_snapshot_id',wid);
newscene:=oldscene||jsonb_build_object('paragraphs',paras,'publication',pub,'publicationHistory',coalesce(oldscene->'publicationHistory','[]'::jsonb)||jsonb_build_array(jsonb_build_object('preserved_at',now(),'checkpoint_id',bid,'scene',oldscene)));
UPDATE public.novel_documents SET data=jsonb_set(doc,'{chapters,2,scenes,1}',newscene),updated_at=now() WHERE id='quantum-vibration-novel-en-act-5';
UPDATE public.revision_content_map SET metadata_override=coalesce(metadata_override,'{}'::jsonb)||jsonb_build_object('publication',pub) WHERE snapshot_id=wid AND unit_id=sid;
UPDATE public.revision_snapshots SET word_count=(SELECT sum(v.word_count) FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.is_included),manifest_hash=(SELECT encode(sha256(convert_to(string_agg(m.unit_id::text||':'||coalesce(v.body_hash,'none')||':'||m.position::text,'|' ORDER BY m.parent_unit_id NULLS FIRST,m.position,m.unit_id),'UTF8')),'hex') FROM public.revision_content_map m LEFT JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid),updated_at=now() WHERE id=wid;
SELECT string_agg(v.body_markdown,E'\\n\\n' ORDER BY m.position)||E'\\n' INTO body FROM public.revision_content_map m JOIN public.paragraph_versions v ON v.id=m.paragraph_version_id WHERE m.snapshot_id=wid AND m.parent_unit_id=sid AND m.is_included;
IF body IS DISTINCT FROM p->>'approved' THEN RAISE EXCEPTION 'Working final mismatch'; END IF;
SELECT string_agg(x#>>ARRAY['versions',x->>'activeVersion','content'],E'\\n\\n' ORDER BY z.ord)||E'\\n' INTO body FROM jsonb_array_elements(newscene->'paragraphs') WITH ORDINALITY z(x,ord);
IF body IS DISTINCT FROM p->>'approved' OR newscene#>'{publicationHistory,-1,scene}' IS DISTINCT FROM oldscene THEN RAISE EXCEPTION 'Reader or preservation mismatch'; END IF;
SELECT md5(jsonb_set(data,'{chapters,2,scenes,1}',oldscene)::text) INTO h FROM public.novel_documents WHERE id='quantum-vibration-novel-en-act-5';
IF h IS DISTINCT FROM pre->>'expected_document_md5' THEN RAISE EXCEPTION 'Outside Reader changed'; END IF;
SELECT md5(coalesce(string_agg(to_jsonb(m)::text,'|' ORDER BY unit_id),'')) INTO h FROM public.revision_content_map m WHERE snapshot_id=wid AND parent_unit_id IS DISTINCT FROM sid AND unit_id<>sid;
IF h IS DISTINCT FROM pre->>'expected_outside_working_map_hash' THEN RAISE EXCEPTION 'Outside working changed'; END IF;
IF (SELECT count(*) FROM public.revision_content_map WHERE snapshot_id=wid)<>45647 OR (SELECT count(*) FROM public.paragraph_versions WHERE change_note LIKE '%'||editorial||'%')<>147 OR (SELECT count(*) FROM public.paragraph_version_lineage l JOIN public.paragraph_versions v ON v.id=l.child_version_id WHERE v.change_note LIKE '%'||editorial||'%')<>514 THEN RAISE EXCEPTION 'Final counts invalid'; END IF;
PERFORM set_config('app.sealed_result',jsonb_build_object('transaction_started_at',now(),'checkpoint_id',bid,'status','PASS','new_versions',147,'reused_versions',83,'lineage_edges',514,'snapshot',(SELECT to_jsonb(s) FROM public.revision_snapshots s WHERE id=wid))::text,true);
END $phase_apply$;
SELECT current_setting('app.sealed_result')::jsonb AS result;
COMMIT;
`;

if (!sql.includes("sid uuid:='f69327d2-29d5-5118-aa1a-32ceac117618'")) throw new Error('Target Scene ID missing');
if (!sql.includes("oldscene:=doc#>'{chapters,2,scenes,1}'")) throw new Error('Reader path missing');
if (!sql.includes("oldscene->>'id'<>'ec639075'")) throw new Error('Reader Scene ID missing');
if (!sql.includes("jsonb_array_length(p->'plan')<>230")) throw new Error('Approved block count missing');
if (!sql.includes("octet_length(p->>'approved')<>21404")) throw new Error('Approved byte count missing');
if (!/COMMIT;\n$/.test(sql)) throw new Error('Unexpected transaction terminator');
fs.writeFileSync(path.join(dir, 'apply.sql'), sql);
fs.writeFileSync(path.join(dir, 'trial.sql'), sql.replace(/COMMIT;\n$/, 'ROLLBACK;\n'));
