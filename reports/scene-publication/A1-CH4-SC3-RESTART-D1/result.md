# A1-CH4-SC3-RESTART-D1 — The Causal Limit 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 최종 승인·실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 B1_v1.1_STRUCT_DRAFT와 localhost가 사용하는 기존 Reader 원격 DB에 실제 반영했다. 본문·수식·문단 경계·제목을 교정하거나 전달 마커·해설을 넣지 않았다.

| 단계 | 결과 |
|---|---|
| 작업본 및 기존 Reader DB | 실제 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 원문이 승인본과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침·화면 관찰 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작은 **2026-09-11 22:59:03.268624 KST**, 별도 독립 재조회는 **22:59:34.943126 KST**다. 시작 시각을 정확한 커밋 완료 시각으로 표시하지 않는다. 화면 확인은 **23:05:30 KST까지** 완료했다.

## 대상과 승인 본문

| 항목 | 값 |
|---|---|
| Supabase | khanyong_projects / iklsghevdtqqkjuaympc |
| 계층 | ACT 1: THE RETURNING SIGNATURE / Chapter 4: The Rupture Front / Scene 3: The Causal Limit |
| 관계형 Scene | 74633433-4c73-5fa9-a7b5-335d7dc13482 |
| 관계형 경로 | act-4/ch-4/sc-3 |
| Chapter | e844104c-08d7-5b7b-9cf9-34f8c269ef0a |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | 52902ef2 / {chapters,3,scenes,2} |
| 승인 블록 | 197개 — 산문·대화·표시 195개, 독립 수식 2개 |
| 수식 위치 | 34·39번 |
| 단어 수 | 2,522 — 독립 $$ 제외; 전체 공백 토큰 2,526 |
| 본문 크기 | 16,167 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 원문·작업본 재조회·Reader 재조회 SHA-256:

```text
5cecd7602d1eaf5cdb288951c8748eb48143f3afce0642eaee4b2dc124d68de5
```

첫 문장은 `Arthur Sterling's objection arrived at 05:52 the next morning.`, 마지막 문장은 `The second was why he was going to Denver.`다. 전체 포함 블록을 실제 순서대로 LF LF로 연결하고 마지막 LF 1개를 붙여 바이트 대조했다. 첫·마지막 문장만으로 전체 동일성을 대신하지 않았다. 문자·공백·따옴표·수식·연산자·개행은 정규화하지 않았다.

원본 전달서와 [사본](source-handoff.txt)은 바이트 단위로 동일하다. 전체 전달서 56,518 bytes, SHA-256 `2d81ab1a961d5515ba257d9443b8f95443a0adeeec3d1e6630245df9a7466778`이며 본문 전용 해시와 구분한다.

제목·부모 계층·ID·현재 원문·배열 위치로 대상을 식별했다. 같은 Scene ID를 가진 비영문 문서도 조회에서 보였으므로 영문 document ID까지 한정했다. 직전 The Calculus of Rupture의 전체 본문 해시 `df85ad6a379e7f6b0974fb13b475c6c2039997fe6a1acb21af73e87ac0fa4d37`가 H02와 일치했다. 다음은 ACT 2 / Chapter 1 / The Man Who Owns Delay, Reader b7c0daf4 / quantum-vibration-novel-en-act-5 / {chapters,0,scenes,0}이며 `Denver appeared beneath Ian as a problem in scale.`로 시작한다.

다음 Scene의 Sarah 체류기간 등 H02의 후속 연속성 과제는 해결된 것으로 표시하지 않았고 다른 Scene을 교정하지 않았다. 과학적·문학적 판단을 새로 검증하거나 바꾼 작업이 아니다.

## 기존본 보존과 Version 처리

기존 작업본과 Reader의 **594개 블록 내용은 모두 동일**했다. 작업본 재구성은 끝 LF 1개를 포함해 **19,857 bytes**, 2,958단어(독립 $$ 제외), raw 2,962토큰이다. Reader는 하나의 기존 문단 객체 안에 같은 전체 본문을 저장하되 끝 LF가 없었다. 이 차이는 숨기거나 DB 값을 정규화하지 않고 각 원상태를 보존했다. Canon 차이나 설명되지 않는 블록 차이는 없었다.

- 작업본 및 규칙에 따른 Reader 재구성 SHA-256: `18d48d5d3d5d98d01aaa1556acfa9ce329dadc6259c701bc6201a4cd1b5f3dfc`
- Reader 원시 문자열 SHA-256(끝 LF 없음): `88bdb1b475e2c1b19f90ce91ee5165ff6bb4cc93d638547a7c0b8981994af942`

PDF 독해 전사본의 계수·해시를 DB 사전조건으로 사용하지 않았다. 이번 승인 관련 기존 Version·체크포인트는 사전 조회에서 0개였다.

| 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 60개 |
| 새 Version | 137개 — rewrite 58, merge 79 |
| 새 lineage | 391개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 197개 |
| 제외 매핑 | 397개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 146개 |
| 작업본 전체 매핑 | 45,647개 유지 |

197개 승인 블록과 기존 594개 블록을 읽고 후보 연결을 문맥 검토했다. 수신 광학 설명, 양방향 부정 응답, 공간꼴 수식, 과거 이력 의존성 대화, 손상 범위, cartridge·compass 구간 등의 연결을 조정했다. 반복 발화는 문자열만으로 다른 발화 위치를 재사용하지 않았다. 확정 계획은 [plan.json](plan.json), 조정 내역은 [mapping-review.json](mapping-review.json)이다. prepare-plan.py는 초기 후보 산출기이며 확정 계획을 대신하지 않는다.

새 설명 블록에는 해당 구간의 기존 문맥을 대체 이력으로 연결했다. 일부 부모가 둘 이상의 새 블록에 연결되며 이는 저장 위치·교체·병합 이력이지 문학적 직접 유래를 입증하는 관계가 아니다. 모든 Unit·부모 Version은 대상 Scene 안에 있다. 별도 독립 에이전트 검토는 수행하지 않았다.

제외 매핑은 is_included=false, position=100000+기존 위치로 보존하고 기존 Version 및 나머지 필드는 유지했다.

```text
Checkpoint: PRE_A1_CH4_SC3_RESTART_D1
ID: 2ea9f196-8a76-46fd-bf46-7fb2ccbc9123
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

체크포인트는 전체 작업본 매핑 보존본이며 전체 시스템 백업이 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 끝 LF 부재를 포함해 그대로 보존했다. 커밋 후 양쪽 보존본을 대조했다. 기존 잠긴 기준본·Version·lineage를 수정하지 않았고 승인 Scene과 작업 Snapshot을 자동 잠그지 않았다.

Snapshot word_count는 **206,016 → 205,580**이며 기존 저장 word_count의 포함 매핑 합계다. 독립 $$ 제외 승인 단어 통계와 다르다. 새 manifest:

```text
ca912408adb9f1bf65f680df62f6d03b4494244cd7091b58a1a4acf78568221e
```

manifest는 제외 매핑까지 LEFT JOIN하고 null-Version의 해시를 none으로 표시하며 parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다. 이전 집계·manifest는 체크포인트에 보존했다. 작업 Snapshot의 draft, canonical/primary-working=true, current-release=false는 유지했다.

## 실행·시험·독립 검증

Supabase 스킬의 독립 재조회와 PostgreSQL 스킬의 짧은 트랜잭션·제한된 잠금 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

현재 쓰기 대상 구조 및 보호 trigger/함수를 읽었다. 관찰된 사용자 trigger는 기존 Version 변경·잠긴 매핑 변경·Snapshot 잠금 해제 차단이며 외부 호출은 없었다. 현재 Scene용으로 작성한 SQL에 사전조건·원자적 양쪽 갱신·보존·검증을 넣었다. 이전 Scene의 apply.sql을 실행하지 않았다.

첫 ROLLBACK 시험에서 PL/pgSQL 변수 ord와 SELECT 열 ord의 모호한 참조 오류가 발생했다. 시험 트랜잭션은 성공하지 않았고 독립 재조회에서 사전값 전체 동일·새 Version 및 체크포인트 0개를 확인했다. z.ord로 명시한 후 payload 검증을 다시 통과했다. 실패 증적도 [trial.json](trial.json)과 [미반영 확인](failed-trial-rollback-check.json)에 남겼다.

- **22:58:25.492950 KST**의 수정된 ROLLBACK 시험: PASS.
- **22:58:53.068872 KST**의 독립 사전조건 재확인: 관찰 시각 외 전체 동일, 중복 생성 없음.
- **22:59:03.268624 KST**에 같은 검증된 SQL의 실제 트랜잭션 시작·COMMIT 성공.
- **22:59:34.943126 KST** 별도 읽기 전용 재조회 및 로컬 검증: PASS.

로컬 후보 JSON을 처음 가져올 때 도구 출력 한도로 잘려 파싱이 실패했다. 원격 쓰기 전 읽기 전용 후보 생성 단계였으며 충분한 출력 한도로 다시 취득했다. 수정 후 시험과 실제 COMMIT에는 오류가 없었다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

실제 SQL payload·승인 원문·전체 블록·수식, Reader revisionVersionId, base_version_id, 부모 순서·relation_type을 대조했다. 대상 밖 작업 매핑·다른 Reader 문서·기존 대상 Version·다른 Snapshot 메타데이터·content_units·scene_matrices·제외 매핑 보존도 검사했다. 같은 Reader 문서를 계산상 이전 Scene으로 대체한 해시가 사전 문서 해시와 같았다. 실제 복원은 하지 않았다.

기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 수행하지 않았다. 확인한 범위를 전체 이력 무결성 PASS로 확대하지 않는다. 명시된 체크포인트 추가·대상 publication 메타데이터·작업 집계 갱신 외 다른 Scene·제목 변경은 없다.

## localhost 기술 확인 및 인계

[localhost — The Causal Limit](http://localhost:3000/novel/quantum-vibration-novel/en#scene-52902ef2)

브라우저 스킬을 확인했으나 agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 제어했다. 인증 복사·신규 로그인·토큰 발급 없이 커밋 후 Reader를 새로고침했다. 접근성 트리와 실제 화면에서 다음을 확인했다.

- 메뉴 및 본문의 [v1] Scene 3: The Causal Limit.
- 직전 승인 마지막 문장 → 현재 제목 → 승인 첫·둘째 블록과 G/R/O/X, Which arrow have you measured?.
- 34·39번 독립 수식의 분수·아래첨자·절댓값·부등호 및 원시 $$ 미노출.
- 조건문·양방향 인과 화살표와 FIRST DETECTABLE STATE ≠ PHYSICAL ONSET.
- MEASUREMENTS AND TESTED COMPARISONS 5항목, MODEL-INFERRED 4항목, UNKNOWN 8항목.
- DENVER TEST OBJECTIVE, OBJECTIVE 1–4, No planetary architecture 문장.
- 마지막 두 노트 문장과 최종 문장 → ACT 2 → Chapter 1 → The Man Who Owns Delay → 다음 첫 문장.
- 관찰 구간의 개별 문단 간격과 전달 마커·해설 미노출.

화면 검색이 다른 Scene으로 이동한 경우 최신 대상 링크를 다시 확인해 대상 Scene으로 돌아왔다. 본문·제목의 편집 컨트롤은 사용하지 않았다. 화면의 **8,187단어는 Chapter 4 전체**이며 2,340+3,321+2,526 raw 토큰의 합이다. 화면 숫자에 맞춰 본문을 수정하지 않았다.

전체 197블록의 문자·순서·경계 동일성은 화면 표본이 아니라 독립 DB 바이트 대조로 검증했다. 스크린샷은 도구 응답에서 관찰했고 별도 이미지 파일은 저장하지 않았다. Chrome은 대상 Scene 시작 부분에 두었다. [v1]은 수정본 반영 표시이지 사용자 최종 검수 완료 표시가 아니다.

기존 공유 원격 Reader DB가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인/비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 애플리케이션·제목·다른 원고·스키마·RLS·권한·보안·Gateway·Migration·Recovery·Notion·Git·배포는 변경하지 않았고 기존 로컬 작업을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달서](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 SQL](preflight.sql), [사전 원문·매핑](preflight.json)
- [계층·범위 SQL](identity-scope.sql), [경계·범위·trigger 결과](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [첫 시험 오류](trial.json), [실패 후 미반영 확인](failed-trial-rollback-check.json), [통과 시험](trial-pass.json), [시험 후 확인](rollback-check.json)
- [COMMIT 결과](commit.json), [원 응답](commit-raw.json), [독립 SQL](readback.sql), [독립 결과](readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md), [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다. 사용자 최종 정독은 대기다.
