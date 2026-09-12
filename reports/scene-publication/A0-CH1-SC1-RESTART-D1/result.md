# A0-CH1-SC1-RESTART-D1 반영 결과

## 1. 최종 판정

최종 승인본 `A0-CH1-SC1-RESTART-D1`의 Scene 전체를 `B1_v1.1_STRUCT_DRAFT` 작업본과 기존 Reader 원격 DB에 반영했다. 전달 TXT의 `BEGIN MANUSCRIPT` 다음부터 `END MANUSCRIPT` 직전까지의 영문만 사용했고, 지시문·마커·편집 해설은 본문에 넣지 않았다. 승인본의 문자·문장부호·문단 경계·문자메시지를 임의로 변경한 내역은 없다.

| 단계 | 결과 |
|---|---|
| 문안 | 사용자 최종 승인본만 사용 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 기존 Reader 원격 DB 반영 | 완료 — 지정 Scene의 본문·버전 연결·보존 이력 |
| 원문 동일성 | 커밋 후 독립 재조회한 작업본·Reader 모두 승인본과 바이트 단위 일치 |
| localhost 로그인 화면 | 첫 문장·문단·문자메시지·마지막 문장·앞뒤 구간 경계 확인 |
| 외부 비로그인 화면 | 반영 후 `/auth`로 이동, 해당 화면에서 원고 미표시 |
| 외부 로그인 독자 화면 | 이번 작업에서 검증하지 않음 |
| 별도 배포·main 병합·접근 권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 시각은 **2026-09-06 21:09:59.093885 KST**이다. 이는 정확한 커밋 완료 시각과 구분한다. 커밋 완료 후 **21:11:45.362230 KST**에 독립 재조회했고, **21:12:21.074306 KST**에 같은 Reader 문서의 대상 밖 내용과 버전 연결을 추가 검사했다.

## 2. 대상 식별과 반영 전 원문 차이

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 1 — The Architectural Flaw |
| Scene | Scene 1 — The Silver Compass |
| 첫 문장 | `The compass had belonged to Ian's grandfather before it belonged to his father.` |
| 마지막 문장 | `Then refuse to move it.` |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `3c72e09c-e060-5756-8c71-5bde34cfbc54` |
| 관계형 경로 | `act-3/ch-1/sc-1` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-3` |
| Reader Scene ID | `836ceb36` |
| Reader JSON 경로 | `{chapters,0,scenes,0}` |
| 직전 구간 | PROLOGUE / Chapter 3 / Scene 2 — Exile and the Geometric Boundary |
| 직후 구간 | ACT 0 / Chapter 1 / Scene 2 — The Collapse |

제목·계층·ID·현재 원문으로 대상을 확인했고 배열 위치를 추정하지 않았다. 기존 Reader Scene의 문단 배열에는 `id=9fe1eb8b`, `activeVersion=v_en`인 항목 1개가 있었으며 그 본문 안에 404개 블록이 저장돼 있었다. `9fe1eb8b`는 문단 항목 ID이고 Scene ID `836ceb36`과 구분한다.

반영 전 작업본과 Reader는 각각 404개 블록·2,589단어였지만, 원문 해시는 다음처럼 달랐다.

| 반영 전 원문 | 크기 | SHA-256 |
|---|---:|---|
| 관계형 작업본 | 16,572 bytes | `32944e775ef1b4cc68e26c45749e1ec688c83e5149738fdff996fdbfda1448c7` |
| Reader | 16,571 bytes | `6734f3b3bfa164f818f3931ebe432d30dce4f40f62a36f5a4d71718ae16e1bb2` |

두 원문의 차이는 정확히 다음 두 블록의 이름뿐이었다. 그 외 설명되지 않는 차이는 0개였다.

| 기존 블록 위치 | 기존 Reader | 기존 작업본 | 근거 |
|---:|---|---|---|
| 8 | `Kim Ji-man` | `Yoo Ji-man` | 기존 Version의 `canon_normalization` 이력 |
| 236 | `Yoo Seo-yeon` | `Jeon Seo-yeon` | 기존 Version의 `canon_normalization` 이력 |

이는 과거 승인된 `CANON_DECISION_FAMILY_NAMES_001` 및 Pass 2A 기록으로 설명되는 차이다. 새 승인본에는 이미 `Yoo Ji-man`과 `Jeon Seo-yeon`이 들어 있으며 기술 담당자가 이름을 새로 교정한 것이 아니다. 기존 작업본의 정규화된 Version을 변경 계보의 기준으로 사용했다.

실행 전 두 원문의 해시를 각각 검사했고, 비교 계산에서만 위 두 블록의 이름 차이를 반영해 나머지 동일성을 확인했다. **작업본 체크포인트에는 정규화된 기존 작업본을, Reader 이력에는 역사적 이름을 포함한 기존 Reader 전체를 각각 그대로 보존했다.** 기존 Reader 이력이나 다른 Scene을 자동 정규화하지 않았다. PDF 추출문도 DB의 바이트 기준본으로 대신 사용하지 않았다. 상세 근거는 [source-comparison.json](source-comparison.json)에 있다.

## 3. 승인 원문 동일성

| 검사 | 승인본 및 재조회 결과 |
|---|---|
| 인코딩·개행 | UTF-8, BOM 없음, LF |
| 블록 구분·본문 끝 | 블록 사이 LF LF, 끝 LF 1개 |
| 전체 콘텐츠 블록 | 225개 |
| 산문·대화·문자메시지 블록 | 225개 |
| 독립 수식 | 0개 |
| 공백 구분 단어 수 | 2,091 |
| 본문 크기 | 13,234 bytes |
| 문자형 `\n\n` 구분자 | 0개 |
| 작업본 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader와 관계형 Version 연결 불일치 | 0개 |

[승인 본문](approved.md), [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)의 SHA-256은 모두 다음과 같다. 전달 파일의 마커 사이에서 추출한 본문도 같다.

```text
cfd969990aed3881603d823aac0a77452e65bf9764d65249f2603cb39ca06094
```

원본 `A0-CH1-SC1-RESTART-D1_APPROVED_COPY_ALL.txt`와 [전달 파일 사본](source-handoff.txt)의 전체 바이트도 동일함을 확인했다. 지시문을 포함한 전달 파일 전체는 **19,936 bytes**, SHA-256은 `7bd7fa955c28a1a961d1b3cfc393a56132e6e10e98f1e4ea220876c3480c2c02`이다. 위 본문 전용 해시와 구분한다.

저장된 포함 블록을 실제 위치 순서로 읽어 `LF LF`로 연결하고 끝 LF 1개를 붙여 대조했다. 비교 전에 철자·공백·따옴표·문장부호를 정규화하지 않았다. 225개 블록 전체의 문자·순서·경계 검증은 화면 관찰과 별도로 수행했다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 기존 paragraph version 재사용 | 145개 |
| 새 paragraph version | 80개 — rewrite 26개, merge 54개 |
| 새 lineage 관계 | 176개 |
| 신규 content unit | 0개 |
| 적용 전 Scene 매핑 | 404개 |
| 적용 후 포함 매핑 | 225개 |
| 적용 후 제외 매핑 | 179개 — 기존 행·Version 보존 |
| 승인본에서 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 | 83개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 기존 Version·lineage·잠긴 기준본·scene_matrices | 보존 |

제외된 179개 매핑은 삭제하지 않고 `is_included=false`, 위치 `100000 + 기존 위치`로 보존했다. 기존 paragraph Version 참조는 유지했다. 83개는 재사용 또는 변경 계보의 부모 연결이 없는 기존 단위 수이며 제외 매핑 수와 다르다. 승인 블록 수를 신규 Version 생성 수로 사용하지 않았다.

[계획](plan.json)에 재사용·병합·부모 관계를 기록했다. 반복되는 동일 문장도 기존 위치와 계보를 식별했고, 승인본에서 통합된 대화·동작의 부모 관계를 기록하되 본문 문단 경계를 다시 바꾸지 않았다. 모든 재사용·새 계보 참조는 대상 Scene 안에 한정됐다. 새 Version의 `base_version_id`, 변경 유형, 부모 연결 순서 및 관계 유형을 재조회 결과와 대조했다.

반영 전 작업본 전체 `revision_content_map` 45,647개는 다음 체크포인트에 복사했다.

```text
Checkpoint code: PRE_A0_CH1_SC1_RESTART_D1
Checkpoint ID: 47a21b41-13a7-4e55-8da7-7cdd8e3ae110
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

이는 **작업본 매핑 보존본**이며 전체 DB·시스템 백업이나 `scene_matrices` 복제본이 아니다. 기존 Reader Scene 전체 JSON은 대상 Scene의 `publicationHistory` 마지막 항목의 `scene`에 보존했고, 독립 재조회에서 사전 Reader 전체와 동일함을 확인했다.

작업 Snapshot의 `word_count`는 포함 매핑의 단어 수 합계로 **216,291 → 215,793**으로 갱신했다. `manifest_hash`는 제외 행까지 포함한 전체 작업 매핑을 parent(`NULLS FIRST`)·position·unit 순서로 정렬하고 `unit_id:body_hash:position` 항목을 `|`로 연결한 문자열의 SHA-256이다. 새 값은 다음과 같으며 이전 집계·manifest는 체크포인트에 보존했다.

```text
111be2f6594bacd44f43a298bf79c9ac45be0ff9f52ec250a53b514b98737e16
```

작업 Snapshot의 canonical·release·primary-working 지정은 변경하지 않았다.

## 5. 트랜잭션과 독립 검증

Supabase 스킬의 적용 후 검증 원칙과 PostgreSQL 스킬의 잠금·동시성 지침을 기술 절차에 반영했다. 읽기 전용 사전검증, 제한된 잠금, 원자적 트랜잭션, 불일치 시 중단하는 사전조건, 기존본 보존 및 커밋 후 독립 재조회로 승인 범위를 제한했다. 스킬 적용은 원고 편집이나 다른 시스템 변경의 승인을 확대하지 않았다.

1. 원본 전달 파일·승인 본문·계획과 실제 SQL payload의 동일성을 검사했다. 반영 전 작업본·Reader의 서로 다른 원문 해시, 전체 Reader Scene, 대상 문서·매핑과 보존 기준값을 검사했다.
2. 첫 ROLLBACK 적용 시험이 모든 검사를 통과했다.
3. 별도 조회 **21:09:34.740769 KST**에서 모든 사전검증 값 유지, 해당 체크포인트 0개·신규 Version 0개를 확인했다. 시험 결과의 임시 체크포인트는 최종 저장본이 아니다.
4. 같은 적용 SQL을 COMMIT한 뒤 작업본·Reader·보존 이력·기존 Version·대상 밖 데이터를 독립 재조회했다.
5. 같은 Reader 문서의 추가 범위 검사와 읽기 전용 로컬 검증을 수행했다.

적용 시험 전에 읽기 전용 메타데이터·경계 확인 SELECT에서 없는 `parent_id` 참조와 따옴표 구문 오류가 각 1회 있었고 수정한 SELECT는 성공했다. 이 준비 조회들은 원격 쓰기를 수행하지 않았으며, 위 ROLLBACK 적용 시험의 오류와 혼동하지 않는다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
backupHashMatches: true
oldTargetVersionsUnchanged: true
outsideWorkingMapUnchanged: true
otherDocumentsUnchanged: true
unitsUnchanged: true
snapshotFlagsUnchanged: true
distinct_working_and_reader_preimages_preserved: true
reader_version_mapping_mismatches: 0
outside_target_within_document_unchanged: true
```

갱신된 Reader 문서의 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 MD5는 사전값 `e137ae8143e42f5ca730d87b0f200697`과 같았다. 이는 보존 검증을 위한 재구성 계산이며 실제 DB를 복원한 변경이 아니다. 같은 문서의 `The Collapse` 등 대상 밖 Scene·Chapter가 유지됐음을 추가 확인했다.

[verify-local.cjs](verify-local.cjs)의 사전검증과 커밋 후 검증 모드 모두 `PASS`다. 승인 구간 추출·해시·문단·단어 수, 두 사전 원문의 정확한 Canon 차이, SQL payload·계획·사전조건, DB 원문·매핑·Version ID, 새 계보와 제외 매핑 보존을 검사했다. 결과는 [local-verification.json](local-verification.json)에 보존했다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용 변경이 없다는 의미다. 명시된 체크포인트 추가와 대상 Scene 메타데이터·작업 Snapshot 집계 갱신은 수행했다. Act·Chapter·Scene 제목, 에피그래프, 다른 원고와 가족 이름 Canon 전체 설정은 변경하지 않았다.

이번 작업에서는 코드, 신규 키, 보안·권한·RLS·Gateway·Migration·P0 SQL, n8n·Creatomate를 변경하지 않았다. Git 커밋·푸시·main 병합·배포도 수행하지 않았고 기존 로컬 변경사항을 보존했다.

## 6. 화면 표시와 외부 접근의 한계

커밋 후 기존 로그인 Chrome에서 `http://localhost:3000/novel/quantum-vibration-novel/en`을 새로고침했다. **21:16:33 KST**까지 접근성 트리와 실제 화면을 확인했으며 상세 기록은 [ui-check.json](ui-check.json)에 있다.

- 직전 Prologue Scene의 마지막 문장 이후 ACT 0·Chapter 1·Scene 1 제목과 승인 첫 문장·둘째 블록 표시.
- 승인된 세 문자메시지를 각각 별도 블록으로 표시.
- 마지막 `Then refuse to move it.` 이후 `[Scene 2: The Collapse]`와 첫 문장 `The first warning was a vibration nobody on the street understood.` 표시.
- 관찰 구간의 개별 문단 간격 유지, 문자형 `\n\n` 및 전달서 마커 미표시.

화면의 **5,108단어는 Chapter 1 전체 카운터**로, 이번 Scene의 **2,091단어**와 변경하지 않은 다음 Scene의 **3,017단어**를 합한 값이다. 승인 원문이 증가한 것이 아니며 카운터에 맞춰 본문을 수정하지 않았다. 이번 승인본에는 독립 수식이 없다.

화면 캡처는 도구 응답으로 관찰했으며 별도 이미지 파일은 저장하지 않았다. 화면 확인은 전체 원문 동일성을 대신하지 않는다. 정확한 원문·순서·문단 경계는 독립 DB 재조회와 바이트 비교로 검증했다.

외부 비로그인 검증은 커밋 후 **21:13:34.477 KST**에 별도 클린 브라우저 세션으로 수행했다. `https://khanyong-portfolio.vercel.app/novel/quantum-vibration-novel/en`은 `/auth`로 이동했고 로그인 화면이 표시됐다. 도착한 화면과 안정된 DOM에서 해당 Scene 제목·첫 문장·마지막 문장은 발견되지 않았다. 인증정보 입력·인증 상태 복사·토큰 Reader 방문 없이 확인했고 검증 세션은 종료했다.

이는 해당 시점의 **외부 비로그인 페이지 경로**에 한정된 결과다. 외부 로그인 독자의 현행 본문·문단·캐시 상태, 원시 HTTP/API 응답이나 다른 토큰 경로의 접근 통제는 검증하지 않았다. 기존 Reader 데이터가 갱신됐으므로 별도 배포가 없다는 사실만으로 독자 노출이 없다고 단정하지 않는다.

## 7. 증적과 인계

- [사용자 전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [반영 전 원문·매핑](preflight.json), [사전 원문 차이와 Canon 근거](source-comparison.json), [앞뒤 구간](boundaries-preflight.json)
- [읽기 전용 사전검증 SELECT](preflight.sql), [앞뒤 구간 확인 SELECT](boundaries-preflight.sql)
- [Version·계보 적용 계획](plan.json)
- [실행한 적용 SQL — 재실행 금지](apply.sql)
- [독립 재조회용 SQL](readback.sql), [ROLLBACK·COMMIT·독립 DB 증적](db-readback.json)
- [같은 문서의 대상 밖 보존·Version 연결 검사](post-commit-scope-check.json), [해당 SELECT](post-commit-scope-check.sql)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)
- [localhost 로그인 화면 관찰](ui-check.json), [외부 비로그인 확인](external-check.json)
- [읽기 전용 로컬 검증기](verify-local.cjs), [검증 PASS 기록](local-verification.json)

`apply.sql`은 이미 성공한 실행의 증적이므로 **재실행하지 않는다.** `readback.sql`과 `verify-local.cjs`는 읽기 전용 검증 자료다. 복원이 필요하면 서로 다른 기존 작업본·Reader 보존 자료를 기준으로 별도 절차를 수립해야 하며 이 보고서는 자동 복원이나 공개 범위 확대를 승인하지 않는다.

현행 대상 Scene은 `A0-CH1-SC1-RESTART-D1`이다. 승인된 작업본 저장과 기존 Reader DB 반영은 완료됐다. 다음 원고의 편집은 기술 작업과 독립적으로 계속할 수 있다.
