import {useEffect,useState} from 'react';
import {supabase} from '../../shared/lib/supabase';
export function useNovelReaderAccount(){
 const [account,setAccount]=useState<{ready:boolean;token:string|null;email:string;epoch:number}>({ready:false,token:null,email:'',epoch:0});
 useEffect(()=>{let active=true;let sequence=0;
 const apply=(session:any)=>{if(active)setAccount(a=>({ready:true,token:session?.access_token||null,email:session?.user?.email||'',epoch:a.epoch+1}));};
 const {data}=supabase.auth.onAuthStateChange((_event,session)=>{sequence++;apply(session);});
 const initial=sequence;supabase.auth.getSession().then(({data})=>{if(sequence===initial)apply(data.session);}).catch(()=>apply(null));
 return()=>{active=false;data.subscription.unsubscribe();};},[]);
 return account;
}
export const readerMessage=(code:string)=>({READER_LOGIN_REQUIRED:'로그인하면 부여받은 열람 권한을 확인할 수 있습니다.',BOOK_AUTH_REQUIRED:'로그인이 만료됐습니다. 다시 로그인해 주세요.',READER_ACCESS_REQUIRED:'이 장면을 읽으려면 작가의 열람 권한이 필요합니다.',READER_NOT_READY:'독자 제공본을 준비하고 있습니다.',READER_AUTHOR_ONLY:'작가 계정으로 로그인해 주세요.',READER_REVISION_CONFLICT:'다른 창에서 변경됐습니다. 새로고침 후 다시 확인해 주세요.',READER_ORIGIN_DENIED:'요청한 사이트 주소를 확인해 주세요.'}[code]||'요청을 완료하지 못했습니다. 다시 확인해 주세요.');
