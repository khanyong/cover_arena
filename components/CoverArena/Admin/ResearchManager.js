import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useDiscoveryVideos } from '../../../shared/hooks/useCoverArena'
import { arenaFetch } from '../../../shared/lib/coverArenaSupabase'

const time = value => value ? new Date(value).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) : '아직 없음'
export default function ResearchManager({ summary = false, onPrepare }) {
  const queryClient = useQueryClient()
  const { data: collected = [] } = useDiscoveryVideos()
  const [title, setTitle] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [hours, setHours] = useState(24)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const { data, error, isLoading } = useQuery({
    queryKey: ['researchSettings'], refetchInterval: 30000,
    queryFn: async () => {
      const response = await arenaFetch('/api/research-settings')
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || '조사 설정을 불러오지 못했습니다.')
      return result.settings
    }
  })
  useEffect(() => {
    if (!data) return
    setTitle(data.search_title || '')
    setEnabled(data.enabled || !data.search_title)
    setHours(data.interval_hours || 24)
  }, [data?.search_title, data?.enabled, data?.interval_hours])
  const refresh = async () => {
    for (const key of ['researchSettings', 'discoveryVideos', 'competitionVideos', 'mainTitle']) await queryClient.invalidateQueries({ queryKey: [key] })
  }
  const run = async () => {
    const response = await arenaFetch('/api/research-now', { method: 'POST', body: '{}' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || '조사에 실패했습니다.')
    setMessage(result.skipped ? '이미 조사 중이거나 자동 조사가 일시 중지되어 있습니다.' : `조사 완료: ${result.count || 0}개 영상, 새 영상 ${result.added || 0}개`)
  }
  const save = async event => {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const response = await arenaFetch('/api/research-settings', { method: 'PUT', body: JSON.stringify({ searchTitle: title, enabled, intervalHours: hours }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || '설정 저장 실패')
      setMessage(enabled ? '설정을 저장했습니다. 첫 조사를 실행합니다…' : '자동 조사를 일시 중지했습니다. 기존 목록은 유지됩니다.')
      if (enabled) await run()
    } catch (error) { setMessage(error.message) } finally { await refresh(); setBusy(false) }
  }
  const runNow = async () => {
    setBusy(true); setMessage('')
    try { await run() } catch (error) { setMessage(error.message) } finally { await refresh(); setBusy(false) }
  }
  return <section className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-8" aria-labelledby="research-heading">
    <h2 id="research-heading" className="text-2xl font-bold text-white mb-2">YouTube 자동 검색</h2>
    <p className="text-gray-300 mb-4">노래 제목을 설정하면 하루 한 번 관련 커버와 새 업로드를 찾습니다. 검색 목록과 대회 투표는 따로 운영됩니다.</p>
    {error && <p role="alert" className="text-red-300 mb-3">{error.message}</p>}
    <div className="my-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="rounded-xl bg-gray-950/60 p-4"><p className="text-xs text-gray-400">수집 상태</p><p className={`mt-2 font-semibold ${data?.last_error ? 'text-amber-300' : 'text-emerald-300'}`}>{isLoading ? '확인 중' : data?.last_error ? '확인 필요' : data?.lease_until && new Date(data.lease_until) > new Date() ? '검색 진행 중' : data?.enabled ? '자동 수집 중' : '일시 중지'}</p></div>
      <div className="rounded-xl bg-gray-950/60 p-4"><p className="text-xs text-gray-400">공개 목록</p><p className="mt-2 text-xl font-bold text-white">{data?.last_result_count || 0}<span className="text-sm font-normal text-gray-400">개 영상</span></p></div>
      <div className="rounded-xl bg-gray-950/60 p-4"><p className="text-xs text-gray-400">다음 수집 · 한국 시간</p><p className="mt-2 text-sm text-white">{data?.enabled ? time(data?.next_run_at) : '일시 중지'}</p></div>
    </div>
    {summary && <p className="text-gray-300 text-sm">현재 검색어: {data?.search_title || '설정되지 않음'}</p>}
    {!summary && onPrepare && data?.search_title && <button onClick={() => onPrepare(data.search_title)} className="mb-5 rounded-full border border-violet-400/40 px-5 py-3 text-sm text-violet-200">이 검색 주제로 대회 준비 →</button>}
    {!summary && <form onSubmit={save} className="space-y-4">
      <label className="block text-gray-200">노래 제목 · 검색어
        <input aria-label="검색 타이틀" value={title} onChange={event => setTitle(event.target.value)} maxLength={200} required placeholder="예: 꿈꾸던 어른이 되었나요" className="block w-full mt-1 px-3 py-2 rounded bg-gray-900 text-white border border-gray-500" />
      </label>
      <div className="flex flex-wrap gap-6 items-center text-gray-200">
        <label>조사 주기 <select aria-label="조사 주기" value={hours} onChange={event => setHours(Number(event.target.value))} className="ml-2 px-3 py-2 rounded bg-gray-900"><option value={24}>하루 1회</option><option value={6}>6시간마다</option><option value={1}>1시간마다</option></select></label>
        <label><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} className="mr-2" />자동 조사 사용</label>
      </div>
      <div className="flex gap-3"><button disabled={busy || isLoading || Boolean(error) || !title.trim()} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">{busy ? '조사 처리 중…' : '저장 후 새 목록 만들기'}</button>
        <button type="button" onClick={runNow} disabled={busy || !data?.enabled} className="px-4 py-2 rounded bg-gray-700 text-white disabled:opacity-50">현재 설정으로 다시 수집</button></div>
    </form>}
    <div className="mt-4 text-sm text-gray-300 space-y-1"><p>자동 조사: {data?.enabled ? '사용 중' : '일시 중지'}</p><p>최근 성공: {time(data?.last_success_at)}</p><p>다음 예정: {time(data?.next_run_at)}</p><p>최근 목록: {data?.last_result_count || 0}개 · 새 영상 {data?.last_added_count || 0}개</p></div>
    {!summary && <section className="mt-6 border-t border-gray-700 pt-5"><h3 className="font-semibold text-white">수집된 커버 미리보기</h3><p className="mt-2 text-xs leading-relaxed text-gray-400">AI·가사·강의로 표시된 영상을 자동 제외합니다. 실제 가창 여부와 곡의 관련성은 공개 전 영상을 확인하세요.</p><div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">{collected.slice(0,6).map(video => <a key={video.id} href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.youtube_id)}`} target="_blank" rel="noopener noreferrer" className="flex min-w-0 gap-3 rounded-xl bg-gray-950/60 p-3 hover:bg-gray-800"><img alt="" src={video.thumbnail} className="h-16 w-24 rounded object-cover"/><div className="min-w-0"><p className="line-clamp-2 text-sm text-white">{video.title}</p><p className="mt-1 truncate text-xs text-gray-400">{video.channel} ↗</p></div></a>)}</div>{!collected.length && <p className="mt-4 text-sm text-gray-400">첫 수집을 완료하면 후보가 여기에 표시됩니다.</p>}<a href="/app#video-section" className="mt-4 inline-block text-sm text-violet-300">전체 커버 살펴보기 →</a></section>}
    {data?.last_error && <p role="alert" className="mt-3 text-red-300">수집을 완료하지 못했습니다. 기존 목록은 유지됩니다. {data.last_error}</p>}
    {message && <p role="status" className="mt-3 text-blue-200">{message}</p>}
  </section>
}
