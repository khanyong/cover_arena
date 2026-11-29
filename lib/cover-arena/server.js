import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'

let client
export function getArenaDatabase() {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) throw Object.assign(new Error('서버 설정을 확인해주세요.'), { status: 503 })
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  }
  return client
}

export async function authenticate(db, req, { optional = false, admin = false } = {}) {
  const header = req.headers?.authorization
  if (!header && optional) return null
  const token = typeof header === 'string' && /^Bearer\s+(\S+)$/i.exec(header)?.[1]
  if (!token) throw Object.assign(new Error('로그인이 필요합니다.'), { status: 401 })
  const { data, error } = await db.auth.getUser(token)
  if (error || !data?.user || data.user.is_anonymous) {
    throw Object.assign(new Error('유효한 로그인이 필요합니다.'), { status: 401 })
  }
  if (admin) {
    const { data: profile, error: profileError } = await db.from('profiles')
      .select('is_admin').eq('id', data.user.id).single()
    if (profileError) throw Object.assign(new Error('권한 확인에 실패했습니다.'), { status: 503 })
    if (!profile?.is_admin) throw Object.assign(new Error('관리자 권한이 필요합니다.'), { status: 403 })
  }
  return data.user
}

// Vercel overwrites x-forwarded-for. Local servers use the socket address;
// arbitrary proxy headers are never trusted outside the managed deployment.
export function guestIdentity(req) {
  const address = process.env.VERCEL === '1'
    ? req.headers?.['x-forwarded-for']?.split(',')[0]?.trim()
    : req.socket?.remoteAddress
  if (!address || !isIP(address)) throw Object.assign(new Error('접속 정보를 확인할 수 없습니다.'), { status: 400 })
  const key = process.env.COVER_ARENA_GUEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw Object.assign(new Error('서버 설정을 확인해주세요.'), { status: 503 })
  return createHmac('sha256', key).update(`cover-arena-guest:${address}`).digest('hex')
}
