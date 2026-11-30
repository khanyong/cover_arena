let loading
export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady
    const timer = setTimeout(() => { loading = null; reject(new Error('YouTube API timeout')) }, 15000)
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer)
      try { previous?.() } finally { resolve(window.YT) }
    }
    let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]')
    if (!script) { script = document.createElement('script'); script.src = 'https://www.youtube.com/iframe_api'; script.async = true; document.head.appendChild(script) }
    script.addEventListener('error', () => { clearTimeout(timer); loading = null; script.remove(); reject(new Error('YouTube API unavailable')) }, { once: true })
  })
  return loading
}
export function nextQueueVideo(queue, currentId, direction = 1) {
  const index = queue.findIndex(video => video.id === currentId)
  return index < 0 ? null : queue[index + direction] || null
}

// YouTube can emit duplicate/stale state events while a new video is loading.
// Only the currently selected, visible video may repeat or advance the queue.
export function createPlaybackStateHandler({ getCurrent, isHidden = () => false, onPlaying }) {
  let endedId = null
  return event => {
    const current = getCurrent()
    const id = current.video.youtube_id
    if (event.target.getVideoData()?.video_id !== id) return
    if (event.data === 1) { endedId = null; onPlaying?.(); return }
    if (event.data !== 0 || isHidden() || endedId === id) return
    endedId = id
    if (current.repeatOne) {
      event.target.seekTo(0, true)
      event.target.playVideo()
    } else current.onEnded?.()
  }
}

export function shufflePlaybackQueue(videos, currentId = null, random = Math.random) {
  const unique = [...new Map(videos.map(video => [video.id, video])).values()]
  const current = unique.find(video => video.id === currentId)
  const shuffled = unique.filter(video => video !== current)
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]
  }
  return current ? [current, ...shuffled] : shuffled
}
