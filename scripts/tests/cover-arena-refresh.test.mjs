import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs/promises'
import vm from 'node:vm'
import { transform } from 'esbuild'
const source=await fs.readFile(new URL('../../supabase/functions/update-videos/index.ts',import.meta.url),'utf8')
const {code}=await transform(source,{loader:'ts',format:'esm'})
const script=code.replace(/^import .*$/mg,'')
function fixture({videoCount=51,failPage=0,rpcError=false}={}){
 const calls=[];const bounds=[];let handler
 const db={from(table){const query={select(){return query},eq(){return query},lte(key,value){bounds.push({key,op:'lte',value});return query},gt(key,value){bounds.push({key,op:'gt',value});return query},then(resolve,reject){return Promise.resolve({data:table==='coversong_competitions'?[{id:1}]:Array.from({length:videoCount},(_,i)=>({youtube_id:`youtube-${i}`}))}).then(resolve,reject)}};return query},async rpc(name,args){calls.push({name,args});return rpcError?{error:new Error('Database rejected update')}:{error:null}}}
 let page=0;const requests=[]
 vm.runInNewContext(script,{Deno:{env:{get:key=>({SUPABASE_SERVICE_ROLE_KEY:'test-service',SUPABASE_URL:'http://local.test',YOUTUBE_API_KEY:'test-youtube'})[key]},serve:fn=>{handler=fn}},createClient:()=>db,Response,URLSearchParams,AbortSignal,console:{error(){}},fetch:async url=>{
  const query=new URL(url);requests.push(query);page++
  if(page===failPage)return{ok:false,status:403}
  return{ok:true,json:async()=>({items:query.searchParams.get('id').split(',').map(id=>({id,statistics:{viewCount:'100',likeCount:'10'}}))})}
 }})
 return {handler,calls,bounds,requests}
}
test('scheduled refresh requires a POST with server credentials',async()=>{
 const {handler,calls,requests}=fixture()
 assert.equal((await handler(new Request('http://local.test',{method:'GET'}))).status,405)
 assert.equal((await handler(new Request('http://local.test',{method:'POST',headers:{authorization:'Bearer member'}}))).status,401)
 assert.equal(calls.length,0);assert.equal(requests.length,0)
})
test('refresh batches 51 videos into two requests and writes statistics through one transaction',async()=>{
 const {handler,calls,bounds,requests}=fixture()
 const res=await handler(new Request('http://local.test',{method:'POST',headers:{authorization:'Bearer test-service'}}))
 assert.equal(res.status,200);assert.equal(requests.length,2)
 assert.equal(requests[0].searchParams.get('id').split(',').length,50)
 assert.equal(requests[1].searchParams.get('id').split(',').length,1)
 assert.equal(calls.length,1);assert.equal(calls[0].name,'cover_arena_refresh')
 assert.equal(calls[0].args.p_stats.length,51)
 for(const row of calls[0].args.p_stats) assert.deepEqual(Object.keys(row).sort(),['likes','views','youtube_id'])
 assert.deepEqual(bounds.map(({key,op})=>({key,op})),[{key:'start_time',op:'lte'},{key:'end_time',op:'gt'}])
})
test('failed collection leaves all stored metrics untouched',async()=>{
 const {handler,calls}=fixture({failPage:2})
 assert.equal((await handler(new Request('http://local.test',{method:'POST',headers:{authorization:'Bearer test-service'}}))).status,500)
 assert.equal(calls.length,0)
})
test('database refresh failure is returned as an error',async()=>{
 const {handler}=fixture({rpcError:true})
 assert.equal((await handler(new Request('http://local.test',{method:'POST',headers:{authorization:'Bearer test-service'}}))).status,500)
})
