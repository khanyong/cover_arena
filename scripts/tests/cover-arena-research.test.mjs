import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs/promises'
import {createRequire} from 'node:module'
import {setupArenaDatabase} from './fixtures/cover-arena-db.mjs'
import {runResearch} from '../../supabase/functions/cover-arena-research/worker.js'
const {PGlite}=createRequire(import.meta.url)(process.env.COVER_ARENA_PGLITE_PATH||'@electric-sql/pglite')
const migration=(await Promise.all(['20261129105909_cover_arena_daily_research.sql','20261129114233_cover_arena_research_safe_update.sql','20261129131523_cover_arena_research_video_metadata.sql'].map(name=>fs.readFile(new URL('../../supabase/migrations/'+name,import.meta.url),'utf8')))).join('\n')
const video=(id,views=100)=>({youtubeId:id,title:'Cover '+id,channel:'Artist',channelId:'ch1',publishedAt:'2026-11-28T00:00:00Z',views,likes:10})
async function fixture(){const db=await setupArenaDatabase(new PGlite());await db.exec(migration);return db}
async function configure(db,title='new song'){await db.query('SELECT public.cover_arena_configure_research($1,true,24)',[title])}
async function claim(db,force=false){return(await db.query('SELECT public.cover_arena_claim_research($1) result',[force])).rows[0].result}
async function publish(db,c,videos=[video('new1')]){return(await db.query('SELECT public.cover_arena_publish_research($1,$2,$3::jsonb) result',[c.token,c.revision,JSON.stringify(videos)])).rows[0].result}
async function settings(db){return(await db.query('SELECT * FROM public.coversong_research_settings')).rows[0]}

test('daily search runs without an active voting round and refuses overlapping claims',async()=>{
 const db=await fixture();try{
  await db.exec("UPDATE public.coversong_competitions SET end_time=now()-interval '1 day'")
  await configure(db);const c=await claim(db);assert.ok(c.token);assert.equal(await claim(db,true),null)
  await publish(db,c);assert.equal((await settings(db)).last_result_count,1)
  assert.equal(await claim(db),null)
  const delta=await db.query('SELECT extract(epoch from(next_run_at-last_success_at))::integer seconds FROM public.coversong_research_settings')
  assert.equal(delta.rows[0].seconds,86400)
  assert.equal((await db.query('SELECT arena_likes FROM public.coversong_videos')).rows[0].arena_likes,0)
 }finally{await db.close()}
})
test('configuration edits fence stale work and failed searches keep the published list',async()=>{
 const db=await fixture();try{
  await configure(db);await publish(db,await claim(db))
  const old=await claim(db,true);await configure(db,'different song')
  assert.equal((await publish(db,old,[video('wrong')])).discarded,true)
  assert.equal((await db.query('SELECT youtube_id FROM public.coversong_discovery_videos')).rows[0].youtube_id,'new1')
  const c=await claim(db);await db.query('SELECT public.cover_arena_fail_research($1,$2,$3)',[c.token,c.revision,'YouTube quota error'])
  assert.equal((await settings(db)).last_error,'YouTube quota error')
  assert.equal((await db.query('SELECT youtube_id FROM public.coversong_discovery_videos_public')).rows[0].youtube_id,'new1')
 }finally{await db.close()}
})
test('same-title discovery can add round entries while retaining existing member and guest votes',async()=>{
 const db=await fixture();try{
  await db.exec("UPDATE public.coversong_competitions SET topic='new song'; UPDATE public.coversong_videos SET arena_likes=7,guest_likes=3")
  await configure(db);const result=await publish(db,await claim(db),[video('youtube1',500),video('fresh')])
  assert.equal(result.competitionsSynced,1)
  const existing=(await db.query("SELECT arena_likes,guest_likes,views,site_score FROM public.coversong_videos WHERE id='old-video'")).rows[0]
  assert.deepEqual(existing,{arena_likes:7,guest_likes:3,views:500,site_score:5030})
  assert.equal((await db.query('SELECT count(*)::integer n FROM public.coversong_videos WHERE competition_id=1')).rows[0].n,2)
  assert.equal((await db.query("SELECT published_at::text as date FROM public.coversong_videos WHERE youtube_id='fresh'")).rows[0].date.slice(0,10),'2026-11-28')
  assert.equal((await db.query('SELECT total_participants FROM public.coversong_competitions WHERE id=1')).rows[0].total_participants,2)
 }finally{await db.close()}
})
test('anonymous clients can read filtered discovery but cannot configure or claim jobs',async()=>{
 const db=await fixture();try{
  await configure(db);await publish(db,await claim(db))
  await db.exec('SET ROLE anon')
  assert.equal((await db.query('SELECT count(*)::integer n FROM public.coversong_discovery_videos_public')).rows[0].n,1)
  await assert.rejects(db.query('SELECT public.cover_arena_claim_research(true)'),e=>e.code==='42501')
  await assert.rejects(db.query('SELECT * FROM public.coversong_research_settings'),e=>e.code==='42501')
  await db.exec('RESET ROLE')
  await db.exec("INSERT INTO public.coversong_blocked_channels(channel_id,is_active) VALUES('ch1',true)")
  assert.equal((await db.query('SELECT count(*)::integer n FROM public.coversong_discovery_videos_public')).rows[0].n,0)
 }finally{await db.close()}
})
function workerFixture({fail=false,noKey=false,skip=false}={}){
 const calls=[];const requests=[]
 const db={rpc:async(name,args)=>{calls.push({name,args});return{data:name==='cover_arena_claim_research'?(skip?null:{token:'t',revision:1,searchTitle:'Golden',previousTitle:null}):{count:1,added:1}}}}
 const fetcher=async url=>{const query=new URL(url);requests.push(query);if(fail)return{ok:false,status:403};return{ok:true,json:async()=>query.pathname.endsWith('/search')?{items:[{id:{videoId:'new1'}}]}:{items:[{id:'new1',snippet:{title:'Golden Cover',channelTitle:'Artist',publishedAt:'2026-11-28T00:00:00Z'},statistics:{viewCount:'100',likeCount:'5'},status:{privacyStatus:'public',embeddable:true}}]}}}
 return{calls,requests,run:()=>runResearch({db,youtubeKey:noKey?undefined:'test',fetcher})}
}
test('worker combines relevant and recent searches and deduplicates video detail requests',async()=>{
 const f=workerFixture();assert.equal((await f.run()).count,1)
 assert.deepEqual(f.requests.filter(q=>q.pathname.endsWith('/search')).map(q=>q.searchParams.get('order')),['relevance','date'])
 assert.equal(f.requests.filter(q=>q.pathname.endsWith('/videos')).length,1)
 assert.equal(f.calls.find(c=>c.name==='cover_arena_publish_research').args.p_videos.length,1)
})
test('worker persists missing-key/API failures and performs no publication',async()=>{
 for(const options of [{fail:true},{noKey:true}]){const f=workerFixture(options);await assert.rejects(f.run());assert.ok(f.calls.some(c=>c.name==='cover_arena_fail_research'));assert.ok(!f.calls.some(c=>c.name==='cover_arena_publish_research'))}
})
test('worker performs no YouTube requests if the daily run is not due',async()=>{
 const f=workerFixture({skip:true});assert.equal((await f.run()).skipped,true);assert.equal(f.requests.length,0)
})

test('an abandoned worker lease can be recovered before the next daily deadline',async()=>{
 const db=await fixture();try{
  await configure(db);const first=await claim(db)
  await db.exec("UPDATE public.coversong_research_settings SET lease_until=now()-interval '1 minute'")
  const second=await claim(db);assert.ok(second.token);assert.notEqual(second.token,first.token)
  assert.equal((await publish(db,first)).discarded,true)
 }finally{await db.close()}
})

import {createResearchHandler} from '../../supabase/functions/cover-arena-research/handler.js'
import {createResearchProxy} from '../../lib/cover-arena/researchProxy.js'
function handlerFixture(admin=true){
 const calls=[]
 const db={auth:{getUser:async token=>token==='admin-token'||token==='member-token'?{data:{user:{id:'verified-user'}}}:{error:new Error('Invalid token')}},from:table=>({select(){return this},eq(){return this},single:async()=>({data:table==='profiles'?{is_admin:admin}:{search_title:'Golden',interval_hours:24}})}),rpc:async(name,args)=>{calls.push({name,args});return{data:name==='cover_arena_claim_research'?null:{search_title:args.p_title}}}}
 return{calls,handler:createResearchHandler({db,serviceKey:'server-only',schedulerSecret:'scheduler-only',youtubeKey:'test'})}
}
const request=(token,body)=>new Request('http://test.local',{method:'POST',headers:token?{authorization:'Bearer '+token}:{},body:JSON.stringify(body)})
test('research administration verifies user tokens inside Supabase without a web server service key',async()=>{
 const f=handlerFixture();assert.equal((await f.handler(request(null,{action:'settings'}))).status,401)
 assert.equal((await f.handler(request('invalid',{action:'settings'}))).status,401)
 assert.equal((await handlerFixture(false).handler(request('member-token',{action:'configure'}))).status,403)
 const result=await f.handler(request('admin-token',{action:'configure',searchTitle:'Golden',enabled:true,intervalHours:24}))
 assert.equal(result.status,200);assert.equal(f.calls[0].name,'cover_arena_configure_research')
})
test('a scheduler token cannot change settings or force an extra daily run',async()=>{
 const f=handlerFixture();assert.equal((await f.handler(request('scheduler-only',{action:'configure'}))).status,403)
 assert.equal((await f.handler(request('scheduler-only',{action:'run',force:true}))).status,200)
 assert.equal(f.calls[0].args.p_force,false)
})
test('the web proxy forwards only the browser user session to the intended Supabase function',async()=>{
 const calls=[];const proxy=createResearchProxy({settings:true,projectUrl:'https://project.supabase.co',fetcher:async(url,options)=>{calls.push({url,options});return{status:200,json:async()=>({success:true,settings:{interval_hours:24}})}}})
 const response=()=>({code:200,setHeader(){},status(code){this.code=code;return this},json(data){this.data=data;return this}})
 let res=response();await proxy({method:'GET',headers:{}},res);assert.equal(res.code,401);assert.equal(calls.length,0)
 res=response();await proxy({method:'GET',headers:{authorization:'Bearer admin-token'}},res)
 assert.equal(res.code,200);assert.equal(calls[0].url,'https://project.supabase.co/functions/v1/cover-arena-research')
 assert.deepEqual(calls[0].options.headers,{Authorization:'Bearer admin-token','Content-Type':'application/json'})
 assert.deepEqual(JSON.parse(calls[0].options.body),{action:'settings'})
})

import {isHumanCover} from '../../supabase/functions/cover-arena-research/eligibility.js'
test('human cover screening rejects AI, originals, lyric videos, lessons and unrelated songs',()=>{
 const title='꿈꾸던 어른이 되었나요'
 for(const name of ['꿈꾸던 어른이 되었나요? (Cover by 몰리)','꿈꾸던 어른이 되었나요 | 라이브 커버']) assert.equal(isHumanCover({snippet:{title:name}},title),true)
 for(const name of ['꿈꾸던 어른이 되었나요','꿈꾸던 어른이 되었나요 Lyrics','꿈꾸던 어른이 되었나요 AI Cover','꿈꾸던 어른이 되었나요 AI커버','꿈꾸던 어른이 되었나요 가사 cover','다른 노래 cover','꿈꾸던 어른이 되었나요 원곡자 등장']) assert.equal(isHumanCover({snippet:{title:name}},title),false,name)
 assert.equal(isHumanCover({snippet:{title:title+' cover',description:'AI voice model'}},title),false)
})

test('expanded research follows a second page and inspects a user-requested video outside search results',async()=>{
 const calls=[];const requests=[]
 const seed='4_dFURCdrdw'
 const db={rpc:async(name,args)=>{calls.push({name,args});return{data:name==='cover_arena_claim_research'?{token:'t',revision:1,searchTitle:'꿈꾸던 어른이 되었나요',previousTitle:null}:{count:1,added:1}}}}
 const fetcher=async url=>{const u=new URL(url);requests.push(u);return{ok:true,json:async()=>u.pathname.endsWith('/search')?{items:[],...(!u.searchParams.has('pageToken')?{nextPageToken:'page2'}:{})}:{items:[{id:seed,snippet:{title:'꿈꾸던 어른이 되었나요? COVER',channelTitle:'Singer',publishedAt:'2026-11-28T00:00:00Z'},statistics:{viewCount:'100',likeCount:'5'},status:{privacyStatus:'public',embeddable:true}}]}}}
 const result=await runResearch({db,youtubeKey:'test',fetcher,seedVideoIds:[seed]})
 assert.equal(requests.filter(u=>u.pathname.endsWith('/search')).length,4)
 assert.equal(requests.filter(u=>u.searchParams.get('pageToken')==='page2').length,2)
 assert.equal(result.inspections[0].exclusionReason,null);assert.equal(result.inspections[0].foundInFirstPages,false);assert.equal(result.inspections[0].selected,true)
 assert.ok(calls.find(c=>c.name==='cover_arena_publish_research').args.p_videos.some(v=>v.youtubeId===seed))
})
test('malformed manual video IDs are rejected before claiming a research run',async()=>{
 const f=handlerFixture();const response=await f.handler(request('admin-token',{action:'run',seedVideoIds:['https://bad.example/']}));assert.equal(response.status,400);assert.equal(f.calls.length,0)
})
