# A1-CH3-SC1-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문만 작업본과 기존 Reader 원격 DB에 반영했다. 본문 교정·문단 재분할·마커·편집 해설 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 승인 원문과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침 및 실제 화면 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·권한·스키마 변경 | 수행하지 않음 |

적용 트랜잭션 시작 기록은 **2026-09-09 22:24:04.130480 KST**이며 정확한 커밋 완료 시각과 구분한다. 별도 독립 재조회는 **22:24:39.313228 KST**, 화면 확인은 **22:27:39 KST까지** 완료했다.

## 대상과 승인 원문

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 3: Two Clocks |
| Scene | Scene 1: Verification and Decimation |
| 관계형 Scene ID | 21c57800-c4ac-5883-ac40-70c38dd0c673 |
| 관계형 경로 | act-4/ch-3/sc-1 |
| 실제 Chapter ID | 57b333cf-81d3-5977-af78-f3f071446872 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | b8ced2bc / {chapters,2,scenes,0} |
| 전체 승인 블록 | 183개 |
| 산문·대화·표시 / 독립 수식 | 179개 / 4개 |
| 수식 블록 위치 | 66·68·142·156번 |
| 단어 수 | 2,361 — 공백 구분, 독립 $$ 토큰 제외 |
| 전체 공백 토큰 | 2,369 |
| 본문 크기 | 16,284 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

원본 마커 사이 본문·[승인 본문](approved.md)·[작업본 재조회](db-working-readback.md)·[Reader 재조회](db-reader-readback.md)는 모두 다음 SHA-256과 일치한다.

```text
a413171d56787c6e08bceb02b8bc5bb735429cf6aad57b2e46da1afbf809a0aa
```

첫 문장은 `The first cross-domain solve did not converge.`, 마지막 문장은 `The second clock still had to earn its independence.`다. 첫·마지막 문장만 비교한 것이 아니라 전체 포함 블록을 실제 순서대로 LF LF로 연결하고 마지막 LF 1개를 붙여 대조했다. 문자·공백·대시·연산자·LaTeX·문장부호를 정규화하지 않았다.

원본 전달서와 [사본](source-handoff.txt)도 바이트 단위로 같다. 전달 파일 전체는 **61,872 bytes**, SHA-256 `d23d5bf1e833570e21112ef1b1584edc5085500e4e59586f1713bfeff8ae985d`이며 본문 전용 해시와 구분한다.

제목·실제 부모 계층·ID·현재 본문·Reader 배열 위치를 독립 조회했다. 직전 Arrival and the Hidden Node(Reader f18137d0)의 전체 재구성 해시는 H02의 `026da5d88335cb54a36a62ff7c415307018d8d460e49bf3bb339264bfb7464b4`와 일치하고 마지막 문장은 `For this run, at least, the center would stay fixed.`다. 다음 Scene은 The Second Clock(Reader **43676a32**), 첫 두 문장은 `The pulsars did not know Geneva existed.`와 `That was why Sarah trusted them.`이다. 다른 Scene이나 제목은 변경하지 않았다.

## 기존본과 보존

반영 전 작업본과 Reader는 정확히 같은 **605개 블록·20,187 bytes**였다. 공백 토큰 2,847개에서 독립 $$ 12개를 제외한 단어 수는 2,835다. Canon 차이나 설명되지 않는 차이는 없었다. PDF 독해 전사본의 해시·단어 수를 실제 DB 기준값으로 사용하지 않았다.

양쪽 기존 원문 SHA-256:

```text
75c88f9dd4fb6ff0923b44969d5931f532759be554c00f82364a3e8933309c91
```

| Version·매핑 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 51개 |
| 새 Version | 132개 — rewrite 63, merge 69 |
| 새 lineage | 346개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 183개 |
| 제외 매핑 | 422개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 208개 |
| 작업본 전체 매핑 | 45,647개 유지 |

183개 승인 블록 모두 후보와 기존 문맥을 검토했다. 이동된 표의 대화, 불확실성 대화, PTA 필드, 마지막 Earth 의존성 대화를 실제 문맥에 맞춰 조정했다. 반복된 짧은 발화는 같은 문자열이라는 이유만으로 다른 발화 위치에서 재사용하지 않았다. 네 수식은 승인된 내용/배치가 기존과 달라 새 Version을 만들었다.

[plan.json](plan.json)은 확정 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 생성기다. [mapping-review.json](mapping-review.json)에 수동 조정 위치를 기록했다. 낮은 어휘 유사성의 대체 계보는 저장 위치 대체 기록이지 문학적 직접 유래의 단정이 아니다. 모든 Unit·부모 Version은 대상 Scene 안에 한정됐다. 담당자가 직접 검토했으며 별도 독립 에이전트 검토를 수행했다고 주장하지 않는다.

제외 매핑은 is_included=false, 위치 100000+기존 위치로 보존했고 기존 Version과 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A1_CH3_SC1_RESTART_D1
ID: eded4001-cb29-414b-8c70-5597cdd77607
State: locked / Kind: audit
Mappings: 45,647
Canonical/current-release/primary-working flags: false
```

체크포인트는 전체 작업본 매핑 보존본이며 전체 DB·시스템·scene_matrices 백업이 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 커밋 후 양쪽 보존본의 동일성을 확인했다. 승인 Scene과 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot word_count는 **208,996 → 208,518**로 갱신했다. 포함 매핑을 paragraph_versions와 INNER JOIN하여 저장 word_count를 합산하므로 null-Version 매핑은 합계에서 제외된다. 새 Version의 단어 수는 공백 토큰 기준으로 독립 $$도 포함하며, 승인 본문 통계 2,361과 구분한다.

manifest는 제외 매핑도 포함하고 Version은 LEFT JOIN한다. null-Version의 body_hash는 none으로 표시하며 parent(NULLS FIRST)·position·unit 순서의 unit_id:body_hash:position 항목을 |로 연결해 SHA-256을 계산했다.

```text
f54f7c5ab49929849888d585561474bbbff9504f6d6560f4bba82154c710855f
```

이전 집계·manifest는 체크포인트에 보존했다. 작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

## 실행과 독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·제한된 잠금·짧은 트랜잭션 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 도구의 content-type 제한으로 가져오지 못했으며 검토 완료로 기록하지 않는다.

- 사전 조회에서 이번 승인 관련 기존 Version·체크포인트가 0개임을 확인했다.
- 현재 쓰기 대상 테이블의 사용자 trigger와 함수 정의를 읽었다. 관찰된 함수는 기존 Version 변경 차단·잠긴 매핑 변경 차단·잠금 해제 차단이며 외부 호출은 없었다. 내부 제약과 함께 되돌릴 수 있는 대상 작업으로 시험했다.
- **22:22:29.384725 KST**에 시작한 ROLLBACK 시험이 모든 불변조건을 통과했다.
- **22:22:53.694362 KST**의 독립 조회에서 관찰 시각 외 사전값이 모두 같고 새 Version·체크포인트가 0개임을 확인했다.
- 같은 SQL을 COMMIT한 뒤 별도 읽기 전용 SELECT로 양쪽 원문·보존본·범위·연결을 재조회했다.
- 로컬 검증기는 사전·사후 모두 PASS다. 승인 원문과 실제 SQL payload, 계획, 전체 블록, Version ID, base_version_id, 순서 있는 부모와 relation_type을 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

같은 Reader 문서를 계산상 이전 Scene으로 대체한 해시가 사전 문서 해시와 같았다. 실제 복원은 하지 않았다. 다른 Reader 문서, 대상 밖 작업 매핑, 기존 대상 Version, 다른 Snapshot 메타데이터, content_units·scene_matrices 해시도 보존됐다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 별도로 수행하지 않았으며, 이를 전체 이력 무결성 PASS로 확대하지 않는다. 실행 SQL은 기존 lineage·잠긴 매핑을 수정하지 않는다.

준비 단계의 읽기 전용 범위 SELECT에서 scene_matrices에 없는 id 정렬 참조가 있어 실패했다. 첫 응답 파싱도 오류 형식을 처리하지 못했고, 재조회로 원인을 확인한 뒤 전체 행 JSON 정렬로 고쳐 성공했다. 원격 쓰기 전의 준비 조회 문제이며 ROLLBACK 시험·COMMIT 오류는 없었다.

명시된 신규 체크포인트·대상 Scene publication 메타데이터·작업 집계 외에 다른 Scene 본문·제목·매핑 변경은 없다.

## localhost와 사용자 인계

[localhost — Verification and Decimation](http://localhost:3000/novel/quantum-vibration-novel/en#scene-b8ced2bc)

브라우저 스킬을 확인했으나 agent-browser 실행 파일이 없어 기존 로그인 Google Chrome을 native CUA로 제어했다. 인증 상태 복사·신규 로그인·토큰·권한 조작 없이 새로고침했다.

접근성 트리와 실제 화면에서 다음을 확인했다.

- 사이드 메뉴와 본문의 **[v1] Scene 1: Verification and Decimation**.
- 직전 마지막 문장 → Chapter 3 → Scene 제목 → 승인 첫·둘째 블록.
- REDUCED CROSS-INSTRUMENT OBSERVABLES와 여덟 필드, 09:18의 다섯 비교 규칙.
- 광학 주파수·97±5일·PTA 주파수·63/100000 수식의 독립 렌더링. 아래첨자·지수·분수·단위 표시와 원시 $$ 미노출.
- 68% NO / 95% YES, 100,000/63 카운터, 마지막 두 대문자 결론.
- 최종 문장 → The Second Clock 제목 → 다음 첫·둘째 문장과 08:16 도입부.
- 관찰 구간의 개별 문단 간격 유지. 전달 마커·해설·문자형 문단 구분자 미노출.

화면의 **8,715단어는 Chapter 3 전체**다. 이번 Scene의 raw 토큰 2,369와 다른 Scene 6,346을 포함하며 이번 승인본 2,361단어와 다르다. 표시값에 맞춰 원고를 수정하지 않았다.

화면 캡처는 도구 응답에서 직접 관찰했고 별도 이미지 파일은 저장하지 않았다. 전체 183개 블록의 문자·순서·경계 동일성은 화면 표본 확인이 아닌 독립 DB 바이트 대조로 검증했다.

Chrome은 해당 Scene 시작 위치로 돌려 두었다. ACT 1 → Chapter 3 → **[v1] Scene 1**에서 정독할 수 있다. [v1]은 수정본 반영 표시이며 사용자 최종 수용 표시는 아니다.

기존 공유 원격 Reader DB가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인/비로그인 화면·캐시·다른 API 경로는 이번에 검증하지 않았다. 애플리케이션 코드·제목·다른 원고·스키마·RLS·권한·보안·Gateway·Migration·Notion·Git·배포는 변경하지 않았으며 기존 로컬 작업을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달 파일](source-handoff.txt), [승인 본문](approved.md)
- [사전 SELECT](preflight.sql), [사전 원문·매핑](preflight.json), [계층·경계·범위·trigger SELECT](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 SELECT](readback.sql), [독립 재조회](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 기록](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다. 최종 상태는 사용자 localhost 최종 검수 대기다.
