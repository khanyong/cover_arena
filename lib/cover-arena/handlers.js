const fail = (status, message) => Object.assign(new Error(message), { status })
const integer = value => (typeof value === 'number' || (typeof value === 'string' && /^[1-9]\d*$/.test(value))) && Number.isSafeInteger(Number(value)) && Number(value) > 0 && Number(value) <= 2147483647
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max

export function createArenaHandlers({ getDatabase, authenticate, guestIdentity, searchVideos }) {
  const route = (methods, action) => async (req, res) => {
    res.setHeader?.('Cache-Control', 'no-store')
    if (!methods.includes(req.method)) {
      res.setHeader?.('Allow', methods.join(', '))
      return res.status(405).json({ message: 'Method not allowed' })
    }
    try {
      return await action(getDatabase(), req, res)
    } catch (error) {
      const status = error.status || ({ '23505': 409, 'P0002': 404, '22023': 400, '42501': 403, 'P0001': 429 }[error.code]) || 500
      if (status >= 500 && !error.status) console.error('[cover-arena]', error)
      return res.status(status).json({ success: false, message: status >= 500 && !error.status ? '처리에 실패했습니다. 잠시 후 다시 시도해주세요.' : error.code === '23505' ? '이미 투표하거나 등록한 항목입니다.' : error.message })
    }
  }
  const rpc = async (db, name, args) => {
    const { data, error } = await db.rpc(name, args)
    if (error) throw error
    return data
  }
  const admin = (db, req) => authenticate(db, req, { admin: true })
  return {
    vote: route(['POST'], async (db, req, res) => {
      const user = await authenticate(db, req, { optional: true })
      const { videoId, competitionId } = req.body || {}
      if (!text(videoId, 100) || !integer(competitionId)) throw fail(400, '영상과 대회를 확인해주세요.')
      const data = await rpc(db, 'cover_arena_vote', {
        p_video_id: videoId, p_competition_id: Number(competitionId),
        p_user_id: user?.id || null, p_guest_key: user ? null : guestIdentity(req)
      })
      return res.status(200).json({ success: true, ...data })
    }),
    topicVote: route(['POST'], async (db, req, res) => {
      const user = await authenticate(db, req)
      if (!integer(req.body?.topicId)) throw fail(400, '주제를 확인해주세요.')
      const data = await rpc(db, 'cover_arena_vote_topic', { p_topic_id: Number(req.body.topicId), p_user_id: user.id })
      return res.status(200).json({ success: true, ...data })
    }),
    refresh: route(['POST'], async (db, req, res) => {
      await admin(db, req)
      const { error } = await db.functions.invoke('update-videos', { body: {} })
      if (error) throw error
      return res.status(200).json({ success: true })
    }),
    close: route(['POST'], async (db, req, res) => {
      await admin(db, req)
      await rpc(db, 'cover_arena_close', {})
      return res.status(200).json({ success: true })
    }),
    announce: route(['POST'], async (db, req, res) => {
      await admin(db, req)
      if (!integer(req.body?.competitionId)) throw fail(400, '대회를 확인해주세요.')
      const data = await rpc(db, 'cover_arena_announce', { p_competition_id: Number(req.body.competitionId) })
      return res.status(200).json({ success: true, ...data })
    }),
    title: route(['POST'], async (db, req, res) => {
      await admin(db, req)
      if (!text(req.body?.mainTitle, 500)) throw fail(400, '제목을 확인해주세요. (최대 500자)')
      await rpc(db, 'cover_arena_set_title', { p_title: req.body.mainTitle.trim() })
      return res.status(200).json({ success: true })
    }),
    execute: route(['POST'], async (db, req, res) => {
      await admin(db, req)
      const { selectedTopics, votingPeriod } = req.body || {}
      if (!Array.isArray(selectedTopics) || selectedTopics.length < 1 || selectedTopics.length > 5 || !selectedTopics.every(t => text(t, 100))) {
        throw fail(400, '주제는 1~5개, 각각 100자 이내로 선택해주세요.')
      }
      const topics = [...new Set(selectedTopics.map(t => t.trim()))]
      const start = new Date(votingPeriod?.startTime || Date.now())
      const end = new Date(votingPeriod?.endTime)
      if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end <= new Date()) throw fail(400, '대회 시작·종료 시간을 확인해주세요.')
      // Complete every external fetch before changing the active competition.
      const videos = new Map()
      const controller = new AbortController()
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(45000)])
      let collected
      try {
        collected = await Promise.all(topics.map(async topic => {
          const found = await searchVideos(topic, 100, { signal })
          if (!found.length) throw fail(422, `'${topic}'의 영상을 찾지 못했습니다.`)
          return { topic, found }
        }))
      } catch (error) {
        controller.abort()
        if (error.status === 422) throw error
        throw fail(502, 'YouTube 영상 수집에 실패했습니다. 잠시 후 다시 시도해주세요.')
      }
      for (const { topic, found } of collected) {
        for (const video of found) if (!videos.has(video.youtubeId)) videos.set(video.youtubeId, { ...video, topic })
      }
      const data = await rpc(db, 'cover_arena_start', {
        p_topics: topics, p_start: start.toISOString(), p_end: end.toISOString(), p_videos: [...videos.values()]
      })
      return res.status(200).json({ success: true, ...data, newMainTitle: topics.join(', ') })
    }),
    channels: route(['GET', 'POST', 'DELETE'], async (db, req, res) => {
      if (req.method === 'GET') {
        const { data, error } = await db.from('coversong_blocked_channels').select('*').eq('is_active', true).order('blocked_at', { ascending: false })
        if (error) throw error
        return res.status(200).json({ blockedChannels: data || [] })
      }
      const user = await admin(db, req)
      const { channel_name, channel_id, reason } = req.body || {}
      if ((!text(channel_name, 200) && !text(channel_id, 100)) || (channel_name != null && !text(channel_name, 200)) || (channel_id != null && !text(channel_id, 100)) || (reason != null && !text(reason, 1000))) throw fail(400, '채널 정보를 확인해주세요.')
      let query
      if (req.method === 'POST') {
        query = db.from('coversong_blocked_channels').insert({ channel_name: channel_name?.trim() || null, channel_id: channel_id?.trim() || null, reason: reason?.trim() || '관리자 차단', blocked_by: user.id }).select()
      } else {
        query = db.from('coversong_blocked_channels').update({ is_active: false, unblocked_at: new Date().toISOString() }).eq('is_active', true)
        if (channel_id) query = query.eq('channel_id', channel_id.trim())
        else query = query.eq('channel_name', channel_name.trim())
      }
      const { data, error } = await query
      if (error) throw error
      return res.status(200).json({ success: true, data })
    })
  }
}
