import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { arenaVotingOpen } from '../../shared/lib/coverArenaTime.js'
import test from 'node:test'
import { createArenaHandlers } from '../../lib/cover-arena/handlers.js'
import { authenticate, guestIdentity } from '../../lib/cover-arena/server.js'
import { createArenaFetch } from '../../shared/lib/coverArenaRequest.js'
import { searchVideosByTopic } from '../../lib/youtube.js'

const adminId = '11111111-1111-4111-8111-111111111111'
const response = () => ({ code: 200, headers: {}, setHeader(k, v) { this.headers[k] = v }, status(code) { this.code = code; return this }, json(body) { this.body = body; return this } })
function fixture(overrides = {}) {
  const calls = []
  const db = {
    auth: { getUser: async token => token === 'valid' ? { data: { user: { id: adminId } } } : { error: new Error('invalid') } },
    from: () => ({ select() { return this }, eq() { return this }, single: async () => ({ data: { is_admin: true } }) }),
    rpc: async (name, args) => { calls.push({ name, args }); return { data: { competitionId: 9, totalVideos: 1 } } },
    ...overrides
  }
  const handlers = createArenaHandlers({ getDatabase: () => db, authenticate, guestIdentity: () => 'a'.repeat(64), searchVideos: async () => [{ youtubeId: 'youtube1', title: 'Cover', channel: 'Artist' }], ...overrides.dependencies })
  return { db, calls, handlers }
}
const valid = { authorization: 'Bearer valid' }

test('every administrative mutation rejects a body claiming an admin without a token', async () => {
  const { handlers, calls } = fixture()
  for (const name of ['close', 'execute', 'announce', 'title', 'refresh', 'channels']) {
    const res = response()
    await handlers[name]({ method: 'POST', headers: {}, body: { userId: adminId, channel_id: 'fake' } }, res)
    assert.equal(res.code, 401, name)
  }
  assert.equal(calls.length, 0)
})
test('valid non-admin sessions cannot mutate administration data', async () => {
  const { handlers, calls } = fixture({ from: () => ({ select() { return this }, eq() { return this }, single: async () => ({ data: { is_admin: false } }) }) })
  const res = response()
  await handlers.close({ method: 'POST', headers: valid }, res)
  assert.equal(res.code, 403)
  assert.equal(calls.length, 0)
})
test('malformed/expired tokens are rejected rather than treated as guests', async () => {
  for (const authorization of ['fake', 'Bearer invalid']) {
    const { handlers, calls } = fixture(); const res = response()
    await handlers.vote({ method: 'POST', headers: { authorization }, body: { videoId: 'v', competitionId: 1 } }, res)
    assert.equal(res.code, 401); assert.equal(calls.length, 0)
  }
})
test('guest cannot select a member identity or member vote type', async () => {
  const { handlers, calls } = fixture(); const res = response()
  await handlers.vote({ method: 'POST', headers: {}, body: { videoId: 'v', competitionId: 1, userId: adminId, likeType: 'arena' } }, res)
  assert.equal(res.code, 200)
  assert.equal(calls[0].args.p_user_id, null)
  assert.equal(calls[0].args.p_guest_key, 'a'.repeat(64))
})
test('member identity comes from Auth and cannot be overridden in the body', async () => {
  const { handlers, calls } = fixture(); const res = response()
  await handlers.vote({ method: 'POST', headers: valid, body: { videoId: 'v', competitionId: 1, userId: 'other', likeType: 'guest' } }, res)
  assert.equal(calls[0].args.p_user_id, adminId)
  assert.equal(calls[0].args.p_guest_key, null)
})
test('database conflicts are returned as conflicts', async () => {
  const { handlers } = fixture({ rpc: async () => ({ error: { code: '23505', message: 'Already voted' } }) }); const res = response()
  await handlers.vote({ method: 'POST', headers: valid, body: { videoId: 'v', competitionId: 1 } }, res)
  assert.equal(res.code, 409)
})
test('failed or empty collection performs no database mutation', async () => {
  for (const searchVideos of [async () => { throw new Error('quota') }, async () => []]) {
    const { handlers, calls } = fixture({ dependencies: { searchVideos } }); const res = response()
    await handlers.execute({ method: 'POST', headers: valid, body: { selectedTopics: ['song'], votingPeriod: { endTime: '2099-01-01' } } }, res)
    assert.ok([502, 422].includes(res.code)); assert.equal(calls.length, 0)
  }
})
test('invalid periods/topics fail before collection or writes', async () => {
  for (const body of [{ selectedTopics: ['song'], votingPeriod: { endTime: '2000-01-01' } }, { selectedTopics: [], votingPeriod: {} }, { selectedTopics: ['x'.repeat(101)] }]) {
    const { handlers, calls } = fixture(); const res = response()
    await handlers.execute({ method: 'POST', headers: valid, body }, res)
    assert.equal(res.code, 400); assert.equal(calls.length, 0)
  }
})
test('successful collection deduplicates videos and invokes one start transaction', async () => {
  const { handlers, calls } = fixture(); const res = response()
  await handlers.execute({ method: 'POST', headers: valid, body: { selectedTopics: ['song', 'song 2'], votingPeriod: { endTime: '2099-01-01' } } }, res)
  assert.equal(res.code, 200); assert.equal(calls.length, 1)
  assert.equal(calls[0].name, 'cover_arena_start'); assert.equal(calls[0].args.p_videos.length, 1)
})
test('guest identity ignores forged proxy headers outside Vercel', () => {
  const previous = { VERCEL: process.env.VERCEL, COVER_ARENA_GUEST_SECRET: process.env.COVER_ARENA_GUEST_SECRET }
  try {
    delete process.env.VERCEL; process.env.COVER_ARENA_GUEST_SECRET = 'test-only'
    const req = { socket: { remoteAddress: '127.0.0.1' }, headers: { 'x-forwarded-for': '1.2.3.4' } }
    const first = guestIdentity(req); req.headers['x-forwarded-for'] = '8.8.8.8'
    assert.equal(guestIdentity(req), first); assert.equal(first.length, 64)
  } finally { for (const [key, value] of Object.entries(previous)) { if (value == null) delete process.env[key]; else process.env[key] = value } }
})
test('YouTube pagination uses at most 50 per page and propagates failures', async () => {
  const originalFetch = globalThis.fetch; const originalKey = process.env.YOUTUBE_API_KEY
  process.env.YOUTUBE_API_KEY = 'test-key'
  const searches = []; let page = 0
  globalThis.fetch = async input => {
    const url = new URL(input)
    if (url.pathname.endsWith('/search')) {
      searches.push(Number(url.searchParams.get('maxResults'))); const start = page++ * 50
      return { ok: true, json: async () => ({ items: Array.from({ length: 50 }, (_, i) => ({ id: { videoId: `v${start + i}` } })), nextPageToken: page < 2 ? 'page2' : undefined }) }
    }
    return { ok: true, json: async () => ({ items: url.searchParams.get('id').split(',').map(id => ({ id, snippet: { title: id, channelTitle: 'c', channelId: 'channel' }, statistics: { viewCount: '100' } })) }) }
  }
  try {
    const videos = await searchVideosByTopic('song', 100)
    assert.deepEqual(searches, [50, 50]); assert.equal(videos.length, 100)
    globalThis.fetch = async () => ({ ok: false, status: 403 })
    await assert.rejects(searchVideosByTopic('song', 100), /403/)
  } finally { globalThis.fetch = originalFetch; if (originalKey == null) delete process.env.YOUTUBE_API_KEY; else process.env.YOUTUBE_API_KEY = originalKey }
})

test('browser requests attach the current session token and propagate session errors', async () => {
  const originalFetch = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, options) => { calls.push({ url, options }); return { ok: true } }
  try {
    const client = { auth: { getSession: async () => ({ data: { session: { access_token: 'fresh-token' } } }) } }
    await createArenaFetch(client)('/api/vote-video', { method: 'POST', body: '{}' })
    assert.equal(calls[0].options.headers.get('authorization'), 'Bearer fresh-token')
    assert.equal(calls[0].options.headers.get('content-type'), 'application/json')
    client.auth.getSession = async () => ({ data: { session: null } })
    await createArenaFetch(client)('/api/vote-video')
    assert.equal(calls[1].options.headers.has('authorization'), false)
    client.auth.getSession = async () => ({ error: new Error('session failed') })
    await assert.rejects(createArenaFetch(client)('/api/vote-video'), /session failed/)
    assert.equal(calls.length, 2)
  } finally { globalThis.fetch = originalFetch }
})

test('invalid IDs are rejected before writing, including coercible arrays and booleans', async () => {
  for (const competitionId of [true, [1], {}, 0, -1, 1.5, 2147483648]) {
    const { handlers, calls } = fixture(); const res = response()
    await handlers.vote({ method: 'POST', headers: valid, body: { videoId: 'v', competitionId } }, res)
    assert.equal(res.code, 400); assert.equal(calls.length, 0)
  }
})

test('voting follows the start-inclusive, end-exclusive database boundary', () => {
  const competition={status:'active',start_time:'2026-11-29T10:00:00Z',end_time:'2026-11-29T11:00:00Z'}
  assert.equal(arenaVotingOpen(competition,Date.parse(competition.start_time)-1),false)
  assert.equal(arenaVotingOpen(competition,Date.parse(competition.start_time)),true)
  assert.equal(arenaVotingOpen(competition,Date.parse(competition.end_time)-1),true)
  assert.equal(arenaVotingOpen(competition,Date.parse(competition.end_time)),false)
  assert.equal(arenaVotingOpen({...competition,status:'ended'},Date.parse(competition.start_time)),false)
})
test('Korean datetime-local input round-trips to UTC without a nine-hour shift', () => {
  const moduleUrl=new URL('../../shared/lib/coverArenaTime.js',import.meta.url).href
  const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
    import {arenaLocalDateTime,arenaDateTimeInstant} from '${moduleUrl}';
    console.log(JSON.stringify({local:arenaLocalDateTime('2026-11-29T03:45:00Z'),instant:arenaDateTimeInstant('2026-11-29T12:45'),invalid:arenaDateTimeInstant('2026-02-30T12:00'),empty:arenaDateTimeInstant('')}));
  `],{encoding:'utf8',env:{...process.env,TZ:'Asia/Seoul'}}))
  assert.deepEqual(result,{local:'2026-11-29T12:45',instant:'2026-11-29T03:45:00.000Z',invalid:'',empty:''})
})
