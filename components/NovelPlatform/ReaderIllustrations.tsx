import {useEffect,useRef,useState} from 'react';

export default function ReaderIllustrations({scene,language,assets,token,inviteToken,identityKey,position}:{scene:string;language:'ko'|'en';assets:any[];token:string|null;inviteToken?:string|null;identityKey?:string;position:'before'|'after'}) {
 const authScope=inviteToken?'inv:'+inviteToken.slice(0,16):(identityKey||(token?'auth':'public'));
 return <div>{assets.filter(a=>a.position===position).map(a=><ReaderImage key={a.id+':'+scene+':'+authScope} scene={scene} asset={a} language={language} token={token} inviteToken={inviteToken} authScope={authScope}/>)}{position==='before'&&assets.some(a=>a.id.startsWith('ngc-')||a.id.startsWith('coats-')||a.id.startsWith('denver-'))&&<p className="text-center text-sm opacity-60 mb-10">{language==='ko'?'시설 외관과 배치는 개념적 표현이며, 거리·깊이·크기는 축척을 따르지 않습니다.':'Conceptual illustration; distances, depths and sizes are not to scale.'}</p>}</div>;
}

function ReaderImage({scene,asset,language,token,inviteToken,authScope}:{scene:string;asset:any;language:'ko'|'en';token:string|null;inviteToken?:string|null;authScope:string}) {
 const [image,setImage]=useState(''),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const tokenRef=useRef(token);
 tokenRef.current=token;
 const hasToken=Boolean(token);

 useEffect(()=>{
  const controller=new AbortController();
  let objectUrl='';
  setImage('');
  setError(false);
  const headers:Record<string,string>={};
  if(tokenRef.current)headers.Authorization='Bearer '+tokenRef.current;
  if(inviteToken)headers['X-Ros-Invite']=inviteToken;
  fetch('/api/novel-reader?scene='+encodeURIComponent(scene)+'&asset='+encodeURIComponent(asset.id)+'&lang='+language,{headers,cache:'no-store',signal:controller.signal})
   .then(async r=>{
    if(!r.ok)throw Error('IMAGE_UNAVAILABLE');
    const blob=await r.blob();
    if(!controller.signal.aborted){
     objectUrl=URL.createObjectURL(blob);
     setImage(objectUrl);
    }
   })
   .catch(()=>{
    if(!controller.signal.aborted)setError(true);
   });
  return()=>{
   controller.abort();
   if(objectUrl)URL.revokeObjectURL(objectUrl);
  };
 },[scene,asset.id,language,authScope,hasToken,inviteToken,retry]);

 const ratioStyle=asset?.width&&asset?.height?{aspectRatio:`${asset.width} / ${asset.height}`}:undefined;

 return (
  <figure data-reader-illustration={asset.id} className="my-10 mx-auto w-full max-w-[680px]">
   {image ? (
    <a href={image} target="_blank" rel="noreferrer" aria-label={language==='ko'?'삽화 크게 보기':'Enlarge illustration'}>
     <img src={image} alt={asset.caption[language]} width={asset.width} height={asset.height} style={ratioStyle} className="w-full h-auto rounded-lg border border-stone-500/30" onError={()=>setError(true)}/>
    </a>
   ) : (
    <div style={ratioStyle} className="w-full rounded-lg border border-stone-500/25 bg-stone-500/5 flex items-center justify-center px-4 text-sm opacity-75">
     {!error && <p role="status">{language==='ko'?'삽화 불러오는 중…':'Loading illustration…'}</p>}
     {error && (
      <p role="alert">
       {language==='ko'?'삽화를 불러오지 못했습니다.':'Illustration unavailable.'}{' '}
       <button type="button" onClick={()=>setRetry(v=>v+1)} className="underline">{language==='ko'?'다시 시도':'Retry'}</button>
      </p>
     )}
    </div>
   )}
   <figcaption className="text-center text-sm opacity-70 mt-3 leading-6">{asset.caption[language]}</figcaption>
  </figure>
 );
}
