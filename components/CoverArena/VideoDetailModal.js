import { usesAutomaticCinema } from '../../shared/lib/coverArenaViewport'
import styles from './VideoDetailModal.module.css'
import YouTubePlayer from './YouTubePlayer'
import React, { useState, useEffect, useRef } from 'react';
import ReviewForm from './ReviewForm';
import ReviewList from './ReviewList';
import ReviewStats from './ReviewStats';
import { getUserVideoReview } from '../../lib/reviewApi';

export default function VideoDetailModal({ video, supportVideo = video, isOpen, onClose, user, onArenaLike, isVotingTimeReady = true, isVotingActive = false, isVotingPending = false, onNext, onPrevious, continuous = false, playbackMode = 'single', onPlaybackModeChange, autoPlay = false, onEnded, queuePosition, queueLength }) {
  const dialogRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [touchLandscape, setTouchLandscape] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(orientation: landscape) and (hover: none) and (pointer: coarse)');
    const update = () => setTouchLandscape(usesAutomaticCinema(window.navigator, query.matches));
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => { if (!isOpen) setExpanded(false); }, [isOpen]);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [supported, setSupported] = useState({});
  const supportInFlight = useRef(new Set());
  const supporter = user?.id || 'guest';
  const supportKey = `${supporter}:${supportVideo?.id}`;
  useEffect(() => {
    if (!user && supportVideo?.id) {
      try { if (localStorage.getItem(`guest_likes_${supportVideo.id}`)) setSupported(value => ({...value, [supportKey]: true})); } catch {}
    }
  }, [supportKey, user, supportVideo?.id]);
  const sendSupport = async () => {
    if (!supportVideo || !isVotingActive || isVotingPending || supported[supportKey] || supportInFlight.current.has(supportKey)) return;
    supportInFlight.current.add(supportKey);
    try {
      if (await onArenaLike?.(supportVideo)) setSupported(value => ({...value, [supportKey]: true}));
    } finally { supportInFlight.current.delete(supportKey); }
  };
  const [landscapeDetails, setLandscapeDetails] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [existingReview, setExistingReview] = useState(null);
  const [refreshReviews, setRefreshReviews] = useState(0);

  useEffect(() => {
    if (isOpen && video && user) {
      loadUserReview();
    }
  }, [isOpen, video, user]);

  useEffect(() => {
    if (!isOpen) return
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const keyboard = event => {
      if (event.key === 'Escape') { if (expanded) setExpanded(false); else closeRef.current(); }
      if (event.key === 'Tab') {
        const nodes = [...(dialogRef.current?.querySelectorAll('button:not([disabled]), a[href], iframe, input, textarea, select') || [])].filter(node => node.getClientRects().length)
        const first = nodes[0], last = nodes[nodes.length - 1]
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {event.preventDefault(); last?.focus()}
        else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus()}
      }
    }
    document.addEventListener('keydown', keyboard)
    return () => {document.body.style.overflow = overflow;document.removeEventListener('keydown', keyboard);previous?.focus()}
  }, [isOpen, expanded])
  useEffect(() => {setActiveTab('info');setShowReviewForm(false);setExistingReview(null)}, [video?.id])

  const loadUserReview = async () => {
    if (!user || !video) return;
    try {
      const review = await getUserVideoReview(user.id, video.youtube_id);
      setExistingReview(review);
    } catch (error) {
      console.error('Failed to load user review:', error);
    }
  };

  const handleReviewSubmit = (review) => {
    setShowReviewForm(false);
    setExistingReview(review);
    setRefreshReviews(prev => prev + 1);
    setActiveTab('reviews');
  };

  const handleEditReview = (review) => {
    setExistingReview(review);
    setShowReviewForm(true);
    setActiveTab('reviews');
  };

  if (!isOpen || !video) return null;

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return (num || 0).toLocaleString();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '정보 없음';
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return { bgColor: 'from-yellow-400 to-yellow-600', text: '🥇 1위' };
    if (rank === 2) return { bgColor: 'from-gray-300 to-gray-500', text: '🥈 2위' };
    if (rank === 3) return { bgColor: 'from-orange-400 to-orange-600', text: '🥉 3위' };
    return { bgColor: 'from-blue-500 to-blue-700', text: `${rank}위` };
  };

  // displayRank가 있으면 우선 사용, 없으면 rank 사용
  const actualRank = video.displayRank || video.rank;
  const rankBadge = getRankBadge(actualRank);

  return (
    <div className={`${styles.overlay} ${expanded || touchLandscape ? styles.cinema : ''} fixed inset-0 bg-black/85 flex items-center justify-center z-50 sm:p-4`} onClick={event => {if(event.target === event.currentTarget) onClose()}}>
      <div ref={dialogRef} style={{paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)'}} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="video-dialog-title" className={`${styles.dialog} ${landscapeDetails ? styles.detailsOpen : ''} bg-gray-950 sm:rounded-2xl max-w-5xl w-full h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto border border-gray-700 shadow-2xl outline-none`}>
        {/* 헤더 */}
                  <div className={`${styles.header} flex justify-between items-center px-5 py-3 border-b border-neutral-700`}>
          <h2 id="video-dialog-title" className="text-lg font-bold text-white">커버 감상</h2>
          <div className="flex items-center gap-4">
          <button onClick={() => setExpanded(true)} className="min-h-[44px] px-3 text-sm text-gray-300">⛶ 전체화면 보기</button>
          <button
            aria-label="영상 닫기" onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl font-bold"
          >
            ×
          </button>
          </div>
        </div>

        <div className={`${styles.stage} p-3 sm:p-6 border-b border-gray-800`}>
          <YouTubePlayer className={styles.player} video={video} autoPlay={autoPlay} repeatOne={playbackMode === 'one'} onEnded={onEnded} />
          <p className={`${styles.trackTitle} mt-3 line-clamp-2 text-sm font-semibold leading-relaxed text-white`}>{video.title}</p>
          <div className={`${styles.supportRow} mt-2 flex items-center justify-between gap-3`}>
            <p className="min-w-0 flex-1 break-words text-sm text-gray-400">{video.channel}</p>
            <button onClick={sendSupport}
              disabled={!supportVideo || !isVotingActive || isVotingPending || !!supported[supportKey]}
              className="min-h-[48px] shrink-0 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
              aria-label={!isVotingTimeReady ? '서버 시간 확인 중' : !supportVideo ? '대회 미참가: 감상 전용 영상' : supported[supportKey] ? '응원 완료' : isVotingPending ? '응원 보내는 중' : isVotingActive ? '이 영상 응원하기' : '응원 기간 종료'}>
              {!isVotingTimeReady ? '시간 확인 중' : !supportVideo ? '감상 전용' : supported[supportKey] ? '♥ 응원 완료' : isVotingPending ? '전송 중…' : isVotingActive ? '♡ 응원' : '기간 종료'}
              <span className="ml-2">{formatNumber((supportVideo?.arena_likes || 0) + (supportVideo?.guest_likes || 0))}</span>
            </button>
          </div>
          {!supportVideo && <p className={`${styles.supportNotice} mt-2 text-xs text-gray-400`}>현재 대회에 참가하지 않은 감상 전용 영상입니다.</p>}
          <div className={`${styles.transport} mt-4 grid grid-cols-2 gap-3`} aria-label="곡 이동">
            <button disabled={!onPrevious} onClick={onPrevious} className="min-h-[48px] rounded-xl border border-gray-600 px-4 py-3 text-sm text-white disabled:opacity-30">⏮ 이전 곡</button>
            <button disabled={!onNext} onClick={onNext} className="min-h-[48px] rounded-xl bg-violet-600 px-4 py-3 text-sm text-white disabled:opacity-30">다음 곡 ⏭</button>
          </div>
          {onPlaybackModeChange && <div className={`${styles.modes} mt-4 flex flex-wrap gap-2`} role="group" aria-label="재생 방식">{[['single','한 곡 재생'],['queue','목록 연속재생'],['shuffle','랜덤재생'],['one','한 곡 반복']].map(([mode,label]) => <button key={mode} aria-pressed={playbackMode === mode} onClick={() => onPlaybackModeChange(mode)} className={`min-h-[44px] rounded-full px-4 py-2 text-sm ${playbackMode === mode ? 'bg-violet-600 text-white' : 'border border-gray-600 text-gray-300'}`}>{label}</button>)}</div>}
          <p className={`${styles.status} mt-3 text-xs leading-relaxed text-gray-400`} role="status">{queuePosition > 0 && `${queuePosition} / ${queueLength} · `}{playbackMode === 'shuffle' && '랜덤 순서 · '}{playbackMode === 'one' ? '현재 곡이 끝나면 처음부터 다시 재생합니다.' : continuous ? onNext ? '이 곡이 끝나면 다음 곡으로 이어집니다.' : '마지막 곡입니다. 재생이 끝나면 멈춥니다.' : '이 곡이 끝나면 재생을 멈춥니다.'}</p>
        </div>
        <aside className={styles.rail} aria-label="가로 화면 재생 조작">
          <div className={styles.railControls}>
          {expanded && <button onClick={() => setExpanded(false)} aria-label="일반 보기로 돌아가기">⛶<span>일반 보기</span></button>}
          <button onClick={onClose} aria-label="영상 닫기">✕<span>닫기</span></button>
          <button disabled={!onPrevious} onClick={onPrevious} aria-label="이전 곡">⏮<span>이전</span></button>
          <button disabled={!onNext} onClick={onNext} aria-label="다음 곡">⏭<span>다음</span></button>
          {onPlaybackModeChange && <><button aria-label="랜덤재생" aria-pressed={playbackMode === 'shuffle'} onClick={() => onPlaybackModeChange(playbackMode === 'shuffle' ? 'single' : 'shuffle')}>⇄<span>랜덤재생</span></button><button aria-label="한 곡 반복" aria-pressed={playbackMode === 'one'} onClick={() => onPlaybackModeChange(playbackMode === 'one' ? 'single' : 'one')}>↻ 1<span>한곡 반복</span></button><button aria-label="목록 연속재생" aria-pressed={playbackMode === 'queue'} onClick={() => onPlaybackModeChange(playbackMode === 'queue' ? 'single' : 'queue')}>☷<span>연속재생</span></button></>}
          <button aria-label="영상 정보와 리뷰" aria-expanded={landscapeDetails} aria-controls="arena-video-details" onClick={() => setLandscapeDetails(!landscapeDetails)}>ⓘ<span>정보</span></button>
          </div>
          <button className={styles.supportButton} onClick={sendSupport}
            disabled={!supportVideo || !isVotingActive || isVotingPending || !!supported[supportKey]}
            aria-label={!isVotingTimeReady ? '서버 시간 확인 중' : !supportVideo ? '대회 미참가: 감상 전용 영상' : supported[supportKey] ? '응원 완료' : isVotingPending ? '응원 보내는 중' : isVotingActive ? '이 영상 응원하기' : '응원 기간 종료'}>
            <span aria-hidden="true" className={styles.supportHeart}>{supported[supportKey] ? '♥' : '♡'}</span>
            <span>{!isVotingTimeReady ? '시간 확인 중' : !supportVideo ? '감상 전용' : supported[supportKey] ? '응원 완료' : isVotingPending ? '전송 중…' : isVotingActive ? '응원' : '기간 종료'}</span>
            <span>{formatNumber((supportVideo?.arena_likes || 0) + (supportVideo?.guest_likes || 0))}</span>
          </button>
        </aside>
        <div id="arena-video-details" className={styles.details}>
        {/* 탭 네비게이션 */}
        <div className={`${styles.tabbar} flex border-b border-neutral-700`}>
          <button
            onClick={() => setActiveTab('info')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'info'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            감상 · 응원
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'reviews'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            리뷰
          </button>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="p-4 sm:p-6">
          {/* 정보 탭 */}
          {activeTab === 'info' && (
            <>
              <div className="grid grid-cols-1 gap-6">
            {/* 왼쪽: 썸네일 및 기본 정보 */}
            <div>
              {/* 기본 정보 */}
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-white leading-tight">
                  {video.title}
                </h3>
                <p className="text-gray-300">
                  <span className="font-semibold">채널:</span> {video.channel}
                </p>
                <p className="text-gray-300">
                  <span className="font-semibold">주제:</span> {video.topic}
                </p>
                <p className="text-gray-300">
                  <span className="font-semibold">업로드:</span> {formatDate(video.published_at || video.created_at)}
                </p>
              </div>
            </div>

            {/* 오른쪽: 통계 및 점수 */}
            <div className="space-y-6">
              {video.competition_id != null && <>
              {/* 점수 정보 */}
              <div className="bg-gradient-to-br from-blue-900/20 to-indigo-900/20 rounded-lg p-4 border border-blue-700/30">
                <h4 className="text-lg font-bold text-white mb-3">📊 점수 정보</h4>
                {isVotingActive && <p className="mb-3 text-xs leading-relaxed text-gray-400">YouTube 인기도 최대 100점에 응원 점수를 더합니다. 응원이 모일수록 점수는 오르며, 증가 폭은 점차 줄어듭니다.</p>}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {formatNumber(video.site_score)}
                    </div>
                    <div className="text-sm text-gray-300">종합 점수</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {formatNumber(video.candidate_score)}
                    </div>
                    <div className="text-sm text-gray-300">YouTube 기본점수</div>
                  </div>
                </div>
              </div>

              {/* 유튜브 통계 */}
              <div className="bg-gradient-to-br from-emerald-900/20 to-teal-900/20 rounded-lg p-4 border border-emerald-700/30">
                <h4 className="text-lg font-bold text-white mb-3">📈 유튜브 통계</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-400">
                      {formatNumber(video.views)}
                    </div>
                    <div className="text-sm text-gray-300">조회수</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pink-400">
                      {formatNumber(video.likes)}
                    </div>
                    <div className="text-sm text-gray-300">좋아요</div>
                  </div>
                </div>
              </div>

              {/* 사이트 좋아요 */}
              <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 rounded-lg p-4 border border-purple-700/30">
                <h4 className="text-lg font-bold text-white mb-3">❤️ 사이트 좋아요</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {video.arena_likes || 0}
                    </div>
                    <div className="text-sm text-gray-300">회원 좋아요</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-400">
                      {video.guest_likes || 0}
                    </div>
                    <div className="text-sm text-gray-300">비회원 좋아요</div>
                  </div>
                </div>
              </div>

              </>}

            </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-5">
                <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.youtube_id)}`} target="_blank" rel="noopener noreferrer" className="px-3 py-3 text-sm text-gray-300">YouTube에서 보기 ↗</a>
              </div>
              {/* 추가 정보 (YouTube API에서 가져온 모든 정보) */}
              {video.description && (
            <div className="mt-6 bg-gradient-to-br from-neutral-800/30 to-neutral-900/30 rounded-lg p-4 border border-neutral-700/50">
              <h4 className="text-lg font-bold text-white mb-3">📝 영상 설명</h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                {video.description.length > 300 
                  ? `${video.description.substring(0, 300)}...` 
                  : video.description
                }
              </p>
            </div>
          )}

          {/* 태그 정보 */}
          {video.tags && video.tags.length > 0 && (
            <div className="mt-6 bg-gradient-to-br from-neutral-800/30 to-neutral-900/30 rounded-lg p-4 border border-neutral-700/50">
              <h4 className="text-lg font-bold text-white mb-3">🏷️ 태그</h4>
              <div className="flex flex-wrap gap-2">
                {video.tags.slice(0, 10).map((tag, index) => (
                  <span
                    key={index}
                    className="bg-blue-600 text-white px-2 py-1 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
            </>
          )}

          {/* 리뷰 탭 */}
          {activeTab === 'reviews' && (
            <div>
              {/* 리뷰 통계 */}
              <ReviewStats videoId={video.youtube_id} />

              {/* 리뷰 작성 버튼 또는 폼 */}
              {user && !showReviewForm && (
                <div className="mb-6 text-center">
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all"
                  >
                    {existingReview ? '📝 내 리뷰 수정하기' : '✍️ 리뷰 작성하기'}
                  </button>
                  {existingReview && (
                    <p className="text-sm text-gray-400 mt-2">
                      이미 작성한 리뷰가 있습니다. 수정하실 수 있습니다.
                    </p>
                  )}
                </div>
              )}

              {/* 리뷰 작성 폼 */}
              {user && showReviewForm && (
                <div className="mb-6">
                  <ReviewForm
                    videoId={video.youtube_id}
                    existingReview={existingReview}
                    userId={user.id}
                    onSubmit={handleReviewSubmit}
                    onCancel={() => setShowReviewForm(false)}
                  />
                </div>
              )}

              {/* 로그인 안내 */}
              {!user && (
                <div className="mb-6 text-center p-6 bg-gray-800 rounded-lg">
                  <p className="text-gray-300 mb-3">리뷰를 작성하려면 로그인이 필요합니다.</p>
                  <button
                    onClick={() => window.location.href = '/auth'}
                    className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                  >
                    로그인하기
                  </button>
                </div>
              )}

              {/* 리뷰 목록 */}
              <ReviewList
                key={refreshReviews}
                videoId={video.youtube_id}
                currentUserId={user?.id}
                onEditReview={handleEditReview}
              />
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className={`${styles.footer} flex justify-between items-center p-6 border-t border-neutral-700`}>
          <div className="text-sm text-gray-400">
            영상 ID: {video.youtube_id}
          </div>
          <div className="space-x-3">
            <button
              onClick={() => window.open(`https://www.youtube.com/watch?v=${video.youtube_id}`, '_blank')}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
            >
              🎥 YouTube에서 보기
            </button>
            <button
              onClick={onClose}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors"
            >
              닫기
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
} 