import {createClient} from '@supabase/supabase-js';
import {createHostedReaderHandler} from '../../lib/novel-reader/hosted.mjs';
import {authenticateBookRequest} from '../../lib/novel-book/loadBookSnapshot.mjs';
export const config={api:{bodyParser:{sizeLimit:'2mb'}}};
export default createHostedReaderHandler({getClient:async authorization=>{
 if(authorization){const {client,userId}=await authenticateBookRequest(authorization);const {data,error}=await client.auth.getUser(authorization.slice(7));if(error||data?.user?.id!==userId)throw Object.assign(Error('READER_LOGIN_REQUIRED'),{status:401});return {client,identity:{id:userId,verifiedEmail:data.user.email_confirmed_at?data.user.email?.trim().toLowerCase():null}};}
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||(!key.startsWith('sb_publishable_')&&JSON.parse(Buffer.from(key.split('.')[1]||'','base64url').toString()).role!=='anon'))throw Error('PUBLIC_CLIENT_UNAVAILABLE');
 return {client:createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(url,init)=>fetch(url,{...init,cache:'no-store',signal:AbortSignal.timeout(20000)})}}),identity:null};
}});
