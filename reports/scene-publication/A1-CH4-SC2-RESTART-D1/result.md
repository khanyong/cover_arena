# A1-CH4-SC2-RESTART-D1 — The Calculus of Rupture 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 승인·실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 B1_v1.1_STRUCT_DRAFT 작업본과 localhost가 사용하는 기존 Reader 원격 DB에 반영했다. 본문·수식·문단 경계·제목을 수정하거나 전달 마커·해설을 삽입하지 않았다.

| 단계 | 결과 |
|---|---|
| 작업본 및 기존 Reader DB | 실제 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 승인 원문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침 및 화면 관찰 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작은 **2026-09-11 17:51:18.655845 KST**, 독립 재조회는 **17:52:18.010548 KST**다. 트랜잭션 시작은 정확한 커밋 완료 시각이 아니다. 화면 확인은 **17:59:21 KST까지** 완료했다.

## 대상 및 전체 원문 대조

| 항목 | 값 |
|---|---|
| Supabase | khanyong_projects / iklsghevdtqqkjuaympc |
| 계층 | ACT 1: THE RETURNING SIGNATURE / Chapter 4: The Rupture Front / Scene 2: The Calculus of Rupture |
| 관계형 Scene ID | dd878a38-c82a-508a-9ce5-93c82a764b8c |
| 관계형 경로 | act-4/ch-4/sc-2 |
| Chapter ID | e844104c-08d7-5b7b-9cf9-34f8c269ef0a |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | b3d54f9e / {chapters,3,scenes,1} |
| 승인 블록 | 248개 — 산문·대화·표시 241개, 독립 수식 7개 |
| 수식 위치 | 18·23·34·95·102·108·120번 |
| 단어 수 | 3,307 — 독립 $$ 제외; 전체 공백 토큰 3,321 |
| 본문 크기 | 21,947 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 마지막 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 SHA-256:

```text
df85ad6a379e7f6b0974fb13b475c6c2039997fe6a1acb21af73e87ac0fa4d37
```

첫 문장은 `The speed came from an angle.`, 마지막 문장은 `He left the calendar field empty and began listing what the first machine would have to measure.`다. 첫·마지막 문장만이 아니라 전체 포함 블록을 실제 순서로 연결해 바이트 대조했다. 공백·문장부호·LaTeX·개행을 정규화하지 않았다.

전달 파일과 사본은 66,900 bytes, SHA-256 `9fe550a69378365144ab6352e9a62e413c5bc2ebe51f48c5f0813b7e53c12901`로 동일하다. 이는 본문 전용 해시와 구분한다.

제목·실제 부모 계층·ID·현재 본문·Reader 위치로 대상을 식별했다. 직전 Topological Invariants Match의 전체 재구성 해시 `262fb3980a834db7dc5358e1ed5a9385022198770afa976cc2294f2076ec7d49`가 H02와 일치하며 마지막 문장은 `He left the arrival time blank.`다. 직후는 The Causal Limit(Reader 52902ef2)이며 `Arthur Sterling's objection arrived at 05:52 the next morning.`으로 시작한다. 뒤 Scene의 기존 시간 표현을 이번 문안에 맞춰 고치지 않았다.

## 기존본 보존 및 Version 처리

반영 전 양쪽 원문은 정확히 같은 **779개 블록·28,733 bytes**였다. 독립 $$ 제외 4,178단어, 전체 공백 토큰 4,202개다. Canon 차이·설명되지 않는 원문 차이는 없었다. 해당 승인 관련 기존 Version·체크포인트는 없었다.

양쪽 기존 원문 SHA-256:

```text
5bf17d675573b9099d26c8e08e3b74fba0fe7d08252e20d75ed74f6156898955
```

| 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 66개 |
| 새 Version | 182개 — rewrite 79, merge 103 |
| 새 lineage | 536개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 248개 |
| 제외 매핑 | 531개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 181개 |
| 작업본 전체 매핑 | 45,647개 유지 |

248개 승인 블록과 기존 문맥을 검토하고 초기 후보의 수식·지연 시각·이동 대화·반복 발화 연결을 조정했다. 문자열이 같다는 이유만으로 다른 발화 위치를 재사용하지 않았다. 확정 계획은 [plan.json](plan.json), 문맥 검토는 [mapping-review.json](mapping-review.json)이다. prepare-plan.py는 초기 후보 산출기이며 재실행 결과가 확정 계획을 대신하지 않는다. 낮은 어휘 유사성의 대체 계보는 저장 위치 대체 기록이지 문학적 직접 유래의 단정이 아니다. 별도 독립 에이전트 검토는 수행하지 않았다.

제외 매핑은 is_included=false와 위치 100000+기존 위치로 보존하며 기존 Version 및 나머지 필드는 유지했다. 모든 Unit·부모 Version은 대상 Scene 안에 한정했다.

```text
Checkpoint: PRE_A1_CH4_SC2_RESTART_D1
ID: 8fe9ea28-5112-4a5b-aee2-ed70e2f83803
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

체크포인트는 전체 작업본 매핑 보존본이며 전체 DB·시스템 백업이 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 별도로 그대로 보존했다. 두 보존본을 커밋 후 대조했다. 승인 Scene이나 작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **206,897 → 206,016**, manifest는 다음과 같다.

```text
25cecc7d8cf82efb3d20cb2cec66f00d6f02875a067695d47f3a133b49e5619d
```

단어 집계는 포함 매핑과 Version의 INNER JOIN 및 저장 word_count 합계로 승인 통계와 구분한다. manifest는 제외 매핑까지 LEFT JOIN하고 null-Version 해시를 none으로 표시하며 parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다. 이전 집계·manifest는 체크포인트에 보존했다. 작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

## 실행 및 독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·짧은 트랜잭션·제한된 잠금 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 현재 대상·원문·매핑·Reader 전체 문서·범위·기존 적용 여부 및 쓰기 대상 trigger/함수 정의를 조회했다.
2. **17:50:01.127757 KST**에 시작한 ROLLBACK 시험이 통과했다.
3. **17:50:38.242108 KST**에 독립 재조회하여 사전 상태 유지와 미반영을 확인했다.
4. 같은 검증된 SQL을 COMMIT한 뒤 별도 읽기 전용 SELECT로 양쪽 저장본·보존본·Version 연결·대상 밖 범위를 확인했다.
5. 로컬 검증기의 사전·사후 검사가 PASS다. 실제 SQL payload와 승인 원문·수식·블록, Version ID, base_version_id, 부모 순서·relation_type을 대조했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

전체 Reader 문서에서 대상 Scene을 계산상 이전 Scene으로 대체한 해시가 사전 문서 해시와 같았다. 실제 복원은 하지 않았다. 대상 밖 작업 매핑·다른 Reader 문서·기존 대상 Version·다른 Snapshot 메타데이터·content_units·scene_matrices·제외 매핑도 대조했다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 수행하지 않았다. 실행 SQL은 기존 lineage·잠긴 매핑을 수정하지 않는다. 적용 시험·COMMIT·독립 재조회에서 DB 오류는 없었다.

## localhost 확인 및 사용자 인계

[localhost — The Calculus of Rupture](http://localhost:3000/novel/quantum-vibration-novel/en#scene-b3d54f9e)

agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 제어했다. 인증 복사·신규 로그인·권한 변경 없이 커밋 후 Reader를 새로고침했다. 접근성 트리와 실제 화면으로 다음을 확인했다.

- 메뉴 및 본문의 [v1] Scene 2: The Calculus of Rupture.
- 직전 마지막 문장 → 대상 제목 → 승인 첫·둘째 블록.
- 다섯 입력 표제와 네 가설 A–D의 개별 문단.
- 일곱 독립 수식의 분수·첨자·기호 렌더링 및 관찰 구간의 원시 $$ 미노출.
- 현재 front 위치 관찰 한계, 조건부 Earth intercept·launch history 표제와 세 대안 모델.
- Vance의 에너지·하드웨어 질문 및 `Then build the one that can.`.
- UNKNOWN 네 항목, CONTROL REQUIREMENTS 세 문장.
- 승인 마지막 문장 → The Causal Limit 제목 → 다음 첫 문장.
- 관찰 구간의 개별 문단 간격과 전달 마커·해설 미노출.

화면의 **8,623단어는 Chapter 4 전체**이며 2,340 + 3,321 + 2,962 raw 토큰 합계다. 표시값에 맞춰 원고를 수정하지 않았다. 전체 248개 블록의 문자·순서·경계 동일성은 화면 표본이 아니라 독립 DB 바이트 대조로 검증했다. 스크린샷은 도구 응답에서 직접 관찰했으며 별도 이미지 파일로 저장하지 않았다.

Chrome은 대상 Scene 시작 부분에 두었다. ACT 1 → Chapter 4 → **[v1] Scene 2**에서 정독할 수 있다. [v1]은 수정본 반영 표시이지 사용자 최종 수용 표시가 아니다. 최종 정독은 대기다.

기존 공유 원격 Reader DB를 갱신했으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인/비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 애플리케이션 코드·제목·다른 Scene·스키마·RLS·권한·보안·Gateway·Migration·Notion·Git·배포는 변경하지 않았고 기존 로컬 변경을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달 파일](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 SQL](preflight.sql), [사전 원문·매핑](preflight.json)
- [계층·경계·범위 SQL](identity-scope.sql), [해당 결과](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 SQL](readback.sql), [독립 재조회](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다.
