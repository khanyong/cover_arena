import ReviewCommentsDownload from './ReviewCommentsDownload';
import {localCommentPacket} from '../../shared/lib/novelCommentExport.mjs';
import Body from './ReviewBody';
import React,{useEffect,useState} from 'react';
import Head from 'next/head';
import FinalEditionDownloads from './FinalEditionDownloads';
import ReviewFinalization from './ReviewFinalization';
import ReviewChoice from './ReviewChoice';
import {useRouter} from 'next/router';
import {supabase} from '../../shared/lib/supabase';


export default function NovelLocalReview({embedded=false,reviewId,initialLanguage,initialMode,fontSizeClass='text-lg'}:{initialMode?:'correspondence';embedded?:boolean;reviewId?:string;initialLanguage?:'en'|'ko';fontSizeClass?:string}){
 const router=useRouter();const [review,setReview]=useState<any>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [language,setLanguage]=useState('ko'),[mode,setMode]=useState('compare'),[side,setSide]=useState('after'),[only,setOnly]=useState(true),[highlight,setHighlight]=useState(true),[item,setItem]=useState('R01');
 const [comment,setComment]=useState(''),[feedback,setFeedback]=useState('');
 const id=reviewId||(typeof router.query.id==='string'?router.query.id:'');
 const [dirtyRows,setDirtyRows]=useState<string[]>([]);
 const [activeEmbeddedRow,setActiveEmbeddedRow]=useState<string|null>(null);
 const [finalId,setFinalId]=useState('');
 const [continuous,setContinuous]=useState<any[]>([]);
 const [continuousError,setContinuousError]=useState('');
 const [continuousLoading,setContinuousLoading]=useState(false);
 const [savingChoice,setSavingChoice]=useState(false);
 const [catalog,setCatalog]=useState<any[]>([]);
 const loadedCatalog=review?.manifest.reassessment?review.manifest.batch:catalog.filter(c=>c.loaded!==false);
 const sceneIndex=loadedCatalog.findIndex(c=>c.id===id);
 const adjacent=(delta:number)=>loadedCatalog[sceneIndex+delta];
 const sceneLink=(c:any)=>`/novel-local-review?id=${encodeURIComponent(c.id)}&lang=${language}&mode=${mode}&side=${side}`;
 const revision=review?.manifest.reassessment?'D1':review?.manifest.id.split('-').at(-1)||'';
 const decision=review?.manifest.status==='AUTHOR_UNREVIEWED'?'작가 미검토':review?.manifest.status||'';
 const request=async(method='GET',body?:any)=>{
  const {data}=await supabase.auth.getSession();if(!data.session)throw new Error('로그인이 필요합니다.');
  const response=await fetch(`/api/novel-local-review?id=${encodeURIComponent(id)}`,{method,cache:'no-store',headers:{Authorization:`Bearer ${data.session.access_token}`,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json();if(!response.ok)throw new Error(response.status===401?'로그인이 필요합니다.':response.status===403?'이 검토판의 조회 권한이 없습니다.':`검토판을 불러올 수 없습니다 (${result.error}).`);if(method==='POST'&&body?.action)window.dispatchEvent(new Event('ros-review-updated'));return result;
 };
 useEffect(()=>{if(!router.isReady)return;setLanguage(initialLanguage||(router.query.lang==='en'?'en':'ko'));setMode(initialMode||(['read','d1','continuous','bilingual','candidate','correspondence'].includes(String(router.query.mode))?String(router.query.mode):'compare'));setSide(router.query.side==='before'?'before':'after');},[router.isReady,router.query.lang,router.query.mode,router.query.side]);
 useEffect(()=>{
  if(!router.isReady)return;let active=true;let generation=0;
  const load=async()=>{if(!id){setReview(null);setLoading(false);setError('검토판 목록에서 Scene과 리비전을 선택해 주세요.');return;}const current=++generation;setLoading(true);setReview(null);setError('');try{const r=await request();if(active&&current===generation)setReview(r);}catch(e){if(active&&current===generation)setError(e.message);}finally{if(active&&current===generation)setLoading(false);}};
  setFinalId('');setItem(id.includes('-D1-')?'D1':'R01');setComment('');setFeedback('');setOnly(true);setHighlight(true);
  void load();const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){generation++;setLoading(false);setReview(null);setCatalog([]);setError('로그인이 필요합니다.');}if(event==='SIGNED_IN')setTimeout(()=>{if(active)void load();},0);});
  return()=>{active=false;subscription.unsubscribe();};
 },[router.isReady,id]);
 useEffect(()=>{if(id.includes('-D1-20261102')){setCatalog([]);return;}let active=true;void supabase.auth.getSession().then(async({data})=>{if(!data.session)return;const r=await fetch('/api/novel-local-review?list=1',{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});if(r.ok){const result=await r.json();if(active)setCatalog(result.readingOrder||result.reviews);}}).catch(()=>{});return()=>{active=false;};},[id,review?.manifest.id,review?.decisions?.revision]);
 const changeView=(values:{lang?:string;mode?:string;side?:string})=>{
  if(!embedded){void router.replace({pathname:router.pathname,query:{...router.query,id,lang:values.lang||language,mode:values.mode||mode,side:values.side||side}},undefined,{shallow:true});return;}
  if(values.lang)setLanguage(values.lang);if(values.mode)setMode(values.mode);if(values.side)setSide(values.side);
 };
 useEffect(()=>{
  if(mode!=='continuous'||!review?.manifest.reassessment)return;
  let active=true;setContinuous([]);setContinuousError('');setContinuousLoading(true);
  void (async()=>{try{
   const {data}=await supabase.auth.getSession();if(!data.session)throw new Error('로그인이 필요합니다.');
   const list=await Promise.all(review.manifest.batch.map(async c=>{
    const response=await fetch(`/api/novel-local-review?id=${encodeURIComponent(c.id)}`,{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});
    if(!response.ok)throw new Error('D1 연속 읽기를 불러오지 못했습니다. 이전 원고로 대체하지 않습니다.');
    const value=await response.json();if(value.manifest.id!==c.id||value.manifest.proposalId!==review.manifest.proposalId)throw new Error('D1 판본 불일치');return value;
   }));if(active)setContinuous(list);
  }catch(e){if(active)setContinuousError(e.message);}finally{if(active)setContinuousLoading(false);}})();
  return()=>{active=false;};
 },[mode,review?.manifest.id]);
 useEffect(()=>{if(!review)return;const anchor=router.asPath.split('#')[1];if(anchor)document.getElementById(decodeURIComponent(anchor))?.scrollIntoView({block:'start'});},[review?.manifest.id,router.asPath]);
 const differenceLink=(texts:string[],lang:string)=>{
  const row=review.rows.find(r=>r.changed&&texts.some(t=>r.content[lang].before.includes(t)));
  return `/novel-local-review?id=${id}&lang=${lang}&mode=compare${row?'#'+id+'-'+row.id:''}`;
 };
 const go=(key:string)=>{setItem(key);document.getElementById(`${id}-${key}`)?.scrollIntoView({block:'start'});};
 const supplemental=(row:any)=>['en','ko'].some(lang=>review?.decisions?.choices[`${lang}:${row.id}`]?.supplemental);
 const changes=review?.rows.filter(r=>r.changed||supplemental(r))||[];
 const bilingualRows=review?.rows.flatMap(row=>row.content.en[side].map((en,i)=>({en,ko:row.content.ko[side][i],change:row.changed?row.id:null,anchor:i===0?row.id:undefined})))||[];
 const move=(delta:number)=>{const i=changes.findIndex(r=>r.id===item);go(changes[Math.max(0,Math.min(changes.length-1,i+delta))].id);};
 const save=async()=>{setFeedback('저장 중…');try{const entry=await request('POST',{item,text:comment});setReview(r=>({...r,comments:[...r.comments,entry]}));setComment('');setFeedback('이 장면·리비전·기준판·수정 항목에 검토 의견을 저장했습니다.');}catch(e){setFeedback(e.message);}};
 const candidateTexts=(row:any,lang:string)=>{const choice=review.decisions?.choices[`${lang}:${row.id}`];return choice?.choice==='custom'?choice.texts:row.content[lang][choice?.choice==='hold'?'before':choice?.choice||review.manifest.defaultChoice||'after'];};
 const selectChoice=async(row:any,choice:string,texts?:string[],englishTexts?:string[])=>{
  setSavingChoice(true);const target=id;
  try{const decisions=await request('POST',{action:englishTexts?'bilingual-decision':'decision',item:row.id,language,choice,texts:englishTexts?{ko:texts,en:englishTexts}:texts,revision:review.decisions.revision,basis:review.decisions.basis});const refreshed=await request();setReview(r=>r?.manifest.id===target?refreshed:r);}catch(e){if(String(e.message).includes('EN_CUSTOM_CONFLICT'))throw new Error('이미 저장된 영문 직접 수정본이 있습니다. 직접 수정에서 국문·영문을 함께 확인해 저장하세요. 기존 수정문은 보존했습니다.');throw new Error('선택을 저장하지 못했습니다. 다른 창에서 변경했을 수 있습니다. 새로고침 후 다시 확인하세요.');}finally{setSavingChoice(false);}
 };
 const finalAction=async(input:any)=>{const decisions=await request('POST',{...input,revision:review.decisions.revision,basis:review.decisions.basis});setReview(r=>({...r,decisions}));};
 const finalVersion=review?.decisions?.adoptionHistory?.find(v=>v.id===finalId)||review?.decisions?.confirmationHistory?.find(v=>v.id===finalId);
 const login=`/auth?next=${encodeURIComponent(router.asPath)}`;
 const downloadLocal = async () => {
  try {
   const {data}=await supabase.auth.getSession();if(!data.session)throw new Error('로그인이 필요합니다.');
   const response=await fetch(`/api/novel-local-review?export=1&lang=${language}`,{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});
   if(!response.ok)throw new Error('수정본 다운로드 실패');
   const url=URL.createObjectURL(await response.blob());const a=document.createElement('a');a.href=url;a.download=`ROS_로컬수정후판모음_${language}.txt`;a.click();URL.revokeObjectURL(url);
  }catch(e){setError(e instanceof Error?e.message:'다운로드 실패');}
 };
 if(embedded){
  const totalComments=review?.comments?.length||0;
  const saveEmbeddedComment=async(rowId:string)=>{
   setFeedback('저장 중…');
   try{
    const entry=await request('POST',{item:rowId,text:comment});
    setReview((r:any)=>({...r,comments:[...r.comments,entry]}));
    setComment('');setFeedback('메모 저장 완료');
   }catch(e:any){setFeedback(e.message);}
  };
  return <section data-whole-mode={mode==='correspondence'||mode==='bilingual'||mode==='compare'?'both':'ko'} className="my-3 space-y-5">
   <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-700/60 pb-2.5 font-sans text-xs">
    <nav aria-label="내장 검토 읽기 방식" className="flex flex-wrap items-center gap-1.5">
     <button type="button" aria-pressed={mode==='candidate'&&language==='ko'} className="rounded-md border border-zinc-600 px-3 py-1.5 text-xs font-medium aria-pressed:bg-sky-900" onClick={()=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 이동할까요?')){setLanguage('ko');setMode('candidate');setActiveEmbeddedRow(null);}}}>국문 정독</button>
     <button type="button" aria-pressed={mode==='candidate'&&language==='en'} className="rounded-md border border-zinc-600 px-3 py-1.5 text-xs font-medium aria-pressed:bg-sky-900" onClick={()=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 이동할까요?')){setLanguage('en');setMode('candidate');setActiveEmbeddedRow(null);}}}>영문 정독</button>
     <button type="button" aria-pressed={mode==='correspondence'||mode==='bilingual'} className="rounded-md border border-zinc-600 px-3 py-1.5 text-xs font-medium aria-pressed:bg-sky-900" onClick={()=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 이동할까요?')){setMode('correspondence');setActiveEmbeddedRow(null);}}}>영한 대역 검수</button>
     <button type="button" aria-pressed={mode==='compare'} className="rounded-md border border-zinc-600 px-3 py-1.5 text-xs font-medium aria-pressed:bg-sky-900" onClick={()=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 이동할까요?')){setMode('compare');setActiveEmbeddedRow(null);}}}>구간 전후·직접 수정</button>
     {review&&<span className="ml-2 text-zinc-400">{revision} · {decision} · 단락 클릭 시 메모{totalComments?` (💬 ${totalComments})`:''}</span>}
    </nav>
    {review&&<details className="relative">
     <summary className="cursor-pointer select-none rounded-md border border-zinc-600 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800/50">검토 · 다운로드 · 확정 도구</summary>
     <div className="mt-2 w-[min(92vw,38rem)] space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4 shadow-lg sm:right-0">
      <p className="text-xs text-zinc-400">{review.manifest.scene} · {review.manifest.title} · 검토판 {review.manifest.id}</p>
      <ReviewCommentsDownload scopeKey={id+":"+review.decisions.revision+":"+mode+":"+side+":"+finalId} disabled={savingChoice||dirtyRows.length>0||!!comment.trim()} build={async()=>{const latest=await request();if(latest.decisions.revision!==review.decisions.revision)throw Error("저장된 결정이 바뀌었습니다. 새로고침 후 다운로드하세요.");return localCommentPacket(latest,{mode,side,finalId});}}/>
      {!review.manifest.finalizationBlocked&&review.decisions?.candidates&&<fieldset disabled={dirtyRows.length>0||savingChoice} className="border-t border-zinc-700 pt-3"><ReviewFinalization key={`${id}-${language}-${review.decisions.revision}`} state={review.decisions} language={language} mode={mode} onRead={()=>{setMode('candidate');}} onCorrespondence={()=>{setMode('correspondence');}} onAction={finalAction} onShowFinal={(value:string)=>{setFinalId(value);setMode('final');}}/></fieldset>}
     </div>
    </details>}
   </div>

   {loading&&<p role="status" className="font-sans text-xs text-zinc-400">검토 원고를 불러오는 중…</p>}
   {error&&<div role="alert" className="font-sans text-xs text-red-400">{error} <a href={login} className="underline">로그인</a></div>}

   {review&&<div className={fontSizeClass}>
    {(mode==='correspondence'||mode==='bilingual') && (
     <div className="py-2">
      {review.rows.map((row:any)=>{
       const isSelected=activeEmbeddedRow===row.id;
       const rowComments=(review.comments||[]).filter((c:any)=>c.item===row.id);
       return <div key={row.id} id={`${id}-${row.id}`} onClick={()=>{if(activeEmbeddedRow!==row.id){setActiveEmbeddedRow(row.id);setItem(row.id);setComment('');setFeedback('');}}} className={`group cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}>
        <div className="grid gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40">
         <div><Body texts={candidateTexts(row,'ko')} language="ko"/></div>
         <div className="md:pl-10"><Body texts={candidateTexts(row,'en')} language="en"/></div>
        </div>
        {(rowComments.length>0||isSelected)&&<div className="mt-2 space-y-2 font-sans text-xs" onClick={e=>e.stopPropagation()}>
         {rowComments.map((c:any,ci:number)=><p key={ci} className="rounded border-l-2 border-amber-600/60 bg-amber-500/10 px-3 py-1.5 text-xs">✎ 메모: {c.text}</p>)}
         {isSelected&&<div className="space-y-2 rounded-lg border border-zinc-600/50 bg-zinc-900/60 p-3">
          <div className="flex items-center justify-between"><span className="font-medium text-zinc-300">구간 {row.id} 검수 메모</span><button type="button" className="rounded border border-zinc-600 px-2 py-1" onClick={()=>{setActiveEmbeddedRow(null);setComment('');setFeedback('');}}>닫기</button></div>
          <textarea aria-label="검토 의견" rows={2} placeholder="이 대목에 대한 수정 의견이나 검수 메모를 입력하세요…" className="w-full rounded border border-zinc-600 bg-zinc-900 p-2 text-sm" value={comment} onChange={e=>setComment(e.target.value)} maxLength={4000}/>
          <div className="flex items-center justify-between"><span className="text-emerald-400">{feedback}</span><button type="button" className="rounded bg-sky-800 px-3 py-1.5 font-medium text-white disabled:opacity-40" disabled={!comment.trim()} onClick={()=>void saveEmbeddedComment(row.id)}>검토 의견 저장</button></div>
         </div>}
        </div>}
       </div>;
      })}
     </div>
    )}

    {(mode==='candidate'||mode==='read'||mode==='final') && (
     <div className="mx-auto max-w-[44rem] py-3">
      {mode==='final'&&finalVersion ? (
       <Body texts={finalVersion.language?finalVersion.paragraphs:finalVersion[language].paragraphs} language={language as 'ko'|'en'}/>
      ) : review.rows.map((row:any)=>{
       const isSelected=activeEmbeddedRow===row.id;
       const rowComments=(review.comments||[]).filter((c:any)=>c.item===row.id);
       return <div key={row.id} id={`${id}-${row.id}`} onClick={()=>{if(activeEmbeddedRow!==row.id){setActiveEmbeddedRow(row.id);setItem(row.id);setComment('');setFeedback('');}}} className={`cursor-text rounded-md px-2 py-2.5 transition-colors ${isSelected?'border-l-2 border-sky-600 pl-3':'hover:bg-zinc-500/[0.04]'}`}>
        <Body texts={candidateTexts(row,language)} language={language as 'ko'|'en'}/>
        {(rowComments.length>0||isSelected)&&<div className="mt-2 space-y-2 font-sans text-xs" onClick={e=>e.stopPropagation()}>
         {rowComments.map((c:any,ci:number)=><p key={ci} className="rounded border-l-2 border-amber-600/60 bg-amber-500/10 px-3 py-1.5 text-xs">✎ 메모: {c.text}</p>)}
         {isSelected&&<div className="space-y-2 rounded-lg border border-zinc-600/50 bg-zinc-900/60 p-3">
          <div className="flex items-center justify-between"><span className="font-medium text-zinc-300">구간 {row.id} 검수 메모</span><button type="button" className="rounded border border-zinc-600 px-2 py-1" onClick={()=>{setActiveEmbeddedRow(null);setComment('');setFeedback('');}}>닫기</button></div>
          <textarea aria-label="검토 의견" rows={2} placeholder="이 대목에 대한 수정 의견이나 검수 메모를 입력하세요…" className="w-full rounded border border-zinc-600 bg-zinc-900 p-2 text-sm" value={comment} onChange={e=>setComment(e.target.value)} maxLength={4000}/>
          <div className="flex items-center justify-between"><span className="text-emerald-400">{feedback}</span><button type="button" className="rounded bg-sky-800 px-3 py-1.5 font-medium text-white disabled:opacity-40" disabled={!comment.trim()} onClick={()=>void saveEmbeddedComment(row.id)}>검토 의견 저장</button></div>
         </div>}
        </div>}
       </div>;
      })}
     </div>
    )}

    {mode==='compare' && (
     <div className="space-y-5 py-2">
      <div className="flex flex-wrap items-center gap-3 font-sans text-xs">
       <select aria-label="검토 언어" className="rounded border border-zinc-600 bg-zinc-900 px-2.5 py-1.5" value={language} onChange={e=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 언어를 바꿀까요?'))changeView({lang:e.target.value});}}><option value="ko">한국어 전후 비교</option><option value="en">English 전후 비교</option></select>
       <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> 변경 구간만 보기</label>
      </div>
      {review.rows.filter((r:any)=>!only||r.changed||supplemental(r)).map((row:any)=>(
       <section id={`${id}-${row.id}`} key={row.id} data-review-row={row.id} className="space-y-3 border-t border-zinc-700/50 pt-4">
        {row.changed&&<p className="font-sans text-xs font-medium text-sky-400">{row.id} · {row.title}</p>}
        {row.changed&&<ReviewChoice key={`${id}-${row.id}-${language}`} row={row} defaultChoice={review.manifest.defaultChoice} reassessment={review.manifest.reassessment} language={language} onDirty={(dirty:boolean)=>setDirtyRows(old=>dirty?(old.includes(row.id)?old:[...old,row.id]):old.includes(row.id)?old.filter(v=>v!==row.id):old)} englishDecision={review.decisions?.choices[`en:${row.id}`]} decision={review.decisions?.choices[`${language}:${row.id}`]} disabled={savingChoice} onSave={(choice:string,texts?:string[],englishTexts?:string[])=>selectChoice(row,choice,texts,englishTexts)}/>}
        <div className="grid gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40">
         {(['before','after'] as const).map(s=><div key={s} className={s==='after'?'md:pl-10':''}><p className="mb-2 font-sans text-xs font-semibold text-zinc-400">{s==='before'?'수정 전 · 기준판':`${revision} 수정 후`}</p><Body texts={row.content[language][s]} language={language as 'ko'|'en'}/></div>)}
        </div>
       </section>
      ))}
     </div>
    )}
   </div>}
  </section>;
 }

 return <main onClickCapture={e=>{if(dirtyRows.length&&(e.target as HTMLElement).closest('a')&&!window.confirm('저장하지 않은 수정이 있습니다. 버리고 이동할까요?'))e.preventDefault();}} className={`local-review ${embedded?'embedded':''}`}>{!embedded&&<Head><title>{`${review?.manifest.title||'로컬 검토 목록'} · 작가 검토`}</title><meta name="robots" content="noindex,nofollow"/></Head>}
  <header><p><a href="/novel-local-review?id=PRO-C01-S01-D1-20261102&lang=ko&mode=d1">프롤로그 D1 수정 후 읽기 · 국문</a></p>{!review?.manifest.reassessment&&catalog.length>0&&<nav aria-label="로컬 검토판 목록" className="scene-list"><ol>{catalog.map(c=><li key={c.id} aria-current={c.id===id?'page':undefined}>{c.loaded===false?<><span>{c.scene} · {c.title} · 로컬 검토판 미적재 (누락)</span>{c.readerPath&&<> · <a href={c.readerPath}>기존 Reader·게시 이력</a></>}</>:<a href={`/novel-local-review?id=${encodeURIComponent(c.id)}&lang=${language}&mode=${mode}&side=${side}`}>{c.scene} · {c.title} · {c.id.split('-').at(-1)} · {c.finalAdoptionId?'영한 최종 채택':c.confirmedLanguages?.length?c.confirmedLanguages.join('/')+' 전문 확정':'이번 회차 미채택'}</a>}</li>)}</ol></nav>}<h1>{review?.manifest.reassessment?(mode==='d1'?'프롤로그 D1 수정 후 전문':mode==='continuous'?'프롤로그 D1 전체 이어 읽기':mode==='candidate'?'프롤로그 현재 결정본':'프롤로그 D1 별도 검토 · CURRENT_BEFORE ↔ D1'):'수정 전 · 수정 후 비교'}</h1><p>{review?.manifest.reassessment?'D1 최종 채택 0/5 · 기존 회차 채택/게시는 별도로 보존합니다.':`이번 회차 영한 최종 채택 ${catalog.filter(c=>c.finalAdoptionId).length}/52 · 과거 채택·게시 이력은 별도입니다.`}</p>{!review?.manifest.reassessment&&<FinalEditionDownloads language={language}/>}{!review?.manifest.reassessment&&<><p>이번 재검토: 국문부터 선택·수정할 수 있습니다. 미선택 구간은 수정 후를 유지합니다. 구간 선택은 영한 장면 전체 최종 채택이나 게시가 아닙니다. 아래 다운로드는 기존 수정 후판이며 저장한 선택·직접 수정은 포함하지 않습니다.</p><button onClick={downloadLocal}>로컬 수정 후판 모음 다운로드 (현재 언어)</button><p>적재된 수정 후판을 모읍니다. 미적재 장면은 본문 없이 누락으로 표시합니다. 전권 조합은 마스터 조합본에서 이용하세요.</p></>}<p>{review?.manifest.scene} · {review?.manifest.title} · {revision} / 과거 검토 상태: {decision} / 운영 기존판 유지</p>
   {review&&!review.manifest.reassessment&&review.manifest.id.startsWith('PRO-')&&<p><a href={`/novel-local-review?id=${review.manifest.id.replace(/-r\d{2}$/, '-D1-20261102')}&lang=ko&mode=d1`}>프롤로그 D1 수정 후 읽기</a></p>}
   {review?.manifest.reassessment&&<aside><p data-reading-identity><strong>{review.manifest.title} · {language==='ko'?'국문':'영문'} · {review.manifest.proposalId} · {mode==='d1'?'D1 수정 후 전체 읽기':mode==='continuous'?'D1 5장면 연속 읽기':mode==='candidate'?'현재 결정본':mode==='compare'?'수정 전후 비교':mode} · 검토본/미채택</strong></p><p role="status">D1 수정 후 읽기는 선택 여부와 무관하게 D1 전문을 표시합니다. 현재 결정본에서만 미선택 구간의 CURRENT_BEFORE를 유지합니다. 미선택은 UNDECIDED이며 명시적 유지와 다릅니다. 열람은 채택이 아닙니다. 기존 확정·게시본은 변경하지 않습니다. 운영 해설 전문은 대조했습니다. 앵커 연결 및 변경 구간 의미 대응은 검증 대기입니다.</p><p>현행 공식 구성: {review.manifest.currentOfficialCompositionId} · DB {review.manifest.officialBlockCount}블록 · 로컬 선택 기준 v{review.manifest.sourceDecisionRevision}</p>{review.manifest.checks.latestOfficialAnnotations==='TEXT_CONFLICT'&&<p role="alert">해설 문안 차이: 국문 해설 5–7의 ‘정합되면’ 뒤 쉼표. D1은 제안 그대로이며 현행 승인 해설은 보존했습니다. 최종 반영 전 확인이 필요합니다.</p>}{review.manifest.preservationNotice&&<p role="alert">{review.manifest.preservationNotice}</p>}<nav aria-label="D1 다섯 장면">{review.manifest.batch.map(c=><a key={c.id} href={sceneLink(c)}>{c.title}</a>)}</nav><nav aria-label="D1 읽기 모드"><a href={`/novel-local-review?id=${id}&lang=${language}&mode=d1`}>D1 수정 후 전체 읽기</a><a href={`/novel-local-review?id=${id}&lang=${language}&mode=compare`}>수정 전후 비교</a><a href={`/novel-local-review?id=${id}&lang=${language}&mode=candidate`}>현재 결정본 읽기</a><a href={`/novel-local-review?id=${id}&lang=${language}&mode=continuous`}>프롤로그 전체 이어 읽기</a></nav><details><summary>기존 선택과 D1 차이 · 자동 덮어쓰기 없음 ({review.manifest.conflicts.filter(c=>c.status==='REVIEW_REQUIRED').length})</summary>{review.manifest.conflicts.map((c,i)=><div key={i}><a href={differenceLink(c.current,c.language)}>차이 비교로 이동</a> <strong>{c.language.toUpperCase()} · {c.item} · {c.status==='PRESERVED'?'정확 문안 유지':'D1과 다름 · 검토 필요'}</strong><Body texts={c.current}/></div>)}</details></aside>}
   {review&&<><details><summary>고정 기준판·검토판 정보</summary><p>검토판: {review.manifest.id}</p><p>기준판: {review.manifest.baselineId}</p><p>제안문: {review.manifest.proposalId}</p><p>기준 확인: {review.manifest.baselineCheckedAt}</p></details>
   {review.baselineChanged&&<p role="alert">운영 구성에 후속 변경이 있습니다. 이 화면은 고정된 검토판을 유지합니다.</p>}
   <nav><label>언어 <select aria-label="검토 언어" value={language} onChange={e=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 언어를 바꿀까요?'))changeView({lang:e.target.value});}}><option value="ko">한국어</option><option value="en">English</option></select></label>
   <label>읽기 방식 <select aria-label="읽기 방식" value={mode} onChange={e=>{if(!dirtyRows.length||window.confirm('저장하지 않은 수정을 버리고 읽기 방식을 바꿀까요?'))changeView({mode:e.target.value});}}><option value="compare">수정 전 ↔ 수정 후</option>{review.manifest.reassessment&&<><option value="d1">D1 수정 후 전체 읽기 (미채택)</option><option value="continuous">프롤로그 D1 연속 읽기 (미채택)</option></>}<option value="read">장면 전체 읽기</option><option value="candidate">현재 결정본 · 선택·수정 반영 전체 읽기</option>{finalId&&<option value="final">저장된 확정본 읽기</option>}<option value="bilingual">고정 원문 영한 대응 (선택·직접 수정 미반영)</option><option value="correspondence">선택 후보 영한 대응</option></select></label>
   {mode!=='d1'&&mode!=='continuous'&&mode!=='compare'&&mode!=='candidate'&&mode!=='final'&&mode!=='correspondence'&&<label>판본 <select aria-label="판본" value={side} onChange={e=>changeView({side:e.target.value})}><option value="before">수정 전 · 고정 기준판</option><option value="after">{revision} 수정 후 · {decision}</option></select></label>}
   {mode==='compare'&&<label><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> 변경 구간만</label>}
   <label><input aria-label="변경 강조" type="checkbox" checked={highlight} onChange={e=>setHighlight(e.target.checked)}/> 변경 강조</label>
   </nav><nav><button onClick={()=>move(-1)} disabled={item===changes[0]?.id}>이전 변경</button><select aria-label="수정 구간" value={item} onChange={e=>go(e.target.value)}>{changes.map(c=><option key={c.id} value={c.id}>{c.id} · {supplemental(c)?"추가 수정":c.title}</option>)}</select><button onClick={()=>move(1)} disabled={item===changes.at(-1)?.id}>다음 변경</button></nav>
   {mode!=='d1'&&mode!=='continuous'&&<div className={mode==='read'||mode==='candidate'?'':'columns'}><b>{mode==='compare'?'수정 전 · 매핑 기준 원문':mode==='bilingual'?'English':mode==='candidate'?'선택·수정 반영 후보 · 최종 채택 전':side==='after'?`${revision} 수정 후 · ${decision}`:'수정 전 · 고정 기준판'}</b>{mode!=='read'&&mode!=='candidate'&&<b>{mode==='compare'?`${revision} 수정 후 · ${decision}`:'한국어'}</b>}</div>}</>}
  </header>
  {loading&&<p role="status">로그인과 검토판 접근권한을 확인하고 있습니다.</p>}
  {error&&<div role="alert">{error} <a href={login}>로그인</a></div>}
  {review&&<>
   <div id={`${id}-body-start`} />
   {mode==='continuous'?<article className="reading" data-d1-reading>{continuousLoading&&<p role="status">D1 다섯 장면 전문을 불러오는 중입니다.</p>}{continuousError&&<p role="alert">{continuousError}</p>}<p>D1 열람 전용 · 문안 선택/확정 아님</p>{continuous.map(r=><section key={r.manifest.id} data-d1-scene={r.manifest.id}><h2>{r.manifest.title}</h2><Body texts={r.rows.flatMap(row=>row.content[language].after)}/></section>)}</article>:mode==='correspondence'?<article><p role="status">현재 저장한 선택·직접 수정 후보 · 왼쪽 영문 / 오른쪽 국문 · 언어별 전문 확정 상태는 아래에 표시됩니다.</p>{review.rows.map(row=><section key={row.id}><h3>{row.id} · 후보 대응</h3><div className="columns"><div><Body texts={candidateTexts(row,'en')}/></div><div><Body texts={candidateTexts(row,'ko')}/></div></div></section>)}</article>:mode==='final'&&finalVersion?<article className="reading"><h2>{finalVersion.id} · {finalVersion.language?'언어별 전문 확정본':'영한 최종 채택본'}</h2><Body texts={finalVersion.language?finalVersion.paragraphs:finalVersion[language].paragraphs}/></article>:mode==='compare'?review.rows.filter(r=>!only||r.changed||supplemental(r)).map(row=><section id={`${id}-${row.id}`} key={row.id} data-review-row={row.id} className={highlight&&row.changed?'changed':''}>
    {row.changed&&<p className="label">{row.id} · {row.title} · {review.manifest.reassessment?'전체 문단 수':row.content.en.before.length===row.content.en.after.length?'교체':'병합'} {row.content.en.before.length}→{row.content.en.after.length}</p>}
    <>{!row.changed&&supplemental(row)&&<div><p className="label">{row.id} · 추가 수정 · 영한 공동 저장</p><div className="columns"><div className="version-column"><strong>수정 전 · 직전 문안</strong><Body texts={review.decisions?.choices[`${language}:${row.id}`]?.previousTexts||row.content[language].after}/></div><div className="version-column selected-version"><strong>수정 후 · 현재 선택 문안 ✓</strong><Body texts={candidateTexts(row,language)}/></div></div><p>현재 선택 후보에 반영되었습니다. 고정 원문은 아래에서 확인할 수 있습니다.</p></div>}{row.changed&&<ReviewChoice key={`${id}-${row.id}-${language}`} row={row} defaultChoice={review.manifest.defaultChoice} reassessment={review.manifest.reassessment} language={language} onDirty={dirty=>setDirtyRows(old=>dirty?(old.includes(row.id)?old:[...old,row.id]):old.includes(row.id)?old.filter(v=>v!==row.id):old)} englishDecision={review.decisions?.choices[`en:${row.id}`]} decision={review.decisions?.choices[`${language}:${row.id}`]} disabled={savingChoice} onSave={(choice,texts,englishTexts)=>selectChoice(row,choice,texts,englishTexts)}/>}</><details open={!(dirtyRows.includes(row.id)||review.decisions?.choices[`${language}:${row.id}`]?.choice==='custom')}><summary hidden={!row.changed&&!supplemental(row)}>고정 수정 전·후 원문 비교 (참고용 · 직접 수정 후보와 별도)</summary><div className="columns">{['before','after'].map(s=><div key={s} data-review-side={s} className={`version-column ${review.decisions?.choices[`${language}:${row.id}`]?.choice===s?'selected-version':''}`}>{row.changed&&JSON.stringify(row.content[language].before)!==JSON.stringify(row.content[language].after)&&<div className={`version-label ${s}`}><strong>{s==='before'?'수정 전':'수정 후'}</strong><span>{s==='before'?'고정 기준 원문':`${revision} 수정 제안`} · {language==='ko'?'국문':'영문'}</span>{review.decisions?.choices[`${language}:${row.id}`]?.choice===s&&<strong className="selected-badge">✓ 선택 완료</strong>}</div>}<Body texts={row.content[language][s]}/></div>)}</div></details>
   </section>):mode==='read'||mode==='candidate'||mode==='d1'?<article className="reading" data-d1-reading={mode==='d1'?id:undefined}>{review.rows.map(row=><section id={`${id}-${row.id}`} key={row.id} data-review-row={row.id} className={highlight&&row.changed?'changed':''}>{mode!=='d1'&&highlight&&row.changed&&<p className="label">{row.id} · {row.title}</p>}<Body texts={mode==='candidate'?candidateTexts(row,language):row.content[language][mode==='d1'?'after':side]}/></section>)}</article>:<article>{bilingualRows.map((pair,i)=><section id={pair.anchor?`${id}-${pair.anchor}`:undefined} key={i} data-bilingual-row={i+1} className={highlight&&pair.change?'changed':''}><div className="columns"><div><Body texts={[pair.en]}/></div><div><Body texts={[pair.ko]}/></div></div></section>)}</article>}
   {dirtyRows.length>0&&<div role="status" style={{border:"1px solid #f59e0b",padding:12}}><p>저장하지 않은 수정 내용이 있어 전문 확정을 잠시 막았습니다. 각 구간에서 수정 내용을 저장하거나 취소해 주세요. 입력만으로는 저장되지 않습니다.</p>{dirtyRows.map(key=><button key={key} onClick={()=>go(key)}>{key} 편집창으로 이동</button>)}</div>}
   {review.manifest.finalizationBlocked&&<p role="status">별도 D1 후보 선택만 저장됩니다. 최신 주석·공식 매핑 검증 전에는 전문 확정·최종 채택이 열리지 않습니다.</p>}{!review.manifest.finalizationBlocked&&review.decisions?.candidates&&<fieldset disabled={dirtyRows.length>0||savingChoice}><ReviewFinalization key={`${id}-${language}-${review.decisions.revision}`} state={review.decisions} language={language} mode={mode} onRead={()=>{setMode('candidate');document.getElementById(`${id}-body-start`)?.scrollIntoView({block:'start'});}} onCorrespondence={()=>{setMode('correspondence');document.getElementById(`${id}-body-start`)?.scrollIntoView({block:'start'});}} onAction={finalAction} onShowFinal={value=>{setFinalId(value);setMode('final');document.getElementById(`${id}-body-start`)?.scrollIntoView({block:'start'});}}/></fieldset>}
   <ReviewCommentsDownload scopeKey={id+":"+review.decisions.revision+":"+mode+":"+side+":"+finalId} disabled={savingChoice||dirtyRows.length>0||!!comment.trim()} build={async()=>{const latest=await request();if(latest.decisions.revision!==review.decisions.revision)throw Error("저장된 결정이 바뀌었습니다. 새로고침 후 다운로드하세요.");return localCommentPacket(latest,{mode,side,finalId});}}/>
   <nav aria-label="장면 이어 읽기">{adjacent(-1)&&<a href={sceneLink(adjacent(-1))}>← 이전 적재 장면: {adjacent(-1).title}</a>}{adjacent(1)&&<a href={sceneLink(adjacent(1))}>다음 적재 장면: {adjacent(1).title} →</a>}</nav><details className="comments"><summary>이 검토판에 의견 남기기 ({review.comments.length})</summary><p>{id} · {item} · 고정 기준판에 연결됩니다. 기존 운영 댓글은 변경하지 않습니다.</p><textarea aria-label="검토 의견" value={comment} onChange={e=>setComment(e.target.value)} maxLength={4000}/><button disabled={!comment.trim()} onClick={save}>검토 의견 저장</button><p role="status">{feedback}</p>{review.comments.map((c,i)=><p key={i}>{c.item} · {c.createdAt} · {c.text}</p>)}</details>
  </>}
  <style jsx>{`.local-review{background:#09090b;color:#e4e4e7;padding:16px;max-width:1600px;margin:16px auto;border:1px solid #0369a1;border-radius:12px}.local-review:not(.embedded){min-height:100vh}.scene-list ol{padding-left:24px;width:100%;font-size:13px}.scene-list li{margin:8px 0}.scene-list [aria-current=page]{font-weight:700}header{padding-bottom:12px}h1{font-size:inherit;font-weight:700}header p,summary{font-size:12px;color:#a1a1aa;margin:8px 0}details p{overflow-wrap:anywhere}nav{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}button,select{border:1px solid #3f3f46;border-radius:4px;padding:8px;background:#27272a;color:#e4e4e7;font:inherit}button:disabled{opacity:.4}.columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}.columns>div{min-width:0}.version-column{border:1px solid #52525b;border-radius:6px;padding:12px}.version-label{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;margin:-12px -12px 16px;border-bottom:2px solid #71717a;background:#27272a}.version-label strong{font-size:16px;white-space:nowrap}.version-label span{font-size:12px;color:#d4d4d8}.version-column.selected-version{border:2px solid #34d399;background:#0b2922}.selected-version .version-label{background:#123e32;border-bottom-color:#34d399}.selected-badge{color:#6ee7b7;font-size:13px!important}section{scroll-margin-top:420px;padding:16px 0;border-top:1px solid #3f3f46;line-height:1.625;overflow-wrap:anywhere}.label{font-size:12px;color:#7dd3fc;margin-bottom:8px}.changed .label{font-weight:600}.reading{max-width:800px;margin:auto}.reading section{border:0;padding:0}.comments{margin:32px 0}.comments textarea{display:block;width:100%;min-height:100px;border:1px solid #52525b;background:#27272a;color:#e4e4e7}`}</style>
  <style jsx global>{`.local-review blockquote{border:1px solid #52525b;background:#18181b;padding:14px;margin:12px 0}.local-review .katex-display{overflow-x:auto;overflow-y:hidden}.local-review a{color:#7dd3fc;text-decoration:underline}`}</style>
 </main>;
}
