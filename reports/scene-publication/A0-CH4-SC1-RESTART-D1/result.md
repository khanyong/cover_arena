# A0-CH4-SC1-RESTART-D1 반영 결과

## 후속 독립 재확인 — 2026-09-08

**A0-CH4-SC1-RESTART-D1 — 기술 반영 완료 / 사용자 localhost 최종 검수 대기**

이번 사용자 지시에 따라 Departure Horizon을 다시 식별하고 읽기 전용으로 재조회했다. 아래 최초 실행 기록은 유지하며, localhost의 기존 PARTIAL 판정은 이번 기술 확인 완료로 갱신한다.

- 대상 식별 조회: **19:09:58.378728 KST**. ACT 0 → Chapter 4: Escape Velocity → Scene 1: Departure Horizon의 실제 부모 계층과 제목을 확인했다.
- 관계형 Scene: `63e8557e-16c2-509b-a3f6-067a1aa257bc`, 경로 `act-3/ch-4/sc-1`.
- Reader: `quantum-vibration-novel-en-act-3` / Scene `ce917762` / JSON `{chapters,3,scenes,0}`.
- 양쪽 전체 본문 독립 재조회: **19:10:06.044915 KST**. 원본 H02 마커 사이 본문과 작업본·Reader 전체를 정규화 없이 바이트 대조해 모두 일치했다. **218개 블록·2,705단어·16,872 bytes**, SHA-256 `a8ef637b2cf6f1b15450d696f6cd4d5572f43080b6abeb29b3b500b8fe7a6ade`다.
- 조회 시각을 제외한 전체 재조회 결과가 해당 Scene의 기존 커밋 후 증적과 동일했다. 보존 이력·잠긴 체크포인트 `c1b85e17-e228-457d-927a-c77666f9aae0`·기존 생성 Version 171개·lineage 412개도 유지됐다. **이번 추가 Version·lineage·체크포인트는 모두 0개**이며 DB 쓰기는 수행하지 않았다.
- 기존 로그인 Chrome을 새로고침하고 Chapter 4 제목, **[v1] Scene 1: Departure Horizon**, 승인 첫 문장·둘째 문단·다섯 계획 표제를 실제 화면에서 확인했다. 직전 Scene의 마지막 문장 뒤에 이어지는 시작 경계도 확인했다.
- 승인 마지막 문장 `Then he closed the notebook without labeling it at all.` 직후 **Scene 2: The Absolute Boundary**와 `Dawn reached the aircraft somewhere over Central Asia.`가 표시되는 화면 경계까지 확인했다. 이전 화면 미확인 사항은 해소됐다. 전체 문자 동일성은 화면 확인과 별도로 DB 바이트 대조로 검증했다.
- 기존 Chrome을 Departure Horizon 시작 부분에 두었다. 사용자 최종 정독은 여전히 대기이며 외부 접근 검증·배포·권한 변경·다른 Scene 재적용·복원은 하지 않았다.

이번 증적: [전체 독립 재조회](recheck-readback.json), [대조·화면 확인 결과](recheck-result.json). Supabase·PostgreSQL 스킬의 독립 검증 및 제한된 읽기 원칙을 적용했다. changelog Markdown은 이번에도 content-type 제한으로 취득하지 못했다.

아래 실행 시각·체크포인트·집계는 **Departure Horizon의 최초 실제 반영 기록**이다. The Inverted Logistics의 실행 자료를 이 장면의 증적으로 대신 사용하지 않았다.

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 확정·반영 지시를 [authorization.md](authorization.md)에 기록했다. 승인 전달서의 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 작업본과 기존 Reader 원격 DB에 반영했다. 본문 교정·문단 재분할·제목 변경·지시문 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 원문과 바이트 단위 일치 |
| localhost 기술 화면 확인 | PARTIAL — 본문·주요 표시 확인, 다음 Scene과의 화면 경계 미확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작 기록은 **2026-09-08 18:45:29.594919 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **18:46:49.278728 KST**에 수행했다.

## 대상과 승인 원문 동일성

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 4: Escape Velocity |
| Scene | Scene 1: Departure Horizon |
| 관계형 Scene | 63e8557e-16c2-509b-a3f6-067a1aa257bc |
| 관계형 경로 | act-3/ch-4/sc-1 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-3 |
| Reader Scene / JSON 경로 | ce917762 / {chapters,3,scenes,0} |
| 승인 블록 | 218개 |
| 공백 구분 단어 수 | 2,705개 |
| 본문 크기 | 16,872 bytes |
| 독립 수식 | 0개 |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문과 양쪽 재조회 본문의 SHA-256은 모두 같다.

```text
a8ef637b2cf6f1b15450d696f6cd4d5572f43080b6abeb29b3b500b8fe7a6ade
```

첫 문장은 `The decision to leave Korea was not made in panic.`, 마지막 문장은 `Then he closed the notebook without labeling it at all.`이다. 저장된 포함 블록을 실제 순서대로 LF LF로 연결하고 마지막 LF 1개를 붙여 비교했으며 철자·공백·문장부호를 정규화하지 않았다. 원본 전달 파일과 사본도 바이트 단위로 같음을 확인했다.

실제 제목·계층·ID·저장 원문으로 대상을 식별했다. 직전 Scene은 The Inverted Logistics, 다음 Scene은 The Absolute Boundary(Reader 03a2c338)이며 다음 첫 문장은 `Dawn reached the aircraft somewhere over Central Asia.`다. 다음 장면 식별은 DB 조회로 확인했으며 아래 화면 확인과 구분한다.

## 기존본 차이와 보존

반영 전 양쪽 원문은 각각 644개 블록·3,236단어였다.

- 기존 작업본 SHA-256: `89d123cd62afa93356afd55440fff769e926922376c649cf186005e540b673df`
- 기존 Reader SHA-256: `d1e0add47670697def430df63f9350e5ace792bde4333e142210674799c5bb63`

차이는 기존 위치 3의 Yoo Seo-yeon / Jeon Seo-yeon, 261·277의 Mrs. Yoo / Ms. Jeon뿐이었다. 실제 기존 Version의 canon_normalization·CANON_DECISION_FAMILY_NAMES_001 이력과 이전 Version을 독립 조회하여 역사적 Reader 표현과 일치함을 확인했다. 설명되지 않는 차이는 없었다.

작업본 체크포인트는 정규화된 기존 작업본을, Reader publicationHistory는 역사적 표현을 포함한 기존 Scene 전체 JSON을 각각 그대로 보존했다. 비교 계산을 위한 Canon 차이 처리를 기존 이력 수정에 사용하지 않았다.

| Version 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 47개 |
| 새 Version | 171개 — rewrite 89, merge 82 |
| 새 lineage | 412개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 218개 |
| 제외 매핑 | 426개 — 삭제하지 않음 |
| 재사용·부모 연결 없는 기존 단위 | 186개 |
| 작업본 전체 매핑 | 45,647개 유지 |

후보 산출 후 218개 승인 블록을 기존 문맥과 대조하고 이동된 계획·일정·출국 대화·탑승 구간의 계보를 검토했다. 확정 계획은 [plan.json](plan.json), 선택 근거는 [mapping-review.json](mapping-review.json)이다. 낮은 어휘 유사성의 교체는 저장 위치 대체 이력이며 문구의 직접적인 문학적 유래를 단정하지 않는다. 모든 Unit·부모 Version은 대상 Scene 안에 한정했다. 후보 스크립트 재실행 결과를 확정 계획으로 대신 사용하지 않는다.

제외 매핑은 is_included=false, 위치 100000 + 기존 위치로 보존하고 기존 Version과 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A0_CH4_SC1_RESTART_D1
ID: c1b85e17-e228-457d-927a-c77666f9aae0
State: locked / Kind: audit / Maps: 45647
Canonical/current-release/primary-working: false
```

이는 전체 작업본 매핑 보존본이며 전체 DB·시스템 백업이나 scene_matrices 복제본이 아니다. 기존 잠긴 기준본·Version·lineage·content_units·scene_matrices는 유지했다. 승인 Scene이나 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot 단어 수는 **212,524 → 211,993**으로 갱신했다. 제외 행까지 포함한 매핑을 parent(NULLS FIRST)·position·unit 순서로 정렬하고 unit_id:body_hash:position 항목을 |로 연결한 SHA-256 manifest는 다음과 같다. 이전 집계값은 체크포인트에 보존했고 Snapshot 지정은 유지했다.

```text
9355ac4c591141ced98400bee0169ce074b0b5060764bf58ab3037d9c3188f42
```

## 실행과 독립 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 제한된 잠금·짧은 트랜잭션 지침을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 참고했다. Supabase changelog Markdown은 도구의 content-type 제한으로 취득하지 못했으며 전체 검토 완료로 기록하지 않는다.

1. 실제 대상·양쪽 원문·전체 Reader 문서·매핑·이전 적용 여부·승인 payload·세 Canon 차이의 이전 Version을 사전조건으로 검사했다.
2. **18:44:23.260669 KST**에 시작한 동일 SQL의 ROLLBACK 시험이 통과했다.
3. **18:45:13.888811 KST**의 독립 조회에서 조회 시각을 제외한 전체 사전조건이 동일하고 해당 체크포인트·새 Version이 0개임을 확인했다.
4. 같은 SQL을 COMMIT하고 별도 읽기 전용 조회로 저장 결과를 검증했다. 적용 시험과 COMMIT 오류는 없었다.
5. 로컬 검증기의 사전·사후 검사 모두 PASS를 확인했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

전체 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 해시가 사전 문서 해시와 같았다. 이는 검증 계산이며 실제 복원이 아니다. 다른 문서·대상 밖 작업 매핑·기존 Version·기준본·content_units·scene_matrices 보존과 Reader의 실제 Version ID, 새 Version의 base_version_id·순서 있는 부모 연결을 검사했다.

대상 밖 Scene 본문·제목·매핑·Reader 내용 변경은 없다. 명시된 체크포인트 추가, 대상 Scene publication 메타데이터와 작업 Snapshot 집계 갱신은 수행했다.

## localhost 화면 확인과 인계

기존 로그인 Google Chrome에서 Reader를 새로고침하고 접근성 트리와 실제 화면으로 다음을 확인했다.

- 사이드 메뉴와 본문 제목의 [v1] Scene 1: Departure Horizon.
- 직전 Scene 마지막 문장 이후 Chapter 4와 대상 Scene 제목, 승인 첫 문장·둘째 문단.
- ROUTE / LEGAL STATUS / DEPENDENCIES / FAILURE POINTS / TIME TO DEPARTURE 표제.
- CHOI JAE-HYUN 연락처 표제.
- 세 노트 문장, UNCONFIRMED, 승인 마지막 문장.
- 관찰 구간의 개별 문단 간격.

창 위치 변경에 따른 스크롤 오류 후 최신 상태로 재확인했다. 이후 사용자가 브라우저 화면을 변경한 상태가 관찰됐고 탭 선택도 사용자 상태 변경으로 거부되어 추가 조작을 멈췄다. **마지막 문장에서 다음 Scene 제목·첫 문장으로 이어지는 화면 경계는 미확인**으로 남긴다. 이 제한 때문에 정확히 저장된 원고를 복원하거나 중복 적용하지 않았다.

전체 218개 블록의 문자·순서·경계는 화면 관찰이 아닌 DB 재조회 바이트 대조로 검증했다. 화면 캡처는 도구 응답에서 관찰했으며 별도 이미지 파일로 저장하지 않았다. Chapter 카운터 **6,470단어**는 이번 Scene의 2,705와 다음 Scene의 3,765를 합한 값이다. [v1]은 반영 표시이며 사용자 최종 검수 완료 표시가 아니다.

[localhost — Departure Horizon](http://localhost:3000/novel/quantum-vibration-novel/en#scene-ce917762)

기존 로그인 브라우저에서 새로고침한 뒤 ACT 0 → Chapter 4 → [v1] Scene 1로 이동해 정독한다. 사용자 최종 확인 전까지 검수 대기 상태를 유지한다.

기존 공유 원격 Reader를 갱신했으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면과 다른 API 경로는 이번에 검증하지 않았다. 애플리케이션 코드·제목·다른 원고·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git·배포는 변경하지 않았고 기존 로컬 변경을 보존했다.

## 증적

- [착수 지시](authorization.md), [전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 조회](preflight.sql), [사전 원문·매핑](preflight.json), [Canon 차이 확인](canon-preflight.json), [앞뒤 경계](boundaries-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json)
- [독립 조회 SQL](readback.sql), [커밋·독립 재조회](db-readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [로컬 검증기](verify-local.cjs), [PASS 기록](local-verification.json), [화면 관찰·한계](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 복원·중복 반영·Scene 자동 잠금은 승인하지 않는다.
