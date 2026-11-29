import { isHumanCover, humanCoverExclusionReason } from './eligibility.js'
const numeric = value => Math.max(0, Math.min(Number.parseInt(value, 10) || 0, 2147483647))
const score = video => video.views + video.likes * 100

export async function runResearch({ db, youtubeKey, fetcher = fetch, force = false, seedVideoIds = [] }) {
  const { data: claim, error: claimError } = await db.rpc('cover_arena_claim_research', { p_force: force })
  if (claimError) throw claimError
  if (!claim) return { skipped: true }
  const controller = new AbortController()
  let stage = 'search'
  const deadline = AbortSignal.any([controller.signal, AbortSignal.timeout(45000)])
  const youtube = async (resource, values) => {
    const query = new URLSearchParams({ ...values, key: youtubeKey })
    const response = await fetcher(`https://www.googleapis.com/youtube/v3/${resource}?${query}`, { signal: deadline })
    if (!response.ok) {
      const detail = typeof response.json === 'function' ? await response.json().catch(() => null) : null
      if (/API key expired/i.test(detail?.error?.message || '')) throw new Error('YouTube API 키가 만료되었습니다. Google Cloud에서 키를 갱신하고 조사 함수의 YOUTUBE_API_KEY에 등록해주세요.')
      const rawReason = detail?.error?.errors?.[0]?.reason
      const reason = typeof rawReason === 'string' && /^[a-zA-Z_]{1,60}$/.test(rawReason) ? `, ${rawReason}` : ''
      throw new Error(`YouTube ${resource} 요청 실패 (${response.status}${reason})`)
    }
    return response.json()
  }
  try {
    if (!youtubeKey) throw new Error('YouTube API 키가 설정되지 않았습니다.')
    const parts = claim.searchTitle.split(',').map(term => term.trim()).filter(Boolean)
    const title = parts.length > 1 && parts.every(term => /cover|커버/i.test(term)) ? parts.join('|') : claim.searchTitle
    const query = /cover|커버/i.test(title) ? title : `"${title}" cover`
    // Two pages per ordering cover more than the former first-page-only search.
    const searches = (await Promise.all(['relevance', 'date'].map(async order => {
      const pages = []; const seen = new Set(); let pageToken
      for (let page = 1; page <= 2; page++) {
        const result = await youtube('search', {part:'snippet', q:query, type:'video', maxResults:'50', order, videoEmbeddable:'true', ...(pageToken ? {pageToken} : {})})
        pages.push({page, order, result})
        if (!result.nextPageToken || seen.has(result.nextPageToken)) break
        pageToken = result.nextPageToken; seen.add(pageToken)
      }
      return pages
    }))).flat()
    stage = 'previous-list'
    let previous = []
    if (claim.previousTitle === claim.searchTitle) {
      const { data, error } = await db.from('coversong_discovery_videos').select('youtube_id').eq('is_current', true).limit(300)
      if (error) throw error
      previous = data || []
    }
    const ids = [...new Set([...seedVideoIds, ...searches.flatMap(s => (s.result.items || []).map(i => i.id?.videoId)), ...previous.map(v => v.youtube_id)].filter(Boolean))].slice(0, 600)
    const batches = []
    for (let i = 0; i < ids.length; i += 50) batches.push(ids.slice(i, i + 50))
    stage = 'video-details'
    const details = await Promise.all(batches.map(batch => youtube('videos', { part: 'snippet,statistics,status', id: batch.join(',') })))
    const videos = details.flatMap(d => d.items || []).filter(item => item.status?.embeddable !== false && item.status?.privacyStatus === 'public' && item.snippet?.liveBroadcastContent !== 'live' && isHumanCover(item, claim.searchTitle))
      .map(item => ({ youtubeId: item.id, title: item.snippet.title, channel: item.snippet.channelTitle, channelId: item.snippet.channelId,
        thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url, description: item.snippet.description,
        publishedAt: item.snippet.publishedAt, views: numeric(item.statistics?.viewCount), likes: numeric(item.statistics?.likeCount) }))
    if (!videos.length) throw new Error('공개된 재생 가능 영상을 찾지 못했습니다. 기존 목록은 유지됩니다.')
    // Retain a bounded pool while keeping room for recent uploads.
    const selected = new Map(videos.sort((a, b) => score(b) - score(a) || a.youtubeId.localeCompare(b.youtubeId)).slice(0, 250).map(v => [v.youtubeId, v]))
    for (const video of [...videos].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 50)) selected.set(video.youtubeId, video)
    stage = 'publish'
    const { data, error } = await db.rpc('cover_arena_publish_research', { p_token: claim.token, p_revision: claim.revision, p_videos: [...selected.values()] })
    if (error) throw error
    const inspections = seedVideoIds.map(id => {
      const item = details.flatMap(d => d.items || []).find(v => v.id === id)
      const exclusionReason = !item ? 'unavailable' : item.status?.privacyStatus !== 'public' ? 'not-public' : item.status?.embeddable === false ? 'not-embeddable' : item.snippet?.liveBroadcastContent === 'live' ? 'live' : humanCoverExclusionReason(item, claim.searchTitle)
      return {youtubeId:id,title:item?.snippet?.title,channel:item?.snippet?.channelTitle,channelId:item?.snippet?.channelId,exclusionReason,
        foundInFirstPages:searches.some(s => s.page === 1 && (s.result.items || []).some(v => v.id?.videoId === id)),
        foundInExpandedSearch:searches.some(s => (s.result.items || []).some(v => v.id?.videoId === id)),selected:selected.has(id)}
    })
    return { skipped: false, ...data, ...(inspections.length ? {inspections} : {}) }
  } catch (error) {
    const code = /^[A-Z0-9]{5}$/.test(error?.code || '') ? error.code : 'unknown'
    console.error('[cover-arena-research] stage:', stage, 'code:', code)
    if (stage === 'publish' && code !== 'unknown') console.error('[cover-arena-research] database:', String(error.message).slice(0, 300))
    controller.abort()
    // Never persist URLs or request bodies, which can contain API keys.
    const message = error instanceof Error && /^(YouTube |공개된)/.test(error.message) ? error.message : '자동 조사에 실패했습니다. API 설정과 실행 기록을 확인해주세요.'
    const { error: recordError } = await db.rpc('cover_arena_fail_research', { p_token: claim.token, p_revision: claim.revision, p_message: message })
    if (recordError) console.error('[cover-arena-research] Failed to record status', recordError.code)
    throw new Error(message)
  }
}
