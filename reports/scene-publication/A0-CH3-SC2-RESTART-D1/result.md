# A0-CH3-SC2-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록하고, 전달 TXT의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문만 Supabase 작업본과 기존 Reader DB에 실제 반영했다. 본문 교정·문단 재분할·마커와 해설 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| localhost가 사용하는 기존 Reader 원격 DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 원문과 바이트 단위 일치 |
| localhost 기술 화면 확인 | 완료 — 기존 로그인 Chrome 새로고침, 지정 표시·앞뒤 경계 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한 변경 | 수행하지 않음 |

실제 트랜잭션 시작 기록은 **2026-09-08 17:23:09.286557 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **17:24:04.194602 KST**, 화면 확인 완료는 **17:29:55.738 KST**다.

## 대상과 승인 원문

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 3: The Contradictions of the Ledger |
| Scene | Scene 2: The Inverted Logistics |
| 관계형 Scene | 4d4f7754-aff7-5887-ac2f-36ceb02921c8 |
| 관계형 경로 | act-3/ch-3/sc-2 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-3 |
| Reader Scene / JSON 경로 | 6e1f0f9c / {chapters,2,scenes,1} |
| 승인 블록 | 310개 |
| 공백 구분 단어 수 | 3,902개 |
| 본문 크기 | 24,808 bytes |
| 독립 수식 | 0개 |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 원문과 양쪽 재조회 원문의 SHA-256:

```text
fde75311c37b9458d4ad9909b2d9a83dfc707b54813e788a033a3b9b6fa87f30
```

첫 문장은 `The second clock was not a clock.`, 마지막 문장은 `He had learned how to distrust a timeline without inventing a replacement.`이다. 따옴표·대시·시각·문장부호·공백을 정규화하지 않았다. 모든 포함 블록을 위치 순서로 LF LF로 연결하고 마지막 LF 1개를 붙여 바이트 대조했다.

직전 The Thermal Timeline의 현행 승인 해시 `049eb40ff20319a1cb96abe3eeb39f5bc30d82cda5ca1da31ce2fbe79b53119b`와 마지막 `Find another clock.`을 확인했다. 직후 Chapter 4: Escape Velocity / Departure Horizon의 첫 문장 `The decision to leave Korea was not made in panic.`도 확인했다. 제목·계층·ID·원문으로 식별했고 추정 배열 위치로 실행하지 않았다.

## 기존본 보존과 Version 처리

반영 전 실제 작업본과 Reader는 **954개 블록·4,709단어**로 원문이 바이트 단위로 같았다. Canon 차이나 설명되지 않는 차이는 없었다. PDF 독해본 해시를 DB 기준값으로 대신 쓰지 않았다.

양쪽 기존 DB 원문 SHA-256:

```text
27af750d9172d89154b1a255d3c68c12e41af50c2b23e6d021e2a4100a768bbb
```

| 항목 | 결과 |
|---|---:|
| 기존 Version 재사용 | 43개 |
| 새 Version | 267개 — rewrite 162, merge 105 |
| 새 lineage | 576개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 310개 |
| 제외 매핑 | 644개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 335개 |
| 작업본 전체 매핑 | 45,647개 유지 |

동일한 문구도 다른 발화 위치라면 같은 Version으로 간주하지 않았다. 승인 82번의 `"Yes."`는 질문 문맥이 달라 새 Version으로 처리했고, 284번은 아버지의 답 존재에 관한 기존 발화 위치를 재사용했다. 이동된 지도 설명과 마지막 여덟 자료의 통화 메모·공개 조사 연대기 위치도 검토했다. 상세 선택은 [mapping-review.json](mapping-review.json)과 [plan.json](plan.json)에 있다. 낮은 어휘 유사성의 교체 계보는 저장 위치 대체 기록이며 직접적인 문학적 유래라는 판단이 아니다.

`prepare-plan.py`는 초기 후보 산출기다. 실제 실행 계획은 문맥 검토와 수동 조정을 반영한 plan.json이며, 후보 스크립트 재실행 결과를 확정 계획으로 대체하지 않는다.

제외 매핑은 `is_included=false`, 위치 `100000 + 기존 위치`로 보존하고 기존 Version 및 나머지 매핑 필드를 유지했다. 새 본문 310개라는 이유로 새 Version 310개를 생성하지 않았다.

```text
Checkpoint code: PRE_A0_CH3_SC2_RESTART_D1
Checkpoint ID: 373b5e91-99b2-42d4-88d4-07a080e76af0
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working: false
```

체크포인트는 전체 작업본 매핑 보존본이며 전체 DB·시스템 백업이나 scene_matrices 복제본이 아니다. 기존 Reader Scene 전체 JSON은 대상 Scene의 publicationHistory에 그대로 보존했다. 기존 잠긴 기준본·Version·lineage·content_units·scene_matrices는 변경하지 않았다. 승인 Scene이나 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot 단어 수는 **213,331 → 212,524**로 갱신했다. manifest는 제외 행까지 포함한 전체 매핑을 parent(NULLS FIRST)·position·unit 순서로 정렬하고 `unit_id:body_hash:position`을 `|`로 연결한 문자열의 SHA-256이다.

```text
4d3ab7f51122c93e1b9c515faefd5746a3089068972a39b6091faa804df8bd43
```

이전 집계는 체크포인트에 보존했다. 기존 canonical/current-release/primary-working 지정은 유지했다.

## 시험·실행·독립 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 제한된 잠금·짧은 트랜잭션 지침을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 참고했다. Supabase changelog Markdown은 도구의 content-type 제한으로 취득하지 못했으며 전체 검토 완료로 기록하지 않는다.

1. 대상·현재 본문·전체 Reader 문서·매핑·이전 적용 여부·승인 payload를 검사했다.
2. 17:21:56.791579 KST에 시작한 동일 SQL의 ROLLBACK 시험이 모든 불변조건을 통과했다.
3. **17:22:44.381179 KST**의 독립 재조회에서 조회 시각을 제외한 전체 사전조건이 같고 해당 체크포인트·새 Version이 0개임을 확인했다.
4. 같은 SQL을 COMMIT했다. 적용 시험과 실제 COMMIT의 오류는 없었다.
5. 별도 읽기 전용 SELECT로 원문·보존본·대상 밖 데이터·Version 연결을 재조회했다. 로컬 검증기의 사전·사후 검사도 PASS다.

준비 중 Canon 차이 목록이 비어 있는데 선택적 이력 SELECT에 빈 IN()을 구성한 읽기 전용 구문 오류가 1회 있었다. 쓰기 없이 종료됐으며 양쪽 기존 원문이 정확히 같아 Canon 차이 이력 조회는 필요하지 않았다. 이 오류는 적용 시험이나 COMMIT 실패가 아니다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

같은 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 해시가 사전 해시와 일치했다. 이는 검증 계산이며 실제 복원이 아니다. 다른 Reader 문서, 대상 밖 작업 매핑, 기존 대상 Version, 기존 기준본, content_units·scene_matrices 보존도 검사했다. 새 Version의 base_version_id와 순서 있는 부모 연결, Reader의 실제 Version ID를 대조했다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용 변경이 없다는 뜻이다. 명시된 체크포인트 추가, 대상 Scene publication 메타데이터와 작업 Snapshot 집계 갱신은 수행했다.

## localhost 기술 확인과 사용자 인계

브라우저 연결 도구는 처음에 `No browser is available`을 반환했다. 이후 CUA의 기존 로그인 Google Chrome 접근은 성공하여 실제 Reader를 새로고침했다. 인증정보 복사·새 로그인·토큰·권한 조작은 하지 않았다.

접근성 트리와 실제 화면에서 확인한 내용:

- 사이드 메뉴와 본문 제목의 **[v1] [Scene 2: The Inverted Logistics]**.
- 직전 `Find another clock.` → 새 Scene 제목 → 승인 첫 문장·둘째 문단.
- 보험 표제 `CHANGE IN OPERATIONAL RISK AREA / GOVERNMENT-PRIORITY MOVEMENT`와 효력 시각.
- broker 문구 `Client requests accelerated repositioning due to anticipated domestic contingency activation.`.
- 날짜와 기록 유형이 붙은 시간표 14개 항목의 개별 문단.
- 여덟 자료 항목의 순서와 개별 문단.
- `CAUSE: UNKNOWN`, 승인 마지막 문장.
- 다음 Chapter 4 / Departure Horizon 제목과 첫 문장.

관찰 구간의 문단 간격을 확인했고, 화면 캡처는 도구 응답에서 직접 관찰했으나 별도 이미지 파일로 저장하지 않았다. 전체 310개 블록의 문자·순서·경계는 화면 관찰이 아닌 DB 재조회 바이트 비교로 검증했다. 화면의 **6,768단어는 Chapter 3 전체**(Scene 1의 2,866 + 이번 Scene 2의 3,902)다. [v1]은 수정본 반영 표시이며 사용자 최종 검수 완료 표시는 아니다.

[localhost — The Inverted Logistics](http://localhost:3000/novel/quantum-vibration-novel/en#scene-6e1f0f9c)

기존 로그인 Chrome을 해당 Scene의 시작 부분에 열어 두었다. 전체 정독 화면의 ACT 0 → Chapter 3 → **[v1] Scene 2**로 이동해 정독할 수 있다. 사용자 확인 전에는 최종 검수 대기 상태를 유지한다.

기존 공유 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면 및 다른 API 경로는 이번 작업에서 검증하지 않았다. 별도 배포·접근 범위 확대는 하지 않았다.

이번에는 애플리케이션 코드·제목·다른 원고·스키마·RLS·권한·보안·Gateway·Migration·Notion·Git·배포를 변경하지 않았다. 기존 배지 코드와 다른 로컬 작업은 보존했다.

## 증적

- [착수 지시](authorization.md), [전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 조회](preflight.sql), [사전 원문·매핑](preflight.json), [앞뒤 경계](boundaries-preflight.json)
- [확정 적용 계획](plan.json), [문맥 검토](mapping-review.json), [후보 산출 스크립트](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json)
- [독립 재조회 SQL](readback.sql), [커밋·독립 재조회](db-readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [로컬 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 복원이 필요하면 보존본을 기준으로 별도 승인된 절차를 마련한다. 이 보고서는 자동 복원·중복 반영·Scene 자동 잠금을 승인하지 않는다.
