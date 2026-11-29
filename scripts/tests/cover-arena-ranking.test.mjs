import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {createRequire} from 'node:module'
import {setupArenaDatabase} from './fixtures/cover-arena-db.mjs'
const {PGlite}=createRequire(import.meta.url)(process.env.COVER_ARENA_PGLITE_PATH||'@electric-sql/pglite')
const names=['20261129105909_cover_arena_daily_research.sql','20261129131523_cover_arena_research_video_metadata.sql','20261129144347_cover_arena_balanced_ranking.sql']
const sql=(await Promise.all(names.map(n=>fs.readFile(new URL('../../supabase/migrations/'+n,import.meta.url),'utf8')))).join('\n')
async function fixture(){const db=await setupArenaDatabase(new PGlite());await db.exec(sql);return db}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`)
test('relative ranking preserves raw metrics, bounds bases, supports zero metrics and ignores closed rounds',async()=>{
 const db=await fixture();try{
 await db.exec("UPDATE public.coversong_videos SET views=0,likes=0; SELECT public.cover_arena_recalculate_ranking(1,true)")
 close((await db.query('SELECT site_score FROM public.coversong_videos')).rows[0].site_score,0)
 await db.exec("UPDATE public.coversong_videos SET views=2070514,likes=30667; INSERT INTO public.coversong_videos(id,youtube_id,title,channel,topic,competition_id,views,likes,arena_likes,guest_likes) VALUES('fidan','fidan','Cover','Singer','old',1,631909,6683,1,1); SELECT public.cover_arena_recalculate_ranking(1,true)")
 const rows=(await db.query('SELECT * FROM public.coversong_videos ORDER BY rank')).rows
 close(rows[0].candidate_score,100);assert.equal(rows[0].id,'old-video')
 const f=rows.find(v=>v.id==='fidan');close(f.site_score,30*Math.log1p(631909)/Math.log1p(2070514)+70*Math.log1p(6683)/Math.log1p(30667)+3*Math.sqrt(3));assert.equal(f.views,631909);assert.equal(f.likes,6683)
 const before=rows.map(v=>[v.id,v.site_score,v.rank]);await db.exec("UPDATE public.coversong_competitions SET status='ended'; SELECT public.cover_arena_recalculate_ranking(1,true)");assert.deepEqual((await db.query('SELECT * FROM public.coversong_videos ORDER BY rank')).rows.map(v=>[v.id,v.site_score,v.rank]),before)
 await assert.rejects(db.exec('SET ROLE anon; SELECT public.cover_arena_recalculate_ranking(1,true)'),e=>e.code==='42501')
 }finally{await db.close()}
})
test('votes use cached YouTube base and sqrt support; research refresh recalculates bases without losing votes',async()=>{
 const db=await fixture();try{
 const uuid='00000000-0000-4000-8000-000000000001'
 await db.query("SELECT public.cover_arena_vote('old-video',1,$1,null)",[uuid]);let v=(await db.query('SELECT * FROM public.coversong_videos')).rows[0];close(v.site_score,100+3*Math.sqrt(2))
 await db.query("SELECT public.cover_arena_vote('old-video',1,null,$1)",['a'.repeat(64)]);v=(await db.query('SELECT * FROM public.coversong_videos')).rows[0];close(v.site_score,100+3*Math.sqrt(3))
 await assert.rejects(db.query("SELECT public.cover_arena_vote('old-video',1,null,$1)",['a'.repeat(64)]),e=>e.code==='23505')
 await db.exec("SELECT public.cover_arena_configure_research('old',true,24)");const claim=(await db.query('SELECT public.cover_arena_claim_research(true) result')).rows[0].result
 await db.query('SELECT public.cover_arena_publish_research($1,$2,$3::jsonb)',[claim.token,claim.revision,JSON.stringify([{youtubeId:'youtube1',title:'Cover',channel:'Singer',views:200,likes:5}])])
 v=(await db.query('SELECT * FROM public.coversong_videos')).rows[0];assert.equal(v.views,200);assert.equal(v.likes,5);assert.equal(v.arena_likes,1);assert.equal(v.guest_likes,1);close(v.candidate_score,100);close(v.site_score,100+3*Math.sqrt(3))
 }finally{await db.close()}
})
