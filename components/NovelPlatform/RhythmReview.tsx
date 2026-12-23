import ReviewCommentsDownload from './ReviewCommentsDownload';
import {rhythmCommentPacket} from '../../shared/lib/novelCommentExport.mjs';
import {readerLoadEvidence} from '../../shared/lib/readerLoadDiagnostics.mjs';
import React,{useState,useEffect} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {remarkEquationCommentary,normalizeDisplayMath} from '../../shared/lib/equationCommentary';
import {hasCompleteRhythmDecisions,rhythmDecisionProgress} from '../../lib/novel-whole-scene/rhythmFinalization.mjs';
import {supabase} from '../../shared/lib/supabase';

function BookProse({body,language}:{body:string;language?:'ko'|'en'}){
 const needsMarkdown=/[*_#$\[\]>~]/.test(body);
 return <div lang={language} className={`novel-math-prose prose max-w-none break-words ${language==='ko'?'break-keep':''}`}>
  {needsMarkdown
   ? <ReactMarkdown remarkPlugins={[remarkMath,remarkEquationCommentary]} rehypePlugins={[rehypeKatex]}>{normalizeDisplayMath(body)}</ReactMarkdown>
   : body.split(/\n\s*\n/).map((para,idx)=><p key={idx}>{para}</p>)}
 </div>;
}

export default function RhythmReview({state,session,request,onState,onDirty,fontSizeClass='text-lg',globalReadMode}:{state:any;session:any;request:(body?:any)=>Promise<any>;onState:(s:any)=>void;onDirty:(v:boolean)=>void;fontSizeClass?:string;globalReadMode?:'ko'|'en'|'both'}){
 const [mode,setMode]=useState<'ko'|'en'|'bilingual'|'before'>(globalReadMode==='both'?'bilingual':globalReadMode||'ko');
 const [language,setLanguage]=useState('ko'),[index,setIndex]=useState(0);
 const [rowIndex,setRowIndex]=useState<number|null>(null);
 const [edit,setEdit]=useState<string|null>(null),[reason,setReason]=useState(''),[note,setNote]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[bookBusy,setBookBusy]=useState(false),[saved,setSaved]=useState('저장된 작업본'),[read,setRead]=useState(false),[finalId,setFinalId]=useState('');
 const [showRowIds,setShowRowIds]=useState(false);
 const scene=session.scene||'A1-C01-S01',title=session.title||'고립의 계산법',candidateRevision=session.candidateRevision||'R02',meaningGroups=session.meaningGroups||152,translationRevision=session.translationRevision||'KOT01';
 const [bookId,setBookId]=useState('');
 const work=session.history.at(-1),rows=work.alignment.rows,changes=session.maps[language].changes,c=changes[index],dirty=edit!==null;

 useEffect(()=>{onDirty(dirty);return()=>onDirty(false);},[dirty,onDirty]);
 useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler);},[dirty]);
 useEffect(()=>{setRead(false);},[work.revision]);
 useEffect(()=>{
  if(!globalReadMode||dirty)return;
  setMode(prev=>prev==='before'?prev:(globalReadMode==='both'?'bilingual':globalReadMode));
 },[globalReadMode,dirty]);

 async function save(input:any){setSaving(true);setError('');setSaved('저장 중');try{const next=await request({revision:state.revision,sessionId:session.id,workRevision:work.revision,...input});onState(next);setEdit(null);setReason('');setSaved('저장 완료');setRead(false);return true;}catch(e:any){setError(e.message);setSaved('저장 실패 · 다시 조회 후 비교하세요');return false;}finally{setSaving(false);}}
 const getText=(l:string)=>state.versions.find((v:any)=>v.id===work.versions[l].id).text;
 async function download(l:string){try{const {data}=await supabase.auth.getSession();const sandbox=new URLSearchParams(location.search).get('reviewSandbox')==='1'?'&reviewSandbox=1':'';const r=await fetch(`/api/novel-whole-scene?scene=${scene}&reviewExport=1&session=${session.id}&workRevision=${work.revision}&lang=${l}${finalId?'&finalId='+finalId:''}${sandbox}`,{headers:{Authorization:`Bearer ${data.session?.access_token}`},cache:'no-store'});if(!r.ok)throw Error((await r.json()).error);const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download=`${scene}-${finalId?'FINAL-'+finalId:'REVIEW-r'+work.revision}-${l}.${l==='manifest'?'json':'txt'}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e:any){setError(e.message);}}
 function switchMode(v:'ko'|'en'|'bilingual'|'before'){if(dirty)return;setMode(v);setRead(false);setRowIndex(null);setNote('');}

 const pending=rows.filter((r:any)=>r.status==='CORRESPONDENCE_REQUIRED');
 const counts=Object.values(work.choices).reduce((a:any,x:any)=>{a[x.mode]=(a[x.mode]||0)+1;return a;},{}) as any;
 const decisionProgress=rhythmDecisionProgress(session,work),decisionsComplete=hasCompleteRhythmDecisions(session,work);
 const totalComments=(state.reviewComments||[]).filter((x:any)=>x.sessionId===session.id&&x.alignmentId===work.alignment.id).length;

 const renderInlineNote=(r:any,i:number)=>{
  const rowComments=(state.reviewComments||[]).filter((x:any)=>x.sessionId===session.id&&x.rowId===r.id&&x.alignmentId===work.alignment.id);
  const isSelected=rowIndex===i;
  const needsConfirm=r.status==='CORRESPONDENCE_REQUIRED';
  if(!rowComments.length&&!isSelected&&!showRowIds&&!needsConfirm)return null;
  return <div className="mt-2 space-y-2 font-sans text-xs" onClick={e=>e.stopPropagation()}>
   {(showRowIds||needsConfirm)&&<div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
    <span>{r.id} · 단락 {i+1}/{rows.length} · {r.status}</span>
    {needsConfirm&&<button type="button" className="rounded border border-amber-600/50 bg-amber-500/10 px-2 py-0.5 text-amber-300 disabled:opacity-40" disabled={saving||dirty} onClick={()=>save({action:'rhythm-confirm-alignment',rowId:r.id,binding:r.binding})}>영한 대응 확인</button>}
   </div>}
   {rowComments.map((x:any)=><p key={x.id} className="rounded border-l-2 border-amber-600/60 bg-amber-500/10 px-3 py-1.5 text-xs">✎ 메모: {x.note}</p>)}
   {isSelected&&<div className="space-y-2 rounded-lg border border-zinc-600/50 bg-zinc-900/60 p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
     <span className="font-medium text-zinc-300">단락 {i+1} / {rows.length} 검수 메모</span>
     <div className="flex items-center gap-1.5">
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" disabled={i===0} onClick={()=>{const prev=Math.max(0,i-1);setRowIndex(prev);document.getElementById(`${scene}-rhythm-row-${prev}`)?.scrollIntoView({block:'center'});}}>이전</button>
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" disabled={i>=rows.length-1} onClick={()=>{const next=Math.min(rows.length-1,i+1);setRowIndex(next);document.getElementById(`${scene}-rhythm-row-${next}`)?.scrollIntoView({block:'center'});}}>다음</button>
      <button type="button" className="rounded border border-zinc-600 px-2 py-1" onClick={()=>{setRowIndex(null);setNote('');}}>닫기</button>
     </div>
    </div>
    <textarea aria-label="대응행 의견" rows={2} placeholder="이 대목에 대한 수정 의견이나 검수 메모를 입력하세요…" className="w-full rounded border border-zinc-600 bg-zinc-900 p-2 text-sm" value={note} onChange={e=>setNote(e.target.value)}/>
    <div className="flex justify-end">
     <button type="button" className="rounded bg-sky-800 px-3 py-1.5 font-medium text-white disabled:opacity-40" disabled={saving||!note.trim()} onClick={async()=>{if(await save({action:'rhythm-comment',rowId:r.id,alignmentId:work.alignment.id,note}))setNote('');}}>의견 저장</button>
    </div>
   </div>}
  </div>;
 };

 return <div id={`rhythm-review-${scene}`} data-whole-mode={mode==='bilingual'||mode==='before'?'both':mode} className="space-y-5" data-work-revision={work.revision} data-review-session={session.id}>
  {/* Unified quiet editorial ribbon matching WholeSceneReview */}
  <div className="flex flex-wrap items-center justify-between gap-3 font-sans text-xs">
   <nav className="flex flex-wrap items-center gap-1.5" aria-label="영한 검토 방식">
    <button type="button" disabled={dirty} aria-pressed={mode==='before'} className="rounded-md border border-zinc-600 px-3 py-1.5 text-xs font-medium transition-colors aria-pressed:bg-sky-900 disabled:opacity-40" onClick={()=>switchMode(mode==='before'?(globalReadMode==='both'?'bilingual':globalReadMode||'ko'):'before')}>
     {mode==='before'?'정독 화면으로 돌아가기':'구간 전후·직접 수정'}
    </button>
    <span className="ml-2 text-zinc-400">
     EN {candidateRevision}/{translationRevision} · r{work.revision} · {mode==='bilingual'?'영한 대역 검수':mode==='en'?'영문 정독':mode==='before'?'구간 전후 수정':'국문 정독'} · 단락 클릭 시 메모{totalComments?` (💬 ${totalComments})`:''}{pending.length?` · 대응 확인 ${pending.length}`:''}
    </span>
   </nav>

   <details className="relative">
    <summary className="cursor-pointer select-none rounded-md border border-zinc-600 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800/50">
     검토 · 다운로드 · 확정 도구
    </summary>
    <div className="mt-2 w-[min(92vw,40rem)] space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4 shadow-lg sm:right-0">
     <p className="text-xs text-zinc-400">{title} · 작업 리비전 {work.revision} · <span role="status">{saved}</span> · 수정 전 {counts.before||0} / 수정 후 {counts.after||0} / 직접 수정 {counts.edit||0} / 보류 {counts.hold||0}</p>
     <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="rounded border border-zinc-600 px-2.5 py-1" disabled={dirty||saving} onClick={async()=>{try{onState(await request());setError('');setSaved('저장소 재조회 완료');}catch(e:any){setError(e.message);}}}>저장소 다시 조회</button>
      <button type="button" className="rounded border border-zinc-600 px-2.5 py-1" onClick={()=>{const root=document.getElementById(`rhythm-review-${scene}`);const exportedRows=Array.from(root?.querySelectorAll<HTMLElement>('[data-rhythm-row]')||[]).map(el=>({id:el.dataset.rhythmRow,cells:Array.from(el.querySelectorAll<HTMLElement>('[data-language]')).map(cell=>({language:cell.dataset.language,version:cell.dataset.version,hash:cell.dataset.sha256,range:JSON.parse(cell.dataset.range||'null'),source:cell.dataset.sourceText,text:cell.textContent,html:cell.querySelector('[data-body-display]')?.innerHTML??cell.innerHTML,separator:cell.querySelector('[data-separator]')?.textContent,whiteSpace:getComputedStyle(cell).whiteSpace,math:cell.querySelectorAll('.katex-display').length,notes:cell.querySelectorAll('.equation-commentary').length}))}));const url=URL.createObjectURL(new Blob([JSON.stringify({sessionId:session.id,revision:work.revision,alignment:work.alignment.id,url:location.href,readerLoad:readerLoadEvidence(),rows:exportedRows},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=scene+'-BROWSER-DISPLAY.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>화면 검사 JSON</button>
      <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showRowIds} onChange={e=>setShowRowIds(e.target.checked)}/> 행 ID 표시</label>
     </div>
     <div className="flex flex-wrap items-center gap-2 border-t border-zinc-700 pt-3">
      <label className="flex items-center gap-1.5">다운로드 판본 <select aria-label="다운로드 판본" className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1" value={finalId} onChange={e=>setFinalId(e.target.value)}><option value="">저장된 검토본 r{work.revision}</option>{session.finals.map((f:any)=><option key={f.id} value={f.id}>확정본 r{f.workRevision} · {f.at}</option>)}</select></label>
      {['en','ko','manifest'].map(l=><button type="button" className="underline" disabled={saving||dirty} key={l} onClick={()=>download(l)}>{l==='manifest'?'manifest':l.toUpperCase()+' TXT'}</button>)}
      {finalId&&<button type="button" className="rounded border border-zinc-600 px-2 py-1" onClick={()=>save({action:'rhythm-restore-final',finalId})}>이전 확정판 복원</button>}
     </div>
     <ReviewCommentsDownload scopeKey={session.id+':'+work.revision+':'+finalId} disabled={saving||dirty||!!note.trim()} build={async()=>rhythmCommentPacket(await request(),session.id,{revision:work.revision,finalId})}/>
     <div className="space-y-2 border-t border-zinc-700 pt-3">
      <label className="flex items-center gap-1.5"><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/> 표시된 양언어 전체와 선택 현황을 확인했습니다.</label>
      <p role="status" className="text-[11px] text-zinc-400">미결정 구간: EN {decisionProgress.en.missing}/{decisionProgress.en.total} · KO {decisionProgress.ko.missing}/{decisionProgress.ko.total}</p>
      <button type="button" className="rounded border border-zinc-600 px-3 py-1.5 disabled:opacity-40" disabled={!read||saving||dirty||!!error||!decisionsComplete||pending.length>0||counts.hold>0} onClick={()=>save({action:'rhythm-finalize',confirm:true})}>이 영한 장면을 최종본으로 확정</button>
     </div>
     <details className="border-t border-zinc-700 pt-2"><summary className="cursor-pointer">전권 마스터·책 조합 및 상세 해시</summary>
      <div className="mt-2 space-y-2">
       <button type="button" className="rounded border border-zinc-600 px-2.5 py-1 disabled:opacity-40" disabled={!finalId||saving||dirty} onClick={async()=>{setSaving(true);try{const result=await request({action:'rhythm-compose-book',revision:state.revision,sessionId:session.id,finalId,confirmNewComposition:true});setBookId(result.editionId);}catch(e:any){setError(e.message);}finally{setSaving(false);}}}>선택 확정판으로 새 전권 검토 구성 고정</button>
       <label className="block">저장 구성 ID <input aria-label="저장 구성 ID" className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1" value={bookId} onChange={e=>setBookId(e.target.value)}/></label>
       {bookId&&['en','ko'].map(l=><div key={l}>{['txt','pdf','epub','manifest'].map(format=><button type="button" className="mr-2 underline disabled:opacity-50" disabled={bookBusy} key={format} onClick={async()=>{setBookBusy(true);setError('');try{const {data}=await supabase.auth.getSession();const sandbox=new URLSearchParams(location.search).get('reviewSandbox')==='1'?'&reviewSandbox=1':'';const r=await fetch(`/api/novel-whole-scene?scene=${scene}&rhythmBook=1&editionId=${bookId}&lang=${l}&format=${format}${sandbox}`,{headers:{Authorization:`Bearer ${data.session?.access_token}`}});if(!r.ok)throw Error((await r.json()).error);const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download=`ROS-review-${bookId.slice(0,12)}-${l}.${format==='manifest'?'json':format}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e:any){setError(e.message);}finally{setBookBusy(false);}}}>{l.toUpperCase()} {format}</button>)}</div>)}
       <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-zinc-400">{JSON.stringify({sessionId:session.id,setId:session.setId,versions:work.versions,alignmentId:work.alignment.id,meaningGroups},null,2)}</pre>
      </div>
     </details>
    </div>
   </details>
  </div>

  {typeof window!=='undefined'&&new URLSearchParams(location.search).get('reviewSandbox')==='1'&&<p role="alert" className="font-sans text-xs text-amber-400">분리된 시험 저장소 · 작가의 원고 결정에 반영되지 않습니다.</p>}
  {error&&<p role="alert" className="font-sans text-xs text-red-400">{error}</p>}
  {dirty&&<p role="status" className="font-sans text-xs text-amber-400">미저장 직접 수정 · 저장하거나 취소한 뒤 이동하세요.</p>}

  <div className={fontSizeClass}>
   {/* Single-language Published Book Page (KO or EN) */}
   {(mode==='ko'||mode==='en') && (
    <div className="mx-auto max-w-[44rem] py-3">
     {rows.map((r:any,i:number)=>{
      const l=mode;
      const isSelected=rowIndex===i;
      return <section
       id={`${scene}-rhythm-row-${i}`}
       key={r.id}
       data-rhythm-row={r.id}
       data-selected={isSelected?'true':undefined}
       onClick={()=>{if(rowIndex!==i){setRowIndex(i);setNote('');}}}
       className={`cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}
      >
       <div data-language={l} data-source-text={r.texts[l]} data-version={work.versions[l].id} data-sha256={work.versions[l].sha256} data-range={JSON.stringify(r.ranges[l])}>
        <div data-body-display><BookProse body={r.texts[l]} language={l}/></div>
        <span data-separator className="hidden">{getText(l).slice(r.ranges[l].end,rows[i+1]?.ranges[l].start??getText(l).length)}</span>
       </div>
       {renderInlineNote(r,i)}
      </section>;
     })}
    </div>
   )}

   {/* Facing-Page Bilingual Book Spread (KO left, EN right) */}
   {mode==='bilingual' && (
    <div className="py-2">
     {rows.map((r:any,i:number)=>{
      const isSelected=rowIndex===i;
      return <section
       id={`${scene}-rhythm-row-${i}`}
       key={r.id}
       data-rhythm-row={r.id}
       data-selected={isSelected?'true':undefined}
       onClick={()=>{if(rowIndex!==i){setRowIndex(i);setNote('');}}}
       className={`group cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}
      >
       <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40">
        {(['ko','en'] as const).map(l=>(
         <div key={l} data-language={l} data-source-text={r.texts[l]} data-version={work.versions[l].id} data-sha256={work.versions[l].sha256} data-range={JSON.stringify(r.ranges[l])} className={l==='en'?'md:pl-10':''}>
          <div data-body-display><BookProse body={r.texts[l]} language={l}/></div>
          <span data-separator className="hidden">{getText(l).slice(r.ranges[l].end,rows[i+1]?.ranges[l].start??getText(l).length)}</span>
         </div>
        ))}
       </div>
       {renderInlineNote(r,i)}
      </section>;
     })}
    </div>
   )}

   {/* Chunk-by-chunk Before/After & Direct Edit Mode */}
   {mode==='before' && (
    <div className="space-y-5 py-2">
     <div className="flex flex-wrap items-center gap-2 font-sans text-xs">
      {(['ko','en'] as const).map(l=><button type="button" disabled={dirty} aria-pressed={language===l} className="rounded border border-zinc-600 px-3 py-1.5 aria-pressed:bg-sky-900" key={l} onClick={()=>{setLanguage(l);setIndex(0);}}>{l==='ko'?'국문 전후 비교':'영문 전후 비교'}</button>)}
      <select aria-label="변경 구간" disabled={dirty} className="rounded border border-zinc-600 bg-zinc-900 px-2.5 py-1.5" value={index} onChange={e=>setIndex(Number(e.target.value))}>{changes.map((x:any,i:number)=><option value={i} key={x.id}>변경 {i+1}/{changes.length} · {x.id}</option>)}</select>
      <span className="text-zinc-400">결정: <strong>{work.choices[language+':'+c?.id]?.mode||'미선택 (후보 표시)'}</strong></span>
     </div>
     {c&&<>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40">
       <article className="space-y-2"><h4 className="font-sans text-xs font-semibold text-zinc-400">수정 전 · 기준판</h4><BookProse body={c.beforeText} language={language as 'ko'|'en'}/></article>
       <article className="space-y-2 md:pl-10"><h4 className="font-sans text-xs font-semibold text-zinc-400">수정 후 · {candidateRevision}/{translationRevision}</h4><BookProse body={c.afterText} language={language as 'ko'|'en'}/></article>
      </div>
      <div className="flex flex-wrap gap-2 font-sans text-xs">
       {[['before','수정 전 채택'],['after','수정 후 채택'],['hold','결정 보류']].map(([v,label])=><button type="button" className="rounded border border-zinc-600 px-3 py-1.5" disabled={saving||dirty} key={v} onClick={()=>save({action:'rhythm-decide',language,changeId:c.id,mode:v})}>{label}</button>)}
       <button type="button" className="rounded border border-zinc-600 px-3 py-1.5" disabled={saving||dirty} onClick={()=>{setEdit(work.choices[language+':'+c.id]?.text??c.afterText);setReason('');}}>직접 수정</button>
      </div>
      {dirty&&<div className="space-y-2 font-sans text-xs">
       <textarea aria-label="직접 수정 전문" className="min-h-64 w-full whitespace-pre-wrap rounded border border-zinc-600 bg-zinc-900 p-3 text-sm" value={edit!} onChange={e=>setEdit(e.target.value)}/>
       <input aria-label="변경 이유" className="w-full rounded border border-zinc-600 bg-zinc-900 p-2" value={reason} placeholder="변경 이유" onChange={e=>setReason(e.target.value)}/>
       <div className="flex gap-2"><button type="button" className="rounded bg-sky-800 px-3 py-1.5 text-white disabled:opacity-40" disabled={saving||!reason.trim()} onClick={()=>save({action:'rhythm-decide',language,changeId:c.id,mode:'edit',text:edit,reason})}>직접 수정 저장</button><button type="button" className="rounded border border-zinc-600 px-3 py-1.5" disabled={saving} onClick={()=>{setEdit(null);setReason('');}}>수정 취소</button></div>
      </div>}
     </>}
    </div>
   )}
  </div>
 </div>;
}
