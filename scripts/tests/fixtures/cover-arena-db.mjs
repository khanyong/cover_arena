import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const schema = await fs.readFile(new URL('../../../supabase/migrations/20260911052131_remote_schema.sql', import.meta.url), 'utf8')
const migration = await fs.readFile(new URL('./cover-arena-integrity.sql', import.meta.url), 'utf8')
export async function setupArenaDatabase(db) {
  await db.exec(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon; END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated; END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role BYPASSRLS; END IF;
    END $$;
    CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT null::uuid';
    CREATE TABLE public.profiles (id uuid PRIMARY KEY, is_admin boolean DEFAULT false);`)
  for (const name of ['coversong_competitions', 'coversong_competition_topics', 'coversong_videos', 'coversong_like_history', 'coversong_topics', 'coversong_topic_votes', 'coversong_config', 'coversong_blocked_videos', 'coversong_blocked_channels']) {
    let ddl = schema.match(new RegExp(`CREATE TABLE IF NOT EXISTS "public"\\."${name}" \\([\\s\\S]*?\\n\\);`))?.[0]
    assert.ok(ddl, name)
    ddl = ddl.replace('"id" integer NOT NULL', '"id" serial PRIMARY KEY')
    await db.exec(ddl)
  }
  await db.exec(`ALTER TABLE public.coversong_videos ADD PRIMARY KEY(id), ADD CONSTRAINT coversong_videos_youtube_id_key UNIQUE(youtube_id);
    ALTER TABLE public.coversong_like_history ADD UNIQUE(user_id,video_id,competition_id,like_type);
    ALTER TABLE public.coversong_topic_votes ADD UNIQUE(user_id,topic_id);
    CREATE FUNCTION public.coversong_increment() RETURNS integer LANGUAGE sql AS 'SELECT 1';
    GRANT USAGE ON SCHEMA public TO anon,authenticated,service_role;
    GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
    GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
    GRANT ALL ON public.coversong_videos,public.coversong_like_history,public.coversong_topic_votes,public.coversong_config,public.profiles TO anon,authenticated;`)
  const view = schema.match(/CREATE OR REPLACE VIEW "public"\."coversong_videos_filtered" AS[\s\S]*?;\n/)[0]
  await db.exec(view)
  await db.exec(`GRANT SELECT ON public.coversong_videos_filtered TO service_role,anon,authenticated;
    ALTER TABLE public.coversong_videos ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.coversong_config ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Anyone can view videos" ON public.coversong_videos FOR SELECT USING(true);
    CREATE POLICY "Anyone can update videos" ON public.coversong_videos FOR UPDATE USING(true);
    CREATE POLICY "Anyone can insert videos" ON public.coversong_videos FOR INSERT WITH CHECK(true);
    CREATE POLICY "Anyone can select config" ON public.coversong_config FOR SELECT USING(true);
    CREATE POLICY "Anyone can insert config" ON public.coversong_config FOR INSERT WITH CHECK(true);`)
  await db.exec(migration)
  await db.exec(`INSERT INTO public.coversong_competitions (id,topic,start_time,end_time,status) VALUES (1,'old',now()-interval '1 hour',now()+interval '1 day','active');
    SELECT setval(pg_get_serial_sequence('public.coversong_competitions','id'),1);
    INSERT INTO public.coversong_videos (id,youtube_id,title,channel,topic,competition_id,views,likes,arena_likes,guest_likes,site_score,rank)
      VALUES ('old-video','youtube1','Cover','Artist','old',1,100,1,0,0,200,1);
    INSERT INTO public.coversong_topics (id,topic,votes_count) VALUES (1,'next song',0);`)
  return db
}
