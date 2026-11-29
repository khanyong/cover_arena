// Refresh metrics through the authenticated server job; never overwrite entries.
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Supabase server credentials are required');
const db = createClient(url, key, { auth: { persistSession: false } });
const { error } = await db.functions.invoke('update-videos', { body: {} });
if (error) throw error;
console.log('Video metrics refreshed');
