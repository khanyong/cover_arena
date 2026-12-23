import {useEffect,useState} from 'react';
import {supabase} from '../../shared/lib/supabase';
import {isSameAuthIdentity} from '../../lib/novel-reader/reading-progress.mjs';
export function useNovelReaderAccount(){
 const [account,setAccount]=useState<{ready:boolean;token:string|null;userId:string;email:string;epoch:number}>({ready:false,token:null,userId:'',email:'',epoch:0});
 useEffect(()=>{let active=true;let sequence=0;
 const apply=(session:any)=>{
  if(!active)return;
  const nextToken=session?.access_token||null;
  const nextUserId=session?.user?.id||'';
  const nextEmail=session?.user?.email||'';
  const nextHas=Boolean(nextToken&&nextUserId);
  setAccount(prev=>{
   const sameIdentity=isSameAuthIdentity(
    {ready:prev.ready,hasSession:Boolean(prev.token&&prev.userId),userId:prev.userId,email:prev.email},
    {hasSession:nextHas,userId:nextUserId,email:nextEmail},
   );
   if(sameIdentity&&prev.token===nextToken&&prev.ready)return prev;
   return {
    ready:true,
    token:nextToken,
    userId:nextUserId,
    email:nextEmail,
    epoch:sameIdentity?prev.epoch:prev.epoch+1,
   };
  });
 };
 const {data}=supabase.auth.onAuthStateChange((_event,session)=>{sequence++;apply(session);});
 const initial=sequence;
 supabase.auth.getSession().then(async({data})=>{
  const sess=data?.session;
  if(!sess){if(sequence===initial)apply(null);return;}
  const {data:uData,error}=await supabase.auth.getUser();
  if(error||!uData?.user){
   await supabase.auth.signOut({scope:'local'}).catch(()=>{});
   if(sequence===initial)apply(null);
   return;
  }
  const {data:refreshed}=await supabase.auth.getSession();
  if(sequence===initial)apply(refreshed?.session||sess);
 }).catch(()=>apply(null));
 return()=>{active=false;data.subscription.unsubscribe();};},[]);
 return account;
}
export const readerMessage=(code:string,lang:'ko'|'en'='ko')=>{
 if(lang==='en'){
  return ({
   READER_LOGIN_REQUIRED:'Sign in to view scenes granted to your account.',
   BOOK_AUTH_REQUIRED:'Your session has expired. Please sign in again.',
   READER_ACCESS_REQUIRED:'Author authorization is required to read this scene.',
   READER_NOT_READY:'This chapter edition is not yet published for reading.',
   READER_AUTHOR_ONLY:'Please sign in with the author account.',
   READER_REVISION_CONFLICT:'Updated in another window. Please refresh and try again.',
   READER_ORIGIN_DENIED:'Invalid request origin.',
   INVITE_INVALID:'This invitation link is invalid.',
   INVITE_EXPIRED:'This invitation link has expired.',
   INVITE_REVOKED:'This invitation link has been revoked by the author.',
   INVITE_LANGUAGE_DENIED:'This language edition is not included in your invitation.',
   INVITE_SCENE_DENIED:'This chapter is outside your invited preview selection.',
   INVITE_DOWNLOAD_DENIED:'File downloads are disabled for preview invitations.',
  }[code]||'Unable to complete the request. Please try again.');
 }
 return ({
  READER_LOGIN_REQUIRED:'로그인하면 부여받은 열람 권한을 확인할 수 있습니다.',
  BOOK_AUTH_REQUIRED:'로그인이 만료됐습니다. 다시 로그인해 주세요.',
  READER_ACCESS_REQUIRED:'이 장면을 읽으려면 작가의 열람 권한이 필요합니다.',
  READER_NOT_READY:'독자 제공본을 준비하고 있습니다.',
  READER_AUTHOR_ONLY:'작가 계정으로 로그인해 주세요.',
  READER_REVISION_CONFLICT:'다른 창에서 변경됐습니다. 새로고침 후 다시 확인해 주세요.',
  READER_ORIGIN_DENIED:'요청한 사이트 주소를 확인해 주세요.',
  INVITE_INVALID:'유효하지 않은 초대 링크입니다.',
  INVITE_EXPIRED:'열람 유효기한이 만료된 초대 링크입니다.',
  INVITE_REVOKED:'작가에 의해 회수(차단)된 초대 링크입니다.',
  INVITE_LANGUAGE_DENIED:'이 초대 링크에 포함되지 않은 언어 판본입니다.',
  INVITE_SCENE_DENIED:'이 초대 링크의 열람 허용 범위에 포함되지 않은 장면입니다.',
  INVITE_DOWNLOAD_DENIED:'초대 열람 모드에서는 원문 파일 다운로드가 제한됩니다.',
 }[code]||'요청을 완료하지 못했습니다. 다시 확인해 주세요.');
};
