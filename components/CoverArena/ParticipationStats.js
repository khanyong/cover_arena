import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { communityRequest, trackCommunityVisit } from '../../shared/lib/coverArenaCommunity'
export default function ParticipationStats({ competitionId }) {
 const cache=useQueryClient()
 const {data,error}=useQuery({queryKey:['arenaCommunityStats',competitionId],queryFn:()=>communityRequest('stats',{competitionId}),refetchInterval:60000})
 useEffect(()=>{trackCommunityVisit(competitionId).then(()=>cache.invalidateQueries({queryKey:['arenaCommunityStats']})).catch(()=>{})},[competitionId,cache])
 const number=value=>data?Number(value||0).toLocaleString('ko-KR'):'—'
 return <section aria-label="방문과 대회 참여 현황" className="mb-10">
  <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-gray-900/60 p-4 sm:p-6">
   {[["오늘 방문",data?.todayVisitors],["누적 방문",data?.totalVisitors],["이번 대회 투표 참여",data?.participants]].map(([label,value])=><div key={label} className="text-center"><p className="text-xl sm:text-3xl font-bold text-white">{number(value)}<span className="ml-1 text-xs font-normal text-gray-400">명</span></p><p className="mt-2 text-xs sm:text-sm text-gray-400">{label}</p></div>)}
  </div>
  {competitionId&&data?.participants===0&&<p className="mt-3 text-sm text-violet-300">마음에 드는 커버에 첫 응원을 보내보세요.</p>}
  <p className="mt-2 text-xs leading-relaxed text-gray-500">{error?'집계 정보를 잠시 불러오지 못했습니다.':`방문은 브라우저, 투표 참여는 회원 계정·익명 접속 기준의 추정치입니다.${data?.startedAt?' 방문 집계 시작 '+new Date(data.startedAt).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'}):''}`}</p>
 </section>
}
