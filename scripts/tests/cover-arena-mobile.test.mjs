import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import vm from 'node:vm'
import sharp from 'sharp'
import {nextQueueVideo,loadYouTubeApi} from '../../shared/lib/coverArenaPlayer.js'
const root = new URL('../../public/',import.meta.url)
test('install manifest launches Cover Arena with real normal and maskable PNG icons',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('cover-arena/manifest.webmanifest',root),'utf8'))
 assert.equal(new URL(manifest.start_url,'https://example.com').pathname,'/app')
 assert.equal(manifest.display,'standalone');assert.equal(manifest.id,'/app')
 assert.ok(manifest.icons.some(i=>i.purpose==='maskable'))
 for(const icon of manifest.icons){const data=await sharp(await fs.readFile(new URL(icon.src.slice(1),root))).metadata();assert.equal(`${data.width}x${data.height}`,icon.sizes);assert.equal(data.format,'png')}
})
test('playback respects queue order, handles empty or missing selections and stops at the last song',()=>{
 const queue=[{id:'b'},{id:'a'},{id:'c'}]
 assert.equal(nextQueueVideo(queue,'b').id,'a')
 assert.equal(nextQueueVideo(queue,'a',-1).id,'b')
 assert.equal(nextQueueVideo(queue,'c'),null)
 assert.equal(nextQueueVideo(queue,'missing'),null)
 assert.equal(nextQueueVideo([],'b'),null)
})
test('YouTube API is loaded once for simultaneous players and reuses an available player API',async()=>{
 const scripts=[];globalThis.window={};globalThis.document={querySelector:()=>null,createElement:()=>({addEventListener(){}}),head:{appendChild:script=>scripts.push(script)}}
 try {const first=loadYouTubeApi(),second=loadYouTubeApi();assert.equal(first,second);assert.equal(scripts.length,1);window.YT={Player:class{}};window.onYouTubeIframeAPIReady();assert.equal(await first,window.YT);assert.equal(await loadYouTubeApi(),window.YT)} finally{delete globalThis.window;delete globalThis.document}
})
async function worker(){const handlers={};const context={self:{location:{origin:'https://arena.example'},addEventListener:(name,fn)=>handlers[name]=fn},URL,caches:{match:async()=>({offline:true})},fetch:async()=>{throw Error('offline')}};vm.runInNewContext(await fs.readFile(new URL('cover-arena-sw.js',root),'utf8'),context);return handlers}
test('service worker never intercepts votes, APIs, admin pages or YouTube media',async()=>{
 const handlers=await worker()
 for(const [url,mode] of [['https://arena.example/api/vote-video','cors'],['https://arena.example/admin','navigate'],['https://youtube.com/media','cors']]) handlers.fetch({request:{url,mode},respondWith:()=>assert.fail('Unexpected interception')})
})
test('offline navigation receives a connection notice instead of cached competition or vote data',async()=>{
 const handlers=await worker();let response
 handlers.fetch({request:{url:'https://arena.example/app?source=homescreen',mode:'navigate'},respondWith:value=>response=value})
 assert.deepEqual(await response,{offline:true})
})

import {createPlaybackStateHandler} from '../../shared/lib/coverArenaPlayer.js'
function playbackFixture(repeatOne=false){
 const calls=[];let current={video:{youtube_id:'song-a'},repeatOne,onEnded:()=>calls.push('next')};let hidden=false
 const player={getVideoData:()=>({video_id:'song-a'}),seekTo:(...args)=>calls.push(['seek',...args]),playVideo:()=>calls.push('play')}
 const state=createPlaybackStateHandler({getCurrent:()=>current,isHidden:()=>hidden})
 return {calls,player,emit:data=>state({data,target:player}),setCurrent:value=>current=value,setHidden:value=>hidden=value}
}
test('repeat-one rewinds and plays the current song without advancing the queue',()=>{
 const f=playbackFixture(true);f.emit(0);assert.deepEqual(f.calls,[['seek',0,true],'play'])
})
test('queue end advances once, ignoring duplicate end events',()=>{
 const f=playbackFixture();f.emit(0);f.emit(0);assert.deepEqual(f.calls,['next'])
})
test('a replayed song can repeat or advance again after entering playing state',()=>{
 const f=playbackFixture(true);f.emit(0);f.emit(1);f.emit(0);assert.equal(f.calls.filter(c=>c==='play').length,2)
})
test('hidden and stale video end events never repeat or skip the new selection',()=>{
 const f=playbackFixture(true);f.setHidden(true);f.emit(0);assert.equal(f.calls.length,0);f.setHidden(false);f.setCurrent({video:{youtube_id:'song-b'},repeatOne:false,onEnded:()=>f.calls.push('wrong')});f.emit(0);assert.equal(f.calls.length,0)
})

import {shufflePlaybackQueue} from '../../shared/lib/coverArenaPlayer.js'
test('random playback shuffles a copy, contains each entry once, and navigation follows that fixed order',()=>{
 const source=[{id:'a'},{id:'b'},{id:'c'},{id:'a'}]
 const queue=shufflePlaybackQueue(source,null,()=>0)
 assert.deepEqual(queue.map(v=>v.id),['b','c','a'])
 assert.deepEqual(source.map(v=>v.id),['a','b','c','a'])
 assert.equal(nextQueueVideo(queue,'b').id,'c');assert.equal(nextQueueVideo(queue,'c',-1).id,'b');assert.equal(nextQueueVideo(queue,'a'),null)
})
test('enabling random mode preserves the current song at the front and shuffles the remaining entries',()=>{
 const queue=shufflePlaybackQueue([{id:'a'},{id:'b'},{id:'c'}],'b',()=>0)
 assert.deepEqual(queue.map(v=>v.id),['b','c','a'])
 assert.equal(nextQueueVideo(queue,'b',-1),null)
})
test('random playback handles empty and single-item lists and an unknown current entry',()=>{
 assert.deepEqual(shufflePlaybackQueue([]),[])
 assert.deepEqual(shufflePlaybackQueue([{id:'a'}],'a').map(v=>v.id),['a'])
 assert.deepEqual(shufflePlaybackQueue([{id:'a'}],'missing').map(v=>v.id),['a'])
})

import {usesAutomaticCinema} from '../../shared/lib/coverArenaViewport.js'
test('Windows Edge never automatically expands even with touch, no hover and a landscape viewport',()=>{
 assert.equal(usesAutomaticCinema({userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/142',platform:'Win32',maxTouchPoints:10},true),false)
 assert.equal(usesAutomaticCinema({userAgentData:{platform:'Windows',mobile:true},maxTouchPoints:10},true),false)
 assert.equal(usesAutomaticCinema({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0},true),false)
})
test('handheld landscape expands automatically; portrait never does',()=>{
 for(const device of [{userAgent:'iPhone',maxTouchPoints:5},{userAgent:'Android Mobile',maxTouchPoints:5},{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5},{userAgent:'iPad',maxTouchPoints:5}]){
  assert.equal(usesAutomaticCinema(device,true),true)
  assert.equal(usesAutomaticCinema(device,false),false)
 }
 assert.equal(usesAutomaticCinema({},true),false)
})

import {findArenaSupportVideo} from '../../shared/lib/coverArenaSupport.js'
test('discovery playback resolves support to the same YouTube video in the current round',()=>{
 const discovery={id:'discovery:x',youtube_id:'x'}
 const entry={id:'8:x',youtube_id:'x',competition_id:8}
 assert.equal(findArenaSupportVideo(discovery,{id:8},[entry]),entry)
 assert.equal(discovery.id,'discovery:x')
 assert.equal(findArenaSupportVideo(discovery,{id:9},[entry]),null)
 assert.equal(findArenaSupportVideo({youtube_id:'other'},{id:8},[entry]),null)
 assert.equal(findArenaSupportVideo(discovery,null,[entry]),null)
})

import {createArenaServerClock,arenaVotingOpen} from '../../shared/lib/coverArenaTime.js'
import clockHandler from '../../pages/api/arena-clock.js'
test('voting display uses server time across wrong device dates and exact end boundary',()=>{
 const start=Date.parse('2026-11-29T12:00:00Z'),end=start+86400000
 const competition={status:'active',start_time:new Date(start).toISOString(),end_time:new Date(end).toISOString()}
 const clock=createArenaServerClock(start+1000,500)
 assert.equal(arenaVotingOpen(competition,clock(500)),true)
 assert.equal(arenaVotingOpen(competition,clock(86399500)),false)
 assert.equal(clock(1500),start+2000)
 assert.throws(()=>createArenaServerClock('bad',0))
})
test('server clock API is fresh, read-only and rejects other methods',()=>{
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},json(body){this.body=body;return this}}
 const before=Date.now();clockHandler({method:'GET'},res)
 assert.equal(res.code,200);assert.ok(res.body.now>=before && res.body.now<=Date.now());assert.match(res.headers['Cache-Control'],/no-store/)
 clockHandler({method:'POST'},res);assert.equal(res.code,405)
})

test('actual playback clears the notice, while buffering and stale track events do not',()=>{
 let notice='Tap to play',current={video:{youtube_id:'current'}}
 const handler=createPlaybackStateHandler({getCurrent:()=>current,onPlaying:()=>{notice=''}})
 const target={getVideoData:()=>({video_id:'current'})}
 handler({data:3,target});assert.equal(notice,'Tap to play')
 handler({data:1,target:{getVideoData:()=>({video_id:'previous'})}});assert.equal(notice,'Tap to play')
 handler({data:1,target});assert.equal(notice,'')
 notice='Tap to play again';handler({data:2,target});assert.equal(notice,'Tap to play again')
 handler({data:1,target});assert.equal(notice,'')
})
