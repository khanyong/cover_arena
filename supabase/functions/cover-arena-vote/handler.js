const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' }
export function createVoteHandler({ db, guestSecret }) {
  return async req => {
    const reply = (status, body) => Response.json(body, {status, headers: cors})
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors})
    if (req.method !== 'POST') return reply(405,{message:'Method not allowed'})
    const body = await req.json().catch(() => null)
    if (!body || typeof body.videoId !== 'string' || !/^[A-Za-z0-9_:-]{1,200}$/.test(body.videoId) || !Number.isInteger(body.competitionId) || body.competitionId < 1) return reply(400,{message:'영상과 대회 정보를 확인해주세요.'})
    let userId = null, guestKey = null
    const auth = req.headers.get('authorization')
    if (auth) {
      const token = /^Bearer (\S+)$/i.exec(auth)?.[1]
      if (!token) return reply(401,{message:'로그인을 다시 확인해주세요.'})
      const {data,error} = await db.auth.getUser(token)
      if (error || !data?.user || data.user.is_anonymous) return reply(401,{message:'로그인을 다시 확인해주세요.'})
      userId = data.user.id
    } else {
      // The gateway appends the connection address. Ignore caller-supplied prefixes.
      const ip = req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
      if (!guestSecret || !ip || !/^[0-9a-f:.]{3,100}$/i.test(ip)) return reply(400,{message:'접속 정보를 확인하지 못했습니다. 로그인 후 응원해주세요.'})
      const encoder = new TextEncoder()
      const key = await crypto.subtle.importKey('raw',encoder.encode(guestSecret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
      const signature = await crypto.subtle.sign('HMAC',key,encoder.encode('cover-arena-guest:'+ip))
      guestKey = [...new Uint8Array(signature)].map(x=>x.toString(16).padStart(2,'0')).join('')
    }
    const {data,error} = await db.rpc('cover_arena_vote',{p_video_id:body.videoId,p_competition_id:body.competitionId,p_user_id:userId,p_guest_key:guestKey})
    if (error) {
      const status = error.code === '23505' ? 409 : error.code === 'P0001' ? 429 : error.code === 'P0002' ? 404 : error.code === '22023' ? 400 : 503
      return reply(status,{message:status===409?'이미 응원한 영상입니다.':status===429?'잠시 후 다시 응원해주세요.':status===404?'참가 영상을 찾을 수 없습니다.':status===400?'투표 기간이 아니거나 참여할 수 없는 영상입니다.':'응원 처리에 실패했습니다. 잠시 후 다시 시도해주세요.'})
    }
    return reply(200,{success:true,...data})
  }
}
