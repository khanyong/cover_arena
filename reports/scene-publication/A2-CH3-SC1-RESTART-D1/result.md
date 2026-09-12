# A2-CH3-SC1-RESTART-D1 — Test Fourteen 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

수행 유형은 **실제 신규 반영**이다. 사용자의 명시적 최종 승인·실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문 전체만 Supabase 작업본과 localhost가 사용하는 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다. 승인문·마커·제목·편집 해설은 본문에 저장하지 않았고, 영문·수식·숫자·문장부호·공백·문단 경계를 변경하지 않았다.

| 단계 | 실제 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| 기존 영어 Reader 원격 DB | 반영 완료 |
| 커밋 후 별도 읽기 전용 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| 기존본·Version 연결·대상 밖 검증 | 검토 범위 내 PASS |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome에서 실제 화면 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한·애플리케이션 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작 기록은 **2026-09-12 19:40:34.554699 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **19:42:03.980135 KST**, 화면 확인은 **19:50:04 KST**에 완료했다.

## 승인 원문과 실제 대상

| 항목 | 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 작품 content project ID | 707e3ae1-0817-467a-bb42-5401c646151e |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Act ID | 97ada920-0018-5af7-8b60-c0228f0c7ff4 |
| Chapter | Chapter 3: Math vs Metal |
| Chapter ID | 793afd2f-abf2-5f36-94b3-ccc52bff9edd |
| Scene | Scene 1: Test Fourteen |
| 관계형 Scene ID | 984b038a-3d0a-525b-afb5-1e90d948beab |
| 관계형 경로 | act-5/ch-3/sc-1 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 / B1_v1.1_STRUCT_DRAFT |
| Reader document | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | f7cf08b2 / {chapters,2,scenes,0} |
| 승인 블록 | 270개 — 독립 수식 3개 포함 |
| 독립 수식 위치 | 27·29·160번 |
| 단어 수 | 3,443 — 수식 블록 제외; 전체 공백 토큰 3,462개 |
| 본문 크기 | 23,724 bytes |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

원본 APPROVED H02와 [보존 사본](source-handoff.txt)은 바이트 단위로 같다. 전체 전달서는 **94,343 bytes**, SHA-256은 다음과 같다.

```text
a8df3d90aa75138b076af4baa17205ddadcb8cfc6baa3140ae6e7bdc8670ba88
```

H01과 H02의 마커 사이 D1 본문도 바이트 단위로 같았다. 원본 마커 사이 본문·[승인 본문](approved.md)·[작업본 재조회](db-working-readback.md)·[Reader 재조회](db-reader-readback.md)의 SHA-256은 모두 다음 값과 일치한다.

```text
2b1f154f45127a8d68b15ec56929e4046185a64046228f2957ef0dc4e0a9e1b1
```

첫 문장은 `Test One lasted eleven milliseconds.`이고, 마지막 순서는 `The response had survived.` → 행동 문단 → `The conductor had not.`이다. 첫·마지막 문장만이 아니라 270개 전체 블록을 실제 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 정규화 없이 대조했다.

제목·부모 계층·ID·현재 본문·Reader 배열 위치를 실제 DB에서 식별했다. 직전은 The Phase Fold(Reader `2571b97a`)이며 현행 본문 해시가 H02 기준 `9f4f13f7af829a2b5be98bb91fecff047f3af6728cf83c831e43302005ecdea1`과 일치했다. 직후는 The Current-Sharing Boundary(Reader `ec639075`)다. 다음 Scene의 실제 첫 문장은 곧은 아포스트로피를 사용한 `Aris erased Ian's field map.`이며, H02의 역사적 경계 표기에는 굽은 아포스트로피가 있었다. 이는 대상 밖 기존 차이로 별도 기록하고 수정하지 않았다. 같은 Reader Scene ID가 기본 언어 문서에도 있어 ID만으로 쓰지 않고 영어 문서 slug·계층·배열 경로를 함께 제한했다.

## 사전 상태와 기존본 보존

최초 대상 식별 조회는 **19:31:17.494790 KST**, 계층·경계·범위 조회는 **19:34:31.006177 KST**에 수행했다. 반영 전 작업본과 영어 Reader의 전체 본문은 각각 **931개 논리 블록·30,067 bytes·4,245개 공백 토큰**으로 정확히 같았다. Canon 차이나 설명되지 않는 최신 원문 차이는 없었고, 이번 D1의 기존 Version·체크포인트도 없었다.

양쪽 기존 본문 SHA-256:

```text
730f82ad15dd70977c57c7cc778b7907f632fc3ac8a7990f0548aed90d318c65
```

작업본의 변경 전 전체 45,647개 매핑과 기존 집계는 다음 audit checkpoint에 보존했다.

```text
Checkpoint: PRE_A2_CH3_SC1_RESTART_D1
ID: 0ea235ae-59d4-4fe8-8090-c3309375321a
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

체크포인트의 매핑에서 snapshot_id만 원래 작업본 ID로 바꿔 계산한 해시가 사전 전체 매핑 해시 `f727c84c3601e8f9775db543b24fbfbd`와 일치했다. 이는 작업본 매핑 보존본이며 전체 DB·시스템·scene_matrices 백업은 아니다. Reader의 기존 Scene 전체 JSON은 대상 Scene의 publicationHistory에 그대로 보존했고, 독립 재조회에서 이전 Scene으로 되돌려 계산한 Reader 문서 MD5가 사전값 `9529fdf8e55933f18fcbdd8de4e968a0`과 같았다. 이는 검증 계산이며 실제 복원은 하지 않았다.

## 저장 변화와 Version 연결

| 항목 | 실제 결과 |
|---|---:|
| 기존 Version 재사용 | 99개 |
| 새 Version | 171개 — rewrite 71, merge 100 |
| 새 lineage | 508개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 270개 |
| 제외 매핑 | 661개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 324개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 새 audit checkpoint / Reader 보존 항목 | 각 1개 |

270개 승인 블록과 재사용 후보의 위치·문맥을 검토했다. 정확히 같은 짧은 발화도 실제 발화 위치를 대조했고, Test One–Fourteen, 보호 trip, 동결된 광학 기록, current-sharing 복원, CICC 제안, 장치 퇴역과 마지막 노트 순서를 확인했다. 초기 단조 대응이 실제 사건 순서를 유지해 수동 매핑 변경은 없었다. 낮은 어휘 유사성의 연결은 저장 위치 대체 이력이며 문학적 직접 유래의 단정이 아니다. 모든 Unit과 부모 Version은 대상 Scene 안에 한정했다.

[plan.json](plan.json)은 확정 적용 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기다. [mapping-review.json](mapping-review.json)에 문맥 검토와 반복 문구 선택 근거를 기록했다. 제외 매핑은 삭제하지 않고 `is_included=false`, `position=100000+기존 position`으로 보존했으며 기존 Version과 나머지 필드를 유지했다.

작업 Snapshot의 저장 word_count는 **203,288 → 202,505**, manifest는 다음 값으로 갱신됐다. 이전 집계와 manifest는 체크포인트에 보존했다. Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했고 자동 잠그지 않았다.

```text
9669613d93d1ea15475ca96c0f606e36a65af07d28b072baee9b325d44ce05a2
```

## 시험·커밋·독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회, 제한된 잠금, 짧은 트랜잭션 원칙을 적용했다. PostgreSQL 15 잠금 지침을 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 읽었다고 기록하지 않는다.

1. 대상 ID·계층·영어 Reader 문서·전체 기존 원문·매핑·승인 부재와 쓰기 대상 trigger·보호 함수 정의를 읽기 전용으로 확인했다.
2. 승인 원문→추출 파일→계획→실제 SQL payload의 바이트·블록·수식 동일성을 검사했다.
3. **19:38:25.772931 KST**에 시작한 제한적 ROLLBACK 시험이 PASS였다.
4. **19:40:05.778440 KST**의 별도 재조회에서 시험 전 사전값이 전부 복원되고 신규 Version·체크포인트가 0개임을 확인했다.
5. 시험 SQL과 트랜잭션 종결만 다른 동일 실행 SQL을 COMMIT했다. 시험과 실제 COMMIT 오류는 없었다.
6. 별도 읽기 전용 SQL과 로컬 검증기로 양쪽 원문·보존본·Version 연결·집계·대상 밖 불변성을 확인했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
aggregatesVerified: true
```

검사 범위에는 270개 실제 Version/Reader 연결, base_version_id, 순서 있는 부모와 relation_type, 포함·제외 매핑, 기존 대상 Version, 체크포인트 매핑, 기존 Reader Scene 전체가 포함된다. 다른 Reader 문서·대상 밖 작업 매핑·다른 Snapshot 메타데이터·content_units·scene_matrices 해시도 사전값과 같았다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 별도로 수행하지 않았으므로 이를 전체 이력 무결성 PASS로 확대하지 않는다.

## localhost 기술 확인과 사용자 인계

[localhost — Test Fourteen](http://localhost:3000/novel/quantum-vibration-novel/en#scene-f7cf08b2)

agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 사용했다. 인증정보 복사·신규 로그인·토큰·권한 조작 없이 영어 Reader를 새로고침하고 실제 화면에서 다음을 확인했다.

- ACT 2 / Chapter 3: Math vs Metal과 사이드 메뉴·본문의 **[v1] Scene 1: Test Fourteen**.
- 직전 The Phase Fold의 마지막 두 문장 → 대상 제목 → 승인 첫 세 블록.
- TEST 01 — PASS, PASS — CONDITIONAL, PROTECTION CONDITION MET.
- 27·29번 초기 수식과 160번 `P_resistive = I^2 R` 수식의 렌더링; 관찰 구간에 원시 `$$` 미노출.
- 10:17 실행, 20/40/60/84/113/138 수치, 18 μs와 약 38 μs, current-sharing 복원.
- CICC, NOT FOR ENERGIZATION, TEST FOURTEEN 및 마지막 노트 결론.
- 승인 마지막 세 블록 → The Current-Sharing Boundary 제목과 다음 첫 문단 경계.
- 관찰 구간의 개별 문단 간격.

접근성 트리가 연속형 대형 Reader에서 비어 실제 화면의 연속 스크롤 캡처로 필요한 경계·표시·수식·핵심 구간을 확인했다. 전체 270개 블록의 문자·순서·경계 동일성은 화면 표본이 아니라 독립 DB 바이트 재조회로 검증했다. 별도 화면 이미지 파일은 저장하지 않았다. Chrome은 Chapter 3 / [v1] Scene 1 시작 경계에 두었다.

기존 공유 원격 Reader DB가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 제목·다른 Scene·잠긴 기존 이력·스키마·권한·인증정보·애플리케이션·Git·배포·Notion은 변경하지 않았고, 승인 Scene과 작업 Snapshot은 자동 잠그지 않았다.

## 증적

- [실행 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [사전 조회 SQL](preflight.sql), [사전 원문·매핑](preflight.json), [계층·경계·범위 조회](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 매핑 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험 SQL](trial.sql), [시험 결과](trial.json), [시험 후 미반영 확인](rollback-check.json), [실제 COMMIT 결과](commit.json)
- [독립 조회 SQL](readback.sql), [재조회 결과](readback.json), [작업본 본문](db-working-readback.md), [Reader 본문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [사전 PASS](local-verification-precommit.json), [사후 PASS](local-verification.json), [화면 확인](ui-check.json), [산출물 검사](artifact-checks.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 사용자 최종 정독은 대기다. 자동 복원·중복 반영·Scene 자동 잠금은 하지 않았다.
