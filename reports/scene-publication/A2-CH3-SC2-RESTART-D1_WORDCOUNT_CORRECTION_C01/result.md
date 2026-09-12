# A2-CH3-SC2-RESTART-D1 word_count 기술교정 C01 수행 결과

## 최종 판정

**word_count 기술교정 완료 / 승인 본문 불변 / 대상 밖 기존 46 차이 별도 미해결 / localhost 기술 확인 PARTIAL / 사용자 최종 정독 대기**

수행 유형은 **최초 한정 기술교정**이다. 사용자의 명시적 승인·실행 지시를 [authorization.md](authorization.md)에 기록하고, 승인서 [A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01](source-approval.txt)의 범위 안에서 실제 DB 교정을 완료했다.

기존 H02 원고를 재반영하거나 과거 `apply.sql`을 재실행하지 않았다. 오류가 확인된 활성 Version 142개에 대해서만 동일 본문·동일 `body_hash`·정확한 `word_count`의 새 `calibration` Version을 생성하고, 작업본과 영어 Reader의 대응 연결 142개를 같은 트랜잭션에서 바꿨다. 기존 Version·계보·본문은 UPDATE/DELETE하지 않았다.

| 단계 | 실제 결과 |
|---|---|
| 사전 대상·오류 집합 | 230개 활성 중 오류 142, 정상 88, 제외 585 — C01과 일치 |
| 제한적 ROLLBACK 시험 | PASS, 시험 뒤 교정 관련 행 0건 확인 |
| 실제 COMMIT | 새 Version 142·새 lineage 142·연결 142/142 교체 |
| Snapshot `word_count` | 활성 Version 합에서 200,000 → **201,892** 재계산 |
| 승인 본문 | 작업본·Reader 모두 21,404 bytes / SHA-256 불변 |
| localhost 기술 확인 | **PARTIAL** — Reader 창·ACT/Chapter 메뉴만 관찰, 커밋 후 대상 본문 화면 미확인 |
| 사용자 최종 정독 | 대기 |

## 대상과 승인 기준

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English / Book I |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Chapter | Chapter 3: Math vs Metal |
| Scene | Scene 2: The Current-Sharing Boundary |
| 관계형 Scene ID | `f69327d2-29d5-5118-aa1a-32ceac117618` |
| 관계형 경로 | `act-5/ch-3/sc-2` |
| 작업 Snapshot | `66cda81f-6a3a-4c8b-a226-c7169ffd2710` / B1_v1.1_STRUCT_DRAFT |
| 영어 Reader | `quantum-vibration-novel-en-act-5` |
| Reader Scene / JSON 경로 | `ec639075` / `{chapters,2,scenes,1}` |
| 원고 기준 | A2-CH3-SC2-RESTART-D1 / HANDOFF_H02 |
| 기술교정 | A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01 |

C01 승인서 사본은 원본과 같은 **56,254 bytes**, SHA-256 `5681ffe2daec2d4c6edc391d34e33a247689ca3275e096a04fa13ebfd19ac55a`다. 이 승인서에는 재적용할 원고 마커가 없으며, 본문 기준은 기존 H02를 유지했다.

교정 전·후 작업본 및 Reader 원고는 모두 **230블록·21,404 bytes**, SHA-256은 다음과 같다.

```text
759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77
```

첫 문장 `Aris erased Ian's field map.`과 마지막 문장 `First, they would measure what it took to hold the cylinder still.`뿐 아니라 230개 전체 블록의 문자·수식·공백·문단 경계를 대조했다. 로컬 H02 블록별 SHA-256, 작업본 Version 본문, Reader 활성 본문이 각 위치에서 모두 같았다.

## 사전조건과 확정 계획

최종 사전 요약 조회는 **2026-09-12 21:41:43.037984 KST**다. 그 뒤 생성한 행별 계획과 SQL을 별도 검증했고, 시험 후 다시 전체 핵심 사전조건을 확인했다.

| 사전 항목 | 값 |
|---|---:|
| 활성 연결 | 230 |
| D1에서 생성된 활성 Version | 147 |
| 오류 Version | **142** |
| 정상 연결 | **88** — 재사용 83 + D1 신규 정상 5 |
| 제외 매핑 | **585** |
| 오류 142개 기존 저장 합 | 952 |
| 오류 142개 정확한 합 | 2,844 |
| 정상 D1 5개 합계 S5 | **13** |
| 대상 Scene 저장 합 / 실제 토큰 | 1,291 / 3,183 |
| 대상 밖 저장 합 / 실제 토큰 | 198,709 / 198,755 |
| 교정 이력·동명 checkpoint | 0 / 0 |

[correction-plan.json](correction-plan.json)에 142개 각각의 위치·Unit·기존 Version·기존 base·기존/정확 `word_count`·본문 MD5/SHA-256·Reader 문단과 경로·새 직접 선행 연결을 기록했다. 같은 파일의 `stable_rows`에는 정상 88개 연결을 별도 불변 목록으로 기록했다. 제외 585개는 [세 개의 사전 목록](preflight-excluded-001-200.json)으로 보존했으며 나머지는 같은 이름의 `201-400`, `401-585` 파일이다.

스키마 재조회에서 `change_type='calibration'`과 `relation_type='rewritten_from'`이 허용되며 실제 기존 calibration 선례도 같은 조합을 쓰는 것을 확인했다. 새 enum·테이블·열·제약·trigger 없이 정상 이력 경로를 사용했다. 현재 사용자 trigger는 기존 Version UPDATE/DELETE, 잠긴 매핑 변경, Snapshot 잠금 해제를 차단하는 내부 보호 함수이며 관찰된 정의에 외부 호출은 없었다.

교정용 SQL은 escape 모호성이 없는 `[[:space:]]+`로 각 본문을 DB에서 다시 계산했다. 별도 로컬 검증은 JavaScript의 Unicode 공백 정규식으로 230개를 각각 계산하여 같은 결과를 확인했다. 같은 오류 계산을 두 번 재사용한 검증이 아니다.

## 보존·시험·실행

교정 직전 작업본 전체 45,647개 매핑과 Snapshot 집계를 다음 audit checkpoint에 보존했다.

```text
Checkpoint: PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01
ID: 0b8df80e-9bfb-4fdd-8e58-76e27f9c204e
State: locked / Kind: audit / Mappings: 45,647
word_count: 200,000
manifest: d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f
Canonical/current-release/primary-working: false
```

보존 매핑의 `snapshot_id`만 현행 ID로 바꾸어 계산한 해시가 사전 전체 매핑 해시와 일치했다. 이는 작업본 매핑·집계 보존본이며 전체 DB·시스템·`scene_matrices` 백업이 아니다. 영어 Reader의 교정 직전 Scene 전체 JSON과 기존 `publicationHistory`도 새 이력 항목에 그대로 보존했다. 기존 최초 반영 전 checkpoint `4ca3882a-2d13-4232-b26f-e91014ae2a03`은 변경하지 않았다.

| 단계 | KST 시각과 결과 |
|---|---|
| ROLLBACK 시험 교정 단계 시작 | 2026-09-12 **21:49:37.644923** — PASS |
| 시험 임시 checkpoint ID | `7218f64b-72fe-4aed-a5a5-a37883ff9015` — 롤백됨 |
| 시험 후 독립 무변경 조회 | **21:50:54.298242** — 교정 Version·lineage·checkpoint 0 |
| 실제 트랜잭션 기준 시각 `now()` | **21:51:15.896305** |
| 실제 교정 단계 `clock_timestamp()` | **21:51:15.913283** |
| 커밋 후 독립 재조회 | **21:53:00.245754** |

위 시각은 정확한 COMMIT 완료 시각과 구분한다. 시험 SQL과 실행 SQL은 마지막 `ROLLBACK`/`COMMIT`만 다르며, 성공한 실행물은 증적으로 보존하고 재실행하지 않는다.

준비 단계에서 읽기 전용 조회 오류가 두 번 있었다. 첫 대상 요약은 존재하지 않는 `public.projects`를 참조해 쓰기 없이 종료됐고, 첫 Reader fingerprint 식은 연산자 괄호가 없어 쓰기 없이 종료됐다. 괄호와 조회 범위를 바로잡은 후 성공한 값만 사전조건에 사용했다. 종합 preflight의 큰 응답은 DB 조회 자체는 완료됐지만 클라이언트 응답 한도에서 잘려, 같은 항목을 작은 독립 조회로 나누어 저장했다. ROLLBACK 시험과 실제 COMMIT에는 DB 오류가 없었다.

## 실제 저장 변화

| 항목 | 결과 |
|---|---:|
| 새 correction Version | **142** |
| 새 lineage | **142** — 각 `rewritten_from`, sequence 1 |
| 현행 작업본 Version 연결 변경 | **142** |
| 영어 Reader `revisionVersionId` 변경 | **142** |
| 정상 본문 연결 유지 | **88** |
| 제외 매핑 유지 | **585** |
| 기존 Version UPDATE / DELETE | **0 / 0** |
| 신규 content unit | **0** |
| Reader 보존 이력 추가 | 1 — history 1→2 |
| 현행 Scene·작업 Snapshot 자동 잠금 | 0 |

새 142개 Version은 각 오류 Version을 `base_version_id`로 직접 가리킨다. 본문과 `body_hash`는 선행 Version과 같고, `word_count` 합계는 2,844로 정확하다. 기존 오류 Version의 잘못된 저장 합계 952, 기존 `base_version_id`, 본문과 원래 514개 lineage는 불변으로 남았다. [correction-links-readback.json](correction-links-readback.json)에 142개 실제 old/new ID와 정상 88개 연결의 커밋 후 행별 대조가 있다.

Reader는 142개 문단의 `revisionVersionId`와 새 preimage 이력 1건만 바뀌었다. 문단 ID·활성 본문·`versions` 내용·순서·제목은 바뀌지 않았다. 경로별 비교 결과 `revisionVersionId` 변경 142, 그 밖의 문단 필드 변경 0, history를 제외한 Scene 상위 필드 변경 0이다.

## 독립 재조회와 집계 검증

커밋과 별개인 읽기 전용 SQL 및 로컬 검증기가 다음을 확인했다.

```text
active230WordCountsCorrect: true
workingEqualsApproved: true
readerEqualsApproved: true
correctionVersionsVerified: true
oldVersionsAndLineageUnchanged: true
checkpointEqualsPreimage: true
outsideScopeUnchanged: true
readerAllowedPathsOnly: true
```

| 집계 | 교정 전 | 교정 후 | 변화 |
|---|---:|---:|---:|
| 대상 Scene 저장 Version 합 | 1,291 | **3,183** | +1,892 |
| 대상 Scene 실제 공백 토큰 | 3,183 | **3,183** | 0 |
| 대상 밖 저장 기여 | 198,709 | **198,709** | 0 |
| Snapshot 저장값·Version 합 | 200,000 | **201,892** | +1,892 |
| 전체 실제 공백 토큰 | 201,938 | **201,938** | 0 |
| 저장값과 전체 실제 토큰 차이 | 1,938 | **46** | −1,892 |

Snapshot에 201,892를 상수로 기록하지 않았다. 현행 포함 매핑을 `paragraph_versions`와 INNER JOIN하여 `sum(word_count)`한 결과를 저장했고, 별도 읽기에서 저장값과 독립 합계가 다시 일치했다. manifest는 `unit_id:body_hash:position` 기반이므로 변경되지 않았으며 저장값과 독립 재계산값 모두 다음과 같다.

```text
d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f
```

대상 밖에는 전후 동일하게 포함 매핑 33,644개, 실제 JOIN 33,546개, 포함 null-Version 98개가 있다. 누락된 non-null Version 참조나 이번 범위의 JOIN 중복은 없으며, 기존 7개 Version의 저장 198,709 대 실제 198,755에서 남는 **46**은 그대로다. 이번 승인에 따라 그 7개와 Snapshot을 201,938에 맞추는 교정은 하지 않았다.

기존 D1 Version 147개의 전체 행 해시와 원래 lineage 514개의 해시는 사전·사후 동일하다. 대상 밖 작업 매핑, 다른 Reader 문서와 기본 언어 Reader, 다른 기존 Snapshot metadata, `content_units`, `scene_matrices` 해시도 사전값과 같다. 다른 모든 잠긴 Snapshot과 전역 lineage의 전수 의미 감사로 확대하지 않는다.

## localhost 기술 확인

[localhost — The Current-Sharing Boundary](http://localhost:3000/novel/quantum-vibration-novel/en#scene-ec639075)

`agent-browser` 실행 파일은 없었고 읽기 전용 `curl`은 localhost:3000에 연결되지 않았다. native CUA는 기존 Google Chrome의 영어 Reader 창을 식별하고 실제 화면에서 ACT 2: THE IMPOSSIBLE INVESTMENT와 Chapter 3: Math vs Metal 메뉴를 관찰했다. 그러나 새로고침·메뉴 입력이 `noWindowsAvailable`로 실패해 다음 항목은 커밋 후 화면에서 확인하지 못했다.

- `[v1] Scene 2: The Current-Sharing Boundary`와 승인 첫·마지막 블록
- 세 독립 수식 렌더링과 원시 `$$` 미노출
- 세 제어 계층 표제, GREEN/AMBER/RED, CURRENT-SHARING BOUNDARY
- 직전 Test Fourteen 및 다음 Test Forty-Two 화면 경계
- metadata-only correction Version ID에 대한 기존 UI 표시 방식

따라서 localhost 기술 확인은 **PARTIAL**이다. 이 항목의 저장 원문과 연결은 독립 DB 재조회로 검증했지만 화면 확인으로 대신 표시하지 않는다. 화면 도구 제한을 이유로 정확한 DB 교정을 복원하거나 중복 실행하지 않았다. 사용자 최종 정독·수용은 계속 대기다.

## 증적

- [사용자 실행 지시](authorization.md), [C01 승인서 사본](source-approval.txt)
- [사전 조회 SQL](preflight.sql), [사전 요약](preflight-summary.json), [스키마·trigger 확인](schema-preflight.json), [사전 fingerprint](preflight-fingerprints.json)
- [확정 행별 계획](correction-plan.json), [계획 생성기](prepare-correction-plan.cjs), [SQL 생성기](prepare-correction-sql.cjs)
- [사전 로컬 PASS](local-precommit-verification.json), [검증기](verify-correction.cjs)
- [ROLLBACK 시험 SQL](trial.sql), [시험 PASS](trial-result.json), [시험 후 조회 SQL](rollback-check.sql), [시험 후 무변경](rollback-check.json)
- [실제 실행 SQL — 재실행 금지](apply-correction.sql), [COMMIT 결과](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회](readback.json), [행별 old/new 연결](correction-links-readback.json)
- [사후 검증기](verify-readback.cjs), [사후 PASS](local-verification.json), [localhost 확인·한계](ui-check.json)

기존 최초 전송 오류, 성공한 재시험, 최초 원고 COMMIT과 독립 재조회의 경과는 원보고서에 그대로 보존했다. **과거 `apply.sql`과 이번 `apply-correction.sql`은 모두 이미 끝난 실행의 증적이므로 재실행하지 않는다.** 자동 복원·원고 재반영·중복 교정·현행 Scene 자동 잠금은 하지 않았다.
