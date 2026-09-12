# LOCAL SCHEMA BASELINE — 사용자 캡처 완료·독립 정적 검토 결과

## 1. 판정

사용자가 새 DB 비밀번호로 실행한 일반 `supabase db pull`이 성공했고, 생성 파일을 로컬에서 직접 확인했다. 사용자 제출 로그의 원격 이력 질문 응답은 명시적 `n`이다. 이후 별도 읽기 전용 카탈로그 조회에서도 migration 이력 스키마·테이블 부재를 확인했다.

**스키마 캡처와 지정 P0 항목의 정적 검토는 완료했다. 이 파일을 독립적인 전체 복원본 또는 권한 재현이 검증된 실행본으로 승인하지는 않는다.** 원본 SQL은 수정하지 않았으며 로컬·원격 어느 DB에도 재생하지 않았다.

| 항목 | 결과와 범위 |
|---|---|
| `LOCAL_SCHEMA_CAPTURE` | `COMPLETE` — 사용자 실행 로그와 실제 생성 파일 확인 |
| `STATIC_P0_REVIEW` | `COMPLETE_WITH_FINDINGS` — 지정 5개 테이블·4개 RPC 정의 및 현재 카탈로그 대조, 복원 환경 의존성·잔여 위험 기록 |
| 현재 원격 P0 메타데이터 | `PASS_WITHIN_REVIEWED_SCOPE` — 지정 접근권한 기준 충족; 함수/업무 행을 실행한 테스트 아님 |
| `SECRET_SCAN` | `NO_FINDINGS_IN_REVIEWED_SCOPE` — 전체 생성 SQL 및 이번 보고 자료의 패턴 검사 |
| `LOCAL_REPLAY_VERIFICATION` | `NOT_PERFORMED` — 관리 스키마·역할·extension·publication·기본 권한을 충실히 갖춘 독립 환경 미확보 |
| `REMOTE_HISTORY_REGISTRATION` | `NOT_PERFORMED` — 사용자 `n`, 독립 조회에서 관리 객체 부재 |
| `HISTORY_VERSION_ALIGNMENT` | `EXPECTED_LOCAL_ONLY` — 로컬 파일 1개와 원격 이력 테이블 부재를 직접 비교; CLI `migration list`는 미실행 |
| `SCHEMA_PERMISSION_EQUIVALENCE` | `NOT_VERIFIED` — 전체 스키마·복원 후 유효 권한의 동등성 검증 아님 |
| `MANUSCRIPT_MUTATION_BY_TASK` | `NONE` — 원고·Reader·Version·lineage 업무 행 조회/변경 없음 |

이전 [20260907 연결·보류 보고](../LOCAL_SCHEMA_BASELINE_CAPTURE_20260907/result.md)와 [20260908 비밀번호 입력 전 중단 보고](../LOCAL_SCHEMA_BASELINE_CAPTURE_20260908/result.md)는 당시 기록 그대로 보존했다. 이번 결과가 후속 상태다. 과거 보고서의 미생성 상태를 현재 상태로 재사용하지 않는다.

## 2. 실행 주체·환경·파일 동일성

| 항목 | 값 / 증거 수준 |
|---|---|
| 승인 | `LOCAL_SCHEMA_BASELINE_CAPTURE_AUTHORIZATION_20260907` |
| 작업 폴더 | `/Users/M2proMini/Documents/khanyong_projects` |
| Git branch | `chore/supabase-migration-baseline` — 이번 로컬 확인 |
| 연결 대상 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 실제 캡처 실행 주체 | 사용자, 자신의 로컬 터미널 |
| 캡처 명령 | `/usr/local/bin/supabase db pull` |
| 사용 CLI | `2.22.6` — 사용자 완료 로그; 이번 검토에서 설치/업그레이드하지 않음 |
| Docker | 앞선 독립 확인값: Client/Server `28.1.1`, Desktop `4.41.2 (191736)`, `desktop-linux`, `linux/arm64`; 이번 후속 검토에서 재측정하지 않음 |
| PostgreSQL 이미지 | 사용자가 내려받고 앞선 단계에서 확인한 `public.ecr.aws/supabase/postgres:15.8.1.073` |
| 이미지 digest | `sha256:110e26cd699b88885de75950866ba04d03ee33b6b4275b6b79f7527abc86b637` — 이전 단계 증적 |
| 원격 PostgreSQL | `15.8` — 이번 카탈로그 조회 |
| 파일 | `supabase/migrations/20260907163153_remote_schema.sql` |
| 크기 | **293,666 bytes** |
| 개행 | LF 9,270개 중 CRLF 211개 포함. 원격 함수 본문 등의 개행을 임의 정규화하지 않음 |
| 파일 mtime | **2026-09-08 01:31:59.128 KST** / `2026-09-07T16:31:59.128Z` |
| 캡처 시작/종료 시각 | 사용자 로그에 타임스탬프가 없어 정확한 값 미확인. 파일명·mtime을 명령 시작/종료 시각으로 바꾸어 기록하지 않음 |
| P0 카탈로그 관찰 | **2026-09-08 01:36:47.502079 KST** |
| 범위 카탈로그 관찰 | **2026-09-08 01:36:53.938630 KST** |

baseline 전체 SHA-256:

```text
9a3001929bf264ba68e783680bcc4f64846c5ee10bad11472998465b3b2b8b34
```

사용자가 비밀번호를 재설정했다고 보고한 사실과 이번 캡처 성공은 구분한다. 비밀번호 값은 요청·취득·출력·저장하지 않았다. 재설정 자체와 기존 DB 직접 연결 소비처의 설정 갱신 여부는 이 검토에서 확인하지 않았다. 사용자 동작을 기술 담당자가 수행한 것으로 기록하지 않는다.

## 3. 실제 캡처 범위와 누락

| 파일에 명시된 객체 | 개수 | 원격 `public` 카탈로그와 비교 |
|---|---:|---|
| 테이블 | 86 | 개수 일치 |
| 뷰 | 14 | 개수 일치 |
| 함수 | 44 overload / 43개 이름 | overload 개수 일치 |
| 명시적 sequence | 35 | 이번 원격 개수 대조 대상 아님 |
| 명시적 index | 116 | 이번 원격 개수 대조 대상 아님 |
| 추가 constraint | 214 — PK 82, UNIQUE 43, FK 89 | 이번 원격 개수 대조 대상 아님 |
| 행 trigger | 18 — 모두 `public` 테이블에 연결 | binding의 전체 원격 동등성 미검증 |
| policy | 157 | 지정 P0 정책만 별도 의미 대조 |
| RLS 활성화 테이블 | 86 | 파일의 전체 테이블 수와 일치 |

테이블·뷰·함수 정의는 모두 `public`에 있다. Coversong, Euro pricing, GTM, Threebody, 대학 면접, Epsilon, Megaport 및 소설/버전 플랫폼 등의 구조를 포함하므로 소설 전용 부분 baseline이 아니다. 임의로 다른 프로젝트의 테이블을 제거하지 않았다. 객체 개수 일치는 전체 객체 정의의 바이트 동일성 증명이 아니다.

독립 카탈로그에서 `auth`, `extensions`, `graphql`, `graphql_public`, `public`, `realtime`, `storage`, `vault` 스키마를 확인했다. 이들의 전체 정의가 파일에 포함된 것은 아니다. 이번 조회에서 별도의 추가 이름을 가진 사용자 custom schema는 발견하지 않았다.

주요 제외·의존 항목:

- `auth` 23개 테이블과 `storage` 8개 테이블은 파일에 없다. `auth.users(id)`에 대한 FK 25개와 `auth.uid()`·`auth.role()` 참조는 남아 있다.
- `auth`·`storage` 정책은 현재 카탈로그에서 0개다. 반면 `auth.users`의 `on_auth_user_created`, `on_auth_user_email_confirmed`, `on_auth_user_updated` 3개 trigger binding은 원격에 존재하고 이번 파일에는 없다. 호출되는 `public.handle_new_user`, `public.handle_email_confirmation`, `public.update_profile_login_time` 함수 정의만 포함됐다.
- `storage`의 관리용 trigger 4개도 카탈로그에 존재하고 파일에 없다. 원격 event trigger 6개도 이번 파일에 없다. `cron.job` 테이블은 관찰 시점에 없었다. job 명령·업무 행은 조회하지 않았다.
- extension 선언은 `pg_stat_statements`, `pgcrypto`, `pgjwt`, `supabase_vault`, `uuid-ossp` 5개다(파일 19–47행). 버전과 설치 스크립트는 캡처하지 않는다. 원격에는 `plpgsql`까지 포함해 6개가 있으며 정확한 버전은 [scope-review.json](scope-review.json)에 있다.
- `extensions` 스키마 생성과 role 정의·membership·속성은 파일에 없다. `vault` 스키마 생성 동작은 외부 extension control/script에 의존하므로 파일만으로 확정하지 않는다.
- 파일 7950행의 `ALTER PUBLICATION supabase_realtime OWNER TO postgres`는 기존 publication을 전제로 한다. publication 생성·구독 테이블 구성 전체는 이 파일에 없다.
- 원격의 다른 스키마 및 다른 생성자에 대한 `DEFAULT PRIVILEGES`는 카탈로그에서 추가로 확인되지만 파일은 `postgres/public`의 기본 권한 3종만 기록한다. 카탈로그 증적이 곧 이를 재생하는 SQL은 아니다.

원고 행, Auth 사용자 데이터, Storage 파일, Edge Functions 코드, 플랫폼 설정, 비밀 저장소는 확보하지 않았다. 이를 원고 백업 또는 전체 프로젝트 복원본으로 부르지 않는다. CLI의 추가 `--schema auth,storage` 안내는 실행하지 않았다.

## 4. 지정 P0 정의와 현재 유효 권한 대조

두 SQL은 각각 `BEGIN READ ONLY`, 10초 statement timeout을 사용했다. 시스템 카탈로그와 `has_*_privilege`만 조회했으며 mutation RPC와 `fn_is_project_owner`를 실행하지 않았다. 아래는 이전 P0 보고서 재인용이 아니라 **이번 01:36:47 KST 관찰**이다.

| 대상 | 파일의 주요 행 | 현재 원격 메타데이터 및 파일의 명시적 정의 |
|---|---|---|
| `agent_access_tokens` | RLS 7536 / ACL 8404 | RLS on, 정책 없음, PUBLIC·anon·authenticated 테이블/열 접근 없음, service_role ALL |
| `novel_documents` | 7775 / 7778 / 9014–9016 | RLS on, anon·authenticated SELECT만 허용, `novel_documents_public_read` SELECT USING true, service_role ALL |
| `paragraph_version_lineage` | 7782 / 9020 | RLS on, 정책 없음, PUBLIC·anon·authenticated 직접 접근 없음, service_role ALL |
| `paragraph_versions` | 7785–7790 / 9024–9026 | RLS on, 브라우저 SELECT만 허용, content_units와 소유자 helper에 의존하는 SELECT 정책, service_role ALL |
| `revision_content_map` | 7824–7829 / 9066–9068 | RLS on, 브라우저 SELECT만 허용, revision_snapshots와 소유자 helper에 의존하는 SELECT 정책, service_role ALL |

다섯 테이블 모두 owner는 `postgres`, FORCE RLS는 false, 별도 column ACL은 없었다. PUBLIC의 테이블 ACL은 비어 있었다. anon·authenticated의 테이블 권한과 모든 열에 대한 접근 가능성을 별도로 검사했고 INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER 권한은 없었다. SELECT가 허용된 테이블의 실제 행 가시성은 정책·의존 객체에 달려 있으며 업무 행은 읽지 않았다.

| 정확한 RPC 시그니처 (`public`) | 정의 행 | PUBLIC REVOKE / service_role GRANT 행 |
|---|---:|---:|
| `clone_revision_snapshot(uuid,text,text,text)` | 145 | 8147 / 8148 |
| `create_paragraph_checkpoint(uuid,uuid,uuid,text,text,text)` | 272 | 8158 / 8159 |
| `fn_complete_snapshot_copy(text,text)` | 482 | 8193 / 8194 |
| `lock_revision_snapshot(uuid)` | 899 | 8282 / 8283 |

네 함수 모두 현재 owner `postgres`, `SECURITY DEFINER`, PUBLIC·anon·authenticated EXECUTE false, service_role EXECUTE true다. 파일의 네 PUBLIC REVOKE는 **실제로 존재한다**. service_role만 GRANT된 사실 하나로 PUBLIC 실행 부재를 추론하지 않았다.

네 RPC 및 helper `fn_is_project_owner(uuid)`의 달러 인용 함수 본문을 파일에서 정확히 추출해 카탈로그 `prosrc` MD5와 비교했고 **5개 모두 일치**했다. 개행·공백을 정규화하지 않았다. 이는 선택된 함수 본문 대조이며 MD5를 전체 시스템의 보안 무결성 증명으로 사용하지 않는다. 파일 전체 보존은 SHA-256으로 검증했다.

role 속성과 membership도 읽었다. anon·authenticated는 superuser/bypassrls가 아니고, 이들이 service_role/postgres 권한을 상속하는 membership은 관찰되지 않았다. 반대로 `postgres`·`authenticator`가 브라우저 역할을 사용할 수 있는 membership과 service_role의 bypassrls는 현재 상태대로 기록했다. `pg_authid`의 비밀번호 해시는 조회하지 않았다.

### 남은 위험 — 원본을 수정하지 않음

1. **복원 대상의 기본 권한에 의존한다.** 파일에는 대상 5개 테이블/4개 RPC의 anon·authenticated에 대한 명시적 REVOKE가 없다. 깨끗한 생성 환경에서는 기대한 명시적 ACL을 구성하지만, 대상에 이미 넓은 기본 권한이 있으면 CREATE 시 부여된 브라우저 권한이 남을 수 있다. PUBLIC REVOKE는 특정 role에 직접 부여된 권한을 없애지 않는다. 파일 끝 9216–9239행의 넓은 기본 권한은 기존 객체에 소급되지 않지만, 대상 환경에 미리 있던 기본 권한은 생성 시 적용된다. 따라서 이 파일의 무조건 적용을 승인하지 않는다. [Supabase dump 권한 유의사항](https://supabase.com/docs/reference/cli/supabase-db-dump), [PostgreSQL 15 DEFAULT PRIVILEGES](https://www.postgresql.org/docs/15/sql-alterdefaultprivileges.html)
2. **고정 search_path 부재가 보존돼 있다.** 지정 네 RPC와 helper는 함수별 search_path가 설정되지 않았다. dump 상단의 세션 search_path 설정은 함수 실행 시 경로 고정이 아니다. 네 mutation RPC는 본문 자체에 소유자 승인 검사를 두지 않아 EXECUTE 제한이 중요하다. 임의로 SECURITY DEFINER나 함수 본문을 고치지 않았다.
3. **공개 읽기가 남아 있다.** novel_documents는 anon·authenticated SELECT USING true다. 또한 helper의 `owner_id = auth.uid() OR owner_id IS NULL` 조건(548행)은 소유자 없는 프로젝트도 허용하는 의미다. 실제 해당 행 존재 여부는 조회하지 않았으며 '소유자만 읽을 수 있다' 또는 '원고가 비공개다'라고 판정하지 않는다.
4. **다른 영역은 별도 검토 대상이다.** 파일 전체에는 SECURITY DEFINER 함수 17개, security_invoker를 명시하지 않은 뷰 14개가 있다. GTM 정책에는 `auth.users.raw_user_meta_data`를 이용하는 조건이 있다. 이번 지정 P0 확인이 전체 플랫폼의 보안 종료를 뜻하지 않는다.

## 5. 독립 로컬 재현을 수행하지 않은 이유

현재 파일만으로는 `auth.users`, Auth 함수, role 속성/상속, 관리 publication, extension 설치/기본 권한을 충실하게 갖춘 독립 PG15 환경을 재구성할 수 없다. 이들을 임의의 stub으로 대신하거나 기존 개발 DB를 초기화하지 않았다. 검토되지 않은 추가 bootstrap/설치 스크립트도 실행하지 않았다.

정적 검토에서는 최상위 데이터 INSERT/UPDATE/DELETE/COPY, DO/CALL, HTTP/cron/event trigger 실행문을 찾지 못했다. 파일의 최상위 SELECT는 search_path 설정이다. 그러나 extension 설치 스크립트와 제외된 관리 event trigger의 동작은 파일 밖에 있고 이번 검토로 검증되지 않는다. 함수 정의를 읽은 것은 함수 안의 업무 mutation을 실행한 것과 다르다.

파일은 `check_function_bodies=false`를 사용한다(9행). 예를 들어 `sync_all_rankings()`의 `competitions` 참조(1150행)는 캡처된 테이블/뷰 목록에 없으며, 존재하는 이름은 `coversong_competitions`다. 복원 성공만으로 함수 실행 성공을 보장할 수 없다. 해당 함수도 호출/수정하지 않았다.

또한 constraint·index·policy는 일반적으로 중복 실행을 방어하지 않고, 명시적 전체 transaction wrapper가 없으며 statement/lock timeout이 0으로 설정된다. 이 파일은 무조건 재실행 가능한 일반 업데이트 migration이 아니다.

따라서 승인서의 예외 조건에 따라 **`LOCAL_REPLAY_VERIFICATION=NOT_PERFORMED`**, **`SCHEMA_PERMISSION_EQUIVALENCE=NOT_VERIFIED`**로 남긴다. 이는 로컬 재생 실패 기록이 아니라 **시험 미실행**이다. 다음 단계는 빠진 관리 객체와 대상 생성자/default privileges를 포함한 독립 재현 환경 명세의 검토다. 이 보고서가 추가 캡처·설치·원격 실행을 승인하지 않는다.

## 6. 원격 이력과 변경 경계

| 관찰 | 이력 schema | schema_migrations | seed_files |
|---|---|---|---|
| 이전 독립 조회 2026-09-08 00:16:03.715554 KST | 없음 | 없음 | 없음 |
| 사용자 캡처 후 2026-09-08 01:36:47.502079 KST | 없음 | 없음 | 없음 |

두 관찰 사이에는 사용자의 인증 시도와 비밀번호 재설정이 있었다. 이전 관찰을 성공한 db pull 직전 즉시 조회로 표시하지 않는다. 사용자 로그의 `n`과 후속 카탈로그는 이력 미등록을 뒷받침하지만, 전체 DB·관리 객체·권한의 전후 동일성 또는 타 사용자의 동시 작업 부재를 증명하지는 않는다.

이번 기술 담당자 작업은 읽기 전용 메타데이터 조회와 새 보고 자료 생성이다. 원격 schema/ACL/업무 데이터/이력 변경, 원고·Reader·Version·lineage 변경, SQL 재생, 기존 개발 DB 변경은 수행하지 않았다. 사용자 본인이 한 DB 비밀번호 재설정은 별도의 보고된 원격 변경으로 구분한다. `db pull` 재실행, auth/storage 추가 pull, CLI/Docker 업그레이드, P0/Gateway/Recovery/Exact Import, Git commit/push/main 병합·배포도 하지 않았다.

## 7. 파일 보존·비밀값 검사·증적

이번 검토 시작 시 기존 6개 Scene publication 디렉터리와 이전 schema-baseline 보고 자료, 사용자 생성 `supabase/migrations/`가 untracked였다. tracked diff는 없었다. 새로 작성한 것은 이 보고 디렉터리뿐이다.

기존 Scene publication 디렉터리:

```text
reports/scene-publication/A0-CH1-SC1-RESTART-D1/
reports/scene-publication/A0-CH1-SC2-RESTART-D1/
reports/scene-publication/A0-CH2-SC1-RESTART-D1/
reports/scene-publication/PRO-CH2-SC1-RESTART-D1/
reports/scene-publication/PRO-CH3-SC1-RESTART-D1/
reports/scene-publication/PRO-CH3-SC2-RESTART-D1/
```

baseline은 원본 바이트·파일명을 그대로 유지했다. `supabase/config.toml`은 492 bytes / SHA-256 `036acf9475213ca71f725ab15fc2605cd17277ced6ba8d19a0aa2a9c748c7a19`로 이전 관찰과 같다. `.temp/cli-latest`도 이전 후속 보고의 8 bytes / SHA-256 `777fd6d651101226cf5d67775d803518c5e94912772c3f936a458353b58ec9d1`와 같다. 과거 CLI 연결 때 발생한 캐시 변경 사실은 이전 보고서에 그대로 남겨 두었다.

전체 baseline을 메모리에서 검사해 JWT, 알려진 provider 키 패턴, private key, 비밀번호 포함 URL, Bearer/Basic 리터럴, credential 리터럴 할당, 긴 token형 SQL 문자열 후보를 찾았다. 검출값 대신 파일·줄·유형만 출력하도록 했으며 결과는 0건이었다. 함수/DEFAULT/COMMENT/URL도 전체 파일 검사에 포함된다. 이는 패턴 기반 검사로 모든 비밀값의 부재를 증명하지 않으며 사용자 DB 비밀번호, 원격 업무 행, Vault 내용, 기존 저장소 전체는 검사하지 않았다.

로컬 검증기의 `PASS`는 파일 해시·범위 개수·지정 함수 본문·저장된 카탈로그 P0 항목에 대한 검사다. SQL 재생 PASS 또는 종합 접근 통제 감사 PASS로 해석하지 않는다. Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 최소 권한·짧은 읽기 전용 트랜잭션 원칙을 적용하여 캡처/현재 권한/복원 가능성을 별도로 판정했다.

증적:

- [사용자 생성 baseline 원본](../../../supabase/migrations/20260907163153_remote_schema.sql)
- [P0·권한·role·이력 확인 SELECT](catalog-review.sql), [독립 조회 결과](catalog-review.json)
- [포함/제외 스키마·extension·trigger 확인 SELECT](scope-review.sql), [독립 조회 결과](scope-review.json)
- [읽기 전용 로컬 검증기](verify-local.cjs), [검증 결과](local-verification.json)
- [파일 해시·기존 증적 보존·최종 Git 상태·비밀값 검사](artifact-checks.json)

Supabase changelog Markdown 인덱스는 이번에도 도구의 content-type 제한으로 가져오지 못했다. CLI 공식 문서와 PostgreSQL 15 문서, 현재 파일 및 독립 카탈로그를 사용했으며 전체 changelog 검토 완료로 기록하지 않는다.

현재 사용자에게 추가 명령 실행을 요구하지 않는다. **원격 이력 등록과 배포는 계속 미실행이며, 다음 승인 전까지 baseline을 적용하지 않는다.** 원고 편집은 이 기술 검토와 독립적으로 진행할 수 있다.
