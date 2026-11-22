import {useEffect,useState} from 'react';
export default function ReaderIllustrations({scene,language,assets,token,position}:{scene:string;language:'ko'|'en';assets:any[];token:string|null;position:'before'|'after'}) {
 return <div>{assets.filter(a=>a.position===position).map(a=><ReaderImage key={a.id+':'+scene+':'+(token||'public')} scene={scene} asset={a} language={language} token={token}/>)}{position==='before'&&assets.some(a=>a.id.startsWith('ngc-'))&&<p className="text-center text-sm opacity-60 mb-10">{language==='ko'?'시설 외관과 배치는 개념적 표현이며, 거리·깊이·크기는 축척을 따르지 않습니다.':'Conceptual illustration; distances, depths and sizes are not to scale.'}</p>}</div>;
}
function ReaderImage({scene,asset,language,token}:{scene:string;asset:any;language:'ko'|'en';token:string|null}) {
 const [image,setImage]=useState(''),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{const controller=new AbortController();let objectUrl='';setImage('');setError(false);
 fetch('/api/novel-reader?scene='+encodeURIComponent(scene)+'&asset='+encodeURIComponent(asset.id),{headers:token?{Authorization:'Bearer '+token}:{},cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('IMAGE_UNAVAILABLE');const blob=await r.blob();if(!controller.signal.aborted){objectUrl=URL.createObjectURL(blob);setImage(objectUrl);}}).catch(()=>{if(!controller.signal.aborted)setError(true);});
 return()=>{controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[scene,asset.id,token,retry]);
 return <figure data-reader-illustration={asset.id} className="my-10 mx-auto w-full max-w-[680px]">{image?<a href={image} target="_blank" rel="noreferrer" aria-label={language==='ko'?'삽화 크게 보기':'Enlarge illustration'}><img src={image} alt={asset.caption[language]} width={asset.width} height={asset.height} className="w-full h-auto rounded-lg border border-stone-500/30" onError={()=>setError(true)}/></a>:!error&&<p role="status">{language==='ko'?'삽화 불러오는 중…':'Loading illustration…'}</p>}{error&&<p role="alert">{language==='ko'?'삽화를 불러오지 못했습니다.':'Illustration unavailable.'} <button onClick={()=>setRetry(v=>v+1)} className="underline">{language==='ko'?'다시 시도':'Retry'}</button></p>}<figcaption className="text-center text-sm opacity-70 mt-3 leading-6">{asset.caption[language]}</figcaption></figure>;
}
