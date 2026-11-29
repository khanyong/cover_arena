import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {createRequire} from 'node:module'
import {webcrypto} from 'node:crypto'
import {setupArenaDatabase} from './fixtures/cover-arena-db.mjs'
import {createCommunityHandler} from '../../supabase/functions/cover-arena-community/handler.js'
globalThis.crypto ||= webcrypto
const {PGlite}=createRequire(import.meta.url)(process.env.COVER_ARENA_PGLITE_PATH||'@electric-sql/pglite')
const migration=await fs.readFile(new URL('../../supabase/migrations/20261129125959_cover_arena_guest_community.sql',import.meta.url),'utf8')
const actor='a'.repeat(64),other='b'.repeat(64),ip='c'.repeat(64)
async function fixture(){const db=await setupArenaDatabase(new PGlite());await db.exec(migration);return db}
async function action(db,name,payload={},options={}){return(await db.query('select public.cover_arena_community_action($1,$2,$3,$4::jsonb,$5,$6) result',[name,options.actor||actor,options.ip||ip,JSON.stringify(payload),options.admin||false,options.member||false])).rows[0].result}
const song={kind:'song',title:'좋은 노래',artist:'가수',body:'함께 듣고 싶어요',nickname:'방문자'}
test('guests can recommend, discuss and react once; public responses never expose hashes',async()=>{
 const db=await fixture();try{
  const post=await action(db,'post',song)
  await action(db,'comment',{postId:post.postId,body:'좋아요',nickname:'동료'},{actor:other})
  await action(db,'react',{postId:post.postId},{actor:other});await action(db,'react',{postId:post.postId},{actor:other})
  const feed=await action(db,'feed');assert.equal(feed.posts[0].likes,1);assert.equal(feed.posts[0].comments,1);assert.equal(feed.posts[0].mine,true);assert.ok(!JSON.stringify(feed).includes(actor));assert.ok(!JSON.stringify(feed).includes(ip))
  assert.equal((await action(db,'comments',{postId:post.postId})).comments[0].body,'좋아요')
  await assert.rejects(action(db,'remove',{postId:post.postId},{actor:other}),e=>e.code==='42501')
  await action(db,'moderate',{postId:post.postId,status:'hidden',reply:''},{admin:true});assert.equal((await action(db,'feed')).posts.length,0)
 }finally{await db.close()}
})
test('login-only switch is enforced at the database while reading stays public through the server',async()=>{
 const db=await fixture();try{
  await assert.rejects(action(db,'configure',{guestEnabled:false}),e=>e.code==='42501')
  await action(db,'configure',{guestEnabled:false},{admin:true})
  await assert.rejects(action(db,'post',song),e=>e.code==='42501')
  await action(db,'post',song,{member:true});assert.equal((await action(db,'feed')).posts.length,1)
 }finally{await db.close()}
})
test('repeat visits count one browser per day; vote participants use distinct identities across videos',async()=>{
 const db=await fixture();try{
  await action(db,'visit',{visitorKey:actor,competitionId:1});await action(db,'visit',{visitorKey:actor,competitionId:1});await action(db,'visit',{visitorKey:other,competitionId:1})
  const stats=await action(db,'stats',{competitionId:1});assert.equal(stats.todayVisitors,2);assert.equal(stats.totalVisitors,2)
  await db.query("insert into public.coversong_guest_votes(guest_key,video_id,competition_id) values($1,'old-video',1)",[actor]);assert.equal((await action(db,'stats',{competitionId:1})).participants,1)
  await db.exec("insert into public.coversong_videos(id,youtube_id,title,channel,topic,competition_id) values('second-video','youtube2','Second','Artist','old',1)")
  await db.query("insert into public.coversong_guest_votes(guest_key,video_id,competition_id) values($1,'second-video',1)",[actor])
  await db.exec("insert into public.coversong_like_history(user_id,video_id,competition_id,like_type) values('00000000-0000-4000-8000-000000000001','old-video',1,'arena'),('00000000-0000-4000-8000-000000000001','second-video',1,'arena')")
  assert.equal((await action(db,'stats',{competitionId:1})).participants,2)
  await db.exec('set role anon');await assert.rejects(db.query('select * from public.coversong_community_posts'),e=>e.code==='42501');await assert.rejects(db.query('select public.cover_arena_community_stats(1)'),e=>e.code==='42501')
 }finally{await db.close()}
})
test('duplicate song recommendations and rapid posting are rejected without fake seed content',async()=>{
 const db=await fixture();try{
  assert.equal((await action(db,'feed')).posts.length,0);await action(db,'post',song);await assert.rejects(action(db,'post',song),e=>e.code==='23505')
  for(let i=1;i<10;i++)await action(db,'post',{kind:'opinion',title:'의견 '+i,body:'생각입니다'})
  await assert.rejects(action(db,'post',{kind:'opinion',title:'또 의견',body:'초과'}),e=>e.code==='P0001')
 }finally{await db.close()}
})
const request=(action,payload={},extra={})=>new Request('https://test/community',{method:'POST',headers:{'x-forwarded-for':'127.0.0.1',...extra.headers},body:JSON.stringify({action,payload,clientId:'00000000-0000-4000-8000-000000000001',...extra.body})})
test('edge ignores client-supplied identities and roles, checks admin auth, and rejects oversized comments',async()=>{
 const calls=[];const db={rpc:async(n,args)=>{calls.push(args);return{data:{posts:[]}}},auth:{getUser:async()=>({data:{user:{id:'verified'}}})},from:()=>({select(){return this},eq(){return this},single:async()=>({data:{is_admin:false}})})}
 const handler=createCommunityHandler({db,secret:'test-secret'})
 assert.equal((await handler(request('feed',{}, {body:{actorKey:'forged',isAdmin:true}}))).status,200);assert.notEqual(calls[0].p_actor_key,'forged');assert.equal(calls[0].p_admin,false)
 assert.equal((await handler(request('configure',{guestEnabled:false}))).status,403)
 assert.equal((await handler(request('configure',{guestEnabled:false},{headers:{authorization:'Bearer member'}}))).status,403)
 assert.equal((await handler(request('comment',{postId:'00000000-0000-4000-8000-000000000001',body:'x'.repeat(501)}))).status,400)
})
