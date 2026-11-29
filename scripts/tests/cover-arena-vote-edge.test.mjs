import test from 'node:test'
import assert from 'node:assert/strict'
import {webcrypto} from 'node:crypto'
import {createVoteHandler} from '../../supabase/functions/cover-arena-vote/handler.js'
globalThis.crypto ||= webcrypto
const request=(body,headers={})=>new Request('https://fixture/vote',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)})
const valid={videoId:'8:abcdefghijk',competitionId:8}
function fixture(error=null){const calls=[];const db={auth:{getUser:async token=>token==='valid'?{data:{user:{id:'verified-user'}}}:{error:{}}},rpc:async(name,args)=>{calls.push({name,args});return{data:{arena_likes:1,guest_likes:0},error}}};return{calls,run:createVoteHandler({db,guestSecret:'test-only'})}}
test('edge vote derives member identity from verified session, ignoring forged user and guest fields',async()=>{
 const f=fixture();const r=await f.run(request({...valid,userId:'attacker',guestKey:'forged',likeType:'guest'},{authorization:'Bearer valid'}));assert.equal(r.status,200);assert.equal(f.calls[0].args.p_user_id,'verified-user');assert.equal(f.calls[0].args.p_guest_key,null)
})
test('invalid sessions and malformed competition IDs never reach the vote RPC',async()=>{
 const f=fixture();assert.equal((await f.run(request(valid,{authorization:'Bearer invalid'}))).status,401);assert.equal((await f.run(request({...valid,competitionId:'8'}))).status,400);assert.equal(f.calls.length,0)
})
test('guest identity hashes the gateway address and ignores spoofed forwarding prefixes',async()=>{
 const f=fixture();await f.run(request(valid,{'x-forwarded-for':'1.1.1.1, 127.0.0.1'}));await f.run(request(valid,{'x-forwarded-for':'2.2.2.2, 127.0.0.1'}));assert.equal(f.calls[0].args.p_guest_key,f.calls[1].args.p_guest_key);assert.match(f.calls[0].args.p_guest_key,/^[0-9a-f]{64}$/)
 assert.equal((await f.run(request(valid))).status,400)
})
test('duplicate votes are conflicts and database details are not exposed',async()=>{
 const f=fixture({code:'23505',message:'private database detail'});const r=await f.run(request(valid,{authorization:'Bearer valid'}));assert.equal(r.status,409);assert.ok(!(await r.text()).includes('private'))
})
