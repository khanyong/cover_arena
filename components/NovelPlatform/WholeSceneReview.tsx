import ReviewCommentsDownload from './ReviewCommentsDownload';
import {wholeCommentPacket} from '../../shared/lib/novelCommentExport.mjs';
import RhythmReview from './RhythmReview';
import React,{useEffect,useState,useRef} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {remarkEquationCommentary,normalizeDisplayMath} from '../../shared/lib/equationCommentary';
import {supabase} from '../../shared/lib/supabase';

const scenes: Record<string,string>={"51a0c501":"A0-C05-S01","52a0c502":"A0-C05-S02","61a0c601":"A0-C06-S01","62a0c602":"A0-C06-S02","63a0c603":"A0-C06-S03","71a0c701":"A0-C07-S01","72a0c702":"A0-C07-S02","73a0c703":"A0-C07-S03","34a1c304":"A1-C03-S04","13a2c103":"A2-C01-S03","52902ef2":"A1-C04-S03","43676a32":"A1-C03-S02","836ceb36": "A0-C01-S01", "f53f1704": "A0-C02-S01", "89b8150d": "A0-C01-S02", "605986cc": "A0-C02-S02", "dd5e34a3": "A0-C03-S01", "6e1f0f9c": "A0-C03-S02", "ce917762": "A0-C04-S01", "03a2c338": "A0-C04-S02", "b48a4f04": "PRO-C01-S01", "3b301af5": "PRO-C02-S01", "30ad0834": "PRO-C02-S02", "2212e1af": "PRO-C03-S01", "fb17794c": "PRO-C03-S02", "74eb2b3c": "A1-C01-S01", "e1ea29cd": "A1-C01-S02", "039dff61": "A1-C02-S01", "f18137d0": "A1-C02-S02", "b8ced2bc": "A1-C03-S01", "2a1a4b0d": "A1-C03-S03", "e858f9a3": "A1-C04-S01", "b3d54f9e": "A1-C04-S02", "b7c0daf4": "A2-C01-S01", "7795c33b": "A2-C01-S02", "e9c8ba2a": "A2-C02-S01", "2571b97a": "A2-C02-S02", "f7cf08b2": "A2-C03-S01", "ec639075": "A2-C03-S02", "7b33b295": "A2-C03-S03", "7999ed7c": "A2-C04-S01", "8ea1c60e": "A2-C04-S02", "309ff3fd": "A2-C04-S03", "ab4c188e": "A3-C01-S01", "b4394323": "A3-C01-S02", "91c868b6": "A3-C02-S01", "e01a745e": "A3-C02-S02", "c7e45423": "A3-C03-S01", "e32996cf": "A3-C03-S02", "6ca38002": "A3-C04-S01", "128383c2": "A3-C04-S02", "d4ffadd2": "A4-C01-S01", "21a0304d": "A4-C01-S02", "bafe9c6c": "A4-C02-S01", "306dfaf6": "A4-C02-S02", "39b026fa": "A4-C03-S01", "4938e74e": "A4-C03-S02", "7dee80a6": "A4-C03-S03", "bc44ce05": "A4-C04-S01", "ca627c7e": "A4-C04-S02", "5a97bdf6": "A4-C04-S03", "0ec4d373": "EPI-OPENING"};

function BookProseBlock({body,language}:{body:string;language?:'ko'|'en'}){
 const needsMarkdown=/[*_#$\[\]>~]/.test(body);
 return <div lang={language} className={`novel-math-prose prose max-w-none break-words [&_>_p]:whitespace-pre-line ${language==='ko'?'break-keep':''}`}>
  {needsMarkdown
   ? <ReactMarkdown remarkPlugins={[remarkMath,remarkEquationCommentary]} rehypePlugins={[rehypeKatex]}>{normalizeDisplayMath(body)}</ReactMarkdown>
   : body.split(/\n\s*\n/).map((para,idx)=><p key={idx} className="whitespace-pre-line">{para}</p>)}
 </div>;
}

export default function WholeSceneReview({sceneId,onReadingChange,title,fontSizeClass='text-lg',globalReadMode}:{sceneId:string;title?:string;fontSizeClass?:string;globalReadMode?:'ko'|'en'|'both';onReadingChange?:(sceneId:string,active:boolean)=>void}){
 const scene=scenes[sceneId];
 const initialized=useRef(false);
 const [open,setOpen]=useState(true),[state,setState]=useState<any>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{onReadingChange?.(sceneId,Boolean(scene&&open&&(state?.sets?.length||state?.languageEditions?.length)&&process.env.NODE_ENV==='development'));},[sceneId,scene,open,state,onReadingChange]);
 const [singleId,setSingleId]=useState('');
 const [rowIndex,setRowIndex]=useState<number|null>(null),[rowNote,setRowNote]=useState('');
 const [showRowMetadata,setShowRowMetadata]=useState(false);
 const [decisionMessage,setDecisionMessage]=useState('');
 const [rhythmDirty,setRhythmDirty]=useState(false);
 const [setId,setSetId]=useState(''),[mode,setMode]=useState<string>(globalReadMode||'ko'),[note,setNote]=useState(''),[read,setRead]=useState(false);
 useEffect(()=>{if(globalReadMode){setMode(globalReadMode);setSingleId('');}},[globalReadMode]);
 async function request(body?:any){
  const {data}=await supabase.auth.getSession();
  if(!data.session)throw Error('로그인이 필요합니다.');
  const r=await fetch(`/api/novel-whole-scene?scene=${scene}${['A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene)&&new URLSearchParams(window.location.search).get('reviewSandbox')==='1'?'&reviewSandbox=1':''}`,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${data.session.access_token}`,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const value=await r.json();if(!r.ok)throw Error(value.error);return value;
 }
 useEffect(()=>{if(!scene||state||process.env.NODE_ENV!=='development')return;let active=true;setError('');setState(null);
  request().then(s=>{if(active){setState(s);setSetId(s.sets.at(-1)?.id||'');}}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};
 },[scene]);
 useEffect(()=>{if(!scene)return;const q=new URLSearchParams(window.location.search);if((q.get('manuscript')?.startsWith(scene+'-')||q.get('translation')===scene))setOpen(true);},[scene]);
 useEffect(()=>{if(!state||initialized.current)return;initialized.current=true;
  const q=new URLSearchParams(window.location.search);const selected=q.get('editionScene')===scene;
  if(selected&&q.get('editionSet')==='current'){setOpen(false);return;}
  const explicit=selected?q.get('editionSet'):null;
  const family=q.get('translation')===scene?q.get('family'):null;
  const pair=explicit?state.sets.find((s:any)=>s.id===explicit):family?state.sets.findLast((s:any)=>s.family===family):state.sets.at(-1);
  if((explicit||family)&&!pair){setError('지정한 판본을 찾을 수 없습니다.');setSetId('');return;}
  if(pair){setSetId(pair.id);if(explicit||family)setOpen(true);}
  const savedMode=selected?q.get('readMode'):null;setMode(['ko','en','both'].includes(savedMode||'')?.valueOf()?(savedMode as string):q.get('translation')===scene?'both':(globalReadMode||'ko'));
  const edition=state.languageEditions?.find((e:any)=>e.externalContentId===q.get('manuscript'));if(edition)setSingleId(edition.versionId);
 },[state,scene]);
 function choose(id:string,nextMode=mode){if(rhythmDirty){setError('미저장 직접 수정을 저장하거나 취소한 뒤 판본을 바꾸세요.');return;}setOpen(id!=='current');setSetId(id==='current'?'':id);setSingleId('');setMode(nextMode);setRead(false);setDecisionMessage('');setNote('');setRowNote('');setRowIndex(null);
  const u=new URL(window.location.href);['translation','family','manuscript'].forEach(k=>u.searchParams.delete(k));u.searchParams.set('editionScene',scene);u.searchParams.set('editionSet',id);u.searchParams.set('readMode',nextMode);u.hash='scene-'+sceneId;window.history.replaceState(null,'',u);
 }
 if(!scene||process.env.NODE_ENV!=='development')return null;
 const single=state?.versions.find((v:any)=>v.id===singleId);
 const pair=state?.sets.find((s:any)=>s.id===setId);
 const alignment=state?.alignments?.filter((a:any)=>a.setId===setId).at(-1);
 const latest=state?.sets.at(-1);
 const accepted=state?.sets.findLast((s:any)=>['ko','en'].every(l=>[...state.decisions].reverse().find((d:any)=>d.versionId===s[l]&&d.language===l)?.decision==='adopt-whole'));
 const status=(l:string)=>{const d=[...(state?.decisions||[])].reverse().find((d:any)=>d.versionId===pair?.[l]&&d.language===l);return d?.decision==='adopt-whole'?'채택됨':d?.decision==='request-revision'?'추가 수정 요청':'검토 중';};
 const languages=mode==='both'?['ko','en']:[mode];
 async function decide(language:string,decision:string){if(busy||!read)return;setBusy(true);setError('');setDecisionMessage('');try{
  const v=state.versions.find((v:any)=>v.id===pair[language]);
  const next=await request({action:'decide',revision:state.revision,setId,language,decision,sha256:v.sha256,note});setState(next);setDecisionMessage(`${language==='ko'?'국문':'영문'}: ${decision==='adopt-whole'?'장면 전체 채택':decision==='keep-current'?'현행판 유지':'추가 수정 요청'} 저장 완료`);
 }catch(e:any){setError(e.message);}finally{setBusy(false);}}
 function download(name:string,text:string,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function downloadManaged(language:'en'|'ko'){
  try{const {data}=await supabase.auth.getSession();const r=await fetch(`/api/novel-whole-scene?scene=${scene}&rhythmBaseline=1`,{headers:{Authorization:`Bearer ${data.session?.access_token}`}});const value=await r.json();if(!r.ok)throw Error(value.error);download(`${scene}-CURRENT-${language.toUpperCase()}.txt`,value.scenes[language.toUpperCase()].paragraphs.map((p:any)=>p.text).join('\n\n'));}catch(e:any){setError(e.message);}
 }
 function exportDisplay(){
  const root=document.getElementById(`whole-review-${scene}`);if(!root)return;
  const rows=Array.from(root.querySelectorAll<HTMLElement>('[data-alignment-row]')).map(el=>({id:el.dataset.alignmentRow,order:Number(el.dataset.order),cells:['ko','en'].map(language=>{const cell=el.querySelector<HTMLElement>(`[data-language="${language}"]`);return {language,versionId:cell?.dataset.version,sha256:cell?.dataset.sha256,ranges:JSON.parse(cell?.dataset.ranges||'null'),text:cell?.textContent,whiteSpace:cell?getComputedStyle(cell).whiteSpace:null};})}));
  const article=root.querySelector<HTMLElement>('[data-content-version]');
  download(`${scene}-DISPLAY-EVIDENCE.json`,JSON.stringify({at:new Date().toISOString(),url:location.href,setId:pair?.id,alignmentId:alignment?.id,alignmentRevision:alignment?.revision,rows,single:article?{versionId:article.dataset.contentVersion,text:article.textContent,whiteSpace:getComputedStyle(article).whiteSpace}:null},null,2),'application/json');
 }

 const isRhythmScene=Boolean(open&&pair&&state?.reviewSessions?.some((s:any)=>s.setId===pair.id));
 const totalRowComments=alignment?(state?.alignmentComments||[]).filter((c:any)=>c.alignmentId===alignment.id).length:0;

 const renderInlineRowNote=(row:any,i:number)=>{
  const rowComments=(state?.alignmentComments||[]).filter((c:any)=>c.alignmentId===alignment?.id&&c.rowId===row.id);
  const isSelected=rowIndex===i;
  if(!rowComments.length&&!isSelected&&!showRowMetadata)return null;
  return <div className="mt-2 space-y-2 font-sans text-xs" onClick={e=>e.stopPropagation()}>
   {showRowMetadata&&<p className="text-[11px] text-zinc-500">{row.id} · 단락 {i+1}/{alignment.rows.length}</p>}
   {rowComments.map((c:any)=><p key={c.id} className="rounded border-l-2 border-amber-600/60 bg-amber-500/10 px-3 py-1.5 text-xs">✎ 메모: {c.note}</p>)}
   {isSelected&&alignment&&<div className="space-y-2 rounded-lg border border-zinc-600/50 bg-zinc-900/60 p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
     <span className="font-medium text-zinc-300">단락 {i+1} / {alignment.rows.length} 검수 메모</span>
     <div className="flex items-center gap-1.5">
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" disabled={i===0} onClick={()=>{const prev=Math.max(0,i-1);setRowIndex(prev);document.getElementById(`${scene}-aligned-${prev}`)?.scrollIntoView({block:'center'});}}>이전</button>
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" disabled={i>=alignment.rows.length-1} onClick={()=>{const next=Math.min(alignment.rows.length-1,i+1);setRowIndex(next);document.getElementById(`${scene}-aligned-${next}`)?.scrollIntoView({block:'center'});}}>다음</button>
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" onClick={()=>{setRowIndex(null);setRowNote('');}}>닫기</button>
     </div>
    </div>
    <textarea rows={2} placeholder="이 대목에 대한 수정 의견이나 검수 메모를 입력하세요…" className="w-full rounded border border-zinc-600 bg-zinc-900 p-2 text-sm" value={rowNote} onChange={e=>setRowNote(e.target.value)}/>
    <div className="flex justify-end">
     <button type="button" className="rounded bg-sky-800 px-3 py-1.5 font-medium text-white disabled:opacity-40" disabled={!rowNote.trim()||busy} onClick={async()=>{setBusy(true);try{setState(await request({action:'alignment-comment',revision:state.revision,alignmentId:alignment.id,rowId:row.id,note:rowNote}));setRowNote('');}catch(e:any){setError(e.message);}finally{setBusy(false);}}}>대응행 의견 저장</button>
    </div>
   </div>}
  </div>;
 };

 return <section data-review-family={pair?.family} data-review-set={pair?.id} data-review-alignment={alignment?.id} data-whole-mode={open&&!single&&!isRhythmScene?mode:undefined} id={`whole-review-${scene}`} className="my-3 space-y-5">
  {/* Minimal, unobtrusive editorial bar */}
  {!isRhythmScene && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-700/60 pb-2.5 font-sans text-xs">
   {open&&pair&&!single&&!isRhythmScene ? (
    <div className="flex flex-wrap items-center gap-2 text-zinc-400">
     <span>
      {pair.family} · {pair.id===latest?.id?'최신본':'이전 판본'} · {mode==='both'?'영한 대역 검수':mode==='en'?'영문 정독':'국문 정독'} · 단락 클릭 시 메모{totalRowComments?` (💬 ${totalRowComments})`:''}
     </span>
    </div>
   ) : (
    <span className="text-zinc-400">{!open ? '기존 본문 보기' : pair?.family || '판본 불러오는 중…'}</span>
   )}

   <details className="relative">
    <summary className="cursor-pointer select-none rounded-md border border-zinc-600 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800/50">
     판본 · 다운로드 · 채택 도구
    </summary>
    <div className="mt-2 w-[min(92vw,38rem)] space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4 shadow-lg sm:right-0">
     <nav aria-label="장면 판본" className="flex flex-wrap gap-2 border-b border-zinc-700 pb-3">
      <button type="button" aria-pressed={open&&!single&&pair?.id===latest?.id} className="rounded border border-sky-500 px-2.5 py-1.5 aria-pressed:bg-sky-900" disabled={!latest} onClick={()=>choose(latest.id)}>{latest?.id===accepted?.id?'최신·채택본':'최신 수정본'} · {latest?.family||'불러오는 중'}</button>
      {accepted&&accepted.id!==latest?.id&&<button type="button" aria-pressed={open&&!single&&pair?.id===accepted.id} className="rounded border px-2.5 py-1.5 aria-pressed:bg-sky-900" onClick={()=>choose(accepted.id)}>현재 채택본 · {accepted.family}</button>}
      <button type="button" aria-pressed={!open} className="rounded border px-2.5 py-1.5 aria-pressed:bg-sky-900" onClick={()=>choose('current')}>기존 본문·구간 검토</button>
      <label className="flex items-center gap-1.5">이전 판본 <select aria-label="이전 판본" className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1" value={open?setId:''} onChange={e=>choose(e.target.value)}><option value="" disabled>판본 선택</option>{[...(state?.sets||[])].reverse().map((s:any)=><option key={s.id} value={s.id}>{s.family} · {s.createdAt?.slice(0,10)} · {s.id.slice(0,8)}</option>)}</select></label>
      {!!state?.languageEditions?.length&&<label className="flex items-center gap-1.5">영문 단독 <select disabled={rhythmDirty} aria-label="영문 단독 판본" className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1" value={singleId} onChange={e=>{setSingleId(e.target.value);setOpen(true);const edition=state.languageEditions.find((x:any)=>x.versionId===e.target.value);const u=new URL(window.location.href);['editionScene','editionSet','readMode','translation','family'].forEach(k=>u.searchParams.delete(k));u.searchParams.set('manuscript',edition.externalContentId);u.hash='scene-'+sceneId;window.history.replaceState(null,'',u);}}><option value="" disabled>판본 선택</option>{state.languageEditions.map((e:any)=><option key={e.versionId} value={e.versionId}>{e.externalContentId}</option>)}</select></label>}
     </nav>

     {pair&&!single&&<div className="flex flex-wrap items-center gap-3 text-xs">
      <span>상태: 국문 <strong>{status('ko')}</strong> / 영문 <strong>{status('en')}</strong></span>
      {['ko','en'].map(l=><button key={l} type="button" className="underline" onClick={()=>{const v=state.versions.find((v:any)=>v.id===pair[l]);download(`${scene}-${l}-${v.id}.txt`,v.text);}}>{l==='ko'?'국문':'영문'} 전문 TXT</button>)}
      <button type="button" className="underline" onClick={exportDisplay}>표시 검증 JSON</button>
      {alignment&&<label className="inline-flex items-center gap-1"><input type="checkbox" checked={showRowMetadata} onChange={e=>setShowRowMetadata(e.target.checked)}/> 행 ID 표시</label>}
     </div>}

     {pair&&!single&&<ReviewCommentsDownload scopeKey={scene+":"+pair.id} disabled={busy||!!rowNote.trim()||!!note.trim()} build={async()=>wholeCommentPacket(await request(),pair.id,{scene,title:title||scene})}/>}

     {scene==='A1-C04-S03'&&<div aria-label="현재 관리형 영한 전문" className="flex gap-3"><button className="underline" onClick={()=>downloadManaged('en')}>현재 영문 전문 TXT</button><button className="underline" onClick={()=>downloadManaged('ko')}>현재 국문 전문 TXT</button></div>}
     {['A1-C01-S01','A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene)&&<button className="underline" onClick={async()=>{try{const {data}=await supabase.auth.getSession();const r=await fetch(`/api/novel-whole-scene?scene=${scene}&rhythmBaseline=1`,{headers:{Authorization:`Bearer ${data.session?.access_token}`}});if(!r.ok)throw Error('BASELINE_CAPTURE_FAILED');download(`${scene}-LOCAL-BASELINE.json`,JSON.stringify(await r.json()),'application/json');}catch(e:any){setError(e.message);}}}>현재 현지 영한 기준판 JSON 다운로드</button>}
     {['A1-C01-S02','A1-C02-S01','A1-C02-S02','A1-C03-S01','A1-C03-S02','A1-C03-S03','A1-C04-S01','A1-C04-S02','A1-C04-S03'].includes(scene)&&<div className="space-y-1"><label className="block">검증된 로컬 등록 JSON <input aria-label="검증된 로컬 등록 JSON" type="file" accept=".json" disabled={busy||!state} onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);setError('');try{const candidate=JSON.parse(await file.text());const next=await request({action:'register-rhythm',revision:state.revision,candidate});setState(next);setSetId(next.sets.at(-1).id);setOpen(true);setDecisionMessage('후보 등록 완료 · 작가 미확정');}catch(err:any){setError(err.message);}finally{setBusy(false);e.target.value='';}}}/></label></div>}

     {pair&&!single&&!isRhythmScene&&<div className="space-y-2 border-t border-zinc-700 pt-3">
      <textarea aria-label="장면 전체 검토 의견" rows={2} className="w-full rounded border border-zinc-700 bg-zinc-950 p-2" value={note} onChange={e=>setNote(e.target.value)} placeholder="장면 전체에 대한 검토 의견 (선택)"/>
      <label className="flex items-center gap-1.5"><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/> 현재 표시한 전문을 읽고 장면 전체 결정을 기록합니다.</label>
      {languages.map(language=>{const saved=[...(state?.decisions||[])].reverse().find((d:any)=>d.versionId===pair[language]&&d.language===language)?.decision;return <div key={language} className="flex flex-wrap items-center gap-2 pt-1"><strong>{language==='ko'?'국문':'영문'}</strong>{[['adopt-whole','장면 전체 채택'],['keep-current','현행판 유지'],['request-revision','추가 수정 요청']].map(([action,label])=><button type="button" aria-pressed={saved===action} className="rounded border border-zinc-600 px-2.5 py-1 aria-pressed:bg-emerald-900 aria-pressed:border-emerald-400 disabled:opacity-50" key={action} disabled={busy||!read||saved===action} onClick={()=>void decide(language,action)}>{label}{saved===action?' · 저장됨':''}</button>)}</div>;})}
      {decisionMessage&&<p role="status" className="text-emerald-400">{decisionMessage}</p>}
     </div>}
    </div>
   </details>
  </div>}

  {error&&<p role="alert" className="font-sans text-xs text-red-400">오류: {error}</p>}
  {!state&&!error&&<p role="status" className="font-sans text-xs text-zinc-400">원고를 불러오는 중…</p>}

  {isRhythmScene ? (
   <RhythmReview key={pair.id} state={state} session={state.reviewSessions.find((s:any)=>s.setId===pair.id)} request={request} onState={setState} onDirty={setRhythmDirty} fontSizeClass={fontSizeClass} globalReadMode={globalReadMode}/>
  ) : open && (
   <div className={fontSizeClass}>
    {single&&<>
     <div className="mx-auto max-w-[44rem] py-2">
      <article aria-label="영문 단독 검토 전문" data-content-version={single.id}><BookProseBlock body={single.text} language="en"/></article>
     </div>
    </>}

    {pair&&!single&&<>
     {mode==='both' && !alignment && (
      <p className="font-sans text-xs"><button className="rounded border px-3 py-1.5" onClick={async()=>{try{setState(await request({action:'align',revision:state.revision,setId}));}catch(e:any){setError(e.message);}}}>문장 대응 정렬 생성</button></p>
     )}

     {/* Published Bilingual Facing-Column Book Spread */}
     {mode==='both' && alignment && (
      <div className="py-2">
       {alignment.rows.map((row:any,i:number)=>{
        const isSelected=rowIndex===i;
        return <div
         id={`${scene}-aligned-${i}`}
         data-alignment-row={row.id}
         data-selected={isSelected?'true':undefined}
         data-order={i+1}
         key={row.id}
         onClick={()=>{if(rowIndex!==i){setRowIndex(i);setRowNote('');}}}
         className={`group cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}
        >
         <div className="grid gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40">
          {(['ko','en'] as const).map(l=>{
           const v=state.versions.find((v:any)=>v.id===alignment.versions[l].id);
           const slice=v.text.slice(row[l][0].start,row[l].at(-1).end);
           return <div key={l} data-language={l} data-version={v.id} data-sha256={v.sha256} data-ranges={JSON.stringify(row[l])} className={l==='en'?'md:pl-10':''}>
            <BookProseBlock body={slice} language={l}/>
           </div>;
          })}
         </div>
         {renderInlineRowNote(row,i)}
        </div>;
       })}
      </div>
     )}

     {/* Published Single-Language Novel Page (KO or EN) with click-to-note support */}
     {mode!=='both' && alignment && (
      <div className="mx-auto max-w-[44rem] py-3">
       {alignment.rows.map((row:any,i:number)=>{
        const l=mode as 'ko'|'en';
        const v=state.versions.find((v:any)=>v.id===alignment.versions[l].id);
        const slice=v.text.slice(row[l][0].start,row[l].at(-1).end);
        const isSelected=rowIndex===i;
        return <div
         id={`${scene}-aligned-${i}`}
         data-alignment-row={row.id}
         data-selected={isSelected?'true':undefined}
         data-order={i+1}
         key={row.id}
         onClick={()=>{if(rowIndex!==i){setRowIndex(i);setRowNote('');}}}
         className={`cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}
        >
         <BookProseBlock body={slice} language={l}/>
         {renderInlineRowNote(row,i)}
        </div>;
       })}
      </div>
     )}

     {/* Fallback if an unaligned set is opened */}
     {!alignment && (
      <div className={mode==='both'?'grid gap-10 lg:grid-cols-2 py-3':'mx-auto max-w-[44rem] py-3'}>
       {languages.map(language=>{
        const v=state.versions.find((v:any)=>v.id===pair[language]);
        return <article key={language}><BookProseBlock body={v.text} language={language as 'ko'|'en'}/></article>;
       })}
      </div>
     )}
    </>}
   </div>
  )}
 </section>;
}
