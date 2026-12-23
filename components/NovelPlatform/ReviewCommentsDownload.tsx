import React,{useEffect,useRef,useState} from 'react';
import {commentPacketText,enrichCommentPacket} from '../../shared/lib/novelCommentExport.mjs';
export default function ReviewCommentsDownload({build,disabled=false,scopeKey}:{build:()=>any|Promise<any>;disabled?:boolean;scopeKey:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');const live=useRef(0),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;live.current++;}},[]);
 useEffect(()=>{live.current++;setMessage('');},[scopeKey]);
 async function download(format:'txt'|'json'){
  if(busy||disabled)return;const ticket=live.current;setBusy(true);setMessage('');
  try{const packet=await enrichCommentPacket(await build());if(!mounted.current||ticket!==live.current)return;
   const text=format==='txt'?commentPacketText(packet):JSON.stringify(packet,null,2)+'\n',blob=new Blob([text],{type:format==='txt'?'text/plain;charset=utf-8':'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=`${String(packet.scene).replace(/[^A-Za-z0-9가-힣_-]/g,'_')}-의견포함-${format==='txt'?'검토본':'검토자료'}.${format}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage(`저장된 의견 ${packet.comments.length}건을 본문·위치 정보와 함께 다운로드했습니다.`);
  }catch(e){if(mounted.current&&ticket===live.current)setMessage(e instanceof Error?e.message:'의견 다운로드 실패');}finally{if(mounted.current)setBusy(false);}
 }
 return <div className="my-3 space-y-2 text-sm" data-comment-export><div className="flex flex-wrap gap-3"><button type="button" disabled={disabled||busy} className="border rounded px-3 py-2 disabled:opacity-40" onClick={()=>void download('txt')}>의견 포함 검토본 TXT 다운로드</button><button type="button" disabled={disabled||busy} className="border rounded px-3 py-2 disabled:opacity-40" onClick={()=>void download('json')}>의견·위치 정보 JSON 다운로드</button></div><p className="text-xs text-zinc-400">저장된 의견과 본문을 포함합니다. 작성 중인 의견·직접 수정은 먼저 저장하세요. 이전 판본 의견은 당시 문장과 함께 구분합니다.</p>{message&&<p role="status">{message}</p>}</div>;
}
