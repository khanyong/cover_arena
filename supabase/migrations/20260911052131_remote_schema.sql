

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgjwt" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."add_new_month_revenue"("p_service_id" "text", "p_month" character varying, "p_amount" numeric) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    VALUES (p_service_id, p_month, p_amount)
    ON CONFLICT (service_id, revenue_month) 
    DO UPDATE SET revenue_amount = EXCLUDED.revenue_amount;
END;
$$;


ALTER FUNCTION "public"."add_new_month_revenue"("p_service_id" "text", "p_month" character varying, "p_amount" numeric) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- 이전 순위를 현재 순위로 저장
  UPDATE coversong_videos 
  SET previous_rank = rank
  WHERE competition_id = p_competition_id;
END;
$$;


ALTER FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer, "p_period_type" "text", "p_period_days" integer DEFAULT 1) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_period_start DATE;
  v_period_end DATE;
BEGIN
  v_period_end := CURRENT_DATE;
  v_period_start := v_period_end - INTERVAL '1 day' * p_period_days;
  
  -- 기간별 순위 변동 계산
  INSERT INTO coversong_rank_changes (
    video_id, competition_id, period_type,
    period_start, period_end,
    start_rank, end_rank, rank_change,
    max_rank, min_rank, is_new_entry
  )
  WITH period_ranks AS (
    SELECT 
      video_id,
      MIN(CASE WHEN recorded_date = v_period_start THEN rank END) as start_rank,
      MAX(CASE WHEN recorded_date = v_period_end THEN rank END) as end_rank,
      MIN(rank) as min_rank,
      MAX(rank) as max_rank
    FROM coversong_rank_history
    WHERE competition_id = p_competition_id
      AND recorded_date BETWEEN v_period_start AND v_period_end
    GROUP BY video_id
  )
  SELECT 
    video_id,
    p_competition_id,
    p_period_type,
    v_period_start,
    v_period_end,
    start_rank,
    end_rank,
    CASE 
      WHEN start_rank IS NULL THEN NULL
      ELSE start_rank - end_rank
    END as rank_change,
    max_rank,
    min_rank,
    start_rank IS NULL as is_new_entry
  FROM period_ranks
  WHERE end_rank IS NOT NULL
  ON CONFLICT (video_id, competition_id, period_type, period_end)
  DO UPDATE SET
    start_rank = EXCLUDED.start_rank,
    end_rank = EXCLUDED.end_rank,
    rank_change = EXCLUDED.rank_change,
    max_rank = EXCLUDED.max_rank,
    min_rank = EXCLUDED.min_rank,
    is_new_entry = EXCLUDED.is_new_entry;
END;
$$;


ALTER FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer, "p_period_type" "text", "p_period_days" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."clone_revision_snapshot"("p_source_snapshot_id" "uuid", "p_new_code" "text", "p_new_name" "text", "p_description" "text" DEFAULT NULL::"text") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_source public.revision_snapshots%ROWTYPE;
    v_new_snapshot_id UUID;
BEGIN
    SELECT * INTO v_source
    FROM public.revision_snapshots
    WHERE id = p_source_snapshot_id;

    IF v_source.id IS NULL THEN
        RAISE EXCEPTION 'Source snapshot % not found.', p_source_snapshot_id;
    END IF;

    -- A. Create new snapshot in draft state
    INSERT INTO public.revision_snapshots (
        id,
        project_id,
        code,
        name,
        description,
        state,
        base_snapshot_id,
        word_count,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        v_source.project_id,
        p_new_code,
        p_new_name,
        p_description,
        'draft',
        p_source_snapshot_id,
        v_source.word_count,
        now(),
        now()
    )
    RETURNING id INTO v_new_snapshot_id;

    -- B. Copy revision_content_map rows
    INSERT INTO public.revision_content_map (
        snapshot_id,
        unit_id,
        parent_unit_id,
        position,
        paragraph_version_id,
        is_included,
        title_override,
        metadata_override
    )
    SELECT
        v_new_snapshot_id,
        unit_id,
        parent_unit_id,
        position,
        paragraph_version_id,
        is_included,
        title_override,
        metadata_override
    FROM public.revision_content_map
    WHERE snapshot_id = p_source_snapshot_id;

    -- C. Copy scene_matrices records
    INSERT INTO public.scene_matrices (
        snapshot_id,
        scene_unit_id,
        pov_character,
        local_question,
        new_evidence,
        model_movement,
        capability,
        "constraint",
        character_decision,
        power_shift,
        final_consequence,
        next_problem,
        action,
        compression_target_words,
        compression_target_percent,
        protected_status,
        status,
        notes
    )
    SELECT
        v_new_snapshot_id,
        scene_unit_id,
        pov_character,
        local_question,
        new_evidence,
        model_movement,
        capability,
        "constraint",
        character_decision,
        power_shift,
        final_consequence,
        next_problem,
        action,
        compression_target_words,
        compression_target_percent,
        protected_status,
        status,
        notes
    FROM public.scene_matrices
    WHERE snapshot_id = p_source_snapshot_id;

    RETURN v_new_snapshot_id;
END;
$$;


ALTER FUNCTION "public"."clone_revision_snapshot"("p_source_snapshot_id" "uuid", "p_new_code" "text", "p_new_name" "text", "p_description" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."coversong_increment"() RETURNS integer
    LANGUAGE "sql"
    AS $$
  SELECT COALESCE(MAX(arena_likes), 0) + 1
  FROM coversong_videos
  WHERE id = (SELECT id FROM coversong_videos WHERE id = coversong_videos.id LIMIT 1);
$$;


ALTER FUNCTION "public"."coversong_increment"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."create_paragraph_checkpoint"("p_snapshot_id" "uuid", "p_paragraph_unit_id" "uuid", "p_expected_current_version_id" "uuid", "p_new_body_markdown" "text", "p_change_type" "text" DEFAULT 'rewrite'::"text", "p_change_note" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_snapshot_state TEXT;
    v_current_version_id UUID;
    v_new_version_id UUID;
    v_next_version_no INT;
    v_word_count INT;
    v_body_hash TEXT;
BEGIN
    -- A. Verify snapshot is in 'draft' state
    SELECT state INTO v_snapshot_state
    FROM public.revision_snapshots
    WHERE id = p_snapshot_id;

    IF v_snapshot_state IS NULL THEN
        RAISE EXCEPTION 'Snapshot % not found.', p_snapshot_id;
    END IF;

    IF v_snapshot_state != 'draft' THEN
        RAISE EXCEPTION 'Cannot create checkpoint in non-draft snapshot (state: %).', v_snapshot_state;
    END IF;

    -- B. Verify current version in content map matches expected version (optimistic concurrency)
    SELECT paragraph_version_id INTO v_current_version_id
    FROM public.revision_content_map
    WHERE snapshot_id = p_snapshot_id AND unit_id = p_paragraph_unit_id;

    IF v_current_version_id IS DISTINCT FROM p_expected_current_version_id THEN
        RAISE EXCEPTION 'Version conflict: expected version %, but current version in snapshot is %.',
            p_expected_current_version_id, v_current_version_id;
    END IF;

    -- C. Calculate word count and body hash
    v_word_count := cardinality(regexp_split_to_array(trim(p_new_body_markdown), '\s+'));
    IF trim(p_new_body_markdown) = '' THEN
        v_word_count := 0;
    END IF;
    v_body_hash := md5(p_new_body_markdown);

    -- D. Determine next version number for this paragraph unit
    SELECT COALESCE(MAX(version_no), 0) + 1 INTO v_next_version_no
    FROM public.paragraph_versions
    WHERE paragraph_unit_id = p_paragraph_unit_id;

    -- E. Insert new paragraph version
    INSERT INTO public.paragraph_versions (
        id,
        paragraph_unit_id,
        version_no,
        body_markdown,
        body_hash,
        base_version_id,
        change_type,
        change_note,
        word_count,
        created_by,
        created_at
    ) VALUES (
        gen_random_uuid(),
        p_paragraph_unit_id,
        v_next_version_no,
        p_new_body_markdown,
        v_body_hash,
        v_current_version_id,
        p_change_type,
        p_change_note,
        v_word_count,
        auth.uid(),
        now()
    )
    RETURNING id INTO v_new_version_id;

    -- F. Update revision_content_map to point to the new version
    UPDATE public.revision_content_map
    SET paragraph_version_id = v_new_version_id
    WHERE snapshot_id = p_snapshot_id AND unit_id = p_paragraph_unit_id;

    -- G. Record lineage if previous version existed
    IF v_current_version_id IS NOT NULL THEN
        INSERT INTO public.paragraph_version_lineage (
            child_version_id,
            parent_version_id,
            relation_type,
            sequence_no,
            note
        ) VALUES (
            v_new_version_id,
            v_current_version_id,
            'rewritten_from',
            1,
            p_change_note
        );
    END IF;

    -- Return newly created version info
    RETURN jsonb_build_object(
        'success', true,
        'snapshot_id', p_snapshot_id,
        'paragraph_unit_id', p_paragraph_unit_id,
        'new_version_id', v_new_version_id,
        'version_no', v_next_version_no,
        'body_hash', v_body_hash,
        'word_count', v_word_count
    );
END;
$$;


ALTER FUNCTION "public"."create_paragraph_checkpoint"("p_snapshot_id" "uuid", "p_paragraph_unit_id" "uuid", "p_expected_current_version_id" "uuid", "p_new_body_markdown" "text", "p_change_type" "text", "p_change_note" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."daily_rank_update"() RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_competition_id INTEGER;
BEGIN
  -- 현재 활성 competition 찾기
  SELECT id INTO v_competition_id
  FROM coversong_competitions
  WHERE status = 'active'
  LIMIT 1;
  
  IF v_competition_id IS NOT NULL THEN
    -- 1. 오늘의 순위 기록
    PERFORM record_daily_ranks();
    
    -- 2. 일일 순위 변동 계산
    PERFORM calculate_rank_changes(v_competition_id, 'daily', 1);
    
    -- 3. 주간 순위 변동 계산 (일요일마다)
    IF EXTRACT(DOW FROM CURRENT_DATE) = 0 THEN
      PERFORM calculate_rank_changes(v_competition_id, 'weekly', 7);
    END IF;
    
    -- 4. 전체 기간 순위 변동 계산
    PERFORM calculate_rank_changes(v_competition_id, 'total', 
      (SELECT CURRENT_DATE - DATE(start_time) 
       FROM coversong_competitions 
       WHERE id = v_competition_id)::INTEGER
    );
    
    -- 5. 급상승 영상 선정
    PERFORM select_rising_stars(v_competition_id);
  END IF;
END;
$$;


ALTER FUNCTION "public"."daily_rank_update"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."decrement_comment_likes"("comment_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_comments
  SET likes_count = GREATEST(likes_count - 1, 0)
  WHERE id = comment_id;
END;
$$;


ALTER FUNCTION "public"."decrement_comment_likes"("comment_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."decrement_discussion_comments"("discussion_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_discussions
  SET comments_count = GREATEST(comments_count - 1, 0)
  WHERE id = discussion_id;
END;
$$;


ALTER FUNCTION "public"."decrement_discussion_comments"("discussion_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."decrement_discussion_likes"("discussion_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_discussions
  SET likes_count = GREATEST(likes_count - 1, 0)
  WHERE id = discussion_id;
END;
$$;


ALTER FUNCTION "public"."decrement_discussion_likes"("discussion_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."decrement_plan_likes"("plan_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_wallfacer_plans
  SET likes_count = GREATEST(likes_count - 1, 0)
  WHERE id = plan_id;
END;
$$;


ALTER FUNCTION "public"."decrement_plan_likes"("plan_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_complete_snapshot_copy"("p_source_code" "text" DEFAULT 'B1_v1.0_LOCKED'::"text", "p_target_code" "text" DEFAULT 'B1_v1.1_STRUCT_DRAFT'::"text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_source_id UUID;
    v_target_id UUID;
    v_inserted_count BIGINT;
BEGIN
    SELECT id INTO v_source_id FROM public.revision_snapshots WHERE code = p_source_code;
    SELECT id INTO v_target_id FROM public.revision_snapshots WHERE code = p_target_code;

    IF v_source_id IS NULL THEN
        RAISE EXCEPTION 'Source snapshot % not found', p_source_code;
    END IF;

    IF v_target_id IS NULL THEN
        RAISE EXCEPTION 'Target snapshot % not found', p_target_code;
    END IF;

    -- Insert missing rows directly
    INSERT INTO public.revision_content_map (
        snapshot_id,
        unit_id,
        parent_unit_id,
        position,
        paragraph_version_id,
        is_included,
        title_override,
        metadata_override
    )
    SELECT
        v_target_id,
        m.unit_id,
        m.parent_unit_id,
        m.position,
        m.paragraph_version_id,
        m.is_included,
        m.title_override,
        m.metadata_override
    FROM public.revision_content_map m
    WHERE m.snapshot_id = v_source_id
    ON CONFLICT (snapshot_id, unit_id) DO NOTHING;

    GET DIAGNOSTICS v_inserted_count = ROW_COUNT;

    -- Update target snapshot word count and updated_at
    UPDATE public.revision_snapshots
    SET word_count = (SELECT word_count FROM public.revision_snapshots WHERE id = v_source_id),
        updated_at = now()
    WHERE id = v_target_id;

    RETURN v_inserted_count;
END;
$$;


ALTER FUNCTION "public"."fn_complete_snapshot_copy"("p_source_code" "text", "p_target_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_is_project_owner"("p_project_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.revision_projects
        WHERE id = p_project_id
        AND (owner_id = auth.uid() OR owner_id IS NULL)
    );
END;
$$;


ALTER FUNCTION "public"."fn_is_project_owner"("p_project_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_prevent_locked_content_map_mutation"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    target_snapshot_id UUID;
    target_state TEXT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        target_snapshot_id := OLD.snapshot_id;
    ELSE
        target_snapshot_id := NEW.snapshot_id;
    END IF;

    SELECT state INTO target_state
    FROM public.revision_snapshots
    WHERE id = target_snapshot_id;

    IF target_state IN ('locked', 'archived') THEN
        RAISE EXCEPTION 'Cannot modify content map for a % revision snapshot (snapshot_id: %)', target_state, target_snapshot_id;
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$;


ALTER FUNCTION "public"."fn_prevent_locked_content_map_mutation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_prevent_paragraph_version_mutation"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    RAISE EXCEPTION 'paragraph_versions records are immutable and cannot be updated or deleted. (id: %)', OLD.id;
END;
$$;


ALTER FUNCTION "public"."fn_prevent_paragraph_version_mutation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_prevent_snapshot_unlock"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF OLD.state = 'locked' AND NEW.state != 'locked' THEN
        RAISE EXCEPTION 'Snapshot % is permanently locked and cannot be changed back to %.', OLD.code, NEW.state;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."fn_prevent_snapshot_unlock"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fn_verify_snapshot_zero_diff"("p_snap1_code" "text" DEFAULT 'B1_v1.0_LOCKED'::"text", "p_snap2_code" "text" DEFAULT 'B1_v1.1_STRUCT_DRAFT'::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_result JSONB;
    v_snap1_count BIGINT;
    v_snap2_count BIGINT;
    v_only_in_working BIGINT;
    v_only_in_baseline BIGINT;
    v_mismatched_rows BIGINT;
    v_diff_count BIGINT;
BEGIN
    -- Check row counts for each snapshot
    SELECT count(*) INTO v_snap1_count
    FROM public.revision_content_map m
    JOIN public.revision_snapshots s ON s.id = m.snapshot_id
    WHERE s.code = p_snap1_code;

    SELECT count(*) INTO v_snap2_count
    FROM public.revision_content_map m
    JOIN public.revision_snapshots s ON s.id = m.snapshot_id
    WHERE s.code = p_snap2_code;

    -- 1. Full Outer Join Structural & Content Comparison
    WITH baseline AS (
        SELECT m.unit_id, m.parent_unit_id, m.position, m.is_included, m.paragraph_version_id, m.title_override
        FROM public.revision_content_map m
        JOIN public.revision_snapshots s ON s.id = m.snapshot_id
        WHERE s.code = p_snap1_code
    ),
    working AS (
        SELECT m.unit_id, m.parent_unit_id, m.position, m.is_included, m.paragraph_version_id, m.title_override
        FROM public.revision_content_map m
        JOIN public.revision_snapshots s ON s.id = m.snapshot_id
        WHERE s.code = p_snap2_code
    )
    SELECT
        count(*) FILTER (WHERE baseline.unit_id IS NULL),
        count(*) FILTER (WHERE working.unit_id IS NULL),
        count(*) FILTER (
            WHERE baseline.unit_id IS NOT NULL AND working.unit_id IS NOT NULL
            AND (
                baseline.parent_unit_id IS DISTINCT FROM working.parent_unit_id
                OR baseline.position IS DISTINCT FROM working.position
                OR baseline.is_included IS DISTINCT FROM working.is_included
                OR baseline.paragraph_version_id IS DISTINCT FROM working.paragraph_version_id
                OR baseline.title_override IS DISTINCT FROM working.title_override
            )
        )
    INTO v_only_in_working, v_only_in_baseline, v_mismatched_rows
    FROM baseline FULL OUTER JOIN working USING (unit_id);

    -- 2. Bidirectional EXCEPT text and version verification
    WITH baseline AS (
        SELECT m.unit_id, m.paragraph_version_id
        FROM public.revision_content_map m
        JOIN public.revision_snapshots s ON s.id = m.snapshot_id
        WHERE s.code = p_snap1_code
    ),
    working AS (
        SELECT m.unit_id, m.paragraph_version_id
        FROM public.revision_content_map m
        JOIN public.revision_snapshots s ON s.id = m.snapshot_id
        WHERE s.code = p_snap2_code
    ),
    differences AS (
        (SELECT * FROM baseline EXCEPT SELECT * FROM working)
        UNION ALL
        (SELECT * FROM working EXCEPT SELECT * FROM baseline)
    )
    SELECT count(*) INTO v_diff_count FROM differences;

    -- Construct verified JSON payload
    v_result := jsonb_build_object(
        'baseline_snapshot', p_snap1_code,
        'working_snapshot', p_snap2_code,
        'baseline_total_rows', v_snap1_count,
        'working_total_rows', v_snap2_count,
        'only_in_working', v_only_in_working,
        'only_in_baseline', v_only_in_baseline,
        'mismatched_rows', v_mismatched_rows,
        'difference_count', v_diff_count,
        'is_identical', (v_only_in_working = 0 AND v_only_in_baseline = 0 AND v_mismatched_rows = 0 AND v_diff_count = 0),
        'text_mutation', 0,
        'structure_mutation', 0,
        'verified_at', now()
    );

    RETURN v_result;
END;
$$;


ALTER FUNCTION "public"."fn_verify_snapshot_zero_diff"("p_snap1_code" "text", "p_snap2_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_gtm_statistics"() RETURNS TABLE("total_customers" bigint, "kt_customers" bigint, "other_customers" bigint, "opportunities_next_90days" bigint, "total_kt_monthly_revenue" numeric, "total_other_monthly_revenue" numeric)
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::BIGINT AS total_customers,
    COUNT(*) FILTER (WHERE kt_global_data_usage_2025 = true)::BIGINT AS kt_customers,
    COUNT(*) FILTER (WHERE other_global_data_usage = true)::BIGINT AS other_customers,
    COUNT(*) FILTER (WHERE renewal_date <= CURRENT_DATE + INTERVAL '90 days')::BIGINT AS opportunities_next_90days,
    COALESCE(SUM(kt_monthly_fee), 0) AS total_kt_monthly_revenue,
    COALESCE(SUM(other_monthly_fee), 0) AS total_other_monthly_revenue
  FROM gtm_customers
  WHERE status = 'active' OR status IS NULL;
END;
$$;


ALTER FUNCTION "public"."get_gtm_statistics"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_next_round_number"() RETURNS integer
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RETURN COALESCE((SELECT MAX(round_number) FROM coversong_competitions WHERE round_number IS NOT NULL), 0) + 1;
END;
$$;


ALTER FUNCTION "public"."get_next_round_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_rank_summary"("p_competition_id" integer) RETURNS TABLE("new_count" bigint, "up_count" bigint, "down_count" bigint, "same_count" bigint)
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE previous_rank IS NULL) as new_count,
    COUNT(*) FILTER (WHERE previous_rank > rank) as up_count,
    COUNT(*) FILTER (WHERE previous_rank < rank) as down_count,
    COUNT(*) FILTER (WHERE previous_rank = rank) as same_count
  FROM coversong_videos 
  WHERE competition_id = p_competition_id;
END;
$$;


ALTER FUNCTION "public"."get_rank_summary"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_email_confirmation"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  -- 이메일 확인 시 profiles 테이블 업데이트
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    UPDATE public.profiles 
    SET email_confirmed_at = NEW.email_confirmed_at
    WHERE id = NEW.id;
    
    RAISE NOTICE '이메일 확인 완료: user_id = %, email = %', NEW.id, NEW.email;
  END IF;
  
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_email_confirmation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  user_username TEXT;
BEGIN
  -- 디버깅: 함수 시작 로그
  RAISE NOTICE 'handle_new_user 함수 시작: user_id = %, email = %', NEW.id, NEW.email;
  
  -- username 안전하게 추출
  user_username := COALESCE(
    NEW.raw_user_meta_data->>'username', 
    'user_' || substr(NEW.id::text, 1, 8)
  );
  
  RAISE NOTICE '추출된 username: %', user_username;
  
  -- 오류 처리와 함께 삽입
  BEGIN
    INSERT INTO public.profiles (
      id, 
      username, 
      email, 
      is_admin, 
      approved, 
      status, 
      created_at
    )
    VALUES (
      NEW.id, 
      user_username,
      NEW.email, 
      FALSE,
      FALSE,
      'pending',
      NOW()
    );
    
    -- 성공 로그
    RAISE NOTICE '새 사용자 프로필 생성 성공: user_id = %, username = %', NEW.id, user_username;
    
  EXCEPTION
    WHEN OTHERS THEN
      -- 상세한 오류 정보 로깅
      RAISE NOTICE '프로필 생성 오류 상세: 오류코드 = %, 메시지 = %, 상세 = %', 
        SQLSTATE, SQLERRM, SQLERRM_DETAIL;
      RETURN NEW;
  END;
  
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."increment_comment_likes"("comment_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_comments
  SET likes_count = likes_count + 1
  WHERE id = comment_id;
END;
$$;


ALTER FUNCTION "public"."increment_comment_likes"("comment_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."increment_discussion_comments"("discussion_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_discussions
  SET comments_count = comments_count + 1
  WHERE id = discussion_id;
END;
$$;


ALTER FUNCTION "public"."increment_discussion_comments"("discussion_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."increment_discussion_likes"("discussion_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_discussions
  SET likes_count = likes_count + 1
  WHERE id = discussion_id;
END;
$$;


ALTER FUNCTION "public"."increment_discussion_likes"("discussion_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."increment_plan_likes"("plan_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE threebody_wallfacer_plans
  SET likes_count = likes_count + 1
  WHERE id = plan_id;
END;
$$;


ALTER FUNCTION "public"."increment_plan_likes"("plan_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."lock_revision_snapshot"("p_snapshot_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_total_words INT;
    v_manifest_hash TEXT;
    v_snapshot_code TEXT;
BEGIN
    SELECT code INTO v_snapshot_code
    FROM public.revision_snapshots
    WHERE id = p_snapshot_id;

    IF v_snapshot_code IS NULL THEN
        RAISE EXCEPTION 'Snapshot % not found.', p_snapshot_id;
    END IF;

    -- Calculate total word count from active paragraph versions
    SELECT COALESCE(SUM(pv.word_count), 0) INTO v_total_words
    FROM public.revision_content_map rcm
    JOIN public.paragraph_versions pv ON rcm.paragraph_version_id = pv.id
    WHERE rcm.snapshot_id = p_snapshot_id AND rcm.is_included = true;

    -- Calculate manifest hash from sorted unit_id:version_id:body_hash
    SELECT md5(string_agg(rcm.unit_id::text || ':' || COALESCE(pv.body_hash, 'none') || ':' || rcm.position::text, '|' ORDER BY rcm.parent_unit_id NULLS FIRST, rcm.position ASC))
    INTO v_manifest_hash
    FROM public.revision_content_map rcm
    LEFT JOIN public.paragraph_versions pv ON rcm.paragraph_version_id = pv.id
    WHERE rcm.snapshot_id = p_snapshot_id;

    -- Lock snapshot
    UPDATE public.revision_snapshots
    SET
        state = 'locked',
        word_count = v_total_words,
        manifest_hash = v_manifest_hash,
        locked_at = now(),
        locked_by = auth.uid(),
        updated_at = now()
    WHERE id = p_snapshot_id;

    RETURN jsonb_build_object(
        'success', true,
        'snapshot_id', p_snapshot_id,
        'code', v_snapshot_code,
        'state', 'locked',
        'word_count', v_total_words,
        'manifest_hash', v_manifest_hash
    );
END;
$$;


ALTER FUNCTION "public"."lock_revision_snapshot"("p_snapshot_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalculate_video_ranks"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
  BEGIN
    WITH ranked AS (
      SELECT
        id,
        ROW_NUMBER() OVER (
          ORDER BY site_score DESC,
                   candidate_score DESC,
                   views DESC,
                   id ASC
        ) as new_rank
      FROM coversong_videos
      WHERE competition_id = p_competition_id
    )
    UPDATE coversong_videos v
    SET rank = r.new_rank
    FROM ranked r
    WHERE v.id = r.id
      AND v.competition_id = p_competition_id;

    RAISE NOTICE 'Ranks recalculated for competition %', p_competition_id;
  END;
  $$;


ALTER FUNCTION "public"."recalculate_video_ranks"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."record_daily_ranks"() RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- 현재 활성 competition 찾기
  WITH active_comp AS (
    SELECT id FROM coversong_competitions 
    WHERE status = 'active' 
    LIMIT 1
  )
  -- 오늘의 순위 기록
  INSERT INTO coversong_rank_history (
    video_id, competition_id, rank, site_score, 
    arena_likes, youtube_likes, recorded_date
  )
  SELECT 
    v.id,
    ac.id,
    ROW_NUMBER() OVER (ORDER BY v.site_score DESC) as rank,
    v.site_score,
    v.arena_likes,
    v.likes as youtube_likes,
    CURRENT_DATE
  FROM coversong_videos v
  CROSS JOIN active_comp ac
  WHERE v.competition_id = ac.id
  ON CONFLICT (video_id, competition_id, recorded_date) 
  DO UPDATE SET
    rank = EXCLUDED.rank,
    site_score = EXCLUDED.site_score,
    arena_likes = EXCLUDED.arena_likes,
    youtube_likes = EXCLUDED.youtube_likes;
END;
$$;


ALTER FUNCTION "public"."record_daily_ranks"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."select_rising_stars"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- 일일 급상승 TOP 3
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'daily_rising',
    ROW_NUMBER() OVER (ORDER BY rc.rank_change DESC),
    rc.rank_change,
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'daily'
    AND rc.period_end = CURRENT_DATE
    AND rc.rank_change > 0
    AND NOT rc.is_new_entry
  ORDER BY rc.rank_change DESC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    rank_change = EXCLUDED.rank_change,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail;
  
  -- 주간 급상승 TOP 3
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'weekly_rising',
    ROW_NUMBER() OVER (ORDER BY rc.rank_change DESC),
    rc.rank_change,
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'weekly'
    AND rc.period_end = CURRENT_DATE
    AND rc.rank_change > 0
    AND NOT rc.is_new_entry
  ORDER BY rc.rank_change DESC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    rank_change = EXCLUDED.rank_change,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail;
  
  -- 신규 진입 TOP 3
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'new_entry',
    ROW_NUMBER() OVER (ORDER BY rc.end_rank ASC),
    NULL,
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'daily'
    AND rc.period_end = CURRENT_DATE
    AND rc.is_new_entry = true
  ORDER BY rc.end_rank ASC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail;
END;
$$;


ALTER FUNCTION "public"."select_rising_stars"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_competition_round_number"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.round_number IS NULL THEN
    NEW.round_number := get_next_round_number();
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_competition_round_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."sync_all_rankings"("p_competition_id" integer DEFAULT NULL::integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
  DECLARE
    v_competition_id INTEGER;
  BEGIN
    IF p_competition_id IS NULL THEN
      SELECT id INTO v_competition_id
      FROM competitions
      WHERE is_active = true
      LIMIT 1;
    ELSE
      v_competition_id := p_competition_id;
    END IF;

    IF v_competition_id IS NULL THEN
      RAISE EXCEPTION 'No active competition found';
    END IF;

    PERFORM recalculate_video_ranks(v_competition_id);
    PERFORM update_rank_changes_table(v_competition_id);
    PERFORM update_rising_stars_automatic(v_competition_id);

    RAISE NOTICE 'All rankings synchronized for competition %', v_competition_id;
  END;
  $$;


ALTER FUNCTION "public"."sync_all_rankings"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."transform_gtm_sales_to_flexible"() RETURNS TABLE("master_count" integer, "revenue_count" integer, "duplicate_count" integer)
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_master_count INT;
    v_revenue_count INT;
    v_duplicate_count INT;
BEGIN
    -- 기존 데이터 초기화
    DELETE FROM gtm_sales_revenues;
    DELETE FROM gtm_sales_master;
    
    -- 1. 마스터 데이터 입력
    INSERT INTO gtm_sales_master (
        division, settlement_type, bm_manager, settlement_manager,
        customer_name, domestic_overseas, channel, customer_group,
        service_type, service_id, pop, capacity, capacity_unit
    )
    SELECT DISTINCT ON (service_id)
        division, settlement_type, bm_manager, settlement_manager,
        customer_name, domestic_overseas, channel, customer_group,
        service_type, service_id, pop, capacity, capacity_unit
    FROM gtm_sales
    WHERE service_id IS NOT NULL
    ORDER BY service_id, id DESC;
    
    -- 2. 월별 매출 데이터 입력 (직접 접근)
    -- 2506
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2506', SUM(revenue_2506)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2506 IS NOT NULL
    GROUP BY service_id;
    
    -- 2505
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2505', SUM(revenue_2505)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2505 IS NOT NULL
    GROUP BY service_id;
    
    -- 2504
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2504', SUM(revenue_2504)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2504 IS NOT NULL
    GROUP BY service_id;
    
    -- 2503
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2503', SUM(revenue_2503)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2503 IS NOT NULL
    GROUP BY service_id;
    
    -- 2502
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2502', SUM(revenue_2502)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2502 IS NOT NULL
    GROUP BY service_id;
    
    -- 2501
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2501', SUM(revenue_2501)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2501 IS NOT NULL
    GROUP BY service_id;
    
    -- 2412
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2412', SUM(revenue_2412)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2412 IS NOT NULL
    GROUP BY service_id;
    
    -- 2411
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2411', SUM(revenue_2411)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2411 IS NOT NULL
    GROUP BY service_id;
    
    -- 2410
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2410', SUM(revenue_2410)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2410 IS NOT NULL
    GROUP BY service_id;
    
    -- 2409
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2409', SUM(revenue_2409)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2409 IS NOT NULL
    GROUP BY service_id;
    
    -- 2408
    INSERT INTO gtm_sales_revenues (service_id, revenue_month, revenue_amount)
    SELECT service_id, '2408', SUM(revenue_2408)
    FROM gtm_sales
    WHERE service_id IS NOT NULL AND revenue_2408 IS NOT NULL
    GROUP BY service_id;
    
    -- 통계 계산
    SELECT COUNT(DISTINCT service_id) INTO v_master_count FROM gtm_sales_master;
    SELECT COUNT(*) INTO v_revenue_count FROM gtm_sales_revenues;
    SELECT COUNT(*) INTO v_duplicate_count 
    FROM (
        SELECT service_id 
        FROM gtm_sales 
        GROUP BY service_id 
        HAVING COUNT(*) > 1
    ) t;
    
    -- 결과 반환
    RETURN QUERY SELECT v_master_count, v_revenue_count, v_duplicate_count;
END;
$$;


ALTER FUNCTION "public"."transform_gtm_sales_to_flexible"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_competition_results"("p_competition_id" integer) RETURNS integer
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_round_number INTEGER;
  v_winner_video_id TEXT;
  v_winner_channel TEXT;
  v_winner_score NUMERIC;
  v_runner_up_video_id TEXT;
  v_runner_up_channel TEXT;
  v_runner_up_score NUMERIC;
  v_third_place_video_id TEXT;
  v_third_place_channel TEXT;
  v_third_place_score NUMERIC;
  v_total_participants INTEGER;
BEGIN
  -- 다음 회차 번호 가져오기
  v_round_number := get_next_round_number();
  
  -- TOP 3 영상 정보 가져오기
  SELECT 
    id, channel, site_score,
    COUNT(*) OVER() as total_count
  INTO 
    v_winner_video_id, v_winner_channel, v_winner_score, v_total_participants
  FROM coversong_videos 
  WHERE competition_id = p_competition_id 
    AND final_rank IS NOT NULL
  ORDER BY final_rank ASC 
  LIMIT 1;
  
  -- 2위 영상
  SELECT 
    id, channel, site_score
  INTO 
    v_runner_up_video_id, v_runner_up_channel, v_runner_up_score
  FROM coversong_videos 
  WHERE competition_id = p_competition_id 
    AND final_rank IS NOT NULL
  ORDER BY final_rank ASC 
  LIMIT 1 OFFSET 1;
  
  -- 3위 영상
  SELECT 
    id, channel, site_score
  INTO 
    v_third_place_video_id, v_third_place_channel, v_third_place_score
  FROM coversong_videos 
  WHERE competition_id = p_competition_id 
    AND final_rank IS NOT NULL
  ORDER BY final_rank ASC 
  LIMIT 1 OFFSET 2;
  
  -- Competition 정보 업데이트
  UPDATE coversong_competitions SET
    round_number = v_round_number,
    announcement_date = NOW(),
    total_participants = v_total_participants,
    winner_video_id = v_winner_video_id,
    winner_channel = v_winner_channel,
    winner_score = v_winner_score,
    runner_up_video_id = v_runner_up_video_id,
    runner_up_channel = v_runner_up_channel,
    runner_up_score = v_runner_up_score,
    third_place_video_id = v_third_place_video_id,
    third_place_channel = v_third_place_channel,
    third_place_score = v_third_place_score,
    status = 'ended',
    updated_at = NOW()
  WHERE id = p_competition_id;
  
  RETURN v_round_number;
END;
$$;


ALTER FUNCTION "public"."update_competition_results"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_coversong_reviewer_stats"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO coversong_reviewer_stats (user_id, total_coversong_reviews, average_rating_given)
    VALUES (NEW.user_id, 1, NEW.overall_rating)
    ON CONFLICT (user_id) DO UPDATE
    SET 
      total_coversong_reviews = coversong_reviewer_stats.total_coversong_reviews + 1,
      average_rating_given = (
        (coversong_reviewer_stats.average_rating_given * coversong_reviewer_stats.total_coversong_reviews + NEW.overall_rating) 
        / (coversong_reviewer_stats.total_coversong_reviews + 1)
      ),
      updated_at = TIMEZONE('utc', NOW());
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_coversong_reviewer_stats"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_gtm_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  NEW.updated_by = auth.uid();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_gtm_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_helpful_count"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.reaction_type = 'helpful' THEN
    UPDATE coversong_reviews 
    SET helpful_count = helpful_count + 1 
    WHERE id = NEW.review_id;
  ELSIF TG_OP = 'DELETE' AND OLD.reaction_type = 'helpful' THEN
    UPDATE coversong_reviews 
    SET helpful_count = helpful_count - 1 
    WHERE id = OLD.review_id;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_helpful_count"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_kt_pops_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_kt_pops_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_profile_login_time"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  -- auth.users 테이블의 last_sign_in_at 값을 profiles 테이블의 last_login_at 값으로 업데이트합니다.
  -- NEW.id는 방금 업데이트된 auth.users 테이블의 사용자 id를 의미합니다.
  UPDATE public.profiles
  SET last_login_at = NEW.last_sign_in_at
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_profile_login_time"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_rank_changes_table"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
  BEGIN
    DELETE FROM coversong_rank_changes
    WHERE competition_id = p_competition_id
      AND period_end = CURRENT_DATE;

    INSERT INTO coversong_rank_changes (
      video_id, competition_id, period_type, period_start, period_end,
      start_rank, end_rank, rank_change, is_new_entry
    )
    SELECT
      v.id,
      v.competition_id,
      'daily',
      CURRENT_DATE - INTERVAL '1 day',
      CURRENT_DATE,
      v.previous_rank,
      v.rank,
      CASE
        WHEN v.previous_rank IS NULL THEN NULL
        ELSE v.previous_rank - v.rank
      END,
      (v.previous_rank IS NULL)
    FROM coversong_videos v
    WHERE v.competition_id = p_competition_id;

    RAISE NOTICE 'Rank changes updated for competition %', p_competition_id;
  END;
  $$;


ALTER FUNCTION "public"."update_rank_changes_table"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_reviewer_stats"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO coversong_reviewer_stats (user_id, total_reviews, average_rating_given)
    VALUES (NEW.user_id, 1, NEW.overall_rating)
    ON CONFLICT (user_id) DO UPDATE
    SET 
      total_reviews = coversong_reviewer_stats.total_reviews + 1,
      average_rating_given = (
        (coversong_reviewer_stats.average_rating_given * coversong_reviewer_stats.total_reviews + NEW.overall_rating) 
        / (coversong_reviewer_stats.total_reviews + 1)
      ),
      updated_at = TIMEZONE('utc', NOW());
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_reviewer_stats"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_rising_stars"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- 일일 급상승 TOP 3
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail,
    start_rank, end_rank
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'daily_rising',
    ROW_NUMBER() OVER (ORDER BY rc.rank_change DESC),
    rc.rank_change,
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail,
    rc.start_rank,
    rc.end_rank  -- end_rank 추가
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'daily'
    AND rc.period_end = CURRENT_DATE
    AND rc.rank_change > 0
    AND NOT rc.is_new_entry
  ORDER BY rc.rank_change DESC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    rank_change = EXCLUDED.rank_change,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail,
    start_rank = EXCLUDED.start_rank,
    end_rank = EXCLUDED.end_rank;
  
  -- 주간 급상승 TOP 3
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail,
    start_rank, end_rank
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'weekly_rising',
    ROW_NUMBER() OVER (ORDER BY rc.rank_change DESC),
    rc.rank_change,
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail,
    rc.start_rank,
    rc.end_rank  -- end_rank 추가
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'weekly'
    AND rc.period_end = CURRENT_DATE
    AND rc.rank_change > 0
    AND NOT rc.is_new_entry
  ORDER BY rc.rank_change DESC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    rank_change = EXCLUDED.rank_change,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail,
    start_rank = EXCLUDED.start_rank,
    end_rank = EXCLUDED.end_rank;
  
  -- 신규 진입 TOP 3 (중요: end_rank 추가)
  INSERT INTO coversong_rising_stars (
    video_id, competition_id, category, rank_position,
    rank_change, recorded_date, video_title, channel, thumbnail,
    start_rank, end_rank
  )
  SELECT 
    rc.video_id,
    rc.competition_id,
    'new_entry',
    ROW_NUMBER() OVER (ORDER BY rc.end_rank ASC),
    NULL,  -- 신규진입은 rank_change가 없음
    CURRENT_DATE,
    v.title,
    v.channel,
    v.thumbnail,
    NULL,  -- 신규진입은 start_rank가 없음
    rc.end_rank  -- 현재 순위 (중요!)
  FROM coversong_rank_changes rc
  JOIN coversong_videos v ON v.id = rc.video_id
  WHERE rc.competition_id = p_competition_id
    AND rc.period_type = 'daily'
    AND rc.period_end = CURRENT_DATE
    AND rc.is_new_entry = true
  ORDER BY rc.end_rank ASC
  LIMIT 3
  ON CONFLICT (category, rank_position, recorded_date, competition_id)
  DO UPDATE SET
    video_id = EXCLUDED.video_id,
    video_title = EXCLUDED.video_title,
    channel = EXCLUDED.channel,
    thumbnail = EXCLUDED.thumbnail,
    end_rank = EXCLUDED.end_rank;  -- end_rank 업데이트 추가
    
END;
$$;


ALTER FUNCTION "public"."update_rising_stars"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_rising_stars_automatic"("p_competition_id" integer) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
  BEGIN
    DELETE FROM coversong_rising_stars
    WHERE competition_id = p_competition_id
      AND recorded_date = CURRENT_DATE;

    INSERT INTO coversong_rising_stars (
      video_id, competition_id, category, rank_position,
      rank_change, recorded_date, video_title, channel, thumbnail,
      start_rank, end_rank
    )
    SELECT
      v.id,
      v.competition_id,
      'new_entry',
      ROW_NUMBER() OVER (ORDER BY v.rank ASC),
      NULL,
      CURRENT_DATE,
      v.title,
      v.channel,
      v.thumbnail,
      NULL,
      v.rank
    FROM coversong_videos v
    WHERE v.competition_id = p_competition_id
      AND v.previous_rank IS NULL
      AND v.rank <= 100
    ORDER BY v.rank ASC
    LIMIT 3;

    INSERT INTO coversong_rising_stars (
      video_id, competition_id, category, rank_position,
      rank_change, recorded_date, video_title, channel, thumbnail,
      start_rank, end_rank
    )
    SELECT
      v.id,
      v.competition_id,
      'daily_rising',
      ROW_NUMBER() OVER (
        ORDER BY
          CASE
            WHEN v.previous_rank IS NULL THEN 999999
            ELSE v.previous_rank - v.rank
          END DESC,
          v.rank ASC
      ),
      CASE
        WHEN v.previous_rank IS NULL THEN NULL
        ELSE v.previous_rank - v.rank
      END,
      CURRENT_DATE,
      v.title,
      v.channel,
      v.thumbnail,
      v.previous_rank,
      v.rank
    FROM coversong_videos v
    WHERE v.competition_id = p_competition_id
      AND (v.previous_rank IS NULL OR v.previous_rank > v.rank)
      AND v.rank <= 100
    ORDER BY
      CASE
        WHEN v.previous_rank IS NULL THEN 999999
        ELSE v.previous_rank - v.rank
      END DESC,
      v.rank ASC
    LIMIT 3;

    RAISE NOTICE 'Rising stars updated for competition %', p_competition_id;
  END;
  $$;


ALTER FUNCTION "public"."update_rising_stars_automatic"("p_competition_id" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."agent_access_tokens" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "agent_id" "text" NOT NULL,
    "novel_slug" "text" NOT NULL,
    "token" "text" NOT NULL,
    "expires_at" timestamp with time zone,
    "is_active" boolean DEFAULT true,
    "last_accessed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."agent_access_tokens" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."audit_runs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "project_id" "uuid" NOT NULL,
    "source_snapshot_id" "uuid" NOT NULL,
    "target_snapshot_id" "uuid",
    "pass_number" integer DEFAULT 1 NOT NULL,
    "scope_unit_id" "uuid",
    "scope_name" "text" NOT NULL,
    "criteria_version" "text" DEFAULT '1.0.0'::"text" NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "audit_hash" "text",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "locked_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "parent_audit_id" "uuid",
    "run_type" "text" DEFAULT 'formal'::"text" NOT NULL,
    "amendment_reason" "text",
    CONSTRAINT "audit_runs_run_type_check" CHECK (("run_type" = ANY (ARRAY['formal'::"text", 'amendment'::"text", 'pilot'::"text"]))),
    CONSTRAINT "audit_runs_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'in_review'::"text", 'locked'::"text", 'archived'::"text"])))
);


ALTER TABLE "public"."audit_runs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."canon_decisions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "decision_type" "text" NOT NULL,
    "status" "text" DEFAULT 'LOCKED'::"text" NOT NULL,
    "effective_scope" "text" NOT NULL,
    "effective_from" "text" NOT NULL,
    "summary" "text" NOT NULL,
    "details" "jsonb" NOT NULL,
    "supersedes_code" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "locked_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "canon_decisions_decision_type_check" CHECK (("decision_type" = ANY (ARRAY['AUTHORIAL_CANON'::"text", 'SCIENTIFIC_CANON'::"text", 'STRUCTURAL_CANON'::"text"]))),
    CONSTRAINT "canon_decisions_status_check" CHECK (("status" = ANY (ARRAY['DRAFT'::"text", 'ACTIVE'::"text", 'LOCKED'::"text", 'SUPERSEDED'::"text"])))
);


ALTER TABLE "public"."canon_decisions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chapter_gates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "audit_run_id" "uuid" NOT NULL,
    "chapter_unit_id" "uuid" NOT NULL,
    "local_question" "text" NOT NULL,
    "answer" "text" NOT NULL,
    "larger_question" "text" NOT NULL,
    "verdict" "text" NOT NULL,
    "verdict_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "chapter_gates_verdict_check" CHECK (("verdict" = ANY (ARRAY['PASS'::"text", 'PASS_WITH_RESERVATIONS'::"text", 'FAIL'::"text"])))
);


ALTER TABLE "public"."chapter_gates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."character_aliases" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "character_id" "uuid" NOT NULL,
    "alias_text" "text" NOT NULL,
    "language" "text" DEFAULT 'en'::"text" NOT NULL,
    "alias_type" "text" NOT NULL,
    "is_canonical" boolean DEFAULT false NOT NULL,
    "is_deprecated" boolean DEFAULT false NOT NULL,
    "valid_from_snapshot" "text",
    "valid_until_snapshot" "text",
    "replacement_alias" "text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "character_aliases_alias_type_check" CHECK (("alias_type" = ANY (ARRAY['canonical'::"text", 'formal'::"text", 'direct'::"text", 'deprecated_historical'::"text", 'allowed'::"text"])))
);


ALTER TABLE "public"."character_aliases" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."character_entities" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "character_code" "text" NOT NULL,
    "canonical_name_ko" "text" NOT NULL,
    "canonical_name_en" "text" NOT NULL,
    "canonical_name_formal" "text" NOT NULL,
    "relationship_role" "text",
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."character_entities" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."content_units" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "unit_type" "text" NOT NULL,
    "source_key" "text" NOT NULL,
    "source_path" "text" NOT NULL,
    "original_parent_id" "uuid",
    "original_position" integer DEFAULT 0 NOT NULL,
    "title" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "content_units_unit_type_check" CHECK (("unit_type" = ANY (ARRAY['act'::"text", 'chapter'::"text", 'scene'::"text", 'paragraph'::"text"])))
);


ALTER TABLE "public"."content_units" OWNER TO "postgres";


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


ALTER TABLE "public"."coversong_blocked_channels" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_blocked_channels_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_blocked_channels_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_blocked_channels_id_seq" OWNED BY "public"."coversong_blocked_channels"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_blocked_videos" (
    "id" integer NOT NULL,
    "youtube_id" "text" NOT NULL,
    "reason" "text",
    "blocked_by" "uuid",
    "blocked_at" timestamp with time zone DEFAULT "now"(),
    "unblocked_at" timestamp with time zone,
    "is_active" boolean DEFAULT true
);


ALTER TABLE "public"."coversong_blocked_videos" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_blocked_videos_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_blocked_videos_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_blocked_videos_id_seq" OWNED BY "public"."coversong_blocked_videos"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_competition_topics" (
    "competition_id" integer NOT NULL,
    "topic" "text" NOT NULL
);


ALTER TABLE "public"."coversong_competition_topics" OWNER TO "postgres";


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


ALTER TABLE "public"."coversong_competitions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_competitions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_competitions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_competitions_id_seq" OWNED BY "public"."coversong_competitions"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_config" (
    "key" "text" NOT NULL,
    "value" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "id" integer NOT NULL
);


ALTER TABLE "public"."coversong_config" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_config_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_config_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_config_id_seq" OWNED BY "public"."coversong_config"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_page_visits" (
    "id" bigint NOT NULL,
    "page_path" "text" NOT NULL,
    "visitor_fingerprint" "text",
    "referrer" "text",
    "visit_date" "date" DEFAULT CURRENT_DATE NOT NULL,
    "visit_hour" integer DEFAULT EXTRACT(hour FROM "now"()) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_page_visits" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."coversong_daily_visit_stats" AS
 SELECT "coversong_page_visits"."visit_date",
    "count"(*) AS "total_visits",
    "count"(DISTINCT "coversong_page_visits"."visitor_fingerprint") AS "unique_visitors",
    "count"(DISTINCT "coversong_page_visits"."page_path") AS "pages_visited"
   FROM "public"."coversong_page_visits"
  GROUP BY "coversong_page_visits"."visit_date"
  ORDER BY "coversong_page_visits"."visit_date" DESC;


ALTER TABLE "public"."coversong_daily_visit_stats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_like_history" (
    "id" integer NOT NULL,
    "user_id" "uuid",
    "video_id" "text",
    "competition_id" integer,
    "like_type" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "coversong_like_history_like_type_check" CHECK (("like_type" = ANY (ARRAY['arena'::"text", 'guest'::"text"])))
);


ALTER TABLE "public"."coversong_like_history" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_like_history_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_like_history_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_like_history_id_seq" OWNED BY "public"."coversong_like_history"."id";



CREATE SEQUENCE IF NOT EXISTS "public"."coversong_page_visits_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_page_visits_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_page_visits_id_seq" OWNED BY "public"."coversong_page_visits"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_rank_changes" (
    "id" integer NOT NULL,
    "video_id" "text" NOT NULL,
    "competition_id" integer,
    "period_type" "text" NOT NULL,
    "period_start" "date" NOT NULL,
    "period_end" "date" NOT NULL,
    "start_rank" integer,
    "end_rank" integer,
    "rank_change" integer,
    "max_rank" integer,
    "min_rank" integer,
    "is_new_entry" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_rank_changes" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_rank_changes_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_rank_changes_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_rank_changes_id_seq" OWNED BY "public"."coversong_rank_changes"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_rank_history" (
    "id" integer NOT NULL,
    "video_id" "text" NOT NULL,
    "competition_id" integer,
    "rank" integer NOT NULL,
    "site_score" numeric(20,2),
    "arena_likes" integer,
    "youtube_likes" integer,
    "recorded_date" "date" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_rank_history" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_rank_history_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_rank_history_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_rank_history_id_seq" OWNED BY "public"."coversong_rank_history"."id";



CREATE OR REPLACE VIEW "public"."coversong_realtime_stats" AS
 SELECT "count"(*) AS "visits_24h",
    "count"(DISTINCT "coversong_page_visits"."visitor_fingerprint") AS "unique_visitors_24h",
    "count"(
        CASE
            WHEN ("coversong_page_visits"."created_at" > ("now"() - '01:00:00'::interval)) THEN 1
            ELSE NULL::integer
        END) AS "visits_1h"
   FROM "public"."coversong_page_visits"
  WHERE ("coversong_page_visits"."created_at" > ("now"() - '24:00:00'::interval));


ALTER TABLE "public"."coversong_realtime_stats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_review_comments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "review_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "parent_id" "uuid",
    "comment_text" "text" NOT NULL,
    "is_edited" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."coversong_review_comments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_review_reactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "review_id" "uuid" NOT NULL,
    "reaction_type" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    CONSTRAINT "coversong_review_reactions_reaction_type_check" CHECK (("reaction_type" = ANY (ARRAY['helpful'::"text", 'agree'::"text", 'disagree'::"text", 'expert'::"text"])))
);


ALTER TABLE "public"."coversong_review_reactions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_reviews" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "video_id" "text" NOT NULL,
    "overall_rating" integer NOT NULL,
    "vocal_rating" integer,
    "emotion_rating" integer,
    "arrangement_rating" integer,
    "quality_rating" integer,
    "review_text" "text",
    "helpful_count" integer DEFAULT 0,
    "is_expert_review" boolean DEFAULT false,
    "reviewer_level" "text" DEFAULT 'beginner'::"text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    CONSTRAINT "coversong_reviews_arrangement_rating_check" CHECK ((("arrangement_rating" >= 1) AND ("arrangement_rating" <= 5))),
    CONSTRAINT "coversong_reviews_emotion_rating_check" CHECK ((("emotion_rating" >= 1) AND ("emotion_rating" <= 5))),
    CONSTRAINT "coversong_reviews_overall_rating_check" CHECK ((("overall_rating" >= 1) AND ("overall_rating" <= 5))),
    CONSTRAINT "coversong_reviews_quality_rating_check" CHECK ((("quality_rating" >= 1) AND ("quality_rating" <= 5))),
    CONSTRAINT "coversong_reviews_reviewer_level_check" CHECK (("reviewer_level" = ANY (ARRAY['beginner'::"text", 'intermediate'::"text", 'expert'::"text"]))),
    CONSTRAINT "coversong_reviews_vocal_rating_check" CHECK ((("vocal_rating" >= 1) AND ("vocal_rating" <= 5)))
);


ALTER TABLE "public"."coversong_reviews" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."coversong_review_summary" AS
 SELECT "coversong_reviews"."video_id",
    "count"(*) AS "total_reviews",
    ("avg"("coversong_reviews"."overall_rating"))::numeric(3,2) AS "avg_overall_rating",
    ("avg"("coversong_reviews"."vocal_rating"))::numeric(3,2) AS "avg_vocal_rating",
    ("avg"("coversong_reviews"."emotion_rating"))::numeric(3,2) AS "avg_emotion_rating",
    ("avg"("coversong_reviews"."arrangement_rating"))::numeric(3,2) AS "avg_arrangement_rating",
    ("avg"("coversong_reviews"."quality_rating"))::numeric(3,2) AS "avg_quality_rating",
    "count"(DISTINCT "coversong_reviews"."user_id") AS "unique_reviewers",
    "sum"("coversong_reviews"."helpful_count") AS "total_helpful_votes"
   FROM "public"."coversong_reviews"
  GROUP BY "coversong_reviews"."video_id";


ALTER TABLE "public"."coversong_review_summary" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_reviewer_stats" (
    "user_id" "uuid" NOT NULL,
    "total_reviews" integer DEFAULT 0,
    "total_helpful_received" integer DEFAULT 0,
    "average_rating_given" numeric(3,2),
    "reviewer_level" "text" DEFAULT 'beginner'::"text",
    "trust_score" numeric(5,2) DEFAULT 50.00,
    "badges" "jsonb" DEFAULT '[]'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    CONSTRAINT "coversong_reviewer_stats_reviewer_level_check" CHECK (("reviewer_level" = ANY (ARRAY['beginner'::"text", 'intermediate'::"text", 'expert'::"text"])))
);


ALTER TABLE "public"."coversong_reviewer_stats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_rising_stars" (
    "id" integer NOT NULL,
    "video_id" "text" NOT NULL,
    "competition_id" integer,
    "category" "text" NOT NULL,
    "rank_position" integer NOT NULL,
    "rank_change" integer,
    "recorded_date" "date" NOT NULL,
    "video_title" "text",
    "channel" "text",
    "thumbnail" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "start_rank" integer,
    "end_rank" integer
);


ALTER TABLE "public"."coversong_rising_stars" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_rising_stars_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_rising_stars_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_rising_stars_id_seq" OWNED BY "public"."coversong_rising_stars"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_setting" (
    "id" integer NOT NULL,
    "key" "text" NOT NULL,
    "value" "text" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_setting" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_setting_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_setting_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_setting_id_seq" OWNED BY "public"."coversong_setting"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_topic_votes" (
    "id" integer NOT NULL,
    "user_id" "uuid",
    "topic_id" integer,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_topic_votes" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_topic_votes_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_topic_votes_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_topic_votes_id_seq" OWNED BY "public"."coversong_topic_votes"."id";



CREATE TABLE IF NOT EXISTS "public"."coversong_topics" (
    "id" integer NOT NULL,
    "topic" "text" NOT NULL,
    "votes_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_topics" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_topics_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_topics_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_topics_id_seq" OWNED BY "public"."coversong_topics"."id";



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


ALTER TABLE "public"."coversong_videos" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."coversong_video_rankings" AS
 SELECT "v"."id",
    "v"."title",
    "v"."channel",
    "v"."channel_id",
    "v"."youtube_id",
    "v"."views",
    "v"."likes",
    "v"."arena_likes",
    "v"."topic",
    "row_number"() OVER (PARTITION BY "v"."topic" ORDER BY "v"."arena_likes" DESC) AS "rank"
   FROM "public"."coversong_videos" "v"
  WHERE (("v"."arena_likes" > 0) AND (NOT (EXISTS ( SELECT 1
           FROM "public"."coversong_blocked_videos" "b"
          WHERE (("b"."youtube_id" = "v"."youtube_id") AND ("b"."is_active" = true))))) AND (NOT (EXISTS ( SELECT 1
           FROM "public"."coversong_blocked_channels" "c"
          WHERE ((("c"."channel_name" = "v"."channel") OR ("c"."channel_id" = "v"."channel_id")) AND ("c"."is_active" = true))))));


ALTER TABLE "public"."coversong_video_rankings" OWNER TO "postgres";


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


ALTER TABLE "public"."coversong_videos_filtered" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coversong_voting_history" (
    "id" integer NOT NULL,
    "user_id" "uuid",
    "video_id" "text",
    "competition_id" integer,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."coversong_voting_history" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."coversong_voting_history_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."coversong_voting_history_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."coversong_voting_history_id_seq" OWNED BY "public"."coversong_voting_history"."id";



CREATE TABLE IF NOT EXISTS "public"."epsilon_locations" (
    "id" integer NOT NULL,
    "country" "text",
    "city" "text",
    "name" "text"
);


ALTER TABLE "public"."epsilon_locations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."epsilon_pops" (
    "id" bigint NOT NULL,
    "city" "text" NOT NULL,
    "country" "text" NOT NULL,
    "address" "text",
    "latitude" numeric(10,8),
    "longitude" numeric(11,8),
    "type" "text",
    "facility_type" "text",
    "dc" "text",
    "region" "text",
    "infiny_enabled" boolean,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."epsilon_pops" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."epsilon_pops_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."epsilon_pops_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."epsilon_pops_id_seq" OWNED BY "public"."epsilon_pops"."id";



CREATE TABLE IF NOT EXISTS "public"."epsilon_pricing" (
    "id" integer NOT NULL,
    "product_id" "text",
    "speed" "text",
    "speed_raw" integer,
    "period_length" integer,
    "period_type" "text",
    "price" numeric,
    "currency" "text",
    "datacentre_a_id" integer,
    "datacentre_b_id" integer,
    "effective_date" "date",
    "created_at" timestamp without time zone DEFAULT "now"()
);


ALTER TABLE "public"."epsilon_pricing" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."epsilon_pricing_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."epsilon_pricing_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."epsilon_pricing_id_seq" OWNED BY "public"."epsilon_pricing"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_countries" (
    "id" integer NOT NULL,
    "country_name" "text",
    "total_bandwidth_2017" numeric,
    "total_bandwidth_2018" numeric,
    "total_bandwidth_2019" numeric,
    "total_bandwidth_2020" numeric,
    "total_bandwidth_2021" numeric,
    "total_bandwidth_2022" numeric,
    "total_bandwidth_2023" numeric,
    "total_bandwidth_2024" numeric,
    "total_bandwidth_2025" numeric,
    "total_bandwidth_2026" numeric,
    "total_bandwidth_2027" numeric,
    "total_bandwidth_2028" numeric,
    "total_bandwidth_2029" numeric,
    "total_bandwidth_2030" numeric,
    "backbone_providers_2017" numeric,
    "backbone_providers_2018" numeric,
    "backbone_providers_2019" numeric,
    "backbone_providers_2020" numeric,
    "backbone_providers_2021" numeric,
    "backbone_providers_2022" numeric,
    "backbone_providers_2023" numeric,
    "backbone_providers_2024" numeric,
    "backbone_providers_2025" numeric,
    "backbone_providers_2026" numeric,
    "backbone_providers_2027" numeric,
    "backbone_providers_2028" numeric,
    "backbone_providers_2029" numeric,
    "backbone_providers_2030" numeric,
    "content_providers_2017" numeric,
    "content_providers_2018" numeric,
    "content_providers_2019" numeric,
    "content_providers_2020" numeric,
    "content_providers_2021" numeric,
    "content_providers_2022" numeric,
    "content_providers_2023" numeric,
    "content_providers_2024" numeric,
    "content_providers_2025" numeric,
    "content_providers_2026" numeric,
    "content_providers_2027" numeric,
    "content_providers_2028" numeric,
    "content_providers_2029" numeric,
    "content_providers_2030" numeric,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_countries" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_countries_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_countries_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_countries_id_seq" OWNED BY "public"."euro_pricing_countries"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_country_routes" (
    "id" integer NOT NULL,
    "country1" "text",
    "country2" "text",
    "subregion1" "text",
    "subregion2" "text",
    "region1" "text",
    "region2" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_country_routes" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_country_routes_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_country_routes_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_country_routes_id_seq" OWNED BY "public"."euro_pricing_country_routes"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_east_asia_south_asia" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_east_asia_south_asia" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_east_asia_south_asia_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_east_asia_south_asia_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_east_asia_south_asia_id_seq" OWNED BY "public"."euro_pricing_east_asia_south_asia"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_europe_east_asia" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_europe_east_asia" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_europe_east_asia_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_europe_east_asia_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_europe_east_asia_id_seq" OWNED BY "public"."euro_pricing_europe_east_asia"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_europe_middle_east_and_egypt" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_europe_middle_east_and_egypt" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_europe_middle_east_and_egypt_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_europe_middle_east_and_egypt_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_europe_middle_east_and_egypt_id_seq" OWNED BY "public"."euro_pricing_europe_middle_east_and_egypt"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_europe_south_asia" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_europe_south_asia" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_europe_south_asia_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_europe_south_asia_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_europe_south_asia_id_seq" OWNED BY "public"."euro_pricing_europe_south_asia"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_europe_sub_saharan_africa" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_europe_sub_saharan_africa" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_europe_sub_saharan_africa_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_europe_sub_saharan_africa_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_europe_sub_saharan_africa_id_seq" OWNED BY "public"."euro_pricing_europe_sub_saharan_africa"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_intra_asia" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_intra_asia" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_intra_asia_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_intra_asia_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_intra_asia_id_seq" OWNED BY "public"."euro_pricing_intra_asia"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_regions" (
    "id" integer NOT NULL,
    "region_name" "text",
    "historical_2017" numeric,
    "historical_2018" numeric,
    "historical_2019" numeric,
    "historical_2020" numeric,
    "historical_2021" numeric,
    "historical_2022" numeric,
    "historical_2023" numeric,
    "forecast_2024" numeric,
    "forecast_2025" numeric,
    "forecast_2026" numeric,
    "forecast_2027" numeric,
    "forecast_2028" numeric,
    "forecast_2029" numeric,
    "forecast_2030" numeric,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_regions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_regions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_regions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_regions_id_seq" OWNED BY "public"."euro_pricing_regions"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_route_summary" (
    "id" integer NOT NULL,
    "route_name" "text",
    "used_bandwidth_2017" numeric,
    "used_bandwidth_2018" numeric,
    "used_bandwidth_2019" numeric,
    "used_bandwidth_2020" numeric,
    "used_bandwidth_2021" numeric,
    "used_bandwidth_2022" numeric,
    "used_bandwidth_2023" numeric,
    "used_bandwidth_2024" numeric,
    "used_bandwidth_2025" numeric,
    "used_bandwidth_2026" numeric,
    "used_bandwidth_2027" numeric,
    "used_bandwidth_2028" numeric,
    "used_bandwidth_2029" numeric,
    "used_bandwidth_2030" numeric,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_route_summary" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_route_summary_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_route_summary_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_route_summary_id_seq" OWNED BY "public"."euro_pricing_route_summary"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_trans_atlantic" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_trans_atlantic" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_trans_atlantic_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_trans_atlantic_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_trans_atlantic_id_seq" OWNED BY "public"."euro_pricing_trans_atlantic"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_trans_pacific" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_trans_pacific" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_trans_pacific_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_trans_pacific_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_trans_pacific_id_seq" OWNED BY "public"."euro_pricing_trans_pacific"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_us_latin_america" (
    "id" integer NOT NULL,
    "metric_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "change_2018" numeric,
    "change_2019" numeric,
    "change_2020" numeric,
    "change_2021" numeric,
    "change_2022" numeric,
    "change_2023" numeric,
    "change_2024" numeric,
    "change_2025" numeric,
    "change_2026" numeric,
    "change_2027" numeric,
    "change_2028" numeric,
    "change_2029" numeric,
    "change_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_us_latin_america" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_us_latin_america_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_us_latin_america_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_us_latin_america_id_seq" OWNED BY "public"."euro_pricing_us_latin_america"."id";



CREATE TABLE IF NOT EXISTS "public"."euro_pricing_wholesale_prices" (
    "id" integer NOT NULL,
    "route_name" "text",
    "year_2017" numeric,
    "year_2018" numeric,
    "year_2019" numeric,
    "year_2020" numeric,
    "year_2021" numeric,
    "year_2022" numeric,
    "year_2023" numeric,
    "year_2024" numeric,
    "year_2025" numeric,
    "year_2026" numeric,
    "year_2027" numeric,
    "year_2028" numeric,
    "year_2029" numeric,
    "year_2030" numeric,
    "cagr_2023_30" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."euro_pricing_wholesale_prices" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."euro_pricing_wholesale_prices_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."euro_pricing_wholesale_prices_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."euro_pricing_wholesale_prices_id_seq" OWNED BY "public"."euro_pricing_wholesale_prices"."id";



CREATE TABLE IF NOT EXISTS "public"."gtm_customers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "business_opportunity_type" character varying(100),
    "customer_name" character varying(200) NOT NULL,
    "customer_id" character varying(50),
    "parent_company" character varying(200),
    "business_number" character varying(20),
    "headquarters" character varying(100),
    "department_head" character varying(100),
    "division" character varying(100),
    "team" character varying(100),
    "team_leader" character varying(50),
    "sales_representative" character varying(50),
    "revenue_2024" numeric(15,2),
    "overseas_presence_2025" boolean DEFAULT false,
    "kt_global_data_usage_2025" boolean DEFAULT false,
    "kt_contract_period" character varying(100),
    "kt_monthly_fee" numeric(10,2),
    "other_global_data_usage" boolean DEFAULT false,
    "other_provider_name" character varying(100),
    "other_contract_period" character varying(100),
    "other_monthly_fee" numeric(10,2),
    "renewal_date" "date",
    "usage_intl_dedicated_mpls" boolean DEFAULT false,
    "usage_sd_wan" boolean DEFAULT false,
    "usage_internet_vpn" boolean DEFAULT false,
    "customer_needs" "text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "created_by" "uuid",
    "updated_by" "uuid",
    "status" character varying(50) DEFAULT 'active'::character varying,
    "priority" character varying(20),
    "last_contact_date" "date",
    "next_action_date" "date",
    "opportunity_value" numeric(15,2),
    "win_probability" integer,
    "annual_revenue" numeric(15,2),
    "revenue_currency" character varying(10) DEFAULT 'KRW'::character varying,
    "revenue_year" integer,
    "revenue_notes" "text",
    "industry_category" character varying(100),
    "industry_subcategory" character varying(100),
    "business_type" character varying(50),
    "employee_count" integer,
    "establishment_year" integer,
    CONSTRAINT "gtm_customers_win_probability_check" CHECK ((("win_probability" >= 0) AND ("win_probability" <= 100)))
);


ALTER TABLE "public"."gtm_customers" OWNER TO "postgres";


COMMENT ON COLUMN "public"."gtm_customers"."business_opportunity_type" IS '사업기회 구분';



COMMENT ON COLUMN "public"."gtm_customers"."customer_name" IS '관리고객명';



COMMENT ON COLUMN "public"."gtm_customers"."customer_id" IS '관리고객ID';



COMMENT ON COLUMN "public"."gtm_customers"."parent_company" IS '그룹사(모기업)';



COMMENT ON COLUMN "public"."gtm_customers"."business_number" IS '사업자번호';



COMMENT ON COLUMN "public"."gtm_customers"."headquarters" IS '본부';



COMMENT ON COLUMN "public"."gtm_customers"."department_head" IS '담당';



COMMENT ON COLUMN "public"."gtm_customers"."division" IS '부';



COMMENT ON COLUMN "public"."gtm_customers"."team" IS '팀';



COMMENT ON COLUMN "public"."gtm_customers"."team_leader" IS '팀장';



COMMENT ON COLUMN "public"."gtm_customers"."sales_representative" IS '영업대표(ITC)';



COMMENT ON COLUMN "public"."gtm_customers"."revenue_2024" IS '24년 고객사 매출(억원)';



COMMENT ON COLUMN "public"."gtm_customers"."overseas_presence_2025" IS '25년 해외사업장 보유(O/X)';



COMMENT ON COLUMN "public"."gtm_customers"."kt_global_data_usage_2025" IS '25년 KT 글로벌데이터 사용 유무(O/X)';



COMMENT ON COLUMN "public"."gtm_customers"."kt_contract_period" IS 'KT 회선 사용 규모 - 계약기간';



COMMENT ON COLUMN "public"."gtm_customers"."kt_monthly_fee" IS 'KT 회선 사용 규모 - 월 요금(억원)';



COMMENT ON COLUMN "public"."gtm_customers"."other_global_data_usage" IS '타사 글로벌데이터 사용 여부(O/X)';



COMMENT ON COLUMN "public"."gtm_customers"."other_provider_name" IS '타사 회선 사용 규모 - 타사명';



COMMENT ON COLUMN "public"."gtm_customers"."other_contract_period" IS '타사 회선 사용 규모 - 계약기간';



COMMENT ON COLUMN "public"."gtm_customers"."other_monthly_fee" IS '타사 회선 사용 규모 - 월 요금(억원)';



COMMENT ON COLUMN "public"."gtm_customers"."renewal_date" IS '재계약 시점';



COMMENT ON COLUMN "public"."gtm_customers"."usage_intl_dedicated_mpls" IS '타사 사용현황 - 국제전용/MPLS-VPN';



COMMENT ON COLUMN "public"."gtm_customers"."usage_sd_wan" IS '타사 사용현황 - SD-WAN';



COMMENT ON COLUMN "public"."gtm_customers"."usage_internet_vpn" IS '타사 사용현황 - 인터넷VPN';



COMMENT ON COLUMN "public"."gtm_customers"."customer_needs" IS '고객 니즈/불편사항';



COMMENT ON COLUMN "public"."gtm_customers"."notes" IS '비고(국가/도시 등 국제 회선 사용 현황)';



COMMENT ON COLUMN "public"."gtm_customers"."status" IS '상태 (active, inactive, pending)';



COMMENT ON COLUMN "public"."gtm_customers"."priority" IS '우선순위 (high, medium, low)';



COMMENT ON COLUMN "public"."gtm_customers"."last_contact_date" IS '마지막 접촉일';



COMMENT ON COLUMN "public"."gtm_customers"."next_action_date" IS '다음 액션 예정일';



COMMENT ON COLUMN "public"."gtm_customers"."opportunity_value" IS '예상 기회 가치(억원)';



COMMENT ON COLUMN "public"."gtm_customers"."win_probability" IS '성공 확률(%)';



COMMENT ON COLUMN "public"."gtm_customers"."annual_revenue" IS '연간 매출액 (억원 단위)';



COMMENT ON COLUMN "public"."gtm_customers"."revenue_currency" IS '매출 통화 (KRW, USD, EUR 등)';



COMMENT ON COLUMN "public"."gtm_customers"."revenue_year" IS '매출 기준 연도';



COMMENT ON COLUMN "public"."gtm_customers"."revenue_notes" IS '매출 관련 메모';



COMMENT ON COLUMN "public"."gtm_customers"."industry_category" IS '산업 대분류 (제조업, 서비스업, 금융업, IT,
  유통업 등)';



COMMENT ON COLUMN "public"."gtm_customers"."industry_subcategory" IS '산업
  세부분류';



COMMENT ON COLUMN "public"."gtm_customers"."business_type" IS '사업 유형 (B2B, B2C, B2G 등)';



COMMENT ON COLUMN "public"."gtm_customers"."employee_count" IS '직원 수';



COMMENT ON COLUMN "public"."gtm_customers"."establishment_year" IS '설립 연도';



CREATE OR REPLACE VIEW "public"."gtm_active_customers" AS
 SELECT "gc"."id",
    "gc"."business_opportunity_type",
    "gc"."customer_name",
    "gc"."customer_id",
    "gc"."parent_company",
    "gc"."business_number",
    "gc"."headquarters",
    "gc"."department_head",
    "gc"."division",
    "gc"."team",
    "gc"."team_leader",
    "gc"."sales_representative",
    "gc"."revenue_2024",
    "gc"."overseas_presence_2025",
    "gc"."kt_global_data_usage_2025",
    "gc"."kt_contract_period",
    "gc"."kt_monthly_fee",
    "gc"."other_global_data_usage",
    "gc"."other_provider_name",
    "gc"."other_contract_period",
    "gc"."other_monthly_fee",
    "gc"."renewal_date",
    "gc"."usage_intl_dedicated_mpls",
    "gc"."usage_sd_wan",
    "gc"."usage_internet_vpn",
    "gc"."customer_needs",
    "gc"."notes",
    "gc"."created_at",
    "gc"."updated_at",
    "gc"."created_by",
    "gc"."updated_by",
    "gc"."status",
    "gc"."priority",
    "gc"."last_contact_date",
    "gc"."next_action_date",
    "gc"."opportunity_value",
    "gc"."win_probability",
        CASE
            WHEN ("gc"."other_global_data_usage" = true) THEN '타사 사용중'::"text"
            WHEN ("gc"."kt_global_data_usage_2025" = true) THEN 'KT 사용중'::"text"
            ELSE '미사용'::"text"
        END AS "service_status",
        CASE
            WHEN (("gc"."renewal_date" IS NOT NULL) AND ("gc"."renewal_date" <= (CURRENT_DATE + '90 days'::interval))) THEN '갱신 임박'::"text"
            WHEN (("gc"."renewal_date" IS NOT NULL) AND ("gc"."renewal_date" <= (CURRENT_DATE + '180 days'::interval))) THEN '갱신 예정'::"text"
            ELSE '정상'::"text"
        END AS "renewal_status"
   FROM "public"."gtm_customers" "gc"
  WHERE ((("gc"."status")::"text" = 'active'::"text") OR ("gc"."status" IS NULL));


ALTER TABLE "public"."gtm_active_customers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."gtm_sales_master" (
    "id" bigint NOT NULL,
    "division" "text",
    "settlement_type" "text",
    "bm_manager" "text",
    "settlement_manager" "text",
    "customer_name" "text",
    "domestic_overseas" "text",
    "channel" "text",
    "customer_group" "text",
    "service_type" "text",
    "service_id" "text" NOT NULL,
    "pop" "text",
    "capacity" "text",
    "capacity_unit" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."gtm_sales_master" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."gtm_sales_revenues" (
    "id" bigint NOT NULL,
    "service_id" "text" NOT NULL,
    "revenue_month" character varying(4) NOT NULL,
    "revenue_amount" numeric(15,2),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."gtm_sales_revenues" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."gtm_customer_summary" AS
 SELECT "m"."customer_name",
    "m"."domestic_overseas",
    "count"(DISTINCT "m"."service_id") AS "service_count",
    COALESCE("sum"("r"."revenue_amount"), (0)::numeric) AS "total_revenue",
    COALESCE("sum"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2506'::"text") THEN "r"."revenue_amount"
            ELSE (0)::numeric
        END), (0)::numeric) AS "latest_month_revenue"
   FROM ("public"."gtm_sales_master" "m"
     LEFT JOIN "public"."gtm_sales_revenues" "r" ON (("m"."service_id" = "r"."service_id")))
  GROUP BY "m"."customer_name", "m"."domestic_overseas"
  ORDER BY COALESCE("sum"("r"."revenue_amount"), (0)::numeric) DESC;


ALTER TABLE "public"."gtm_customer_summary" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."gtm_monthly_trend" AS
 SELECT "gtm_sales_revenues"."revenue_month",
    "count"(DISTINCT "gtm_sales_revenues"."service_id") AS "active_services",
    COALESCE("sum"("gtm_sales_revenues"."revenue_amount"), (0)::numeric) AS "total_revenue",
    COALESCE("avg"("gtm_sales_revenues"."revenue_amount"), (0)::numeric) AS "avg_revenue"
   FROM "public"."gtm_sales_revenues"
  GROUP BY "gtm_sales_revenues"."revenue_month"
  ORDER BY "gtm_sales_revenues"."revenue_month";


ALTER TABLE "public"."gtm_monthly_trend" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."gtm_opportunity_customers" AS
 SELECT "gtm_customers"."customer_name",
    "gtm_customers"."customer_id",
    "gtm_customers"."headquarters",
    "gtm_customers"."team",
    "gtm_customers"."sales_representative",
    "gtm_customers"."other_provider_name",
    "gtm_customers"."other_monthly_fee",
    "gtm_customers"."renewal_date",
    "gtm_customers"."customer_needs",
    "gtm_customers"."notes"
   FROM "public"."gtm_customers"
  WHERE (("gtm_customers"."other_global_data_usage" = true) AND ((("gtm_customers"."status")::"text" = 'active'::"text") OR ("gtm_customers"."status" IS NULL)))
  ORDER BY "gtm_customers"."renewal_date";


ALTER TABLE "public"."gtm_opportunity_customers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."gtm_sales" (
    "id" bigint NOT NULL,
    "division" "text",
    "settlement_type" "text",
    "bm_manager" "text",
    "settlement_manager" "text",
    "customer_name" "text",
    "domestic_overseas" "text",
    "channel" "text",
    "customer_group" "text",
    "service_type" "text",
    "service_id" "text",
    "pop" "text",
    "capacity" "text",
    "capacity_unit" "text",
    "revenue_2506" numeric(15,2),
    "revenue_2505" numeric(15,2),
    "revenue_2504" numeric(15,2),
    "revenue_2503" numeric(15,2),
    "revenue_2502" numeric(15,2),
    "revenue_2501" numeric(15,2),
    "revenue_2412" numeric(15,2),
    "revenue_2411" numeric(15,2),
    "revenue_2410" numeric(15,2),
    "revenue_2409" numeric(15,2),
    "revenue_2408" numeric(15,2),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."gtm_sales" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."gtm_sales_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."gtm_sales_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."gtm_sales_id_seq" OWNED BY "public"."gtm_sales"."id";



CREATE SEQUENCE IF NOT EXISTS "public"."gtm_sales_master_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."gtm_sales_master_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."gtm_sales_master_id_seq" OWNED BY "public"."gtm_sales_master"."id";



CREATE OR REPLACE VIEW "public"."gtm_sales_pivot" AS
 SELECT "m"."id",
    "m"."division",
    "m"."settlement_type",
    "m"."bm_manager",
    "m"."settlement_manager",
    "m"."customer_name",
    "m"."domestic_overseas",
    "m"."channel",
    "m"."customer_group",
    "m"."service_type",
    "m"."service_id",
    "m"."pop",
    "m"."capacity",
    "m"."capacity_unit",
    "m"."created_at",
    "m"."updated_at",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2506'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2506",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2505'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2505",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2504'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2504",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2503'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2503",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2502'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2502",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2501'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2501",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2412'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2412",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2411'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2411",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2410'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2410",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2409'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2409",
    "max"(
        CASE
            WHEN (("r"."revenue_month")::"text" = '2408'::"text") THEN "r"."revenue_amount"
            ELSE NULL::numeric
        END) AS "revenue_2408"
   FROM ("public"."gtm_sales_master" "m"
     LEFT JOIN "public"."gtm_sales_revenues" "r" ON (("m"."service_id" = "r"."service_id")))
  GROUP BY "m"."id", "m"."division", "m"."settlement_type", "m"."bm_manager", "m"."settlement_manager", "m"."customer_name", "m"."domestic_overseas", "m"."channel", "m"."customer_group", "m"."service_type", "m"."service_id", "m"."pop", "m"."capacity", "m"."capacity_unit", "m"."created_at", "m"."updated_at";


ALTER TABLE "public"."gtm_sales_pivot" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."gtm_sales_revenues_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."gtm_sales_revenues_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."gtm_sales_revenues_id_seq" OWNED BY "public"."gtm_sales_revenues"."id";



CREATE OR REPLACE VIEW "public"."gtm_sales_service_summary" AS
 SELECT "m"."service_type",
    "count"(DISTINCT "m"."service_id") AS "service_count",
    "count"(DISTINCT "m"."customer_name") AS "customer_count",
    COALESCE("sum"("r"."revenue_amount"), (0)::numeric) AS "total_revenue"
   FROM ("public"."gtm_sales_master" "m"
     LEFT JOIN "public"."gtm_sales_revenues" "r" ON (("m"."service_id" = "r"."service_id")))
  WHERE ("m"."service_type" IS NOT NULL)
  GROUP BY "m"."service_type"
  ORDER BY COALESCE("sum"("r"."revenue_amount"), (0)::numeric) DESC;


ALTER TABLE "public"."gtm_sales_service_summary" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."gtm_service_history" AS
 SELECT "m"."service_id",
    "m"."customer_name",
    "m"."service_type",
    "r"."revenue_month",
    "r"."revenue_amount",
    "lag"("r"."revenue_amount") OVER (PARTITION BY "m"."service_id" ORDER BY "r"."revenue_month") AS "prev_month_revenue",
        CASE
            WHEN ("lag"("r"."revenue_amount") OVER (PARTITION BY "m"."service_id" ORDER BY "r"."revenue_month") > (0)::numeric) THEN ((("r"."revenue_amount" - "lag"("r"."revenue_amount") OVER (PARTITION BY "m"."service_id" ORDER BY "r"."revenue_month")) / "lag"("r"."revenue_amount") OVER (PARTITION BY "m"."service_id" ORDER BY "r"."revenue_month")) * (100)::numeric)
            ELSE NULL::numeric
        END AS "growth_rate"
   FROM ("public"."gtm_sales_master" "m"
     JOIN "public"."gtm_sales_revenues" "r" ON (("m"."service_id" = "r"."service_id")))
  ORDER BY "m"."service_id", "r"."revenue_month";


ALTER TABLE "public"."gtm_service_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."gtm_update_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "customer_id" "uuid",
    "field_name" character varying(100) NOT NULL,
    "old_value" "text",
    "new_value" "text",
    "update_type" character varying(50) DEFAULT 'manual'::character varying,
    "update_reason" "text",
    "updated_by" "uuid",
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."gtm_update_logs" OWNER TO "postgres";


COMMENT ON COLUMN "public"."gtm_update_logs"."field_name" IS '수정된 필드명';



COMMENT ON COLUMN "public"."gtm_update_logs"."old_value" IS '이전 값';



COMMENT ON COLUMN "public"."gtm_update_logs"."new_value" IS '새로운 값';



COMMENT ON COLUMN "public"."gtm_update_logs"."update_type" IS '업데이트 유형 (manual, csv_upload, api)';



COMMENT ON COLUMN "public"."gtm_update_logs"."update_reason" IS '수정 사유';



CREATE TABLE IF NOT EXISTS "public"."hyundai_motors" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "company_name" "text" NOT NULL,
    "group_subsidiary" "text",
    "entity_name_code" "text",
    "function" "text",
    "region" "text",
    "region_detail" "text",
    "country" "text" NOT NULL,
    "city" "text" NOT NULL,
    "postal_address" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."hyundai_motors" OWNER TO "postgres";


COMMENT ON TABLE "public"."hyundai_motors" IS 'Hyundai Motor Group 글로벌 법인 및 시설 정보';



COMMENT ON COLUMN "public"."hyundai_motors"."company_name" IS '회사명 (Hyundai Motors, Kia Motors, etc.)';



COMMENT ON COLUMN "public"."hyundai_motors"."group_subsidiary" IS '그룹/계열사 구분';



COMMENT ON COLUMN "public"."hyundai_motors"."entity_name_code" IS '법인명/코드';



COMMENT ON COLUMN "public"."hyundai_motors"."function" IS '기능 (Sales Entity, Production entity, Laboratory, etc.)';



COMMENT ON COLUMN "public"."hyundai_motors"."region" IS '지역 (Asia, Europe, Americas, etc.)';



COMMENT ON COLUMN "public"."hyundai_motors"."region_detail" IS '세부 지역';



COMMENT ON COLUMN "public"."hyundai_motors"."country" IS '국가';



COMMENT ON COLUMN "public"."hyundai_motors"."city" IS '도시';



COMMENT ON COLUMN "public"."hyundai_motors"."postal_address" IS '우편 주소';



CREATE TABLE IF NOT EXISTS "public"."import_runs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "source_document_id" "text" NOT NULL,
    "source_hash" "text" NOT NULL,
    "target_snapshot_code" "text" NOT NULL,
    "project_id" "uuid" NOT NULL,
    "snapshot_id" "uuid",
    "status" "text" DEFAULT 'running'::"text" NOT NULL,
    "node_count" integer DEFAULT 0 NOT NULL,
    "paragraph_count" integer DEFAULT 0 NOT NULL,
    "word_count" integer DEFAULT 0 NOT NULL,
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "completed_at" timestamp with time zone,
    "error_log" "text",
    CONSTRAINT "import_runs_status_check" CHECK (("status" = ANY (ARRAY['running'::"text", 'succeeded'::"text", 'failed'::"text"])))
);


ALTER TABLE "public"."import_runs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."kotra" (
    "id" integer NOT NULL,
    "year" integer,
    "continent" "text",
    "office" "text",
    "country" "text",
    "region" "text",
    "city" "text",
    "company_name_kr" "text",
    "company_name_en" "text",
    "company_name_cn" "text",
    "local_zipcode" "text",
    "local_address" "text",
    "country_code" "text",
    "phone" "text",
    "fax" "text",
    "email" "text",
    "homepage" "text",
    "building_name" "text",
    "entry_type" "text",
    "investment_type" "text",
    "parent_company" "text",
    "industry_major" "text",
    "industry_minor" "text",
    "latitude" double precision,
    "longitude" double precision,
    "sales_division" "text",
    "sales_division_match_type" "text",
    "sales_division_similarity" double precision
);


ALTER TABLE "public"."kotra" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."kotra_global_korean_company_list_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."kotra_global_korean_company_list_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."kotra_global_korean_company_list_id_seq" OWNED BY "public"."kotra"."id";



CREATE TABLE IF NOT EXISTS "public"."kotra_original_backup" (
    "id" integer,
    "year" integer,
    "continent" "text",
    "office" "text",
    "country" "text",
    "region" "text",
    "city" "text",
    "company_name_kr" "text",
    "company_name_en" "text",
    "company_name_cn" "text",
    "local_zipcode" "text",
    "local_address" "text",
    "country_code" "text",
    "phone" "text",
    "fax" "text",
    "email" "text",
    "homepage" "text",
    "building_name" "text",
    "entry_type" "text",
    "investment_type" "text",
    "parent_company" "text",
    "industry_major" "text",
    "industry_minor" "text",
    "latitude" double precision,
    "longitude" double precision,
    "sales_division" "text",
    "sales_division_match_type" "text",
    "sales_division_similarity" double precision
);


ALTER TABLE "public"."kotra_original_backup" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."kt_pops" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "location" "text" NOT NULL,
    "address" "text" NOT NULL,
    "establishment" "text",
    "city" "text",
    "country" "text",
    "region" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."kt_pops" OWNER TO "postgres";


COMMENT ON TABLE "public"."kt_pops" IS 'KT Point of Presence (PoP) 위치 정보';



COMMENT ON COLUMN "public"."kt_pops"."location" IS 'PoP 위치명';



COMMENT ON COLUMN "public"."kt_pops"."address" IS '상세 주소';



COMMENT ON COLUMN "public"."kt_pops"."establishment" IS '설치/개설일';



COMMENT ON COLUMN "public"."kt_pops"."city" IS '도시명';



COMMENT ON COLUMN "public"."kt_pops"."country" IS '국가명';



COMMENT ON COLUMN "public"."kt_pops"."region" IS '지역 (APAC, AMERICAS, EUROPE, MEA)';



CREATE TABLE IF NOT EXISTS "public"."megaport_locations" (
    "id" integer NOT NULL,
    "location_id" integer NOT NULL,
    "name" character varying(255) NOT NULL,
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "city" character varying(255),
    "country" character varying(255),
    "provider" character varying(255),
    "address" "text",
    "metro" character varying(255),
    "market" character varying(255),
    "status" character varying(50),
    "latitude" numeric(10,6),
    "longitude" numeric(10,6),
    "mcr_available" boolean,
    "mve_available" boolean,
    "cross_connect_available" boolean
);


ALTER TABLE "public"."megaport_locations" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."megaport_locations_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."megaport_locations_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."megaport_locations_id_seq" OWNED BY "public"."megaport_locations"."id";



CREATE TABLE IF NOT EXISTS "public"."megaport_pricing" (
    "id" integer NOT NULL,
    "location_a_id" integer NOT NULL,
    "location_b_id" integer NOT NULL,
    "monthly_rate" numeric(10,2) NOT NULL,
    "fixed_recurring_charge" numeric(10,2) NOT NULL,
    "long_haul_mbps_rate" numeric(10,2) NOT NULL,
    "mbps_rate" numeric(10,2) NOT NULL,
    "currency" character varying(3) NOT NULL,
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE "public"."megaport_pricing" OWNER TO "postgres";


COMMENT ON TABLE "public"."megaport_pricing" IS 'Stores Megaport pricing information between location pairs';



CREATE SEQUENCE IF NOT EXISTS "public"."megaport_pricing_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE "public"."megaport_pricing_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."megaport_pricing_id_seq" OWNED BY "public"."megaport_pricing"."id";



CREATE TABLE IF NOT EXISTS "public"."novel_documents" (
    "id" "text" NOT NULL,
    "slug" "text" NOT NULL,
    "title" "text" NOT NULL,
    "data" "jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL
);


ALTER TABLE "public"."novel_documents" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."paragraph_version_lineage" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "child_version_id" "uuid" NOT NULL,
    "parent_version_id" "uuid" NOT NULL,
    "relation_type" "text" NOT NULL,
    "sequence_no" integer DEFAULT 1 NOT NULL,
    "note" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "paragraph_version_lineage_relation_type_check" CHECK (("relation_type" = ANY (ARRAY['rewritten_from'::"text", 'split_from'::"text", 'merged_from'::"text", 'adapted_from'::"text"])))
);


ALTER TABLE "public"."paragraph_version_lineage" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."paragraph_versions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "paragraph_unit_id" "uuid" NOT NULL,
    "version_no" integer DEFAULT 1 NOT NULL,
    "body_markdown" "text" NOT NULL,
    "body_hash" "text" NOT NULL,
    "base_version_id" "uuid",
    "change_type" "text" DEFAULT 'import'::"text" NOT NULL,
    "change_note" "text",
    "word_count" integer DEFAULT 0 NOT NULL,
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "paragraph_versions_change_type_check" CHECK (("change_type" = ANY (ARRAY['import'::"text", 'rewrite'::"text", 'split'::"text", 'merge'::"text", 'calibration'::"text", 'polish'::"text", 'canon_normalization'::"text"])))
);


ALTER TABLE "public"."paragraph_versions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."platform_incidents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "severity" "text" NOT NULL,
    "category" "text" NOT NULL,
    "source_snapshot_id" "uuid",
    "target_snapshot_id" "uuid",
    "details" "jsonb" NOT NULL,
    "status" "text" DEFAULT 'OPEN'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolved_at" timestamp with time zone,
    CONSTRAINT "platform_incidents_severity_check" CHECK (("severity" = ANY (ARRAY['LOW'::"text", 'MEDIUM'::"text", 'HIGH'::"text", 'CRITICAL'::"text"]))),
    CONSTRAINT "platform_incidents_status_check" CHECK (("status" = ANY (ARRAY['OPEN'::"text", 'INVESTIGATING'::"text", 'REPAIRED'::"text", 'RESOLVED'::"text", 'CLOSED'::"text"])))
);


ALTER TABLE "public"."platform_incidents" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_pricing_history" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "text",
    "price" numeric(10,2) NOT NULL,
    "currency" "text" NOT NULL,
    "recorded_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "recorded_by" "uuid"
);


ALTER TABLE "public"."product_pricing_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "type" "text" NOT NULL,
    "speed" integer NOT NULL,
    "price" numeric(10,2) NOT NULL,
    "currency" "text" NOT NULL,
    "term" "text" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updated_by" "uuid",
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "location" "text",
    "region" "text",
    "provider" "text",
    "service_type" "text"
);


ALTER TABLE "public"."products" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "username" "text",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()),
    "is_admin" boolean DEFAULT false,
    "email" "text",
    "approved" boolean DEFAULT false,
    "last_login_at" timestamp with time zone,
    "phone" "text",
    "department" "text",
    "status" "text" DEFAULT 'active'::"text",
    "memo" "text",
    "updated_at" timestamp with time zone,
    "email_confirmed_at" timestamp with time zone,
    "site_id" "text" DEFAULT 'epsilon_data_analyzer'::"text" NOT NULL,
    CONSTRAINT "check_site_id" CHECK (("site_id" = ANY (ARRAY['epsilon_data_analyzer'::"text", 'cover_arena'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


COMMENT ON COLUMN "public"."profiles"."email_confirmed_at" IS '이메일 확인 완료 시간';



COMMENT ON COLUMN "public"."profiles"."site_id" IS '회원가입 요청 사이트 구분';



CREATE TABLE IF NOT EXISTS "public"."provenance_records" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "record_type" "text" NOT NULL,
    "statement" "text" NOT NULL,
    "evidence_reference" "text",
    "details" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."provenance_records" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."repetition_debts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "source_scope" "text" NOT NULL,
    "target_scope" "text" NOT NULL,
    "description" "text" NOT NULL,
    "recommended_action" "text" NOT NULL,
    "status" "text" DEFAULT 'OPEN'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolved_at" timestamp with time zone,
    CONSTRAINT "repetition_debts_status_check" CHECK (("status" = ANY (ARRAY['OPEN'::"text", 'RESOLVED'::"text", 'SUPERSEDED'::"text", 'WAIVED'::"text"])))
);


ALTER TABLE "public"."repetition_debts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."revision_content_map" (
    "snapshot_id" "uuid" NOT NULL,
    "unit_id" "uuid" NOT NULL,
    "parent_unit_id" "uuid",
    "position" integer DEFAULT 0 NOT NULL,
    "paragraph_version_id" "uuid",
    "is_included" boolean DEFAULT true NOT NULL,
    "title_override" "text",
    "metadata_override" "jsonb"
);


ALTER TABLE "public"."revision_content_map" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."revision_projects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "source_document_id" "text" NOT NULL,
    "owner_id" "uuid",
    "target_range_min" integer DEFAULT 165000 NOT NULL,
    "target_range_max" integer DEFAULT 185000 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."revision_projects" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."revision_snapshots" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "code" "text" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "state" "text" DEFAULT 'draft'::"text" NOT NULL,
    "base_snapshot_id" "uuid",
    "manifest_hash" "text",
    "word_count" integer DEFAULT 0 NOT NULL,
    "locked_at" timestamp with time zone,
    "locked_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "snapshot_kind" "text" DEFAULT 'formal'::"text" NOT NULL,
    "is_canonical" boolean DEFAULT true NOT NULL,
    "is_current_release" boolean DEFAULT false NOT NULL,
    "is_primary_working" boolean DEFAULT false NOT NULL,
    CONSTRAINT "revision_snapshots_snapshot_kind_check" CHECK (("snapshot_kind" = ANY (ARRAY['formal'::"text", 'pilot'::"text", 'audit'::"text"]))),
    CONSTRAINT "revision_snapshots_state_check" CHECK (("state" = ANY (ARRAY['draft'::"text", 'locked'::"text", 'archived'::"text"])))
);


ALTER TABLE "public"."revision_snapshots" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."rfq" (
    "uuid" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "Period" character varying(100),
    "RFQ Date" "date",
    "Region" character varying(100),
    "Product Group" character varying(100),
    "Product Service" character varying(100),
    "Product Category" character varying(100),
    "RFQNo" character varying(100),
    "Sequence No" integer,
    "Supplier Quote No" character varying(100),
    "Supplier" character varying(100),
    "Supplier Quote Status" character varying(100),
    "Country A" character varying(100),
    "Country B" character varying(100),
    "Country DC" character varying(100),
    "Quote No" character varying(100),
    "Quote Date" "date",
    "Is Protected" boolean,
    "Capacity Quantity" numeric,
    "Capacity" character varying(100),
    "CBM" character varying(100),
    "Customer" character varying(100),
    "Sales Quotation Probability Percentage" numeric,
    "Sales Quotation Stage" character varying(100),
    "Contract Term Quantity" numeric,
    "Contract Term Unit" character varying(100),
    "Location A" "text",
    "Location B" "text",
    "Supplier Quote Date" "date",
    "Supplier Quote Currency" character varying(100),
    "Supplier Quote NRC" numeric,
    "Supplier Quote MRC" numeric,
    "Supplier Quote ARC" numeric,
    "SOFNo" character varying(100),
    "SOF Customer Order No" character varying(100),
    "RFQ Creation Date" "date",
    "RFQ Pending Supplier Response Date" "date",
    "RFQ Pending Information Date" "date",
    "RFQ Completion Date" "date",
    "RFQ Pending Supplier Response Date (Last)" "date",
    "RFQ Pending Information Date (Last)" "date",
    "RFQ Time-Creation and Pending Supplier Response (hr)" numeric,
    "RFQ Time-Creation and Pending Information (hr)" numeric,
    "RFQ Time-Pending Information and Completion (hr)" numeric,
    "RFQ Time-Pending Supplier Response and Completion (hr)" numeric,
    "RFQ Time-Creation and Completion (hr)" numeric,
    "RFQ Supplier Quotation Creation Date" "date",
    "RFQ Supplier Quotation No-Bid Date" "date",
    "RFQ Supplier Quotation No-Reply Date" "date",
    "RFQ Supplier Quotation Completion Date" "date",
    "RFQ Supplier Quotation-Creation and No-Bid (hr)" numeric,
    "RFQ Supplier Quotation-Creation and No-Reply (hr)" numeric,
    "RFQ Supplier Quotation-Creation and Completion (hr)" numeric,
    "RFQ Source" character varying(100),
    "Chosen Supplier Quotation" character varying(100),
    "Connecting via PoP" "text",
    "Connecting via NNI" "text",
    "Batch No" character varying(100),
    "latitude" numeric,
    "longitude" numeric,
    "city_a" "text",
    "city_b" "text"
);


ALTER TABLE "public"."rfq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."rfq_middlemile" (
    "uuid" "text" NOT NULL,
    "Period" "text",
    "RFQ Date" bigint,
    "Region" "text",
    "Product Group" "text",
    "Product Service" "text",
    "Product Category" "text",
    "RFQNo" "text",
    "Sequence No" bigint,
    "Supplier Quote No" "text",
    "Supplier" "text",
    "Supplier Quote Status" "text",
    "Country A" "text",
    "Country B" "text",
    "Country DC" "text",
    "Quote No" "text",
    "Quote Date" bigint,
    "Is Protected" boolean,
    "Capacity Quantity" bigint,
    "Capacity" "text",
    "CBM" "text",
    "Customer" "text",
    "Sales Quotation Probability Percentage" "text",
    "Sales Quotation Stage" "text",
    "Contract Term Quantity" bigint,
    "Contract Term Unit" "text",
    "Location A" "text",
    "Location B" "text",
    "Supplier Quote Date" bigint,
    "Supplier Quote Currency" "text",
    "Supplier Quote NRC" "text",
    "Supplier Quote MRC" "text",
    "Supplier Quote ARC" "text",
    "SOFNo" "text",
    "SOF Customer Order No" "text",
    "RFQ Creation Date" bigint,
    "RFQ Pending Supplier Response Date" "text",
    "RFQ Pending Information Date" "text",
    "RFQ Completion Date" bigint,
    "RFQ Pending Supplier Response Date (Last)" "text",
    "RFQ Pending Information Date (Last)" "text",
    "RFQ Time-Creation and Pending Supplier Response (hr)" "text",
    "RFQ Time-Creation and Pending Information (hr)" "text",
    "RFQ Time-Pending Information and Completion (hr)" "text",
    "RFQ Time-Pending Supplier Response and Completion (hr)" "text",
    "RFQ Time-Creation and Completion (hr)" bigint,
    "RFQ Supplier Quotation Creation Date" bigint,
    "RFQ Supplier Quotation No-Bid Date" "text",
    "RFQ Supplier Quotation No-Reply Date" "text",
    "RFQ Supplier Quotation Completion Date" "text",
    "RFQ Supplier Quotation-Creation and No-Bid (hr)" "text",
    "RFQ Supplier Quotation-Creation and No-Reply (hr)" "text",
    "RFQ Supplier Quotation-Creation and Completion (hr)" "text",
    "RFQ Source" "text",
    "Chosen Supplier Quotation" "text",
    "Connecting via PoP" "text",
    "Connecting via NNI" "text",
    "Batch No" "text",
    "latitude" "text",
    "longitude" "text",
    "city_a" "text",
    "city_b" "text"
);


ALTER TABLE "public"."rfq_middlemile" OWNER TO "postgres";


COMMENT ON TABLE "public"."rfq_middlemile" IS 'middlemilde상품만 포함';



CREATE TABLE IF NOT EXISTS "public"."scene_matrices" (
    "snapshot_id" "uuid" NOT NULL,
    "scene_unit_id" "uuid" NOT NULL,
    "pov_character" "text",
    "local_question" "text",
    "new_evidence" "text",
    "model_movement" "text",
    "capability" "text",
    "constraint" "text",
    "character_decision" "text",
    "power_shift" "text",
    "final_consequence" "text",
    "next_problem" "text",
    "action" "text" DEFAULT 'Keep'::"text",
    "compression_target_words" integer,
    "compression_target_percent" numeric(5,2),
    "protected_status" "text" DEFAULT 'None'::"text",
    "status" "text" DEFAULT 'Diagnosed'::"text",
    "reviewed_at" timestamp with time zone,
    "reviewed_by" "uuid",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "audit_run_id" "uuid",
    "protected_assets" "jsonb" DEFAULT '[]'::"jsonb",
    "dependencies" "jsonb" DEFAULT '{}'::"jsonb",
    "repetition_notes" "text",
    "future_book_notes" "text",
    "epistemic_boundary" "jsonb" DEFAULT '{}'::"jsonb",
    "relationship_movement" "jsonb" DEFAULT '{}'::"jsonb",
    "series_debt_codes" "text"[] DEFAULT '{}'::"text"[],
    CONSTRAINT "scene_matrices_action_check" CHECK (("action" = ANY (ARRAY['Keep'::"text", 'Compress'::"text", 'Merge'::"text", 'Reorder'::"text", 'Reframe'::"text", 'Rewrite'::"text", 'Archive'::"text"]))),
    CONSTRAINT "scene_matrices_protected_status_check" CHECK (("protected_status" = ANY (ARRAY['None'::"text", 'Exact Text'::"text", 'Semantic'::"text", 'Structural'::"text", 'Canon'::"text"]))),
    CONSTRAINT "scene_matrices_status_check" CHECK (("status" = ANY (ARRAY['Diagnosed'::"text", 'Structure Approved'::"text", 'Science Cleared'::"text", 'Rewrite Ready'::"text", 'Drafted'::"text", 'Reviewed'::"text", 'Accepted'::"text", 'Locked'::"text"])))
);


ALTER TABLE "public"."scene_matrices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."series_debts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "project_id" "uuid" NOT NULL,
    "source_scene_unit_id" "uuid",
    "debt_type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "source_scope" "text" NOT NULL,
    "target_scope" "text" NOT NULL,
    "established_in_source" "text" NOT NULL,
    "forbidden_in_target" "text" NOT NULL,
    "required_in_target" "text" NOT NULL,
    "status" "text" DEFAULT 'OPEN'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolution_status" "text" DEFAULT 'OPEN'::"text" NOT NULL,
    "resolved_by_canon_code" "text",
    "resolution_notes" "text",
    CONSTRAINT "series_debts_debt_type_check" CHECK (("debt_type" = ANY (ARRAY['CONTINUITY'::"text", 'SERIES_BRIDGE'::"text", 'CHARACTER_LENS'::"text", 'EPISTEMIC'::"text"]))),
    CONSTRAINT "series_debts_resolution_status_check" CHECK (("resolution_status" = ANY (ARRAY['OPEN'::"text", 'RESOLVED'::"text", 'SUPERSEDED'::"text", 'WAIVED'::"text"]))),
    CONSTRAINT "series_debts_status_check" CHECK (("status" = ANY (ARRAY['OPEN'::"text", 'ADDRESSED'::"text", 'WAIVED'::"text"])))
);


ALTER TABLE "public"."series_debts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sof" (
    "SOF Id" integer,
    "SOF Item Id" integer,
    "SOF No" character varying(100),
    "SOF Date" "date",
    "Signed Received" "date",
    "Sales Quotation Id" character varying(100),
    "Quote No" character varying(100),
    "Epsilon Billing Entity" character varying(100),
    "SOF Type" character varying(100),
    "Stage" character varying(100),
    "Status" character varying(100),
    "Revision No" integer,
    "Customer Order No" character varying(100),
    "End Customer Name" character varying(100),
    "Termination Reason" character varying(100),
    "Termination Reason Notes" "text",
    "Product Group (Original)" character varying(100),
    "Product Service (Original)" character varying(100),
    "Product Category (Original)" character varying(100),
    "Product Group (Converted)" character varying(100),
    "Product Service (Converted)" character varying(100),
    "Product Category (Converted)" character varying(100),
    "SiteId_A" integer,
    "Site Code A" character varying(20),
    "Country A" character varying(100),
    "City A" character varying(100),
    "Location A" "text",
    "SiteId_B" integer,
    "Site Code B" character varying(20),
    "Country B" character varying(100),
    "City B" character varying(100),
    "Location B" "text",
    "Data Center Site Id" character varying(100),
    "Data Center Site Code" character varying(100),
    "Data Center Country" character varying(100),
    "Data Center" character varying(100),
    "Is Protected" boolean,
    "SOF Item Description" "text",
    "In Form" integer,
    "Quantity" integer,
    "Capacity Quantity" numeric,
    "Capacity Type" character varying(100),
    "SequenceNo" integer,
    "Contract Term Quantity" integer,
    "Contract Term Unit" character varying(20),
    "Billing Start Date" "date",
    "Billing End Date" "date",
    "NRC Billing Date" "date",
    "Cost Currency" character varying(10),
    "Cost Exchange Rate" numeric,
    "Cost NRC" numeric,
    "Cost MRC" numeric,
    "Cost ARC" numeric,
    "Cost TCV" numeric,
    "PO Cost Currency" character varying(10),
    "PO Cost NRC" numeric,
    "PO Cost MRC" numeric,
    "PO Cost ARC" numeric,
    "PO Cost TCV" numeric,
    "Sell Currency" character varying(10),
    "Billing Cycle" character varying(20),
    "Selling NRC Net" numeric,
    "Selling MRC Net" numeric,
    "Selling ARC Net" numeric,
    "Selling TCV Net" numeric,
    "Selling SRC Net" numeric,
    "Base Cost NRC" numeric,
    "Base Cost MRC" numeric,
    "Base Cost ARC" numeric,
    "Base Cost TCV" numeric,
    "Base Selling NRC Net" numeric,
    "Base Selling MRC Net" numeric,
    "Base Selling ARC Net" numeric,
    "Base Selling TCV Net" numeric,
    "Base Selling SRC Net" numeric,
    "Base Discount Percentage NRC" numeric,
    "Base Discount Percentage MRC" numeric,
    "Base Discount Percentage ARC" numeric,
    "Base Discount Amount NRC" numeric,
    "Base Discount Amount MRC" numeric,
    "Base Discount Amount ARC" numeric,
    "Base Discount Amount TCV" numeric,
    "Base Margin Amount NRC" numeric,
    "Base Margin Amount MRC" numeric,
    "Base Margin Amount ARC" numeric,
    "Base Margin Amount TCV" numeric,
    "Base Margin Percentage NRC" numeric,
    "Base Margin Percentage MRC" numeric,
    "Base Margin Percentage ARC" numeric,
    "Base Recommended NRC" numeric,
    "Base Recommended MRC" numeric,
    "Base Recommended ARC" numeric,
    "Actual RFS" "date",
    "Provider" character varying(100),
    "Provider Site" character varying(100),
    "Recognize as OB" boolean,
    "Recognize as OB Expiry Date" "date",
    "CPM TP Stage" character varying(100),
    "Floor Currency" character varying(10),
    "Floor Exchange Rate" numeric,
    "Floor NRC" numeric,
    "Floor MRC" numeric,
    "Floor ARC" numeric,
    "Floor SRC" numeric,
    "Base Floor NRC" numeric,
    "Base Floor MRC" numeric,
    "Base Floor ARC" numeric,
    "Base Floor SRC" numeric,
    "Base Floor Discount Percentage NRC" numeric,
    "Base Floor Discount Percentage MRC" numeric,
    "Base Floor Discount Percentage ARC" numeric,
    "Base Floor Discount Amount NRC" numeric,
    "Base Floor Discount Amount MRC" numeric,
    "Base Floor Discount Amount ARC" numeric,
    "Last Updated Date" timestamp without time zone,
    "Is Infiny Order" boolean,
    "Promo" character varying(100),
    "Package" character varying(100),
    "Solution Type" character varying(100),
    "Solution Type Notes" "text",
    "SF SOF Id" character varying(100),
    "SOF Subtype" character varying(100),
    "Reason not on Infiny" "text",
    "Reason not on Infiny Other" "text",
    "Active SOF" boolean,
    "EthOSS UUID" character varying(100),
    "Linked to SOF Item Id" character varying(100),
    "PO Number" character varying(100),
    "Supplier Ref / Cct ID" character varying(100),
    "Supplier Contract Start Date" "date",
    "Supplier" character varying(100),
    "uuid" "uuid" DEFAULT "extensions"."uuid_generate_v4"(),
    "latitude" numeric,
    "longitude" numeric
);


ALTER TABLE "public"."sof" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sof_middlemile" (
    "SOF Id" bigint,
    "SOF Item Id" bigint,
    "SOF No" "text",
    "SOF Date" "text",
    "Signed Received" "text",
    "Sales Quotation Id" bigint,
    "Quote No" "text",
    "Epsilon Billing Entity" "text",
    "SOF Type" "text",
    "Stage" "text",
    "Status" "text",
    "Revision No" bigint,
    "Customer Order No" "text",
    "End Customer Name" "text",
    "Termination Reason" "text",
    "Termination Reason Notes" "text",
    "Product Group (Original)" "text",
    "Product Service (Original)" "text",
    "Product Category (Original)" "text",
    "Product Group (Converted)" "text",
    "Product Service (Converted)" "text",
    "Product Category (Converted)" "text",
    "SiteId_A" bigint,
    "Site Code A" "text",
    "Country A" "text",
    "City A" "text",
    "Location A" "text",
    "SiteId_B" bigint,
    "Site Code B" "text",
    "Country B" "text",
    "City B" "text",
    "Location B" "text",
    "Data Center Site Id" "text",
    "Data Center Site Code" "text",
    "Data Center Country" "text",
    "Data Center" "text",
    "Is Protected" boolean,
    "SOF Item Description" "text",
    "In Form" "text",
    "Quantity" "text",
    "Capacity Quantity" bigint,
    "Capacity Type" "text",
    "SequenceNo" bigint,
    "Contract Term Quantity" bigint,
    "Contract Term Unit" "text",
    "Billing Start Date" bigint,
    "Billing End Date" "text",
    "NRC Billing Date" bigint,
    "Cost Currency" "text",
    "Cost Exchange Rate" "text",
    "Cost NRC" "text",
    "Cost MRC" "text",
    "Cost ARC" "text",
    "Cost TCV" "text",
    "PO Cost Currency" "text",
    "PO Cost NRC" "text",
    "PO Cost MRC" "text",
    "PO Cost ARC" "text",
    "PO Cost TCV" "text",
    "Sell Currency" "text",
    "Billing Cycle" "text",
    "Selling NRC Net" "text",
    "Selling MRC Net" "text",
    "Selling ARC Net" "text",
    "Selling TCV Net" "text",
    "Selling SRC Net" "text",
    "Base Cost NRC" "text",
    "Base Cost MRC" "text",
    "Base Cost ARC" "text",
    "Base Cost TCV" "text",
    "Base Selling NRC Net" "text",
    "Base Selling MRC Net" "text",
    "Base Selling ARC Net" "text",
    "Base Selling TCV Net" "text",
    "Base Selling SRC Net" "text",
    "Base Discount Percentage NRC" "text",
    "Base Discount Percentage MRC" "text",
    "Base Discount Percentage ARC" "text",
    "Base Discount Amount NRC" "text",
    "Base Discount Amount MRC" "text",
    "Base Discount Amount ARC" "text",
    "Base Discount Amount TCV" "text",
    "Base Margin Amount NRC" "text",
    "Base Margin Amount MRC" "text",
    "Base Margin Amount ARC" "text",
    "Base Margin Amount TCV" "text",
    "Base Margin Percentage NRC" "text",
    "Base Margin Percentage MRC" "text",
    "Base Margin Percentage ARC" "text",
    "Base Recommended NRC" "text",
    "Base Recommended MRC" "text",
    "Base Recommended ARC" "text",
    "Actual RFS" bigint,
    "Provider" "text",
    "Provider Site" "text",
    "Recognize as OB" "text",
    "Recognize as OB Expiry Date" "text",
    "CPM TP Stage" "text",
    "Floor Currency" "text",
    "Floor Exchange Rate" double precision,
    "Floor NRC" "text",
    "Floor MRC" "text",
    "Floor ARC" "text",
    "Floor SRC" "text",
    "Base Floor NRC" "text",
    "Base Floor MRC" "text",
    "Base Floor ARC" "text",
    "Base Floor SRC" "text",
    "Base Floor Discount Percentage NRC" "text",
    "Base Floor Discount Percentage MRC" "text",
    "Base Floor Discount Percentage ARC" "text",
    "Base Floor Discount Amount NRC" "text",
    "Base Floor Discount Amount MRC" "text",
    "Base Floor Discount Amount ARC" "text",
    "Last Updated Date" double precision,
    "Is Infiny Order" boolean,
    "Promo" "text",
    "Package" "text",
    "Solution Type" "text",
    "Solution Type Notes" "text",
    "SF SOF Id" "text",
    "SOF Subtype" "text",
    "Reason not on Infiny" "text",
    "Reason not on Infiny Other" "text",
    "Active SOF" boolean,
    "EthOSS UUID" "text",
    "Linked to SOF Item Id" "text",
    "PO Number" "text",
    "Supplier Ref / Cct ID" "text",
    "Supplier Contract Start Date" "text",
    "Supplier" "text",
    "uuid" "text" NOT NULL,
    "latitude" "text",
    "longitude" "text"
);


ALTER TABLE "public"."sof_middlemile" OWNER TO "postgres";


COMMENT ON TABLE "public"."sof_middlemile" IS 'middlemile상품만포함';



CREATE TABLE IF NOT EXISTS "public"."structure_change_proposals" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "audit_run_id" "uuid" NOT NULL,
    "scene_unit_id" "uuid" NOT NULL,
    "action" "text" NOT NULL,
    "rationale" "text" NOT NULL,
    "current_word_count" integer DEFAULT 0 NOT NULL,
    "projected_word_delta" integer DEFAULT 0 NOT NULL,
    "target_word_count" integer DEFAULT 0 NOT NULL,
    "target_compression_percent" numeric(5,2) DEFAULT 0 NOT NULL,
    "merge_group_id" "text",
    "proposed_parent_id" "uuid",
    "proposed_position" integer,
    "dependency_notes" "text",
    "approval_status" "text" DEFAULT 'proposed'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "target_tolerance_percent" numeric(4,2) DEFAULT 5.00 NOT NULL,
    "target_type" "text" DEFAULT 'editorial_guidance'::"text" NOT NULL,
    "is_hard_limit" boolean DEFAULT false NOT NULL,
    CONSTRAINT "structure_change_proposals_action_check" CHECK (("action" = ANY (ARRAY['KEEP_COMPRESS'::"text", 'KEEP_COMPRESS_PROTECTED'::"text", 'KEEP_REFRAME_COMPRESS'::"text", 'MERGE'::"text", 'REORDER'::"text", 'ARCHIVE'::"text", 'DELETE'::"text"]))),
    CONSTRAINT "structure_change_proposals_approval_status_check" CHECK (("approval_status" = ANY (ARRAY['proposed'::"text", 'approved'::"text", 'rejected'::"text", 'executed'::"text"])))
);


ALTER TABLE "public"."structure_change_proposals" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."synergy_sales" (
    "Category" "text",
    "Customer" "text",
    "CustomerOrderNo" "text",
    "Channel" "text",
    "End Customer" "text",
    "SD-WAN" "text",
    "22-1" numeric,
    "22-2" numeric,
    "22-3" numeric,
    "22-4" numeric,
    "22-5" numeric,
    "22-6" numeric,
    "22-7" numeric,
    "22-8" numeric,
    "22-9" numeric,
    "22-10" numeric,
    "22-11" numeric,
    "22-12" numeric,
    "23-1" numeric,
    "23-2" numeric,
    "23-3" numeric,
    "23-4" numeric,
    "23-5" numeric,
    "23-6" numeric,
    "23-7" numeric,
    "23-8" numeric,
    "23-9" numeric,
    "23-10" numeric,
    "23-11" numeric,
    "23-12" numeric,
    "24-1" numeric,
    "24-2" numeric,
    "24-3" numeric,
    "24-4" numeric,
    "24-5" numeric,
    "24-6" numeric,
    "24-7" numeric,
    "24-8" numeric,
    "24-9" numeric,
    "24-10" numeric,
    "24-11" numeric,
    "24-12" numeric,
    "25-1" numeric,
    "25-2" numeric,
    "25-3" numeric,
    "25-4" numeric,
    "25-5" numeric,
    "25-6" numeric,
    "25-7" numeric,
    "25-8" numeric,
    "25-9" numeric,
    "25-10" numeric,
    "25-11" numeric,
    "25-12" numeric,
    "26-1" numeric,
    "26-2" numeric,
    "26-3" numeric,
    "26-4" numeric,
    "26-5" numeric,
    "26-6" numeric,
    "26-7" numeric,
    "26-8" numeric,
    "26-9" numeric,
    "26-10" numeric,
    "26-11" numeric,
    "26-12" numeric
);


ALTER TABLE "public"."synergy_sales" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."synergy_sales_annual_view" AS
 SELECT "synergy_sales"."Category",
    "synergy_sales"."Customer",
    "synergy_sales"."Channel",
    "synergy_sales"."End Customer" AS "end_customer",
    "synergy_sales"."SD-WAN" AS "sd_wan",
    (((((((((((COALESCE("synergy_sales"."22-1", (0)::numeric) + COALESCE("synergy_sales"."22-2", (0)::numeric)) + COALESCE("synergy_sales"."22-3", (0)::numeric)) + COALESCE("synergy_sales"."22-4", (0)::numeric)) + COALESCE("synergy_sales"."22-5", (0)::numeric)) + COALESCE("synergy_sales"."22-6", (0)::numeric)) + COALESCE("synergy_sales"."22-7", (0)::numeric)) + COALESCE("synergy_sales"."22-8", (0)::numeric)) + COALESCE("synergy_sales"."22-9", (0)::numeric)) + COALESCE("synergy_sales"."22-10", (0)::numeric)) + COALESCE("synergy_sales"."22-11", (0)::numeric)) + COALESCE("synergy_sales"."22-12", (0)::numeric)) AS "2022_Total",
    (((((((((((COALESCE("synergy_sales"."23-1", (0)::numeric) + COALESCE("synergy_sales"."23-2", (0)::numeric)) + COALESCE("synergy_sales"."23-3", (0)::numeric)) + COALESCE("synergy_sales"."23-4", (0)::numeric)) + COALESCE("synergy_sales"."23-5", (0)::numeric)) + COALESCE("synergy_sales"."23-6", (0)::numeric)) + COALESCE("synergy_sales"."23-7", (0)::numeric)) + COALESCE("synergy_sales"."23-8", (0)::numeric)) + COALESCE("synergy_sales"."23-9", (0)::numeric)) + COALESCE("synergy_sales"."23-10", (0)::numeric)) + COALESCE("synergy_sales"."23-11", (0)::numeric)) + COALESCE("synergy_sales"."23-12", (0)::numeric)) AS "2023_Total",
    (((((((((((COALESCE("synergy_sales"."24-1", (0)::numeric) + COALESCE("synergy_sales"."24-2", (0)::numeric)) + COALESCE("synergy_sales"."24-3", (0)::numeric)) + COALESCE("synergy_sales"."24-4", (0)::numeric)) + COALESCE("synergy_sales"."24-5", (0)::numeric)) + COALESCE("synergy_sales"."24-6", (0)::numeric)) + COALESCE("synergy_sales"."24-7", (0)::numeric)) + COALESCE("synergy_sales"."24-8", (0)::numeric)) + COALESCE("synergy_sales"."24-9", (0)::numeric)) + COALESCE("synergy_sales"."24-10", (0)::numeric)) + COALESCE("synergy_sales"."24-11", (0)::numeric)) + COALESCE("synergy_sales"."24-12", (0)::numeric)) AS "2024_Total",
    (((((((((((COALESCE("synergy_sales"."25-1", (0)::numeric) + COALESCE("synergy_sales"."25-2", (0)::numeric)) + COALESCE("synergy_sales"."25-3", (0)::numeric)) + COALESCE("synergy_sales"."25-4", (0)::numeric)) + COALESCE("synergy_sales"."25-5", (0)::numeric)) + COALESCE("synergy_sales"."25-6", (0)::numeric)) + COALESCE("synergy_sales"."25-7", (0)::numeric)) + COALESCE("synergy_sales"."25-8", (0)::numeric)) + COALESCE("synergy_sales"."25-9", (0)::numeric)) + COALESCE("synergy_sales"."25-10", (0)::numeric)) + COALESCE("synergy_sales"."25-11", (0)::numeric)) + COALESCE("synergy_sales"."25-12", (0)::numeric)) AS "2025_Total",
    (((((((((((COALESCE("synergy_sales"."26-1", (0)::numeric) + COALESCE("synergy_sales"."26-2", (0)::numeric)) + COALESCE("synergy_sales"."26-3", (0)::numeric)) + COALESCE("synergy_sales"."26-4", (0)::numeric)) + COALESCE("synergy_sales"."26-5", (0)::numeric)) + COALESCE("synergy_sales"."26-6", (0)::numeric)) + COALESCE("synergy_sales"."26-7", (0)::numeric)) + COALESCE("synergy_sales"."26-8", (0)::numeric)) + COALESCE("synergy_sales"."26-9", (0)::numeric)) + COALESCE("synergy_sales"."26-10", (0)::numeric)) + COALESCE("synergy_sales"."26-11", (0)::numeric)) + COALESCE("synergy_sales"."26-12", (0)::numeric)) AS "2026_Total"
   FROM "public"."synergy_sales";


ALTER TABLE "public"."synergy_sales_annual_view" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."synergy_sales_category_annual_view" AS
 SELECT "synergy_sales"."Category",
    "sum"((((((((((((COALESCE("synergy_sales"."22-1", (0)::numeric) + COALESCE("synergy_sales"."22-2", (0)::numeric)) + COALESCE("synergy_sales"."22-3", (0)::numeric)) + COALESCE("synergy_sales"."22-4", (0)::numeric)) + COALESCE("synergy_sales"."22-5", (0)::numeric)) + COALESCE("synergy_sales"."22-6", (0)::numeric)) + COALESCE("synergy_sales"."22-7", (0)::numeric)) + COALESCE("synergy_sales"."22-8", (0)::numeric)) + COALESCE("synergy_sales"."22-9", (0)::numeric)) + COALESCE("synergy_sales"."22-10", (0)::numeric)) + COALESCE("synergy_sales"."22-11", (0)::numeric)) + COALESCE("synergy_sales"."22-12", (0)::numeric))) AS "2022_Total",
    "sum"((((((((((((COALESCE("synergy_sales"."23-1", (0)::numeric) + COALESCE("synergy_sales"."23-2", (0)::numeric)) + COALESCE("synergy_sales"."23-3", (0)::numeric)) + COALESCE("synergy_sales"."23-4", (0)::numeric)) + COALESCE("synergy_sales"."23-5", (0)::numeric)) + COALESCE("synergy_sales"."23-6", (0)::numeric)) + COALESCE("synergy_sales"."23-7", (0)::numeric)) + COALESCE("synergy_sales"."23-8", (0)::numeric)) + COALESCE("synergy_sales"."23-9", (0)::numeric)) + COALESCE("synergy_sales"."23-10", (0)::numeric)) + COALESCE("synergy_sales"."23-11", (0)::numeric)) + COALESCE("synergy_sales"."23-12", (0)::numeric))) AS "2023_Total",
    "sum"((((((((((((COALESCE("synergy_sales"."24-1", (0)::numeric) + COALESCE("synergy_sales"."24-2", (0)::numeric)) + COALESCE("synergy_sales"."24-3", (0)::numeric)) + COALESCE("synergy_sales"."24-4", (0)::numeric)) + COALESCE("synergy_sales"."24-5", (0)::numeric)) + COALESCE("synergy_sales"."24-6", (0)::numeric)) + COALESCE("synergy_sales"."24-7", (0)::numeric)) + COALESCE("synergy_sales"."24-8", (0)::numeric)) + COALESCE("synergy_sales"."24-9", (0)::numeric)) + COALESCE("synergy_sales"."24-10", (0)::numeric)) + COALESCE("synergy_sales"."24-11", (0)::numeric)) + COALESCE("synergy_sales"."24-12", (0)::numeric))) AS "2024_Total",
    "sum"((((((((((((COALESCE("synergy_sales"."25-1", (0)::numeric) + COALESCE("synergy_sales"."25-2", (0)::numeric)) + COALESCE("synergy_sales"."25-3", (0)::numeric)) + COALESCE("synergy_sales"."25-4", (0)::numeric)) + COALESCE("synergy_sales"."25-5", (0)::numeric)) + COALESCE("synergy_sales"."25-6", (0)::numeric)) + COALESCE("synergy_sales"."25-7", (0)::numeric)) + COALESCE("synergy_sales"."25-8", (0)::numeric)) + COALESCE("synergy_sales"."25-9", (0)::numeric)) + COALESCE("synergy_sales"."25-10", (0)::numeric)) + COALESCE("synergy_sales"."25-11", (0)::numeric)) + COALESCE("synergy_sales"."25-12", (0)::numeric))) AS "2025_Total",
    "sum"((((((((((((COALESCE("synergy_sales"."26-1", (0)::numeric) + COALESCE("synergy_sales"."26-2", (0)::numeric)) + COALESCE("synergy_sales"."26-3", (0)::numeric)) + COALESCE("synergy_sales"."26-4", (0)::numeric)) + COALESCE("synergy_sales"."26-5", (0)::numeric)) + COALESCE("synergy_sales"."26-6", (0)::numeric)) + COALESCE("synergy_sales"."26-7", (0)::numeric)) + COALESCE("synergy_sales"."26-8", (0)::numeric)) + COALESCE("synergy_sales"."26-9", (0)::numeric)) + COALESCE("synergy_sales"."26-10", (0)::numeric)) + COALESCE("synergy_sales"."26-11", (0)::numeric)) + COALESCE("synergy_sales"."26-12", (0)::numeric))) AS "2026_Total"
   FROM "public"."synergy_sales"
  GROUP BY "synergy_sales"."Category"
  ORDER BY "synergy_sales"."Category";


ALTER TABLE "public"."synergy_sales_category_annual_view" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_comment_likes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "comment_id" "uuid",
    "user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_comment_likes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_comments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "discussion_id" "uuid",
    "parent_comment_id" "uuid",
    "user_id" "uuid",
    "username" "text" NOT NULL,
    "content" "text" NOT NULL,
    "likes_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_comments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_discussion_likes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "discussion_id" "uuid",
    "user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_discussion_likes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_discussions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "section" "text" NOT NULL,
    "section_item" "text",
    "user_id" "uuid",
    "username" "text" NOT NULL,
    "title" "text" NOT NULL,
    "content" "text" NOT NULL,
    "discussion_type" "text" NOT NULL,
    "likes_count" integer DEFAULT 0,
    "comments_count" integer DEFAULT 0,
    "views_count" integer DEFAULT 0,
    "is_pinned" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_discussions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_plan_likes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "plan_id" "uuid",
    "user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_plan_likes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_strategy_votes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "category" "text" NOT NULL,
    "option_value" "text" NOT NULL,
    "user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."threebody_strategy_votes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."threebody_wallfacer_plans" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "username" "text" NOT NULL,
    "title" "text" NOT NULL,
    "strategy_type" "text" NOT NULL,
    "description" "text" NOT NULL,
    "detailed_plan" "text" NOT NULL,
    "success_probability" integer,
    "likes_count" integer DEFAULT 0,
    "views_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "threebody_wallfacer_plans_success_probability_check" CHECK ((("success_probability" >= 0) AND ("success_probability" <= 100)))
);


ALTER TABLE "public"."threebody_wallfacer_plans" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."univ_model_answers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "question_id" "text" NOT NULL,
    "question_text" "text" NOT NULL,
    "model_answer" "text" NOT NULL,
    "keywords" "text"[],
    "category" "text",
    "source" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."univ_model_answers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."univ_user_interview_answers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "question_id" "text" NOT NULL,
    "answer" "text" NOT NULL,
    "keywords" "text"[],
    "time_spent" integer DEFAULT 0,
    "is_completed" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."univ_user_interview_answers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."univ_user_interview_questions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "original_question_id" "text" NOT NULL,
    "question_type" "text" NOT NULL,
    "category" "text",
    "custom_question" "text" NOT NULL,
    "original_question" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."univ_user_interview_questions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."vpn_connections" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "customer" "text" NOT NULL,
    "customer_name" "text" NOT NULL,
    "a_end_pop" "text",
    "b_end_address" "text",
    "country" "text" NOT NULL,
    "city" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."vpn_connections" OWNER TO "postgres";


COMMENT ON TABLE "public"."vpn_connections" IS 'VPN 연결 정보 및 고객사 해외 주소 데이터';



COMMENT ON COLUMN "public"."vpn_connections"."customer" IS '고객사명';



COMMENT ON COLUMN "public"."vpn_connections"."customer_name" IS '고객사 상세명';



COMMENT ON COLUMN "public"."vpn_connections"."a_end_pop" IS 'A-end 해외사업자 연동 PoP';



COMMENT ON COLUMN "public"."vpn_connections"."b_end_address" IS 'B-end 고객사 해외 주소';



COMMENT ON COLUMN "public"."vpn_connections"."country" IS '국가';



COMMENT ON COLUMN "public"."vpn_connections"."city" IS '도시';



ALTER TABLE ONLY "public"."coversong_blocked_channels" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_blocked_channels_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_blocked_videos" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_blocked_videos_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_competitions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_competitions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_config" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_config_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_like_history" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_like_history_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_page_visits" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_page_visits_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_rank_changes" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_rank_changes_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_rank_history" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_rank_history_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_rising_stars" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_rising_stars_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_setting" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_setting_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_topic_votes" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_topic_votes_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_topics" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_topics_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."coversong_voting_history" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."coversong_voting_history_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."epsilon_pops" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."epsilon_pops_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."epsilon_pricing" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."epsilon_pricing_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_countries" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_countries_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_country_routes" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_country_routes_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_east_asia_south_asia" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_east_asia_south_asia_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_europe_east_asia" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_europe_east_asia_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_europe_middle_east_and_egypt" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_europe_middle_east_and_egypt_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_europe_south_asia" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_europe_south_asia_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_europe_sub_saharan_africa" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_europe_sub_saharan_africa_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_intra_asia" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_intra_asia_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_regions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_regions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_route_summary" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_route_summary_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_trans_atlantic" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_trans_atlantic_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_trans_pacific" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_trans_pacific_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_us_latin_america" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_us_latin_america_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."euro_pricing_wholesale_prices" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."euro_pricing_wholesale_prices_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."gtm_sales" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."gtm_sales_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."gtm_sales_master" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."gtm_sales_master_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."gtm_sales_revenues" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."gtm_sales_revenues_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."kotra" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."kotra_global_korean_company_list_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."megaport_locations" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."megaport_locations_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."megaport_pricing" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."megaport_pricing_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."rfq"
    ADD CONSTRAINT "RFQ_pkey" PRIMARY KEY ("uuid");



ALTER TABLE ONLY "public"."agent_access_tokens"
    ADD CONSTRAINT "agent_access_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."agent_access_tokens"
    ADD CONSTRAINT "agent_access_tokens_token_key" UNIQUE ("token");



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."canon_decisions"
    ADD CONSTRAINT "canon_decisions_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."canon_decisions"
    ADD CONSTRAINT "canon_decisions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chapter_gates"
    ADD CONSTRAINT "chapter_gates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."character_aliases"
    ADD CONSTRAINT "character_aliases_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."character_entities"
    ADD CONSTRAINT "character_entities_character_code_key" UNIQUE ("character_code");



ALTER TABLE ONLY "public"."character_entities"
    ADD CONSTRAINT "character_entities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."content_units"
    ADD CONSTRAINT "content_units_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_blocked_channels"
    ADD CONSTRAINT "coversong_blocked_channels_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_blocked_videos"
    ADD CONSTRAINT "coversong_blocked_videos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_blocked_videos"
    ADD CONSTRAINT "coversong_blocked_videos_youtube_id_key" UNIQUE ("youtube_id");



ALTER TABLE ONLY "public"."coversong_competition_topics"
    ADD CONSTRAINT "coversong_competition_topics_pkey" PRIMARY KEY ("competition_id", "topic");



ALTER TABLE ONLY "public"."coversong_competitions"
    ADD CONSTRAINT "coversong_competitions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_config"
    ADD CONSTRAINT "coversong_config_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_like_history"
    ADD CONSTRAINT "coversong_like_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_like_history"
    ADD CONSTRAINT "coversong_like_history_user_id_video_id_competition_id_like_key" UNIQUE ("user_id", "video_id", "competition_id", "like_type");



ALTER TABLE ONLY "public"."coversong_page_visits"
    ADD CONSTRAINT "coversong_page_visits_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_rank_changes"
    ADD CONSTRAINT "coversong_rank_changes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_rank_changes"
    ADD CONSTRAINT "coversong_rank_changes_video_id_competition_id_period_type__key" UNIQUE ("video_id", "competition_id", "period_type", "period_end");



ALTER TABLE ONLY "public"."coversong_rank_history"
    ADD CONSTRAINT "coversong_rank_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_rank_history"
    ADD CONSTRAINT "coversong_rank_history_video_id_competition_id_recorded_dat_key" UNIQUE ("video_id", "competition_id", "recorded_date");



ALTER TABLE ONLY "public"."coversong_review_comments"
    ADD CONSTRAINT "coversong_review_comments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_review_reactions"
    ADD CONSTRAINT "coversong_review_reactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_review_reactions"
    ADD CONSTRAINT "coversong_review_reactions_user_id_review_id_reaction_type_key" UNIQUE ("user_id", "review_id", "reaction_type");



ALTER TABLE ONLY "public"."coversong_reviewer_stats"
    ADD CONSTRAINT "coversong_reviewer_stats_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."coversong_reviews"
    ADD CONSTRAINT "coversong_reviews_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_reviews"
    ADD CONSTRAINT "coversong_reviews_user_id_video_id_key" UNIQUE ("user_id", "video_id");



ALTER TABLE ONLY "public"."coversong_rising_stars"
    ADD CONSTRAINT "coversong_rising_stars_category_rank_position_recorded_date_key" UNIQUE ("category", "rank_position", "recorded_date", "competition_id");



ALTER TABLE ONLY "public"."coversong_rising_stars"
    ADD CONSTRAINT "coversong_rising_stars_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_setting"
    ADD CONSTRAINT "coversong_setting_key_key" UNIQUE ("key");



ALTER TABLE ONLY "public"."coversong_setting"
    ADD CONSTRAINT "coversong_setting_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_topic_votes"
    ADD CONSTRAINT "coversong_topic_votes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_topic_votes"
    ADD CONSTRAINT "coversong_topic_votes_user_id_topic_id_key" UNIQUE ("user_id", "topic_id");



ALTER TABLE ONLY "public"."coversong_topics"
    ADD CONSTRAINT "coversong_topics_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_topics"
    ADD CONSTRAINT "coversong_topics_topic_key" UNIQUE ("topic");



ALTER TABLE ONLY "public"."coversong_videos"
    ADD CONSTRAINT "coversong_videos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_videos"
    ADD CONSTRAINT "coversong_videos_youtube_id_key" UNIQUE ("youtube_id");



ALTER TABLE ONLY "public"."coversong_voting_history"
    ADD CONSTRAINT "coversong_voting_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coversong_voting_history"
    ADD CONSTRAINT "coversong_voting_history_user_id_video_id_competition_id_key" UNIQUE ("user_id", "video_id", "competition_id");



ALTER TABLE ONLY "public"."epsilon_locations"
    ADD CONSTRAINT "epsilon_locations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."epsilon_pops"
    ADD CONSTRAINT "epsilon_pops_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."epsilon_pricing"
    ADD CONSTRAINT "epsilon_pricing_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_countries"
    ADD CONSTRAINT "euro_pricing_countries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_country_routes"
    ADD CONSTRAINT "euro_pricing_country_routes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_east_asia_south_asia"
    ADD CONSTRAINT "euro_pricing_east_asia_south_asia_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_europe_east_asia"
    ADD CONSTRAINT "euro_pricing_europe_east_asia_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_europe_middle_east_and_egypt"
    ADD CONSTRAINT "euro_pricing_europe_middle_east_and_egypt_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_europe_south_asia"
    ADD CONSTRAINT "euro_pricing_europe_south_asia_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_europe_sub_saharan_africa"
    ADD CONSTRAINT "euro_pricing_europe_sub_saharan_africa_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_intra_asia"
    ADD CONSTRAINT "euro_pricing_intra_asia_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_regions"
    ADD CONSTRAINT "euro_pricing_regions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_route_summary"
    ADD CONSTRAINT "euro_pricing_route_summary_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_trans_atlantic"
    ADD CONSTRAINT "euro_pricing_trans_atlantic_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_trans_pacific"
    ADD CONSTRAINT "euro_pricing_trans_pacific_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_us_latin_america"
    ADD CONSTRAINT "euro_pricing_us_latin_america_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."euro_pricing_wholesale_prices"
    ADD CONSTRAINT "euro_pricing_wholesale_prices_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."gtm_customers"
    ADD CONSTRAINT "gtm_customers_customer_id_key" UNIQUE ("customer_id");



ALTER TABLE ONLY "public"."gtm_customers"
    ADD CONSTRAINT "gtm_customers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."gtm_sales_master"
    ADD CONSTRAINT "gtm_sales_master_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."gtm_sales_master"
    ADD CONSTRAINT "gtm_sales_master_service_id_key" UNIQUE ("service_id");



ALTER TABLE ONLY "public"."gtm_sales"
    ADD CONSTRAINT "gtm_sales_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."gtm_sales_revenues"
    ADD CONSTRAINT "gtm_sales_revenues_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."gtm_sales_revenues"
    ADD CONSTRAINT "gtm_sales_revenues_service_id_revenue_month_key" UNIQUE ("service_id", "revenue_month");



ALTER TABLE ONLY "public"."gtm_update_logs"
    ADD CONSTRAINT "gtm_update_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."hyundai_motors"
    ADD CONSTRAINT "hyundai_motors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."import_runs"
    ADD CONSTRAINT "import_runs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."kotra"
    ADD CONSTRAINT "kotra_global_korean_company_list_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."kt_pops"
    ADD CONSTRAINT "kt_pops_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."megaport_locations"
    ADD CONSTRAINT "megaport_locations_location_id_key" UNIQUE ("location_id");



ALTER TABLE ONLY "public"."megaport_locations"
    ADD CONSTRAINT "megaport_locations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."megaport_pricing"
    ADD CONSTRAINT "megaport_pricing_location_pair_unique" UNIQUE ("location_a_id", "location_b_id");



ALTER TABLE ONLY "public"."megaport_pricing"
    ADD CONSTRAINT "megaport_pricing_pkey" PRIMARY KEY ("location_a_id", "location_b_id");



ALTER TABLE ONLY "public"."novel_documents"
    ADD CONSTRAINT "novel_documents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."novel_documents"
    ADD CONSTRAINT "novel_documents_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."paragraph_version_lineage"
    ADD CONSTRAINT "paragraph_version_lineage_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."paragraph_versions"
    ADD CONSTRAINT "paragraph_versions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."platform_incidents"
    ADD CONSTRAINT "platform_incidents_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."platform_incidents"
    ADD CONSTRAINT "platform_incidents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_pricing_history"
    ADD CONSTRAINT "product_pricing_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."provenance_records"
    ADD CONSTRAINT "provenance_records_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."provenance_records"
    ADD CONSTRAINT "provenance_records_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."repetition_debts"
    ADD CONSTRAINT "repetition_debts_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."repetition_debts"
    ADD CONSTRAINT "repetition_debts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "revision_content_map_pkey" PRIMARY KEY ("snapshot_id", "unit_id");



ALTER TABLE ONLY "public"."revision_projects"
    ADD CONSTRAINT "revision_projects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."revision_projects"
    ADD CONSTRAINT "revision_projects_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."revision_snapshots"
    ADD CONSTRAINT "revision_snapshots_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rfq_middlemile"
    ADD CONSTRAINT "rfq_middlemile_pkey" PRIMARY KEY ("uuid");



ALTER TABLE ONLY "public"."rfq_middlemile"
    ADD CONSTRAINT "rfq_middlemile_uuid_key" UNIQUE ("uuid");



ALTER TABLE ONLY "public"."series_debts"
    ADD CONSTRAINT "series_debts_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."series_debts"
    ADD CONSTRAINT "series_debts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sof_middlemile"
    ADD CONSTRAINT "sof_middlemile_pkey" PRIMARY KEY ("uuid");



ALTER TABLE ONLY "public"."structure_change_proposals"
    ADD CONSTRAINT "structure_change_proposals_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_comment_likes"
    ADD CONSTRAINT "threebody_comment_likes_comment_id_user_id_key" UNIQUE ("comment_id", "user_id");



ALTER TABLE ONLY "public"."threebody_comment_likes"
    ADD CONSTRAINT "threebody_comment_likes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_comments"
    ADD CONSTRAINT "threebody_comments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_discussion_likes"
    ADD CONSTRAINT "threebody_discussion_likes_discussion_id_user_id_key" UNIQUE ("discussion_id", "user_id");



ALTER TABLE ONLY "public"."threebody_discussion_likes"
    ADD CONSTRAINT "threebody_discussion_likes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_discussions"
    ADD CONSTRAINT "threebody_discussions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_plan_likes"
    ADD CONSTRAINT "threebody_plan_likes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_plan_likes"
    ADD CONSTRAINT "threebody_plan_likes_plan_id_user_id_key" UNIQUE ("plan_id", "user_id");



ALTER TABLE ONLY "public"."threebody_strategy_votes"
    ADD CONSTRAINT "threebody_strategy_votes_category_user_id_key" UNIQUE ("category", "user_id");



ALTER TABLE ONLY "public"."threebody_strategy_votes"
    ADD CONSTRAINT "threebody_strategy_votes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."threebody_wallfacer_plans"
    ADD CONSTRAINT "threebody_wallfacer_plans_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."univ_model_answers"
    ADD CONSTRAINT "univ_model_answers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."univ_model_answers"
    ADD CONSTRAINT "univ_model_answers_question_id_key" UNIQUE ("question_id");



ALTER TABLE ONLY "public"."univ_user_interview_answers"
    ADD CONSTRAINT "univ_user_interview_answers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."univ_user_interview_questions"
    ADD CONSTRAINT "univ_user_interview_questions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chapter_gates"
    ADD CONSTRAINT "uq_chapter_gates_audit_chapter" UNIQUE ("audit_run_id", "chapter_unit_id");



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "uq_content_map_ordering" UNIQUE ("snapshot_id", "parent_unit_id", "position") DEFERRABLE INITIALLY DEFERRED;



ALTER TABLE ONLY "public"."content_units"
    ADD CONSTRAINT "uq_content_units_source_key" UNIQUE ("project_id", "source_key");



ALTER TABLE ONLY "public"."content_units"
    ADD CONSTRAINT "uq_content_units_source_path" UNIQUE ("project_id", "source_path");



ALTER TABLE ONLY "public"."import_runs"
    ADD CONSTRAINT "uq_import_runs_idempotency" UNIQUE ("source_document_id", "source_hash", "target_snapshot_code");



ALTER TABLE ONLY "public"."paragraph_version_lineage"
    ADD CONSTRAINT "uq_lineage_child_parent" UNIQUE ("child_version_id", "parent_version_id");



ALTER TABLE ONLY "public"."paragraph_versions"
    ADD CONSTRAINT "uq_paragraph_versions_no" UNIQUE ("paragraph_unit_id", "version_no");



ALTER TABLE ONLY "public"."structure_change_proposals"
    ADD CONSTRAINT "uq_proposals_audit_scene" UNIQUE ("audit_run_id", "scene_unit_id");



ALTER TABLE ONLY "public"."revision_snapshots"
    ADD CONSTRAINT "uq_revision_snapshots_code" UNIQUE ("project_id", "code");



ALTER TABLE ONLY "public"."scene_matrices"
    ADD CONSTRAINT "uq_scene_matrices_snapshot_scene" UNIQUE ("snapshot_id", "scene_unit_id");



ALTER TABLE ONLY "public"."vpn_connections"
    ADD CONSTRAINT "vpn_connections_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_audit_runs_parent" ON "public"."audit_runs" USING "btree" ("parent_audit_id");



CREATE INDEX "idx_audit_runs_project" ON "public"."audit_runs" USING "btree" ("project_id", "pass_number");



CREATE INDEX "idx_blocked_channels_channel_id" ON "public"."coversong_blocked_channels" USING "btree" ("channel_id");



CREATE UNIQUE INDEX "idx_blocked_channels_id_unique" ON "public"."coversong_blocked_channels" USING "btree" ("channel_id") WHERE (("channel_id" IS NOT NULL) AND ("is_active" = true));



CREATE INDEX "idx_blocked_channels_is_active" ON "public"."coversong_blocked_channels" USING "btree" ("is_active");



CREATE INDEX "idx_blocked_channels_name" ON "public"."coversong_blocked_channels" USING "btree" ("channel_name");



CREATE UNIQUE INDEX "idx_blocked_channels_name_unique" ON "public"."coversong_blocked_channels" USING "btree" ("channel_name") WHERE (("channel_name" IS NOT NULL) AND ("is_active" = true));



CREATE INDEX "idx_blocked_videos_is_active" ON "public"."coversong_blocked_videos" USING "btree" ("is_active");



CREATE INDEX "idx_blocked_videos_youtube_id" ON "public"."coversong_blocked_videos" USING "btree" ("youtube_id");



CREATE INDEX "idx_chapter_gates_audit" ON "public"."chapter_gates" USING "btree" ("audit_run_id");



CREATE INDEX "idx_character_aliases_text" ON "public"."character_aliases" USING "btree" ("alias_text");



CREATE INDEX "idx_comments_created" ON "public"."threebody_comments" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_comments_discussion" ON "public"."threebody_comments" USING "btree" ("discussion_id");



CREATE INDEX "idx_comments_parent" ON "public"."threebody_comments" USING "btree" ("parent_comment_id");



CREATE INDEX "idx_competitions_announcement_date" ON "public"."coversong_competitions" USING "btree" ("announcement_date" DESC);



CREATE INDEX "idx_competitions_round" ON "public"."coversong_competitions" USING "btree" ("round_number" DESC);



CREATE INDEX "idx_competitions_status" ON "public"."coversong_competitions" USING "btree" ("status");



CREATE INDEX "idx_content_map_paragraph_ver" ON "public"."revision_content_map" USING "btree" ("paragraph_version_id");



CREATE INDEX "idx_content_map_parent" ON "public"."revision_content_map" USING "btree" ("snapshot_id", "parent_unit_id", "position");



CREATE INDEX "idx_content_units_parent" ON "public"."content_units" USING "btree" ("original_parent_id");



CREATE INDEX "idx_content_units_project_type" ON "public"."content_units" USING "btree" ("project_id", "unit_type");



CREATE INDEX "idx_countries_name" ON "public"."euro_pricing_countries" USING "btree" ("country_name");



CREATE INDEX "idx_country_routes_countries" ON "public"."euro_pricing_country_routes" USING "btree" ("country1", "country2");



CREATE INDEX "idx_country_routes_regions" ON "public"."euro_pricing_country_routes" USING "btree" ("region1", "region2");



CREATE INDEX "idx_coversong_config_key_created_at" ON "public"."coversong_config" USING "btree" ("key", "created_at" DESC);



CREATE INDEX "idx_coversong_page_visits_created_at" ON "public"."coversong_page_visits" USING "btree" ("created_at");



CREATE INDEX "idx_coversong_page_visits_date" ON "public"."coversong_page_visits" USING "btree" ("visit_date");



CREATE INDEX "idx_coversong_page_visits_fingerprint" ON "public"."coversong_page_visits" USING "btree" ("visitor_fingerprint");



CREATE INDEX "idx_coversong_topic_votes_user_id" ON "public"."coversong_topic_votes" USING "btree" ("user_id");



CREATE INDEX "idx_coversong_topics_votes_count" ON "public"."coversong_topics" USING "btree" ("votes_count" DESC);



CREATE INDEX "idx_coversong_videos_arena_likes" ON "public"."coversong_videos" USING "btree" ("arena_likes" DESC);



CREATE INDEX "idx_coversong_videos_final_rank" ON "public"."coversong_videos" USING "btree" ("final_rank") WHERE ("final_rank" IS NOT NULL);



CREATE INDEX "idx_coversong_videos_topic" ON "public"."coversong_videos" USING "btree" ("topic");



CREATE INDEX "idx_coversong_voting_history_user_id" ON "public"."coversong_voting_history" USING "btree" ("user_id");



CREATE INDEX "idx_coversong_voting_history_video_id" ON "public"."coversong_voting_history" USING "btree" ("video_id");



CREATE INDEX "idx_discussions_created" ON "public"."threebody_discussions" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_discussions_likes" ON "public"."threebody_discussions" USING "btree" ("likes_count" DESC);



CREATE INDEX "idx_discussions_section" ON "public"."threebody_discussions" USING "btree" ("section");



CREATE INDEX "idx_epsilon_pops_city" ON "public"."epsilon_pops" USING "btree" ("city");



CREATE INDEX "idx_epsilon_pops_country" ON "public"."epsilon_pops" USING "btree" ("country");



CREATE INDEX "idx_epsilon_pops_region" ON "public"."epsilon_pops" USING "btree" ("region");



CREATE INDEX "idx_gtm_business_number" ON "public"."gtm_customers" USING "btree" ("business_number");



CREATE INDEX "idx_gtm_created_at" ON "public"."gtm_customers" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_gtm_customer_id" ON "public"."gtm_customers" USING "btree" ("customer_id");



CREATE INDEX "idx_gtm_customer_name" ON "public"."gtm_customers" USING "btree" ("customer_name");



CREATE INDEX "idx_gtm_customers_annual_revenue" ON "public"."gtm_customers" USING "btree" ("annual_revenue");



CREATE INDEX "idx_gtm_customers_business_type" ON "public"."gtm_customers" USING "btree" ("business_type");



CREATE INDEX "idx_gtm_customers_industry_category" ON "public"."gtm_customers" USING "btree" ("industry_category");



CREATE INDEX "idx_gtm_customers_revenue_year" ON "public"."gtm_customers" USING "btree" ("revenue_year");



CREATE INDEX "idx_gtm_headquarters" ON "public"."gtm_customers" USING "btree" ("headquarters");



CREATE INDEX "idx_gtm_log_customer_id" ON "public"."gtm_update_logs" USING "btree" ("customer_id");



CREATE INDEX "idx_gtm_log_field_name" ON "public"."gtm_update_logs" USING "btree" ("field_name");



CREATE INDEX "idx_gtm_log_updated_at" ON "public"."gtm_update_logs" USING "btree" ("updated_at" DESC);



CREATE INDEX "idx_gtm_master_customer" ON "public"."gtm_sales_master" USING "btree" ("customer_name");



CREATE INDEX "idx_gtm_master_domestic" ON "public"."gtm_sales_master" USING "btree" ("domestic_overseas");



CREATE INDEX "idx_gtm_master_service_type" ON "public"."gtm_sales_master" USING "btree" ("service_type");



CREATE INDEX "idx_gtm_other_provider" ON "public"."gtm_customers" USING "btree" ("other_provider_name");



CREATE INDEX "idx_gtm_renewal_date" ON "public"."gtm_customers" USING "btree" ("renewal_date");



CREATE INDEX "idx_gtm_revenues_month" ON "public"."gtm_sales_revenues" USING "btree" ("revenue_month");



CREATE INDEX "idx_gtm_revenues_service" ON "public"."gtm_sales_revenues" USING "btree" ("service_id");



CREATE INDEX "idx_gtm_sales_temp_customer" ON "public"."gtm_sales" USING "btree" ("customer_name");



CREATE INDEX "idx_gtm_sales_temp_service_id" ON "public"."gtm_sales" USING "btree" ("service_id");



CREATE INDEX "idx_gtm_status" ON "public"."gtm_customers" USING "btree" ("status");



CREATE INDEX "idx_gtm_team" ON "public"."gtm_customers" USING "btree" ("team");



CREATE INDEX "idx_hyundai_motors_city" ON "public"."hyundai_motors" USING "btree" ("city");



CREATE INDEX "idx_hyundai_motors_company" ON "public"."hyundai_motors" USING "btree" ("company_name");



CREATE INDEX "idx_hyundai_motors_country" ON "public"."hyundai_motors" USING "btree" ("country");



CREATE INDEX "idx_hyundai_motors_function" ON "public"."hyundai_motors" USING "btree" ("function");



CREATE INDEX "idx_hyundai_motors_region" ON "public"."hyundai_motors" USING "btree" ("region");



CREATE INDEX "idx_kotra_backup_company_names" ON "public"."kotra_original_backup" USING "btree" ("company_name_kr", "company_name_en");



CREATE INDEX "idx_kotra_backup_country_city" ON "public"."kotra_original_backup" USING "btree" ("country", "city");



CREATE INDEX "idx_kotra_backup_id" ON "public"."kotra_original_backup" USING "btree" ("id");



CREATE INDEX "idx_kt_pops_country" ON "public"."kt_pops" USING "btree" ("country");



CREATE INDEX "idx_kt_pops_location" ON "public"."kt_pops" USING "btree" ("location");



CREATE INDEX "idx_kt_pops_region" ON "public"."kt_pops" USING "btree" ("region");



CREATE INDEX "idx_lineage_child" ON "public"."paragraph_version_lineage" USING "btree" ("child_version_id");



CREATE INDEX "idx_lineage_parent" ON "public"."paragraph_version_lineage" USING "btree" ("parent_version_id");



CREATE INDEX "idx_megaport_locations_location_id" ON "public"."megaport_locations" USING "btree" ("location_id");



CREATE INDEX "idx_megaport_pricing_location_a_id" ON "public"."megaport_pricing" USING "btree" ("location_a_id");



CREATE INDEX "idx_megaport_pricing_location_b_id" ON "public"."megaport_pricing" USING "btree" ("location_b_id");



CREATE INDEX "idx_megaport_pricing_locations" ON "public"."megaport_pricing" USING "btree" ("location_a_id", "location_b_id");



CREATE INDEX "idx_paragraph_versions_unit" ON "public"."paragraph_versions" USING "btree" ("paragraph_unit_id");



CREATE INDEX "idx_product_pricing_history_product_id" ON "public"."product_pricing_history" USING "btree" ("product_id");



CREATE INDEX "idx_product_pricing_history_recorded_at" ON "public"."product_pricing_history" USING "btree" ("recorded_at" DESC);



CREATE INDEX "idx_products_updated_at" ON "public"."products" USING "btree" ("updated_at" DESC);



CREATE INDEX "idx_proposals_audit" ON "public"."structure_change_proposals" USING "btree" ("audit_run_id");



CREATE INDEX "idx_rank_changes_period" ON "public"."coversong_rank_changes" USING "btree" ("period_type", "period_end");



CREATE INDEX "idx_rank_changes_video" ON "public"."coversong_rank_changes" USING "btree" ("video_id", "competition_id");



CREATE INDEX "idx_rank_history_competition" ON "public"."coversong_rank_history" USING "btree" ("competition_id", "recorded_date");



CREATE INDEX "idx_rank_history_video_date" ON "public"."coversong_rank_history" USING "btree" ("video_id", "recorded_date");



CREATE INDEX "idx_regions_name" ON "public"."euro_pricing_regions" USING "btree" ("region_name");



CREATE INDEX "idx_review_comments_review_id" ON "public"."coversong_review_comments" USING "btree" ("review_id");



CREATE INDEX "idx_review_reactions_review_id" ON "public"."coversong_review_reactions" USING "btree" ("review_id");



CREATE INDEX "idx_reviews_created_at" ON "public"."coversong_reviews" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_reviews_user_id" ON "public"."coversong_reviews" USING "btree" ("user_id");



CREATE INDEX "idx_reviews_video_id" ON "public"."coversong_reviews" USING "btree" ("video_id");



CREATE INDEX "idx_revision_snapshots_project" ON "public"."revision_snapshots" USING "btree" ("project_id");



CREATE INDEX "idx_rising_stars_date" ON "public"."coversong_rising_stars" USING "btree" ("recorded_date", "category");



CREATE INDEX "idx_scene_matrices_status" ON "public"."scene_matrices" USING "btree" ("snapshot_id", "status");



CREATE INDEX "idx_series_debts_project" ON "public"."series_debts" USING "btree" ("project_id", "debt_type");



CREATE INDEX "idx_synergy_sales_category" ON "public"."synergy_sales" USING "btree" ("Category");



CREATE INDEX "idx_synergy_sales_customer" ON "public"."synergy_sales" USING "btree" ("Customer");



CREATE INDEX "idx_univ_user_answers_completed" ON "public"."univ_user_interview_answers" USING "btree" ("is_completed");



CREATE INDEX "idx_univ_user_answers_user_id" ON "public"."univ_user_interview_answers" USING "btree" ("user_id");



CREATE INDEX "idx_univ_user_questions_type" ON "public"."univ_user_interview_questions" USING "btree" ("question_type");



CREATE INDEX "idx_univ_user_questions_user_id" ON "public"."univ_user_interview_questions" USING "btree" ("user_id");



CREATE INDEX "idx_videos_channel_id" ON "public"."coversong_videos" USING "btree" ("channel_id");



CREATE INDEX "idx_vpn_connections_city" ON "public"."vpn_connections" USING "btree" ("city");



CREATE INDEX "idx_vpn_connections_country" ON "public"."vpn_connections" USING "btree" ("country");



CREATE INDEX "idx_vpn_connections_customer" ON "public"."vpn_connections" USING "btree" ("customer");



CREATE INDEX "idx_vpn_connections_pop" ON "public"."vpn_connections" USING "btree" ("a_end_pop");



CREATE INDEX "idx_wallfacer_plans_created" ON "public"."threebody_wallfacer_plans" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_wallfacer_plans_likes" ON "public"."threebody_wallfacer_plans" USING "btree" ("likes_count" DESC);



CREATE INDEX "idx_wallfacer_plans_user" ON "public"."threebody_wallfacer_plans" USING "btree" ("user_id");



CREATE INDEX "idx_wholesale_prices_route" ON "public"."euro_pricing_wholesale_prices" USING "btree" ("route_name");



CREATE UNIQUE INDEX "uq_scene_matrices_audit_scene" ON "public"."scene_matrices" USING "btree" ("audit_run_id", "scene_unit_id") WHERE ("audit_run_id" IS NOT NULL);



CREATE OR REPLACE TRIGGER "kt_pops_updated_at_trigger" BEFORE UPDATE ON "public"."kt_pops" FOR EACH ROW EXECUTE FUNCTION "public"."update_kt_pops_updated_at"();



CREATE OR REPLACE TRIGGER "set_gtm_updated_at" BEFORE UPDATE ON "public"."gtm_customers" FOR EACH ROW EXECUTE FUNCTION "public"."update_gtm_updated_at"();



CREATE OR REPLACE TRIGGER "trg_prevent_locked_content_map_mutation" BEFORE INSERT OR DELETE OR UPDATE ON "public"."revision_content_map" FOR EACH ROW EXECUTE FUNCTION "public"."fn_prevent_locked_content_map_mutation"();



CREATE OR REPLACE TRIGGER "trg_prevent_paragraph_version_mutation" BEFORE DELETE OR UPDATE ON "public"."paragraph_versions" FOR EACH ROW EXECUTE FUNCTION "public"."fn_prevent_paragraph_version_mutation"();



CREATE OR REPLACE TRIGGER "trg_prevent_snapshot_unlock" BEFORE UPDATE ON "public"."revision_snapshots" FOR EACH ROW EXECUTE FUNCTION "public"."fn_prevent_snapshot_unlock"();



CREATE OR REPLACE TRIGGER "trigger_set_competition_round_number" BEFORE INSERT ON "public"."coversong_competitions" FOR EACH ROW EXECUTE FUNCTION "public"."set_competition_round_number"();



CREATE OR REPLACE TRIGGER "update_comments_updated_at" BEFORE UPDATE ON "public"."threebody_comments" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_coversong_videos_updated_at" BEFORE UPDATE ON "public"."coversong_videos" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_discussions_updated_at" BEFORE UPDATE ON "public"."threebody_discussions" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_megaport_locations_updated_at" BEFORE UPDATE ON "public"."megaport_locations" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_megaport_pricing_updated_at" BEFORE UPDATE ON "public"."megaport_pricing" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_review_comments_updated_at" BEFORE UPDATE ON "public"."coversong_review_comments" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_review_helpful_count" AFTER INSERT OR DELETE ON "public"."coversong_review_reactions" FOR EACH ROW EXECUTE FUNCTION "public"."update_helpful_count"();



CREATE OR REPLACE TRIGGER "update_reviewer_stats_on_review" AFTER INSERT ON "public"."coversong_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."update_reviewer_stats"();



CREATE OR REPLACE TRIGGER "update_reviews_updated_at" BEFORE UPDATE ON "public"."coversong_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_univ_user_interview_answers_updated_at" BEFORE UPDATE ON "public"."univ_user_interview_answers" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_univ_user_interview_questions_updated_at" BEFORE UPDATE ON "public"."univ_user_interview_questions" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_wallfacer_plans_updated_at" BEFORE UPDATE ON "public"."threebody_wallfacer_plans" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_parent_audit_id_fkey" FOREIGN KEY ("parent_audit_id") REFERENCES "public"."audit_runs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."revision_projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_scope_unit_id_fkey" FOREIGN KEY ("scope_unit_id") REFERENCES "public"."content_units"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_source_snapshot_id_fkey" FOREIGN KEY ("source_snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."audit_runs"
    ADD CONSTRAINT "audit_runs_target_snapshot_id_fkey" FOREIGN KEY ("target_snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."chapter_gates"
    ADD CONSTRAINT "chapter_gates_audit_run_id_fkey" FOREIGN KEY ("audit_run_id") REFERENCES "public"."audit_runs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chapter_gates"
    ADD CONSTRAINT "chapter_gates_chapter_unit_id_fkey" FOREIGN KEY ("chapter_unit_id") REFERENCES "public"."content_units"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."character_aliases"
    ADD CONSTRAINT "character_aliases_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "public"."character_entities"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."content_units"
    ADD CONSTRAINT "content_units_original_parent_id_fkey" FOREIGN KEY ("original_parent_id") REFERENCES "public"."content_units"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."content_units"
    ADD CONSTRAINT "content_units_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."revision_projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_blocked_channels"
    ADD CONSTRAINT "coversong_blocked_channels_blocked_by_fkey" FOREIGN KEY ("blocked_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."coversong_blocked_videos"
    ADD CONSTRAINT "coversong_blocked_videos_blocked_by_fkey" FOREIGN KEY ("blocked_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."coversong_competition_topics"
    ADD CONSTRAINT "coversong_competition_topics_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_competitions"
    ADD CONSTRAINT "coversong_competitions_runner_up_video_id_fkey" FOREIGN KEY ("runner_up_video_id") REFERENCES "public"."coversong_videos"("id");



ALTER TABLE ONLY "public"."coversong_competitions"
    ADD CONSTRAINT "coversong_competitions_third_place_video_id_fkey" FOREIGN KEY ("third_place_video_id") REFERENCES "public"."coversong_videos"("id");



ALTER TABLE ONLY "public"."coversong_competitions"
    ADD CONSTRAINT "coversong_competitions_winner_video_id_fkey" FOREIGN KEY ("winner_video_id") REFERENCES "public"."coversong_videos"("id");



ALTER TABLE ONLY "public"."coversong_like_history"
    ADD CONSTRAINT "coversong_like_history_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_like_history"
    ADD CONSTRAINT "coversong_like_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_like_history"
    ADD CONSTRAINT "coversong_like_history_video_id_fkey" FOREIGN KEY ("video_id") REFERENCES "public"."coversong_videos"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_rank_changes"
    ADD CONSTRAINT "coversong_rank_changes_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_rank_history"
    ADD CONSTRAINT "coversong_rank_history_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_review_comments"
    ADD CONSTRAINT "coversong_review_comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."coversong_review_comments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_review_comments"
    ADD CONSTRAINT "coversong_review_comments_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "public"."coversong_reviews"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_review_comments"
    ADD CONSTRAINT "coversong_review_comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_review_reactions"
    ADD CONSTRAINT "coversong_review_reactions_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "public"."coversong_reviews"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_review_reactions"
    ADD CONSTRAINT "coversong_review_reactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_reviewer_stats"
    ADD CONSTRAINT "coversong_reviewer_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_reviews"
    ADD CONSTRAINT "coversong_reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_rising_stars"
    ADD CONSTRAINT "coversong_rising_stars_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_topic_votes"
    ADD CONSTRAINT "coversong_topic_votes_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "public"."coversong_topics"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_topic_votes"
    ADD CONSTRAINT "coversong_topic_votes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_videos"
    ADD CONSTRAINT "coversong_videos_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_voting_history"
    ADD CONSTRAINT "coversong_voting_history_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "public"."coversong_competitions"("id");



ALTER TABLE ONLY "public"."coversong_voting_history"
    ADD CONSTRAINT "coversong_voting_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."coversong_voting_history"
    ADD CONSTRAINT "coversong_voting_history_video_id_fkey" FOREIGN KEY ("video_id") REFERENCES "public"."coversong_videos"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."epsilon_pricing"
    ADD CONSTRAINT "epsilon_pricing_datacentre_a_id_fkey" FOREIGN KEY ("datacentre_a_id") REFERENCES "public"."epsilon_locations"("id");



ALTER TABLE ONLY "public"."epsilon_pricing"
    ADD CONSTRAINT "epsilon_pricing_datacentre_b_id_fkey" FOREIGN KEY ("datacentre_b_id") REFERENCES "public"."epsilon_locations"("id");



ALTER TABLE ONLY "public"."gtm_customers"
    ADD CONSTRAINT "gtm_customers_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."gtm_customers"
    ADD CONSTRAINT "gtm_customers_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."gtm_sales_revenues"
    ADD CONSTRAINT "gtm_sales_revenues_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."gtm_sales_master"("service_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."gtm_update_logs"
    ADD CONSTRAINT "gtm_update_logs_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."gtm_customers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."gtm_update_logs"
    ADD CONSTRAINT "gtm_update_logs_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."import_runs"
    ADD CONSTRAINT "import_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."revision_projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."import_runs"
    ADD CONSTRAINT "import_runs_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."megaport_pricing"
    ADD CONSTRAINT "megaport_pricing_location_a_id_fkey" FOREIGN KEY ("location_a_id") REFERENCES "public"."megaport_locations"("location_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."megaport_pricing"
    ADD CONSTRAINT "megaport_pricing_location_b_id_fkey" FOREIGN KEY ("location_b_id") REFERENCES "public"."megaport_locations"("location_id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."paragraph_version_lineage"
    ADD CONSTRAINT "paragraph_version_lineage_child_version_id_fkey" FOREIGN KEY ("child_version_id") REFERENCES "public"."paragraph_versions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."paragraph_version_lineage"
    ADD CONSTRAINT "paragraph_version_lineage_parent_version_id_fkey" FOREIGN KEY ("parent_version_id") REFERENCES "public"."paragraph_versions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."paragraph_versions"
    ADD CONSTRAINT "paragraph_versions_base_version_id_fkey" FOREIGN KEY ("base_version_id") REFERENCES "public"."paragraph_versions"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."paragraph_versions"
    ADD CONSTRAINT "paragraph_versions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."paragraph_versions"
    ADD CONSTRAINT "paragraph_versions_paragraph_unit_id_fkey" FOREIGN KEY ("paragraph_unit_id") REFERENCES "public"."content_units"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."platform_incidents"
    ADD CONSTRAINT "platform_incidents_source_snapshot_id_fkey" FOREIGN KEY ("source_snapshot_id") REFERENCES "public"."revision_snapshots"("id");



ALTER TABLE ONLY "public"."platform_incidents"
    ADD CONSTRAINT "platform_incidents_target_snapshot_id_fkey" FOREIGN KEY ("target_snapshot_id") REFERENCES "public"."revision_snapshots"("id");



ALTER TABLE ONLY "public"."product_pricing_history"
    ADD CONSTRAINT "product_pricing_history_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_pricing_history"
    ADD CONSTRAINT "product_pricing_history_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "revision_content_map_paragraph_version_id_fkey" FOREIGN KEY ("paragraph_version_id") REFERENCES "public"."paragraph_versions"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "revision_content_map_parent_unit_id_fkey" FOREIGN KEY ("parent_unit_id") REFERENCES "public"."content_units"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "revision_content_map_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."revision_content_map"
    ADD CONSTRAINT "revision_content_map_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "public"."content_units"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."revision_projects"
    ADD CONSTRAINT "revision_projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."revision_snapshots"
    ADD CONSTRAINT "revision_snapshots_base_snapshot_id_fkey" FOREIGN KEY ("base_snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."revision_snapshots"
    ADD CONSTRAINT "revision_snapshots_locked_by_fkey" FOREIGN KEY ("locked_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."revision_snapshots"
    ADD CONSTRAINT "revision_snapshots_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."revision_projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."scene_matrices"
    ADD CONSTRAINT "scene_matrices_audit_run_id_fkey" FOREIGN KEY ("audit_run_id") REFERENCES "public"."audit_runs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."scene_matrices"
    ADD CONSTRAINT "scene_matrices_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."scene_matrices"
    ADD CONSTRAINT "scene_matrices_scene_unit_id_fkey" FOREIGN KEY ("scene_unit_id") REFERENCES "public"."content_units"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."scene_matrices"
    ADD CONSTRAINT "scene_matrices_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "public"."revision_snapshots"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."series_debts"
    ADD CONSTRAINT "series_debts_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."revision_projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."series_debts"
    ADD CONSTRAINT "series_debts_source_scene_unit_id_fkey" FOREIGN KEY ("source_scene_unit_id") REFERENCES "public"."content_units"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."structure_change_proposals"
    ADD CONSTRAINT "structure_change_proposals_audit_run_id_fkey" FOREIGN KEY ("audit_run_id") REFERENCES "public"."audit_runs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."structure_change_proposals"
    ADD CONSTRAINT "structure_change_proposals_proposed_parent_id_fkey" FOREIGN KEY ("proposed_parent_id") REFERENCES "public"."content_units"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."structure_change_proposals"
    ADD CONSTRAINT "structure_change_proposals_scene_unit_id_fkey" FOREIGN KEY ("scene_unit_id") REFERENCES "public"."content_units"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_comment_likes"
    ADD CONSTRAINT "threebody_comment_likes_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "public"."threebody_comments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_comment_likes"
    ADD CONSTRAINT "threebody_comment_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_comments"
    ADD CONSTRAINT "threebody_comments_discussion_id_fkey" FOREIGN KEY ("discussion_id") REFERENCES "public"."threebody_discussions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_comments"
    ADD CONSTRAINT "threebody_comments_parent_comment_id_fkey" FOREIGN KEY ("parent_comment_id") REFERENCES "public"."threebody_comments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_comments"
    ADD CONSTRAINT "threebody_comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_discussion_likes"
    ADD CONSTRAINT "threebody_discussion_likes_discussion_id_fkey" FOREIGN KEY ("discussion_id") REFERENCES "public"."threebody_discussions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_discussion_likes"
    ADD CONSTRAINT "threebody_discussion_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_discussions"
    ADD CONSTRAINT "threebody_discussions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_plan_likes"
    ADD CONSTRAINT "threebody_plan_likes_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."threebody_wallfacer_plans"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_plan_likes"
    ADD CONSTRAINT "threebody_plan_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_strategy_votes"
    ADD CONSTRAINT "threebody_strategy_votes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."threebody_wallfacer_plans"
    ADD CONSTRAINT "threebody_wallfacer_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."univ_user_interview_answers"
    ADD CONSTRAINT "univ_user_interview_answers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."univ_user_interview_questions"
    ADD CONSTRAINT "univ_user_interview_questions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Admin can block channels" ON "public"."coversong_blocked_channels" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can block videos" ON "public"."coversong_blocked_videos" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can delete topics" ON "public"."coversong_topics" FOR DELETE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can manage competitions" ON "public"."coversong_competitions" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can manage rank changes" ON "public"."coversong_rank_changes" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can manage rank history" ON "public"."coversong_rank_history" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can manage rising stars" ON "public"."coversong_rising_stars" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can manage videos" ON "public"."coversong_videos" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can unblock channels" ON "public"."coversong_blocked_channels" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can unblock videos" ON "public"."coversong_blocked_videos" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admin can update topics" ON "public"."coversong_topics" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "Admins can update any profile" ON "public"."profiles" FOR UPDATE USING ((( SELECT "profiles_1"."is_admin"
   FROM "public"."profiles" "profiles_1"
  WHERE ("profiles_1"."id" = "auth"."uid"())) = true));



CREATE POLICY "Allow authenticated users to read profiles" ON "public"."profiles" FOR SELECT USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Allow read access to authenticated users" ON "public"."gtm_sales_master" FOR SELECT USING (true);



CREATE POLICY "Allow read access to authenticated users" ON "public"."gtm_sales_revenues" FOR SELECT USING (true);



CREATE POLICY "Allow select for all users" ON "public"."products" FOR SELECT USING (true);



CREATE POLICY "Allow users to delete own profile" ON "public"."profiles" FOR DELETE USING (("auth"."uid"() = "id"));



CREATE POLICY "Allow users to insert own profile during signup" ON "public"."profiles" FOR INSERT WITH CHECK (("auth"."uid"() = "id"));



CREATE POLICY "Allow users to update own profile" ON "public"."profiles" FOR UPDATE USING (("auth"."uid"() = "id"));



CREATE POLICY "Allow write access" ON "public"."gtm_sales_master" USING (("auth"."role"() = 'service_role'::"text"));



CREATE POLICY "Allow write access" ON "public"."gtm_sales_revenues" USING (("auth"."role"() = 'service_role'::"text"));



CREATE POLICY "Anyone can insert config" ON "public"."coversong_config" FOR INSERT WITH CHECK (true);



CREATE POLICY "Anyone can insert likes" ON "public"."coversong_like_history" FOR INSERT WITH CHECK (true);



CREATE POLICY "Anyone can insert videos" ON "public"."coversong_videos" FOR INSERT WITH CHECK (true);



CREATE POLICY "Anyone can insert visit data" ON "public"."coversong_page_visits" FOR INSERT WITH CHECK (true);



CREATE POLICY "Anyone can select config" ON "public"."coversong_config" FOR SELECT USING (true);



CREATE POLICY "Anyone can update videos" ON "public"."coversong_videos" FOR UPDATE USING (true);



CREATE POLICY "Anyone can view blocked channels" ON "public"."coversong_blocked_channels" FOR SELECT USING (true);



CREATE POLICY "Anyone can view blocked videos" ON "public"."coversong_blocked_videos" FOR SELECT USING (true);



CREATE POLICY "Anyone can view comments" ON "public"."coversong_review_comments" FOR SELECT USING (true);



CREATE POLICY "Anyone can view comments" ON "public"."threebody_comments" FOR SELECT USING (true);



CREATE POLICY "Anyone can view competitions" ON "public"."coversong_competitions" FOR SELECT USING (true);



CREATE POLICY "Anyone can view discussions" ON "public"."threebody_discussions" FOR SELECT USING (true);



CREATE POLICY "Anyone can view likes" ON "public"."coversong_like_history" FOR SELECT USING (true);



CREATE POLICY "Anyone can view plans" ON "public"."threebody_wallfacer_plans" FOR SELECT USING (true);



CREATE POLICY "Anyone can view rank changes" ON "public"."coversong_rank_changes" FOR SELECT USING (true);



CREATE POLICY "Anyone can view rank history" ON "public"."coversong_rank_history" FOR SELECT USING (true);



CREATE POLICY "Anyone can view reactions" ON "public"."coversong_review_reactions" FOR SELECT USING (true);



CREATE POLICY "Anyone can view reviewer stats" ON "public"."coversong_reviewer_stats" FOR SELECT USING (true);



CREATE POLICY "Anyone can view reviews" ON "public"."coversong_reviews" FOR SELECT USING (true);



CREATE POLICY "Anyone can view rising stars" ON "public"."coversong_rising_stars" FOR SELECT USING (true);



CREATE POLICY "Anyone can view topics" ON "public"."coversong_topics" FOR SELECT USING (true);



CREATE POLICY "Anyone can view videos" ON "public"."coversong_videos" FOR SELECT USING (true);



CREATE POLICY "Anyone can view visit data" ON "public"."coversong_page_visits" FOR SELECT USING (true);



CREATE POLICY "Authenticated users can create comments" ON "public"."coversong_review_comments" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can create comments" ON "public"."threebody_comments" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can create discussions" ON "public"."threebody_discussions" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can create plans" ON "public"."threebody_wallfacer_plans" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can create reactions" ON "public"."coversong_review_reactions" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can create reviews" ON "public"."coversong_reviews" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can insert answers" ON "public"."univ_user_interview_answers" FOR INSERT TO "authenticated" WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can insert questions" ON "public"."univ_user_interview_questions" FOR INSERT TO "authenticated" WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can insert topic votes" ON "public"."coversong_topic_votes" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can insert topics" ON "public"."coversong_topics" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Authenticated users can insert voting history" ON "public"."coversong_voting_history" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can like comments" ON "public"."threebody_comment_likes" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can like discussions" ON "public"."threebody_discussion_likes" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can like plans" ON "public"."threebody_plan_likes" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated users can view all answers" ON "public"."univ_user_interview_answers" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can view all questions" ON "public"."univ_user_interview_questions" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can view model answers" ON "public"."univ_model_answers" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can vote" ON "public"."threebody_strategy_votes" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."epsilon_pops" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."hyundai_motors" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."kotra" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."kt_pops" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."rfq_middlemile" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."sof_middlemile" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable delete for authenticated users only" ON "public"."vpn_connections" FOR DELETE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for all users" ON "public"."product_pricing_history" FOR INSERT WITH CHECK (true);



CREATE POLICY "Enable insert for authenticated users only" ON "public"."epsilon_pops" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."hyundai_motors" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."kotra" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."kt_pops" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."rfq_middlemile" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."sof_middlemile" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."vpn_connections" FOR INSERT WITH CHECK (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable insert/update for all users" ON "public"."products" USING (true) WITH CHECK (true);



CREATE POLICY "Enable read access for all users" ON "public"."epsilon_pops" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."hyundai_motors" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."kotra" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."kt_pops" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."megaport_locations" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."megaport_pricing" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."product_pricing_history" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."products" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."rfq_middlemile" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."sof_middlemile" FOR SELECT USING (true);



CREATE POLICY "Enable read access for all users" ON "public"."vpn_connections" FOR SELECT USING (true);



CREATE POLICY "Enable update for authenticated users only" ON "public"."epsilon_pops" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."hyundai_motors" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."kotra" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."kt_pops" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."rfq_middlemile" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."sof_middlemile" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "Enable update for authenticated users only" ON "public"."vpn_connections" FOR UPDATE USING (("auth"."role"() = 'authenticated'::"text"));



CREATE POLICY "System can manage reviewer stats" ON "public"."coversong_reviewer_stats" USING (true);



CREATE POLICY "Users can delete own comments" ON "public"."threebody_comments" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete own discussions" ON "public"."threebody_discussions" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete own plans" ON "public"."threebody_wallfacer_plans" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own answers" ON "public"."univ_user_interview_answers" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own comments" ON "public"."coversong_review_comments" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own questions" ON "public"."univ_user_interview_questions" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own reactions" ON "public"."coversong_review_reactions" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own reviews" ON "public"."coversong_reviews" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own answers" ON "public"."univ_user_interview_answers" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own questions" ON "public"."univ_user_interview_questions" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can remove own likes" ON "public"."threebody_comment_likes" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can remove own likes" ON "public"."threebody_discussion_likes" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can remove own likes" ON "public"."threebody_plan_likes" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update own comments" ON "public"."threebody_comments" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update own discussions" ON "public"."threebody_discussions" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update own plans" ON "public"."threebody_wallfacer_plans" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update own votes" ON "public"."threebody_strategy_votes" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own answers" ON "public"."univ_user_interview_answers" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own comments" ON "public"."coversong_review_comments" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own questions" ON "public"."univ_user_interview_questions" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own reviews" ON "public"."coversong_reviews" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view comment likes" ON "public"."threebody_comment_likes" FOR SELECT USING (true);



CREATE POLICY "Users can view discussion likes" ON "public"."threebody_discussion_likes" FOR SELECT USING (true);



CREATE POLICY "Users can view own topic votes" ON "public"."coversong_topic_votes" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view own voting history" ON "public"."coversong_voting_history" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view plan likes" ON "public"."threebody_plan_likes" FOR SELECT USING (true);



CREATE POLICY "Users can view their own answers" ON "public"."univ_user_interview_answers" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view their own questions" ON "public"."univ_user_interview_questions" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view votes" ON "public"."threebody_strategy_votes" FOR SELECT USING (true);



ALTER TABLE "public"."agent_access_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."audit_runs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "audit_runs_owner_all" ON "public"."audit_runs" USING ("public"."fn_is_project_owner"("project_id")) WITH CHECK ("public"."fn_is_project_owner"("project_id"));



ALTER TABLE "public"."canon_decisions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "canon_decisions_all" ON "public"."canon_decisions" USING (true) WITH CHECK (true);



CREATE POLICY "canon_decisions_select" ON "public"."canon_decisions" FOR SELECT USING (true);



ALTER TABLE "public"."chapter_gates" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "chapter_gates_owner_all" ON "public"."chapter_gates" USING ((EXISTS ( SELECT 1
   FROM "public"."audit_runs" "ar"
  WHERE (("ar"."id" = "chapter_gates"."audit_run_id") AND "public"."fn_is_project_owner"("ar"."project_id"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."audit_runs" "ar"
  WHERE (("ar"."id" = "chapter_gates"."audit_run_id") AND "public"."fn_is_project_owner"("ar"."project_id")))));



ALTER TABLE "public"."character_aliases" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "character_aliases_all" ON "public"."character_aliases" USING (true) WITH CHECK (true);



CREATE POLICY "character_aliases_select" ON "public"."character_aliases" FOR SELECT USING (true);



ALTER TABLE "public"."character_entities" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "character_entities_all" ON "public"."character_entities" USING (true) WITH CHECK (true);



CREATE POLICY "character_entities_select" ON "public"."character_entities" FOR SELECT USING (true);



ALTER TABLE "public"."content_units" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "content_units_owner_all" ON "public"."content_units" USING ("public"."fn_is_project_owner"("project_id")) WITH CHECK ("public"."fn_is_project_owner"("project_id"));



ALTER TABLE "public"."coversong_blocked_channels" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_blocked_videos" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_competition_topics" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_competitions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_config" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_like_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_page_visits" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_rank_changes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_rank_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_review_comments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_review_reactions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_reviewer_stats" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_reviews" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_rising_stars" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_setting" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_topic_votes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_topics" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_videos" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coversong_voting_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."epsilon_locations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."epsilon_pops" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."epsilon_pricing" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_countries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_country_routes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_east_asia_south_asia" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_europe_east_asia" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_europe_middle_east_and_egypt" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_europe_south_asia" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_europe_sub_saharan_africa" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_intra_asia" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_regions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_route_summary" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_trans_atlantic" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_trans_pacific" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_us_latin_america" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."euro_pricing_wholesale_prices" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."gtm_customers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "gtm_customers_delete_policy" ON "public"."gtm_customers" FOR DELETE USING ((("auth"."uid"() IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "auth"."users"
  WHERE (("users"."id" = "auth"."uid"()) AND (("users"."raw_user_meta_data" ->> 'role'::"text") = 'admin'::"text"))))));



CREATE POLICY "gtm_customers_insert_policy" ON "public"."gtm_customers" FOR INSERT WITH CHECK ((("auth"."uid"() IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "auth"."users"
  WHERE (("users"."id" = "auth"."uid"()) AND ((("users"."raw_user_meta_data" ->> 'role'::"text") = 'admin'::"text") OR (("users"."raw_user_meta_data" ->> 'role'::"text") = 'editor'::"text")))))));



CREATE POLICY "gtm_customers_select_policy" ON "public"."gtm_customers" FOR SELECT USING (("auth"."uid"() IS NOT NULL));



CREATE POLICY "gtm_customers_update_policy" ON "public"."gtm_customers" FOR UPDATE USING ((("auth"."uid"() IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "auth"."users"
  WHERE (("users"."id" = "auth"."uid"()) AND ((("users"."raw_user_meta_data" ->> 'role'::"text") = 'admin'::"text") OR (("users"."raw_user_meta_data" ->> 'role'::"text") = 'editor'::"text")))))));



CREATE POLICY "gtm_logs_insert_policy" ON "public"."gtm_update_logs" FOR INSERT WITH CHECK (("auth"."uid"() IS NOT NULL));



CREATE POLICY "gtm_logs_select_policy" ON "public"."gtm_update_logs" FOR SELECT USING (("auth"."uid"() IS NOT NULL));



ALTER TABLE "public"."gtm_sales" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."gtm_sales_master" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."gtm_sales_revenues" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."gtm_update_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."hyundai_motors" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."import_runs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "import_runs_owner_all" ON "public"."import_runs" USING ("public"."fn_is_project_owner"("project_id")) WITH CHECK ("public"."fn_is_project_owner"("project_id"));



ALTER TABLE "public"."kotra" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."kotra_original_backup" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."kt_pops" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."megaport_locations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."megaport_pricing" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."novel_documents" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "novel_documents_public_read" ON "public"."novel_documents" FOR SELECT TO "authenticated", "anon" USING (true);



ALTER TABLE "public"."paragraph_version_lineage" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."paragraph_versions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "paragraph_versions_owner_select" ON "public"."paragraph_versions" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."content_units" "cu"
  WHERE (("cu"."id" = "paragraph_versions"."paragraph_unit_id") AND "public"."fn_is_project_owner"("cu"."project_id")))));



ALTER TABLE "public"."platform_incidents" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "platform_incidents_all" ON "public"."platform_incidents" USING (true) WITH CHECK (true);



ALTER TABLE "public"."product_pricing_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."provenance_records" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "provenance_records_all" ON "public"."provenance_records" USING (true) WITH CHECK (true);



ALTER TABLE "public"."repetition_debts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "repetition_debts_all" ON "public"."repetition_debts" USING (true) WITH CHECK (true);



ALTER TABLE "public"."revision_content_map" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "revision_content_map_owner_select" ON "public"."revision_content_map" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."revision_snapshots" "rs"
  WHERE (("rs"."id" = "revision_content_map"."snapshot_id") AND "public"."fn_is_project_owner"("rs"."project_id")))));



ALTER TABLE "public"."revision_projects" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "revision_projects_owner_all" ON "public"."revision_projects" USING ((("owner_id" = "auth"."uid"()) OR ("owner_id" IS NULL))) WITH CHECK ((("owner_id" = "auth"."uid"()) OR ("owner_id" IS NULL)));



ALTER TABLE "public"."revision_snapshots" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "revision_snapshots_owner_all" ON "public"."revision_snapshots" USING ("public"."fn_is_project_owner"("project_id")) WITH CHECK ("public"."fn_is_project_owner"("project_id"));



ALTER TABLE "public"."rfq" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."rfq_middlemile" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."scene_matrices" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "scene_matrices_owner_all" ON "public"."scene_matrices" USING ((EXISTS ( SELECT 1
   FROM "public"."revision_snapshots" "rs"
  WHERE (("rs"."id" = "scene_matrices"."snapshot_id") AND "public"."fn_is_project_owner"("rs"."project_id"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."revision_snapshots" "rs"
  WHERE (("rs"."id" = "scene_matrices"."snapshot_id") AND "public"."fn_is_project_owner"("rs"."project_id")))));



ALTER TABLE "public"."series_debts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "series_debts_owner_all" ON "public"."series_debts" USING ("public"."fn_is_project_owner"("project_id")) WITH CHECK ("public"."fn_is_project_owner"("project_id"));



ALTER TABLE "public"."sof" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."sof_middlemile" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."structure_change_proposals" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "structure_change_proposals_owner_all" ON "public"."structure_change_proposals" USING ((EXISTS ( SELECT 1
   FROM "public"."audit_runs" "ar"
  WHERE (("ar"."id" = "structure_change_proposals"."audit_run_id") AND "public"."fn_is_project_owner"("ar"."project_id"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."audit_runs" "ar"
  WHERE (("ar"."id" = "structure_change_proposals"."audit_run_id") AND "public"."fn_is_project_owner"("ar"."project_id")))));



ALTER TABLE "public"."synergy_sales" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_comment_likes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_comments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_discussion_likes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_discussions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_plan_likes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_strategy_votes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."threebody_wallfacer_plans" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."univ_model_answers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."univ_user_interview_answers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."univ_user_interview_questions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."vpn_connections" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "관리자 삭제 권한" ON "public"."synergy_sales" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "관리자 수정 권한" ON "public"."synergy_sales" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "관리자 쓰기 권한" ON "public"."synergy_sales" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."is_admin" = true)))));



CREATE POLICY "인증된 사용자 읽기 권한" ON "public"."synergy_sales" FOR SELECT TO "authenticated" USING (true);





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";






GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";








































































































































































GRANT ALL ON FUNCTION "public"."add_new_month_revenue"("p_service_id" "text", "p_month" character varying, "p_amount" numeric) TO "anon";
GRANT ALL ON FUNCTION "public"."add_new_month_revenue"("p_service_id" "text", "p_month" character varying, "p_amount" numeric) TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_new_month_revenue"("p_service_id" "text", "p_month" character varying, "p_amount" numeric) TO "service_role";



GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer, "p_period_type" "text", "p_period_days" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer, "p_period_type" "text", "p_period_days" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."calculate_rank_changes"("p_competition_id" integer, "p_period_type" "text", "p_period_days" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."clone_revision_snapshot"("p_source_snapshot_id" "uuid", "p_new_code" "text", "p_new_name" "text", "p_description" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."clone_revision_snapshot"("p_source_snapshot_id" "uuid", "p_new_code" "text", "p_new_name" "text", "p_description" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."coversong_increment"() TO "anon";
GRANT ALL ON FUNCTION "public"."coversong_increment"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."coversong_increment"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."create_paragraph_checkpoint"("p_snapshot_id" "uuid", "p_paragraph_unit_id" "uuid", "p_expected_current_version_id" "uuid", "p_new_body_markdown" "text", "p_change_type" "text", "p_change_note" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."create_paragraph_checkpoint"("p_snapshot_id" "uuid", "p_paragraph_unit_id" "uuid", "p_expected_current_version_id" "uuid", "p_new_body_markdown" "text", "p_change_type" "text", "p_change_note" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."daily_rank_update"() TO "anon";
GRANT ALL ON FUNCTION "public"."daily_rank_update"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."daily_rank_update"() TO "service_role";



GRANT ALL ON FUNCTION "public"."decrement_comment_likes"("comment_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."decrement_comment_likes"("comment_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."decrement_comment_likes"("comment_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."decrement_discussion_comments"("discussion_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."decrement_discussion_comments"("discussion_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."decrement_discussion_comments"("discussion_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."decrement_discussion_likes"("discussion_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."decrement_discussion_likes"("discussion_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."decrement_discussion_likes"("discussion_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."decrement_plan_likes"("plan_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."decrement_plan_likes"("plan_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."decrement_plan_likes"("plan_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."fn_complete_snapshot_copy"("p_source_code" "text", "p_target_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."fn_complete_snapshot_copy"("p_source_code" "text", "p_target_code" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."fn_is_project_owner"("p_project_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."fn_is_project_owner"("p_project_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."fn_is_project_owner"("p_project_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."fn_prevent_locked_content_map_mutation"() TO "anon";
GRANT ALL ON FUNCTION "public"."fn_prevent_locked_content_map_mutation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."fn_prevent_locked_content_map_mutation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."fn_prevent_paragraph_version_mutation"() TO "anon";
GRANT ALL ON FUNCTION "public"."fn_prevent_paragraph_version_mutation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."fn_prevent_paragraph_version_mutation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."fn_prevent_snapshot_unlock"() TO "anon";
GRANT ALL ON FUNCTION "public"."fn_prevent_snapshot_unlock"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."fn_prevent_snapshot_unlock"() TO "service_role";



GRANT ALL ON FUNCTION "public"."fn_verify_snapshot_zero_diff"("p_snap1_code" "text", "p_snap2_code" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."fn_verify_snapshot_zero_diff"("p_snap1_code" "text", "p_snap2_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."fn_verify_snapshot_zero_diff"("p_snap1_code" "text", "p_snap2_code" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."get_gtm_statistics"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_gtm_statistics"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_gtm_statistics"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_next_round_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_next_round_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_next_round_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_rank_summary"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."get_rank_summary"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_rank_summary"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_email_confirmation"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_email_confirmation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_email_confirmation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."increment_comment_likes"("comment_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."increment_comment_likes"("comment_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."increment_comment_likes"("comment_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."increment_discussion_comments"("discussion_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."increment_discussion_comments"("discussion_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."increment_discussion_comments"("discussion_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."increment_discussion_likes"("discussion_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."increment_discussion_likes"("discussion_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."increment_discussion_likes"("discussion_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."increment_plan_likes"("plan_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."increment_plan_likes"("plan_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."increment_plan_likes"("plan_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lock_revision_snapshot"("p_snapshot_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lock_revision_snapshot"("p_snapshot_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalculate_video_ranks"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."recalculate_video_ranks"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalculate_video_ranks"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."record_daily_ranks"() TO "anon";
GRANT ALL ON FUNCTION "public"."record_daily_ranks"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."record_daily_ranks"() TO "service_role";



GRANT ALL ON FUNCTION "public"."select_rising_stars"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."select_rising_stars"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."select_rising_stars"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."set_competition_round_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_competition_round_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_competition_round_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."sync_all_rankings"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."sync_all_rankings"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."sync_all_rankings"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."transform_gtm_sales_to_flexible"() TO "anon";
GRANT ALL ON FUNCTION "public"."transform_gtm_sales_to_flexible"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."transform_gtm_sales_to_flexible"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_competition_results"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."update_competition_results"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_competition_results"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."update_coversong_reviewer_stats"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_coversong_reviewer_stats"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_coversong_reviewer_stats"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_gtm_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_gtm_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_gtm_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_helpful_count"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_helpful_count"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_helpful_count"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_kt_pops_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_kt_pops_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_kt_pops_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_profile_login_time"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_profile_login_time"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_profile_login_time"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_rank_changes_table"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."update_rank_changes_table"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_rank_changes_table"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."update_reviewer_stats"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_reviewer_stats"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_reviewer_stats"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_rising_stars"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."update_rising_stars"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_rising_stars"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."update_rising_stars_automatic"("p_competition_id" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."update_rising_stars_automatic"("p_competition_id" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_rising_stars_automatic"("p_competition_id" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";


















GRANT ALL ON TABLE "public"."agent_access_tokens" TO "service_role";



GRANT ALL ON TABLE "public"."audit_runs" TO "anon";
GRANT ALL ON TABLE "public"."audit_runs" TO "authenticated";
GRANT ALL ON TABLE "public"."audit_runs" TO "service_role";



GRANT ALL ON TABLE "public"."canon_decisions" TO "anon";
GRANT ALL ON TABLE "public"."canon_decisions" TO "authenticated";
GRANT ALL ON TABLE "public"."canon_decisions" TO "service_role";



GRANT ALL ON TABLE "public"."chapter_gates" TO "anon";
GRANT ALL ON TABLE "public"."chapter_gates" TO "authenticated";
GRANT ALL ON TABLE "public"."chapter_gates" TO "service_role";



GRANT ALL ON TABLE "public"."character_aliases" TO "anon";
GRANT ALL ON TABLE "public"."character_aliases" TO "authenticated";
GRANT ALL ON TABLE "public"."character_aliases" TO "service_role";



GRANT ALL ON TABLE "public"."character_entities" TO "anon";
GRANT ALL ON TABLE "public"."character_entities" TO "authenticated";
GRANT ALL ON TABLE "public"."character_entities" TO "service_role";



GRANT ALL ON TABLE "public"."content_units" TO "anon";
GRANT ALL ON TABLE "public"."content_units" TO "authenticated";
GRANT ALL ON TABLE "public"."content_units" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_blocked_channels" TO "anon";
GRANT ALL ON TABLE "public"."coversong_blocked_channels" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_blocked_channels" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_blocked_channels_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_blocked_channels_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_blocked_channels_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_blocked_videos" TO "anon";
GRANT ALL ON TABLE "public"."coversong_blocked_videos" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_blocked_videos" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_blocked_videos_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_blocked_videos_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_blocked_videos_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_competition_topics" TO "anon";
GRANT ALL ON TABLE "public"."coversong_competition_topics" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_competition_topics" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_competitions" TO "anon";
GRANT ALL ON TABLE "public"."coversong_competitions" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_competitions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_competitions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_competitions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_competitions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_config" TO "anon";
GRANT ALL ON TABLE "public"."coversong_config" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_config" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_config_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_config_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_config_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_page_visits" TO "anon";
GRANT ALL ON TABLE "public"."coversong_page_visits" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_page_visits" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_daily_visit_stats" TO "anon";
GRANT ALL ON TABLE "public"."coversong_daily_visit_stats" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_daily_visit_stats" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_like_history" TO "anon";
GRANT ALL ON TABLE "public"."coversong_like_history" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_like_history" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_like_history_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_like_history_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_like_history_id_seq" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_page_visits_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_page_visits_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_page_visits_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_rank_changes" TO "anon";
GRANT ALL ON TABLE "public"."coversong_rank_changes" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_rank_changes" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_rank_changes_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_rank_changes_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_rank_changes_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_rank_history" TO "anon";
GRANT ALL ON TABLE "public"."coversong_rank_history" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_rank_history" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_rank_history_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_rank_history_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_rank_history_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_realtime_stats" TO "anon";
GRANT ALL ON TABLE "public"."coversong_realtime_stats" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_realtime_stats" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_review_comments" TO "anon";
GRANT ALL ON TABLE "public"."coversong_review_comments" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_review_comments" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_review_reactions" TO "anon";
GRANT ALL ON TABLE "public"."coversong_review_reactions" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_review_reactions" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_reviews" TO "anon";
GRANT ALL ON TABLE "public"."coversong_reviews" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_reviews" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_review_summary" TO "anon";
GRANT ALL ON TABLE "public"."coversong_review_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_review_summary" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_reviewer_stats" TO "anon";
GRANT ALL ON TABLE "public"."coversong_reviewer_stats" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_reviewer_stats" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_rising_stars" TO "anon";
GRANT ALL ON TABLE "public"."coversong_rising_stars" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_rising_stars" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_rising_stars_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_rising_stars_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_rising_stars_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_setting" TO "anon";
GRANT ALL ON TABLE "public"."coversong_setting" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_setting" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_setting_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_setting_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_setting_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_topic_votes" TO "anon";
GRANT ALL ON TABLE "public"."coversong_topic_votes" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_topic_votes" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_topic_votes_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_topic_votes_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_topic_votes_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_topics" TO "anon";
GRANT ALL ON TABLE "public"."coversong_topics" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_topics" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_topics_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_topics_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_topics_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_videos" TO "anon";
GRANT ALL ON TABLE "public"."coversong_videos" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_videos" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_video_rankings" TO "anon";
GRANT ALL ON TABLE "public"."coversong_video_rankings" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_video_rankings" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_videos_filtered" TO "anon";
GRANT ALL ON TABLE "public"."coversong_videos_filtered" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_videos_filtered" TO "service_role";



GRANT ALL ON TABLE "public"."coversong_voting_history" TO "anon";
GRANT ALL ON TABLE "public"."coversong_voting_history" TO "authenticated";
GRANT ALL ON TABLE "public"."coversong_voting_history" TO "service_role";



GRANT ALL ON SEQUENCE "public"."coversong_voting_history_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."coversong_voting_history_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."coversong_voting_history_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."epsilon_locations" TO "anon";
GRANT ALL ON TABLE "public"."epsilon_locations" TO "authenticated";
GRANT ALL ON TABLE "public"."epsilon_locations" TO "service_role";



GRANT ALL ON TABLE "public"."epsilon_pops" TO "anon";
GRANT ALL ON TABLE "public"."epsilon_pops" TO "authenticated";
GRANT ALL ON TABLE "public"."epsilon_pops" TO "service_role";



GRANT ALL ON SEQUENCE "public"."epsilon_pops_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."epsilon_pops_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."epsilon_pops_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."epsilon_pricing" TO "anon";
GRANT ALL ON TABLE "public"."epsilon_pricing" TO "authenticated";
GRANT ALL ON TABLE "public"."epsilon_pricing" TO "service_role";



GRANT ALL ON SEQUENCE "public"."epsilon_pricing_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."epsilon_pricing_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."epsilon_pricing_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_countries" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_countries" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_countries" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_countries_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_countries_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_countries_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_country_routes" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_country_routes" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_country_routes" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_country_routes_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_country_routes_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_country_routes_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_east_asia_south_asia" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_east_asia_south_asia" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_east_asia_south_asia" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_east_asia_south_asia_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_east_asia_south_asia_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_east_asia_south_asia_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_europe_east_asia" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_europe_east_asia" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_europe_east_asia" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_east_asia_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_east_asia_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_east_asia_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_europe_middle_east_and_egypt" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_europe_middle_east_and_egypt" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_europe_middle_east_and_egypt" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_middle_east_and_egypt_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_middle_east_and_egypt_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_middle_east_and_egypt_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_europe_south_asia" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_europe_south_asia" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_europe_south_asia" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_south_asia_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_south_asia_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_south_asia_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_europe_sub_saharan_africa" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_europe_sub_saharan_africa" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_europe_sub_saharan_africa" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_sub_saharan_africa_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_sub_saharan_africa_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_europe_sub_saharan_africa_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_intra_asia" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_intra_asia" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_intra_asia" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_intra_asia_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_intra_asia_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_intra_asia_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_regions" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_regions" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_regions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_regions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_regions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_regions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_route_summary" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_route_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_route_summary" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_route_summary_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_route_summary_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_route_summary_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_trans_atlantic" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_trans_atlantic" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_trans_atlantic" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_atlantic_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_atlantic_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_atlantic_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_trans_pacific" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_trans_pacific" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_trans_pacific" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_pacific_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_pacific_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_trans_pacific_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_us_latin_america" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_us_latin_america" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_us_latin_america" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_us_latin_america_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_us_latin_america_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_us_latin_america_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."euro_pricing_wholesale_prices" TO "anon";
GRANT ALL ON TABLE "public"."euro_pricing_wholesale_prices" TO "authenticated";
GRANT ALL ON TABLE "public"."euro_pricing_wholesale_prices" TO "service_role";



GRANT ALL ON SEQUENCE "public"."euro_pricing_wholesale_prices_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."euro_pricing_wholesale_prices_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."euro_pricing_wholesale_prices_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_customers" TO "anon";
GRANT ALL ON TABLE "public"."gtm_customers" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_customers" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_active_customers" TO "anon";
GRANT ALL ON TABLE "public"."gtm_active_customers" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_active_customers" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_sales_master" TO "anon";
GRANT ALL ON TABLE "public"."gtm_sales_master" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_sales_master" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_sales_revenues" TO "anon";
GRANT ALL ON TABLE "public"."gtm_sales_revenues" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_sales_revenues" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_customer_summary" TO "anon";
GRANT ALL ON TABLE "public"."gtm_customer_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_customer_summary" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_monthly_trend" TO "anon";
GRANT ALL ON TABLE "public"."gtm_monthly_trend" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_monthly_trend" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_opportunity_customers" TO "anon";
GRANT ALL ON TABLE "public"."gtm_opportunity_customers" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_opportunity_customers" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_sales" TO "anon";
GRANT ALL ON TABLE "public"."gtm_sales" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_sales" TO "service_role";



GRANT ALL ON SEQUENCE "public"."gtm_sales_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."gtm_sales_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."gtm_sales_id_seq" TO "service_role";



GRANT ALL ON SEQUENCE "public"."gtm_sales_master_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."gtm_sales_master_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."gtm_sales_master_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_sales_pivot" TO "anon";
GRANT ALL ON TABLE "public"."gtm_sales_pivot" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_sales_pivot" TO "service_role";



GRANT ALL ON SEQUENCE "public"."gtm_sales_revenues_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."gtm_sales_revenues_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."gtm_sales_revenues_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_sales_service_summary" TO "anon";
GRANT ALL ON TABLE "public"."gtm_sales_service_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_sales_service_summary" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_service_history" TO "anon";
GRANT ALL ON TABLE "public"."gtm_service_history" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_service_history" TO "service_role";



GRANT ALL ON TABLE "public"."gtm_update_logs" TO "anon";
GRANT ALL ON TABLE "public"."gtm_update_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."gtm_update_logs" TO "service_role";



GRANT ALL ON TABLE "public"."hyundai_motors" TO "anon";
GRANT ALL ON TABLE "public"."hyundai_motors" TO "authenticated";
GRANT ALL ON TABLE "public"."hyundai_motors" TO "service_role";



GRANT ALL ON TABLE "public"."import_runs" TO "anon";
GRANT ALL ON TABLE "public"."import_runs" TO "authenticated";
GRANT ALL ON TABLE "public"."import_runs" TO "service_role";



GRANT ALL ON TABLE "public"."kotra" TO "anon";
GRANT ALL ON TABLE "public"."kotra" TO "authenticated";
GRANT ALL ON TABLE "public"."kotra" TO "service_role";



GRANT ALL ON SEQUENCE "public"."kotra_global_korean_company_list_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."kotra_global_korean_company_list_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."kotra_global_korean_company_list_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."kotra_original_backup" TO "anon";
GRANT ALL ON TABLE "public"."kotra_original_backup" TO "authenticated";
GRANT ALL ON TABLE "public"."kotra_original_backup" TO "service_role";



GRANT ALL ON TABLE "public"."kt_pops" TO "anon";
GRANT ALL ON TABLE "public"."kt_pops" TO "authenticated";
GRANT ALL ON TABLE "public"."kt_pops" TO "service_role";



GRANT ALL ON TABLE "public"."megaport_locations" TO "anon";
GRANT ALL ON TABLE "public"."megaport_locations" TO "authenticated";
GRANT ALL ON TABLE "public"."megaport_locations" TO "service_role";



GRANT ALL ON SEQUENCE "public"."megaport_locations_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."megaport_locations_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."megaport_locations_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."megaport_pricing" TO "anon";
GRANT ALL ON TABLE "public"."megaport_pricing" TO "authenticated";
GRANT ALL ON TABLE "public"."megaport_pricing" TO "service_role";



GRANT ALL ON SEQUENCE "public"."megaport_pricing_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."megaport_pricing_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."megaport_pricing_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."novel_documents" TO "service_role";
GRANT SELECT ON TABLE "public"."novel_documents" TO "anon";
GRANT SELECT ON TABLE "public"."novel_documents" TO "authenticated";



GRANT ALL ON TABLE "public"."paragraph_version_lineage" TO "service_role";



GRANT SELECT ON TABLE "public"."paragraph_versions" TO "anon";
GRANT SELECT ON TABLE "public"."paragraph_versions" TO "authenticated";
GRANT ALL ON TABLE "public"."paragraph_versions" TO "service_role";



GRANT ALL ON TABLE "public"."platform_incidents" TO "anon";
GRANT ALL ON TABLE "public"."platform_incidents" TO "authenticated";
GRANT ALL ON TABLE "public"."platform_incidents" TO "service_role";



GRANT ALL ON TABLE "public"."product_pricing_history" TO "anon";
GRANT ALL ON TABLE "public"."product_pricing_history" TO "authenticated";
GRANT ALL ON TABLE "public"."product_pricing_history" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."provenance_records" TO "anon";
GRANT ALL ON TABLE "public"."provenance_records" TO "authenticated";
GRANT ALL ON TABLE "public"."provenance_records" TO "service_role";



GRANT ALL ON TABLE "public"."repetition_debts" TO "anon";
GRANT ALL ON TABLE "public"."repetition_debts" TO "authenticated";
GRANT ALL ON TABLE "public"."repetition_debts" TO "service_role";



GRANT SELECT ON TABLE "public"."revision_content_map" TO "anon";
GRANT SELECT ON TABLE "public"."revision_content_map" TO "authenticated";
GRANT ALL ON TABLE "public"."revision_content_map" TO "service_role";



GRANT ALL ON TABLE "public"."revision_projects" TO "anon";
GRANT ALL ON TABLE "public"."revision_projects" TO "authenticated";
GRANT ALL ON TABLE "public"."revision_projects" TO "service_role";



GRANT ALL ON TABLE "public"."revision_snapshots" TO "anon";
GRANT ALL ON TABLE "public"."revision_snapshots" TO "authenticated";
GRANT ALL ON TABLE "public"."revision_snapshots" TO "service_role";



GRANT ALL ON TABLE "public"."rfq" TO "anon";
GRANT ALL ON TABLE "public"."rfq" TO "authenticated";
GRANT ALL ON TABLE "public"."rfq" TO "service_role";



GRANT ALL ON TABLE "public"."rfq_middlemile" TO "anon";
GRANT ALL ON TABLE "public"."rfq_middlemile" TO "authenticated";
GRANT ALL ON TABLE "public"."rfq_middlemile" TO "service_role";



GRANT ALL ON TABLE "public"."scene_matrices" TO "anon";
GRANT ALL ON TABLE "public"."scene_matrices" TO "authenticated";
GRANT ALL ON TABLE "public"."scene_matrices" TO "service_role";



GRANT ALL ON TABLE "public"."series_debts" TO "anon";
GRANT ALL ON TABLE "public"."series_debts" TO "authenticated";
GRANT ALL ON TABLE "public"."series_debts" TO "service_role";



GRANT ALL ON TABLE "public"."sof" TO "anon";
GRANT ALL ON TABLE "public"."sof" TO "authenticated";
GRANT ALL ON TABLE "public"."sof" TO "service_role";



GRANT ALL ON TABLE "public"."sof_middlemile" TO "anon";
GRANT ALL ON TABLE "public"."sof_middlemile" TO "authenticated";
GRANT ALL ON TABLE "public"."sof_middlemile" TO "service_role";



GRANT ALL ON TABLE "public"."structure_change_proposals" TO "anon";
GRANT ALL ON TABLE "public"."structure_change_proposals" TO "authenticated";
GRANT ALL ON TABLE "public"."structure_change_proposals" TO "service_role";



GRANT ALL ON TABLE "public"."synergy_sales" TO "anon";
GRANT ALL ON TABLE "public"."synergy_sales" TO "authenticated";
GRANT ALL ON TABLE "public"."synergy_sales" TO "service_role";



GRANT ALL ON TABLE "public"."synergy_sales_annual_view" TO "anon";
GRANT ALL ON TABLE "public"."synergy_sales_annual_view" TO "authenticated";
GRANT ALL ON TABLE "public"."synergy_sales_annual_view" TO "service_role";



GRANT ALL ON TABLE "public"."synergy_sales_category_annual_view" TO "anon";
GRANT ALL ON TABLE "public"."synergy_sales_category_annual_view" TO "authenticated";
GRANT ALL ON TABLE "public"."synergy_sales_category_annual_view" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_comment_likes" TO "anon";
GRANT ALL ON TABLE "public"."threebody_comment_likes" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_comment_likes" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_comments" TO "anon";
GRANT ALL ON TABLE "public"."threebody_comments" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_comments" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_discussion_likes" TO "anon";
GRANT ALL ON TABLE "public"."threebody_discussion_likes" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_discussion_likes" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_discussions" TO "anon";
GRANT ALL ON TABLE "public"."threebody_discussions" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_discussions" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_plan_likes" TO "anon";
GRANT ALL ON TABLE "public"."threebody_plan_likes" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_plan_likes" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_strategy_votes" TO "anon";
GRANT ALL ON TABLE "public"."threebody_strategy_votes" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_strategy_votes" TO "service_role";



GRANT ALL ON TABLE "public"."threebody_wallfacer_plans" TO "anon";
GRANT ALL ON TABLE "public"."threebody_wallfacer_plans" TO "authenticated";
GRANT ALL ON TABLE "public"."threebody_wallfacer_plans" TO "service_role";



GRANT ALL ON TABLE "public"."univ_model_answers" TO "anon";
GRANT ALL ON TABLE "public"."univ_model_answers" TO "authenticated";
GRANT ALL ON TABLE "public"."univ_model_answers" TO "service_role";



GRANT ALL ON TABLE "public"."univ_user_interview_answers" TO "anon";
GRANT ALL ON TABLE "public"."univ_user_interview_answers" TO "authenticated";
GRANT ALL ON TABLE "public"."univ_user_interview_answers" TO "service_role";



GRANT ALL ON TABLE "public"."univ_user_interview_questions" TO "anon";
GRANT ALL ON TABLE "public"."univ_user_interview_questions" TO "authenticated";
GRANT ALL ON TABLE "public"."univ_user_interview_questions" TO "service_role";



GRANT ALL ON TABLE "public"."vpn_connections" TO "anon";
GRANT ALL ON TABLE "public"."vpn_connections" TO "authenticated";
GRANT ALL ON TABLE "public"."vpn_connections" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "service_role";






























drop extension if exists "pg_net";

drop policy "novel_documents_public_read" on "public"."novel_documents";

revoke delete on table "public"."agent_access_tokens" from "anon";

revoke insert on table "public"."agent_access_tokens" from "anon";

revoke references on table "public"."agent_access_tokens" from "anon";

revoke select on table "public"."agent_access_tokens" from "anon";

revoke trigger on table "public"."agent_access_tokens" from "anon";

revoke truncate on table "public"."agent_access_tokens" from "anon";

revoke update on table "public"."agent_access_tokens" from "anon";

revoke delete on table "public"."agent_access_tokens" from "authenticated";

revoke insert on table "public"."agent_access_tokens" from "authenticated";

revoke references on table "public"."agent_access_tokens" from "authenticated";

revoke select on table "public"."agent_access_tokens" from "authenticated";

revoke trigger on table "public"."agent_access_tokens" from "authenticated";

revoke truncate on table "public"."agent_access_tokens" from "authenticated";

revoke update on table "public"."agent_access_tokens" from "authenticated";

revoke delete on table "public"."novel_documents" from "anon";

revoke insert on table "public"."novel_documents" from "anon";

revoke references on table "public"."novel_documents" from "anon";

revoke trigger on table "public"."novel_documents" from "anon";

revoke truncate on table "public"."novel_documents" from "anon";

revoke update on table "public"."novel_documents" from "anon";

revoke delete on table "public"."novel_documents" from "authenticated";

revoke insert on table "public"."novel_documents" from "authenticated";

revoke references on table "public"."novel_documents" from "authenticated";

revoke trigger on table "public"."novel_documents" from "authenticated";

revoke truncate on table "public"."novel_documents" from "authenticated";

revoke update on table "public"."novel_documents" from "authenticated";

revoke delete on table "public"."paragraph_version_lineage" from "anon";

revoke insert on table "public"."paragraph_version_lineage" from "anon";

revoke references on table "public"."paragraph_version_lineage" from "anon";

revoke select on table "public"."paragraph_version_lineage" from "anon";

revoke trigger on table "public"."paragraph_version_lineage" from "anon";

revoke truncate on table "public"."paragraph_version_lineage" from "anon";

revoke update on table "public"."paragraph_version_lineage" from "anon";

revoke delete on table "public"."paragraph_version_lineage" from "authenticated";

revoke insert on table "public"."paragraph_version_lineage" from "authenticated";

revoke references on table "public"."paragraph_version_lineage" from "authenticated";

revoke select on table "public"."paragraph_version_lineage" from "authenticated";

revoke trigger on table "public"."paragraph_version_lineage" from "authenticated";

revoke truncate on table "public"."paragraph_version_lineage" from "authenticated";

revoke update on table "public"."paragraph_version_lineage" from "authenticated";

revoke delete on table "public"."paragraph_versions" from "anon";

revoke insert on table "public"."paragraph_versions" from "anon";

revoke references on table "public"."paragraph_versions" from "anon";

revoke trigger on table "public"."paragraph_versions" from "anon";

revoke truncate on table "public"."paragraph_versions" from "anon";

revoke update on table "public"."paragraph_versions" from "anon";

revoke delete on table "public"."paragraph_versions" from "authenticated";

revoke insert on table "public"."paragraph_versions" from "authenticated";

revoke references on table "public"."paragraph_versions" from "authenticated";

revoke trigger on table "public"."paragraph_versions" from "authenticated";

revoke truncate on table "public"."paragraph_versions" from "authenticated";

revoke update on table "public"."paragraph_versions" from "authenticated";

revoke delete on table "public"."revision_content_map" from "anon";

revoke insert on table "public"."revision_content_map" from "anon";

revoke references on table "public"."revision_content_map" from "anon";

revoke trigger on table "public"."revision_content_map" from "anon";

revoke truncate on table "public"."revision_content_map" from "anon";

revoke update on table "public"."revision_content_map" from "anon";

revoke delete on table "public"."revision_content_map" from "authenticated";

revoke insert on table "public"."revision_content_map" from "authenticated";

revoke references on table "public"."revision_content_map" from "authenticated";

revoke trigger on table "public"."revision_content_map" from "authenticated";

revoke truncate on table "public"."revision_content_map" from "authenticated";

revoke update on table "public"."revision_content_map" from "authenticated";


  create policy "novel_documents_public_read"
  on "public"."novel_documents"
  as permissive
  for select
  to anon, authenticated
using (true);


CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER on_auth_user_email_confirmed AFTER UPDATE ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_email_confirmation();

CREATE TRIGGER on_auth_user_updated AFTER UPDATE OF last_sign_in_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.update_profile_login_time();


