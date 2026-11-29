import { useEffect, useRef, useState } from 'react'
import { loadYouTubeApi } from '../../shared/lib/coverArenaPlayer'

export default function YouTubePlayer({ video, autoPlay = false, onEnded }) {
  const host = useRef(null)
  const player = useRef(null)
  const lastEnded = useRef(null)
  const latest = useRef({ video, autoPlay, onEnded })
  latest.current = { video, autoPlay, onEnded }
  const [message, setMessage] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let disposed = false
    let instance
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
          onStateChange: event => {
            const id = latest.current.video.youtube_id
            if (!disposed && !document.hidden && event.data === YT.PlayerState.ENDED && event.target.getVideoData()?.video_id === id && lastEnded.current !== id) {lastEnded.current = id;latest.current.onEnded?.()}
          },
          onAutoplayBlocked: () => { if (!disposed) setMessage('자동 재생이 차단됐어요. 아래 재생 버튼을 눌러 이어 들으세요.') },
          onError: () => { if (!disposed) setMessage('이 영상은 여기서 재생할 수 없어요. 다음 커버를 선택하거나 YouTube에서 열어주세요.') }
        }
      })
    }).catch(() => { if (!disposed) setMessage('플레이어를 불러오지 못했어요. 인터넷 연결을 확인하거나 YouTube에서 열어주세요.') })
    return () => { disposed = true; player.current = null; instance?.destroy() }
  }, [])
  useEffect(() => {
    if (!ready || !player.current) return
    setMessage('')
    lastEnded.current = null
    const current = player.current
    if (autoPlay && !document.hidden) current.loadVideoById(video.youtube_id)
    else current.cueVideoById(video.youtube_id)
  }, [video.youtube_id, autoPlay, ready])
  useEffect(() => {
    const pauseWhenHidden = () => {if (document.hidden) player.current?.pauseVideo()}
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden)
  }, [])
  return <section aria-label="YouTube 영상 플레이어">
    <div ref={host} className="aspect-video min-h-[200px] w-full overflow-hidden rounded-xl bg-black [&>iframe]:h-full [&>iframe]:w-full" />
    {message && <div role="status" className="mt-3 rounded-xl border border-amber-400/30 p-3 text-sm text-gray-200"><p>{message}</p><button onClick={() => player.current?.playVideo()} className="mt-2 rounded-full bg-violet-600 px-4 py-2">▶ 재생하기</button></div>}
  </section>
}
