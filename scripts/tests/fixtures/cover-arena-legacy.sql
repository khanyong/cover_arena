-- Disposable Cover Arena-only legacy schema used by tests.
CREATE TABLE IF NOT EXISTS "public"."coversong_competitions" (
    "id" integer NOT NULL,
    "topic" "text" NOT NULL,
    "start_time" timestamp with time zone NOT NULL,
    "end_time" timestamp with time zone NOT NULL,
    "status" "text" DEFAULT 'preparing'::"text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "round_number" integer,
    "announcement_date" timestamp with time zone,
    "total_participants" integer DEFAULT 0,
    "winner_video_id" "text",
    "winner_channel" "text",
    "winner_score" numeric,
    "runner_up_video_id" "text",
    "runner_up_channel" "text",
    "runner_up_score" numeric,
    "third_place_video_id" "text",
    "third_place_channel" "text",
    "third_place_score" numeric
);

CREATE TABLE IF NOT EXISTS "public"."coversong_competition_topics" (
    "competition_id" integer NOT NULL,
    "topic" "text" NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."coversong_videos" (
    "id" "text" NOT NULL,
    "title" "text" NOT NULL,
    "channel" "text" NOT NULL,
    "thumbnail" "text",
    "youtube_id" "text" NOT NULL,
    "views" integer DEFAULT 0,
    "likes" integer DEFAULT 0,
    "arena_likes" integer DEFAULT 0,
    "topic" "text" NOT NULL,
    "competition_id" integer,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "size" double precision DEFAULT 1,
    "score" double precision DEFAULT 0,
    "rank" integer,
    "weight" double precision DEFAULT 1,
    "candidate_score" double precision DEFAULT 0,
    "site_score" double precision DEFAULT 0,
    "guest_likes" integer DEFAULT 0,
    "description" "text",
    "published_at" timestamp with time zone,
    "channel_id" "text",
    "tags" "text"[],
    "category_id" "text",
    "default_language" "text",
    "default_audio_language" "text",
    "live_broadcast_content" "text",
    "thumbnail_default" "text",
    "thumbnail_medium" "text",
    "thumbnail_standard" "text",
    "thumbnail_maxres" "text",
    "dislikes" integer,
    "favorites" integer,
    "comments" integer,
    "duration" "text",
    "dimension" "text",
    "definition" "text",
    "caption" boolean,
    "licensed_content" boolean,
    "privacy_status" "text",
    "embeddable" boolean,
    "made_for_kids" boolean,
    "actual_start_time" timestamp with time zone,
    "actual_end_time" timestamp with time zone,
    "scheduled_start_time" timestamp with time zone,
    "concurrent_viewers" integer,
    "location_description" "text",
    "location_latitude" numeric,
    "location_longitude" numeric,
    "previous_rank" integer,
    "final_rank" integer
);

CREATE TABLE IF NOT EXISTS "public"."coversong_like_history" (
    "id" integer NOT NULL,
    "user_id" "uuid",
    "video_id" "text",
    "competition_id" integer,
    "like_type" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "coversong_like_history_like_type_check" CHECK (("like_type" = ANY (ARRAY['arena'::"text", 'guest'::"text"])))
);

CREATE TABLE IF NOT EXISTS "public"."coversong_topics" (
    "id" integer NOT NULL,
    "topic" "text" NOT NULL,
    "votes_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);

CREATE TABLE IF NOT EXISTS "public"."coversong_topic_votes" (
    "id" integer NOT NULL,
    "user_id" "uuid",
    "topic_id" integer,
    "created_at" timestamp with time zone DEFAULT "now"()
);

CREATE TABLE IF NOT EXISTS "public"."coversong_config" (
    "key" "text" NOT NULL,
    "value" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "id" integer NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."coversong_blocked_videos" (
    "id" integer NOT NULL,
    "youtube_id" "text" NOT NULL,
    "reason" "text",
    "blocked_by" "uuid",
    "blocked_at" timestamp with time zone DEFAULT "now"(),
    "unblocked_at" timestamp with time zone,
    "is_active" boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS "public"."coversong_blocked_channels" (
    "id" integer NOT NULL,
    "channel_name" "text",
    "channel_id" "text",
    "reason" "text",
    "blocked_by" "uuid",
    "blocked_at" timestamp with time zone DEFAULT "now"(),
    "unblocked_at" timestamp with time zone,
    "is_active" boolean DEFAULT true,
    CONSTRAINT "check_channel_identifier" CHECK ((("channel_name" IS NOT NULL) OR ("channel_id" IS NOT NULL)))
);

CREATE OR REPLACE VIEW "public"."coversong_videos_filtered" AS
 SELECT "v"."id",
    "v"."title",
    "v"."channel",
    "v"."thumbnail",
    "v"."youtube_id",
    "v"."views",
    "v"."likes",
    "v"."arena_likes",
    "v"."topic",
    "v"."competition_id",
    "v"."created_at",
    "v"."updated_at",
    "v"."size",
    "v"."score",
    "v"."rank",
    "v"."weight",
    "v"."candidate_score",
    "v"."site_score",
    "v"."guest_likes",
    "v"."description",
    "v"."published_at",
    "v"."channel_id",
    "v"."tags",
    "v"."category_id",
    "v"."default_language",
    "v"."default_audio_language",
    "v"."live_broadcast_content",
    "v"."thumbnail_default",
    "v"."thumbnail_medium",
    "v"."thumbnail_standard",
    "v"."thumbnail_maxres",
    "v"."dislikes",
    "v"."favorites",
    "v"."comments",
    "v"."duration",
    "v"."dimension",
    "v"."definition",
    "v"."caption",
    "v"."licensed_content",
    "v"."privacy_status",
    "v"."embeddable",
    "v"."made_for_kids",
    "v"."actual_start_time",
    "v"."actual_end_time",
    "v"."scheduled_start_time",
    "v"."concurrent_viewers",
    "v"."location_description",
    "v"."location_latitude",
    "v"."location_longitude",
    "v"."previous_rank"
   FROM "public"."coversong_videos" "v"
  WHERE ((NOT (EXISTS ( SELECT 1
           FROM "public"."coversong_blocked_videos" "b"
          WHERE (("b"."youtube_id" = "v"."youtube_id") AND ("b"."is_active" = true))))) AND (NOT (EXISTS ( SELECT 1
           FROM "public"."coversong_blocked_channels" "c"
          WHERE ((("c"."channel_name" = "v"."channel") OR ("c"."channel_id" = "v"."channel_id")) AND ("c"."is_active" = true))))));

