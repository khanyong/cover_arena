import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequire } from 'node:module'
import { createArenaHandlers } from '../../lib/cover-arena/handlers.js'
import { authenticate } from '../../lib/cover-arena/server.js'
import { setupArenaDatabase } from './fixtures/cover-arena-db.mjs'
import { loadArenaResults } from '../../shared/lib/coverArenaResults.js'
// Optional isolated PostgreSQL runtime; never connects to a remote database.
const require = createRequire(import.meta.url)
const pglitePath = process.env.COVER_ARENA_PGLITE_PATH || '@electric-sql/pglite'
const { PGlite } = require(pglitePath)
const uuid = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`
const guest = i => i.toString(16).padStart(64, '0')

async function fixture() { return setupArenaDatabase(new PGlite()) }
async function scalar(db, sql, params = []) { return (await db.query(sql, params)).rows[0] }
async function vote(db, user, competition = 1, video = 'old-video') {
  return db.query('SELECT public.cover_arena_vote($1,$2,$3,$4) result', [video, competition, user ? uuid(user) : null, user ? null : guest(1)])
}
const newVideos = [{ youtubeId: 'youtube1', title: 'New cover', channel: 'Artist', channelId: 'channel1', topic: 'new', views: 200, likes: 2 }]
const start = (db, videos = newVideos) => db.query(`SELECT public.cover_arena_start(ARRAY['new'],now(),now()+interval '1 day',$1::jsonb) result`, [JSON.stringify(videos)])

test('atomic votes, duplicates, rate limits, closed and mismatched competitions', async () => {
  const db = await fixture()
  try {
    await Promise.all(Array.from({ length: 10 }, (_, i) => vote(db, i + 1)))
    assert.equal((await scalar(db, 'SELECT arena_likes FROM public.coversong_videos')).arena_likes, 10)
    await assert.rejects(vote(db, 1), error => error.code === '23505')
    await vote(db, null)
    await assert.rejects(vote(db, null), error => error.code === '23505')
    assert.deepEqual(await scalar(db, 'SELECT arena_likes,guest_likes FROM public.coversong_videos'), { arena_likes: 10, guest_likes: 1 })
    await assert.rejects(vote(db, 12, 99), error => error.code === 'P0002')
    await db.exec("UPDATE public.coversong_competitions SET end_time=now()-interval '1 second'")
    await assert.rejects(vote(db, 12), error => error.code === '22023')
    assert.equal((await scalar(db, 'SELECT count(*)::integer n FROM public.coversong_like_history')).n, 10)
  } finally { await db.close() }
})

test('failed counter update rolls back inserted history; topic votes are atomic', async () => {
  const db = await fixture()
  try {
    await db.exec('ALTER TABLE public.coversong_videos ADD CONSTRAINT no_votes CHECK(arena_likes=0)')
    await assert.rejects(vote(db, 1))
    assert.equal((await scalar(db, 'SELECT count(*)::integer n FROM public.coversong_like_history')).n, 0)
    await db.query('SELECT public.cover_arena_vote_topic(1,$1)', [uuid(1)])
    await assert.rejects(db.query('SELECT public.cover_arena_vote_topic(1,$1)', [uuid(1)]), error => error.code === '23505')
    assert.equal((await scalar(db, 'SELECT votes_count FROM public.coversong_topics WHERE id=1')).votes_count, 1)
  } finally { await db.close() }
})

test('starting another competition preserves historical entries and final snapshots', async () => {
  const db = await fixture()
  try {
    await vote(db, 1)
    const result = (await start(db)).rows[0].result
    assert.equal(result.competitionId, 2)
    assert.deepEqual(await scalar(db, "SELECT competition_id,arena_likes FROM public.coversong_videos WHERE id='old-video'"), { competition_id: 1, arena_likes: 1 })
    assert.deepEqual(await scalar(db, "SELECT competition_id,arena_likes,guest_likes FROM public.coversong_videos WHERE id='2:youtube1'"), { competition_id: 2, arena_likes: 0, guest_likes: 0 })
    const snapshot = await scalar(db, 'SELECT results FROM public.coversong_final_results WHERE competition_id=1')
    assert.equal(snapshot.results[0].arena_likes, 1)
    await assert.rejects(db.exec("UPDATE public.coversong_videos SET site_score=999999 WHERE id='old-video'"), error => error.code === '22023')
    assert.deepEqual(await scalar(db, 'SELECT results FROM public.coversong_final_results WHERE competition_id=1'), snapshot)
    await assert.rejects(vote(db, 2), error => error.code === '22023')
  } finally { await db.close() }
})

test('invalid video insertion leaves old competition active and creates no partial rows', async () => {
  const db = await fixture()
  try {
    await assert.rejects(start(db, [{ ...newVideos[0], title: null }]))
    assert.equal((await scalar(db, 'SELECT count(*)::integer n FROM public.coversong_competitions')).n, 1)
    assert.equal((await scalar(db, 'SELECT status FROM public.coversong_competitions WHERE id=1')).status, 'active')
    assert.equal((await scalar(db, 'SELECT count(*)::integer n FROM public.coversong_final_results')).n, 0)
  } finally { await db.close() }
})

test('blocked videos are rejected for votes and excluded from frozen final results', async () => {
  const db = await fixture()
  try {
    await db.exec("INSERT INTO public.coversong_blocked_channels(channel_id,is_active) VALUES ('channel1',true); UPDATE public.coversong_videos SET channel_id='channel1'")
    await assert.rejects(vote(db, 1), error => error.code === 'P0002')
    const result = await scalar(db, 'SELECT public.cover_arena_announce(1) result')
    assert.deepEqual(result.result.results, [])
    assert.deepEqual((await scalar(db, 'SELECT public.cover_arena_announce(1) result')).result, result.result)
  } finally { await db.close() }
})

test('metrics refresh preserves votes and ignores ended competitions', async () => {
  const db = await fixture()
  try {
    await vote(db, 1); await vote(db, null)
    const stats = JSON.stringify([{ youtube_id: 'youtube1', views: 300, likes: 3 }])
    await db.query('SELECT public.cover_arena_refresh(1,$1::jsonb)', [stats])
    assert.deepEqual(await scalar(db, 'SELECT arena_likes,guest_likes,site_score FROM public.coversong_videos'), { arena_likes: 1, guest_likes: 1, site_score: 1110 })
    await db.query('SELECT public.cover_arena_announce(1)')
    await db.query('SELECT public.cover_arena_refresh(1,$1::jsonb)', [JSON.stringify([{ youtube_id: 'youtube1', views: 500, likes: 5 }])])
    assert.equal((await scalar(db, 'SELECT views FROM public.coversong_videos')).views, 300)
  } finally { await db.close() }
})

test('client roles cannot call server RPCs, write vote ledgers or grant admin to themselves', async () => {
  const db = await fixture()
  try {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`SET ROLE ${role}`)
      await assert.rejects(db.query('SELECT public.cover_arena_close()'), error => error.code === '42501')
      await assert.rejects(db.exec("INSERT INTO public.coversong_like_history(like_type) VALUES ('arena')"), error => error.code === '42501')
      await assert.rejects(db.exec("INSERT INTO public.coversong_config(key,value) VALUES ('main_title','forged')"), error => error.code === '42501')
      const changed = await db.query("UPDATE public.coversong_videos SET arena_likes=999 WHERE id='old-video' RETURNING id")
      assert.equal(changed.rows.length, 0)
      await assert.rejects(db.exec(`INSERT INTO public.profiles(id,is_admin) VALUES ('${uuid(20)}',true)`), error => error.code === '42501')
      await db.exec('RESET ROLE')
    }
    await db.exec("SET ROLE service_role; SELECT public.cover_arena_vote('old-video',1,null,repeat('a',64)); RESET ROLE")
  } finally { await db.close() }
})

 test('guest rate limit persists in the database across different videos', async () => {
  const db = await fixture()
  try {
    await db.exec(`INSERT INTO public.coversong_videos(id,youtube_id,title,channel,topic,competition_id)
      SELECT 'rate-'||i,'youtube-rate-'||i,'Cover','Artist','old',1 FROM generate_series(1,21) i`)
    for (let i=1; i<=20; i++) await vote(db, null, 1, `rate-${i}`)
    await assert.rejects(vote(db, null, 1, 'rate-21'), error => error.code === 'P0001')
    assert.equal((await scalar(db, 'SELECT count(*)::integer n FROM public.coversong_guest_votes')).n,20)
  } finally { await db.close() }
})

test('API authentication, SQL transactions and result reads work together', async () => {
  const pg = await fixture()
  const tables = new Set(['profiles','coversong_final_results','coversong_videos_filtered'])
  const db = {
    auth: { getUser: async token => token === 'member' ? { data: { user: { id: uuid(1) } } } : { error: new Error('invalid') } },
    rpc: async (name, args) => {
      assert.ok(/^cover_arena_[a-z_]+$/.test(name))
      const entries = Object.entries(args)
      try { return { data: (await pg.query(`SELECT public.${name}(${entries.map(([key], i) => `${key} => $${i+1}`).join(',')}) result`, entries.map(([, value]) => value))).rows[0].result } }
      catch (error) { return { error } }
    },
    from: table => {
      assert.ok(tables.has(table))
      const filters = []; const values = []; const orders = []
      const query = {
        select() { return query },
        eq(key,value) { assert.ok(['id','competition_id'].includes(key)); values.push(value); filters.push(`${key}=$${values.length}`); return query },
        order(key, options) { assert.ok(['site_score','id'].includes(key)); orders.push(`${key} ${options.ascending ? 'ASC' : 'DESC NULLS LAST'}`); return query },
        async execute() { try { return { data: (await pg.query(`SELECT * FROM public.${table}${filters.length ? ' WHERE '+filters.join(' AND ') : ''}${orders.length ? ' ORDER BY '+orders.join(',') : ''}`,values)).rows } } catch(error) { return { error } } },
        async single() { const result=await query.execute(); return {...result,data:result.data?.[0]} },
        async maybeSingle() { return query.single() },
        then(resolve,reject) { return query.execute().then(resolve,reject) }
      }
      return query
    }
  }
  const handlers=createArenaHandlers({getDatabase:()=>db,authenticate,guestIdentity:()=>guest(1)})
  const response=()=>({code:200,status(code){this.code=code;return this},json(body){this.body=body;return this}})
  try {
    await pg.query('INSERT INTO public.profiles(id,is_admin) VALUES($1,true)',[uuid(1)])
    const request={method:'POST',headers:{authorization:'Bearer member'},body:{videoId:'old-video',competitionId:1}}
    let res=response(); await handlers.vote(request,res); assert.equal(res.code,200); assert.equal(res.body.arena_likes,1)
    res=response(); await handlers.vote(request,res); assert.equal(res.code,409)
    let results=await loadArenaResults(db,1); assert.equal(results[0].arena_likes,1)
    res=response(); await handlers.announce({...request,body:{competitionId:1}},res)
    assert.equal(res.code,200); assert.equal(res.body.results[0].arena_likes,1)
    results=await loadArenaResults(db,1); assert.equal(results[0].final_rank,1)
    res=response(); await handlers.vote(request,res); assert.equal(res.code,400)
  } finally { await pg.close() }
})

test('scheduled end time freezes metrics before manual finalization', async () => {
  const db=await fixture()
  try {
    await db.exec("UPDATE public.coversong_competitions SET end_time=now()-interval '1 second' WHERE id=1")
    await db.query('SELECT public.cover_arena_refresh(1,$1::jsonb)',[JSON.stringify([{youtube_id:'youtube1',views:9999,likes:999}])])
    assert.deepEqual(await scalar(db,"SELECT views,likes FROM public.coversong_videos WHERE id='old-video'"),{views:100,likes:1})
  } finally { await db.close() }
})
