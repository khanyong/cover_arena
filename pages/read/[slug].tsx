import ReaderIllustrations from '../../components/NovelPlatform/ReaderIllustrations';
import BookTimeline from '../../components/NovelPlatform/BookTimeline';
import BookHistory from '../../components/NovelPlatform/BookHistory';
import BookAppendix from '../../components/NovelPlatform/BookAppendix';
import {APPENDIX_BY_ID,APPENDIX_ITEMS,APPENDIX_SCENE_IDS,STATIC_APPENDIX_IDS,StaticAppendixId} from '../../lib/novel-reader/book1-appendices';
import bookStyles from '../../components/NovelPlatform/PublicBook.module.css';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {BilingualBlockText} from '../../components/NovelPlatform/NovelBilingualReader';
import {useNovelReaderAccount,readerMessage} from '../../components/NovelPlatform/useNovelReaderAccount';
import {trackAnonVisit} from '../../lib/novel-reader/anonVisit';
import {PwaInstallButton,clearPwaShellCache} from '../../components/NovelPlatform/PwaReaderSupport';
import {BookSearchModal,SearchHit} from '../../components/NovelPlatform/BookSearchModal';
import {useReaderHighlight,JumpTarget} from '../../components/NovelPlatform/useReaderHighlight';
import {buildReadingScopeKey,readSceneAnchor,writeSceneAnchor,captureArticleAnchor,resolveAnchorScrollY} from '../../lib/novel-reader/reading-progress.mjs';
import {supabase} from '../../shared/lib/supabase';

const ACTS: Record<string,{ko:string;en:string}> = {
 PRO: {ko:'프롤로그 · 노드', en:'Prologue · The Node'},
 A0:  {ko:'제0막 · 부서진 변수', en:'Act 0 · The Broken Variable'},
 A1:  {ko:'제1막 · 되돌아온 신호', en:'Act 1 · The Returning Signature'},
 A2:  {ko:'제2막 · 닫힌 공간, 열린 장부', en:'Act 2 · Closed Space, Open Ledgers'},
 A3:  {ko:'제3막 · 하늘이 법칙을 잃을 때', en:'Act 3 · When the Sky Loses Its Rules'},
 A4:  {ko:'제4막 · 상쇄의 지평', en:'Act 4 · The Cancellation Horizon'},
 EPI: {ko:'에필로그 · 경계의 주인', en:'Epilogue · The Owner of the Boundary'},
};

const TIMELINE_SCENE_ID='TIMELINE';
const HISTORY_SCENE_ID='HISTORY';
const IS_LOCAL_DEV_READER=process.env.NODE_ENV==='development';

const INVITE_STORAGE_KEY='ros-active-invite-token';
const READER_PREFS_KEY='ros-reader-prefs-v1';

const PROLOGUE_EPIGRAPH = {
 en: '“Science is ruthless with obsolete theories. It builds its strongest architectures on the ruins of failed paradigms, fortifies them with consensus, and waits for one anomaly to find the load-bearing flaw.”',
 ko: '“과학은 낡은 이론에 무자비하다. 실패한 패러다임의 폐허 위에 가장 견고한 건축물을 세우고, 합의로 방벽을 두른 채, 단 하나의 이상 현상이 하중을 지탱하는 부분의 결함을 찾아내기를 기다린다.”',
};

function splitPrologueEpigraph(sceneId:string, text:string): {epigraph:string|null; mainBody:string} {
 if(sceneId!=='PRO-C01-S01'||typeof text!=='string')return {epigraph:null,mainBody:text};
 const trimmed=text.trimStart();
 const m=trimmed.match(/^(?:>\s*)?\*([“"][\s\S]+?[”"])\*\s*\n\n([\s\S]*)$/);
 if(m)return {epigraph:m[1],mainBody:m[2]};
 return {epigraph:null,mainBody:text};
}

function splitMarkdownParagraphs(body:string): string[] {
 if(!body)return [];
 const mathRanges=[...body.matchAll(/\$\$[\s\S]*?(?:\$\$|$)/g)].map(m=>[(m.index??0),(m.index??0)+m[0].length]);
 const out:string[]=[];
 let start=0;
 for(const m of body.matchAll(/(?:\r\n|\n)[\t ]*(?:\r\n|\n)+/g)){
  const idx=m.index??0;
  if(mathRanges.some(([a,b])=>idx>=a&&idx<b))continue;
  const chunk=body.slice(start,idx).trim();
  if(chunk)out.push(chunk);
  start=idx+m[0].length;
 }
 const tail=body.slice(start).trim();
 if(tail)out.push(tail);
 return out;
}

function alignBilingualParagraphs(koBody:string, enBody:string): Array<{ko:string; en:string; koRange:[number,number]; enRange:[number,number]}> {
 const koP=splitMarkdownParagraphs(koBody);
 const enP=splitMarkdownParagraphs(enBody);
 if(!koP.length&&!enP.length)return [];
 if(koP.length===enP.length)return koP.map((ko,i)=>({ko,en:enP[i],koRange:[i,i],enRange:[i,i]}));

 const N=koP.length,M=enP.length,INF=1e15;
 const dp=Array.from({length:N+1},()=>Array(M+1).fill(INF));
 const back:Array<Array<[number,number,number,number]|null>>=Array.from({length:N+1},()=>Array(M+1).fill(null));
 dp[0][0]=0;
 const moves:Array<[number,number]>=[[1,1],[1,2],[2,1],[1,3],[3,1]];

 const cost=(ks:string[],es:string[])=>{
  const kt=ks.join('\n\n'),et=es.join('\n\n');
  const kMath=kt.startsWith('$$'),eMath=et.startsWith('$$');
  if(kMath!==eMath)return 1e8;
  if(kMath&&eMath)return (ks.length===1&&es.length===1)?0:1e6;
  const kNote=kt.startsWith('>'),eNote=et.startsWith('>');
  if(kNote!==eNote)return 1e8;
  if(kNote&&eNote)return (ks.length===1&&es.length===1)?0:1e6;
  const expectedKo=Math.max(et.length*0.58,1);
  const lenCost=Math.abs(Math.log((kt.length+8)/(expectedKo+8)))*12;
  const mergePen=(ks.length-1+es.length-1)*6.5;
  return lenCost+mergePen;
 };

 for(let i=0;i<=N;i++){
  for(let j=0;j<=M;j++){
   if(dp[i][j]>=INF)continue;
   if(Math.max(N,M)>25&&Math.abs(i/Math.max(N,1)-j/Math.max(M,1))>0.2)continue;
   for(const [di,dj] of moves){
    if(i+di<=N&&j+dj<=M){
     const nc=dp[i][j]+cost(koP.slice(i,i+di),enP.slice(j,j+dj));
     if(nc<dp[i+di][j+dj]){
      dp[i+di][j+dj]=nc;
      back[i+di][j+dj]=[i,j,di,dj];
     }
    }
   }
  }
 }

 if(dp[N][M]>=INF/2){
  const maxLen=Math.max(N,M);
  return Array.from({length:maxLen},(_,i)=>({ko:koP[i]||'',en:enP[i]||'',koRange:[i,i] as [number,number],enRange:[i,i] as [number,number]}));
 }

 const pairs:Array<{ko:string;en:string;koRange:[number,number];enRange:[number,number]}>=[];
 let ci=N,cj=M;
 while(ci>0||cj>0){
  const step=back[ci][cj];
  if(!step)break;
  const [pi,pj,di,dj]=step;
  pairs.push({
   ko:koP.slice(pi,pi+di).join('\n\n'),
   en:enP.slice(pj,pj+dj).join('\n\n'),
   koRange:[pi,pi+di-1],
   enRange:[pj,pj+dj-1],
  });
  ci=pi;cj=pj;
 }
 pairs.reverse();
 return pairs;
}

type ReadMode = 'ko'|'en'|'both';

type TocSceneEntry = {scene:any; isCrossAct:boolean};
type TocGroup = {act:string; titles:{ko:string;en:string}; actScenes:TocSceneEntry[]};

function buildSequentialActGroups(scenes:any[]): TocGroup[] {
 const groups:TocGroup[]=[];
 const seenPrimary=new Set<string>();
 for(const s of scenes){
  const act=s.act||'PRO';
  if(!groups.length){
   seenPrimary.add(act);
   groups.push({act,titles:ACTS[act]||{ko:act,en:act},actScenes:[{scene:s,isCrossAct:false}]});
   continue;
  }
  const cur=groups[groups.length-1];
  if(act===cur.act){
   cur.actScenes.push({scene:s,isCrossAct:false});
  }else if(!seenPrimary.has(act)){
   seenPrimary.add(act);
   groups.push({act,titles:ACTS[act]||{ko:act,en:act},actScenes:[{scene:s,isCrossAct:false}]});
  }else{
   cur.actScenes.push({scene:s,isCrossAct:true});
  }
 }
 return groups;
}

function formatCrossActBadge(act:string, badge:string, isEn:boolean): string {
 if(act==='A0')return isEn?`A0 ${badge}`:`0막 ${badge}`;
 const m=act.match(/^A(\d+)$/i);
 if(m)return isEn?`A${m[1]} ${badge}`:`${m[1]}막 ${badge}`;
 return `${act} ${badge}`;
}

function parseSceneCode(id:string, fallbackIndex:number): {chapter:number; scene:number; badge:string} {
 const m=id.match(/-C(\d+)-S(\d+)$/i);
 if(m){
  const ch=Number(m[1]),sc=Number(m[2]);
  return {chapter:ch,scene:sc,badge:`${ch}-${sc}`};
 }
 if(/^EPI/i.test(id))return {chapter:1,scene:fallbackIndex+1,badge:'EPI'};
 return {chapter:1,scene:fallbackIndex+1,badge:String(fallbackIndex+1).padStart(2,'0')};
}

function formatParaRange([a,b]:[number,number]): string {
 return a===b ? String(a+1) : `${a+1}–${b+1}`;
}

function rangeContains([a,b]:[number,number], para1Based:number): boolean {
 const idx=para1Based-1;
 return idx>=a&&idx<=b;
}

export default function PublicReader(){
 const router=useRouter(),account=useNovelReaderAccount();
 const [inviteToken,setInviteToken]=useState<string|null>(null);
 const [inviteReady,setInviteReady]=useState(false);
 const [openActs,setOpenActs]=useState<Record<string,boolean>>({});

 useEffect(()=>{
  if(!router.isReady)return;
  const qInvite=typeof router.query.invite==='string'?router.query.invite.trim():'';
  if(qInvite){
   try{
    sessionStorage.setItem(INVITE_STORAGE_KEY,qInvite);
    localStorage.setItem(INVITE_STORAGE_KEY,qInvite);
   }catch{}
   setInviteToken(qInvite);
   setInviteReady(true);
   const url=new URL(window.location.href);
   url.searchParams.delete('invite');
   window.history.replaceState(window.history.state,'',url.toString());
   return;
  }
  try{
   const saved=sessionStorage.getItem(INVITE_STORAGE_KEY)||localStorage.getItem(INVITE_STORAGE_KEY);
   setInviteToken(saved||null);
  }catch{setInviteToken(null);}
  setInviteReady(true);
 },[router.isReady,router.query.invite]);

 const rawMode:ReadMode|null=router.query.lang==='en'?'en':router.query.lang==='ko'?'ko':(router.query.lang==='both'||router.query.compare==='1')?'both':null;
 const [index,setIndex]=useState<any>(null),[loadedBody,setBody]=useState<any>(null),[error,setError]=useState(''),[errorCode,setErrorCode]=useState(''),[loading,setLoading]=useState(true),[font,setFont]=useState(19),[desktopToc,setDesktopToc]=useState(true),[mobileToc,setMobileToc]=useState(false),[theme,setTheme]=useState('light'),[resume,setResume]=useState(''),[refresh,setRefresh]=useState(0),[spacing,setSpacing]=useState('1.95'),[measure,setMeasure]=useState('720px'),[showParaNums,setShowParaNums]=useState(true),[paraJump,setParaJump]=useState(''),[activePara,setActivePara]=useState<number|null>(null),[prefsReady,setPrefsReady]=useState(false),[syncBusy,setSyncBusy]=useState(false),[syncMsg,setSyncMsg]=useState(''),[searchOpen,setSearchOpen]=useState(false),[activeSearchQuery,setActiveSearchQuery]=useState(''),[jumpTarget,setJumpTarget]=useState<JumpTarget|null>(null);
 const tocPanelRef=useRef<HTMLElement|null>(null);
 const articleRef=useRef<HTMLElement|null>(null);

 useEffect(()=>{
  try{
   const raw=localStorage.getItem(READER_PREFS_KEY);
   if(raw){
    const p=JSON.parse(raw);
    if(typeof p.font==='number'&&p.font>=15&&p.font<=28)setFont(p.font);
    else if(window.innerWidth<640)setFont(18);
    if(p.theme==='dark'||p.theme==='light')setTheme(p.theme);
    if(['1.7','1.95','2.2'].includes(p.spacing))setSpacing(p.spacing);
    if(['600px','720px','900px'].includes(p.measure))setMeasure(p.measure);
    if(typeof p.showParaNums==='boolean')setShowParaNums(p.showParaNums);
   }else if(window.innerWidth<640){
    setFont(18);
   }
  }catch{}
  setPrefsReady(true);
 },[]);

 useEffect(()=>{
  if(!prefsReady)return;
  try{localStorage.setItem(READER_PREFS_KEY,JSON.stringify({font,theme,spacing,measure,showParaNums}));}catch{}
 },[prefsReady,font,theme,spacing,measure,showParaNums]);

 const allowedLanguages:Array<'ko'|'en'>=index?.invite?.active&&Array.isArray(index.invite.languages)&&index.invite.languages.length
  ? index.invite.languages
  : ['ko','en'];
 const canCompareBilingual=allowedLanguages.includes('ko')&&allowedLanguages.includes('en');

 const mode:ReadMode=rawMode==='both'&&canCompareBilingual
  ? 'both'
  : (rawMode==='ko'||rawMode==='en')&&allowedLanguages.includes(rawMode)
   ? rawMode
   : allowedLanguages.includes('en')&&!allowedLanguages.includes('ko')
    ? 'en'
    : 'ko';

 const isBilingual=mode==='both';
 const language:'ko'|'en'=mode==='en'?'en':'ko';
 const isEn=mode==='en';
 const sceneId=typeof router.query.scene==='string'?router.query.scene:'';
 const readingScopeKey=useMemo(()=>buildReadingScopeKey({inviteToken,userId:account.userId,email:account.email}),[inviteToken,account.userId,account.email]);
 const viewKey=account.epoch+':'+readingScopeKey+':'+sceneId+':'+mode+':'+refresh;
 const body=loadedBody?.viewKey===viewKey?loadedBody:null;

 const tokenRef=useRef<string|null>(account.token);
 tokenRef.current=account.token;
 const loadedBodyRef=useRef<any>(null);
 loadedBodyRef.current=loadedBody;
 const indexRef=useRef<any>(null);
 indexRef.current=index;
 const lastCheckedAtRef=useRef<number>(0);
 const restoringKeyRef=useRef<string>('');
 const restoredKeyRef=useRef<string>('');
 const liveAnchorRef=useRef<{sceneId:string;p:number;r:number;y:number}|null>(null);

 useEffect(()=>{
  if(typeof window==='undefined'||!('scrollRestoration' in window.history))return;
  const prev=window.history.scrollRestoration;
  window.history.scrollRestoration='manual';
  return()=>{window.history.scrollRestoration=prev;};
 },[]);

 useEffect(()=>{
  try{setResume(localStorage.getItem('ros-reader-position-'+(inviteToken?'invite':account.email||'guest'))||'');}catch{}
 },[account.email,inviteToken]);

 useEffect(()=>{
  setBody(null);setError('');setErrorCode('');setLoading(true);
  if(!router.isReady||!account.ready||!inviteReady)return;
  if(router.query.slug!=='quantum-vibration-novel'){
   setError(isEn?'Book not found.':'작품을 찾을 수 없습니다.');
   setLoading(false);return;
  }
  const controller=new AbortController();
  const headers:Record<string,string>={};
  if(tokenRef.current)headers.Authorization='Bearer '+tokenRef.current;
  if(inviteToken)headers['X-Ros-Invite']=inviteToken;

  (async()=>{
   try{
    const r=await fetch('/api/novel-reader',{headers,cache:'no-store',signal:controller.signal});
    const idxVal=await r.json();
    if(!r.ok){
     const code=idxVal.error||'READER_UNAVAILABLE';
     if(['INVITE_INVALID','INVITE_EXPIRED','INVITE_REVOKED'].includes(code)){
      try{sessionStorage.removeItem(INVITE_STORAGE_KEY);localStorage.removeItem(INVITE_STORAGE_KEY);}catch{}
     }
     setErrorCode(code);
     throw Error(readerMessage(code,rawMode==='en'?'en':'ko'));
    }
    if(controller.signal.aborted)return;
    setIndex(idxVal);
    lastCheckedAtRef.current=Date.now();

    const invLangs:Array<'ko'|'en'>=idxVal?.invite?.active&&Array.isArray(idxVal.invite.languages)&&idxVal.invite.languages.length
     ? idxVal.invite.languages
     : ['ko','en'];
    const bothAllowed=invLangs.includes('ko')&&invLangs.includes('en');
    const effectiveMode:ReadMode=rawMode==='both'&&bothAllowed
     ? 'both'
     : (rawMode==='ko'||rawMode==='en')&&invLangs.includes(rawMode)
      ? rawMode
      : invLangs[0]||'ko';

    if(rawMode!==effectiveMode){
     const target='/read/quantum-vibration-novel?lang='+effectiveMode+(sceneId?'&scene='+encodeURIComponent(sceneId):'');
     router.replace(target,undefined,{shallow:true});
    }

    if(APPENDIX_SCENE_IDS.has(sceneId)){
     if(idxVal?.invite?.active||inviteToken){
      setErrorCode('INVITE_SCENE_DENIED');
      throw Error(readerMessage('INVITE_SCENE_DENIED',effectiveMode==='en'?'en':'ko'));
     }
     const epiMeta=Array.isArray(idxVal?.scenes)?idxVal.scenes.find((s:any)=>s.id==='EPI-OPENING'):null;
     const allowed=Boolean(idxVal?.owner||(epiMeta?.ready&&epiMeta?.canRead)||IS_LOCAL_DEV_READER);
     if(!allowed){
      const code=account.userId?'READER_ACCESS_REQUIRED':'READER_LOGIN_REQUIRED';
      setErrorCode(code);
      throw Error(readerMessage(code,effectiveMode==='en'?'en':'ko'));
     }
     setBody(null);
     return;
    }

    if(sceneId){
     const targetViewKey=account.epoch+':'+readingScopeKey+':'+sceneId+':'+effectiveMode+':'+refresh;
     if(effectiveMode==='both'){
      const [kr,er]=await Promise.all([
       fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang=ko',{headers,cache:'no-store',signal:controller.signal}),
       fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang=en',{headers,cache:'no-store',signal:controller.signal}),
      ]);
      const [kVal,eVal]=await Promise.all([kr.json(),er.json()]);
      if(!kr.ok){
       const code=kVal.error||'READER_UNAVAILABLE';
       setErrorCode(code);
       throw Error(readerMessage(code,'ko'));
      }
      if(!er.ok){
       const code=eVal.error||'READER_UNAVAILABLE';
       setErrorCode(code);
       throw Error(readerMessage(code,'en'));
      }
      if(!controller.signal.aborted){
       lastCheckedAtRef.current=Date.now();
       setBody({
        sceneId,
        mode:'both',
        title:kVal.title,
        koTitle:kVal.title,
        enTitle:eVal.title,
        koText:kVal.text,
        enText:eVal.text,
        releaseId:kVal.releaseId,
        illustrations:kVal.illustrations||eVal.illustrations||[],
        viewKey:targetViewKey,
       });
       try{localStorage.setItem('ros-reader-position-'+(inviteToken?'invite':account.email||'guest'),sceneId);}catch{}
      }
     }else{
      const sr=await fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang='+effectiveMode,{headers,cache:'no-store',signal:controller.signal});
      const sVal=await sr.json();
      if(!sr.ok){
       const code=sVal.error||'READER_UNAVAILABLE';
       setErrorCode(code);
       throw Error(readerMessage(code,effectiveMode));
      }
      if(!controller.signal.aborted){
       lastCheckedAtRef.current=Date.now();
       setBody({...sVal,mode:effectiveMode,viewKey:targetViewKey});
       try{localStorage.setItem('ros-reader-position-'+(inviteToken?'invite':account.email||'guest'),sceneId);}catch{}
      }
     }
    }
   }catch(e){
    if(!controller.signal.aborted)setError(e instanceof Error?e.message:(isEn?'Unable to load chapter.':'불러오지 못했습니다.'));
   }finally{
    if(!controller.signal.aborted)setLoading(false);
   }
  })();
  return()=>controller.abort();
 },[router.isReady,router.query.slug,sceneId,rawMode,readingScopeKey,account.epoch,account.ready,inviteReady,refresh]);

 const persistCurrentAnchorNow=useCallback(()=>{
  if(typeof window==='undefined'||!sceneId||!articleRef.current)return;
  const activeKey=loadedBodyRef.current?.viewKey?`${loadedBodyRef.current.viewKey}:${loadedBodyRef.current.releaseId||''}`:'';
  if(!activeKey||restoringKeyRef.current===activeKey||restoredKeyRef.current!==activeKey)return;
  const captured=captureArticleAnchor(articleRef.current,window);
  if(!captured)return;
  liveAnchorRef.current={sceneId,...captured};
  writeSceneAnchor(window.localStorage,readingScopeKey,sceneId,{...captured,t:Date.now()});
 },[sceneId,readingScopeKey]);

 useEffect(()=>{
  if(!router.isReady||!account.ready||!inviteReady)return;
  let activeController:AbortController|null=null;

  const revalidateSilently=(force:boolean)=>{
   if(!force&&Date.now()-lastCheckedAtRef.current<60_000)return;
   if(activeController)activeController.abort();
   const controller=new AbortController();
   activeController=controller;
   const headers:Record<string,string>={};
   if(tokenRef.current)headers.Authorization='Bearer '+tokenRef.current;
   if(inviteToken)headers['X-Ros-Invite']=inviteToken;
   const errLang:'ko'|'en'=mode==='en'?'en':'ko';

   (async()=>{
    try{
     const r=await fetch('/api/novel-reader',{headers,cache:'no-store',signal:controller.signal});
     const idxVal=await r.json();
     if(controller.signal.aborted)return;
     if(!r.ok){
      const code=idxVal?.error||'READER_UNAVAILABLE';
      if(['INVITE_INVALID','INVITE_EXPIRED','INVITE_REVOKED'].includes(code)){
       try{sessionStorage.removeItem(INVITE_STORAGE_KEY);localStorage.removeItem(INVITE_STORAGE_KEY);}catch{}
      }
      setBody(null);
      setErrorCode(code);
      setError(readerMessage(code,errLang));
      return;
     }
     lastCheckedAtRef.current=Date.now();
     const prevIdx=indexRef.current;
     if(!prevIdx||prevIdx.revision!==idxVal.revision||prevIdx.scenes?.length!==idxVal.scenes?.length){
      setIndex(idxVal);
     }
     if(!sceneId||APPENDIX_SCENE_IDS.has(sceneId))return;
     const curMeta=Array.isArray(idxVal?.scenes)?idxVal.scenes.find((s:any)=>s.id===sceneId):null;
     if(curMeta&&(!curMeta.canRead||!curMeta.ready)){
      const code=!curMeta.ready?'READER_NOT_READY':(account.userId?'READER_ACCESS_REQUIRED':'READER_LOGIN_REQUIRED');
      setBody(null);
      setErrorCode(code);
      setError(readerMessage(code,errLang));
      return;
     }
     const curBody=loadedBodyRef.current;
     if(!curBody||curBody.sceneId!==sceneId)return;

     if(mode==='both'){
      const [kr,er]=await Promise.all([
       fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang=ko',{headers,cache:'no-store',signal:controller.signal}),
       fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang=en',{headers,cache:'no-store',signal:controller.signal}),
      ]);
      if(controller.signal.aborted)return;
      if(!kr.ok||!er.ok){
       const bad=kr.ok?await er.json():await kr.json();
       const code=bad?.error||'READER_ACCESS_REQUIRED';
       setBody(null);
       setErrorCode(code);
       setError(readerMessage(code,kr.ok?'en':'ko'));
       return;
      }
      const [kVal,eVal]=await Promise.all([kr.json(),er.json()]);
      if(controller.signal.aborted)return;
      if(kVal.releaseId&&kVal.releaseId!==curBody.releaseId){
       persistCurrentAnchorNow();
       restoredKeyRef.current='';
       setBody({
        sceneId,
        mode:'both',
        title:kVal.title,
        koTitle:kVal.title,
        enTitle:eVal.title,
        koText:kVal.text,
        enText:eVal.text,
        releaseId:kVal.releaseId,
        illustrations:kVal.illustrations||eVal.illustrations||[],
        viewKey:curBody.viewKey,
       });
      }
     }else{
      const sr=await fetch('/api/novel-reader?scene='+encodeURIComponent(sceneId)+'&lang='+mode,{headers,cache:'no-store',signal:controller.signal});
      if(controller.signal.aborted)return;
      if(!sr.ok){
       const bad=await sr.json().catch(()=>({}));
       const code=bad?.error||'READER_ACCESS_REQUIRED';
       setBody(null);
       setErrorCode(code);
       setError(readerMessage(code,mode));
       return;
      }
      const sVal=await sr.json();
      if(controller.signal.aborted)return;
      if(sVal.releaseId&&sVal.releaseId!==curBody.releaseId){
       persistCurrentAnchorNow();
       restoredKeyRef.current='';
       setBody({...sVal,mode,viewKey:curBody.viewKey});
      }
     }
    }catch{
     // Transient offline state on mobile wake-up: preserve in-memory DOM and scroll continuity.
    }
   })();
  };

  const onVisibilityChange=()=>{
   if(document.visibilityState==='hidden'){
    persistCurrentAnchorNow();
   }else if(document.visibilityState==='visible'){
    revalidateSilently(false);
   }
  };
  const onPageHide=()=>{persistCurrentAnchorNow();};
  const onPageShow=(e:PageTransitionEvent)=>{if(e.persisted)revalidateSilently(true);};

  document.addEventListener('visibilitychange',onVisibilityChange);
  window.addEventListener('pagehide',onPageHide);
  window.addEventListener('pageshow',onPageShow);
  return()=>{
   if(activeController)activeController.abort();
   document.removeEventListener('visibilitychange',onVisibilityChange);
   window.removeEventListener('pagehide',onPageHide);
   window.removeEventListener('pageshow',onPageShow);
  };
 },[router.isReady,account.ready,account.userId,inviteReady,inviteToken,sceneId,mode,persistCurrentAnchorNow]);

 const clearInviteMode=()=>{
  try{sessionStorage.removeItem(INVITE_STORAGE_KEY);localStorage.removeItem(INVITE_STORAGE_KEY);}catch{}
  clearPwaShellCache();
  setInviteToken(null);
  setIndex(null);
  setBody(null);
  setError('');
  setErrorCode('');
  router.replace('/read/quantum-vibration-novel?lang='+language,undefined,{shallow:true});
 };

 const syncBundledFullEdition=async()=>{
  if(!account.token||syncBusy)return;
  setSyncBusy(true);
  try{
   let offset=0;
   const limit=13;
   const totalScenes=scenes.length||55;
   while(true){
    setSyncMsg(`전권 ${totalScenes}장면 실서버 동기화 중… (${Math.min(offset+limit,totalScenes)} / ${totalScenes})`);
    const r=await fetch('/api/novel-reader',{
     method:'POST',
     headers:{Authorization:'Bearer '+account.token,'Content-Type':'application/json'},
     body:JSON.stringify({action:'sync-bundled-packet',offset,limit,label:'DE-AI-R01'}),
     cache:'no-store',
    });
    const val=await r.json();
    if(!r.ok)throw Error(readerMessage(val.error||'READER_UNAVAILABLE','ko'));
    if(val.index)setIndex(val.index);
    if(val.syncProgress?.done)break;
    offset=val.syncProgress?.processed||(offset+limit);
   }
   setSyncMsg(`✓ 프롤로그~에필로그 전 ${totalScenes}장면 실서버 등록 완료!`);
   setRefresh(v=>v+1);
  }catch(e:any){
   setSyncMsg(e instanceof Error?e.message:'동기화 실패');
  }finally{
   setSyncBusy(false);
  }
 };

 const href=(id:string,m:ReadMode=mode)=>'/read/quantum-vibration-novel?lang='+m+(id?'&scene='+encodeURIComponent(id):'');
 const scenes=index?.scenes||[];
 const isInviteActive=Boolean(index?.invite?.active);
 const inviteModeLocked=isInviteActive||Boolean(inviteToken);
 const isTimeline=sceneId===TIMELINE_SCENE_ID;
 const isHistory=sceneId===HISTORY_SCENE_ID;
 const isStaticAppendix=STATIC_APPENDIX_IDS.has(sceneId);
 const activeStaticAppendix=isStaticAppendix?APPENDIX_BY_ID[sceneId as StaticAppendixId]:null;
 const isAppendix=isTimeline||isHistory||isStaticAppendix;
 const anonTrackedRef=useRef('');
 useEffect(()=>{
  if(!router.isReady||!account.ready||!inviteReady)return;
  if(account.token||inviteToken||isInviteActive)return;
  if(!sceneId){
   if(anonTrackedRef.current!=='reader'){
    anonTrackedRef.current='reader';
    trackAnonVisit({pageKind:'reader'});
   }
   return;
  }
  if(!loading&&!error&&loadedBody&&!isAppendix){
   const key=`scene:${sceneId}:${mode}`;
   if(anonTrackedRef.current!==key){
    anonTrackedRef.current=key;
    trackAnonVisit({pageKind:'scene',sceneId,lang:mode});
   }
  }
 },[router.isReady,account.ready,account.token,inviteReady,inviteToken,isInviteActive,sceneId,loading,error,loadedBody,isAppendix,mode]);
 const epiScene=scenes.find((s:any)=>s.id==='EPI-OPENING');
 const canViewTimeline=!inviteModeLocked&&Boolean(index?.owner||(epiScene?.ready&&epiScene?.canRead)||IS_LOCAL_DEV_READER);
 const readableSceneIds=useMemo(()=>new Set<string>(scenes.filter((s:any)=>s.ready&&s.canRead).map((s:any)=>String(s.id))),[scenes]);
 const position=scenes.findIndex((s:any)=>s.id===sceneId),previous=position>0?scenes[position-1]:null,next=position>=0?scenes[position+1]:null;
 const login='/auth?next='+encodeURIComponent(href(sceneId));
 const expiryShort=index?.invite?.expiresAt?new Date(index.invite.expiresAt).toISOString().slice(0,10):'';

 const bilingualView=useMemo(()=>{
  if(!body||body.mode!=='both')return null;
  const koSplit=splitPrologueEpigraph(sceneId,body.koText||'');
  const enSplit=splitPrologueEpigraph(sceneId,body.enText||'');
  const rows=alignBilingualParagraphs(koSplit.mainBody,enSplit.mainBody);
  const koCount=rows.length?rows[rows.length-1].koRange[1]+1:0;
  const enCount=rows.length?rows[rows.length-1].enRange[1]+1:0;
  return {
   koEpigraph:koSplit.epigraph,
   enEpigraph:enSplit.epigraph,
   rows,
   koCount,
   enCount,
  };
 },[body,sceneId]);

 const singleView=useMemo(()=>{
  if(!body||body.mode==='both')return null;
  const {epigraph,mainBody}=splitPrologueEpigraph(sceneId,body.text||'');
  return {epigraph,singleParas:splitMarkdownParagraphs(mainBody)};
 },[body,sceneId]);

 const maxParaCount=isBilingual
  ? Math.max(bilingualView?.koCount||0,bilingualView?.enCount||0)
  : (singleView?.singleParas.length||0);

 const jumpToParagraph=(rawNum:number, toggleIfSame=false)=>{
  if(!maxParaCount||!Number.isFinite(rawNum))return;
  const n=Math.min(Math.max(1,Math.trunc(rawNum)),maxParaCount);
  if(toggleIfSame&&activePara===n){
   setActivePara(null);
   if(typeof window!=='undefined'&&window.location.hash){
    const u=new URL(window.location.href);
    u.hash='';
    window.history.replaceState(window.history.state,'',u.toString());
   }
   return;
  }
  setActivePara(n);
  setParaJump(String(n));
  if(typeof window!=='undefined'){
   const u=new URL(window.location.href);
   u.hash=`p${n}`;
   window.history.replaceState(window.history.state,'',u.toString());
  }
  const root=articleRef.current;
  if(!root)return;
  const idx0=n-1;
  let targetEl:HTMLElement|null=root.querySelector(`[data-para-idx="${idx0}"]`);
  if(!targetEl){
   const rows=root.querySelectorAll('[data-bilingual-row]');
   for(let i=0;i<rows.length;i++){
    const r=rows[i] as HTMLElement;
    const kr=r.getAttribute('data-ko-range');
    const er=r.getAttribute('data-en-range');
    const matchRange=(attr:string|null)=>{
     if(!attr)return false;
     const [a,b]=attr.split('-').map(Number);
     return idx0>=a&&idx0<=b;
    };
    if(matchRange(kr)||matchRange(er)){
     targetEl=r;
     break;
    }
   }
  }
  if(targetEl){
   targetEl.scrollIntoView({behavior:'smooth',block:'center'});
  }
 };

 const effectiveMeasure=isBilingual?'1220px':measure;
 const showDesktopToc=desktopToc||!sceneId;
 const showMobileToc=mobileToc||!sceneId;
 const renderToc=showDesktopToc||showMobileToc;
 const sequentialGroups=useMemo(()=>buildSequentialActGroups(scenes),[scenes]);
 const activeGroup=useMemo(()=>sceneId?sequentialGroups.find(g=>g.actScenes.some(x=>x.scene.id===sceneId))||null:null,[sequentialGroups,sceneId]);
 const activeEntry=useMemo(()=>activeGroup?activeGroup.actScenes.find(x=>x.scene.id===sceneId)||null:null,[activeGroup,sceneId]);
 const activeAct=activeGroup?.act||null;
 const isActiveCrossAct=Boolean(activeEntry?.isCrossAct);
 const activeParsedCode=sceneId?parseSceneCode(sceneId,Math.max(0,position)):null;

 useEffect(()=>{
  setMobileToc(false);
  setActivePara(null);
  setParaJump('');
 },[sceneId]);

 useEffect(()=>{
  if(!body?.viewKey||!maxParaCount||typeof window==='undefined')return;
  const activeKey=`${body.viewKey}:${body.releaseId||''}`;
  if(restoredKeyRef.current===activeKey)return;

  if(jumpTarget&&jumpTarget.sceneId===sceneId){
   restoredKeyRef.current=activeKey;
   return;
  }

  const m=window.location.hash.match(/^#p(\d+)$/i);
  if(m){
   const target=Number(m[1]);
   if(target>=1){
    restoredKeyRef.current=activeKey;
    const t=setTimeout(()=>jumpToParagraph(target,false),60);
    return()=>clearTimeout(t);
   }
  }

  const liveSameScene=liveAnchorRef.current&&liveAnchorRef.current.sceneId===sceneId?liveAnchorRef.current:null;
  const saved=liveSameScene||readSceneAnchor(window.localStorage,readingScopeKey,sceneId);
  restoringKeyRef.current=activeKey;

  const applyAnchor=()=>{
   if(!articleRef.current)return;
   if(saved&&(saved.p>0||saved.r>0||saved.y>16)){
    const targetY=resolveAnchorScrollY(articleRef.current,saved,window);
    if(targetY!==null)window.scrollTo({top:targetY,behavior:'auto'});
   }else{
    window.scrollTo({top:0,behavior:'auto'});
   }
  };

  applyAnchor();
  const settleTimer=setTimeout(()=>{
   applyAnchor();
   if(saved)liveAnchorRef.current={sceneId,p:saved.p,r:saved.r,y:window.scrollY||saved.y};
   else liveAnchorRef.current={sceneId,p:0,r:0,y:0};
   restoringKeyRef.current='';
   restoredKeyRef.current=activeKey;
  },90);

  return()=>{
   clearTimeout(settleTimer);
   if(restoringKeyRef.current===activeKey)restoringKeyRef.current='';
  };
 },[body?.viewKey,body?.releaseId,maxParaCount,sceneId,readingScopeKey,jumpTarget]);

 useEffect(()=>{
  if(typeof window==='undefined'||!sceneId||!body?.viewKey)return;
  const activeKey=`${body.viewKey}:${body.releaseId||''}`;
  let rafId=0;
  let saveTimer:ReturnType<typeof setTimeout>|null=null;
  let lastWidth=window.innerWidth;

  const sampleAnchor=()=>{
   rafId=0;
   if(!articleRef.current||restoringKeyRef.current===activeKey||restoredKeyRef.current!==activeKey)return;
   const captured=captureArticleAnchor(articleRef.current,window);
   if(!captured)return;
   liveAnchorRef.current={sceneId,...captured};
   if(saveTimer)clearTimeout(saveTimer);
   saveTimer=setTimeout(()=>{
    writeSceneAnchor(window.localStorage,readingScopeKey,sceneId,{...captured,t:Date.now()});
   },220);
  };

  const onScroll=()=>{
   if(restoringKeyRef.current===activeKey||restoredKeyRef.current!==activeKey)return;
   if(!rafId)rafId=window.requestAnimationFrame(sampleAnchor);
  };

  const onResize=()=>{
   const nextWidth=window.innerWidth;
   if(Math.abs(nextWidth-lastWidth)<40)return;
   lastWidth=nextWidth;
   const anchor=liveAnchorRef.current?.sceneId===sceneId?liveAnchorRef.current:readSceneAnchor(window.localStorage,readingScopeKey,sceneId);
   if(!anchor||!articleRef.current||(anchor.p<=0&&anchor.r<=0&&anchor.y<=16))return;
   window.requestAnimationFrame(()=>{
    if(!articleRef.current)return;
    const targetY=resolveAnchorScrollY(articleRef.current,anchor,window);
    if(targetY!==null)window.scrollTo({top:targetY,behavior:'auto'});
   });
  };

  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onResize,{passive:true});
  return()=>{
   window.removeEventListener('scroll',onScroll);
   window.removeEventListener('resize',onResize);
   if(rafId)window.cancelAnimationFrame(rafId);
   if(saveTimer)clearTimeout(saveTimer);
  };
 },[sceneId,body?.viewKey,body?.releaseId,readingScopeKey]);

 useEffect(()=>{
  if(typeof window==='undefined'||!sceneId||!body?.viewKey||!articleRef.current)return;
  const activeKey=`${body.viewKey}:${body.releaseId||''}`;
  if(restoredKeyRef.current!==activeKey)return;
  const anchor=liveAnchorRef.current?.sceneId===sceneId?liveAnchorRef.current:null;
  if(!anchor||(anchor.p<=0&&anchor.r<=0&&anchor.y<=16))return;
  const id=window.requestAnimationFrame(()=>{
   if(!articleRef.current)return;
   const targetY=resolveAnchorScrollY(articleRef.current,anchor,window);
   if(targetY!==null)window.scrollTo({top:targetY,behavior:'auto'});
  });
  return()=>window.cancelAnimationFrame(id);
 },[font,spacing,measure,showDesktopToc]);

 useEffect(()=>{
  if(!activeAct)return;
  setOpenActs(prev=>prev[activeAct]===false?{...prev,[activeAct]:true}:prev);
 },[activeAct]);

 useEffect(()=>{
  if(!sceneId||!renderToc||!tocPanelRef.current)return;
  const activeEl=tocPanelRef.current.querySelector('[aria-current="page"]') as HTMLElement|null;
  if(activeEl)activeEl.scrollIntoView({block:'nearest'});
 },[sceneId,showDesktopToc,showMobileToc,renderToc,scenes.length]);

 useEffect(()=>{
  if(!router.isReady)return;
  if(router.query.openSearch==='1'){
   setSearchOpen(true);
   const url=new URL(window.location.href);
   url.searchParams.delete('openSearch');
   window.history.replaceState(window.history.state,'',url.toString());
  }
 },[router.isReady,router.query.openSearch]);

 useEffect(()=>{
  const onKey=(e:KeyboardEvent)=>{
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    setSearchOpen(v=>!v);
   }
  };
  window.addEventListener('keydown',onKey);
  return()=>window.removeEventListener('keydown',onKey);
 },[]);

 const {markCount,activeMarkIdx,stepMark}=useReaderHighlight({
  containerRef:articleRef,
  activeQuery:activeSearchQuery,
  bodyReadyKey:body?body.viewKey:'',
  jumpTarget,
 });

 const handleSelectSearchHit=(hit:SearchHit,q:string,forceBilingual=false)=>{
  setSearchOpen(false);
  setActiveSearchQuery(q);
  setActivePara(hit.paragraphIndex>=0?hit.paragraphIndex+1:null);
  setParaJump(hit.paragraphIndex>=0?String(hit.paragraphIndex+1):'');
  setJumpTarget({sceneId:hit.sceneId,paragraphIndex:hit.paragraphIndex,lang:hit.lang,nonce:Date.now()});
  const nextMode:ReadMode=(forceBilingual&&canCompareBilingual)
   ? 'both'
   : mode==='both'
    ? 'both'
    : allowedLanguages.includes(hit.lang)
     ? hit.lang
     : mode;
  router.push(href(hit.sceneId,nextMode));
 };

 return (
  <main data-book-theme={theme} lang={language} style={{'--book-leading':spacing,'--book-measure':effectiveMeasure} as React.CSSProperties} className={bookStyles.book+' min-h-screen '+(theme==='dark'?'bg-[#11131a] text-stone-200':'bg-[#f7f8fa] text-[#1d2939]')}>
   <Head>
    <title>{(body?.title||(isEn?'The Resonance of Space':'공간의 공명'))+' · '+(isEn?'Reader':'독자 서재')}</title>
    <meta name="robots" content="noindex,nofollow"/>
    <meta name="referrer" content="no-referrer"/>
    <meta name="theme-color" content={theme==='dark'?'#1b2029':'#ffffff'}/>
    <link rel="manifest" href="/manifest.webmanifest"/>
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"/>
    <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png"/>
    <meta name="apple-mobile-web-app-capable" content="yes"/>
    <meta name="mobile-web-app-capable" content="yes"/>
    <meta name="apple-mobile-web-app-status-bar-style" content="default"/>
    <meta name="apple-mobile-web-app-title" content={isEn?'Resonance':'공간의 공명'}/>
   </Head>

   {isInviteActive&&(
    <div className={theme==='dark'?'bg-amber-950/50 border-b border-amber-700/40 text-amber-200 text-xs':'bg-amber-50 border-b border-amber-200 text-amber-900 text-xs'}>
     <div className="max-w-7xl mx-auto px-5 py-2 flex flex-wrap items-center justify-between gap-2 font-sans">
      <span>
       {isEn
        ? `Private Preview Invitation · ${scenes.length} selected chapter(s) · Valid through ${expiryShort} (UTC)`
        : `비공개 열람 초대 모드 · 허용 구간 ${scenes.length}개 장면 · ${expiryShort} (UTC)까지 열람 가능`}
      </span>
      <button type="button" onClick={clearInviteMode} className="underline opacity-80 hover:opacity-100">
       {isEn?'Exit invitation preview':'초대 열람 종료'}
      </button>
     </div>
    </div>
   )}

   <header className="border-b border-stone-600/30 sticky top-0 backdrop-blur z-10 bg-inherit">
    <div className="max-w-7xl mx-auto px-3.5 py-2.5 sm:p-4 flex flex-wrap items-center gap-2 sm:gap-4">
     <Link href={isInviteActive?href(''):'/novel'} className="font-serif text-base sm:text-lg mr-auto font-semibold sm:font-normal">
      {isEn?'The Resonance of Space':'공간의 공명'}
     </Link>
     <div role="group" aria-label={isEn?'Language and bilingual view':'언어 및 영한 비교 선택'} className={bookStyles.langSwitch+' font-sans'}>
      {allowedLanguages.includes('ko')&&(
       <Link href={href(sceneId,'ko')} className={bookStyles.langOption+(mode==='ko'?' '+bookStyles.langOptionActive:'')} aria-current={mode==='ko'?'page':undefined}>한국어</Link>
      )}
      {allowedLanguages.includes('en')&&(
       <Link href={href(sceneId,'en')} className={bookStyles.langOption+(mode==='en'?' '+bookStyles.langOptionActive:'')} aria-current={mode==='en'?'page':undefined}>English</Link>
      )}
      {canCompareBilingual&&(
       <Link href={href(sceneId,'both')} className={bookStyles.langOption+(mode==='both'?' '+bookStyles.langOptionActive:'')} aria-current={mode==='both'?'page':undefined}>영한 비교</Link>
      )}
     </div>
     <button
      type="button"
      onClick={()=>setSearchOpen(true)}
      aria-label={isEn?'Search words or sentences':'본문 단어·문장 검색'}
      title={isEn?'Search (⌘K / Ctrl+K)':'단어·문장 검색 (⌘K / Ctrl+K)'}
      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-500/40 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-sans font-semibold hover:opacity-90"
     >
      <span aria-hidden="true">🔍</span>
      <span>{isEn?'Search':'검색'}</span>
     </button>
     {!isInviteActive&&(
      account.token
       ? (
        <span className="inline-flex items-center gap-2 text-xs sm:text-sm">
         {index?.owner&&<span className="rounded bg-[#264f47]/15 px-2 py-0.5 text-[11px] font-semibold">작가</span>}
         <button onClick={async()=>{setBody(null);setIndex(null);clearPwaShellCache();await supabase.auth.signOut({scope:'local'});}} className="opacity-80 hover:opacity-100">{isEn?'Sign out':'로그아웃'}</button>
        </span>
       )
       : <Link href={login} className="text-sm opacity-80 hover:opacity-100">{isEn?'Sign in':'로그인'}</Link>
     )}
    </div>
   </header>

   <div className={(isBilingual?(showDesktopToc?'max-w-[1480px]':'max-w-7xl'):(showDesktopToc?'max-w-7xl':'max-w-6xl'))+' mx-auto px-3.5 sm:px-5 py-5 sm:py-8'}>
    {index?.owner&&(scenes.some((s:any)=>!s.ready)||syncMsg)&&(
     <div className="mb-4 rounded-xl border border-emerald-600/40 bg-emerald-950/10 p-3.5 flex flex-wrap items-center justify-between gap-3 font-sans text-xs sm:text-sm">
      <div className="space-y-0.5">
       <strong className="block font-semibold">
        {syncMsg || `실서버 미등록 장면 ${scenes.filter((s:any)=>!s.ready).length}개 감지됨 (제1막~에필로그)`}
       </strong>
       {!syncMsg&&(
        <span className="block opacity-80 text-xs">
         버튼 한 번만 누르면 아이폰에서도 전권 {scenes.length}장면 최신판(DE-AI-R01)이 즉시 활성화됩니다. (비공개 정책 유지)
        </span>
       )}
      </div>
      {scenes.some((s:any)=>!s.ready)&&(
       <button
        type="button"
        disabled={syncBusy}
        onClick={()=>void syncBundledFullEdition()}
        className="rounded-lg bg-[#264f47] text-white font-semibold px-4 py-2.5 min-h-[40px] disabled:opacity-50"
       >
        {syncBusy?'동기화 중…':`⚡ 전권 ${scenes.length}장면 지금 활성화`}
       </button>
      )}
     </div>
    )}
    <div data-reading-controls className="flex flex-wrap items-center gap-2 sm:gap-3 mb-5 sm:mb-8 text-xs sm:text-sm font-sans">
     {sceneId&&(
      <>
       <button onClick={()=>setDesktopToc(v=>!v)} aria-expanded={showDesktopToc} className="hidden lg:inline-flex items-center border border-stone-500/40 rounded px-3 py-2 font-medium">
        {showDesktopToc?(isEn?'Hide Contents':'목차 숨기기'):(isEn?'Show Contents':'목차 보기')}
       </button>
       <button onClick={()=>setMobileToc(v=>!v)} aria-expanded={showMobileToc} className="inline-flex lg:hidden items-center border border-stone-500/40 rounded px-3 py-1.5 font-medium">
        {showMobileToc?(isEn?'Close Contents ✕':'목차 닫기 ✕'):(isEn?'Contents ☰':'목차 ☰')}
       </button>
      </>
     )}
     <button onClick={()=>setFont(f=>Math.max(15,f-1))} aria-label={isEn?'Decrease font size':'글자 작게'} className="border border-stone-500/40 rounded px-2.5 sm:px-3 py-1.5 sm:py-2">
      {isEn?'A −':'가 −'}
     </button>
     <button onClick={()=>setFont(f=>Math.min(28,f+1))} aria-label={isEn?'Increase font size':'글자 크게'} className="border border-stone-500/40 rounded px-2.5 sm:px-3 py-1.5 sm:py-2">
      {isEn?'A +':'가 +'}
     </button>
     <button onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} className="border border-stone-500/40 rounded px-2.5 sm:px-3 py-1.5 sm:py-2">
      {theme==='dark'?(isEn?'Light':'밝은 화면'):(isEn?'Dark':'어두운 화면')}
     </button>
     <label className="flex items-center gap-1.5">
      <span className="hidden xs:inline sm:inline">{isEn?'Spacing':'줄 간격'}</span>
      <select aria-label={isEn?'Line spacing':'줄 간격'} className="bg-transparent border border-stone-500/40 rounded px-2 py-1.5 sm:p-2" value={spacing} onChange={e=>setSpacing(e.target.value)}>
       <option value="1.7">{isEn?'Compact':'좁게'}</option>
       <option value="1.95">{isEn?'Standard':'보통'}</option>
       <option value="2.2">{isEn?'Relaxed':'넓게'}</option>
      </select>
     </label>
     {!isBilingual&&(
      <label className="hidden sm:flex items-center gap-1.5">
       <span>{isEn?'Width':'본문 폭'}</span>
       <select aria-label={isEn?'Column width':'본문 폭'} className="bg-transparent border border-stone-500/40 rounded p-2" value={measure} onChange={e=>setMeasure(e.target.value)}>
        <option value="600px">{isEn?'Narrow':'좁게'}</option>
        <option value="720px">{isEn?'Book':'보통'}</option>
        <option value="900px">{isEn?'Wide':'넓게'}</option>
       </select>
      </label>
     )}
     {sceneId&&(
      <>
       <button
        type="button"
        onClick={()=>setShowParaNums(v=>!v)}
        aria-pressed={showParaNums}
        title={isEn?'Show or hide paragraph numbers':'단락 번호 표시/숨기기'}
        className={'border border-stone-500/40 rounded px-2.5 sm:px-3 py-1.5 sm:py-2 '+(showParaNums?bookStyles.paraToggleActive:'')}
       >
        {isEn?'¶ #':'¶ 번호'}
       </button>
       {maxParaCount>0&&(
        <form
         onSubmit={e=>{
          e.preventDefault();
          const n=Number(paraJump);
          if(n>=1)jumpToParagraph(n,false);
         }}
         className={bookStyles.paraJumpForm}
        >
         <input
          type="number"
          inputMode="numeric"
          min={1}
          max={maxParaCount}
          value={paraJump}
          onChange={e=>setParaJump(e.target.value)}
          placeholder={`¶ 1–${maxParaCount}`}
          aria-label={isEn?`Jump to paragraph (1 to ${maxParaCount})`:`단락 번호 바로 이동 (1~${maxParaCount})`}
          className={bookStyles.paraJumpInput}
         />
         <button type="submit" className="border border-stone-500/40 rounded px-2.5 py-1.5 sm:py-2 font-medium hover:opacity-85">
          {isEn?'Go':'이동'}
         </button>
        </form>
       )}
      </>
     )}
     <PwaInstallButton lang={language} variant="toolbar"/>
     {index?.owner&&(
      <div className="ml-auto flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm">
       <Link href="/novel/quantum-vibration-novel?tab=queries" className="underline">{isEn?'Agent Queries':'에이전트 쿼리'}</Link>
       <Link href="/novel/quantum-vibration-novel?compare=b48a4f04#scene-b48a4f04" className="underline">작가 검수 작업실</Link>
       <Link href="/novel/reader-access" className="underline">{isEn?'Reader & Invite Admin':'독자 열람·초대 관리'}</Link>
      </div>
     )}
    </div>

    <div className={'grid gap-6 lg:gap-8 '+(showDesktopToc?'lg:grid-cols-[296px_1fr]':'')}>
     {renderToc&&scenes.length>0&&(()=>{
      const populatedActs=sequentialGroups;
      const isActExpanded=(act:string,actScenes:TocSceneEntry[])=>{
       if(actScenes.some(x=>x.scene.id===sceneId))return openActs[act]??true;
       if(act in openActs)return openActs[act];
       return actScenes.some(x=>x.scene.ready&&x.scene.canRead);
      };
      const anyExpanded=populatedActs.some(g=>isActExpanded(g.act,g.actScenes));
      const toggleAllActs=()=>{
       const nextOpen=!anyExpanded;
       setOpenActs(Object.fromEntries(populatedActs.map(g=>[g.act,nextOpen])));
      };
      const tocVisibilityClass=(showMobileToc?'block':'hidden')+' '+(showDesktopToc?'lg:block':'lg:hidden')+' '+(!sceneId?'order-2 lg:order-1':'');
      return (
       <aside
        ref={tocPanelRef}
        aria-label={isEn?'Table of contents':'독자 목차'}
        className={bookStyles.tocPanel+(sceneId?' '+bookStyles.tocPanelDrawer:'')+' font-sans '+tocVisibilityClass}
       >
        <div className={bookStyles.tocTopBar}>
         <div className={bookStyles.tocHeading}>
          <span>{isEn?'Contents':'목차'}</span>
          <span className={bookStyles.tocTotalBadge}>
           {isEn?`${scenes.length} scenes`:`총 ${scenes.length}장면`}
          </span>
         </div>
         <div className="flex items-center gap-1.5">
          {populatedActs.length>1&&(
           <button type="button" onClick={toggleAllActs} className={bookStyles.tocToggleAll}>
            {anyExpanded?(isEn?'Collapse all':'막 접기'):(isEn?'Expand all':'막 펼치기')}
           </button>
          )}
          {sceneId&&(
           <button type="button" onClick={()=>setMobileToc(false)} className={bookStyles.tocToggleAll+' lg:hidden'} aria-label={isEn?'Close contents':'목차 닫기'}>
            ✕
           </button>
          )}
         </div>
        </div>
        {populatedActs.map(({act,titles,actScenes})=>{
         const expanded=isActExpanded(act,actScenes);
         const readyCount=actScenes.filter(x=>x.scene.ready).length;
         const publicCount=actScenes.filter(x=>x.scene.ready&&x.scene.policy==='public').length;
         const readableCount=actScenes.filter(x=>x.scene.ready&&x.scene.canRead).length;
         const crossCount=actScenes.filter(x=>x.isCrossAct).length;
         const actSummaryLabel=readyCount===0
          ? (isEn?`In prep · ${actScenes.length}`:`준비 중 ${actScenes.length}`)
          : publicCount===actScenes.length
           ? (isEn?`Open · ${actScenes.length}`:`공개 ${actScenes.length}`)
           : readableCount===0
            ? `🔒 ${actScenes.length}`
            : crossCount>0
             ? (isEn?`${actScenes.length - crossCount}+${crossCount}`:`${actScenes.length - crossCount}+교차${crossCount}`)
             : `${actScenes.length}`;
         return (
          <details key={act} className={bookStyles.tocAct} open={expanded}>
           <summary
            className={bookStyles.tocActSummary}
            onClick={e=>{e.preventDefault();setOpenActs(prev=>({...prev,[act]:!expanded}));}}
           >
            <span className={bookStyles.tocActTitle}>{titles[language]}</span>
            <span className={bookStyles.tocActMeta}>
             <span className={bookStyles.tocActCount}>{actSummaryLabel}</span>
             <span aria-hidden="true" className={bookStyles.tocChevron}>▾</span>
            </span>
           </summary>
           <ol className={bookStyles.tocList}>
            {actScenes.map(({scene:s,isCrossAct},idx:number)=>{
             const parsed=parseSceneCode(s.id,idx);
             const prevEntry=idx>0?actScenes[idx-1]:null;
             const prevParsed=prevEntry?parseSceneCode(prevEntry.scene.id,idx-1):parsed;
             const isNewChapter=!isCrossAct&&idx>0&&!prevEntry?.isCrossAct&&parsed.chapter!==prevParsed.chapter;
             const isMuted=!s.ready||!s.canRead;
             const badgeText=isCrossAct?formatCrossActBadge(s.act,parsed.badge,isEn):parsed.badge;
             const crossKicker=isCrossAct
              ? (s.act==='A0'
                 ? (isEn?'Act 0 Continuum · The Broken Variable':'제0막 연속 · 부서진 변수')
                 : (ACTS[s.act]?.[language]||s.act))
              : '';
             const statusBadge=!s.ready
              ? (isEn?'Prep':'준비 중')
              : !s.canRead
               ? '🔒'
               : s.policy==='invited'
                ? (isEn?'Invited':'초대')
                : (index?.owner&&publicCount>0&&publicCount<actScenes.length&&s.policy==='public')
                 ? (isEn?'Open':'공개')
                 : '';
             return (
              <li key={s.id} className={isCrossAct?bookStyles.tocCrossBreak:(isNewChapter?bookStyles.tocChapterBreak:undefined)}>
               <Link
                href={href(s.id)}
                onClick={()=>setMobileToc(false)}
                className={bookStyles.tocItemLink+(isCrossAct?' '+bookStyles.tocItemCross:'')+(isMuted?' '+bookStyles.tocItemMuted:'')}
                aria-current={sceneId===s.id?'page':undefined}
               >
                <span className={bookStyles.tocCode+(isCrossAct?' '+bookStyles.tocCodeCross:'')}>{badgeText}</span>
                <span className={bookStyles.tocTitleWrap}>
                 {crossKicker&&<span className={bookStyles.tocCrossKicker}>{crossKicker}</span>}
                 <span className={bookStyles.tocPrimaryTitle}>{s.title[language]}</span>
                 {isBilingual&&s.title.en&&s.title.en!==s.title.ko&&(
                  <span className={bookStyles.tocSecondaryTitle}>{s.title.en}</span>
                 )}
                </span>
                {statusBadge&&<span className={bookStyles.tocStatusTag}>{statusBadge}</span>}
               </Link>
              </li>
             );
            })}
           </ol>
          </details>
         );
        })}
        {canViewTimeline&&(()=>{
         const appxExpanded=openActs['APPX']??true;
         return (
          <details className={bookStyles.tocAct} open={appxExpanded}>
           <summary
            className={bookStyles.tocActSummary}
            onClick={e=>{e.preventDefault();setOpenActs(prev=>({...prev,APPX:!appxExpanded}));}}
           >
            <span className={bookStyles.tocActTitle}>{isEn?'Appendix · Notes, Chronicle & History':'부록 · 용어·수식·연대기·히스토리'}</span>
            <span className={bookStyles.tocActMeta}>
             <span className={bookStyles.tocActCount}>{APPENDIX_ITEMS.length+2}</span>
             <span aria-hidden="true" className={bookStyles.tocChevron}>▾</span>
            </span>
           </summary>
           <ol className={bookStyles.tocList}>
            {APPENDIX_ITEMS.map(item=>(
             <li key={item.id}>
              <Link
               href={href(item.id)}
               onClick={()=>setMobileToc(false)}
               className={bookStyles.tocItemLink}
               aria-current={sceneId===item.id?'page':undefined}
              >
               <span className={bookStyles.tocCode}>{item.code}</span>
               <span className={bookStyles.tocTitleWrap}>
                <span className={bookStyles.tocPrimaryTitle}>{isEn?item.shortTitle.en:item.shortTitle.ko}</span>
                {isBilingual&&<span className={bookStyles.tocSecondaryTitle}>{item.title.en}</span>}
               </span>
              </Link>
             </li>
            ))}
            <li className={bookStyles.tocChapterBreak}>
             <Link
              href={href(TIMELINE_SCENE_ID)}
              onClick={()=>setMobileToc(false)}
              className={bookStyles.tocItemLink}
              aria-current={isTimeline?'page':undefined}
             >
              <span className={bookStyles.tocCode}>TL</span>
              <span className={bookStyles.tocTitleWrap}>
               <span className={bookStyles.tocPrimaryTitle}>{isEn?'Book I Chronicle (Timeline)':'부록 · 제1권 연대기'}</span>
               {isBilingual&&<span className={bookStyles.tocSecondaryTitle}>Book I Braided Timeline</span>}
              </span>
             </Link>
            </li>
            <li>
             <Link
              href={href(HISTORY_SCENE_ID)}
              onClick={()=>setMobileToc(false)}
              className={bookStyles.tocItemLink}
              aria-current={isHistory?'page':undefined}
             >
              <span className={bookStyles.tocCode}>RH</span>
              <span className={bookStyles.tocTitleWrap}>
               <span className={bookStyles.tocPrimaryTitle}>{isEn?'Book I Revision History':'부록 · 개정 히스토리'}</span>
               {isBilingual&&<span className={bookStyles.tocSecondaryTitle}>Revision History &amp; Book II Notes</span>}
              </span>
             </Link>
            </li>
           </ol>
          </details>
         );
        })()}
       </aside>
      );
     })()}

     <article ref={articleRef} className={bookStyles.column+' w-full mx-auto min-w-0 '+(!sceneId?'order-1 lg:order-2':'')} style={isAppendix?{maxWidth:isTimeline?'1220px':isStaticAppendix?(isBilingual?'1100px':'820px'):'1080px'}:undefined} aria-busy={loading}>
      {activeSearchQuery&&sceneId&&!loading&&(
       <div className="sticky top-[62px] sm:top-[72px] z-10 mb-6 rounded-xl border border-amber-500/45 bg-amber-50/95 text-stone-900 dark:bg-zinc-900/95 dark:text-stone-100 backdrop-blur px-3 py-2 flex flex-wrap items-center justify-between gap-2 font-sans text-xs shadow-md">
        <div className="flex items-center gap-2 min-w-0">
         <span aria-hidden="true">🔍</span>
         <span className="truncate font-semibold">“{activeSearchQuery}”</span>
         <span className="opacity-75 whitespace-nowrap">
          {markCount>0
           ? (isEn?`${activeMarkIdx+1} / ${markCount} in scene`:`이 장면 내 ${activeMarkIdx+1} / ${markCount}`)
           : (isEn?'0 in this view':'현재 언어 화면 내 0건')}
         </span>
        </div>
        <div className="flex items-center gap-1.5">
         {markCount>1&&(
          <>
           <button type="button" onClick={()=>stepMark(-1)} aria-label={isEn?'Previous match':'이전 일치'} className="rounded border border-stone-500/35 px-2 py-1 font-semibold hover:opacity-80">▲</button>
           <button type="button" onClick={()=>stepMark(1)} aria-label={isEn?'Next match':'다음 일치'} className="rounded border border-stone-500/35 px-2 py-1 font-semibold hover:opacity-80">▼</button>
          </>
         )}
         <button type="button" onClick={()=>setSearchOpen(true)} className="rounded border border-stone-500/35 px-2.5 py-1 font-semibold hover:opacity-80">
          {isEn?'All results':'전체 결과'}
         </button>
         <button type="button" onClick={()=>{setActiveSearchQuery('');setJumpTarget(null);}} aria-label={isEn?'Clear search highlight':'하이라이트 닫기'} className="rounded border border-stone-500/35 px-2 py-1 opacity-75 hover:opacity-100">
          ✕
         </button>
        </div>
       </div>
      )}
      {loading&&<p role="status" className="py-8 opacity-70">{isEn?'Loading manuscript…':'이야기를 불러오고 있습니다.'}</p>}

      {error&&(
       <div role="alert" className="border border-stone-500/40 rounded-xl p-6 mb-8 font-sans space-y-3">
        <p className="font-medium">{error}</p>
        {inviteToken&&/^INVITE_/.test(errorCode)&&(
         <button type="button" onClick={clearInviteMode} className="inline-block border border-stone-500/50 rounded px-4 py-2 text-sm hover:opacity-80">
          {isEn?'Switch to Public Library':'공개 서재 화면으로 전환'}
         </button>
        )}
        {!inviteToken&&(!account.token||errorCode==='BOOK_AUTH_REQUIRED'||errorCode==='READER_LOGIN_REQUIRED')&&(
         <Link className="inline-block underline text-sm" href={login}>{isEn?'Sign in':'로그인하기'}</Link>
        )}
       </div>
      )}

      {!loading&&activeStaticAppendix&&!error&&canViewTimeline&&(
       <BookAppendix
        item={activeStaticAppendix}
        mode={mode}
        theme={theme}
        font={font}
        spacing={spacing}
        buildSceneHref={(id:string)=>href(id)}
       />
      )}

      {!loading&&isTimeline&&!error&&canViewTimeline&&(
       <BookTimeline
        language={language}
        buildSceneHref={(id:string)=>href(id)}
        readableSceneIds={readableSceneIds}
       />
      )}

      {!loading&&isHistory&&!error&&canViewTimeline&&(
       <BookHistory
        language={language}
        buildSceneHref={(id:string)=>href(id)}
        readableSceneIds={readableSceneIds}
       />
      )}

      {!loading&&!sceneId&&!error&&(
       <section className="py-10">
        <p className="tracking-widest text-xs uppercase opacity-60 mb-4 font-sans">THE RESONANCE OF SPACE · BOOK I</p>
        <h1 className="text-4xl font-serif mb-4">{index?.title?.[language]||(isEn?'The Resonance of Space':'공간의 공명')}</h1>
        <p className="text-lg opacity-75 font-serif mb-6">{isEn?'Architects of Spacetime · Kwang Yong Yoo':'시공간의 설계자들 · 유광용'}</p>
        {isBilingual ? (
         <div className="grid gap-6 md:grid-cols-2 border-l-2 border-stone-500/40 pl-4 mb-8">
          <blockquote className="font-serif italic text-base leading-8 opacity-85">{PROLOGUE_EPIGRAPH.ko}</blockquote>
          <blockquote lang="en" className="font-serif italic text-base leading-8 opacity-85">{PROLOGUE_EPIGRAPH.en}</blockquote>
         </div>
        ) : (
         <blockquote className="font-serif italic text-base leading-8 opacity-85 border-l-2 border-stone-500/40 pl-4 mb-8 max-w-2xl">
          {PROLOGUE_EPIGRAPH[language]}
         </blockquote>
        )}
        {isInviteActive ? (
         <div className="leading-8 mb-8 space-y-2 text-sm font-sans opacity-85">
          <p>
           {isEn
            ? `Welcome. This private preview grants access to ${scenes.length} chapter(s) through ${expiryShort} (UTC).`
            : `비공개 열람 초대로 접속하셨습니다. ${expiryShort} (UTC)까지 지정된 ${scenes.length}개 장면을 읽으실 수 있습니다.`}
          </p>
          {index?.invite?.note&&<p className="italic opacity-80">“{index.invite.note}”</p>}
         </div>
        ) : (
         <p className="leading-8 mb-8">
          {isEn
           ? <>Open chapters can be read immediately without an account.<br/>Subsequent acts are available via author invitation link or authorized reader sign-in.</>
           : <>공개 지정된 장면은 로그인 없이 바로 읽으실 수 있습니다.<br/>이후 장·절은 작가의 비공개 초대 링크 또는 열람 권한을 받은 계정으로 읽으실 수 있습니다.</>}
         </p>
        )}
        <div className="flex gap-4 flex-wrap font-sans text-sm">
         {scenes.find((s:any)=>s.canRead)&&(
          <Link className="border border-stone-500/50 rounded px-5 py-3 font-medium hover:opacity-85" href={href(scenes.find((s:any)=>s.canRead).id)}>
           {isBilingual?'영한 비교로 처음부터 읽기 →':isEn?'Start Reading →':'처음부터 읽기 →'}
          </Link>
         )}
         {canCompareBilingual&&!isBilingual&&scenes.find((s:any)=>s.canRead)&&(
          <Link className="border border-stone-500/40 rounded px-5 py-3 hover:opacity-85" href={href(scenes.find((s:any)=>s.canRead).id,'both')}>
           영한 비교로 읽기 ⇄
          </Link>
         )}
         {resume&&scenes.some((s:any)=>s.id===resume&&s.canRead)&&(
          <Link className="border border-stone-500/40 rounded px-5 py-3 hover:opacity-85" href={href(resume)}>
           {isEn?'Continue Reading':'이어 읽기'}
          </Link>
         )}
         <button type="button" onClick={()=>setSearchOpen(true)} className="border border-stone-500/40 rounded px-5 py-3 hover:opacity-85 inline-flex items-center gap-1.5">
          <span aria-hidden="true">🔍</span>
          <span>{isEn?'Search Book':'단어·문장 검색'}</span>
         </button>
        </div>
       </section>
      )}

      {body&&body.mode==='both'&&bilingualView&&(
       <>
        <p className={'text-sm font-semibold tracking-wider uppercase mb-3 font-sans '+(isActiveCrossAct?'text-amber-700 dark:text-amber-300':'opacity-70')}>
         {isActiveCrossAct
          ? `${ACTS[scenes[position]?.act]?.ko||scenes[position]?.act} — ${activeParsedCode?.badge||''} (교차 서사) · ${ACTS[scenes[position]?.act]?.en||''} — ${activeParsedCode?.badge||''}`
          : `${ACTS[scenes[position]?.act]?.ko||scenes[position]?.act} · ${ACTS[scenes[position]?.act]?.en||''}`}
        </p>
        {(bilingualView.koEpigraph||bilingualView.enEpigraph)&&(
         <div data-prologue-epigraph className="grid gap-6 md:grid-cols-2 md:gap-10 md:divide-x md:divide-stone-500/25 mb-10 pb-8 border-b border-stone-500/25" style={{fontSize:Math.max(16,font-1)}}>
          <blockquote lang="ko" className="font-serif italic leading-relaxed opacity-85">{bilingualView.koEpigraph||PROLOGUE_EPIGRAPH.ko}</blockquote>
          <blockquote lang="en" className="font-serif italic leading-relaxed opacity-85 md:pl-10">{bilingualView.enEpigraph||PROLOGUE_EPIGRAPH.en}</blockquote>
         </div>
        )}
        <div className="grid gap-3 md:grid-cols-2 md:gap-10 mb-10 pb-5 border-b border-stone-500/20">
         <h1 data-title-lang="ko" lang="ko" className="font-serif text-2xl md:text-3xl">{body.koTitle}</h1>
         <h2 data-title-lang="en" lang="en" className="font-serif text-2xl md:text-3xl opacity-90 md:pl-10">{body.enTitle}</h2>
        </div>
        <ReaderIllustrations scene={sceneId} language="ko" assets={body.illustrations||[]} token={account.token} inviteToken={inviteToken} identityKey={readingScopeKey} position="before"/>
        <div data-reader-body data-release={body.releaseId} style={{fontSize:font,lineHeight:spacing}} className={'space-y-1 '+(theme==='light'?'[&_.prose]:!text-stone-900 [&_.prose_*]:!text-stone-900':'')}>
         {bilingualView.rows.map((row,idx)=>{
          const koLabel=formatParaRange(row.koRange);
          const enLabel=formatParaRange(row.enRange);
          const koHit=activePara!==null&&rangeContains(row.koRange,activePara);
          const enHit=activePara!==null&&rangeContains(row.enRange,activePara);
          const rowHit=koHit||enHit;
          return (
           <div
            key={idx}
            id={`p${row.koRange[0]+1}`}
            data-bilingual-row={idx}
            data-ko-range={`${row.koRange[0]}-${row.koRange[1]}`}
            data-en-range={`${row.enRange[0]}-${row.enRange[1]}`}
            className={'grid grid-cols-1 gap-2.5 py-4 border-b border-stone-500/15 last:border-b-0 md:border-b-0 md:py-2.5 md:grid-cols-2 md:gap-10 md:divide-x md:divide-stone-500/25 '+(rowHit?bookStyles.paraBlockActive:'')}
           >
            <div lang="ko" className={'font-serif break-keep min-w-0 '+(showParaNums?bookStyles.paraRow:'')}>
             {showParaNums&&(
              <button
               type="button"
               data-para-num
               onClick={()=>jumpToParagraph(row.koRange[0]+1,true)}
               title={`국문 ${koLabel}번 단락 (클릭하여 강조 표시)`}
               aria-label={`국문 ${koLabel}번 단락`}
               className={bookStyles.paraNum+(koHit?' '+bookStyles.paraNumActive:'')}
              >
               {koLabel}
              </button>
             )}
             <div className={isActiveCrossAct&&idx===0?('min-w-0 '+bookStyles.spacetimeStamp):'min-w-0'}>
              <BilingualBlockText readerOnly body={row.ko}/>
             </div>
            </div>
            <div lang="en" className={'font-serif pl-3.5 border-l-2 border-stone-400/35 md:border-l-0 md:pl-8 min-w-0 opacity-95 '+(showParaNums?bookStyles.paraRow:'')}>
             {showParaNums&&(
              <button
               type="button"
               data-para-num
               onClick={()=>jumpToParagraph(row.enRange[0]+1,true)}
               title={`English ¶ ${enLabel} (click to highlight)`}
               aria-label={`English paragraph ${enLabel}`}
               className={bookStyles.paraNum+(enHit?' '+bookStyles.paraNumActive:'')}
              >
               {enLabel}
              </button>
             )}
             <div className={isActiveCrossAct&&idx===0?('min-w-0 '+bookStyles.spacetimeStamp):'min-w-0'}>
              <BilingualBlockText readerOnly body={row.en}/>
             </div>
            </div>
           </div>
          );
         })}
        </div>
        <ReaderIllustrations scene={sceneId} language="ko" assets={body.illustrations||[]} token={account.token} inviteToken={inviteToken} identityKey={readingScopeKey} position="after"/>
       </>
      )}

      {body&&body.mode!=='both'&&singleView&&(()=>{
       const {epigraph,singleParas}=singleView;
       return (
        <>
         <p className={'text-sm font-semibold tracking-wider uppercase mb-3 font-sans '+(isActiveCrossAct?'text-amber-700 dark:text-amber-300':'opacity-70')}>
          {isActiveCrossAct
           ? (isEn
              ? `${ACTS[scenes[position]?.act]?.en||scenes[position]?.act} — ${activeParsedCode?.badge||''} (Continuum Track)`
              : `${ACTS[scenes[position]?.act]?.ko||scenes[position]?.act} — ${activeParsedCode?.badge||''} (교차 서사)`)
           : (ACTS[scenes[position]?.act]?.[language]||scenes[position]?.act)}
         </p>
         {epigraph&&(
          <blockquote data-prologue-epigraph className="font-serif italic leading-relaxed opacity-85 mb-10 pb-8 border-b border-stone-500/25" style={{fontSize:Math.max(16,font-1)}}>
           {epigraph}
          </blockquote>
         )}
         <h1 data-title-lang={language} className="font-serif text-3xl mb-12">{body.title}</h1>
         <ReaderIllustrations scene={sceneId} language={language} assets={body.illustrations||[]} token={account.token} inviteToken={inviteToken} identityKey={readingScopeKey} position="before"/>
         <div data-reader-body data-release={body.releaseId} style={{fontSize:font,lineHeight:spacing}} className={'font-serif '+(theme==='light'?'[&_.prose]:!text-stone-900 [&_.prose_*]:!text-stone-900':'')}>
          {singleParas.map((para,pIdx)=>{
           const pNum=pIdx+1;
           const isHit=activePara===pNum;
           return (
            <div
             key={pIdx}
             id={`p${pNum}`}
             data-para-idx={pIdx}
             className={(showParaNums?bookStyles.paraRow:'')+(isHit?' '+bookStyles.paraBlockActive:'')}
            >
             {showParaNums&&(
              <button
               type="button"
               data-para-num
               onClick={()=>jumpToParagraph(pNum,true)}
               title={isEn?`Paragraph ${pNum} (click to highlight)`:`${pNum}번 단락 (클릭하여 강조 표시)`}
               aria-label={isEn?`Paragraph ${pNum}`:`${pNum}번 단락`}
               className={bookStyles.paraNum+(isHit?' '+bookStyles.paraNumActive:'')}
              >
               {pNum}
              </button>
             )}
             <div className={isActiveCrossAct&&pIdx===0?('min-w-0 '+bookStyles.spacetimeStamp):'min-w-0'}>
              <BilingualBlockText readerOnly body={para}/>
             </div>
            </div>
           );
          })}
         </div>
         <ReaderIllustrations scene={sceneId} language={language} assets={body.illustrations||[]} token={account.token} inviteToken={inviteToken} identityKey={readingScopeKey} position="after"/>
        </>
       );
      })()}

      {sceneId&&index&&(
       <nav aria-label={isEn?'Chapter navigation':'장면 이동'} className="flex flex-wrap gap-3 justify-between border-t border-stone-600/30 mt-14 sm:mt-16 pt-6 text-sm font-sans">
        {activeStaticAppendix ? (()=>{
         const idx=APPENDIX_ITEMS.findIndex(x=>x.id===activeStaticAppendix.id);
         const prevAppx=idx>0?APPENDIX_ITEMS[idx-1]:null;
         const nextAppx=idx>=0&&idx<APPENDIX_ITEMS.length-1?APPENDIX_ITEMS[idx+1]:null;
         return (
          <>
           {prevAppx ? (
            <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85" href={href(prevAppx.id)}>
             ← {isEn?prevAppx.shortTitle.en:prevAppx.shortTitle.ko}
            </Link>
           ) : epiScene ? (
            <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85" href={href(epiScene.id)}>
             ← {isEn?'Epilogue':'에필로그로'}
            </Link>
           ) : <span/>}
           {nextAppx ? (
            <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 font-medium hover:opacity-85 ml-auto" href={href(nextAppx.id)}>
             {isEn?nextAppx.shortTitle.en:nextAppx.shortTitle.ko} →
            </Link>
           ) : (
            <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 font-medium hover:opacity-85 ml-auto" href={href(TIMELINE_SCENE_ID)}>
             {isEn?'Book I Chronicle →':'제1권 연대기 보기 →'}
            </Link>
           )}
          </>
         );
        })() : isTimeline ? (
         <>
          <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85" href={href('EQ-NOTES')}>
           ← {isEn?'Equation Notes':'수식 읽기로'}
          </Link>
          <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 font-medium hover:opacity-85 ml-auto" href={href(HISTORY_SCENE_ID)}>
           {isEn?'Revision History →':'개정 히스토리 보기 →'}
          </Link>
         </>
        ) : isHistory ? (
         <>
          <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85" href={href(TIMELINE_SCENE_ID)}>
           ← {isEn?'Chronicle':'연대기로'}
          </Link>
          <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85 ml-auto" href={href('')}>
           {isEn?'Back to Contents':'목차로'}
          </Link>
         </>
        ) : (
         <>
          {previous ? (
           <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85" href={href(previous.id)}>
            ← {isEn?'Previous':'이전 장면'}{!previous.canRead?' · '+(previous.ready?(isEn?'Restricted':'권한 필요'):(isEn?'In preparation':'준비 중')):''}
           </Link>
          ) : <span/>}
          {next ? (
           <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 font-medium hover:opacity-85 ml-auto" href={href(next.id)}>
            {isEn?'Next':'다음 장면'} →{!next.canRead?' · '+(next.ready?(isEn?'Restricted':'권한 필요'):(isEn?'In preparation':'준비 중')):''}
           </Link>
          ) : sceneId==='EPI-OPENING'&&canViewTimeline ? (
           <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 font-medium hover:opacity-85 ml-auto" href={href('APP-A')}>
            {isEn?'Appendix A · Glossary →':'부록 A · 용어 해설 보기 →'}
           </Link>
          ) : (
           <Link className="inline-flex items-center min-h-[42px] px-3.5 py-2 rounded-lg border border-stone-500/35 hover:opacity-85 ml-auto" href={href('')}>{isEn?'Back to Contents':'목차로'}</Link>
          )}
         </>
        )}
       </nav>
      )}
     </article>
    </div>
   </div>

   <BookSearchModal
    open={searchOpen}
    onClose={()=>setSearchOpen(false)}
    uiLanguage={language}
    allowedLanguages={allowedLanguages}
    token={account.token}
    inviteToken={inviteToken}
    acts={ACTS}
    initialQuery={activeSearchQuery}
    onSelectHit={handleSelectSearchHit}
   />
  </main>
 );
}
