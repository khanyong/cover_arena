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
