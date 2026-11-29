// Disposable loopback fixture for Cover Arena browser verification. No production credentials.
import http from 'node:http';
import fs from 'node:fs/promises';
import {createResearchHandler} from '../../../supabase/functions/cover-arena-research/handler.js';
import {createRequire} from 'node:module';
const {PGlite}=createRequire(import.meta.url)(process.env.COVER_ARENA_PGLITE_PATH || '@electric-sql/pglite');
import {setupArenaDatabase} from './cover-arena-db.mjs';
const db=await setupArenaDatabase(new PGlite());
await db.exec(await fs.readFile(new URL('../../../supabase/migrations/20261129105909_cover_arena_daily_research.sql',import.meta.url),'utf8'));
await db.exec(await fs.readFile(new URL('../../../supabase/migrations/20261129114233_cover_arena_research_safe_update.sql',import.meta.url),'utf8'));
await db.exec(await fs.readFile(new URL('../../../supabase/migrations/20261129131523_cover_arena_research_video_metadata.sql',import.meta.url),'utf8'));
await db.exec(await fs.readFile(new URL('../../../supabase/migrations/20261129144347_cover_arena_balanced_ranking.sql',import.meta.url),'utf8'));
const id=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
await db.exec(`ALTER TABLE public.profiles ADD COLUMN created_at timestamptz DEFAULT now(),ADD COLUMN email text,ADD COLUMN username text,ADD COLUMN status text DEFAULT 'active'; INSERT INTO public.profiles(id,is_admin,email,username) VALUES('${id(1)}',true,'admin@example.test','Admin'),('${id(2)}',false,'member@example.test','Member'); INSERT INTO public.coversong_config(key,value) VALUES('main_title','Browser verification'); UPDATE public.coversong_videos SET thumbnail='/test-thumbnail.svg'; CREATE TABLE public.coversong_review_summary(video_id text); CREATE TABLE public.coversong_reviews(id serial,video_id text,user_id uuid);`);
const users={admin:{id:id(1),email:'admin@example.test',aud:'authenticated',role:'authenticated',created_at:new Date().toISOString()},member:{id:id(2),email:'member@example.test',aud:'authenticated',role:'authenticated',created_at:new Date().toISOString()}};
const sessions=Object.fromEntries(Object.entries(users).map(([name,user])=>{const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');const access_token=`${encode({alg:'HS256',typ:'JWT'})}.${encode({sub:user.id,role:'authenticated',exp:4102444800})}.test-signature`;return[name,{access_token,refresh_token:'test-refresh',expires_at:4102444800,expires_in:3600,token_type:'bearer',user}]}));
const tables=new Set(['coversong_competitions','coversong_videos','coversong_videos_filtered','coversong_topics','coversong_config','coversong_final_results','coversong_blocked_channels','coversong_blocked_videos','coversong_review_summary','coversong_reviews','profiles','coversong_discovery_videos_public','coversong_discovery_videos','coversong_research_settings']);
const researchDb={
 auth:{getUser:async token=>{const session=Object.values(sessions).find(s=>s.access_token===token);return session?{data:{user:session.user}}:{error:new Error('Invalid token')}}},
 from(table){if(!tables.has(table))throw new Error('Invalid table');const filters=[],values=[];const query={select(){return query},eq(key,value){if(!/^[a-z_]+$/.test(key))throw new Error('Invalid filter');values.push(value);filters.push(`${key}=$${values.length}`);return query},limit(){return query},async execute(){return{data:(await db.query(`SELECT * FROM public.${table}${filters.length?' WHERE '+filters.join(' AND '):''}`,values)).rows}},async single(){const result=await query.execute();return{data:result.data[0]}},then(resolve,reject){return query.execute().then(resolve,reject)}};return query},
 async rpc(name,args){if(!/^cover_arena_[a-z_]+$/.test(name))throw new Error('Invalid RPC');const entries=Object.entries(args);try{return{data:(await db.query(`SELECT public.${name}(${entries.map(([key],i)=>`${key} => $${i+1}`).join(',')}) result`,entries.map(([key,value])=>key==='p_videos'?JSON.stringify(value):value))).rows[0].result}}catch(error){return{error}}}
};
const researchHandler=createResearchHandler({db:researchDb,serviceKey:'cover-arena-test-service',youtubeKey:'test-only',fetcher:async url=>({ok:true,json:async()=>url.includes('/search?')?{items:[{id:{videoId:'auto-new1'}}]}:{items:[{id:'auto-new1',snippet:{title:'Golden New automatic cover',channelTitle:'Research artist',channelId:'auto-channel',thumbnails:{high:{url:'/test-thumbnail.svg'}},publishedAt:'2026-11-28T00:00:00Z'},statistics:{viewCount:'400',likeCount:'25'},status:{privacyStatus:'public',embeddable:true}}]}})});
const server=http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,OPTIONS');res.setHeader('Content-Type','application/json');
 const send=(status,body)=>{res.statusCode=status;res.end(JSON.stringify(body));};
 if(req.method==='OPTIONS')return send(200,{});
 const url=new URL(req.url,'http://127.0.0.1');
 const body=async()=>{let raw='';for await(const chunk of req)raw+=chunk;return raw?JSON.parse(raw):{};};
 try{
  if(url.pathname.startsWith('/__test/session/'))return send(200,sessions[url.pathname.split('/').pop()]);
  if(url.pathname==='/__test/state')return send(200,{videos:(await db.query('select * from public.coversong_videos order by id')).rows,competitions:(await db.query('select * from public.coversong_competitions order by id')).rows});
  if(url.pathname==='/__test/end-soon'){await db.exec("update public.coversong_competitions set end_time=now()+interval '4 seconds' where id=1");return send(200,{success:true});}
  if(url.pathname==='/functions/v1/cover-arena-research'){
   const result=await researchHandler(new Request('http://local.test'+url.pathname,{method:req.method,headers:req.headers,body:JSON.stringify(await body())}));
   res.statusCode=result.status;res.end(await result.text());return;
  }
  if(url.pathname==='/auth/v1/user'){
   const session=Object.values(sessions).find(s=>req.headers.authorization===`Bearer ${s.access_token}`);
   return session?send(200,session.user):send(401,{message:'Invalid test session'});
  }
  if(url.pathname.startsWith('/rest/v1/rpc/')){
   if(req.headers.authorization!=='Bearer cover-arena-test-service')return send(403,{code:'42501',message:'Service only'});
   const name=url.pathname.split('/').pop();if(!/^cover_arena_[a-z_]+$/.test(name))return send(400,{message:'Unsupported RPC'});
   const args=Object.entries(await body());
   const values=args.map(([key,value])=>['p_videos','p_stats'].includes(key)?JSON.stringify(value):value);
   const result=await db.query(`SELECT public.${name}(${args.map(([key],i)=>`${key} => $${i+1}`).join(',')}) result`,values);
   return send(200,result.rows[0].result);
  }
  const table=url.pathname.split('/').pop();if(!tables.has(table))return send(404,{message:'Test endpoint unavailable'});
  const clauses=[],values=[],orders=[];
  for(const[key,val]of url.searchParams){
   if(['select','order','limit'].includes(key))continue;
   if(!/^[a-z_]+$/.test(key))throw new Error('Invalid column');
   if(val.startsWith('eq.')){values.push(val.slice(3)==='true'?true:val.slice(3)==='false'?false:val.slice(3));clauses.push(`${key}=$${values.length}`)}
  }
  if(url.searchParams.get('order'))for(const order of url.searchParams.get('order').split(',')){const[key,dir]=order.split('.');if(!/^[a-z_]+$/.test(key))throw new Error('Invalid order');orders.push(`${key} ${dir==='desc'?'DESC NULLS LAST':'ASC'}`)}
  if(req.method!=='GET')return send(400,{message:'Unsupported direct write in test fixture'});
  let sql=`SELECT * FROM public.${table}${clauses.length?' WHERE '+clauses.join(' AND '):''}${orders.length?' ORDER BY '+orders.join(','):''}`;
  if(url.searchParams.get('limit'))sql+=` LIMIT ${Math.min(Number(url.searchParams.get('limit')),1000)}`;
  const data=(await db.query(sql,values)).rows;
  if(req.headers.accept?.includes('vnd.pgrst.object'))return data.length===1?send(200,data[0]):send(406,{code:'PGRST116',details:'0 rows',message:'JSON object requested, multiple (or no) rows returned'});
  return send(200,data);
 }catch(e){console.error('fixture:',e.message);send(400,{code:e.code||'test-error',message:e.message});}
});
server.listen(54329,'127.0.0.1',()=>console.log('Isolated Supabase fixture ready on loopback port 54329'));
process.on('SIGINT',async()=>{server.close();await db.close();process.exit(0)});
