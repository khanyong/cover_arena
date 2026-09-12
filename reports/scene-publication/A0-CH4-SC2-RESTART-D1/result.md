# A0-CH4-SC2-RESTART-D1 — The Absolute Boundary 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 “진행해줘”를 직전 H02 실제 반영 확인에 대한 명시적 실행 지시로 기록했다. APPROVED H02의 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문만 작업본과 기존 Reader 원격 DB에 반영했다. 본문 교정·재분할·제목 변경·지시문 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| localhost가 사용하는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 원문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 본문·표제·노트·앞뒤 경계 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 기록은 **2026-09-08 22:07:10.540054 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **22:08:26.047809 KST**에 수행했다. 화면 확인은 **22:10:28 KST까지** 완료했다.

## 대상과 승인 본문

| 항목 | 값 |
|---|---|
| 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 4: Escape Velocity |
| Scene | Scene 2: The Absolute Boundary |
| 관계형 Scene | 3d005e08-1f42-521b-be86-b6fb3efe0326 |
| 관계형 경로 | act-3/ch-4/sc-2 |
| 부모 Chapter | 488dbea9-afbc-50f1-99dc-434ee94f828c |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-3 |
| Reader Scene / JSON 경로 | 03a2c338 / {chapters,3,scenes,1} |
| 승인 본문 | 281블록 / 3,112단어 / 19,175 bytes |
| 독립 수식 | 0개 — uncertainty = 0도 일반 노트 문장 |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 SHA-256:

```text
cf95b85dd1283ef777a752c91075f3e148a938bc4787518f123dcb9882b312f2
```

첫 문장은 `The horizon had begun to pale before Ian could place the aircraft on a map.`, 마지막 문장은 `And because the choice felt like relief, he mistook it for a conclusion.`이다.

원본 H02와 사본의 바이트도 비교했다. 포함 블록을 실제 순서대로 LF LF로 연결하고 끝 LF 하나를 붙였으며 철자·공백·따옴표·시각·문장부호를 정규화하지 않았다. 전체 281개 블록 동일성을 첫·마지막 문장만으로 대신하지 않았다.

실제 제목·부모 계층·ID·현재 원문으로 대상을 식별했다. 직전은 Departure Horizon이며 마지막 문장은 `Then he closed the notebook without labeling it at all.`이다. 직후는 ACT 1 / Chapter 1: Atmospheric Exile / Scene 1: The Calculus of Isolation(Reader 74eb2b3c), 첫 문장은 `Three years after Geneva, Ian Yoo had reduced his life to systems that could fail independently.`다. 앞뒤 내용을 별도 조회했고 제목·다른 Scene을 변경하지 않았다.

## 기존본 차이와 보존

반영 전 양쪽 본문은 각각 **738개 블록·3,765단어**였다. PDF 독해 해시를 DB 기준값으로 대신하지 않았다.

- 작업본 SHA-256: `e0f299ba9bfe4d338a426586f5d4f4be05475239c77caffb15fdd4a0fa81d51f`
- Reader SHA-256: `68cae66fe119e04562f129a1ddb018e24263e5ef27e4722fd674ff103ae83709`

유일한 차이는 기존 155번의 Kim Ji-man(Reader) / Yoo Ji-man(작업본)이었다. 기존 Version 3b116464-ec09-487b-8aea-4d84a9d451c3의 canon_normalization·CANON_DECISION_FAMILY_NAMES_001 이력과 이전 Version a833c843-c744-5ad5-8259-c76dd2b7ab76을 독립 조회했다. 이전 Version의 본문이 역사적 Reader와 정확히 같았다. 설명되지 않는 차이는 없었다.

작업본은 정규화된 기존 상태로 체크포인트에, Reader는 역사적 이름을 포함한 전체 Scene JSON 그대로 publicationHistory에 각각 보존했다. 비교 계산에서만 차이를 구분했으며 과거 이력의 이름을 자동 교정하지 않았다.

| Version 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 103개 |
| 새 Version | 178개 — rewrite 88, merge 90 |
| 새 lineage | 418개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 281개 |
| 제외 매핑 | 457개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 217개 |
| 전체 작업본 매핑 | 45,647개 유지 |

초기 후보를 문맥별로 검토하고 기내 대화·후반 철학 대화의 이동 및 확장 부분을 조정했다. 동일 보호 문구는 해당 발화 위치의 기존 Version을 재사용했다. 반면 다른 문맥의 짧은 동일 문구를 가져와 Unit을 바꾸지 않았다. 낮은 어휘 유사성의 관계는 저장 위치 교체 이력이며 문학적 직접 유래를 단정하지 않는다. 실제 계획은 [plan.json](plan.json), 선택 기록은 [mapping-review.json](mapping-review.json)이다.

계획 조정 중 로컬 중복 Unit 검사가 한 차례 중복 선택을 차단했다. 충돌하는 대화 위치를 재검토하여 281개 고유 Unit 검사에 통과한 확정 계획만 SQL에 넣었다. 이 준비 오류는 DB 쓰기나 적용 시험 오류가 아니다. 후보 스크립트 재실행 결과로 확정 계획을 대체하지 않는다.

제외 매핑은 is_included=false, 위치 100000 + 기존 위치로 보존하고 기존 Version 및 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A0_CH4_SC2_RESTART_D1
ID: c8702edd-609e-467f-8fac-d41684161a13
State: locked / Kind: audit / Maps: 45647
Canonical/current-release/primary-working: false
```

이는 작업본 매핑 보존본이며 전체 DB·시스템 백업이나 scene_matrices 복제본이 아니다. 기존 잠긴 기준본·Version·lineage·content_units·scene_matrices를 보존했다. 대상 Scene이나 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot 단어 수는 **211,993 → 211,340**으로 갱신했다. 제외 행까지 포함한 매핑을 parent(NULLS FIRST)·position·unit 순으로 정렬한 unit_id:body_hash:position 항목을 |로 연결해 계산한 manifest SHA-256은 다음과 같다. 이전 집계는 체크포인트에 보존하고 기존 Snapshot 지정을 유지했다.

```text
712913aefeccdc0e1dc95ba10f5c31e273c52670cc66560bbc81a3f2429752af
```

## 시험·실행·독립 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 제한된 잠금·짧은 트랜잭션 지침을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 참고했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 전체 검토 완료로 기록하지 않는다.

1. 대상·현재 원문·전체 Reader 문서·매핑·이전 적용 여부·Canon 차이·승인 payload를 사전조건으로 검사했다. 기존 적용 체크포인트와 해당 D1 Version 기록은 없었다.
2. **22:05:56.234017 KST** 시작 ROLLBACK 시험이 모든 검사를 통과했다. 이때 임시 체크포인트는 최종 저장본이 아니다.
3. **22:07:01.516324 KST** 독립 조회에서 조회 시각을 제외한 전체 사전조건 유지와 해당 체크포인트·신규 Version 0개를 확인했다.
4. 동일 SQL을 실제 COMMIT하고 별도 읽기 전용 조회로 원문·보존본·범위·Version 연결을 검증했다. 적용 시험과 COMMIT 오류는 없었다.
5. 로컬 검증기의 사전·사후 검사가 모두 PASS다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

같은 Reader 문서의 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 해시가 사전 해시와 같았다. 이는 계산이며 실제 복원이 아니다. 다른 Reader 문서, 대상 밖 작업 매핑, 기존 Version, content_units·scene_matrices·기존 기준본 보존과 Reader의 실제 Version ID, 새 Version의 base_version_id·순서 있는 부모 연결을 검사했다.

다른 Scene 본문·제목·매핑·Reader 내용 변경은 없다. 명시된 체크포인트 추가, 대상 publication 메타데이터와 Snapshot 집계 갱신은 수행했다.

## localhost 기술 확인과 인계

기존 로그인 Google Chrome에서 실제 Reader를 새로고침한 뒤 접근성 상태와 화면을 확인했다.

- 직전 Departure Horizon의 마지막 문장 이후 **[v1] Scene 2: The Absolute Boundary**와 승인 첫·둘째 문단.
- OBSERVATIONS AND RECORDS 및 여섯 항목, UNCONFIRMED INFERENCES 및 다섯 항목.
- At complete information, uncertainty = 0.의 일반 텍스트 표시와 No proof / No experiment / No theorem.
- INVARIANTS와 일곱 항목, Find the variables no institution can rewrite.
- 결말 세 블록과 이후 ACT 1 / Atmospheric Exile / The Calculus of Isolation 및 그 첫 문장.

화면 크기가 바뀌어 최신 창 상태를 다시 확인했다. 확장 프로그램 팝업이 일시적으로 상단을 가렸으나 후속 화면은 가림 없이 확인했다. 편집 제어·인증 복사·새 로그인·토큰 조작은 하지 않았다. 화면 캡처는 도구 응답으로 관찰했고 별도 이미지 파일은 저장하지 않았다. 전체 문자·순서·문단 경계는 DB 바이트 비교로 별도 검증했다. [v1]은 반영 표시이며 사용자 정독 완료 표시가 아니다.

[localhost — The Absolute Boundary](http://localhost:3000/novel/quantum-vibration-novel/en#scene-03a2c338)

기존 Chrome을 승인 본문의 시작에 두었다. ACT 0 → Chapter 4 → [v1] Scene 2에서 정독할 수 있다. 사용자 최종 검수는 대기 상태다.

공유 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면과 다른 API 경로는 이번에 검증하지 않았다. 다른 Scene·제목·잠긴 이력·애플리케이션 코드·스키마·권한·RLS·보안·Gateway·Migration·Git·배포·Notion은 변경하지 않았다. 기존 로컬 작업도 보존했다.

## 증적

- [착수 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 조회](preflight.sql), [사전 원문·매핑](preflight.json), [Canon 이전 Version](canon-preflight.json), [앞뒤 경계](boundaries-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json)
- [독립 조회 SQL](readback.sql), [COMMIT·독립 재조회](db-readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이며 재실행하지 않는다.** 복원·중복 반영·Scene 자동 잠금은 승인하지 않는다.
