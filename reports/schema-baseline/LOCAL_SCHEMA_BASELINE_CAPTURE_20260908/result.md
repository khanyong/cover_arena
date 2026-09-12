# LOCAL SCHEMA BASELINE — 이미지 확인·DB 비밀번호 입력 대기

## 1. 현재 결과

사용자가 다운로드한 지정 PostgreSQL 이미지의 digest와 `linux/arm64` 플랫폼을 실제 Docker 조회로 확인했다. 이미지 부재 문제는 해결됐다. 기존 승인 범위의 `db pull`을 시도했으나 **연결된 Supabase 프로젝트의 원격 DB 비밀번호를 로컬 프롬프트에 입력해야 하므로 입력하지 않고 중단**했다. 로컬 개발 DB의 비밀번호를 뜻하지 않으며, 비밀번호를 잘못 입력한 인증 실패도 아니다.

| 단계 | 결과 |
|---|---|
| 연결 대상 | `khanyong_projects` / `iklsghevdtqqkjuaympc` 유지 |
| 필수 이미지 | `public.ecr.aws/supabase/postgres:15.8.1.073` 확인 완료 |
| `LOCAL_SCHEMA_CAPTURE` | `FAILED` — CLI 시도는 했으나 비밀번호 입력 단계에서 중단, dump 미도달 |
| baseline 경로·bytes·SHA-256 | 없음 — migrations 전후 0개 |
| `STATIC_P0_REVIEW` | `NOT_STARTED` |
| `LOCAL_REPLAY_VERIFICATION` | `NOT_PERFORMED` |
| `REMOTE_HISTORY_REGISTRATION` | `NOT_PERFORMED` |
| 이력 등록 질문/응답 | 질문 미표시 / 응답 없음 — `n`을 입력했다고 보고하지 않음 |
| `HISTORY_VERSION_ALIGNMENT` | `NOT_CHECKED` |
| `SCHEMA_PERMISSION_EQUIVALENCE` | `NOT_VERIFIED` |
| `MANUSCRIPT_MUTATION_BY_TASK` | `NONE` |

이 문서는 [전날의 이미지 부재 중단 기록](../LOCAL_SCHEMA_BASELINE_CAPTURE_20260907/result.md) 이후의 재개 기록이다. 전날 파일은 역사적 증적으로 그대로 보존했다. 기술적 보류는 원고 편집 진행 여부와 무관하다.

## 2. 환경·이미지·시도 시각

- 작업 폴더: `/Users/M2proMini/Documents/khanyong_projects`
- branch: `chore/supabase-migration-baseline`
- 기존 CLI: `/usr/local/bin/supabase`, `2.22.6` — 버전과 `db pull --help` 재확인
- 설정 SHA-256: `036acf9475213ca71f725ab15fc2605cd17277ced6ba8d19a0aa2a9c748c7a19`, 492 bytes 유지
- 연결 `.temp/project-ref`: `iklsghevdtqqkjuaympc`
- 연결 `.temp/postgres-version`: `15.8.1.073`
- 원격 PostgreSQL: `15.8`
- 시도 시작: **2026-09-08 00:15:05.788470 KST**
- 시도 종료: **2026-09-08 00:15:11.165029 KST**

Docker 조회의 RepoDigest는 사용자 다운로드 로그와 일치했다.

```text
sha256:110e26cd699b88885de75950866ba04d03ee33b6b4275b6b79f7527abc86b637
```

이미지 ID는 `sha256:86ae7832477f3dcc2424542666e5dd605de9f0424c39094efadc386fff5efddb`이며, RepoDigest와 다른 식별자다. 플랫폼은 `linux/arm64`다. 다운로드는 사용자가 수행했으며 이번 재개 단계에서 담당자가 이미지 다운로드·Docker 업그레이드를 실행하지 않았다.

## 3. 실행과 비밀값 처리

새 [safe-pull.py](safe-pull.py)는 대상·branch·설정 해시·빈 migrations·기존 정확한 이미지와 dotenv 조건을 검사한 뒤 기존 CLI의 일반 `db pull` 한 번만 실행했다. CLI 버전 소스에서 초기 dump 분기는 shadow DB·과거 migration을 재생하지 않으며, 이력 질문에 `n`을 답하면 이력 갱신 분기로 가지 않음을 재검토했다. [초기 분기·이력 질문](https://github.com/supabase/cli/blob/v2.22.6/internal/db/pull/pull.go#L51-L106), [없는 이력 테이블의 읽기 처리](https://github.com/supabase/cli/blob/v2.22.6/pkg/migration/list.go#L19-L30)

실행 전 프로세스 환경과 CLI가 읽는 dotenv 후보를 검사했다. `SUPABASE_DB_PASSWORD`, `DB_PASSWORD`, registry 재정의 할당이 없었고, 값을 출력하지 않았다. 기존 `link`는 재실행하지 않았다.

실제 TTY에서 DB 비밀번호 질문을 감지했지만 비밀번호·빈 Enter를 보내지 않았다. 자동 시도를 중단하기 위해 SIGINT를 보낸 후 프로세스가 종료되지 않아 5초 뒤 SIGTERM으로 종료했다. CLI 프로세스 종료 코드는 `-15`이며, 래퍼의 정상적인 상태 보고 종료 코드와 구분한다. 이력 질문에는 도달하지 않았다.

원시 CLI 출력 160 bytes는 메모리에서만 처리하고 화면·파일·로그로 공개하지 않았다. 상태와 다음 해시만 기록했다.

```text
raw-output SHA-256:
7347a3d1061be925845c5cd87189c0bfaa89ac1fa112c06577a6fb61c4e18525
```

래퍼는 사용자 비밀번호를 받는 도구가 아니라 자동 실행을 안전하게 중단한 증적이다. 같은 래퍼를 다시 실행해도 비밀번호 질문에서 중단하므로 사용자에게 재실행하도록 안내하지 않는다.

## 4. 독립 확인과 한계

원격 카탈로그 확인은 새 `BEGIN READ ONLY` 트랜잭션과 10초 제한을 사용했다.

| 메타데이터 | 시도 전 00:12:51.924508 KST | 시도 후 00:16:03.715554 KST |
|---|---|---|
| `supabase_migrations` schema 존재 | false | false |
| `schema_migrations` table 존재 | false | false |
| `seed_files` table 존재 | false | false |
| PostgreSQL | 15.8 | 15.8 |

원고·Reader 업무 행은 조회·변경하지 않았다. 스키마·ACL·이력 등록·P0/Gateway/Recovery SQL·기존 개발 DB 변경은 수행하지 않았다. 이 표는 세 관리 객체와 DB 버전의 제한된 관찰이며 전체 DB·ACL 동일성, 다른 사용자의 동시 변경 부재를 증명하지 않는다.

생성 SQL이 없으므로 포함/제외 schema, 5개 P0 테이블의 ACL/RLS, 4개 RPC의 시그니처·실행 권한·search_path, role/default privileges/extension 의존성 및 함수·DEFAULT·COMMENT의 비밀값은 검토하지 못했다. 과거 P0 PASS를 새 실측으로 재사용하지 않았다. 독립 로컬 재현도 수행하지 않았다.

## 5. 로컬 변경·검증 자료

이번 재개 단계에서 추가한 파일은 이 디렉터리의 `safe-pull.py`, `capture-attempt.json`, `result.md`, `artifact-checks.json`이다. 실제 파일별 크기·SHA-256과 비밀값 패턴 검사 결과는 [artifact-checks.json](artifact-checks.json)에 기록한다. 검증 명세 자신의 해시는 제외한다.

기존 config와 연결 메타데이터 4개의 해시는 전날 기록과 같다. CLI 버전·도움말 재확인 직후 기존 `.temp/cli-latest` 캐시는 0 bytes, 시도 후에는 8 bytes였다. 이 캐시는 전날 최종 기록도 8 bytes였으나 이번 재개 명령을 하나도 실행하기 전 값은 측정하지 않았다. 기존 캐시의 부수 갱신을 새 파일로 보고하거나 기존 파일 변화가 전혀 없었다고 주장하지 않는다.

기존 Scene publication untracked 디렉터리 6개와 전날 보고 자료를 보존했다. tracked diff는 없으며 `supabase/migrations`도 여전히 비어 있다. 기존 untracked 전체 파일을 바이트 단위로 재감사했다는 뜻은 아니다. Git commit/push/merge·배포는 수행하지 않았다.

새 파일·기존 config의 비밀값 패턴 검사는 발견 건수와 한계만 보고하며 실제 일치 문자열을 출력하지 않는다. 생성 baseline이 없으므로 원격 함수 본문·SQL에 대한 비밀값 검사가 완료됐다고 주장하지 않는다.

## 6. 사용자에게 필요한 다음 단계

사용자는 프로젝트 폴더의 로컬 터미널에서 기존 CLI로 `db pull`을 한 번 실행하고, 연결된 Supabase 프로젝트의 원격 DB 비밀번호를 비표시 프롬프트에 직접 입력해야 한다. 비밀번호를 명령 인수·채팅·로그에 넣지 않는다. `--debug`, `--password`, `--yes` 옵션을 추가하지 않는다. DB 비밀번호가 없거나 오류가 나면 임의 reset·재발급·repair로 해결하지 말고 중단한다.

```bash
cd /Users/M2proMini/Documents/khanyong_projects
/usr/local/bin/supabase db pull
```

`Update remote migration history table? [Y/n]`이 나오면 **소문자 `n`을 입력하고 Enter**를 누른다. 빈 Enter나 `y`는 금지다. 다른 질문이나 이력 불일치가 나오면 중단하고 알린다. SQL 파일이 생성됐거나 오류가 나면 `db pull`을 다시 실행하지 않는다. 완료 후에는 완료 여부와 생성 SQL 파일명만 알려 주며 전체 SQL·로그를 채팅에 붙이지 않는다.

그 후 담당자가 파일 원본·해시·비밀값·캡처 범위·현재 원격 P0 메타데이터를 대조한다. 검토가 끝나기 전 baseline을 기존 DB에 실행하거나 Git에 올리지 않는다. 정상 로컬 캡처에 필요한 사용자 입력 단계이며 원격 이력 등록 승인을 새로 부여하는 절차가 아니다.

Supabase 스킬의 비밀정보 보호·적용 후 확인 원칙과 PostgreSQL 스킬을 참고하여, 비밀번호 자동 입력 대신 중단하고 독립 읽기 전용 메타데이터 확인으로 실행 상태를 구분했다.
