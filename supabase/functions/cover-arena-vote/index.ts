import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.52.0';
import { createVoteHandler } from './handler.js';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {auth:{persistSession:false}});
Deno.serve(createVoteHandler({db,guestSecret:Deno.env.get('COVER_ARENA_RESEARCH_SECRET')}));
