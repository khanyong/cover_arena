import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequire } from 'node:module'
import { setupArenaDatabase } from './fixtures/cover-arena-db.mjs'

const connectionString = process.env.COVER_ARENA_TEST_DATABASE_URL
// Explicitly opt into a disposable, loopback-only database. Never use the app's
// Supabase URL or production credentials for these concurrent connection tests.
if (connectionString) {
  const url = new URL(connectionString)
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))
  assert.equal(url.pathname, '/cover_arena_verification')
}
const require = createRequire(import.meta.url)
const { Pool } = connectionString ? require(process.env.COVER_ARENA_PG_MODULE || 'pg') : {}
const uuid = i => `00000000-0000-4000-8000-${String(i).padStart(12,'0')}`

test('PostgreSQL multiple-connection voting, refresh and finalization', { skip: !connectionString }, async t => {
  const pool = new Pool({ connectionString, max: 24 })
  const db = { exec: sql => pool.query(sql), query: (sql,args) => pool.query(sql,args) }
  const scalar = async (sql,args) => (await pool.query(sql,args)).rows[0]
  try {
    await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS auth CASCADE')
    await setupArenaDatabase(db)
    const vote = user => pool.query("SELECT public.cover_arena_vote('old-video',1,$1,null)",[uuid(user)])
    await t.test('20 simultaneous distinct votes are all counted', async () => {
      await Promise.all(Array.from({length:20},(_,i)=>vote(i+1)))
      assert.equal((await scalar("SELECT arena_likes FROM public.coversong_videos WHERE id='old-video'")).arena_likes,20)
    })
    await t.test('same member voting concurrently succeeds only once', async () => {
      const results = await Promise.allSettled([vote(21),vote(21)])
      assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
      assert.equal(results.find(r=>r.status==='rejected').reason.code,'23505')
      assert.equal((await scalar("SELECT arena_likes FROM public.coversong_videos WHERE id='old-video'")).arena_likes,21)
    })
    await t.test('simultaneous metric refresh never overwrites member votes', async () => {
      const stats=JSON.stringify([{youtube_id:'youtube1',views:500,likes:5}])
      await Promise.all([vote(22),pool.query('SELECT public.cover_arena_refresh(1,$1::jsonb)',[stats])])
      const row=await scalar("SELECT arena_likes,site_score FROM public.coversong_videos WHERE id='old-video'")
      assert.equal(row.arena_likes,22); assert.equal(row.site_score,12000)
    })
    await t.test('finalization and an in-flight vote produce one consistent result', async () => {
      const results=await Promise.allSettled([vote(23),pool.query('SELECT public.cover_arena_announce(1)')])
      const voteResult=results[0]
      assert.equal(results[1].status,'fulfilled')
      if(voteResult.status==='rejected') assert.equal(voteResult.reason.code,'22023')
      const row=await scalar("SELECT arena_likes FROM public.coversong_videos WHERE id='old-video'")
      const snapshot=await scalar('SELECT results FROM public.coversong_final_results WHERE competition_id=1')
      assert.equal(snapshot.results[0].arena_likes,row.arena_likes)
      await assert.rejects(vote(24),e=>e.code==='22023')
    })
  } finally { await pool.end() }
})
