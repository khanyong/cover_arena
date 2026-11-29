const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
const text=(value,max,required=false)=>typeof value==='string'&&value.length<=max&&(!required||value.trim().length>0)
async function hash(secret,value){const e=new TextEncoder();const k=await crypto.subtle.importKey('raw',e.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,e.encode(value)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
export function createCommunityHandler({db,secret}){
 return async req=>{
  const reply=(status,data)=>Response.json(data,{status,headers:cors})
  if(req.method==='OPTIONS')return new Response(null,{headers:cors})
  if(req.method!=='POST')return reply(405,{message:'Method not allowed'})
  if(Number(req.headers.get('content-length')||0)>12000)return reply(413,{message:'내용이 너무 깁니다.'})
  const raw=await req.text()
  if(raw.length>12000)return reply(413,{message:'내용이 너무 깁니다.'})
  let b;try{b=JSON.parse(raw)}catch{return reply(400,{message:'요청을 확인해주세요.'})}
  if(!b||!uuid(b.clientId))return reply(400,{message:'브라우저 정보를 확인해주세요.'})
  const action=b.action||'feed';const payload=b.payload||{}
  if(typeof payload!=='object'||Array.isArray(payload))return reply(400,{message:'요청을 확인해주세요.'})
  if(!['feed','admin','post','comments','comment','react','remove','moderate','configure','stats','visit'].includes(action))return reply(400,{message:'요청을 확인해주세요.'})
  if(['comments','comment','react','remove','moderate'].includes(action)&&!uuid(payload.postId))return reply(400,{message:'게시글을 확인해주세요.'})
  if(action==='post'&&(!['song','opinion'].includes(payload.kind)||!text(payload.title,120,true)||!text(payload.artist||'',80)||!text(payload.body||'',1000,payload.kind==='opinion')||!text(payload.nickname||'',24)))return reply(400,{message:'곡명이나 의견 내용을 확인해주세요.'})
  if(action==='comment'&&(!text(payload.body,500,true)||!text(payload.nickname||'',24)))return reply(400,{message:'댓글은 1~500자로 작성해주세요.'})
  if(payload.competitionId!=null&&(!Number.isInteger(payload.competitionId)||payload.competitionId<1))return reply(400,{message:'대회 정보를 확인해주세요.'})
  let user=null,isAdmin=false
  const auth=req.headers.get('authorization')
  if(auth){const token=/^Bearer (\S+)$/i.exec(auth)?.[1];if(!token)return reply(401,{message:'로그인을 다시 확인해주세요.'});const result=await db.auth.getUser(token);if(result.error||!result.data?.user||result.data.user.is_anonymous)return reply(401,{message:'로그인을 다시 확인해주세요.'});user=result.data.user}
  if(['admin','configure','moderate'].includes(action)){
   if(!user)return reply(403,{message:'관리자 권한이 필요합니다.'})
   const profile=await db.from('profiles').select('is_admin').eq('id',user.id).single();isAdmin=!profile.error&&profile.data?.is_admin===true
   if(!isAdmin)return reply(403,{message:'관리자 권한이 필요합니다.'})
  }
  const ip=req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
  if(!secret||!ip||!/^[0-9a-f:.]{3,100}$/i.test(ip))return reply(503,{message:'접속 정보를 확인하지 못했습니다. 잠시 후 다시 시도해주세요.'})
  try{
   const actor=await hash(secret,'community-actor:'+(user?'user:'+user.id:'guest:'+b.clientId))
   const ipKey=await hash(secret,'community-ip:'+ip)
   const safePayload={...payload}
   delete safePayload.visitorKey
   if(action==='visit')safePayload.visitorKey=await hash(secret,'community-visitor:'+b.clientId)
   const {data,error}=await db.rpc('cover_arena_community_action',{p_action:action,p_actor_key:actor,p_ip_key:ipKey,p_payload:safePayload,p_admin:isAdmin,p_member:Boolean(user)})
   if(error){const status=error.code==='23505'?409:error.code==='42501'?403:error.code==='P0001'?429:error.code==='P0002'?404:error.code==='22023'||error.code==='22P02'?400:503;return reply(status,{message:status===409?'이미 추천된 곡입니다. 기존 추천에 공감해주세요.':status===403?'로그인 후 참여해주세요.':status===429?'잠시 쉬었다가 다시 참여해주세요.':status===404?'게시글을 찾을 수 없습니다.':status===400?'입력 내용을 확인해주세요.':'참여 정보를 처리하지 못했습니다. 잠시 후 다시 시도해주세요.'})}
   return reply(200,data)
  }catch{return reply(503,{message:'잠시 후 다시 시도해주세요.'})}
 }
}
