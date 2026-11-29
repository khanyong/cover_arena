import { findArenaSupportVideo } from '../../shared/lib/coverArenaSupport'
import ParticipationStats from '../../components/CoverArena/ParticipationStats'
import { arenaShareMetadata } from '../../shared/lib/coverArenaShare'
import { nextQueueVideo, shufflePlaybackQueue } from '../../shared/lib/coverArenaPlayer'
import { arenaVotingOpen, createArenaServerClock } from '../../shared/lib/coverArenaTime'
import { useState, useEffect, useMemo, useRef } from 'react'
import Head from 'next/head'
import Header from '../../components/CoverArena/Header'
import TopicSuggestionNew from '../../components/CoverArena/TopicSuggestionNew'
import VideoCards from '../../components/CoverArena/VideoCards'
import VideoTable from '../../components/CoverArena/VideoTable'
import VideoFilters from '../../components/CoverArena/VideoFilters'
import VideoDetailModal from '../../components/CoverArena/VideoDetailModal'
import Footer from '../../components/CoverArena/Footer'
import { auth, supabase, arenaFetch } from '../../shared/lib/coverArenaSupabase'
import { saveCurrentRanks, saveRankHistory } from '../../lib/rankTracker'
import {
  useActiveCompetition,
  useDiscoveryVideos,
  useCompetitionVideos,
  useMainTitle,
  useCompetitionHistory
} from '../../shared/hooks/useCoverArena'
import { useQueryClient } from '@tanstack/react-query'

export default function Home({ shareTitle = '' }) {
  const share = arenaShareMetadata(shareTitle)
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false)
  const [now, setNow] = useState(null)
  const pendingVotes = useRef(new Set())
  const [pendingVoteIds, setPendingVoteIds] = useState([])
  useEffect(() => {
    let disposed = false, clock = null, lastSync = 0;
    const abort = new AbortController();
    const sync = async () => {
      try {
        const response = await fetch('/api/arena-clock', {cache:'no-store', signal:AbortSignal.any([abort.signal, AbortSignal.timeout(10000)])});
        if (!response.ok) throw new Error('Clock unavailable');
        const data = await response.json();
        if (disposed) return;
        lastSync = performance.now();
        clock = createArenaServerClock(data.now, lastSync);
        setNow(clock(lastSync));
      } catch { /* Keep the last server anchor briefly; never trust a local wall clock. */ }
    };
    const tick = () => setNow(clock && performance.now() - lastSync < 300000 ? clock(performance.now()) : null);
    const onVisible = () => { if (!document.hidden) sync(); };
    sync();
    const timer = setInterval(tick, 1000), refresh = setInterval(sync, 30000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {disposed=true;abort.abort();clearInterval(timer);clearInterval(refresh);document.removeEventListener('visibilitychange',onVisible);};
  }, [])
  const [user, setUser] = useState(null)
  const [selectedVideo, setSelectedVideo] = useState(null)
  const playbackSource = useRef([])
  const [playbackQueue, setPlaybackQueue] = useState([])
  const [playbackMode, setPlaybackMode] = useState('single')
  const continuous = playbackMode === 'queue' || playbackMode === 'shuffle'
  const [autoPlay, setAutoPlay] = useState(false)
  const [viewMode, setViewMode] = useState('grid')
  const [feedMode, setFeedMode] = useState('auto')
  const [searchText, setSearchText] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [showHistoryModal, setShowHistoryModal] = useState(false)

  // React Query Hooks
  const { data: mainTitle } = useMainTitle();
  const { data: activeCompetition } = useActiveCompetition();
  const { data: competitionVideos = [], isLoading: competitionVideosLoading, error: competitionError, refetch: retryCompetition } = useCompetitionVideos(activeCompetition?.id);
  const { data: discoveryVideos = [], isLoading: discoveryLoading, error: discoveryError, refetch: retryDiscovery } = useDiscoveryVideos();
  const isDiscovery = feedMode === 'discovery' || (feedMode === 'auto' && (now === null ? !activeCompetition : !arenaVotingOpen(activeCompetition, now)));
  const videos = isDiscovery ? discoveryVideos : competitionVideos;
  const videosLoading = isDiscovery ? discoveryLoading : competitionVideosLoading;
  const { data: competitionHistory = [], isLoading: historyLoading } = useCompetitionHistory();

  // Derived State
  const votingPeriod = activeCompetition ? {
    startTime: activeCompetition.start_time,
    endTime: activeCompetition.end_time,
    status: activeCompetition.status
  } : {
    startTime: null,
    endTime: null,
    status: 'ended'
  };


  // Auth State
  useEffect(() => {
    setMounted(true)
    const getCurrentUser = async () => {
      const currentUser = await auth.getCurrentUser()
      setUser(currentUser)
    }
    getCurrentUser()
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Rank Tracking (Side Effect)
  useEffect(() => {
    if (videos.length > 0 && typeof window !== 'undefined') {
      saveCurrentRanks(videos);
      saveRankHistory(videos);
    }
  }, [videos]);

  // Realtime Subscription
  useEffect(() => {
    let channel = supabase
      .channel('cover-arena-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coversong_competitions' }, () => {
        for (const key of ['activeCompetition', 'competitionHistory', 'announcedCompetition', 'finalResults', 'mainTitle']) {
          queryClient.invalidateQueries({ queryKey: [key] });
        }
      });

    if (activeCompetition?.id) channel = channel
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'coversong_videos',
          filter: `competition_id=eq.${activeCompetition.id}`
        },
        (payload) => {
          // Invalidate query to refetch fresh data or optimistic update
          // For simplicity, validting query is safer
          queryClient.invalidateQueries({ queryKey: ['competitionVideos', activeCompetition.id] });
        }
      );
    channel.subscribe();

    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeCompetition?.id, queryClient]);


  const getRemainingTime = () => {
    if (!mounted || now === null) return '시간 확인 중';
    if (isDiscovery) return '자동 조사 목록';
    if (!activeCompetition) return '대기 중';

    const endTime = new Date(votingPeriod.endTime);
    const remaining = endTime - now;

    if (remaining <= 0) return '종료됨';

    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

    let result = '';
    if (days > 0) result += `${days}일 `;
    if (hours > 0 || days > 0) result += `${hours}시간 `;
    result += `${minutes}분`;
    return result.trim();
  }

  const getFilteredVideos = () => {
    if (!videos.length) return [];

    const query = searchText.trim().toLocaleLowerCase()
    const v = videos.filter(video => !query || `${video.title} ${video.channel}`.toLocaleLowerCase().includes(query))
    switch (activeFilter) {
      case 'trending': return v.sort((a,b) => (b.views || 0) - (a.views || 0))
      case 'recent': return v.sort((a,b) => Date.parse(b.published_at || b.created_at || 0) - Date.parse(a.published_at || a.created_at || 0))
      case 'arena-likes': return v.sort((a,b) => (b.arena_likes || 0) - (a.arena_likes || 0))
      default: return v.sort((a,b) => (b.site_score || 0) - (a.site_score || 0))
    }
  };

  const filteredVideos = useMemo(() => getFilteredVideos(), [videos, activeFilter, searchText]);
  const selectedVideoDetails = selectedVideo ? videos.find(video => video.id === selectedVideo.id) || selectedVideo : null;
  const supportVideo = findArenaSupportVideo(selectedVideoDetails, activeCompetition, competitionVideos);
  const openVideo = (video, playAll = false) => {
    playbackSource.current = [...filteredVideos]
    setPlaybackQueue([...filteredVideos])
    setPlaybackMode(playAll ? 'queue' : 'single')
    setAutoPlay(playAll)
    setSelectedVideo(video)
  }
  const startRandomPlayback = () => {
    const queue = shufflePlaybackQueue(filteredVideos)
    if (!queue.length) return
    playbackSource.current = [...filteredVideos]
    setPlaybackQueue(queue)
    setPlaybackMode('shuffle')
    setAutoPlay(true)
    setSelectedVideo(queue[0])
  }
  const changePlaybackMode = mode => {
    if (mode === 'shuffle' && playbackMode !== 'shuffle') {
      setPlaybackQueue(shufflePlaybackQueue(playbackSource.current, selectedVideo?.id))
    } else if (mode === 'queue') setPlaybackQueue([...playbackSource.current])
    setPlaybackMode(mode)
  }
  const moveVideo = direction => {
    const next = nextQueueVideo(playbackQueue, selectedVideo?.id, direction)
    if (next) {setAutoPlay(true);setSelectedVideo(next)}
  }
  const nextVideo = nextQueueVideo(playbackQueue, selectedVideo?.id)
  const previousVideo = nextQueueVideo(playbackQueue, selectedVideo?.id, -1)

  // 날짜 포맷
  const formatDateTime = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // 좋아요 핸들러
  const handleArenaLike = async (video) => {
    if (!arenaVotingOpen(activeCompetition, now) || video.competition_id !== activeCompetition?.id) {
      alert('현재 투표할 수 없는 대회입니다.');
      return;
    }
    if (pendingVotes.current.has(video.id)) return;
    if (!user) {
      const guestLikesKey = `guest_likes_${video.id}`;
      if (localStorage.getItem(guestLikesKey)) {
        alert('이미 이 영상에 투표하셨습니다.');
        return;
      }
    }

    pendingVotes.current.add(video.id);
    setPendingVoteIds([...pendingVotes.current]);
    try {
      const response = await arenaFetch('/api/vote-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          competitionId: video.competition_id
        })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || '오류 발생');
        return;
      }

      if (data.success) {
        if (!user) localStorage.setItem(`guest_likes_${video.id}`, 'true');
        // React Query가 실시간 구독 또는 invalidateQueries로 업데이트 처리함
        // 즉각적인 피드백을 위해 invalidate 호출
        queryClient.invalidateQueries({ queryKey: ['competitionVideos', activeCompetition?.id] });
        queryClient.invalidateQueries({ queryKey: ['arenaCommunityStats'] });
        return true;
      }
    } catch (e) {
      console.error(e);
      alert('투표 중 오류가 발생했습니다.');
    } finally {
      pendingVotes.current.delete(video.id);
      setPendingVoteIds([...pendingVotes.current]);
    }
  };

  const handleTopicChange = () => alert('주제 변경은 Admin 페이지에서만 가능합니다.');

  return (
    <div className="min-h-screen bg-gray-950">
      <Head>
        <title>{mainTitle ? `${mainTitle} · Cover Arena` : share.title}</title>
        <meta name="description" content={share.description} />
        <link rel="canonical" href={share.url} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Cover Arena" />
        <meta property="og:locale" content="ko_KR" />
        <meta property="og:title" content={share.title} />
        <meta property="og:description" content={share.description} />
        <meta property="og:url" content={share.url} />
        <meta property="og:image" content={share.image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:alt" content="Cover Arena — 같은 곡, 새로운 목소리. 커버 감상과 응원" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={share.title} />
        <meta name="twitter:description" content={share.description} />
        <meta name="twitter:image" content={share.image} />
      </Head>

      <Header mainTitle={isDiscovery ? (videos[0]?.topic || mainTitle) : (activeCompetition?.topic || mainTitle)} onTopicChange={handleTopicChange} user={user} />

      <main className="container mx-auto px-4 py-8 md:py-12">
        <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950 via-gray-900 to-gray-950 px-6 py-10 md:px-12 md:py-16 mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">이번에 함께 들을 노래</p>
          <h1 className="mt-4 max-w-3xl text-3xl md:text-5xl font-bold leading-tight tracking-tight text-white">{mainTitle || '같은 곡, 새로운 목소리.'}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-300">같은 노래도, 부르는 사람에 따라 다른 이야기가 됩니다.<br className="hidden sm:block" /> 마음에 닿는 커버를 찾아 감상해 보세요.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#video-section" className="rounded-full bg-violet-500 px-6 py-3 font-semibold text-white hover:bg-violet-400">커버 감상하기 ↓</a>
            <button onClick={() => setShowHistoryModal(true)} className="rounded-full border border-gray-600 px-5 py-3 text-sm text-gray-200">지난 대회 보기</button>
          </div>
          <p className="mt-6 text-xs text-gray-400">하루 한 번 새 영상을 찾습니다{discoveryVideos[0]?.updated_at && ` · 최근 갱신 ${formatDateTime(discoveryVideos[0].updated_at)}`}</p>
        </section>
        <section className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gray-900 p-5">
          <div><p className="text-xs text-violet-300">{activeCompetition ? '대회 소식' : '다음 무대를 준비하고 있어요'}</p><h2 className="mt-1 text-lg font-semibold text-white">{activeCompetition?.topic || '먼저 커버를 감상해 보세요'}</h2><p className="mt-1 text-sm text-gray-400">{activeCompetition ? (mounted && arenaVotingOpen(activeCompetition, now) ? '투표 진행 중 · 대회 탭에서 응원할 수 있어요' : '대회 일정과 결과를 확인하세요') : '대회가 열리면 참가 영상에 응원할 수 있습니다.'}</p></div>
          {activeCompetition && <button onClick={() => {setFeedMode('competition');setSearchText('');setActiveFilter('all');document.getElementById('video-section')?.scrollIntoView({behavior:'smooth'})}} className="rounded-full border border-violet-400/40 px-5 py-3 text-sm text-violet-200">대회 확인하기 →</button>}
        </section>

        <ParticipationStats competitionId={activeCompetition?.id} />
        {/* 메인 컨텐츠 */}
        {/* 메인 컨텐츠 */}
        <div className="space-y-12">
          <div id="video-section">
            <div className="flex gap-2 mb-4" role="group" aria-label="영상 목록 선택">
              <button type="button" onClick={() => {setFeedMode('discovery');setActiveFilter('all');setSearchText('')}} aria-pressed={isDiscovery} className={`px-4 py-2 rounded text-white ${isDiscovery ? 'bg-blue-600' : 'bg-gray-700'}`}>커버 둘러보기</button>
              <button type="button" onClick={() => {setFeedMode('competition');setActiveFilter('all');setSearchText('')}} aria-pressed={!isDiscovery} className={`px-4 py-2 rounded text-white ${!isDiscovery ? 'bg-blue-600' : 'bg-gray-700'}`}>대회 · 응원하기</button>
            </div>
            <div className="flex flex-wrap gap-4 justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">{isDiscovery ? '새로운 목소리를 발견하세요' : '참가 영상'} ({videos.length})</h2>
              <div className="flex gap-2 bg-gray-800 p-1 rounded-lg">
                <button aria-label="표로 보기" aria-pressed={viewMode === 'table'} onClick={() => setViewMode('table')} className={`p-2 rounded ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>📋</button>
                <button aria-label="카드로 보기" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')} className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>田</button>
              </div>
            </div>

            <label className="mb-5 block"><span className="sr-only">목록에서 제목 또는 채널 검색</span><input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="제목이나 채널로 찾아보세요" className="w-full md:max-w-md rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white focus:border-violet-400" /></label>
            <div className="mb-5 flex flex-wrap items-center gap-3"><button disabled={!filteredVideos.length || videosLoading} onClick={() => openVideo(filteredVideos[0], true)} className="rounded-full bg-violet-600 px-5 py-3 font-semibold text-white disabled:opacity-40">▶ 연속재생</button><button disabled={!filteredVideos.length || videosLoading} onClick={startRandomPlayback} className="rounded-full border border-violet-400/50 px-5 py-3 font-semibold text-violet-200 disabled:opacity-40">⇄ 랜덤재생</button><p className="text-xs text-gray-400">현재 목록 {filteredVideos.length}개 · 순서대로 또는 무작위로 이어 들어요.</p></div>
            <VideoFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} isDiscovery={isDiscovery} totalVideos={videos.length} filteredCount={filteredVideos.length} />

            {(isDiscovery ? discoveryError : competitionError) ? (
              <div role="alert" className="rounded-2xl border border-amber-500/30 bg-gray-900 p-8 text-gray-200"><p>영상 목록을 불러오지 못했어요.</p><button onClick={() => isDiscovery ? retryDiscovery() : retryCompetition()} className="mt-4 rounded-full bg-violet-600 px-5 py-3 text-white">다시 불러오기</button></div>
            ) : videosLoading ? (
              <div className="text-center text-white py-10">영상 로딩 중...</div>
            ) : filteredVideos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-700 py-16 text-center text-gray-300"><p>{searchText ? '검색어에 맞는 영상이 없어요.' : isDiscovery ? '이 노래의 커버를 준비하고 있어요.' : '아직 공개된 참가 영상이 없어요.'}</p><p className="mt-2 text-sm text-gray-500">{searchText ? '다른 제목이나 채널명으로 찾아보세요.' : '커버 둘러보기에서 먼저 음악을 즐겨보세요.'}</p></div>
            ) : viewMode === 'table' ? (
              <VideoTable videos={filteredVideos} onVideoClick={openVideo} />
            ) : (
              <VideoCards videos={filteredVideos} onVideoClick={openVideo} />
            )}
          </div>
          <section className="border-t border-white/10 pt-8"><TopicSuggestionNew user={user} /></section>
        </div>
      </main>

      <Footer />

      {selectedVideoDetails && (
        <VideoDetailModal
          video={selectedVideoDetails}
          onNext={nextVideo ? () => moveVideo(1) : undefined}
          onPrevious={previousVideo ? () => moveVideo(-1) : undefined}
          continuous={continuous}
          playbackMode={playbackMode}
          onPlaybackModeChange={changePlaybackMode}
          autoPlay={autoPlay}
          onEnded={() => {if (continuous && nextVideo) {setAutoPlay(true);setSelectedVideo(nextVideo)}}}
          queuePosition={playbackQueue.findIndex(v => v.id === selectedVideoDetails.id) + 1}
          queueLength={playbackQueue.length}
          isOpen={true}
          onClose={() => setSelectedVideo(null)}
          user={user}
          onArenaLike={handleArenaLike}
          supportVideo={supportVideo}
          isVotingTimeReady={now !== null}
          isVotingActive={arenaVotingOpen(activeCompetition, now)}
          isVotingPending={pendingVoteIds.includes(supportVideo?.id)}
        />
      )}

      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={() => setShowHistoryModal(false)}>
          <div className="bg-gray-800 p-6 rounded-lg max-w-2xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">지난 대회 기록</h2>
            <div className="space-y-2">
              {competitionHistory.map(comp => (
                <div key={comp.id} className="bg-gray-700 p-3 rounded flex justify-between text-white">
                  <span>{comp.topic}</span>
                  <span className="text-sm text-gray-400">{new Date(comp.end_time).toLocaleDateString()} 종료</span>
                </div>
              ))}
              {competitionHistory.length === 0 && <p className="text-gray-400">기록이 없습니다.</p>}
            </div>
            <button onClick={() => setShowHistoryModal(false)} className="mt-4 w-full py-2 bg-gray-600 text-white rounded">닫기</button>
          </div>
        </div>
      )}
    </div>
  )
}
// Link crawlers do not execute React effects. Put the current title in the
// initial HTML, and refresh the public metadata without a new deployment.
export async function getStaticProps() {
  let shareTitle = ''
  try {
    const {data,error} = await supabase.from('coversong_config').select('value').eq('key','main_title')
      .order('created_at',{ascending:false}).limit(1).maybeSingle().abortSignal(AbortSignal.timeout(3000))
    if (!error) shareTitle = data?.value || ''
  } catch { /* Keep the brand card available if the public config is unavailable. */ }
  return {props:{shareTitle},revalidate:60}
}
