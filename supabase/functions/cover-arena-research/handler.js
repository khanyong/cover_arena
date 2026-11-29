import { runResearch } from './worker.js'
export function createResearchHandler({ db, serviceKey, schedulerSecret, youtubeKey, fetcher }) {
  return async req => {
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
    const authorization = req.headers.get('authorization')
    const token = authorization && /^Bearer (\S+)$/i.exec(authorization)?.[1]
    if (!token) return Response.json({ message: '로그인이 필요합니다.' }, { status: 401 })
    const body = await req.json().catch(() => ({}))
    const isService = Boolean(serviceKey && token === serviceKey)
    const isScheduler = Boolean(schedulerSecret && token === schedulerSecret)
    const action = body.action || 'run'
    let isAdmin = false
    if (!isService && !isScheduler) {
      const { data, error } = await db.auth.getUser(token)
      if (error || !data?.user || data.user.is_anonymous) return Response.json({ message: '유효한 로그인이 필요합니다.' }, { status: 401 })
      const profile = await db.from('profiles').select('is_admin').eq('id', data.user.id).single()
      if (profile.error || !profile.data?.is_admin) return Response.json({ message: '관리자 권한이 필요합니다.' }, { status: 403 })
      isAdmin = true
    }
    if (isScheduler && action !== 'run') return Response.json({ message: '예약 실행은 조사만 수행할 수 있습니다.' }, { status: 403 })
    try {
      if (action === 'settings') {
        const { data, error } = await db.from('coversong_research_settings')
          .select('search_title,enabled,interval_hours,published_title,next_run_at,last_started_at,last_success_at,last_error,last_result_count,last_added_count,lease_until').eq('id', true).single()
        if (error) throw error
        return Response.json({ success: true, settings: data })
      }
      if (action === 'configure') {
        if (typeof body.searchTitle !== 'string' || !body.searchTitle.trim() || body.searchTitle.length > 200 || typeof body.enabled !== 'boolean' || ![1, 6, 24].includes(body.intervalHours)) return Response.json({ message: '검색 타이틀과 조사 주기를 확인해주세요.' }, { status: 400 })
        const { data, error } = await db.rpc('cover_arena_configure_research', { p_title: body.searchTitle.trim(), p_enabled: body.enabled, p_interval_hours: body.intervalHours })
        if (error) throw error
        return Response.json({ success: true, settings: data })
      }
      if (action !== 'run') return Response.json({ message: 'Unknown action' }, { status: 400 })
      const seedVideoIds = body.seedVideoIds ?? []
      if (!Array.isArray(seedVideoIds) || seedVideoIds.length > 10 || !seedVideoIds.every(id => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id))) return Response.json({message:'확인할 영상 ID를 확인해주세요.'},{status:400})
      const result = await runResearch({ db, youtubeKey, fetcher, force: (isService || isAdmin) && body.force === true, seedVideoIds: [...new Set(seedVideoIds)] })
      return Response.json({ success: true, ...result })
    } catch (error) {
      const message = /^YouTube |^공개된|^자동 조사/.test(error.message || '') ? error.message : '자동 조사 처리에 실패했습니다.'
      console.error('[cover-arena-research]', message)
      return Response.json({ success: false, message }, { status: 502 })
    }
  }
}
