import { useEffect, useRef, useState } from 'react'
import { loadYouTubeApi, createPlaybackStateHandler } from '../../shared/lib/coverArenaPlayer'

export default function YouTubePlayer({ video, autoPlay = false, repeatOne = false, onEnded, className }) {
  const host = useRef(null)
  const player = useRef(null)
  const latest = useRef({ video, autoPlay, repeatOne, onEnded })
  latest.current = { video, autoPlay, repeatOne, onEnded }
  const [message, setMessage] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let disposed = false
    let instance
    const onStateChange = createPlaybackStateHandler({ getCurrent: () => latest.current, isHidden: () => document.hidden, onPlaying: () => { if (!disposed) setMessage('') } })
    const mount = document.createElement('div')
    host.current.replaceChildren(mount)
    loadYouTubeApi().then(YT => {
      if (disposed) return
      instance = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com', videoId: latest.current.video.youtube_id,
        width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onReady: event => { if (disposed) return; event.target.getIframe().setAttribute('allow','accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'); player.current = event.target; setReady(true) },
          onStateChange,
          onAutoplayBlocked: event => { if (!disposed && event.target.getPlayerState() !== 1) setMessage('재생을 시작하려면 아래 ‘재생하기’를 눌러주세요.') },
          onError: () => { if (!disposed) setMessage('이 영상은 여기서 재생할 수 없어요. 다음 커버를 선택하거나 YouTube에서 열어주세요.') }
        }
      })
    }).catch(() => { if (!disposed) setMessage('플레이어를 불러오지 못했어요. 인터넷 연결을 확인하거나 YouTube에서 열어주세요.') })
    return () => { disposed = true; player.current = null; instance?.destroy() }
  }, [])
  useEffect(() => {
    if (!ready || !player.current) return
    setMessage('')
    const current = player.current
    if (autoPlay && !document.hidden) current.loadVideoById(video.youtube_id)
    else current.cueVideoById(video.youtube_id)
  }, [video.youtube_id, autoPlay, ready])
  useEffect(() => {
    const pauseWhenHidden = () => {if (document.hidden) player.current?.pauseVideo()}
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden)
  }, [])
  return <section className={className} aria-label="YouTube 영상 플레이어">
    <div ref={host} data-arena-player-frame className="aspect-video min-h-[200px] w-full overflow-hidden rounded-xl bg-black [&>iframe]:h-full [&>iframe]:w-full" />
    {message && <div role="status" className="mt-3 rounded-xl border border-amber-400/30 p-3 text-sm text-gray-200"><p>{message}</p><button onClick={() => player.current?.playVideo()} className="mt-2 rounded-full bg-violet-600 px-4 py-2">▶ 재생하기</button></div>}
  </section>
}
