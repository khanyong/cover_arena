# A0-CH1-SC2-RESTART-D1 반영 결과

## 1. 최종 판정

최종 승인본 `A0-CH1-SC2-RESTART-D1`의 전체 영문 본문을 지정 Scene의 작업본과 기존 Reader 원격 DB에 반영했다. 전달 TXT의 독립된 `BEGIN MANUSCRIPT`와 `END MANUSCRIPT` 사이 원고만 사용했고 지시문·마커·제목·편집 해설은 본문에 넣지 않았다. 승인된 문자·문장부호·문단 경계·경보·노트·통화시간 표기를 임의로 변경하지 않았다.

| 단계 | 결과 |
|---|---|
| 문안 | 사용자 최종 승인본 `A0-CH1-SC2-RESTART-D1`만 사용 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 기존 Reader 원격 DB 반영 | 완료 — 해당 Scene의 본문·Version 연결·보존 이력 |
| 원문 동일성 | 커밋 후 독립 재조회한 작업본·Reader 모두 승인본과 바이트 단위 일치 |
| localhost 로그인 화면 | 첫·마지막 문장, 개별 경보·노트·통화시간, 앞뒤 Scene 경계 확인 |
| 외부 비로그인 화면 | 반영 후 `/auth`로 이동, 도착 화면과 안정된 DOM에서 원고 미표시 |
| 외부 로그인 독자 화면 | 이번 작업에서 검증하지 않음 |
| 별도 배포·main 병합·접근 권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 시각은 **2026-09-06 22:38:54.618418 KST**이다. 이는 정확한 커밋 완료 시각을 뜻하지 않는다. 커밋 후 **22:39:42.267821 KST**에 독립 재조회했고, **22:39:53.575018 KST**에 같은 Reader 문서의 대상 밖 내용과 Version 연결을 추가 검사했다.

## 2. 대상 식별과 기존 저장본의 차이

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 1 — The Architectural Flaw |
| Scene | Scene 2 — The Collapse |
| 첫 문장 | `The first warning was a vibration nobody on the street understood.` |
| 마지막 문장 | `He had not yet learned what people would do to make a center disappear.` |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `9d37d99c-9471-5a3c-9cd0-edf60c36bb24` |
| 관계형 경로 | `act-3/ch-1/sc-2` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-3` |
| Reader Scene ID | `89b8150d` |
| Reader JSON 경로 | `{chapters,0,scenes,1}` |
| 직전 Scene | The Silver Compass — 현행 승인본 `A0-CH1-SC1-RESTART-D1` |
| 직후 Scene | The Raid — Reader Scene ID `f53f1704` |

제목·계층·ID·현재 원문으로 적용 대상을 확인했고 배열 위치를 추정하지 않았다. 기존 Reader에는 `id=c6ed77ea`, `activeVersion=v_en`인 문단 배열 항목 1개 안에 615개 블록이 저장돼 있었다.

반영 전 작업본과 Reader는 각각 **615개 블록·3,017단어**였다. 서로 다른 원문 해시는 다음과 같다.

| 반영 전 원문 | 크기 | SHA-256 |
|---|---:|---|
| 관계형 작업본 | 19,178 bytes | `21dc17fb65e63ca0d89c0d37bafe6c94dc7c971d30abe10ccff6e51c1c68ce59` |
| Reader | 19,177 bytes | `ad7bc0e3183d53b715af256cf4f274ac86653c86ac8811c3d0262c72df950dae` |

두 원문의 차이는 기존 **330번 블록**의 `"Mrs. Yoo Seo-yeon?"`(Reader)와 `"Mrs. Jeon Seo-yeon?"`(작업본)뿐이었다. 기존 Version `cecaaa14-0648-40d4-b502-4a9dc59095ef`의 `canon_normalization` 및 `CANON_DECISION_FAMILY_NAMES_001` 이력으로 설명되며, 설명되지 않는 본문 차이는 0개였다.

이번 승인 **139번 블록의 `"Ms. Jeon Seo-yeon?"`**은 새 승인문에 명시된 표현이다. `Mrs.`에서 `Ms.`로 바뀐 것을 기술 담당자의 자동 교정으로 처리하지 않았다. 과거 Canon이 반영된 기존 작업본 Version을 새 Version의 기준으로 연결했다.

실행 전 작업본과 Reader의 원문 해시를 각각 검사했다. 비교 계산에서만 330번 차이를 반영해 나머지 동일성을 확인했으며, **작업본 체크포인트와 Reader 이력에는 서로 다른 기존 원문을 각각 그대로 보존했다.** 다른 Scene이나 기존 이력을 자동 정규화하지 않았고 PDF 추출문을 DB 바이트 기준본으로 대신 사용하지 않았다.

**기존 인접 Chapter 표기 불일치:** 전달서와 `docs/novel_v2/act0.md`는 다음 `The Raid`를 Chapter 2 — The Shadow Quarantine으로 식별한다. Reader와 기존 export에는 해당 Chapter 제목이 `Chapter 1: The Architectural Flaw`로 중복돼 있었다. Scene 제목·ID·첫 문장 `By 05:12, the apartment no longer looked inhabited.`으로 다음 장면을 확인했다. 이 기존 제목 불일치는 이번 적용 범위 밖이므로 수정·이동하지 않았다. 상세 근거는 [source-comparison.json](source-comparison.json)에 있다.

## 3. 승인 원문 동일성

| 검사 | 승인본 및 재조회 결과 |
|---|---|
| 인코딩·개행 | UTF-8, BOM 없음, LF |
| 블록 구분·본문 끝 | 블록 사이 LF LF, 끝 LF 1개 |
| 전체 콘텐츠 블록 | 294개 |
| 산문·대화·경보·노트·통화시간 블록 | 294개 |
| 독립 수식 | 0개 |
| 공백 구분 단어 수 | 2,387 |
| 본문 크기 | 14,838 bytes |
| 문자형 `\n\n` 구분자 | 0개 |
| 작업본 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader와 관계형 Version 연결 불일치 | 0개 |

[승인 본문](approved.md), [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)의 SHA-256은 모두 다음과 같다. 전달서의 마커 사이 원고도 같다.

```text
acd6b7f1bafa638fc2086f21c0a5d7935f8ab649125b7ca8ce78d2c21b691a66
```

원본 `A0-CH1-SC2-RESTART-D1_APPROVED_COPY_ALL.txt`와 [전달 파일 사본](source-handoff.txt)의 전체 바이트도 동일했다. 지시문을 포함한 전달 파일 전체는 **23,171 bytes**, SHA-256은 `5d54f90e0584b44bfafbf97be7f636844411e26644ef5d7f0c65b554c10c9bf0`이며 본문 전용 해시와 구분한다.

포함 블록을 실제 순서대로 읽어 `LF LF`로 연결하고 끝 LF 1개를 붙여 재구성했다. 대조 전에 철자·공백·따옴표·하이픈·대시·문장부호를 정규화하지 않았다. 전체 294개 블록의 원문·순서·경계와 별도로 17개 경보·노트·통화시간 블록의 위치와 문구도 검사했다. `WHAT I KNOW`, `WHAT I THINK`, 각 노트 항목과 `01:47`은 승인된 독립 블록으로 유지했다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 기존 paragraph Version 재사용 | 167개 |
| 새 paragraph Version | 127개 — rewrite 40개, merge 87개 |
| 새 lineage 관계 | 309개 |
| 신규 content unit | 0개 |
| 적용 전 Scene 매핑 | 615개 |
| 적용 후 포함 매핑 | 294개 |
| 적용 후 제외 매핑 | 321개 — 기존 행·Version 보존 |
| 승인본에서 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 | 139개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 기존 Version·lineage·잠긴 기준본·scene_matrices | 보존 |

제외 매핑은 삭제하지 않고 `is_included=false`, 위치 `100000 + 기존 위치`로 보존했으며 기존 Version과 나머지 매핑 필드는 유지했다. 139개는 재사용 또는 변경 계보의 부모 연결이 없는 기존 단위 수로서 제외 매핑 수와 다르다. 승인 블록 수를 신규 Version 생성 수로 사용하지 않았다.

다음 계보는 원고를 변경하는 편집 판단이 아니라 승인본을 기존 저장 단위에 연결하는 기록이다.

- 승인 131·132번은 기존 320–321번과 316–318번의 관계를 보존하면서 승인된 순서로 저장했다.
- 승인 182번은 기존 287번의 문구를 변경한 승인 블록으로서, 승인본의 뒤쪽 위치에 저장했다. 기존 순서를 맞추려고 원고를 이동하지 않았다.
- 승인 258번 `The line crackled.`는 기존 555번 `His voice returned softer.`가 있던 통화 전환 위치를 대체한 `rewrite` 계보다. 동일 원문 재사용이나 문구의 직접 유래로 단정하지 않았다.
- 동일 문구는 기존 533번과 578번에도 있었다. 533번은 재사용·부모 연결 없이 제외 매핑으로 보존했고, 578번은 해당 후반 통화 위치에 있는 승인 273번 `Static broke the sentence away from what followed.`의 부모로 연결했다. 다른 위치의 문자 일치를 문단 동일성으로 혼동하지 않았다.

[plan.json](plan.json)의 검토 요구 표기는 계획 작성 당시 기록이다. 실행 전 담당자 검토와 독립 검토를 완료했으며, 특히 258번의 대체 위치 결정과 533번 추가 설명은 [local-verification.json](local-verification.json)에 기록했다. 모든 선택 단위·부모 Version은 대상 Scene 안에 있고 새 계보의 부모 순서·관계 유형·`base_version_id`를 커밋 후 대조했다.

반영 전 작업본 전체 `revision_content_map` 45,647개는 다음 잠긴 체크포인트에 복사했다.

```text
Checkpoint code: PRE_A0_CH1_SC2_RESTART_D1
Checkpoint ID: ccd4344d-5111-45c0-b82d-8940e34319eb
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

이는 **작업본 매핑 보존본**이며 전체 DB·시스템 백업이나 `scene_matrices` 복제본이 아니다. 기존 Reader Scene 전체 JSON은 대상 Scene의 `publicationHistory` 마지막 항목의 `scene`에 보존했고, 독립 재조회에서 역사적 이름을 포함한 사전 Reader 전체와 동일함을 확인했다.

작업 Snapshot의 `word_count`는 포함 매핑의 합계로 **215,793 → 215,163**으로 갱신했다. `manifest_hash`는 제외 행까지 포함한 전체 작업 매핑을 parent(`NULLS FIRST`)·position·unit 순서로 정렬하고 `unit_id:body_hash:position` 항목을 `|`로 연결한 문자열의 SHA-256이다. 새 값은 다음과 같다.

```text
feebc4704b3b2f2b2e73ecbc5933a8fe0ecbfe9fc2dc79c7896ff91cb9bc8580
```

이전 집계·manifest는 체크포인트에 보존했고 작업 Snapshot의 canonical·release·primary-working 지정은 바꾸지 않았다.

## 5. 트랜잭션과 독립 검증

Supabase 스킬의 적용 후 검증 원칙과 PostgreSQL 스킬의 잠금·동시성 지침을 기술 절차에 반영했다. 읽기 전용 사전검증, 제한된 잠금, 원자적 트랜잭션, 불일치 시 중단하는 사전조건, 기존본 보존 및 커밋 후 독립 재조회로 승인 범위를 제한했다. 스킬 적용은 원고 편집이나 다른 시스템 변경 권한을 확대하지 않았다.

1. 승인 파일·계획·사전조건과 실제 SQL payload의 동일성을 검사하고 독립 검토를 완료했다.
2. 첫 ROLLBACK 적용 시험이 모든 검사를 통과했다.
3. **22:38:19.177571 KST**의 별도 사전검증 재조회에서 기준값 유지와 해당 체크포인트·신규 Version 0개를 확인했다. 시험에서 생성된 임시 체크포인트는 최종 저장본이 아니다.
4. 같은 적용 SQL을 COMMIT한 뒤 작업본·Reader·보존본·기존 Version·대상 밖 데이터를 독립 재조회했다.
5. 같은 문서의 추가 범위 검사와 로컬 검증을 수행했다. 이 순서에서 적용 시험 또는 커밋 오류는 없었다.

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

갱신된 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 MD5는 사전값 `a82fd96e9efd0ad81d6cfc96328b16ac`과 같았다. 이는 검증을 위한 재구성 계산이며 실제 DB를 복원한 변경이 아니다. 같은 문서의 직전 `The Silver Compass`, 다음 `The Raid`와 기존 중복 Chapter 제목 등 대상 밖 데이터가 보존됐음을 확인했다.

[verify-local.cjs](verify-local.cjs)의 사전·사후 검증은 모두 `PASS`다. 승인 구간 추출·해시·개행·블록·특수 표시, 기존 Canon 차이, 실제 SQL payload와 계획, DB 원문·매핑·Version 연결, 새 계보와 제외 매핑 보존을 검사했다. 결과는 [local-verification.json](local-verification.json)에 보존했다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용 변경이 없다는 의미다. 명시된 체크포인트 추가, 대상 Scene 메타데이터 및 작업 Snapshot 집계 갱신은 수행했다. 제목·에피그래프·다른 원고·가족 이름 Canon 전체 설정은 변경하지 않았다.

이번에 작성한 코드는 읽기 전용 증적 검증기다. 애플리케이션 코드, DB 스키마·권한·RLS, 신규 키·보안·Gateway·Migration·P0 SQL, n8n·Creatomate는 변경하지 않았다. Git 커밋·푸시·main 병합·배포도 수행하지 않았고 기존 로컬 변경사항을 보존했다.

## 6. 화면 표시와 외부 접근

커밋 후 기존 로그인 Google Chrome에서 `http://localhost:3000/novel/quantum-vibration-novel/en`을 새로고침하고 접근성 트리와 실제 화면을 확인했다. **22:49:02 KST**까지 확인을 완료했으며 상세 기록은 [ui-check.json](ui-check.json)에 있다. 편집 제어는 사용하지 않았다.

- 직전 Scene의 `Then refuse to move it.` 이후 `[Scene 2: The Collapse]` 제목과 승인 첫 문장·둘째 블록 표시.
- 승인 11·12·13·31·103번 경보를 각각 개별 블록으로 표시.
- 189번 `WHAT I KNOW`, 196번 `WHAT I THINK`와 노트 항목 8개를 각각 개별 블록으로 표시.
- 279번 `01:47` 통화시간을 독립 블록으로 표시.
- 마지막 승인 문장 이후 `[Scene 1: The Raid]`와 첫 문장 `By 05:12, the apartment no longer looked inhabited.` 표시.
- 다음 구간의 기존 중복 `Chapter 1: The Architectural Flaw` 제목은 변경 없이 표시. 관찰 구간의 문단 간격 유지, 문자형 `\n\n` 및 전달서 마커 미표시.

화면의 **4,478단어는 Chapter 1 전체 카운터**로, 변경하지 않은 Scene 1의 **2,091단어**와 이번 Scene 2의 **2,387단어**를 합한 값이다. 승인 원문이 증가한 것이 아니며 카운터에 맞춰 본문을 수정하지 않았다. 이번 승인본에는 독립 수식이 없다.

화면 캡처는 도구 응답으로 직접 관찰했으며 별도 이미지 파일은 저장하지 않았다. 화면 확인은 전체 294개 블록의 문자 동일성 증명이 아니다. 정확한 원문·순서·문단 경계는 독립 DB 재조회와 바이트 비교로 별도 검증했다.

외부 비로그인 확인은 커밋 후 **22:41:25.665 KST**에 별도 클린 브라우저 세션으로 수행했다. `https://khanyong-portfolio.vercel.app/novel/quantum-vibration-novel/en`은 `/auth`로 이동했고 제목 `로그인 - Cover Battle Arena 100`과 로그인·이메일·비밀번호 입력란이 표시됐다. 로딩이 끝난 화면과 안정된 DOM에서 해당 Scene 제목·첫 문장·마지막 문장은 발견되지 않았다. 인증정보 입력·인증 상태 복사·토큰 Reader 방문 없이 확인했으며 검증 세션은 종료했다. 상세 기록은 [external-check.json](external-check.json)에 있다.

이는 해당 시점의 외부 비로그인 페이지 경로 결과이며 종합적인 접근 통제 감사가 아니다. 외부 로그인 독자의 원고·문단·캐시 상태, 원시 HTTP/API 응답과 다른 토큰 경로는 검증하지 않았다. 화면 검사는 전체 원문의 바이트 동일성 검증을 대신하지 않는다. 기존 Reader 데이터가 갱신됐으므로 별도 배포가 없다는 사실만으로 독자에게 노출되지 않는다고 단정하지 않는다.

## 7. 증적과 인계

- [사용자 전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [반영 전 원문·매핑](preflight.json), [Canon 차이·인접 Chapter 표기 근거](source-comparison.json), [앞뒤 구간](boundaries-preflight.json)
- [Version·계보 적용 계획](plan.json), [계획 검토 및 검증 기록](local-verification.json)
- [실행한 적용 SQL — 재실행 금지](apply.sql)
- [독립 재조회용 SQL](readback.sql), [ROLLBACK·COMMIT·독립 DB 증적](db-readback.json)
- [같은 문서의 대상 밖 보존·Version 연결 검사](post-commit-scope-check.json), [해당 SELECT](post-commit-scope-check.sql)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)
- [반영 후 localhost 로그인 화면 관찰](ui-check.json), [반영 후 외부 비로그인 확인](external-check.json)
- [읽기 전용 로컬 검증기](verify-local.cjs)

`apply.sql`은 이미 성공한 실행의 증적이므로 **재실행하지 않는다.** `readback.sql`과 `verify-local.cjs`는 읽기 전용 검증 자료다. 복원이 필요하면 서로 다른 기존 작업본·Reader 보존 자료를 기준으로 별도 절차를 수립해야 하며 이 보고서는 자동 복원이나 공개 범위 확대를 승인하지 않는다.

현행 대상 Scene은 `A0-CH1-SC2-RESTART-D1`이다. 승인된 작업본 저장과 기존 Reader DB 반영은 완료됐다. 다음 원고의 편집은 기술 작업과 독립적으로 계속할 수 있다.
