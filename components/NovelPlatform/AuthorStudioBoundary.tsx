import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ReaderSessionBoundary} from './ReaderSessionBoundary';
import {useNovelReaderAccount} from './useNovelReaderAccount';
export function AuthorStudioBoundary({children}:{children:React.ReactNode}){return <ReaderSessionBoundary><AuthorGate>{children}</AuthorGate></ReaderSessionBoundary>}
function AuthorGate({children}:{children:React.ReactNode}){
 const account=useNovelReaderAccount(),[allowed,setAllowed]=useState<string|null>(null),[message,setMessage]=useState('작가 권한을 확인하고 있습니다.');
 useEffect(()=>{setAllowed(null);if(!account.ready||!account.token)return;const controller=new AbortController();
 fetch('/api/novel-reader?admin=1',{headers:{Authorization:'Bearer '+account.token},cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('작가 작업실은 작가 계정으로만 접근할 수 있습니다.');const d=await r.json();if(!controller.signal.aborted&&d.index.owner)setAllowed(account.token);}).catch(e=>{if(!controller.signal.aborted)setMessage(e.message);});return()=>controller.abort();
 },[account.ready,account.token,account.epoch]);
 if(allowed&&allowed===account.token)return <>{children}</>;
 return <main className="min-h-screen bg-zinc-950 text-stone-200 p-12"><p role="status">{message}</p><Link className="inline-block underline mt-6" href="/read/quantum-vibration-novel">독자 화면으로</Link></main>;
}
