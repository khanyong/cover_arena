# A1-CH2-SC1-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 Supabase 작업본과 기존 Reader DB에 실제 반영했다. 본문·수식·문장부호·공백·문단 경계를 변경하지 않았고 제목·마커·승인문·해설은 본문에 넣지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 Reader 원격 DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 전체 본문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침, 수식·주요 표시·앞뒤 경계 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작 기록은 **2026-09-09 18:55:20.075288 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **18:55:58.309704 KST**, 화면 확인 기록은 **19:00 KST**다.

## 대상과 승인 원문 동일성

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| Act | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 2: The Epistemological Wall |
| Scene | Scene 1: Bureaucratic Suppression |
| 관계형 Scene | ae93c354-6b25-5549-a266-51d7cd9da5cd |
| 관계형 경로 | act-4/ch-2/sc-1 |
| 실제 Chapter 부모 | bf852d34-03cd-5d0d-9d14-2d044571acf0 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | 039dff61 / {chapters,1,scenes,0} |
| 승인 콘텐츠 블록 | 238개 — 산문·표시 235개, 독립 수식 3개 |
| 수식 위치 | 80·112·114 |
| 공백 구분 단어 수 | 3,012 — 독립 $$ 토큰 6개 제외 |
| 전체 공백 토큰 | 3,018 |
| 본문 크기 | 20,221 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 전체 SHA-256:

```text
5eb0175eb339f7d6987c85c931650493db8c7ad7aa92cbdf280d9c0cce0a0910
```

첫 문장은 `Sarah Hayes did not open the equipment case.`, 마지막 문장은 `But enough for another test.`다. 역사적 원문도 같은 경계 문장이므로 첫·마지막 문장만으로 동일성을 판정하지 않았다. 포함 매핑의 실제 순서대로 LF LF로 연결하고 끝 LF 1개를 붙인 전체를 정규화 없이 비교했다.

원본 H02와 source-handoff.txt의 전체 바이트도 같았다. 전달서 전체는 **54,375 bytes**, SHA-256 **9dc4f537bd9fa20a1b7cfb473083f048a78706db040df524865fbc49d68bec3b**이며 위 영문 본문 전용 해시와 구분한다.

제목·부모 계층·ID·현재 본문과 실제 Reader 배열을 조회해 식별했다. 직전 The Six-Month Correlation / Reader e1ea29cd의 전체 본문 해시도 전달서 기준 `0e2fa40afbe9646f9685a12c1dc8203dcf019c19fa6758c9df3abd1bf987df2b`와 일치했다. 직전 마지막 문장은 `The second clock had entered the observatory.`다.

다음 Scene은 Arrival and the Hidden Node / Reader f18137d0 / {chapters,1,scenes,1}이며 첫 문장은 `The Geneva data arrived at 04:18.`다. 이 시각은 소설 속 시각이지 DB 실행시각이 아니다. 실제 데이터 인계·개봉이 이어지는 다음 Scene은 수정하지 않았다.

## 기존본 보존과 Version 처리

반영 전 실제 작업본과 Reader는 **773개 블록**으로 전체 본문이 바이트 단위로 같았다. Canon 차이나 설명되지 않는 차이는 없었다. Reader 문단 배열 항목 1개 안에 전체 기존 Scene이 저장돼 있었다. PDF 전사본의 집계·해시를 DB 기준으로 대신 쓰지 않았다. 사전 조회에서 해당 D1의 기존 적용 Version·체크포인트는 없었다.

양쪽 기존 DB 본문 SHA-256:

```text
62a6f6e6633dfc4d3b0e6f05402b78b62b22a2d67521da0a24f099c468b60d20
```

| 항목 | 결과 |
|---|---:|
| 기존 Version 재사용 | 70개 |
| 새 Version | 168개 — rewrite 77, merge 91 |
| 새 lineage | 480개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 238개 |
| 제외 매핑 | 535개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 227개 |
| 작업본 전체 매핑 | 45,647개 유지 |

기존 전체 원문과 재사용 문맥을 읽고 초기 후보 매핑을 수동 검토했다. 자료 목록·장비 공개 순서, 최초 flag의 연대, 방향/주파수 결과 저장·대조 순서가 바뀐 부분은 실제 문맥에 맞춰 부모 관계를 연결했다. 승인 80번 잔차 수식은 기존 255번과 정확히 같아 재사용했다. 112·114번 수식은 각각 기존 PTA/광학 수식에 연결하되 승인 LaTeX가 달라 새 Version을 만들었다. 동일한 기술 노트 전문은 기존 Version을 재사용하고 한 블록으로 유지했다.

모든 Unit·부모 Version은 대상 Scene 안에 한정됐다. 낮은 유사성의 교체 계보는 저장 위치 대체 이력이며 문학적 직접 유래를 단정하지 않는다. 동일 발화 위치 여부를 문자 일치와 구분했다. 별도 에이전트의 독립 계획 검토를 수행했다고 주장하지 않는다.

확정 계획은 plan.json, 검토 기록은 mapping-review.json이다. prepare-plan.py는 초기 후보 산출기이며 재실행 결과를 확정 계획으로 대신 사용하지 않는다.

제외 매핑은 is_included=false, position=100000+기존 위치로 보존하고 기존 Version 참조와 나머지 필드를 유지했다. 227은 부모·재사용 연결 없는 단위 수이며 535개 제외 매핑 수와 다르다.

```text
Checkpoint: PRE_A1_CH2_SC1_RESTART_D1
ID: f1d5dfc3-0aa0-4d38-aeed-08333b27230e
State: locked / Kind: audit / Maps: 45647
Canonical/current-release/primary-working: false
```

변경 전 작업본 전체 매핑을 체크포인트에 복사했다. 기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했고 독립 재조회로 동일성을 확인했다. 이는 작업본 매핑 보존본이며 전체 DB·시스템 백업이 아니다. 기존 Version·잠긴 Snapshot·content_units·scene_matrices를 유지했다. 승인 Scene과 작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **210,392 → 209,806**으로 갱신했다. 포함 Version의 공백 토큰 합계라 독립 $$ 토큰도 포함하며 승인 단어 수 3,012와 구분한다. manifest는 제외 행도 포함해 parent(NULLS FIRST)·position·unit 순으로 정렬한 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다.

```text
ac7c9dca1a8d961e655013af375e0d3248b6dc12923afba828816a97fbcdc7e1
```

이전 집계·manifest는 체크포인트에 보존했고 작업 Snapshot의 기존 canonical/current-release/primary-working 지정은 유지했다.

## 시험·실행·독립 검증

Supabase 스킬의 독립 재조회와 PostgreSQL 스킬의 제한된 잠금·짧은 트랜잭션 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못해 검토 완료로 기록하지 않는다.

기존 절차의 검증 로직을 참고하되 현행 대상 ID·부모·경로·제목·Reader JSON 경로·사전값·본문·계획을 넣어 이번 대상 SQL을 새로 구성했다. 과거 실행 SQL 자체를 재실행하거나 과거 payload를 사용하지 않았다.

1. 승인 원본·본문·계획과 실제 SQL payload를 로컬 검증했다.
2. **18:54:16.734709 KST** 시작 동일 SQL의 ROLLBACK 시험이 통과했다.
3. **18:55:08.557680 KST** 별도 사전 조회에서 조회시각 외 전체 사전값 동일, 해당 Version·체크포인트 0개를 확인했다. 시험의 임시 체크포인트는 최종 저장본이 아니다.
4. 같은 적용 SQL을 COMMIT했다.
5. 별도 읽기 전용 SQL로 양쪽 전체 원문·보존본·연결·범위를 재조회했다. 사전·사후 로컬 검증 모두 PASS다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
oldTargetVersionsUnchanged: true
outsideWorkingMapUnchanged: true
otherDocumentsUnchanged: true
contentUnitsUnchanged: true
otherSnapshotMetadataUnchanged: true
sceneMatricesUnchanged: true
readerVersionLinksVerified: true
```

전체 Reader 문서에서 대상 Scene을 보존된 이전 Scene으로 대체해 계산한 해시가 사전 문서 해시와 같았다. 실제 복원이 아닌 검증 계산이다. 새 Version의 base_version_id·유형·순서 있는 부모 관계, 238개 Reader Version 연결, 제외 매핑 필드 보존을 대조했다. 기존 모든 lineage의 전수 해시 검사를 했다고 주장하지 않는다. 기존 lineage 수정·삭제는 하지 않았다.

준비 과정에서 후보 스크립트의 숫자 치환이 예상 해시 리터럴 일부에 영향을 주어 로컬 단언이 실패했다. 정확한 해시로 고친 뒤 통과했다. 후보 stdout이 한 차례 잘려 충분한 출력 범위로 재취득했고, 계획 파일 교체 patch 1회가 거부돼 유효한 update patch로 저장했다. 모두 원격 쓰기 전 로컬 준비 오류이며 승인 원문은 변경되지 않았다. 원격 ROLLBACK 시험·COMMIT 오류는 없었다.

대상 밖 본문·제목·Reader·작업 매핑 변경은 없다. 체크포인트 추가, 대상 Scene publication 메타데이터, 작업 Snapshot 집계 갱신은 명시된 변경이다.

## localhost 기술 확인과 사용자 인계

기존 로그인 Google Chrome에서 Reader를 새로고침하고 접근성 트리와 실제 화면으로 확인했다. 브라우저 검증 스킬의 탐색→상태 재조회→관찰 절차를 CUA의 기존 앱 연결에 적용했다.

- 사이드 메뉴와 본문 제목의 **[v1] Scene 1: Bureaucratic Suppression**.
- 직전 마지막 문장 → Chapter 2 → Scene 1 제목 → 승인 첫·둘째 블록의 실제 화면 경계.
- 다섯 NULL, ALTERNATIVE, Stage 1–3의 개별 접근성 블록.
- 19:21·23:46·09:00과 baseline 재현 완료 문구.
- 잔차 수식과 PTA/광학 주파수 수식의 첨자·±·10⁻⁷·Hz 렌더링, 원시 $$ 미노출.
- 세 기관 반론 표제의 개별 문단과 technical note 전문의 단일 문단 표시.
- Sterling 공지 표제와 한 문장의 접근성 표시.
- 마지막 `But enough for another test.` → Arrival and the Hidden Node → `The Geneva data arrived at 04:18.`의 실제 화면 경계.

관찰 구간의 개별 문단 간격을 확인했다. 전체 238개 블록의 문자·순서·경계 동일성은 화면 관찰이 아닌 DB 바이트 대조로 검증했다. 화면 캡처는 도구 응답에서 직접 관찰했고 별도 이미지 파일은 저장하지 않았다. Chapter 카운터 **7,763**은 Chapter 전체이며 이번 Scene 승인 단어 수가 아니다. [v1]은 반영 표시이지 사용자 최종 검수 완료 표시가 아니다.

[localhost — Bureaucratic Suppression](http://localhost:3000/novel/quantum-vibration-novel/en#scene-039dff61)

Chrome은 이번 Scene 시작·직전 경계가 보이는 위치에 두었다. ACT 1 → Chapter 2: The Epistemological Wall → **[v1] Scene 1**에서 정독할 수 있다. 사용자 최종 정독은 대기다.

인증정보 복사·새 로그인·토큰·권한 변경·본문 편집 제어는 사용하지 않았다. 기존 공유 원격 Reader 반영이므로 localhost에만 저장됐다고 주장하지 않는다. 외부 화면·API 접근통제는 이번에 검증하지 않았다. 화면 확인을 사용자 최종 수용으로 대신하지 않는다.

애플리케이션 코드·제목·다른 Scene·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git 커밋/푸시·배포는 변경하지 않았다. 기존 로컬 변경을 보존했다.

## 증적

- [명시적 실행 지시](authorization.md), [전달서 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상·계층·앞뒤 Scene](identity-preflight.json), [사전 조회](preflight.sql), [사전 원문·매핑](preflight.json), [범위 기준값](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json), [실제 커밋](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회 결과](readback.json)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 기록](local-verification.json), [화면 확인 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 복원은 별도 절차가 필요하며 이 보고서는 자동 복원·중복 반영·Scene 자동 잠금을 승인하지 않는다.
