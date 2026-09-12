# A1-CH3-SC2-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 전체 영문만 Supabase 작업본과 기존 Reader DB에 반영했다. 본문·문장부호·LaTeX·문단 경계는 변경하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 실제 반영 완료 |
| localhost가 사용하는 기존 Reader 원격 DB | 실제 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 승인 본문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침, 표시와 앞뒤 경계 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·제목·권한·스키마 변경 | 수행하지 않음 |

적용 트랜잭션 시작은 **2026-09-10 22:36:54.655859 KST**다. 정확한 커밋 완료 시각과 구분한다. 별도 독립 재조회는 **22:37:32.429254 KST**, localhost 확인은 **22:48 KST까지** 완료했다.

## 대상과 승인 원문

| 항목 | 실제 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 3: Two Clocks |
| Scene | Scene 2: The Second Clock |
| 관계형 Scene ID | 625fd20e-619e-57b9-92ca-67ab3a62fb54 |
| 관계형 경로 | act-4/ch-3/sc-2 |
| Chapter ID | 57b333cf-81d3-5977-af78-f3f071446872 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | 43676a32 / {chapters,2,scenes,1} |
| 승인 콘텐츠 블록 | 175개 |
| 산문·대화·표시 / 독립 수식 | 174개 / 1개 — 55번 |
| 단어 수 | 2,106 — 공백 구분, 독립 $$ 토큰 제외 |
| 전체 공백 토큰 | 2,108 |
| 본문 크기 | 14,517 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

원본 마커 사이 본문·승인 본문·작업본 재조회·Reader 재조회 SHA-256은 모두 같다.

```text
78671e792ee275beb04268ca857d455fc5da553a7f2806a336f4f903af927eeb
```

첫 문장은 `The pulsars did not know Geneva existed.`, 둘째 문장은 `That was why Sarah trusted them.`, 마지막 문장은 `And unlike the first two, it remembered the moment when the machine itself had changed.`다. 첫·마지막만 비교한 것이 아니라 전체 포함 블록을 실제 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 대조했다. 공백·철자·대시·시각·연산자·수식을 정규화하지 않았다.

전달 원본과 source-handoff.txt도 바이트 단위로 같다. 전달 파일 전체는 50,960 bytes, SHA-256 `0ddfe888243b6554f4b9f396adb67d269f208fa68828021d136208051ad5b156`이며 본문 전용 해시와 구분한다.

직전 Verification and Decimation(Reader b8ced2bc)의 전체 본문 해시는 H02의 `a413171d56787c6e08bceb02b8bc5bb735429cf6aad57b2e46da1afbf809a0aa`와 일치했다. 마지막 문장은 `The second clock still had to earn its independence.`다. 다음은 Scene 3: The Third Clock and Decomposition(Reader **2a1a4b0d**), 첫 문장은 `The third clock had been running for less than half a second.`다. 실제 계층·제목·ID·현재 본문·앞뒤 경계를 조회했으며 배열 위치를 추정하지 않았다.

## 기존본 보존과 Version 처리

반영 전 양쪽 본문은 **513개 블록·18,324 bytes**로 정확히 같았다. 전체 공백 토큰 2,597개, 독립 $$ 제외 단어 수 2,595개다. Canon 차이나 설명되지 않는 차이는 없었다. PDF 독해 전사본을 실제 DB 원문 기준으로 대신 사용하지 않았다.

양쪽 기존 원문 SHA-256:

```text
58e1025bca913087d71cd14c812b38bc00c98a8fa6b768b84494b0d24e7f6eb0
```

| 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 50개 |
| 새 Version | 125개 — rewrite 55, merge 70 |
| 새 lineage | 323개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 175개 |
| 제외 매핑 | 338개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 140개 |
| 작업본 전체 매핑 | 45,647개 유지 |

175개 승인 블록을 후보와 기존 문맥에 맞춰 검토했다. 특히 승인 124–139번의 공동 기준계·partition-test 대화는 실제 기존 393–446번 구간으로 연결을 수정했다. 앞선 대화의 동일한 `"Yes."`(기존 403번)를 재사용하지 않았고, partition-test 결론의 기존 444번을 승인 138번에 연결했다. 55번 수식은 승인된 multiline 형태 그대로 새 Version으로 저장했다.

확정 계획은 [plan.json](plan.json), 수동 조정 기록은 [mapping-review.json](mapping-review.json)이다. prepare-plan.py는 초기 후보 생성기이며 확정 계획을 대체하지 않는다. 낮은 어휘 유사성의 교체는 기술적 저장 위치 대체 이력이지 문학적 직접 유래의 단정이 아니다. 모든 선택 Unit·부모 Version은 대상 Scene 안에 한정했다. 별도 독립 에이전트 검토는 수행하지 않았다.

제외 매핑은 is_included=false, 위치 100000+기존 위치로 보존하고 기존 Version과 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A1_CH3_SC2_RESTART_D1
ID: 0422648b-8b96-43d1-838c-3d709e8b5982
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working flags: false
```

이는 전체 작업본 매핑 보존본이며 전체 DB·시스템·scene_matrices 백업이 아니다. Reader의 기존 Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 커밋 후 양쪽 보존본 동일성을 확인했다. 승인 Scene이나 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot word_count는 **208,518 → 208,029**로 갱신했다. 포함 매핑과 Version의 INNER JOIN 합계이며 null-Version 매핑은 제외한다. 새 Version 단어 수는 독립 $$도 포함하는 공백 토큰 기준이다. 본문 통계 2,106과 구분한다.

manifest는 제외 매핑도 포함하고 Version을 LEFT JOIN하며 null-Version body_hash는 none으로 표시한다. parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position 항목을 |로 연결한 SHA-256:

```text
ea5521d5748479490b04edfa23e9f7dcebb38328d18d8d7b1501d359a17af91e
```

이전 집계·manifest는 체크포인트에 보존했다. 작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

## 시험·커밋·독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·제한된 잠금·짧은 트랜잭션 원칙을 적용했다. Supabase changelog Markdown은 도구의 content-type 제한으로 가져오지 못했으며 검토 완료로 기록하지 않는다.

1. 기존 적용 Version·체크포인트 0개, 실제 대상·전체 Reader 문서·현재 작업 매핑·승인 payload와 보존 기준을 확인했다.
2. 쓰기 대상의 현재 사용자 trigger와 함수 정의를 읽었다. 기존 Version 변경 차단·잠긴 매핑 변경 차단·잠금 해제 차단이며 외부 호출이 없음을 확인했다.
3. **22:35:54.606734 KST**에 시작한 동일 SQL의 ROLLBACK 시험이 모든 불변조건을 통과했다.
4. **22:36:28.072269 KST** 독립 조회에서 조회 시각 외 전체 사전값 유지, 이번 신규 Version·체크포인트 0개를 확인했다.
5. 동일 SQL을 COMMIT하고 별도 읽기 전용 SELECT로 양쪽 전체 본문·보존본·범위·Version 연결을 재조회했다.
6. 로컬 검증기 사전·사후 모두 PASS다. 승인 파일과 실제 SQL payload, 블록·Version ID·base_version_id·순서 있는 부모·relation_type을 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

대상 Scene을 보존 이력의 이전 Scene으로 계산상 대체한 Reader 문서 해시가 사전 해시와 같았다. 실제 복원은 하지 않았다. 다른 Reader 문서, 대상 밖 작업 매핑, 기존 대상 Version, 다른 Snapshot 메타데이터, content_units·scene_matrices 해시도 보존됐다. 기존 lineage 전체·모든 잠긴 Snapshot 매핑의 전역 해시 감사는 별도로 하지 않았으며 전체 이력 무결성 감사 PASS로 확대하지 않는다. 실행 SQL은 기존 lineage나 잠긴 매핑을 수정하지 않는다.

ROLLBACK 시험·COMMIT·독립 재조회 오류는 없었다. 이번 변경은 명시된 대상 Scene 본문·publication 메타데이터, 새 Version·lineage·체크포인트, 작업 Snapshot 집계에 한정한다.

## localhost 기술 확인과 사용자 인계

[localhost — The Second Clock](http://localhost:3000/novel/quantum-vibration-novel/en#scene-43676a32)

브라우저 스킬을 읽었으나 agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 확인했다. 인증정보 복사·새 로그인·토큰·권한 조작 없이 기존 Reader 탭을 새로고침했다.

실제 화면과 접근성 트리에서 다음을 확인했다.

- 사이드 메뉴와 본문 제목의 **[v1] Scene 2: The Second Clock**.
- 직전 마지막 문장 → 새 Scene 제목 → 승인 첫·둘째 문장.
- 08:16, 21:30, 11:17, 14:44, 23:08.
- 진단 표제, thirty-one percent, ephemeris 결과 표제.
- 55번 독립 수식의 Δt 아래첨자 DM, 비례 기호, DM/ν² 분수 렌더링과 원시 $$ 미노출.
- EARLIEST DETECTABLE TIMING SUPPORT ≠ PHYSICAL ONSET.
- Geneva 파일 표제 네 개, SECOND CLOCK — WORKING CONCLUSION, 거리 측정이 아니라는 제한과 NEXT TEST 문장.
- 승인 마지막 문장 → 다음 Scene 제목 → 첫·둘째 문장과 07:03 도입부.
- 관찰 구간의 개별 문단 간격과 전달서 마커 미노출.

초기 브라우저 찾기 동작이 화면을 원하는 위치로 이동시키지 않았고 지원되지 않는 키 이름 3회가 오류를 반환했다. API 문서를 재확인하고 메뉴·스크롤 방식으로 전환해 필요한 화면 확인을 완료했다. 본문 편집 제어는 사용하지 않았다.

화면의 **8,226단어는 Chapter 3 전체**이며 이번 본문 단어 수가 아니다. 기존 Scene 1의 raw 토큰 2,369 + 이번 2,108 + 변경하지 않은 Scene 3의 3,749다. 카운터에 맞춰 본문을 변경하지 않았다.

화면 캡처는 도구 응답에서 직접 관찰했고 별도 이미지 파일은 저장하지 않았다. 화면 표본 확인은 전체 175개 블록의 바이트 동일성 검증을 대신하지 않는다. Chrome은 제목과 첫 문장이 보이는 시작 위치에 두었다.

[v1]은 수정본 반영 표시이지 사용자 최종 검수 완료 표시가 아니다. **사용자 localhost 최종 검수 대기** 상태를 유지한다. 기존 공유 원격 Reader를 갱신했으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인·캐시·다른 API 경로는 검증하지 않았다.

애플리케이션 코드·제목·다른 원고·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git·배포는 변경하지 않았다. 기존 로컬 변경을 보존했으며 이번 파일 작성은 이 보고 디렉터리에 한정했다.

## 증적

- [실행 지시](authorization.md), [전달 파일](source-handoff.txt), [승인 본문](approved.md)
- [사전 SELECT](preflight.sql), [사전 원문·매핑](preflight.json), [계층·경계·범위·trigger SELECT](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 생성기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 SELECT](readback.sql), [독립 재조회](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다.
