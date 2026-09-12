# A0-CH2-SC1-RESTART-D1 반영 결과

## 1. 최종 판정

최종 승인본 `A0-CH2-SC1-RESTART-D1`의 전체 영문 본문을 지정 Scene의 작업본과 기존 Reader 원격 DB에 반영했다. 전달 TXT의 독립된 `BEGIN MANUSCRIPT`와 `END MANUSCRIPT` 사이 원고만 사용했으며 지시문·마커·제목·해설은 본문에 넣지 않았다. 승인된 문자·문장부호·문단 경계·노트·시간·화살표를 추가 교정하지 않았다.

| 단계 | 결과 |
|---|---|
| 문안 | 사용자 최종 승인본 `A0-CH2-SC1-RESTART-D1`만 사용 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 기존 Reader 원격 DB 반영 | 완료 — 해당 Scene 본문·Version 연결·보존 이력 |
| 원문 동일성 | 커밋 후 독립 재조회한 작업본·Reader 모두 승인본과 바이트 단위 일치 |
| localhost 로그인 화면 | 부분 확인 — 앞 Scene 경계·기존 Chapter 제목·Scene 제목·승인 첫 두 블록·`05:18.` 표시 확인; 이후 구간 미완료 |
| 외부 비로그인 화면 | 반영 전·후 각각 `/auth`로 이동, 안정된 화면·DOM에서 원고 미표시 |
| 외부 로그인 독자 화면 | 이번 작업에서 검증하지 않음 |
| 별도 배포·main 병합·접근 권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 시각은 **2026-09-06 23:43:17.564064 KST**이다. 이는 정확한 커밋 완료 시각을 뜻하지 않는다. 커밋 후 **23:44:57.606446 KST**에 독립 재조회했고, **23:45:10.043394 KST**에 같은 Reader 문서의 대상 밖 보존과 Version 연결을 추가 검사했다.

## 2. 대상 식별과 기존 저장본의 차이

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| 논리적 Chapter | Chapter 2 — The Shadow Quarantine |
| Scene | Scene 1 — The Raid |
| 기존 Reader Chapter 제목 | `Chapter 1: The Architectural Flaw` — 중복 표기 보존 |
| 첫 문장 | `By 05:12, the apartment no longer looked inhabited.` |
| 마지막 문장 | `The causation was not.` |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `9da3ac4e-d7ab-5fae-94d2-5a4713b59b6e` |
| 관계형 경로 | `act-3/ch-2/sc-1` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-3` |
| Reader Scene ID | `f53f1704` |
| Reader JSON 경로 | `{chapters,1,scenes,0}` |
| 직전 Scene | The Collapse — `89b8150d` |
| 직후 Scene | The Official Verdict — `605986cc` |

제목·계층·ID·현재 원문을 함께 대조했다. 전달서의 논리적 Chapter 제목과 기존 Reader의 중복 제목이 다른 문제는 기존 구조에서 확인됐으며, 이번 승인 범위에는 제목 수정·Scene 이동이 없으므로 그대로 보존했다. 다음 Scene 첫 문장의 역사적 `Kim Ji-man`도 이번 원고에 섞거나 자동 정규화하지 않았다.

기존 Reader는 `id=4b601dc5`, `activeVersion=v_en`인 배열 항목 1개 안에 779개 블록을 저장하고 있었다. 반영 전 작업본과 Reader는 모두 **779개 블록·3,909단어**였으나 원문은 다음처럼 달랐다.

| 반영 전 원문 | 크기 | SHA-256 |
|---|---:|---|
| 관계형 작업본 | 26,289 bytes | `0909f72bec808c27191fdde2a7404572fc98f65e1526be5fd60cd2a6fc8ec259` |
| Reader | 26,288 bytes | `5bd67e1d4017bcbb0646746b00ce86bc42840c94a7341720b3b7a8dbb69f0737` |

차이는 기존 **206·208·486·506·554·635·714번**의 가족 이름·호칭 7곳뿐이다. 각각 기존 `canon_normalization` Version과 `CANON_DECISION_FAMILY_NAMES_001` 변경 기록으로 설명된다. 상세 원문과 Version은 [source-comparison.json](source-comparison.json)에 보존했다.

실제 SQL에서 양쪽 원문 SHA-256을 각각 검사하고, 전체 기존 Version·매핑과 7곳의 정확한 차이를 사전조건으로 확인했다. 비교 계산에서만 해당 차이를 반영했으며 **서로 다른 기존 작업본과 Reader는 각각 체크포인트와 Reader 이력에 그대로 보존했다.** 설명되지 않는 기존 원문 차이는 0개였고 다른 원고나 과거 이력의 이름을 일괄 정규화하지 않았다.

## 3. 승인 원문 동일성

| 검사 | 승인본 및 재조회 결과 |
|---|---|
| 인코딩·개행 | UTF-8, BOM 없음, LF |
| 블록 구분·본문 끝 | 블록 사이 LF LF, 끝 LF 1개 |
| 전체 콘텐츠 블록 | 367개 |
| 산문·대화·노트·시간·표시 블록 | 367개 |
| 독립 수식 | 0개 |
| 공백 구분 단어 수 | 3,048 |
| 본문 크기 | 19,875 bytes |
| 문자형 `\n\n` 구분자 | 0개 |
| 작업본·Reader 재조회 원문 | 각각 승인본과 바이트 단위 일치 |
| Reader와 관계형 Version 연결 불일치 | 0개 |

[승인 본문](approved.md), [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)의 SHA-256은 모두 다음과 같다.

```text
7e39b3a31ea435c829709af348167368bb75d1663689933890feda60bb53fc54
```

원본 `A0-CH2-SC1-RESTART-D1_APPROVED_COPY_ALL.txt`와 [전달 파일 사본](source-handoff.txt)도 전체 바이트가 동일했다. 지시문을 포함한 전달 파일 전체는 **30,698 bytes**, SHA-256은 `287e51c33e898f61a7183d397e8ace30678f254746e246c5ed2356c185cb2336`이며 본문 전용 해시와 구분한다.

포함 블록을 실제 순서대로 읽어 `LF LF`로 연결하고 끝 LF 1개를 붙였다. 대조 전에 철자·공백·따옴표·대시·문장부호를 정규화하지 않았다. 전체 367개 블록의 문자·순서·경계와 별도로 **41개 제목·노트·시간·화살표 블록**의 위치와 문구를 검사했다. `KNOWN EVENTS`, `YESTERDAY`, `TODAY`, 서로 다른 문맥의 `UNCONFIRMED`, `KNOWN`, `THE ORDER MATTERS.` 및 `Investigation → detention → collapse → terrorism classification`을 승인된 독립 블록으로 유지했다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 기존 paragraph Version 재사용 | 180개 |
| 새 paragraph Version | 187개 — rewrite 79개, merge 108개 |
| 새 lineage 관계 | 404개 |
| 신규 content unit | 0개 |
| 적용 전 Scene 매핑 | 779개 |
| 적용 후 포함 매핑 | 367개 |
| 적용 후 제외 매핑 | 412개 — 기존 행·Version 보존 |
| 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 | 199개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 기존 Version·lineage·잠긴 기준본·scene_matrices | 보존 |

제외 매핑은 삭제하지 않고 `is_included=false`, 위치 `100000 + 기존 위치`로 보존했으며 기존 Version과 나머지 매핑 필드는 유지했다. 199개 미참조 단위와 412개 제외 매핑은 서로 다른 집계다. 승인 블록 수를 신규 Version 생성 수로 사용하지 않았다.

다음 판단은 승인 문구를 바꾸는 편집이 아니라 기존 저장 단위와의 기술적 계보 기록이다.

- 승인 174번 `YESTERDAY`, 180번 `TODAY`, 197번 `"You believe him."`은 각각 기존 416·426·442번의 전환·반응 위치를 대체한 `rewrite`다. 기존 문구의 정확 재사용이나 직접 유래로 단정하지 않았다. 197번은 승인된 마침표를 그대로 유지한 새 발화다.
- 기존 426번은 승인 180번의 대체 단위이면서 승인 185번의 병합 부모로도 연결된다. 변경 불가능한 이전 Version을 여러 자식이 참조하는 계보이며 원고를 중복 저장하는 뜻이 아니다.
- 어머니의 승인 186번 `UNCONFIRMED`는 기존 428번을 재사용한다. Ian의 승인 205번 `KNOWN`은 기존 456번, 209번 `UNCONFIRMED`는 기존 467번을 재사용하며 초기 제목 쌍의 기존 457번과 혼동하지 않았다. 기존 464번의 생각은 승인 210번으로서 해당 제목 뒤에 놓인다.
- 승인 201번은 기존 443번의 정확한 문구를 새 승인 위치에서 재사용한다. 저장 편의를 위해 승인 순서를 기존 순서로 되돌리지 않았다.
- 승인 290·292번 실제 발화는 기존 617·622번을 재사용한다. 승인 305·306번 노트 인용은 별도 노트 단위인 기존 646·648번을 기준으로 새 Version을 만들고 실제 발화 Version을 추가 부모로 연결했다. 문자 일치가 발화와 노트의 단위 동일성을 뜻하지는 않는다.

[계획](plan.json)의 검토 요구 표기는 계획 작성 당시 기록이다. 실행 전 [담당자 검토](root-plan-review.json)와 [독립 검토](independent-review.json)를 완료했다. 모든 선택 단위·기준 Version·부모 Version은 대상 Scene 안에 있으며 커밋 후 실제 부모 순서·관계 유형·`base_version_id`와 계획을 대조했다.

반영 전 작업본 전체 `revision_content_map` 45,647개를 다음 잠긴 체크포인트에 복사했다.

```text
Checkpoint code: PRE_A0_CH2_SC1_RESTART_D1
Checkpoint ID: 744d51be-71c2-4373-8e4b-0b47b2aa99fa
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

이는 **작업본 매핑 보존본**이며 전체 DB·시스템 백업이나 `scene_matrices` 복제본은 아니다. 기존 Reader Scene 전체 JSON은 `publicationHistory` 마지막 항목의 `scene`에 보존했고, 독립 재조회에서 역사적 이름을 포함한 이전 Reader 전체와 동일함을 확인했다.

작업 Snapshot의 `word_count`는 포함 매핑 합계로 **215,163 → 214,302**로 갱신했다. `manifest_hash`는 제외 행까지 포함한 전체 작업 매핑을 parent(`NULLS FIRST`)·position·unit 순서로 정렬하고 `unit_id:body_hash:position` 항목을 `|`로 연결한 문자열의 SHA-256이다. 새 값은 다음과 같다.

```text
8f2827158ca57360e47fb8c47e432b3df3b7c414b3a998e261864874cfc3fe45
```

이전 집계·manifest는 체크포인트에 보존했으며 기존 canonical·release·primary-working 지정은 변경하지 않았다.

## 5. 트랜잭션과 독립 검증

Supabase 스킬의 적용 후 검증 원칙과 PostgreSQL 스킬의 잠금·동시성 지침을 기술 절차에 반영했다. 읽기 전용 사전검증, 제한된 잠금, 원자적 트랜잭션, 불일치 시 중단하는 사전조건, 기존본 보존 및 커밋 후 독립 재조회를 사용했다. 스킬은 원고 편집이나 다른 시스템 변경 권한을 확대하지 않았다.

1. 승인 파일·계획·사전조건·Canon 증적과 실제 SQL payload의 동일성을 검사했다.
2. 첫 ROLLBACK 적용 시험이 모든 검사를 통과했다.
3. **23:42:42.123679 KST**의 별도 사전검증 재조회에서 조회 시각을 제외한 모든 기준값 유지, 해당 체크포인트·신규 Version 0개를 확인했다. 시험용 임시 체크포인트는 최종 저장본이 아니다.
4. 동일 적용 SQL을 COMMIT한 뒤 작업본·Reader·보존본·Version·계보·대상 밖 데이터를 독립 재조회했다.
5. 같은 문서의 추가 범위 검사와 로컬 사후 검증을 완료했다. 적용 시험 및 커밋 오류는 없었다.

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

갱신된 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 MD5는 사전값 `fcc0bb616a78915842515003132341e7`과 같았다. 이는 검증용 재구성 계산이며 실제 DB 복원 변경이 아니다. 같은 문서의 이전 `The Collapse`, 다음 `The Official Verdict`, 기존 중복 Chapter 제목 등 대상 밖 내용이 보존됐음을 확인했다.

[verify-local.cjs](verify-local.cjs)의 사전·사후 검증은 모두 `PASS`다. 승인 구간 추출·해시·개행·특수 표시, Canon 7곳, 실제 SQL payload와 계획, 양쪽 DB 원문·Version 연결·계보 및 제외 매핑 보존을 검사했다. 사후 출력은 [local-verification.json](local-verification.json)에 보존했다.

화면 도구 장애 이후에도 원고를 재적용하거나 추가로 쓰지 않았다. **2026-09-07 00:00:37.001830 KST**의 읽기 전용 범위 재검사에서 대상 밖 보존 `true`, Reader Version 연결 불일치 0개를 확인했다. **00:00:46.701124 KST**의 최종 상태 조회에서는 Reader SHA-256과 작업 Snapshot manifest가 위 검증값과 같고, Reader `updated_at`도 최초 적용의 **2026-09-06 23:43:17.564064 KST**로 유지됐다. 전체 paragraph Version **46,320개**, 전체 lineage **1,464개**, 이번 신규 Version **187개**도 예상값과 같았다. 상세 증적은 [final-state-check.json](final-state-check.json)에 있다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용 변경이 없다는 뜻이다. 명시된 체크포인트 추가, 대상 Scene 메타데이터 및 작업 Snapshot 집계 갱신은 수행했다. 제목·에피그래프·다른 원고·가족 이름 Canon 전체 설정은 변경하지 않았다.

이번에 작성한 코드는 읽기 전용 증적 검증기다. 애플리케이션 코드, DB 스키마·권한·RLS, 신규 키·보안·Gateway·Migration·P0 SQL, n8n·Creatomate는 변경하지 않았다. Git 커밋·푸시·main 병합·배포도 수행하지 않았고 기존 로컬 변경사항을 보존했다.

## 6. 화면 표시와 외부 접근

**localhost 화면 검증은 `PARTIAL`이다.** 커밋 후 기존 로그인 Google Chrome의 `http://localhost:3000/novel/quantum-vibration-novel/en`을 새로고침하고 접근성 트리와 실제 스크린샷으로 다음 범위까지 확인했다. [ui-check.json](ui-check.json)의 기록 시각은 **2026-09-07 00:01:35 KST**이며, 이를 전체 화면 검수 완료 시각으로 해석하지 않는다.

- 직전 `The Collapse`의 마지막 문장 이후 기존 중복 Chapter 제목과 `[Scene 1: The Raid]` 제목 표시.
- 승인 첫 문장 `By 05:12, the apartment no longer looked inhabited.`와 둘째 블록 표시, 관찰 구간의 개별 문단 구분 유지.
- 승인 18번 `05:18.`의 독립 블록 표시.
- 기존 Chapter 전체 카운터 **7,799단어** 표시. 대상 Scene의 **3,048단어**와 변경하지 않은 `The Official Verdict`의 **4,751단어**를 합한 값이며, 카운터에 맞춰 원문을 수정하지 않았다.

이후 뉴스 제목을 찾으려는 Chrome 찾기 작업 중 Camelizer 확장 팝업이 관찰됐다. 팝업을 닫기 위한 CUA의 Escape·접근성 트리 확인 호출과 Escape 단독 호출이 각각 300초 제한으로 종료되어 추가 화면 검수를 중단했다. 팝업이 닫혔는지는 확인하지 못했으며 브라우저 강제 종료·확장 설정 변경은 하지 않았다. 근본 원인은 확정하지 않았고 이 도구 장애를 사이트 본문 결함이나 DB 반영 실패로 판정하지 않았다.

**미완료 화면 항목:** 뉴스 제목, `KNOWN EVENTS`·`YESTERDAY`·`TODAY`·`KNOWN`·`UNCONFIRMED` 및 노트 항목, 뒤쪽 시간·화살표 표시, 마지막 문장 `The causation was not.`과 다음 `The Official Verdict`로 이어지는 후방 Scene 경계. 이 항목들의 원문·순서·경계는 DB 재조회와 41개 특수 블록 검사를 포함한 로컬 검증에서 모두 통과했지만, 실제 화면까지 확인됐다는 뜻은 아니다. 브라우저 도구 복구 후 **남은 표시 검수만** 이어가야 한다.

스크린샷은 도구 응답으로 직접 관찰했으며 별도 이미지 파일은 저장하지 않았다. 화면 검증 제한을 이유로 DB를 자동 복원하거나 승인 원고·SQL을 재적용하지 않는다.

외부 비로그인 확인은 별도 클린 브라우저 세션에서 반영 전 **2026-09-06 23:39:27.684 KST**, 반영 후 **23:46:01.489 KST**에 각각 수행했다. 두 관찰은 구분되며, 반영 전 확인으로 반영 후 검증을 대체하지 않았다.

`https://khanyong-portfolio.vercel.app/novel/quantum-vibration-novel/en`은 두 번 모두 `/auth`로 이동했고 제목 `로그인 - Cover Battle Arena 100`과 로그인·이메일·비밀번호 입력란이 표시됐다. 로딩 완료 후 안정된 화면과 DOM에서 대상 Scene 제목·첫 문장·마지막 문장은 발견되지 않았다. 인증정보 입력·쿠키 및 인증 상태 복사·토큰 Reader 방문 없이 확인했으며 각 검증 세션은 종료했다. 상세 기록은 [external-check.json](external-check.json)에 있다.

이는 관찰 시점의 외부 비로그인 페이지 경로 결과로서 종합적인 접근 통제 감사가 아니다. 외부 로그인 독자의 원고·문단·캐시 상태, 원시 HTTP/API 응답과 다른 토큰 경로는 검증하지 않았다. 화면 확인은 전체 367개 블록의 바이트 동일성 검증을 대신하지 않는다. 기존 Reader 데이터는 갱신됐으므로 별도 배포가 없다는 사실만으로 독자에게 노출되지 않는다고 단정하지 않는다.

## 7. 증적과 인계

- [사용자 전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [반영 전 원문·매핑](preflight.json), [Canon 차이](source-comparison.json), [앞뒤 구간](boundaries-preflight.json)
- [Version·계보 계획](plan.json), [담당자 검토](root-plan-review.json), [독립 검토](independent-review.json), [로컬 검증 결과](local-verification.json)
- [실행한 적용 SQL — 재실행 금지](apply.sql)
- [독립 재조회용 SQL](readback.sql), [ROLLBACK·COMMIT·독립 DB 증적](db-readback.json)
- [같은 문서의 대상 밖 보존·Version 연결 검사](post-commit-scope-check.json), [해당 SELECT](post-commit-scope-check.sql)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md), [읽기 전용 로컬 검증기](verify-local.cjs)
- [localhost 부분 화면 검수와 도구 장애 기록](ui-check.json)
- [반영 전·후 외부 비로그인 접근 확인](external-check.json)
- [도구 장애 이후 최종 읽기 전용 상태·범위 재검사](final-state-check.json), [최종 상태 SELECT](final-state-check.sql)

`apply.sql`은 이미 성공한 실행의 증적이므로 **재실행하지 않는다.** `readback.sql`과 `verify-local.cjs`는 읽기 전용 검증 자료다. 복원이 필요하면 서로 다른 기존 작업본·Reader 보존 자료를 기준으로 별도 절차를 수립해야 하며, 이 보고서는 자동 복원이나 공개 범위 확대를 승인하지 않는다.

현행 대상 Scene은 `A0-CH2-SC1-RESTART-D1`이다. 승인된 작업본 저장·기존 Reader DB 반영·원문 동일성 검증은 완료됐다. 외부 비로그인 경로는 반영 후에도 로그인 화면으로 이동했다. **localhost 실제 화면 검수만 부분 완료 상태이며, 브라우저 도구 복구 후 남은 구간을 확인해야 한다.** 자동 복원·재적용·배포는 하지 않는다. 다음 원고의 편집은 이 기술적 검증과 독립적으로 계속할 수 있다.
