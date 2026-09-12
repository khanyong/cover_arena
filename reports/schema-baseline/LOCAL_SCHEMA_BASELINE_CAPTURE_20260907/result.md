# LOCAL SCHEMA BASELINE — 연결 완료·캡처 보류 결과

## 1. 판정

승인 범위의 환경 확인과 지정 Supabase 프로젝트 연결을 수행했다. **스키마 baseline은 아직 생성하지 않았다.** 설치된 CLI가 요구하는 PostgreSQL Docker 이미지 `public.ecr.aws/supabase/postgres:15.8.1.073`이 로컬에 없으며, `db pull`이 이를 자동 다운로드하므로 설치·업그레이드 금지 경계에서 중단했다. 기존 `.069`·`.070` 이미지로 설정을 바꾸거나 우회하지 않았다.

| 단계 | 실제 결과 |
|---|---|
| 프로젝트 연결 | 완료 — `iklsghevdtqqkjuaympc` |
| `LOCAL_SCHEMA_CAPTURE` | `NOT_STARTED` — `db pull` 미실행 |
| `STATIC_P0_REVIEW` | `NOT_STARTED` — 검토할 baseline 없음 |
| `SECRET_SCAN` | `NO_FINDINGS_IN_REVIEWED_SCOPE` — 범위와 한계는 5절 |
| `LOCAL_REPLAY_VERIFICATION` | `NOT_PERFORMED` |
| `REMOTE_HISTORY_REGISTRATION` | `NOT_PERFORMED` |
| `HISTORY_VERSION_ALIGNMENT` | `NOT_CHECKED` — `migration list` 미실행 |
| `SCHEMA_PERMISSION_EQUIVALENCE` | `NOT_VERIFIED` |
| `MANUSCRIPT_MUTATION_BY_TASK` | `NONE` |

이 보고서는 착수 및 연결 결과이지 캡처·P0 검토 완료 보고서가 아니다. 작업 전체는 미완료다. 원고 편집의 진행 여부와는 무관하다.

## 2. 승인·환경·시각

| 항목 | 관찰값 |
|---|---|
| 승인 ID | `LOCAL_SCHEMA_BASELINE_CAPTURE_AUTHORIZATION_20260907` |
| 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 실제 작업 폴더 | `/Users/M2proMini/Documents/khanyong_projects` |
| Git branch | `chore/supabase-migration-baseline` |
| 사용 CLI | 기존 `/usr/local/bin/supabase`, `2.22.6` |
| Docker | Client/Server `28.1.1`, Desktop `4.41.2 (191736)` |
| Docker context/platform | `desktop-linux`, server `linux/arm64` |
| 원격 PostgreSQL | `15.8` — 메타데이터 조회 |
| CLI 연결 후 PostgreSQL 이미지 버전 캐시 | `15.8.1.073` |
| 작업 시작 | 2026-09-07 23:39:10 KST |
| 최초 원격 메타데이터 관찰 | 2026-09-07 23:42:26.311699 KST |
| 연결 후 독립 원격 관찰 | 2026-09-07 23:51:28.258327 KST |
| 로컬 설정·이미지 조건 최종 확인 | 2026-09-07 23:57:34 KST까지 |
| `db pull` 시작/종료 | 해당 없음 — 미실행 |

원본 승인 TXT는 18,033 bytes, SHA-256 `fb200252c187647140bae35966fca30b84cf0bd1a3dddab1af445bc1bf287988`이다. 원본 전달서와 원고 파일을 변경하지 않았다. 승인 문구의 설치·원격 변경 금지 조건을 이번 작업에도 적용했다.

`npx --no-install supabase --version`은 출력 없이 대기하여 중단했다(exit 130). 패키지 설치를 승인하지 않고 이미 설치된 고정 CLI로 버전과 `link`, `db pull`, `migration list`의 도움말을 확인했다. Docker 서버의 최초 sandbox 조회는 소켓 접근 거부였고, 같은 읽기 전용 버전 조회를 sandbox 밖에서 실행해 응답을 확인했다. daemon을 시작·재시작하지 않았다.

## 3. 안전한 연결과 원격 이력 상태

설치 버전의 소스에서 **DB 비밀번호가 비어 있지 않은 `link`는 migration/seed 이력 테이블을 초기화할 수 있음**을 확인했다. 현재 원격에는 해당 이력 스키마·테이블이 없으므로 일반적인 비밀번호 입력 경로를 그대로 실행하지 않았다. [조건부 DB 연결·초기화 코드](https://github.com/supabase/cli/blob/v2.22.6/internal/link/link.go#L45-L55), [이력 초기화 호출](https://github.com/supabase/cli/blob/v2.22.6/internal/link/link.go#L196-L210)

기존 CLI 인증을 이용하고, 실제 TTY의 선택적 DB 비밀번호 질문에는 빈 Enter를 보내 DB 연결 단계를 건너뛰었다. 이는 `db pull`의 이력 등록 질문에 대한 응답이 아니다. `db pull`을 실행하지 않았으므로 이력 질문은 나오지 않았고 `n`을 입력한 실행 기록도 없다.

실행 전 프로세스 환경의 DB 비밀번호 변수 부재를 확인했다. dotenv 자동 로딩 경로는 소스 검토 후 **연결 뒤에** 추가 확인했으며, 후보 중 존재하는 `.env.local`·`.env`에도 DB 비밀번호 할당은 0개였다. 값을 출력하지 않았다. 실제 선택적 비밀번호 프롬프트와 빈 TTY 응답을 확인했고 연결 후 원격 관리 객체 부재를 별도로 재조회했다. dotenv 확인을 실행 전 검사였다고 소급 기록하지 않는다.

연결은 exit 0 및 `Finished supabase link` 메시지, 정확한 `.temp/project-ref`로 확인했다. **DB 비밀번호 인증과 `db pull` 접속 성공은 검증하지 않았다.** CLI 인증이 저장된 구체적인 위치나 방식을 추정하지 않는다.

연결 시 로컬/원격 설정 차이 경고가 있었다. 설정 diff에는 민감한 설정이 포함될 가능성이 있어 raw 출력 2,134 bytes를 화면·파일·로그로 내보내지 않고 메모리에서 상태만 추출했다. 원시 출력의 SHA-256과 비출력 여부만 [post-link.json](post-link.json)에 기록했다. `supabase/config.toml`은 자동 갱신하지 않았다.

| 메타데이터 | 연결 전 23:42:26 KST | 연결 후 23:51:28 KST |
|---|---|---|
| `supabase_migrations` schema 존재 | false | false |
| `supabase_migrations.schema_migrations` 존재 | false | false |
| `supabase_migrations.seed_files` 존재 | false | false |
| PostgreSQL 버전 | 15.8 | 15.8 |

원격 확인은 `BEGIN READ ONLY`와 10초 제한을 둔 새 카탈로그 조회였다. 원고·Reader 업무 행을 읽거나 변경하지 않았다. 이 표는 세 관리 객체의 부재와 DB 버전 관찰이며, 전체 DB·권한의 전후 동일성이나 다른 사용자의 동시 작업 부재를 증명하지 않는다. 이 작업에서 원격 DDL/DML·ACL·이력 등록을 수행하지 않았다.

[preflight.json](preflight.json)은 23:45:22 KST까지의 초기 중단 기록으로 그대로 보존했다. 그 뒤 비밀번호 없는 연결 경로를 확인하여 연결을 완료했으므로, 현재 상태는 [post-link.json](post-link.json)과 본 보고서를 따른다. [safe-link.py](safe-link.py)는 완료된 연결의 실행 증적이며 재실행 대상으로 안내하지 않는다.

## 4. 캡처 중단 사유와 미검증 범위

CLI `2.22.6`의 기본 major는 15이며 연결된 `.temp/postgres-version`이 이미지 태그 선택에 반영된다. 정확한 이미지가 없으면 dump 컨테이너를 시작하기 전에 승인 질문 없이 다운로드하는 코드 경로다. [태그 선택](https://github.com/supabase/cli/blob/v2.22.6/pkg/config/config.go#L598-L613), [dump 이미지 사용](https://github.com/supabase/cli/blob/v2.22.6/internal/db/dump/dump.go#L172-L185), [캐시 검사와 자동 다운로드](https://github.com/supabase/cli/blob/v2.22.6/internal/utils/docker.go#L225-L261)

읽기 전용 이미지 목록에서는 `.069`·`.070`만 발견됐고 `.073`의 `docker image inspect`는 `No such image`, exit 1이었다. 프로세스와 실제 dotenv 후보에서 registry 재정의도 발견되지 않았다. 다른 태그를 자동 대체하지 않는 CLI 동작 때문에 기존 이미지의 major가 같다는 이유만으로 진행하지 않았다.

| 미생성·미검증 항목 | 결과 |
|---|---|
| `supabase/migrations` | 전후 모두 빈 디렉터리 |
| baseline 경로·bytes·SHA-256 | 없음 |
| 실제 포함/제외 schema | 미확정 — 생성 파일 없음 |
| auth/storage 정책·트리거, custom schema, extension/role 의존성 | 미검토 |
| `agent_access_tokens`, `novel_documents`, `paragraph_version_lineage`의 P0 ACL/RLS | 미검토 |
| `paragraph_versions`, `revision_content_map`의 쓰기 차단·소유자 정책 | 미검토 |
| 지정 mutation RPC 4개의 정확한 시그니처·ACL·owner·security/search_path | 미검토 |
| 열 ACL·role membership·DEFAULT PRIVILEGES·의존 객체 | 미검토 |
| 함수/DEFAULT/COMMENT의 비밀값 검사 | 미실행 — 스키마 본문 미취득 |
| 독립 로컬 재현과 권한 대조 | 미실행 |

과거 P0 검증 보고서의 21:05–21:06 KST 관찰을 이번 시점의 실측이나 PASS로 재사용하지 않았다. 스키마 파일조차 없는 상태에서 원고 백업·전체 프로젝트 확보·권한 재현 성공으로 보고하지 않는다.

## 5. 로컬 변경과 비밀값 검사

작업 전에는 기존 Scene publication 증적 6개 디렉터리만 untracked로 표시됐고 tracked diff는 없었다. 작업 후에는 그 목록에 `reports/schema-baseline/`만 추가됐다. 기존 6개 디렉터리는 다음과 같다.

```text
reports/scene-publication/A0-CH1-SC1-RESTART-D1/
reports/scene-publication/A0-CH1-SC2-RESTART-D1/
reports/scene-publication/A0-CH2-SC1-RESTART-D1/
reports/scene-publication/PRO-CH2-SC1-RESTART-D1/
reports/scene-publication/PRO-CH3-SC1-RESTART-D1/
reports/scene-publication/PRO-CH3-SC2-RESTART-D1/
```

새 보고 자료는 이 디렉터리의 `preflight.json`, `safe-link.py`, `post-link.json`, `result.md`, `artifact-checks.json`이다. 검증 명세 자체를 제외한 파일별 bytes·SHA-256과 최종 점검은 [artifact-checks.json](artifact-checks.json)에 기록한다.

CLI 연결로 생성된 Git 무시 대상 로컬 메타데이터는 다음 4개다. bytes·SHA-256은 `post-link.json`에 있다. pooler URL 값은 공개하지 않았다.

```text
supabase/.temp/project-ref
supabase/.temp/postgres-version
supabase/.temp/gotrue-version
supabase/.temp/pooler-url
```

**기존 파일 변화:** CLI 조회·연결 과정에서 기존 `supabase/.temp/cli-latest` 캐시가 최초 관찰 0 bytes에서 8 bytes로 바뀌었다. 새 파일로 오기하지 않는다. 최초 관찰 이전 mtime은 측정하지 않았으며, 정확히 어느 CLI 호출이 내용을 갱신했는지는 분리 확인하지 않았다. 이 캐시는 Git 무시 대상이지만, 기존 파일 변경 금지 조건과 관련하여 보고해야 하는 부수변경이다. 이를 감추거나 원상 복구하려고 기존 파일을 다시 변경하지 않았다.

`supabase/config.toml`은 전후 492 bytes, SHA-256 `036acf9475213ca71f725ab15fc2605cd17277ced6ba8d19a0aa2a9c748c7a19`로 동일하다. tracked diff도 없다. Git 상태는 기존 untracked 파일 각각의 바이트 동일성을 증명하지 않으며, 이 작업에서 해당 Scene 디렉터리·애플리케이션·원고 파일을 수정하지 않았다.

비밀값 검사는 로컬 config와 이번에 만든 보고 파일·연결 래퍼에 대한 패턴 검사이며 검출값은 출력하지 않는다. JWT, Supabase 토큰/키, private key, 비밀번호 포함 DB URL, 민감한 리터럴 할당 등을 검사한 결과는 검증 명세에 기록한다. 검사 범위에서 발견 없음이 모든 비밀값의 부재를 증명하지 않으며, 원격 함수·스키마 전체와 기존 저장소 전체는 검사하지 않았다.

## 6. 재개 조건과 금지 작업

다음 추가 승인이 필요하다: **`public.ecr.aws/supabase/postgres:15.8.1.073` Docker 이미지 다운로드만 허용할지 결정.** 이는 기존 DB reset, CLI/Docker 업그레이드, 원격 변경 또는 이력 등록 승인이 아니다. 다른 기존 도구로 캡처 방식을 바꾸려면 그 방법도 별도 검토·승인이 필요하다.

추가 승인 후에도 원격 상태·로컬 migrations·이미지 선택을 재확인하고, 일반 migration-file 방식의 `db pull`만 진행해야 한다. 비밀번호가 요구되면 사용자가 로컬 비표시 프롬프트에 직접 입력하도록 해야 한다. 이력 등록 질문에는 명시적으로 `n`을 답하고, 생성 파일 검토와 제한된 독립 로컬 재현 여부를 별도로 보고해야 한다.

Supabase 스킬의 결과 검증 원칙과 PostgreSQL 스킬의 제한된 읽기·상태 구분 원칙을 적용했다. CLI의 조건부 관리 객체 초기화를 사전에 확인하고, 연결 후 독립 조회를 수행하는 데 활용했으며 사용자 승인 범위를 확대하는 근거로 사용하지 않았다.

이번 작업에서 이미지 다운로드·컨테이너 생성·기존 DB 변경, P0/Gateway/Recovery/Exact Import·이전 SQL 실행, 원고·Reader·Version·lineage 변경, Git commit/push/main 병합 및 배포는 수행하지 않았다.
