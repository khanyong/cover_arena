import React from 'react';
import {BilingualBlockText} from './NovelBilingualReader';
export function LatestReadingStatus({pair}:{pair:any}){
 return <span role="status" className="my-2 block font-sans text-xs text-sky-300" data-latest-pair={pair.pairId}>
  {pair.wholeScene?'현재 채택본 · 국문 승인 · 영문 승인 · 로컬 반영':'최신 D1 · 국문 채택됨 · 영문 대조 검토 중'}
 </span>;
}
export default function LocalLatestPair({pair}:{pair:any}){
 return <section aria-label="최신 D1 영한 비교" data-whole-mode="both" className="py-2"><LatestReadingStatus pair={pair}/>
  {pair.paragraphs.map((p:any,i:number)=><article key={i} className="grid grid-cols-1 gap-6 py-2.5 md:grid-cols-2 md:gap-10 md:divide-x md:divide-zinc-300/40" data-latest-position={i+1}>
   <div data-latest-language="ko" data-latest-source={p.ko} className="break-keep"><BilingualBlockText body={p.ko}/></div>
   <div data-latest-language="en" data-latest-source={p.en} className="md:pl-10"><BilingualBlockText body={p.en}/></div>
  </article>)}
 </section>;
}
