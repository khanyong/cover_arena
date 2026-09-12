# A2-CH2-SC2-RESTART-D1 — The Phase Fold 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

수행 유형은 **실제 신규 반영**이다. 사용자의 명시적 최종 승인·사이트 반영 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 변경 없이 B1_v1.1_STRUCT_DRAFT와 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다.

| 단계 | 실제 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 별도 읽기 전용 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| 기존본·Version 연결·대상 밖 검증 | 검토 범위 내 PASS |
| localhost 기술 확인 | **PARTIAL** — 영어 Reader 새로고침·서비스 리스너 확인, 대상별 화면 이동은 Chrome 제어 오류로 미완료 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한·애플리케이션 변경 | 수행하지 않음 |

화면 도구 문제와 DB 반영 결과를 구분했다. 정확히 저장된 원고를 화면 확인 제한 때문에 복원하거나 중복 적용하지 않았다.

## 승인 원문과 실제 대상

| 항목 | 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 작품 content project ID | 707e3ae1-0817-467a-bb42-5401c646151e |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Act ID | 97ada920-0018-5af7-8b60-c0228f0c7ff4 |
| Chapter | Chapter 2: The Optical Delay Line |
| Chapter ID | 9490bc34-fa07-5715-94f8-633dee1d677e |
| Scene | Scene 2: The Phase Fold |
| 관계형 Scene ID | 61c8f2ab-e98a-5179-9de3-106312c64c3e |
| 관계형 경로 | act-5/ch-2/sc-2 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 / B1_v1.1_STRUCT_DRAFT |
| Reader document | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | 2571b97a / {chapters,1,scenes,1} |
| 승인 블록 | 191개 — 산문·대화·표시 182개, 독립 수식 9개 |
| 수식 위치 | 64·66·68·70·76·111·113·115·167번 |
| 단어 수 | 2,397 — 독립 수식 블록 제외 |
| 전체 공백 토큰 | 2,450 |
| 본문 크기 | 16,944 bytes |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

H01과 H02의 마커 사이 D1 본문은 바이트 단위로 같았다. H02 원본과 [보존 사본](source-handoff.txt)도 일치하며 전체 파일은 **82,263 bytes**, SHA-256은 다음과 같다.

```text
97c2dadc1aae5433a7002ba08bb758783fce3838cd177f411c8dd04648a3ad82
```

마커 사이 승인 본문·[approved.md](approved.md)·[작업본 재조회](db-working-readback.md)·[Reader 재조회](db-reader-readback.md)의 SHA-256은 모두 같다.

```text
9f4f13f7af829a2b5be98bb91fecff047f3af6728cf83c831e43302005ecdea1
```

첫 문장은 `The propagation advance grew by a few picoseconds.`이며 마지막 두 문장은 `The glass had answered Ian.` / `Now the metal would.`다. 첫·마지막 문장만이 아니라 전체 191개 블록을 실제 순서대로 연결해 비교했다. 문자·공백·따옴표·대시·LaTeX·연산자·문단 경계를 정규화하지 않았다.

제목·부모 계층·ID·현재 본문·Reader 배열 위치로 대상을 식별했다. 직전은 The Sealed Kilometer(Reader `e9c8ba2a`)이며 마지막 문장 `And light had answered.`를 확인했다. 직후는 Test Fourteen(Reader `f7cf08b2`)이며 첫 문장은 `Test One lasted eleven milliseconds.`다. 다른 Scene과 제목은 변경하지 않았다.

## 사전 상태와 기존본 보존

모든 시각은 **2026-09-12 KST**다. 트랜잭션 시작 기록을 정확한 커밋 완료 시각으로 표시하지 않는다.

| 관찰·실행 | 시각 |
|---|---|
| 실제 대상 식별 조회 | 15:33:17.985926 |
| 전체 원문·매핑 사전 조회 | 15:35:29.043274 |
| 계층·앞뒤·범위·trigger 조회 | 15:39:00.215708 |
| ROLLBACK 시험 트랜잭션 시작 | 15:42:17.107193 |
| 시험 후 독립 미반영 확인 | 15:42:53.318268 |
| 실제 COMMIT 트랜잭션 시작 | **15:43:27.783413** |
| 수정된 SQL로 최종 독립 재조회 | **15:44:46.326495** |
| localhost 화면 확인 종료 | 15:52:09 |

사전 작업본과 Reader는 **573개 논리 블록·19,091 bytes·2,723개 전체 공백 토큰**으로 정확히 같았다. Canon 차이·설명되지 않는 최신 원문 차이는 없었고, 이번 D1의 기존 Version·체크포인트·publication도 없었다.

양쪽 기존 본문 SHA-256:

```text
01828bd4e9b50947d70a126535894e5c0edb08ceb554f13cc2e475c0f2264081
```

작업본 변경 전 전체 매핑 45,647개와 이전 집계는 다음 audit checkpoint에 보존했다. 보존 매핑의 snapshot_id만 원래 값으로 바꾸어 계산한 해시가 사전 전체 매핑 해시와 일치했다.

```text
Checkpoint: PRE_A2_CH2_SC2_RESTART_D1
ID: e72dcf43-bd02-459b-9c3c-c1044baef7ad
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

이는 작업본 매핑 보존본이며 전체 DB·시스템·scene_matrices 백업이 아니다. Reader의 기존 Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 커밋 후 양쪽 보존본을 대조했다. 시험 중 생성됐다가 롤백된 임시 checkpoint ID를 실제 보존 ID로 사용하지 않았다.

## 저장 변화와 Version·계보

| 항목 | 실제 결과 |
|---|---:|
| 기존 Version 재사용 | 60개 |
| 새 Version | 131개 — rewrite 60, merge 71 |
| 새 lineage | 381개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 191개 |
| 제외 매핑 | 382개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 132개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 새 audit checkpoint / Reader 보존 항목 | 각 1개 |

191개 승인 블록과 재사용 후보를 기존 문맥에 대조했다. 반복된 `Yes.`, `No.`, `Good.`, `Not detected.` 및 `Phase fold.`는 문자열만으로 재사용하지 않고 같은 대화 위치인지 확인했다. 121번의 parameterization caveat와 188번의 open-gate 문단처럼 어휘 유사성이 낮은 연결은 저장 위치 대체 기록이며 문학적 직접 유래의 주장이 아니다. 모든 Unit과 부모 Version은 대상 Scene 안에 있다.

[plan.json](plan.json)이 확정 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기다. [mapping-review.json](mapping-review.json)에 문맥 검토와 한계를 기록했다. 제외 매핑은 `is_included=false`, `position=100000+기존 position`으로 보존하고 기존 Version과 나머지 필드를 유지했다. 기존 Version·lineage·잠긴 매핑을 수정·삭제하지 않았으며 현행 Scene과 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot word_count는 **203,560 → 203,288**이다. manifest는 제외 매핑도 포함하고 null-Version body_hash는 `none`으로 표시하며 parent(NULLS FIRST)·position·unit 순서로 계산했다. 독립 재계산도 일치했다.

```text
dd598e18c6a70f6cb98b28d421eb7cb1e7bbdf0865e7997d743967ff0dfcb562
```

작업 Snapshot의 draft, canonical/primary-working=true, current-release=false 지정은 유지했다.

## 시험·커밋·독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·짧은 트랜잭션·제한된 잠금 원칙을 적용했다. 현재 쓰기 대상의 사용자 trigger와 보호 함수 정의를 읽었고, 관찰된 정의에 외부 호출은 없었다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 읽었다고 기록하지 않는다.

1. 실제 ID·현재 원문·매핑·부모 계층·Reader 문서 해시·기존 승인 부재를 사전조건으로 둔 새 SQL을 구성했다. 다른 Scene의 실행 SQL을 재사용하지 않았다.
2. 승인 본문→추출 파일→계획→실제 SQL payload의 바이트·블록·수식 동일성 검증을 통과했다.
3. 제한적 ROLLBACK 시험이 PASS였고, 별도 조회에서 checkpoint·Version·lineage가 모두 0개로 복귀했음을 확인했다.
4. 시험한 SQL의 종결만 COMMIT으로 바꾸어 실제 반영했다. 시험·COMMIT 오류는 없었다.
5. 커밋 직후 첫 읽기 전용 검증 SQL의 복원 계산이 직전 Scene의 history 경로를 참조하는 로컬 쿼리 오류를 드러냈다. DB 쓰기는 없었다. 대상 경로로 고쳐 다시 실행한 **15:44:46 독립 재조회**가 전체 검사를 통과했다.
6. 로컬 사후 검증기는 승인 원문, 191개 실제 Version/Reader 연결, base_version_id, 순서 있는 부모와 relation_type, 포함·제외 매핑, 보존본과 집계를 검사해 PASS를 반환했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
aggregatesVerified: true
```

같은 Reader 문서에서 대상 Scene을 계산상 이전 Scene으로 바꾼 MD5가 사전 전체 문서 MD5와 같았다. 이는 검증 계산이며 실제 복원이 아니다. 다른 Reader 문서·대상 밖 작업 매핑·다른 Snapshot 메타데이터·content_units·scene_matrices도 사전 해시와 일치했다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 수행하지 않았으며, 검사 범위를 전체 이력 무결성 PASS로 확대하지 않는다.

## localhost 기술 확인과 인계

[localhost — The Phase Fold](http://localhost:3000/novel/quantum-vibration-novel/en#scene-2571b97a)

agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 확인했다. Reader를 새로고침한 뒤 영어 Reader 화면과 ACT 2 / Chapter 2 탐색 항목을 관찰했고, 로컬 Node 프로세스가 TCP 3000에서 수신 중임을 확인했다. 인증정보 복사·신규 로그인·토큰·권한 조작은 없었다.

그러나 이후 Chrome의 클릭·대상 이동 요청이 반복적으로 `noWindowsAvailable`을 반환했고, 별도 in-app 검증 브라우저도 제공되지 않았다. 따라서 다음 대상별 화면 항목은 **미확인**이다.

- 사이드 메뉴와 본문의 **[v1] Scene 2: The Phase Fold**.
- 직전 마지막 문장부터 승인 첫 문장으로 이어지는 화면 경계.
- 아홉 독립 수식의 렌더링 및 원시 `$$` 미노출.
- `WORKING SHORTHAND: PHASE FOLD`, `FREE-SPACE TEST: INCONCLUSIVE`, `PHASE FOLD — WORKING DEFINITION`.
- 승인 마지막 두 문장과 Test Fourteen의 화면 경계.

이 항목들의 저장 원문·순서·블록 경계는 독립 DB 바이트 대조와 로컬 검증기로 확인했다. 화면 확인의 제한을 DB 미반영으로 해석하지 않았고 자동 복원·중복 반영도 하지 않았다. 기존 로그인 Chrome에서 위 링크를 열거나 ACT 2 → Chapter 2 → **[v1] Scene 2**로 이동해 최종 정독할 수 있다. [v1]은 반영 표시이며 사용자 최종 수용 표시가 아니다.

공유 원격 Reader DB가 갱신됐으므로 localhost 전용 저장이라고 부르지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 본문 교정·다른 Scene·제목·스키마·권한·RLS·credential·보안·Gateway·Recovery·Migration·Notion·Git·배포는 변경하지 않았다. 기존 로컬 변경을 보존하고 이번 보고 디렉터리에만 자료를 추가했다.

## 증적

- [실행 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [사전 조회 SQL](preflight.sql), [사전 원문·매핑](preflight.json), [계층·범위·trigger 조회](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험 SQL](trial.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json), [실제 COMMIT 결과](commit.json)
- [독립 조회 SQL](readback.sql), [독립 재조회](readback.json), [작업본 본문](db-working-readback.md), [Reader 본문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [사전 PASS](local-verification-precommit.json), [사후 PASS](local-verification.json), [화면 확인·한계](ui-check.json), [산출물 검사](artifact-checks.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 사용자 최종 정독은 대기다. 자동 복원·중복 반영·Scene 자동 잠금은 하지 않았다.
