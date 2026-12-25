import NovelWorkspace from '../../components/NovelPlatform/NovelWorkspace';
import {useEffect,useState} from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {ReaderSessionBoundary,ReaderAccountControls} from '../../components/NovelPlatform/ReaderSessionBoundary';
import {useNovelReaderAccount,readerMessage} from '../../components/NovelPlatform/useNovelReaderAccount';
import {BilingualBlockText} from '../../components/NovelPlatform/NovelBilingualReader';
import {isDeviceExcludedFromAnalytics,setDeviceExcludedFromAnalytics} from '../../lib/novel-reader/anonVisit';

const ACT_BUTTONS: Array<[string,string]> = [
 ['PRO','프롤로그'],
 ['A0','제0막 전체'],
 ['A1','제1막'],
 ['A2','제2막'],
 ['A3','제3막'],
 ['A4','제4막'],
 ['EPI','에필로그'],
];

function ReaderAccess(){return <ReaderSessionBoundary><AccessPanel/></ReaderSessionBoundary>;}

function AccessPanel(){
 const account=useNovelReaderAccount();
 const [data,setData]=useState<any>(null),
  [selected,setSelected]=useState<string[]>([]),
  [email,setEmail]=useState(''),
  [status,setStatus]=useState(''),
  [busy,setBusy]=useState(false),
  [texts,setTexts]=useState({en:'',ko:''}),
  [label,setLabel]=useState(''),
  [confirmed,setConfirmed]=useState(false),
  [capture,setCapture]=useState<any>(null);

 // Invite creation states
 const [inviteEmail,setInviteEmail]=useState(''),
  [inviteNote,setInviteNote]=useState(''),
  [inviteLangMode,setInviteLangMode]=useState<'en'|'ko'|'both'>('en'),
  [inviteDays,setInviteDays]=useState<number>(14),
  [inviteMailLang,setInviteMailLang]=useState<'en'|'ko'>('en'),
  [lastInvite,setLastInvite]=useState<any>(null),
  [copiedField,setCopiedField]=useState('');

 // Batch edition JSON upload state
 const [batchItems,setBatchItems]=useState<any[]|null>(null),
  [batchLabel,setBatchLabel]=useState(''),
  [batchConfirmed,setBatchConfirmed]=useState(false),
  [visitStats,setVisitStats]=useState<any>(null),
  [visitBusy,setVisitBusy]=useState(false),
  [visitError,setVisitError]=useState(''),
  [deviceExcluded,setDeviceExcluded]=useState(false);

 useEffect(()=>{
  setDeviceExcluded(isDeviceExcludedFromAnalytics());
 },[]);

 const toggleDeviceExcluded=()=>{
  const next=!deviceExcluded;
  setDeviceExcludedFromAnalytics(next);
  setDeviceExcluded(next);
 };

 useEffect(()=>{setTexts({en:'',ko:''});setLabel('');setConfirmed(false);},[selected.join('|')]);

 useEffect(()=>{
  if(inviteLangMode==='en')setInviteMailLang('en');
  else if(inviteLangMode==='ko')setInviteMailLang('ko');
 },[inviteLangMode]);

 async function request(query='',body?:any){
  const r=await fetch('/api/novel-reader'+query,{
   method:body?'POST':'GET',
   headers:{Authorization:'Bearer '+account.token,...(body?{'Content-Type':'application/json'}:{})},
   ...(body?{body:JSON.stringify(body)}:{}),
   cache:'no-store',
  });
  const value=await r.json();
  if(!r.ok)throw Error(readerMessage(value.error)+' ('+value.error+')');
  return value;
 }

 async function loadVisitStats(){
  if(!account.token)return;
  setVisitBusy(true);setVisitError('');
  try{
   const r=await fetch('/api/novel-visit',{
    method:'GET',
    headers:{Authorization:'Bearer '+account.token},
    cache:'no-store',
   });
   const val=await r.json();
   if(!r.ok)throw Error(val?.error||'STATS_UNAVAILABLE');
   setVisitStats(val);
  }catch(e:any){
   setVisitError(e instanceof Error?e.message:'방문자 통계 조회 실패');
  }finally{
   setVisitBusy(false);
  }
 }

 useEffect(()=>{
  let active=true;setData(null);setVisitStats(null);
  if(!account.ready||!account.token)return;
  request('?admin=1').then(d=>{
   if(active){
    setData(d);
    const proIds=(d?.index?.scenes||[]).filter((s:any)=>s.act==='PRO').map((s:any)=>s.id);
    if(proIds.length)setSelected(proIds);
   }
  }).catch(e=>{if(active)setStatus(e.message);});
  void loadVisitStats();
  return()=>{active=false;};
 },[account.ready,account.token,account.epoch]);

 async function save(action:string,extra:any={}){
  if(!data||busy)return;
  setBusy(true);setStatus('처리 중…');
  try{
   const value=await request('',{action,revision:data.state.revision,sceneIds:selected,...extra});
   setData(value);
   if(action==='create-invite'&&value.createdInvite){
    setLastInvite({invite:value.createdInvite,delivery:value.emailDelivery});
    setStatus(
     value.emailDelivery?.sent
      ? `✓ 초대 링크 생성 및 자동 이메일 발송 완료 (${value.createdInvite.recipientEmail})`
      : `✓ 초대 링크가 생성되었습니다. 아래 버튼으로 링크를 복사하거나 메일창을 바로 여세요.`
    );
   }else if(action==='revoke-invite'){
    setStatus('✓ 선택한 초대 링크를 즉시 차단(회수)했습니다.');
   }else{
    setStatus('✓ 저장 완료');
   }
   if(action==='release'){setTexts({en:'',ko:''});setLabel('');setConfirmed(false);}
   if(action==='release-batch'){setBatchItems(null);setBatchLabel('');setBatchConfirmed(false);}
   if(action==='release-front-matter')setCapture(null);
  }catch(e){
   setStatus(e instanceof Error?e.message:'처리 실패');
  }finally{setBusy(false);}
 }

 async function copyText(key:string,value:string){
  try{
   await navigator.clipboard.writeText(value);
   setCopiedField(key);
   setTimeout(()=>setCopiedField(c=>c===key?'':c),2200);
  }catch{
   setStatus('클립보드 복사에 실패했습니다. 직접 선택해 복사해 주세요.');
  }
 }

 async function syncBundledServerEdition(){
  if(!data||busy)return;
  setBusy(true);
  try{
   let offset=0;
   const limit=13;
   const totalScenes=(data?.index?.scenes||[]).length||68;
   let latestResp=data;
   while(true){
    setStatus(`서버 내장 최신판(rev 115) 전권 동기화 중… (${Math.min(offset+limit,totalScenes)} / ${totalScenes}장면)`);
    latestResp=await request('',{action:'sync-bundled-packet',offset,limit,label:'REV115-SYNC'});
    if(latestResp.syncProgress?.done)break;
    offset=latestResp.syncProgress?.processed||(offset+limit);
   }
   setData(latestResp);
   setStatus(`✓ 프롤로그~에필로그 전권 ${totalScenes}개 장면의 독자 제공본 등록이 완료되었습니다.`);
  }catch(e){
   setStatus(e instanceof Error?e.message:'전권 동기화 실패');
  }finally{
   setBusy(false);
  }
 }

 async function saveBatchRelease(){
  if(!data||busy||!batchItems?.length||!batchConfirmed||!batchLabel.trim())return;
  setBusy(true);
  try{
   const CHUNK_SIZE=10;
   let currentRev=data.state.revision;
   let latestResp=data;
   for(let offset=0;offset<batchItems.length;offset+=CHUNK_SIZE){
    const slice=batchItems.slice(offset,offset+CHUNK_SIZE);
    setStatus(`일괄 제공본 업로드 중… (${Math.min(offset+slice.length,batchItems.length)} / ${batchItems.length}장면)`);
    latestResp=await request('',{
     action:'release-batch',
     revision:currentRev,
     sceneIds:slice.map((x:any)=>x.sceneId),
     items:slice,
     label:batchLabel.trim(),
     confirmFinalReaderEdition:true,
    });
    currentRev=latestResp.state.revision;
   }
   setData(latestResp);
   setBatchItems(null);
   setBatchLabel('');
   setBatchConfirmed(false);
   setStatus(`✓ 총 ${batchItems.length}개 장면의 독자 제공본 등록이 완료되었습니다.`);
  }catch(e){
   setStatus(e instanceof Error?e.message:'일괄 등록 실패');
  }finally{
   setBusy(false);
  }
 }

 async function markManualMailSent(inviteId:string,mode:string){
  try{
   const value=await request('',{action:'mark-invite-sent',inviteId,mode});
   setData(value);
  }catch{}
 }

 async function prepareCapture(){
  setBusy(true);setStatus('현재 사이트의 프롤로그·제0막 영한 본문을 확인합니다…');
  try{setCapture(await request('?captureFrontMatter=1'));setStatus('13장면 영한 제공본 확인 완료 · 아직 공개 전');}
  catch(e){setStatus(e instanceof Error?e.message:'조회 실패');}
  finally{setBusy(false);}
 }

 const scenes=data?.index?.scenes||[];
 const chosen=scenes.find((s:any)=>s.id===selected[0]);
 const unreadySelected=scenes.filter((s:any)=>selected.includes(s.id)&&!s.ready);
 const invites=data?.invites||[];

 const toggleAct=(act:string)=>{
  const actIds=scenes.filter((s:any)=>s.act===act).map((s:any)=>s.id);
  const allIn=actIds.every((id:string)=>selected.includes(id));
  setSelected(prev=>allIn?prev.filter(id=>!actIds.includes(id)):[...new Set([...prev,...actIds])]);
 };

 return (
  <main className="min-h-screen bg-zinc-950 text-stone-200">
   <Head><title>독자 열람·비공개 초대 관리 · The Resonance of Space</title></Head>
   <ReaderAccountControls/>
   <div className="max-w-6xl mx-auto px-5 py-10">
    <nav className="flex flex-wrap items-center gap-4 mb-8 text-sm">
     <Link className="underline" href="/novel">소설 서재 홈</Link>
     <Link className="rounded-lg bg-sky-500/20 border border-sky-400/50 px-3.5 py-1.5 font-semibold text-sky-200 hover:bg-sky-500/30" href="/read/quantum-vibration-novel?lang=both&scene=PRO-C01-S01">영한 비교로 읽기 (독자 서재) ⇄</Link>
     <Link className="rounded-lg bg-amber-500/20 border border-amber-400/50 px-3.5 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/30" href="/novel/quantum-vibration-novel?compare=b48a4f04#scene-b48a4f04">작가 작업실 · 영한 대역 검수 ↗</Link>
     <Link className="rounded-lg bg-indigo-500/20 border border-indigo-400/50 px-3.5 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/30" href="/novel/quantum-vibration-novel?tab=queries">✉️ 에이전트 쿼리 (출판 브로커) ↗</Link>
     <Link className="underline" href="/novel/studio">작업실 목록</Link>
     <Link className="underline" href="/read/quantum-vibration-novel">독자 리더 화면 열기 ↗</Link>
    </nav>

    <h1 className="text-3xl font-semibold mb-3">독자 제공본 · 비공개 초대 관리</h1>
    <p className="leading-7 text-stone-400 mb-6 text-sm">
     특정 독자(에이전트·편집자·베타리더)에게 <strong>허용 언어(영문만 / 국문만 / 영·한 모두)</strong>, <strong>허용 구간(프롤로그만 등)</strong>, <strong>유효기간</strong>이 지정된 무가입 열람 초대 링크를 생성·발송하고 언제든 즉시 회수할 수 있습니다.
    </p>

    {status&&<p role="status" className="my-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">{status}</p>}

    {data&&(
     <>
      <section className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 text-sm">
       <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
         <h2 className="text-lg font-semibold text-stone-100">📊 비로그인 방문자 현황</h2>
         <p className="text-xs text-stone-400 mt-0.5">
          로그인 세션 · 매직링크 초대 · 봇/크롤러 · localhost 제외 · 동일 방문자·페이지 30분 중복 방지 · IP/개인정보 미저장
         </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
         <button
          type="button"
          onClick={toggleDeviceExcluded}
          className={
           deviceExcluded
            ? 'rounded border border-emerald-400/60 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30'
            : 'rounded border border-zinc-600 bg-zinc-950 px-3 py-1.5 text-xs text-stone-200 hover:bg-zinc-800'
          }
         >
          {deviceExcluded?'✓ 이 기기 제외됨':'이 기기 방문 제외'}
         </button>
         <button
          type="button"
          disabled={visitBusy}
          onClick={()=>void loadVisitStats()}
          className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs hover:bg-zinc-800 disabled:opacity-40"
         >
          {visitBusy?'집계 중…':'새로고침'}
         </button>
        </div>
       </div>
       {visitError&&<p className="text-xs text-rose-300 mb-3">통계 불러오기 실패: {visitError}</p>}
       {visitStats?(
        <div className="space-y-4">
         <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3.5">
           <div className="text-xs text-emerald-200/80">오늘 고유 방문자</div>
           <div className="text-2xl font-bold text-emerald-100 mt-1">{Number(visitStats.todayUnique||0).toLocaleString()}명</div>
           <div className="text-[11px] text-stone-400 mt-0.5">열람 {Number(visitStats.todayViews||0).toLocaleString()}회 ({visitStats.asOfDay})</div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5">
           <div className="text-xs text-stone-400">최근 7일 고유 방문자</div>
           <div className="text-2xl font-bold text-stone-100 mt-1">{Number(visitStats.last7dUnique||0).toLocaleString()}명</div>
           <div className="text-[11px] text-stone-400 mt-0.5">열람 {Number(visitStats.last7dViews||0).toLocaleString()}회</div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5">
           <div className="text-xs text-stone-400">누적 고유 방문자</div>
           <div className="text-2xl font-bold text-stone-100 mt-1">{Number(visitStats.totalUnique||0).toLocaleString()}명</div>
           <div className="text-[11px] text-stone-400 mt-0.5">전체 기간 (익명 해시 기준)</div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5">
           <div className="text-xs text-stone-400">누적 총 열람</div>
           <div className="text-2xl font-bold text-stone-100 mt-1">{Number(visitStats.totalViews||0).toLocaleString()}회</div>
           <div className="text-[11px] text-stone-400 mt-0.5">홈 + 리더 + 장면</div>
          </div>
         </div>
         {Number(visitStats.totalViews||0)===0?(
          <p className="text-xs text-stone-400 rounded-lg border border-dashed border-zinc-800 px-4 py-3">
           아직 집계된 비로그인 방문 기록이 없습니다. 외부 독자가 사이트에 접속하면 자동으로 표시됩니다.
          </p>
         ):(
          <div className="grid md:grid-cols-3 gap-4 text-xs">
           <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="font-semibold text-stone-200 mb-2">유입 경로 TOP</div>
            <ul className="space-y-1.5">
             {(visitStats.topSources||[]).map((s:any)=>(
              <li key={s.source} className="flex items-center justify-between gap-2 text-stone-300">
               <span className="truncate font-mono">{s.source==='direct'?'직접 접속 (direct)':s.source}</span>
               <span className="text-stone-400 whitespace-nowrap">{s.unique}명 · {s.views}회</span>
              </li>
             ))}
            </ul>
           </div>
           <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="font-semibold text-stone-200 mb-2">인기 공개 장면</div>
            {(visitStats.topScenes||[]).length===0?(
             <p className="text-stone-500">장면 열람 기록 없음</p>
            ):(
             <ul className="space-y-1.5">
              {(visitStats.topScenes||[]).map((sc:any)=>(
               <li key={sc.sceneId} className="flex items-center justify-between gap-2 text-stone-300">
                <span className="font-mono">{sc.sceneId}</span>
                <span className="text-stone-400 whitespace-nowrap">{sc.unique}명 · {sc.views}회</span>
               </li>
              ))}
             </ul>
            )}
           </div>
           <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="font-semibold text-stone-200 mb-2">최근 14일 추이</div>
            <ul className="space-y-1.5">
             {(visitStats.byDay||[]).map((d:any)=>{
              const maxViews=Math.max(1,...(visitStats.byDay||[]).map((x:any)=>Number(x.views||0)));
              const pct=Math.max(4,Math.round((Number(d.views||0)/maxViews)*100));
              return(
               <li key={d.day} className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-stone-400 w-20 shrink-0">{String(d.day).slice(5)}</span>
                <span className="flex-1 h-2 rounded bg-zinc-800 overflow-hidden"><span className="block h-full bg-emerald-400/80" style={{width:pct+'%'}}/></span>
                <span className="text-stone-300 whitespace-nowrap w-20 text-right">{d.unique}명/{d.views}</span>
               </li>
              );
             })}
            </ul>
           </div>
          </div>
         )}
        </div>
       ):(
        !visitError&&<p className="text-xs text-stone-500">방문자 통계를 불러오는 중…</p>
       )}
      </section>
      {scenes.some((s:any)=>!s.ready)&&(
       <section className="mb-6 rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div>
         <strong className="block text-emerald-200 font-semibold">
          미등록 제공본 {scenes.filter((s:any)=>!s.ready).length}개 장면이 있습니다 (제1막~에필로그)
         </strong>
         <p className="text-xs text-stone-300 mt-1">
          아이폰·모바일에서도 파일 업로드 없이 버튼 한 번으로 최신 검수판(DE-AI-R01, 전 {scenes.length}장면)을 실서버 DB에 즉시 등록할 수 있습니다. (제1막~에필로그 및 교차 장면은 비공개·작가/초대 전용으로 안전하게 유지됩니다.)
         </p>
        </div>
        <button
         type="button"
         disabled={busy}
         onClick={()=>void syncBundledServerEdition()}
         className="rounded-lg bg-emerald-400 text-zinc-950 font-bold px-4 py-2.5 min-h-[42px] hover:bg-emerald-300 disabled:opacity-40"
        >
         {busy?'동기화 중…':`⚡ 전권 ${scenes.length}장면 원터치 등록`}
        </button>
       </section>
      )}
      <div className="grid lg:grid-cols-[1.05fr_1.15fr] gap-8 items-start">
       {/* Left Column: Scene Selection */}
       <section className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
         <h2 className="text-xl font-medium">1. 대상 구간·장면 선택</h2>
         <span className="text-xs rounded-full bg-amber-400/20 text-amber-200 px-3 py-1 font-medium">
          선택됨: {selected.length} / {scenes.length}장면
         </span>
        </div>
        <p className="text-xs text-stone-400 mb-4">막(Act) 버튼을 누르면 해당 막 전체가 선택·해제됩니다.</p>

        <div className="flex flex-wrap gap-2 mb-3 text-xs">
         <button type="button" className="border border-amber-400/60 text-amber-200 rounded px-3 py-1.5 hover:bg-amber-400/10" disabled={busy} onClick={()=>setSelected(scenes.filter((s:any)=>s.act==='PRO').map((s:any)=>s.id))}>
          프롤로그만 (5)
         </button>
         <button type="button" className="border border-zinc-600 rounded px-3 py-1.5 hover:bg-zinc-800" disabled={busy} onClick={()=>setSelected(scenes.filter((s:any)=>s.policy==='public').map((s:any)=>s.id))}>
          공개 구간 전체 ({scenes.filter((s:any)=>s.policy==='public').length})
         </button>
         <button type="button" className="border border-zinc-600 rounded px-3 py-1.5 hover:bg-zinc-800" disabled={busy} onClick={()=>setSelected(scenes.filter((s:any)=>s.ready).map((s:any)=>s.id))}>
          제공본 등록 장면 전체 ({scenes.filter((s:any)=>s.ready).length})
         </button>
         <button type="button" className="border border-zinc-600 rounded px-3 py-1.5 hover:bg-zinc-800" disabled={busy} onClick={()=>setSelected(scenes.map((s:any)=>s.id))}>
          전권 선택 ({scenes.length})
         </button>
         <button type="button" className="underline px-2 py-1.5 text-stone-400 hover:text-white" disabled={busy} onClick={()=>setSelected([])}>
          선택 해제
         </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-zinc-800 text-xs">
         {ACT_BUTTONS.map(([act,name])=>{
          const actIds=scenes.filter((s:any)=>s.act===act).map((s:any)=>s.id);
          const active=actIds.length>0&&actIds.every((id:string)=>selected.includes(id));
          return (
           <button key={act} type="button" disabled={busy} onClick={()=>toggleAct(act)} className={'rounded px-2.5 py-1.5 border '+(active?'border-sky-400 bg-sky-500/20 text-sky-200':'border-zinc-700 text-stone-300 hover:bg-zinc-800')}>
            {active?'✓ ':''}{name} ({actIds.length})
           </button>
          );
         })}
        </div>

        <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
         {scenes.map((s:any)=>(
          <label key={s.id} className={'flex gap-3 border rounded p-3 cursor-pointer text-sm '+(selected.includes(s.id)?'border-amber-500/50 bg-amber-500/5':'border-zinc-800 hover:border-zinc-700')}>
           <input type="checkbox" checked={selected.includes(s.id)} disabled={busy} onChange={e=>{setSelected(ids=>e.target.checked?[...ids,s.id]:ids.filter(id=>id!==s.id));setConfirmed(false);}}/>
           <span className="flex-1 min-w-0">
            <span className="font-mono text-xs text-stone-400 mr-2">{s.id}</span>
            <span className="font-medium">{s.title.ko}</span>
            <span className="text-xs text-stone-400 ml-1.5">/ {s.title.en}</span>
            <span className="block text-xs mt-1">
             <span className={s.ready?'text-emerald-400':'text-amber-400'}>{s.ready?'● 제공본 준비됨':'○ 제공본 미등록'}</span>
             <span className="text-stone-500"> · 기본 정책: {s.policy==='public'?'누구나 읽기':'제한됨(초대/권한 전용)'}</span>
            </span>
           </span>
          </label>
         ))}
        </div>
       </section>

       {/* Right Column: Invite Studio + Policies + Edition Uploader */}
       <div className="space-y-6">
        {/* Primary Feature: Scoped Time-Limited Magic Link Invite */}
        <section className="border-2 border-amber-500/50 bg-zinc-900/70 rounded-xl p-5 space-y-4">
         <div>
          <span className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">Private Preview Invitation</span>
          <h2 className="text-xl font-semibold mt-0.5">2. 조건부 초대 링크 생성 · 이메일 발송</h2>
          <p className="text-xs text-stone-400 mt-1">
           왼쪽에서 선택한 <strong>{selected.length}개 장면</strong>에 대해 무가입 매직 링크를 발급합니다. 만료 후 또는 회수 즉시 접근이 차단됩니다.
          </p>
         </div>

         {unreadySelected.length>0&&(
          <div className="rounded-lg border border-amber-600/50 bg-amber-950/40 p-3 text-xs text-amber-200">
           ⚠ 선택한 장면 중 <strong>{unreadySelected.length}개 장면</strong>({unreadySelected.slice(0,3).map((s:any)=>s.id).join(', ')}{unreadySelected.length>3?' 외':''})은 아직 독자 제공본이 등록되지 않았습니다. 아래 4번 패널에서 제공본을 먼저 등록하거나 등록된 장면(예: 프롤로그·제0막)을 선택해 주세요.
          </div>
         )}

         <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <label className="block sm:col-span-2">
           <span className="text-xs text-stone-300">수신자 이메일 *</span>
           <input type="email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="editor@agency.com" className="mt-1 block w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm"/>
          </label>

          <label className="block sm:col-span-2">
           <span className="text-xs text-stone-300">안내 메모 (선택 · 초대 화면 및 메일에 표시)</span>
           <input type="text" value={inviteNote} onChange={e=>setInviteNote(e.target.value)} maxLength={200} placeholder="예: English Prologue Preview for Literary Agency" className="mt-1 block w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm"/>
          </label>

          <label className="block">
           <span className="text-xs text-stone-300">오픈할 언어 선택 *</span>
           <select value={inviteLangMode} onChange={e=>setInviteLangMode(e.target.value as any)} className="mt-1 block w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm">
            <option value="en">English 전용 (영문만 오픈)</option>
            <option value="ko">한국어 전용 (국문만 오픈)</option>
            <option value="both">한국어 + English 모두 오픈</option>
           </select>
          </label>

          <label className="block">
           <span className="text-xs text-stone-300">열람 유효기간 *</span>
           <select value={String(inviteDays)} onChange={e=>setInviteDays(Number(e.target.value))} className="mt-1 block w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm">
            <option value="3">3일 동안 열람 가능</option>
            <option value="7">7일 동안 열람 가능</option>
            <option value="14">14일 동안 열람 가능</option>
            <option value="30">30일 동안 열람 가능</option>
            <option value="90">90일 동안 열람 가능</option>
           </select>
          </label>

          <label className="block sm:col-span-2">
           <span className="text-xs text-stone-300">초대 이메일 안내문 언어</span>
           <div className="flex gap-4 mt-1.5 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
             <input type="radio" name="mailLang" checked={inviteMailLang==='en'} onChange={()=>setInviteMailLang('en')}/>
             <span>English 초대장</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
             <input type="radio" name="mailLang" checked={inviteMailLang==='ko'} onChange={()=>setInviteMailLang('ko')}/>
             <span>한국어 초대장</span>
            </label>
           </div>
          </label>
         </div>

         <button
          type="button"
          disabled={busy||!selected.length||!inviteEmail.trim()}
          onClick={()=>void save('create-invite',{
           email:inviteEmail.trim(),
           note:inviteNote.trim(),
           languages:inviteLangMode==='both'?['ko','en']:[inviteLangMode],
           durationDays:inviteDays,
           mailLanguage:inviteMailLang,
           sendEmail:true,
          })}
          className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold rounded-lg px-4 py-3 text-sm disabled:opacity-40"
         >
          초대 링크 발급 {data.capabilities?.autoEmailConfigured?'및 자동 이메일 발송':'및 발송용 메일 생성'} ({selected.length}장면 · {inviteLangMode==='en'?'EN 전용':inviteLangMode==='ko'?'KO 전용':'영·한'} · {inviteDays}일)
         </button>

         {lastInvite?.invite&&(
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-3 text-xs">
           <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-emerald-300">
             ✓ 발급 완료: {lastInvite.invite.recipientEmail} ({lastInvite.invite.emailDraft.langLabel} · {lastInvite.invite.emailDraft.scopeText})
            </span>
            <span className="text-stone-400">만료: {lastInvite.invite.emailDraft.expiryDateStr}</span>
           </div>

           <div className="bg-zinc-950 border border-zinc-800 rounded p-2.5 font-mono text-[11px] break-all text-stone-200">
            {lastInvite.invite.inviteUrl}
           </div>

           <div className="flex flex-wrap gap-2">
            <button type="button" onClick={()=>void copyText('url',lastInvite.invite.inviteUrl)} className="rounded bg-emerald-500 text-zinc-950 font-semibold px-3 py-2 hover:bg-emerald-400">
             {copiedField==='url'?'✓ 링크 복사됨!':'초대 링크 복사'}
            </button>
            <a
             href={lastInvite.invite.emailDraft.gmailHref}
             target="_blank"
             rel="noreferrer"
             onClick={()=>void markManualMailSent(lastInvite.invite.id,'gmail-web')}
             className="rounded border border-sky-400/60 bg-sky-500/10 text-sky-200 font-medium px-3 py-2 hover:bg-sky-500/20"
            >
             Gmail 웹으로 메일 발송 ↗
            </a>
            <a
             href={lastInvite.invite.emailDraft.mailtoHref}
             onClick={()=>void markManualMailSent(lastInvite.invite.id,'mailto-app')}
             className="rounded border border-zinc-600 px-3 py-2 hover:bg-zinc-800"
            >
             기본 메일 앱으로 열기 ↗
            </a>
            <button type="button" onClick={()=>void copyText('mail',`Subject: ${lastInvite.invite.emailDraft.subject}\n\n${lastInvite.invite.emailDraft.text}`)} className="rounded border border-zinc-700 px-3 py-2 hover:bg-zinc-800">
             {copiedField==='mail'?'✓ 메일 전문 복사됨!':'메일 제목+본문 복사'}
            </button>
           </div>
          </div>
         )}
        </section>

        {/* Active & Historical Invites Ledger */}
        <section className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5 space-y-3">
         <h2 className="text-lg font-medium">발급된 초대 현황 · 열람 기록 ({invites.length}건)</h2>
         {invites.length===0 ? (
          <p className="text-xs text-stone-400">아직 발급된 비공개 초대 링크가 없습니다.</p>
         ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 text-xs">
           {invites.map((inv:any)=>{
            const revoked=Boolean(inv.revokedAt);
            const expired=!revoked&&new Date(inv.expiresAt).getTime()<=Date.now();
            return (
             <div key={inv.id} className="border border-zinc-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 bg-zinc-950/60">
              <div className="space-y-1 min-w-0">
               <div className="flex flex-wrap items-center gap-2">
                <span className={'px-2 py-0.5 rounded font-medium text-[11px] '+(revoked?'bg-rose-500/20 text-rose-300':expired?'bg-zinc-700 text-zinc-300':'bg-emerald-500/20 text-emerald-300')}>
                 {revoked?'차단됨':expired?'만료됨':'열람 유효'}
                </span>
                <span className="font-semibold text-stone-200">{inv.recipientEmail}</span>
                <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px]">
                 {(inv.languages||[]).map((l:string)=>l.toUpperCase()).join('+')} · {(inv.sceneIds||[]).length}장면
                </span>
               </div>
               {inv.recipientNote&&<p className="text-stone-400">메모: {inv.recipientNote}</p>}
               <p className="text-stone-500">
                만료: {new Date(inv.expiresAt).toISOString().slice(0,10)} · 열람 {inv.openCount||0}회
                {inv.lastOpenedAt?` (최근: ${new Date(inv.lastOpenedAt).toISOString().slice(0,16).replace('T',' ')})`:''}
                {inv.emailSentAt?` · 메일발송(${inv.emailDeliveryMode})`:''}
               </p>
              </div>
              {!revoked&&!expired&&(
               <button
                type="button"
                disabled={busy}
                onClick={()=>{if(window.confirm(`${inv.recipientEmail} 독자의 초대 링크를 즉시 차단(회수)하시겠습니까?`))void save('revoke-invite',{inviteId:inv.id});}}
                className="border border-rose-500/50 text-rose-300 hover:bg-rose-500/10 rounded px-3 py-1.5"
               >
                즉시 차단
               </button>
              )}
             </div>
            );
           })}
          </div>
         )}
        </section>

        {/* Global Scene Public/Restricted Policy */}
        <section className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5">
         <h2 className="text-lg font-medium mb-2">3. 기본 사이트 공개 정책 · {selected.length}장면 선택</h2>
         <p className="text-xs text-stone-400 mb-3">
          초대 링크 없이 사이트에 그냥 방문한 일반 방문자에게 선택한 장면을 열어 둘지 설정합니다. (‘초대/권한 전용’으로 두어도 유효한 초대 링크를 받은 독자는 정상 열람할 수 있습니다.)
         </p>
         <div className="flex gap-3 flex-wrap text-xs">
          <button disabled={busy||!selected.length} className="border border-zinc-600 rounded px-3.5 py-2.5 hover:bg-zinc-800 disabled:opacity-40" onClick={()=>{if(window.confirm('선택한 장면의 제공본을 초대 없이 누구나 읽도록 설정하겠습니까?'))void save('policy',{policy:'public'});}}>
           누구나 읽기 (전체 공개)
          </button>
          <button disabled={busy||!selected.length} className="border border-zinc-600 rounded px-3.5 py-2.5 hover:bg-zinc-800 disabled:opacity-40" onClick={()=>void save('policy',{policy:'restricted'})}>
           초대 링크 · 권한 부여 독자만 읽기 (비공개)
          </button>
         </div>
        </section>

        {/* Edition Designation (Single TXT + Batch JSON) */}
        <section className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5 space-y-5">
         <div>
          <h2 className="text-lg font-medium mb-1">4. 장면의 독자 제공본 지정 (단일 TXT / 일괄 JSON)</h2>
          <p className="text-xs text-stone-400">검수를 마친 영·한 원고를 온라인 독자 서재 제공본으로 등록합니다.</p>
         </div>

         {/* Single-scene TXT uploader */}
         <div className="border-t border-zinc-800 pt-4">
          <h3 className="text-sm font-medium mb-2">개별 장면 TXT 등록 · {selected.length===1?`${chosen?.id} (${chosen?.title.ko})`:'왼쪽에서 장면 1개를 선택하세요'}</h3>
          <fieldset key={selected.join('|')} disabled={busy||selected.length!==1} className="disabled:opacity-40 space-y-3 text-xs">
           <label className="block">제공본 이름<input className="block w-full bg-zinc-950 border border-zinc-700 rounded p-2 mt-1" value={label} onChange={e=>setLabel(e.target.value)} placeholder="예: DE-AI-R01 작가 검수판" maxLength={150}/></label>
           {(['ko','en'] as const).map(l=>(
            <label className="block" key={l}>
             {l==='ko'?'한국어':'English'} 전문 TXT
             <input className="block mt-1 w-full" type="file" accept=".txt,text/plain" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>500000){setStatus('파일 크기는 500KB 이하여야 합니다.');return;}const value=await file.text();setTexts(t=>({...t,[l]:value}));setConfirmed(false);}}/>
            </label>
           ))}
           {texts.ko&&texts.en&&(
            <details><summary className="cursor-pointer underline">업로드한 영한 전문 미리보기</summary><div className="space-y-6 mt-3"><BilingualBlockText body={texts.ko}/><BilingualBlockText body={texts.en}/></div></details>
           )}
           <label className="flex gap-2 items-center"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>이 영한 전문을 해당 장면의 독자 제공본으로 확인했습니다.</span></label>
           <button className="bg-amber-400 text-zinc-950 font-semibold rounded px-4 py-2.5 disabled:opacity-40" disabled={!confirmed||!texts.en||!texts.ko||!label.trim()} onClick={()=>{if(window.confirm('이 영한 전문을 선택 장면의 독자 제공본으로 지정하겠습니까?'))void save('release',{texts,label,confirmFinalReaderEdition:confirmed});}}>
            단일 장면 제공본 저장
           </button>
          </fieldset>
         </div>

         {/* Multi-scene Batch JSON uploader */}
         <div className="border-t border-zinc-800 pt-4 space-y-3 text-xs">
          <h3 className="text-sm font-medium">다중 장면 일괄 패킷(JSON) 등록</h3>
          <p className="text-stone-400"><code>{`[{"sceneId":"A1-C01-S01","texts":{"ko":"...","en":"..."}}]`}</code> 형식의 일괄 제공본 JSON 파일로 여러 장면을 한 번에 등록합니다.</p>
          <input type="file" accept=".json,application/json" disabled={busy} onChange={async e=>{
           const file=e.target.files?.[0];if(!file)return;
           try{
            const parsed=JSON.parse(await file.text());
            const arr=Array.isArray(parsed)?parsed:Array.isArray(parsed?.items)?parsed.items:null;
            if(!arr||!arr.length)throw Error('유효한 장면 배열이 없습니다.');
            setBatchItems(arr);
            setSelected(arr.map((x:any)=>x.sceneId));
            setBatchLabel(prev=>prev.trim()||file.name.replace(/\.json$/i,''));
            setBatchConfirmed(false);
            setStatus(`일괄 패킷 ${arr.length}개 장면 로드됨 — 확인 후 저장을 누르세요.`);
           }catch(err:any){setStatus('JSON 파싱 실패: '+err.message);}
          }}/>
          {batchItems&&(
           <div className="space-y-2 border border-zinc-700 rounded p-3 bg-zinc-950">
            <p className="text-amber-200">로드된 장면: {batchItems.length}개 ({batchItems.slice(0,4).map(x=>x.sceneId).join(', ')}{batchItems.length>4?' 외':''})</p>
            <label className="block">일괄 제공본 이름<input className="block w-full bg-zinc-900 border border-zinc-700 rounded p-2 mt-1" value={batchLabel} onChange={e=>setBatchLabel(e.target.value)} placeholder="예: DE-AI-R01 제1권 일괄 등록" maxLength={150}/></label>
            <label className="flex gap-2 items-center"><input type="checkbox" checked={batchConfirmed} onChange={e=>setBatchConfirmed(e.target.checked)}/><span>로드된 {batchItems.length}개 장면의 영한 전문을 독자 제공본으로 확인했습니다.</span></label>
            <button type="button" disabled={busy||!batchConfirmed||!batchLabel.trim()} onClick={()=>void saveBatchRelease()} className="bg-amber-400 text-zinc-950 font-semibold rounded px-4 py-2 disabled:opacity-40">
             {batchItems.length}개 장면 일괄 제공본 저장
            </button>
           </div>
          )}
          <button disabled={busy||!selected.length} className="underline text-stone-400 hover:text-rose-300 disabled:opacity-40 block pt-2" onClick={()=>{if(window.confirm('선택한 장면의 독자 제공을 중단하겠습니까?'))void save('withdraw');}}>
           선택한 {selected.length}개 장면 제공 중단
          </button>
         </div>
        </section>

        {/* Legacy Account-based Grant */}
        <details className="border border-zinc-800 bg-zinc-900/30 rounded-xl p-4 text-xs">
         <summary className="cursor-pointer font-medium text-sm">고급: 회원가입 독자 계정 영구 권한 부여·회수 ({data.state.grants.length}건)</summary>
         <div className="mt-4 space-y-3">
          <label className="block">독자의 로그인 이메일<input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="block w-full bg-zinc-950 border border-zinc-700 rounded p-2.5 mt-1" placeholder="reader@example.com"/></label>
          <div className="flex gap-2">
           <button disabled={busy||!selected.length||!email.trim()} className="border border-zinc-600 rounded px-3 py-2 disabled:opacity-40" onClick={()=>void save('grant',{email})}>선택 장면 계정 권한 부여</button>
           <button disabled={busy||!selected.length||!email.trim()} className="border border-zinc-600 rounded px-3 py-2 disabled:opacity-40" onClick={()=>void save('revoke',{email})}>선택 장면 계정 권한 회수</button>
          </div>
          {data.state.grants.length>0&&(
           <ul className="space-y-1 pt-2 text-stone-400">{data.state.grants.map((g:any)=><li key={g.sceneId+g.email}>{g.email} · {g.sceneId}</li>)}</ul>
          )}
         </div>
        </details>
       </div>
      </div>
     </>
    )}
   </div>
  </main>
 );
}

export default function ThemedNovelPage() {
 return <NovelWorkspace><ReaderAccess /></NovelWorkspace>;
}
