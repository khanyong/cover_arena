# Cover Arena

노래별 커버 감상·대회·응원 서비스입니다. 사용자 홈은 `/app`, 운영 화면은 `/admin`입니다. 이 디렉터리의 기존 파일은 루트의 Cover Arena 구현을 재사용하는 호환 진입점입니다.

## 운영 구성

- 전용 Vercel 프로젝트: `cover-arena` (`prj_xqnX8r8XQLbpwbd6ajom5avOtFm3`). 기존 포트폴리오 및 다른 프로젝트는 교체하지 않습니다.
- Supabase: `iklsghevdtqqkjuaympc`. 수집은 `cover-arena-research`, 투표는 `cover-arena-vote` Edge Function에서 실행합니다. n8n은 사용하지 않습니다.
- 웹 배포에는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`만 등록합니다. YouTube 키와 서비스 역할 키는 Supabase 내부에 유지합니다.
- 수집 Secret: `YOUTUBE_API_KEY`, `COVER_ARENA_RESEARCH_SECRET`. 값은 Git에 저장하지 않습니다.
- `cover-arena-daily-research` Cron은 15분마다 예정 시각을 확인합니다. 성공 후 24시간 간격, 실패 시 1시간 후 재시도하며 동시 실행 및 오래된 결과 발행을 차단합니다. 실패 시 기존 목록을 유지합니다.
- 운영 마이그레이션은 `20261129105909_cover_arena_daily_research.sql`, `20261129110147_cover_arena_research_schedule.sql`, `20261129114233_cover_arena_research_safe_update.sql`, `20261129120651_cover_arena_live_voting.sql`입니다. 저장소의 다른 프로젝트 마이그레이션을 일괄 적용하지 않습니다.

전체 보안 개선안의 테스트 스키마는 `scripts/tests/fixtures/cover-arena-integrity.sql`에 보관합니다. 이 파일은 운영에 적용한 마이그레이션이 아닙니다. 운영에는 Cover Arena 범위의 투표 관련 부분만 적용했습니다. 기존 공통 profiles 트리거를 변경하지 않았습니다. 일부 이전 관리자 대회 생성·결과 발표 API는 전체 RPC 및 서버 설정이 필요하며 전용 웹 배포에서는 아직 완전히 연결되지 않았습니다. 현재 대회 개설은 승인된 DB 작업으로 수행했습니다. 영상 수집 설정은 관리자 세션을 Supabase 내부에서 검증합니다.

## 현재 대회

- 8번 대회: **꿈꾸던 어른이 되었나요?**
- 최초 참가 영상 55개. 2026-11-29 21:11:57 ~ 2026-12-06 21:11:57 KST.
- 사람의 커버 중심으로 제목·설명에 AI, 가사, 강의 등이 명시된 항목을 제외합니다. 메타데이터만으로 실제 가창 여부를 확정할 수 없어 공개 후보는 관리자가 검토해야 합니다.
- 대회별 영상 ID, 원자적 점수·투표 이력 갱신, 회원 중복 방지, 비회원 HMAC 및 요청 빈도 제한을 사용합니다. 테스트 투표는 운영 기록에 남기지 않았습니다.

## 모바일 설치와 감상

PWA manifest, 180/192/512 PNG 아이콘, maskable 아이콘, 앱 설치 안내를 제공합니다. iOS Safari는 공유 → 홈 화면에 추가, Android Chrome은 앱 설치를 사용합니다. 앱 시작 URL은 `/app?source=homescreen`입니다. 서비스 워커는 `/app` 범위에서 오프라인 연결 안내만 제공하며 투표·인증·API·YouTube 미디어를 캐시하지 않습니다.

플레이어 바로 아래에서 이전/다음 곡으로 이동하고, 한 곡 재생·목록 연속재생·현재 곡 반복 중 선택합니다. 한 곡 반복은 종료 시 seekTo(0)와 playVideo로 같은 영상을 다시 재생합니다. 연속재생은 시작 시의 검색·정렬 순서로 큐를 고정하고 공식 YouTube IFrame API로 다음 영상에 이동합니다. 마지막 영상에서 멈추고, 자동 재생 차단 시 수동 재생을 안내합니다. 앱 숨김 시 일시 정지합니다. 잠금 화면·백그라운드·오프라인 감상은 지원하지 않습니다. 실제 iPhone/Android 기기에서 설치와 재생 검증은 별도로 필요합니다.

## 검증

```sh
npm ci --legacy-peer-deps
npm run test:cover-arena
node scripts/tests/prepare-cover-arena.mjs
node node_modules/next/dist/bin/next build /private/tmp/cover-arena-isolated --webpack
```

테스트 72개는 투표·DB·기간·수집·인증·PWA·큐·오프라인 분리를 검증합니다. 동시성 검증은 `npm run test:cover-arena:concurrency`이며 명시적인 loopback `cover_arena_verification` DB만 사용합니다.

## 분리 배포

공용 저장소에는 다른 서비스가 있으므로 전체 루트를 이 프로젝트로 배포하지 않습니다. 커밋된 소스를 별도 체크아웃한 뒤 위의 준비 스크립트로 실제 의존 파일만 복사합니다. 테스트용 `.env.local`은 배포 파일에 포함되지 않습니다.

```sh
node scripts/tests/prepare-cover-arena.mjs
COVER_ARENA_DEPLOY_PROJECT=cover-arena COVER_ARENA_DEPLOY_ENV=production node scripts/cover-arena/prepare-preview.mjs
```

이 스크립트는 `/private/tmp/cover-arena-preview-files.json`에 업로드 자료를 만들고 `preview-manifest.json`에 경로·해시를 기록합니다. 이름은 기존 호환용이며 운영 배포에도 같은 분리 로직을 사용합니다. Vercel에는 이 자료만 전송하고 생산 배포 대상 프로젝트 ID를 다시 확인합니다. 서비스 역할 키를 웹 호스팅으로 복사하지 않습니다.

### 모바일 가로 감상

모바일/터치 태블릿 가로 화면과 높이 600px 이하의 가로 창은 영상 우선 레이아웃을 사용합니다. 100dvh와 노치 safe area를 반영해 플레이어를 최대화하며, 오른쪽 60px 조작 막대에 닫기·이전·다음·한 곡 반복·목록 연속재생·정보를 제공합니다. 기본 상세 패널은 접고 ‘정보’로 옆에 펼칩니다. YouTube 영상 위에 별도 버튼을 덮지 않습니다. CSS만 레이아웃을 전환하므로 회전 때 iframe/플레이어를 다시 만들지 않습니다. 세로 화면에서는 기존 상세 화면으로 복귀합니다. 실제 기기 회전 검증은 별도로 필요합니다.

랜덤재생은 현재 검색 결과의 고유 영상들을 Fisher–Yates 방식으로 섞어 고정 큐를 생성합니다. 한 바퀴 안에서 같은 영상을 중복 재생하지 않으며 마지막 곡에서 멈춥니다. 감상 중 랜덤 모드로 전환하면 현재 곡을 맨 앞에 유지하고 나머지를 섞는 새 큐를 시작합니다. 이전/다음 이동은 이 큐를 따르고, 목록 연속재생을 선택하면 시작 시의 원래 목록 순서로 돌아갑니다. 모바일 가로 조작 막대에서도 랜덤 모드를 선택할 수 있습니다.

### 추천·의견과 참여 집계

워드클라우드를 추천 곡·자유 의견 게시판으로 교체했습니다. 게스트 작성·댓글·공감과 본인 글 숨김을 지원하며, 같은 브라우저/계정의 공감은 중복 증가하지 않습니다. 관리자 → 회원·제안 → 추천·의견 운영에서 숨김·상태·답변을 관리합니다. ‘로그인 없이 참여 허용’을 끄면 서버가 새 작성·댓글·공감을 회원 전용으로 제한합니다. 현재는 익명 참여가 켜져 있습니다. 과거 coversong_topics의 포괄적인 단어 제안은 새 게시판에 복사하지 않았습니다.

`cover-arena-community` Edge와 `20261129125959_cover_arena_guest_community.sql`을 운영에 배포합니다. 새 표는 모두 RLS 및 직접 접근 차단 상태이며, service_role 전용 SECURITY INVOKER 함수가 검증된 서버 요청만 처리합니다. 공개 응답에는 식별 해시·IP를 포함하지 않습니다. 브라우저 UUID, 계정, IP는 용도별 HMAC으로만 저장하고 글·댓글/공감 빈도를 제한합니다. 인증/서비스 역할 키는 Vercel에 전달하지 않습니다.

방문자는 브라우저 식별자를 기준으로 오늘(KST)·누적을 집계합니다. 새로고침과 같은 날의 재방문은 방문자 수를 추가하지 않습니다. 클라이언트는 30분 간격으로 방문을 기록합니다. 투표 참여는 대회별 고유 회원 계정과 기존 비회원 접속 해시 수를 합산하므로 실제 개인 수와 다를 수 있습니다. UI에 추정치 기준을 표시합니다. 새 방문 집계의 시작일을 표시하고, 방식이 다른 과거 페이지 조회 639건과 합치지 않습니다.

추천·댓글·공감·추후 회원 전환·방문 중복 방지·서버 인증·RLS 검증을 포함한 테스트 72개를 사용합니다. 운영 검증 데이터는 트랜잭션에서 모두 롤백하여 공개 게시판과 집계를 부풀리지 않습니다.

## 검색 범위 보완 (2026-11-29)
관련도순·최신순을 각각 최대 두 페이지(페이지당 50개)까지 조회합니다. 이전 수집 영상도 상세정보를 재확인하며, 관리자 진단용 seedVideoIds(최대 10개)는 동일한 커버·공개·임베드 필터를 통과해야 반영됩니다. Fidan 피단의 `4_dFURCdrdw`는 첫 페이지에 없고 확장 검색에서 발견됐습니다. 이번 갱신은 새 영상 44개를 추가하여 대회 공개 목록 99개를 확인했습니다. YouTube 검색 결과 전체를 보장하는 것은 아닙니다.

`20261129131523_cover_arena_research_video_metadata.sql`은 대회 동기화 시 게시일·설명과 후보 수를 갱신하며 기존 응원 기록은 보존합니다.

## 균형 순위 (2026-11-29)
진행 중 대회는 공개 후보 내 최고값 대비 로그 상대점수를 사용합니다: `30*ln(1+views)/ln(1+max_views)+70*ln(1+likes)/ln(1+max_likes)` (각 최고값이 0인 항목은 0점). `candidate_score`는 YouTube 기본점수, `site_score`는 기본점수에 `3*sqrt(2*arena_likes+guest_likes)`를 더한 종합 점수입니다. 동점은 기존과 같이 ID 오름차순입니다. 원본 지표와 응원 기록은 바꾸지 않습니다.
`20261129144347_cover_arena_balanced_ranking.sql`이 현재 열린 대회만 재계산합니다. 자동 조사 때 기본점수를 전체 동기화하며, 응원 RPC는 캐시된 기본점수와 최신 응원 수를 사용합니다. 내부 재계산 함수는 service_role만 호출하며 종료 대회는 갱신하지 않습니다. 대회 목록은 30초마다 다시 조회합니다.

Windows Edge의 터치/hover 감지만으로 자동 확대되지 않도록 Windows 플랫폼을 제외합니다. 자동 시네마 모드는 Android/iOS/iPadOS의 터치 가로모드에서만 사용하고 PC는 전체화면 보기 버튼으로 진입합니다. 실제 Windows Edge 장치 검증은 별도로 필요합니다.

응원 버튼은 감상 목록에서도 YouTube ID로 현재 대회 참가 항목에 연결합니다. 재생 큐 ID는 유지하고 투표·중복 방지 키만 대회 항목 ID를 사용합니다. 미참가 영상은 감상 전용으로 표시합니다. 기간 표시는 `/api/arena-clock`의 캐시 없는 서버 시간을 performance.now()에 고정하여 기기 날짜 오차 영향을 제거합니다. 30초 재동기화하며 5분간 동기화하지 못하면 시간 확인 중 상태로 전환합니다. 실제 투표 허용 여부는 기존 DB 함수가 별도로 검증합니다.

재생 대기 안내는 현재 영상의 실제 PLAYING 이벤트에서 해제합니다. 클릭·버퍼링만으로 숨기지 않으며 이전 영상의 재생 이벤트는 무시합니다. 이미 재생 중인 경우 뒤늦은 자동재생 차단 안내는 표시하지 않습니다.
