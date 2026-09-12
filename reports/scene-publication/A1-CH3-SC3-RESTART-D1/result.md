# A1-CH3-SC3-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

「The Third Clock and Decomposition」의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록하고 APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문만 작업본과 기존 Reader 원격 DB에 반영했다. 본문 교정·문단 재분할·제목·마커·편집 해설 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 승인 원문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침·실제 화면 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한·스키마 변경 | 수행하지 않음 |

적용 트랜잭션 시작은 **2026-09-11 00:07:33.156801 KST**이며 정확한 커밋 완료 시각과 구분한다. 독립 재조회는 **00:08:32.747234 KST**, 화면 확인은 **00:15:26 KST까지** 완료했다.

## 대상과 승인 원문

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 3: Two Clocks |
| Scene | Scene 3: The Third Clock and Decomposition |
| 관계형 Scene ID | 34fdc60b-0382-5797-ada8-bee911f1d0a6 |
| 관계형 경로 | act-4/ch-3/sc-3 |
| Chapter ID | 57b333cf-81d3-5977-af78-f3f071446872 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | 2a1a4b0d / {chapters,2,scenes,2} |
| 승인 블록 | 212개 — 산문·대화·표시 204개, 독립 수식 8개 |
| 수식 위치 | 29·31·35·56·81·83·85·121번 |
| 단어 수 | 3,128 — 공백 구분, 독립 $$ 토큰 제외 |
| 전체 공백 토큰 | 3,144 |
| 본문 크기 | 21,726 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

마커 사이 원본·승인 본문·작업본 재조회·Reader 재조회 전체 SHA-256:

```text
d2e4bf61624b87229c8aa76ca62677512ac7435eb17dfcdec23ef411843bd4f9
```

첫 문장은 `The third clock had left them less than half a second of high-rate data.`다. 마지막 블록은 `Ian switched off the displays. The last page stayed on the desk, with the crossed-out line still legible.`다. 전체 포함 블록을 실제 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 비교했다. 공백·문장부호·LaTeX·연산자를 정규화하지 않았다.

전달 파일 사본은 원본과 바이트 단위로 같다. 전체 전달 파일은 59,693 bytes, SHA-256 `6d696801b63644d7572082761f6b0a37823b815efbe60555160cb21ae434a7ae`이며 본문 전용 해시와 구분한다.

실제 제목·부모 계층·ID·현재 원문·Reader 경로를 조회했다. 직전 The Second Clock(Reader 43676a32)의 전체 원문 해시 `78671e792ee275beb04268ca857d455fc5da553a7f2806a336f4f903af927eeb`를 확인했다. 마지막 문장은 `And unlike the first two, it remembered the moment when the machine itself had changed.`다.

직후는 Chapter 4: The Rupture Front / Scene 1: Topological Invariants Match, Reader e858f9a3 / {chapters,3,scenes,0}이다. 첫 두 문장은 `The new source did not complete the loop.`, `It made the loop measurable.`다. 제목과 앞뒤 Scene은 변경하지 않았다.

## 기존본 보존과 Version 처리

반영 전 양쪽 원문은 바이트 단위로 같은 **784개 블록·26,605 bytes**였다. 공백 토큰 3,749개, 독립 $$ 제외 단어 수 3,733개다. Canon 차이와 설명되지 않는 차이는 없었다. PDF 통계를 DB 원문 기준값으로 대신 사용하지 않았다.

기존 양쪽 원문 SHA-256:

```text
d323206c049b324c5c4e827a512457c7a3c82fcc5c1aaae15ced5b38a8204496
```

| Version·매핑 | 결과 |
|---|---:|
| 기존 Version 재사용 | 48개 |
| 새 Version | 164개 — rewrite 65, merge 99 |
| 새 lineage | 540개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 212개 |
| 제외 매핑 | 572개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 196개 |
| 작업본 전체 매핑 | 45,647개 유지 |

212개 승인 블록을 기존 문맥과 대조했다. 승인 8번의 동일 발화는 실제 문맥의 기존 45번을 재사용했고, PTA 단계·관측 요청·마지막 행동과 과학적 결론의 부모 위치를 검토·조정했다. 수식 8개는 모두 새 Version으로 승인된 다중 행 본문을 보존했다. [plan.json](plan.json)이 확정 계획이며 [prepare-plan.py](prepare-plan.py)는 초기 후보 생성기다. 낮은 어휘 유사성의 계보는 저장 위치 대체 기록으로, 직접적인 문학적 유래를 단정하지 않는다. 모든 Unit·부모 Version은 대상 Scene 안에 있다. 별도 독립 에이전트 검토를 수행했다고 주장하지 않는다.

제외 매핑은 is_included=false, 위치 100000+기존 위치로 보존하고 기존 Version과 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A1_CH3_SC3_RESTART_D1
ID: 274633df-2d18-4772-8a51-4ce5d998b367
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working flags: false
```

이는 전체 작업본 매핑 보존본이며 전체 DB·시스템·scene_matrices 백업은 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 커밋 후 양쪽 보존본의 동일성을 확인했다. 승인 Scene과 작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **208,029 → 207,424**다. 저장 Version의 공백 토큰을 합산하므로 독립 $$를 제외한 승인 통계와 구분한다. null-Version 매핑은 단어 합계에서 제외한다. manifest는 제외 매핑도 포함하고 Version을 LEFT JOIN하여 null body_hash를 none으로 표시한다. parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position을 |로 연결한 SHA-256:

```text
f3862b79b5f4638eee0ef1b31351f15f72a4d934aa3f002f04e6eaed46024241
```

이전 집계는 체크포인트에 보존했다. 작업 Snapshot의 draft, canonical/primary-working=true, current-release=false 지정은 유지했다.

## 실행과 독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·제한된 잠금·짧은 트랜잭션 원칙을 적용했다. Supabase changelog Markdown은 도구의 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 대상·원문·전체 문서·매핑·기존 적용 여부·승인 payload를 검사했다. 이번 승인 관련 기존 Version·체크포인트는 없었다.
2. 현재 쓰기 대상 trigger 정의를 읽고 기존 Version/잠긴 매핑 변경 차단 등을 확인했다. 관찰된 정의에 외부 호출은 없었다.
3. **00:06:40.062631 KST**에 시작한 동일 SQL의 ROLLBACK 시험이 통과했다.
4. **00:07:13.048954 KST** 독립 재조회에서 조회 시각 외 전체 사전조건 동일성과 시험의 미반영을 확인했다.
5. 같은 SQL을 COMMIT하고 별도 읽기 전용 SELECT로 양쪽 전체 본문·보존본·범위·Version 연결을 재조회했다.
6. 로컬 검증기의 사전·사후 검사는 PASS다. 승인 원문·실제 SQL payload·계획·212개 블록·Version ID·base_version_id·부모 순서·관계 유형을 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

Reader 문서의 대상 Scene을 계산상 이전 Scene으로 대체한 해시가 사전 문서와 같았다. 실제 복원은 하지 않았다. 대상 밖 작업 매핑·다른 문서·기존 대상 Version·다른 Snapshot 메타데이터·content_units·scene_matrices 보존을 확인했다. 기존 lineage 전체와 모든 잠긴 매핑의 전역 해시 감사는 별도로 수행하지 않았으며 전체 이력 무결성 감사로 확대하지 않는다.

초기 후보 결과의 도구 출력 잘림으로 JSON 파싱이 실패해 출력 예산을 늘려 재취득했다. 이는 로컬 준비 문제이며 DB 쓰기 오류가 아니다. ROLLBACK 시험·COMMIT·독립 재조회 오류는 없었다. 시험의 임시 체크포인트는 최종 저장본과 구분한다.

## localhost 확인과 사용자 인계

[localhost — The Third Clock and Decomposition](http://localhost:3000/novel/quantum-vibration-novel/en#scene-2a1a4b0d)

브라우저 스킬의 실행 파일이 없어 기존 로그인 Chrome을 native CUA로 새로고침했다. 인증 상태 복사·새 로그인·토큰·권한 조작은 하지 않았다. 접근성 트리와 실제 화면에서 다음을 확인했다.

- 메뉴와 본문 [v1] Scene 3, 직전 마지막 문장부터 승인 첫 블록·07:03까지의 경계.
- 486ms 설명, PRIMARY CROSS-DOMAIN TEST WINDOW: BEFORE COUNTER-FIELD ACTUATION.
- 독립 수식 8개의 분수·지수·아래첨자·단위와 원시 $$ 미노출.
- DECOMPOSITION, SHAPE COHERENCE: 0.99998와 두 한계 문구.
- NULL REALIZATIONS: 1,000,000 / 일치 11, 00:41, PTA의 9개·1개 탈락 및 1개 생존 설명, 두 대문자 결론.
- Sterling 관측 요청 전체 문장과 37일 뒤 새 optical epoch.
- DECOMPOSITION RESULT, Therefore the same process—, 마지막 블록.
- 마지막 블록 → Chapter 4 / 다음 Scene 제목 → 다음 첫 두 문장.

관찰 구간의 문단 간격을 확인했다. 화면 캡처는 도구 응답에서 직접 관찰했으며 이미지 파일로 저장하지 않았다. 전체 문자·순서·경계 동일성은 화면 표본이 아니라 독립 DB 바이트 비교로 검증했다. Chapter 3 카운터 **7,621단어**는 세 Scene 전체의 raw 토큰 합계이며 이번 승인본 3,128단어와 구분한다.

Chrome은 대상 Scene 시작으로 돌려 두었다. ACT 1 → Chapter 3 → **[v1] Scene 3**에서 정독할 수 있다. [v1]은 반영 표시이며 사용자 최종 검수 완료 표시는 아니다.

공유 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 화면·캐시·다른 API 경로는 검증하지 않았다. 애플리케이션 코드·제목·다른 원고·잠긴 이력·스키마·RLS·권한·보안·Gateway·Migration·Notion·Git·배포는 변경하지 않았으며 기존 로컬 작업을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달 파일](source-handoff.txt), [승인 본문](approved.md)
- [사전 SELECT](preflight.sql), [사전 원문·매핑](preflight.json), [대상·경계·범위 SELECT](identity-scope.sql), [범위 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 SELECT](readback.sql), [독립 재조회](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 기록](local-verification.json), [화면 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다.
