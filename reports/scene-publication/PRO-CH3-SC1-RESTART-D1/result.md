# PRO-CH3-SC1-RESTART-D1 반영 결과

## 1. 최종 판정

사용자가 이행을 지시한 최종 전달 파일의 `BEGIN MANUSCRIPT`와 `END MANUSCRIPT` 사이 영문 본문을 Prologue Chapter 3, Scene 1의 작업본과 기존 Reader 원격 DB에 반영했다. 승인문·편집 설명·구분자는 본문에 저장하지 않았다. 승인 본문의 문자·문장부호·수식·문단 경계 변경은 0건이다.

| 단계 | 결과 |
|---|---|
| 문안 | 최종 승인본 `PRO-CH3-SC1-RESTART-D1`만 사용 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 기존 Reader 원격 DB 반영 | 완료 — 대상 Scene의 본문·버전 연결·보존 이력 |
| DB 원문 동일성 | 커밋 후 독립 재조회한 작업본·Reader 모두 승인본과 바이트 단위 일치 |
| localhost 로그인 화면 | 반영 후 첫 문장·두 수식·마지막 문장·다음 Scene 경계 확인 |
| 외부 비로그인 화면 | 반영 전·후 모두 `/auth`로 이동, 원고 미표시 |
| 외부 로그인 독자 화면 | 이번 작업에서 검증하지 않음 |
| 별도 배포·main 병합·접근 권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 시각은 **2026-09-06 17:41:10.508944 KST**이다. 이 값은 DB의 트랜잭션 시작 기록이며 정확한 커밋 완료 시각을 뜻하지 않는다. 커밋 완료 후 **17:42:23.783027 KST**에 독립 재조회했고, **17:47:38.239745 KST**에 같은 Reader 문서 내부의 대상 밖 보존과 버전 연결을 추가 확인했다.

## 2. 적용 대상과 사전 대조

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | `PROLOGUE: THE NODE` |
| Chapter | Chapter 3 — The Interpretive Monopoly |
| Scene | Scene 1 — The Official Record |
| 첫 문장 | `The NGC did not return to normal operation.` |
| 마지막 문장 | `Access to its meaning did not.` |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `7f4ea026-c161-5929-884e-aa03c9a2fa53` |
| 관계형 경로 | `act-2/ch-4/sc-1` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-2` |
| Reader Scene ID | `2212e1af` |
| Reader JSON 경로 | `{chapters,3,scenes,0}` |
| 직전 Scene | Chapter 2, Scene 2 — Local Execution |
| 직후 Scene | Chapter 3, Scene 2 — Exile and the Geometric Boundary |

사용자 전달서의 관계형 ID, 저장 계층과 제목, 기존 본문을 대조해 Reader Scene을 식별했다. 내부 경로와 JSON 배열 인덱스는 사용자용 Chapter 번호로 추정하지 않았다.

반영 전 현행 원문은 378개 블록·2,576단어였으며 다음 SHA-256이 전달서에 기록된 비교 원문과 일치했다. 이전 적용 체크포인트와 해당 승인 버전의 신규 Version 기록은 없었다.

```text
19bee4c05c44eb8418eb8983d8da0fd0471a18f974fa13b91f3c7f29dd82c61f
```

에피그래프, Chapter·Scene 제목, Local Execution, 다음 Scene 및 다른 원고는 변경하지 않았다. 다른 검토문이나 과거 Block별 수정안은 혼합하지 않았다.

## 3. 승인 원문과 독립 재조회 검증

| 검사 | 승인본 및 재조회 결과 |
|---|---|
| 인코딩 | UTF-8, BOM 없음 |
| 개행 | LF, 블록 사이 LF LF, 파일 끝 LF 1개 |
| 전체 콘텐츠 블록 | 207개 |
| 산문·대화·상태 표시 블록 | 205개 |
| 독립 `$$ ... $$` 수식 | 2개 — 승인 순서 28번·30번 |
| 단어 수 | 1,961 — 공백 구분, 수식 내용 포함, `$$` 구분자 제외 |
| 본문 크기 | 13,600 bytes |
| 문자형 `\n\n` 문단 구분자 | 0개 |
| 작업본 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader와 관계형 version 연결 불일치 | 0개 |

[전달 파일 사본](source-handoff.txt)의 원고 구간을 추출한 본문, [승인 본문](approved.md), [작업본 재조회 본문](db-working-readback.md), [Reader 재조회 본문](db-reader-readback.md)의 SHA-256은 모두 같다.

```text
b23988a375f6ea3e7d77a76895ddea4fa82c2b823fd1ba8ec48e92f95a37754c
```

저장된 포함 블록을 실제 위치 순서대로 읽어 `LF LF`로 연결하고 마지막 LF 1개를 붙여 원문을 재구성했다. 비교 전에 철자·공백·따옴표·문장부호·LaTeX를 정규화하지 않았다. 독립 수식과 대문자 상태 표시도 각각 승인된 블록으로 보존했다. DB 바이트 대조는 화면 렌더링 확인과 별도로 수행했다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 기존 paragraph version 재사용 | 107개 |
| 새 paragraph version | 100개 — rewrite 58개, merge 42개 |
| 새 lineage 관계 | 173개 |
| 신규 content unit | 0개 |
| 적용 전 Scene 매핑 | 378개 |
| 적용 후 포함 매핑 | 207개 |
| 적용 후 제외 매핑 | 171개 — 기존 행·버전 보존 |
| 승인본에서 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 | 98개 |
| 작업본 전체 매핑 수 | 45,647개 유지 |
| 기존 Version·lineage·잠긴 기준본·scene_matrices | 보존 |

제외된 171개 매핑은 삭제하지 않았고 `is_included=false`, 위치 `100000 + 기존 위치`로 보존했다. 98개는 승인본에서 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 수이므로 제외 매핑 수와 다르다. 207개 승인 블록을 저장하기 위해 불필요한 신규 Version 207개를 생성하지 않았다.

[적용 계획](plan.json)은 정확히 일치하는 블록을 재사용하고 변경 블록에만 필요한 이전 버전 참조를 연결했다. 승인 위치 59·140·202의 계보는 해당 기존 위치를 대체했다는 저장 이력이다. 새 문구가 이전 문구에서 직접 유래했다는 편집 판단으로 단정하지 않는다. 승인 위치 197에서는 기존 위치 363의 단위 식별자를 유지하되 승인본이 정한 위치로 옮겼다. 그 밖의 병합 부모 순서 교차와 동일 문구의 재사용 선택도 계획의 검토 기록에 남겼으며, 최종 207개 본문 순서는 승인본과 동일하다.

반영 전 작업본 전체 `revision_content_map` 45,647개를 다음 잠긴 체크포인트에 복사했다.

```text
Checkpoint code: PRE_PRO_CH3_SC1_RESTART_D1
Checkpoint ID: 40090e4c-f41e-4fbf-9eab-553cea1a6877
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

체크포인트는 작업본 매핑 보존본이며 전체 DB·시스템 백업이나 별도 `scene_matrices` 복제본이 아니다. 기존 Reader Scene 전체 JSON은 대상 Scene의 `publicationHistory`에 보존했다. 커밋 후 보존 매핑·기존 Version·Reader 보존 이력이 반영 전 자료와 동일함을 확인했다.

작업 Snapshot의 `word_count`는 포함 매핑의 단어 수 합계로 다시 계산했다. `manifest_hash`는 제외 행도 포함한 전체 작업 매핑을 parent(`NULLS FIRST`)·position·unit 순서로 정렬하고 `unit_id:body_hash:position` 항목을 `|`로 연결한 문자열의 SHA-256으로 다시 계산했다. 기존 값은 체크포인트에 보존했고 작품 전체의 canonical·release 지정은 변경하지 않았다.

## 5. 트랜잭션과 범위 검증

원문·대상 식별자·매핑·보존 해시·이전 적용 여부를 사전조건으로 검사하는 원자적 트랜잭션을 사용했다. 동일 적용 SQL의 ROLLBACK 시험이 성공한 뒤 별도 조회로 체크포인트 0개, 신규 Version 0개, 기존 Snapshot·Reader·매핑 유지 상태를 확인했다. 이어 실제 COMMIT을 수행하고 다시 독립 조회했다.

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
backupState: locked
backupMapCount: 45647
newVersions: 100
newLineages: 173
totalWorkingMaps: 45647
lockedSnapshotCount: 5
reader_version_mapping_mismatches: 0
outside_target_within_document_unchanged: true
```

다른 Reader 문서의 해시 유지뿐 아니라, 갱신한 동일 Reader 문서에서도 대상 Scene을 보존 이력의 기존 Scene으로 되돌려 계산한 문서 해시가 사전 해시 `39dac494d0d90c8da0c40022d61f1b6c`와 일치했다. 이는 검증 계산이며 실제 Reader를 되돌린 변경이 아니다. Chapter·Scene 제목과 해당 문서의 대상 밖 내용 보존을 추가 확인했다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용의 변경이 없다는 뜻이다. 이번 보고서에 명시한 체크포인트 추가, 대상 Scene 메타데이터와 작업 Snapshot 집계값 갱신은 수행했다.

읽기 전용 로컬 검증 스크립트 [verify-local.cjs](verify-local.cjs)도 실행하여 `PASS`를 확인했다. 전달서 원고 추출·해시·개행·블록·수식 수, 계획과 실제 SQL payload의 의미적 동일성, 재사용·계보 참조, 양쪽 DB 재조회 원문의 정확한 바이트 일치와 범위 보존 검사 결과를 함께 검증한다.

신규 키 발급, 권한·RLS 변경, 일반 Migration, P0 SQL, n8n, Creatomate, 애플리케이션 코드 수정, main 병합 및 배포는 수행하지 않았다.

## 6. 화면 표시와 외부 접근 확인

반영 후 기존 로그인 Chrome의 `http://localhost:3000/novel/quantum-vibration-novel/en` 화면을 새로고침하고 다음을 확인했다.

- Chapter 3 및 Scene 1 제목 아래 승인본 첫 문장 표시.
- 승인 위치 28·30의 두 독립 수식이 분수·위첨자를 포함해 정상 렌더링됨.
- 마지막 `Access to its meaning did not.` 표시.
- 마지막 문장 이후 `Scene 2: Exile and the Geometric Boundary` 제목과 그 첫 문장이 이어지는 장면 경계 유지.

화면 캡처는 도구 응답에서 직접 관찰했으며 별도 이미지 파일은 저장하지 않았다. 관찰 기록은 [ui-check.json](ui-check.json)에 보존했다. 전체 원문의 문자·순서·207개 블록 동일성은 위 DB 재조회 바이트 대조로 확인했다.

화면의 **3,969단어는 Chapter 3 전체 카운터**다. 이번 승인 대상 Scene 1의 기준은 `$$` 구분자를 제외한 **1,961단어**이므로 두 값은 집계 범위가 다르다. 카운터에 맞추기 위한 원문 변경은 하지 않았다.

외부 비로그인 검증은 **반영 직전 2026-09-06 17:36:09.996 KST**와 **반영 후 17:51:07.937 KST**에 각각 독립 브라우저 세션으로 수행했다. 두 번 모두 `https://khanyong-portfolio.vercel.app/novel/quantum-vibration-novel/en`에서 `/auth`로 이동했으며 제목 `로그인 - Cover Battle Arena 100`, 로그인·이메일·비밀번호 입력란이 표시되고 원고는 보이지 않았다. localhost도 반영 전 비로그인 확인에서 `/auth`로 이동했다. 두 검증 세션은 종료했다.

이 확인은 관찰한 시점의 비로그인 페이지 접근 결과다. **외부 도메인에 로그인한 독자의 현행 원고 표시, 인증 후 원고의 외부 캐시 상태, 다른 API·토큰 경로의 접근 통제는 검증하지 않았다.** 기존 Reader 데이터가 갱신됐으므로 배포를 수행하지 않았다는 사실만으로 비공개라고 판정하지 않는다. 실제 외부 로그인 화면 노출 여부는 미확인으로 남긴다. 접근 토큰 생성·토큰 Reader 방문·인증 범위 확대는 수행하지 않았다.

## 7. 증적과 인계

- [사용자 최종 전달 파일 사본](source-handoff.txt)
- [추출한 승인 본문](approved.md)
- [사전 대상·원문·매핑](preflight.json)
- [버전 재사용·변경·계보 적용 계획](plan.json)
- [실행한 트랜잭션 SQL — 재실행 금지](apply.sql)
- [독립 재조회용 SELECT](readback.sql)
- [ROLLBACK 시험·COMMIT·독립 재조회 증적](db-readback.json)
- [추가 대상 밖 보존·Reader 버전 연결 검사](post-commit-scope-check.json)
- [반영 전·후 외부 비로그인 접근 및 반영 전 localhost 검사](external-check.json)
- [반영 후 localhost 로그인 화면 관찰](ui-check.json)
- [읽기 전용 로컬 동일성 검증 스크립트](verify-local.cjs)
- [작업본 재조회 원문](db-working-readback.md)
- [Reader 재조회 원문](db-reader-readback.md)

`apply.sql`은 이미 성공한 실행의 증적이며 **재실행하지 않는다.** `readback.sql`은 독립 조회용 SQL이다. 복원이 필요하면 체크포인트와 Reader 보존 이력을 기준으로 별도 복원 절차를 마련해야 하며, 이 보고서는 자동 복원이나 공개 범위 확대를 승인하지 않는다.

현행 대상 Scene 본문은 `PRO-CH3-SC1-RESTART-D1`이다. 승인본의 작업본 저장과 기존 Reader DB 반영은 완료됐으며, 다음 Scene 편집은 이 기술 작업과 독립적으로 계속할 수 있다.
