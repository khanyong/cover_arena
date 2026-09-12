# A2-CH3-SC3-RESTART-D1 — Test Forty-Two 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

수행 유형은 **실제 신규 반영**이다. 사용자의 명시적 최종 승인·실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 변경 없이 Supabase 작업본과 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다. 제목·마커·승인문·편집 해설·부록은 본문에 넣지 않았다.

| 단계 | 실제 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 별도 읽기 전용 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| 활성 Version `word_count` | 233개 모두 본문 토큰과 일치 |
| 기존본·Version 연결·대상 밖 불변성·집계 | 검토 범위 내 PASS |
| localhost 기술 확인 | **PARTIAL** — Reader와 ACT 2 / Chapter 3 메뉴 확인, 대상 본문 화면은 제어 표면 제한으로 미확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한·인증·애플리케이션 변경 | 수행하지 않음 |

DB 저장과 독립 검증은 완료됐다. 화면 도구 제한을 이유로 정확히 저장된 원고를 복원하거나 중복 적용하지 않았다. 직전 Scene의 C01과 과거 `apply.sql`·`apply-correction.sql`도 재실행하지 않았다.

## 승인 원문과 실제 대상

| 항목 | 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 작품 content project ID | `707e3ae1-0817-467a-bb42-5401c646151e` |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Act ID | `97ada920-0018-5af7-8b60-c0228f0c7ff4` |
| Chapter | Chapter 3: Math vs Metal |
| Chapter ID | `793afd2f-abf2-5f36-94b3-ccc52bff9edd` |
| Scene | Scene 3: Test Forty-Two |
| 관계형 Scene ID | `ab3816ac-7ba0-5dc7-a779-26ddf714fb0e` |
| 관계형 경로 | `act-5/ch-3/sc-3` |
| 작업 Snapshot | `66cda81f-6a3a-4c8b-a226-c7169ffd2710` / B1_v1.1_STRUCT_DRAFT |
| 영어 Reader document | `quantum-vibration-novel-en-act-5` |
| Reader Scene / JSON 경로 | `7b33b295` / `{chapters,2,scenes,2}` |
| 승인 블록 | 233개 — 산문·대화·표시 225개, 독립 수식 8개 |
| 독립 수식 위치 | 12·14·16·18·26·118·120·122번 |
| 수식 제외 편집 단어 수 | **3,361** |
| 전체 공백 토큰 | **3,406** |
| 본문 크기 | **22,894 bytes** |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

원본 APPROVED H02와 [보존 사본](source-handoff.txt)은 바이트 단위로 같다. 전체 전달 파일은 **123,433 bytes**, SHA-256은 다음과 같으며 본문 전용 해시와 구분한다.

```text
ace246cfef9775b1672daf0a8342192f750345f1b359a7fe54f5efd49d97aaa7
```

마커 사이 원본·[승인 본문](approved.md)·[작업본 재조회](db-working-readback.md)·[Reader 재조회](db-reader-readback.md)의 SHA-256은 모두 같다.

```text
e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8
```

첫 문장은 `The tungsten cylinder weighed 19.61 kilonewtons.`이고 마지막 문장은 `Tomorrow they would give it a horizontal force.`다. 첫·마지막 문장만으로 동일성을 대신하지 않고 전체 233개 블록을 실제 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 비교했다. 영문·수식·수치·따옴표·대시·공백·개행을 정규화하지 않았다.

[블록별 대조표](approved-block-checks.json)는 H02 제8.A절 기준으로 각 블록의 위치·종류·전체 토큰·bytes·SHA-256을 보존한다. 여덟 수식은 각각 하나의 display 블록으로 처리했다. 수식 전체를 제외한 편집 통계 3,361과 저장용 전체 공백 토큰 3,406을 분리했다.

실제 제목·부모 계층·ID·현재 원문·Reader 배열 위치를 조회해 대상을 식별했다. 같은 Reader Scene ID가 기본 언어 문서에도 있으므로 ID 하나만으로 쓰지 않고 영어 문서와 JSON 경로를 함께 사전조건으로 사용했다. 기본 언어 문서의 같은 Scene은 변경하지 않았으며 사후 MD5가 사전값과 같다.

직전 Scene은 The Current-Sharing Boundary(Reader `ec639075`)이며 전체 본문 SHA-256 `759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77`, 마지막 문장은 `First, they would measure what it took to hold the cylinder still.`다. 직후는 Chapter 4 / The Weightless Block(Reader `7999ed7c`)이며 첫 두 문장은 `The tungsten cylinder was still there the next morning.` / `Ian found that reassuring.`이다. 앞뒤 Scene과 제목은 변경하지 않았다.

## 사전 상태와 기존본 보존

아래 시각은 모두 **2026-09-13 KST**다. 트랜잭션 시작 기록은 정확한 COMMIT 완료 시각과 구분한다.

| 관찰·실행 | KST 시각 |
|---|---|
| 전체 원문·매핑 사전 조회 | 01:07:23.892494 |
| 계층·범위·trigger 재확인 | 01:10:40.194278 |
| ROLLBACK 시험 시작 | **01:17:00.919647** |
| 시험 단계 완료 | 01:17:14.727682 |
| 시험 후 독립 무변경 조회 | **01:18:21.677125** |
| 실제 COMMIT 트랜잭션 시작 | **01:18:58.991162** |
| 실제 실행 단계 완료 | 01:19:08.357591 |
| 최종 독립 본문·집계 재조회 | **01:21:14.161404** |
| 대상 밖 추가 범위 재조회 | 01:24:56.673096 |

반영 전 작업본과 영어 Reader는 정확히 같은 **942개 논리 블록·29,908 bytes·4,277개 전체 공백 토큰**이었다. Reader에서는 한 paragraph의 content 안에 942개 논리 블록이 저장돼 있었다. 기존 활성 942개 Version의 `word_count`는 모두 각 본문의 공백 토큰과 일치했다. Canon 차이와 설명되지 않는 최신 원문 차이는 없었고, 이번 D1의 기존 Version·체크포인트·publication도 없었다.

양쪽 기존 본문 SHA-256:

```text
11047e39eee7f186b95b7739faf1dd3257f426e854bd30db41a945e7777cf9e0
```

작업본 변경 직전 전체 45,647개 매핑과 Snapshot 집계를 다음 audit checkpoint에 보존했다.

```text
Checkpoint: PRE_A2_CH3_SC3_RESTART_D1
ID: 4eade0a2-efdb-4be3-857b-ae43c44d6326
State: locked / Kind: audit / Mappings: 45,647
word_count: 201,892
manifest: d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f
Canonical/current-release/primary-working: false
```

보존 매핑의 `snapshot_id`만 현행 ID로 바꾸어 계산한 전체/대상 해시가 각각 사전값 `e6c5a1fce6eb0f0469aed156932f655f` / `1a2aa1e8a12b64de4351b2049e8c0d07`과 일치했다. 이는 작업본 매핑·집계 보존본이며 전체 DB·시스템·`scene_matrices` 백업이 아니다.

영어 Reader의 기존 Scene 전체 JSON은 대상 Scene `publicationHistory`에 그대로 보존했다. 보존 Scene MD5 `ba751d09e278fc87f0205de568b6373e`는 사전값과 같고, 현재 Reader 문서에서 그 Scene을 계산상 되돌려 얻은 문서 MD5 `2e92af0f9c82ded6901148a9e77131a0`도 사전 문서와 같다. 이는 검증 계산이며 실제 복원이 아니다.

## 저장 변화와 Version·계보

| 항목 | 실제 결과 |
|---|---:|
| 기존 Version 재사용 | 64개 |
| 새 Version | 169개 — rewrite 64, merge 105 |
| 새 lineage | 587개 — rewritten_from 64, merged_from 523 |
| 신규 content unit | 0개 |
| 포함 매핑 | 233개 |
| 제외 매핑 | 709개 — 삭제 없음 |
| 재사용·계보 부모에 쓰이지 않은 기존 단위 | 291개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 새 audit checkpoint / Reader 보존 항목 | 각 1개 |

233개 승인 블록과 기존 942개 블록의 문맥을 검토했다. Monday 06:08 보정과 합산 support 정의, tungsten·자기력 상한, Test Forty-One 지지 상태, 저진폭 34 N 편차와 phase scramble, 두 직렬 센서의 비가산성, 질량 비교와 operational `gamma_eff`, Friday ramp, 0.08 kN 잔류, release run의 slack chains·열린 primary contact, 마지막 notebook 제한 문장을 연결했다.

반복되는 `"I know."`, `"Good."`, `"Yes."`, `"No."`, `"He added:"`, `0.08 kN` 등은 문자열 일치만으로 재사용하지 않고 대화 주체와 실험 단계가 맞는 위치를 선택했다. 여덟 수식은 승인된 multiline display 경계가 기존과 달라 모두 새 Version으로 처리했다. 낮은 어휘 유사성의 계보는 저장 위치 대체 이력이며 문학적 직접 유래의 단정이 아니다. 모든 새 Unit 연결과 부모 Version은 대상 Scene 안에 한정됐다.

[plan.json](plan.json)은 확정 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기다. [mapping-review.json](mapping-review.json)에 전체 검토 범위와 중복 문구 결정을 기록했다. 후보 계획의 문맥 검토 후 조정은 0건이었으며 후보 재실행 결과를 확정 계획으로 대신 사용하지 않는다.

제외 매핑은 `is_included=false`, `position=100000+기존 position`으로 보존하고 기존 Version과 나머지 필드를 유지했다. 기존 942개 Version 전체 행 해시는 사전·사후 같고 기존 대상 lineage는 0개였다. 기존 전체 lineage 11,181개의 행 해시도 사전값 `65c018741f37588b387457722df127cb`와 같다. 현행 Scene과 작업 Snapshot은 자동 잠그지 않았다.

## Snapshot 집계

| 집계 | 사전 | 사후 | 변화 |
|---|---:|---:|---:|
| 대상 Scene 저장 Version 합 | 4,277 | **3,406** | −871 |
| 대상 Scene 실제 공백 토큰 | 4,277 | **3,406** | −871 |
| 대상 밖 저장 기여 | 197,615 | **197,615** | 0 |
| 대상 밖 실제 공백 토큰 | 197,661 | **197,661** | 0 |
| Snapshot 저장값·Version 합 | 201,892 | **201,021** | −871 |
| 전체 실제 공백 토큰 | 201,938 | **201,067** | −871 |
| 대상 밖 기존 불일치 | 7개 / 46 | **7개 / 46** | 0 |

201,021이나 201,067을 목표 상수로 기록하지 않았다. 사후 Snapshot `word_count`는 현행 포함 매핑을 `paragraph_versions`와 INNER JOIN한 실제 `sum(word_count)`로 계산했다. 이번 Scene의 활성 233개는 저장 합과 실제 토큰이 모두 3,406이며 개별 불일치가 0개다. 대상 밖 7개 Version의 기존 46 차이는 이번 승인 범위 밖이므로 그대로 유지했다.

사후 전체 매핑은 포함 33,165·제외 12,482개다. 포함 중 null-Version 98개는 대상 밖에 있고 INNER JOIN에서 제외된다. 실제 JOIN 행·서로 다른 매핑·서로 다른 Version은 모두 33,067개이며, 누락된 non-null Version 참조와 JOIN 뒤 null `word_count`는 0개다.

manifest는 제외 매핑도 포함하며 Version은 LEFT JOIN한다. null-Version은 body hash `none`, 정렬은 parent(NULLS FIRST)·position·unit, 항목은 `unit_id:body_hash:position`이다. 저장값과 독립 재계산값은 다음과 같다.

```text
5bb112d2129f199afa8e5e7a43465b88a772cffd2285b87262d9aacd7f141456
```

작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

## 시험·COMMIT·독립 검증

Supabase·PostgreSQL 절차의 독립 재조회·제한된 잠금·짧은 트랜잭션 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 참고했다. Supabase changelog Markdown은 도구의 content-type 제한으로 취득하지 못했으며 읽었다고 보고하지 않는다.

1. 실제 대상·계층·현재 원문·전체 Reader 문서·942개 매핑·기존 적용 부재·직전 C01 연결을 조회했다. 현재 쓰기 대상의 trigger와 함수 정의를 읽었고 관찰된 보호 함수는 기존 Version 변경, 잠긴 매핑 변경, Snapshot 잠금 해제를 차단하는 내부 함수였다.
2. 승인 원문→추출 본문→블록별 대조표→확정 계획→실제 SQL payload의 전체 바이트·블록·수식·토큰 동일성을 로컬에서 검증했다. `word_count`는 escape 모호성이 없는 `[[:space:]]+`로 계산했다.
3. 사전값을 조건으로 둔 동일 SQL의 제한적 ROLLBACK 시험이 PASS했다. 임시 checkpoint `a5037785-6781-498a-aed2-5cf230d6e852`는 롤백됐다.
4. 시험 후 별도 읽기에서 신규 Version·lineage·checkpoint가 모두 0건이고, 작업본·Reader 기존 해시, 45,647개 매핑, Snapshot 집계, C01 연결, 대상 밖 집계가 사전값과 같음을 확인했다.
5. 시험본과 종결문만 다른 SQL을 한 번 COMMIT했다. 시험·COMMIT에는 DB 오류가 없었다.
6. 커밋과 별도의 읽기 전용 SQL, 233개 행별 재조회, 로컬 검증기로 양쪽 전체 원문, Version 연결, `word_count`, 보존본, 집계와 대상 밖 범위를 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
active233WordCountsCorrect: true
versionLinksVerified: true
checkpointEqualsPreimage: true
readerHistoryEqualsOld: true
outsideSceneUnchanged: true
preexistingLineageUnchanged: true
otherDocumentsAndSnapshotsUnchanged: true
defaultReaderAndMatricesUnchanged: true
c01Unchanged: true
aggregatesVerified: true
manifestVerified: true
```

Reader의 233개 `revisionVersionId`가 작업본 활성 Version과 위치별로 모두 일치한다. 169개 신규 Version의 본문·`base_version_id`·change_type과 587개 부모 연결의 순서·relation_type도 확정 계획과 일치한다. 기존 942개 Version, 기존 11,181개 lineage, 다른 Reader 문서, 새 checkpoint를 제외한 다른 Snapshot, 대상 밖 작업 매핑, `content_units`, `scene_matrices`, 기본 언어 Reader의 대상 Scene 해시는 사전값과 같다. 전체 시스템 백업이나 모든 잠긴 Snapshot에 대한 의미 감사로 확대하지 않는다.

최초 커밋 후 읽기 전용 보고 쿼리는 Reader 상위 필드 비교식의 연산자 괄호가 모호해 쓰기 없이 종료됐다. 괄호를 명시해 재조회한 뒤, whole-body 토큰 표시가 끝 LF를 빈 요소로 세는 것을 발견했다. 이는 저장값이 아니라 조회 표시식 문제다. 명시적 공백 trim으로 고친 최종 재조회가 3,406을 반환했고, 별개의 233개 Version별 합계도 처음부터 3,406이었다. 이 경과와 최종 쿼리를 [readback.json](readback.json)에 기록했다.

## localhost 기술 확인과 사용자 인계

[localhost — Test Forty-Two](http://localhost:3000/novel/quantum-vibration-novel/en#scene-7b33b295)

`agent-browser` 스킬 절차를 적용했으나 실행 파일이 없었고 실행 환경의 `curl`은 localhost:3000에 연결되지 않았다. native CUA로 기존 Google Chrome의 영어 Reader 탭을 식별하고, 비활성화된 탭을 선택해 새로고침했다. 실제 화면에서 영어 Reader 애플리케이션, ACT 2: THE IMPOSSIBLE INVESTMENT 메뉴와 Chapter 3: Math vs Metal 항목을 확인했다.

그 뒤 대상 anchor로 이동하려는 Chrome 입력이 `noWindowsAvailable`로 실패했고 제어 가능한 IAB 표면도 제공되지 않았다. 따라서 다음 항목은 **커밋 후 대상 화면에서 미확인**이다.

- `[v1] Scene 3: Test Forty-Two` 제목과 승인 첫·마지막 블록
- 여덟 독립 수식의 렌더링과 원시 `$$` 미노출
- 보정·phase scramble·직렬 센서·`gamma_eff`·0.08 kN·release run·notebook 표시 구간
- 직전 The Current-Sharing Boundary 및 다음 The Weightless Block과의 화면 경계
- 새로고침 뒤 Chapter 3 단어 카운터

따라서 localhost 기술 확인은 **PARTIAL**이다. 위 항목의 저장 원문·순서·문단 경계·Version 연결은 독립 DB 재조회로 확인했지만 화면 확인으로 대신 표시하지 않는다. 인증 상태·브라우저 프로필·localhost 서버·애플리케이션 설정은 변경하지 않았다. 화면 도구 제한을 이유로 정확한 저장 결과를 복원하거나 중복 적용하지 않았다.

localhost와 Chrome 제어가 가능해지면 위 링크를 열거나 ACT 2 → Chapter 3 → **[v1] Scene 3**에서 정독할 수 있다. `[v1]`은 반영 표시이며 사용자 최종 수용 표시는 아니다. 사용자 최종 정독·수용은 계속 대기다.

공유 원격 영어 Reader DB를 갱신했으므로 localhost 전용 저장이라고 부르지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 제목·다른 Scene·기존 불변 Version/계보·잠긴 이력·스키마·보호 trigger·권한·RLS·인증정보·보안·Gateway·Recovery·Migration·공용 코드·Notion·Git·배포는 변경하지 않았다.

## 증적

- [사용자 실행 지시](authorization.md), [APPROVED H02 사본](source-handoff.txt), [승인 본문](approved.md), [블록별 제8.A 대조표](approved-block-checks.json)
- [사전 요약](preflight-summary.json), [사전 fingerprint](preflight-fingerprints.json), [사전 Reader Scene](preflight-reader-scene.json), 사전 활성 Version 목록 `preflight-active-001-200.json` 외 4개, [trigger·제약 확인](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [사전 검증기](verify-local.cjs), [사전 PASS](local-verification-precommit.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험 SQL](trial.sql), [시험 PASS](trial.json), [시험 후 조회](rollback-check.sql), [시험 후 무변경 결과](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회 결과](readback.json), 활성 233개 행별 조회 `readback-active-001-060.json` 외 3개, [추가 범위 조회](scope-readback.sql), [추가 범위 결과](scope-readback.json)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md), [사후 검증기](verify-readback.cjs), [사후 PASS](local-verification.json), [산출물 검사](artifact-checks.json), [localhost 확인·한계](ui-check.json)

**`apply.sql`은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·과거 C01 재실행·현행 Scene 자동 잠금은 하지 않았다. 최종 상태는 사용자 localhost 최종 검수 대기다.
