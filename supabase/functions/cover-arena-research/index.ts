import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.52.0';
import { createResearchHandler } from './handler.js';
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const db = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey!, { auth: { persistSession: false } });
Deno.serve(createResearchHandler({ db, serviceKey, schedulerSecret: Deno.env.get('COVER_ARENA_RESEARCH_SECRET'), youtubeKey: Deno.env.get('YOUTUBE_API_KEY') }));
