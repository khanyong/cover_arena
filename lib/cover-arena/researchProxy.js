// Forward the user's own session to Supabase; no service-role credential is
// required or transferred to the web preview. Supabase verifies admin access.
export function createResearchProxy({ settings = false, fetcher = fetch, projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    const methods = settings ? ['GET', 'PUT'] : ['POST']
    if (!methods.includes(req.method)) return res.status(405).json({ message: 'Method not allowed' })
    const authorization = req.headers?.authorization
    if (typeof authorization !== 'string' || !/^Bearer \S+$/i.test(authorization)) return res.status(401).json({ message: '로그인이 필요합니다.' })
    if (!projectUrl) return res.status(503).json({ message: '조사 서버 연결 설정이 없습니다.' })
    const body = settings ? req.method === 'GET' ? { action: 'settings' } : { ...req.body, action: 'configure' } : { action: 'run', force: true }
    try {
      const response = await fetcher(`${projectUrl}/functions/v1/cover-arena-research`, { method: 'POST', headers: { Authorization: authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(55000) })
      const data = await response.json().catch(() => ({ message: '조사 서버 응답을 확인해주세요.' }))
      return res.status(response.status).json(data)
    } catch { return res.status(503).json({ message: '조사 서버에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.' }) }
  }
}
