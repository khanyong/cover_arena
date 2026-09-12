# A1-CH4-SC1-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문만 작업본과 기존 Reader 원격 DB에 실제 반영했다. 본문·수식·문단 경계·제목을 교정하거나 마커·해설을 삽입하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| localhost가 사용하는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침, 실제 화면 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작은 **2026-09-11 16:02:05.615756 KST**다. 정확한 커밋 완료 시각과 구분한다. 독립 재조회는 **16:03:05.383984 KST**, 화면 확인은 **16:10:31 KST까지** 완료했다.

## 대상과 승인 원문

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 4: The Rupture Front |
| Scene | Scene 1: Topological Invariants Match |
| 관계형 Scene ID | a02f4623-d146-58ad-a297-9dfce8f29035 |
| 관계형 경로 | act-4/ch-4/sc-1 |
| Chapter ID | e844104c-08d7-5b7b-9cf9-34f8c269ef0a |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | e858f9a3 / {chapters,3,scenes,0} |
| 승인 블록 | 174개 — 산문·대화·표시 170개, 독립 수식 4개 |
| 수식 위치 | 10·17·28·37번 |
| 단어 수 | 2,332 — 독립 $$ 토큰 제외; 전체 공백 토큰 2,340 |
| 본문 크기 | 16,317 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 SHA-256:

```text
262fb3980a834db7dc5358e1ed5a9385022198770afa976cc2294f2076ec7d49
```

첫 문장은 `The new source did not complete the loop.`, 둘째 블록은 `It made a discrete loop estimate possible.`, 마지막 문장은 `He left the arrival time blank.`다. 전체 포함 블록을 실제 순서대로 연결해 비교했으며 문자·공백·따옴표·LaTeX·수식 연산자·개행을 정규화하지 않았다.

전달 파일 원본과 [사본](source-handoff.txt)도 바이트 단위로 같다. 전체 전달서는 **55,487 bytes**, SHA-256은 `78200056ef720b531ae602e9e5b51db699ad92ea0d1ac0196b34676bdcbef0d7`이며 본문 전용 해시와 구분한다.

실제 제목·부모 계층·ID·현재 본문·배열 위치를 조회했다. 직전 The Third Clock and Decomposition(Reader 2a1a4b0d)의 전체 본문 해시 `d2e4bf61624b87229c8aa76ca62677512ac7435eb17dfcdec23ef411843bd4f9`가 H02와 일치했다. 직후는 The Calculus of Rupture(Reader b3d54f9e), 첫 두 문장은 `The speed came from an angle.`와 `Ian disliked that.`다. 다른 Scene·제목은 변경하지 않았다.

## 기존본 보존과 Version 처리

반영 전 작업본과 Reader는 정확히 같은 **561개 블록·20,334 bytes**였다. 독립 $$ 제외 2,859단어, 전체 공백 토큰 2,867개다. Canon 차이나 설명되지 않는 원문 차이는 없었다. 이번 승인 관련 기존 Version·체크포인트는 없었다.

양쪽 기존 본문 SHA-256:

```text
b028563dd2bd3ea2d8e8cccfc9768dc0261b4696489469f405ce1e961c32a054
```

| 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 69개 |
| 새 Version | 105개 — rewrite 39, merge 66 |
| 새 lineage | 398개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 174개 |
| 제외 매핑 | 387개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 94개 |
| 작업본 전체 매핑 | 45,647개 유지 |

174개 승인 블록과 기존 561개 블록의 문맥을 검토했다. 반복된 짧은 발화는 문자열 일치만으로 다른 발화 위치에서 재사용하지 않았다. PTA 한계·Sterling 질문과 응답·사건 종결·Aris 도입·최종 도착시간 거부의 연결을 조정했다. 네 수식은 승인된 원문이 달라 새 Version으로 처리했다. 모든 Unit·부모 Version은 대상 Scene 안에 있다.

[plan.json](plan.json)은 확정 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기다. [mapping-review.json](mapping-review.json)에 문맥 조정을 기록했다. 낮은 어휘 유사성의 대체 계보는 저장 위치 대체 이력이며 문학적 직접 유래의 단정이 아니다. 담당자가 검토했으며 독립 에이전트 검토를 수행했다고 주장하지 않는다.

제외 매핑은 is_included=false, 위치 100000+기존 위치로 보존했고 기존 Version과 나머지 필드는 유지했다.

```text
Checkpoint: PRE_A1_CH4_SC1_RESTART_D1
ID: 5734a3ac-3576-4638-9a54-6c9a2e943703
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working flags: false
```

체크포인트는 전체 작업본 매핑 보존본이며 전체 DB·시스템 백업이 아니다. Reader의 기존 Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 양쪽 보존본을 커밋 후 대조했다. 승인 Scene이나 작업 Snapshot은 자동 잠그지 않았다.

Snapshot word_count는 **207,424 → 206,897**이다. 기존 저장 단어 수의 합계이며 독립 $$ 제외 승인 통계와 구분한다. manifest는 제외 매핑까지 포함하고 null-Version은 none으로 표시하며 parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다.

```text
6de49035c716947890b8dd8533a6cb2cab9f42a4fdf25740e526835ad0cdc767
```

이전 집계·manifest는 체크포인트에 보존했다. 작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

## 실행과 독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·제한된 잠금·짧은 트랜잭션 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 가져오지 못했으며 검토 완료로 기록하지 않는다.

1. 대상·전체 기존 원문·범위·이전 적용 여부와 현재 쓰기 대상의 trigger·함수 정의를 조회했다. 관찰된 보호 함수에 외부 호출은 없었다.
2. **16:01:23.208863 KST**에 시작한 동일 SQL의 ROLLBACK 시험이 통과했다.
3. **16:01:49.072454 KST**에 독립 재조회하여 조회 시각 외 모든 사전값이 같고 새 Version·체크포인트가 없음을 확인했다.
4. 같은 SQL을 COMMIT한 뒤 별도 읽기 전용 SELECT로 저장 결과를 재조회했다.
5. 로컬 검증기의 사전·사후 검사 모두 PASS다. 실제 SQL payload, 승인 원문·블록·수식, Version ID, base_version_id, 부모 순서와 relation_type을 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

같은 Reader 문서를 계산상 이전 Scene으로 대체한 해시가 사전 문서 해시와 같았다. 실제 복원은 하지 않았다. 대상 밖 작업 매핑·다른 Reader 문서·기존 대상 Version·다른 Snapshot 메타데이터·content_units·scene_matrices와 제외 매핑을 대조했다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 별도로 수행하지 않았다. 실행 SQL은 기존 lineage·잠긴 매핑을 수정하지 않는다.

로컬 SQL 준비 중 JavaScript 문자열 치환이 payload의 $$를 $로 바꾸는 문제가 있었다. **원격 쓰기 전에 검증기가 차단했다.** 문자열 연결 방식으로 고쳐 원문과 payload 동일성을 확인한 SQL만 시험·COMMIT했다. 로컬 패치 시도 오류도 실행 전에 해결했다. 저장 원고의 오류나 DB 적용 실패가 아니며 ROLLBACK 시험·COMMIT 오류는 없었다.

## localhost 기술 확인과 인계

[localhost — Topological Invariants Match](http://localhost:3000/novel/quantum-vibration-novel/en#scene-e858f9a3)

agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 제어했다. 인증 복사·신규 로그인·토큰·권한 조작 없이 Reader를 새로고침했다. 접근성 트리와 실제 화면에서 다음을 확인했다.

- 사이드 메뉴와 본문의 **[v1] Scene 1: Topological Invariants Match**.
- 직전 마지막 블록 → Chapter 4 → 승인 첫·둘째 블록.
- 네 독립 수식의 합·적분·분수·위첨자·아래첨자·기호 렌더링, 관찰 구간의 원시 $$ 미노출.
- holonomy 결과, mode 2/1 compatible 및 mode 3 unresolved, 다섯 벽면 표제.
- 공동 성명 세 문단과 세 보도 제목, SCAR의 승인 따옴표.
- IF / AND IF / THEN / NOT OBSERVED / MODEL-INFERRED ONLY.
- Candidate nonlinear branch transition 및 Working shorthand rupture front.
- 승인 마지막 문장 → The Calculus of Rupture → 다음 첫·둘째 문장.
- 관찰 구간의 개별 문단 간격.

화면의 **9,504단어는 Chapter 4 전체**이며 대상 Scene의 raw 토큰 2,340과 다른 Scene 합계 7,164를 포함한다. 카운터에 맞춰 원고를 수정하지 않았다. 전체 174개 블록의 문자·순서·경계는 화면 표본이 아닌 독립 DB 바이트 대조로 검증했다.

화면 캡처는 도구 응답에서 관찰했고 별도 이미지 파일로 저장하지 않았다. 마지막 메뉴 선택 후 시작 위치로 돌아갔다는 증거는 확보하지 못했으므로 시작 위치에 열어두었다고 주장하지 않는다. 기존 로그인 브라우저에서 ACT 1 → Chapter 4 → **[v1] Scene 1**로 이동해 정독할 수 있다. [v1]은 수정본 반영 표시이며 사용자 최종 수용 표시는 아니다.

기존 공유 원격 Reader DB가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 애플리케이션 코드·제목·다른 원고·스키마·권한·RLS·보안·Gateway·Recovery·Migration·Notion·Git·배포는 변경하지 않았고 기존 로컬 작업을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달 파일](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 SELECT](preflight.sql), [사전 원문·매핑](preflight.json)
- [계층·경계·범위·trigger SELECT](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 SELECT](readback.sql), [독립 재조회](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다. 최종 상태는 사용자 localhost 최종 검수 대기다.

