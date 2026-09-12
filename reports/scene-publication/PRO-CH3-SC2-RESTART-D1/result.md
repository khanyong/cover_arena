# PRO-CH3-SC2-RESTART-D1 반영 결과

## 1. 최종 판정

사용자가 최종 승인하고 반영을 지시한 `PRO-CH3-SC2-RESTART-D1`의 전체 영문 본문을 지정 Scene의 작업본과 기존 Reader 원격 DB에 저장했다. 전달 파일의 `BEGIN MANUSCRIPT`와 `END MANUSCRIPT` 사이 원고만 사용했으며 승인문·지시문·마커는 본문에 넣지 않았다. 승인 원고의 내용·문장부호·수식·문단 경계 변경은 0건이다.

| 단계 | 결과 |
|---|---|
| 문안 | 최종 승인본 `PRO-CH3-SC2-RESTART-D1`만 사용 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 기존 Reader 원격 DB 반영 | 완료 — 대상 Scene의 본문·버전 연결·보존 이력 |
| 원문 동일성 | 커밋 후 독립 재조회한 작업본·Reader 모두 승인본과 바이트 단위 일치 |
| localhost 로그인 화면 | 반영 후 첫 문장·수식·마지막 문장·앞뒤 구간 경계 확인 |
| 외부 비로그인 화면 | 반영 후 `/auth`로 이동, 원고 미표시 |
| 외부 로그인 독자 화면 | 이번 작업에서 검증하지 않음 |
| 별도 배포·main 병합·접근 권한 변경 | 수행하지 않음 |

적용 트랜잭션 시작 시각은 **2026-09-06 19:31:53.889719 KST**이다. 이는 DB의 트랜잭션 시작 기록이며 정확한 커밋 완료 시각을 뜻하지 않는다. 커밋 완료 후 **19:33:26.890896 KST**에 독립 재조회했고, **19:34:47.274268 KST**에 같은 Reader 문서 안의 대상 밖 내용과 버전 연결을 추가 검사했다.

## 2. 적용 대상과 사전 원문 대조

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | `PROLOGUE: THE NODE` |
| Chapter | Chapter 3 — The Interpretive Monopoly |
| Scene | Scene 2 — Exile and the Geometric Boundary |
| 첫 문장 | `The formal suspension arrived forty-eight hours later.` |
| 마지막 문장 | `The cartridge could not tell him whether anything had propagated beyond the stabilized interaction region.` |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `a91813d6-bc60-56b8-86d7-114fee4c761e` |
| 관계형 경로 | `act-2/ch-4/sc-2` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-2` |
| Reader Scene ID | `fb17794c` |
| Reader JSON 경로 | `{chapters,3,scenes,1}` |
| 직전 Scene | Chapter 3, Scene 1 — The Official Record |
| 후속 구간 | ACT 0: THE BROKEN VARIABLE / Chapter 1: The Architectural Flaw / Scene 1: The Silver Compass |

관계형 Scene ID·계층·제목·현행 원문과 Reader Scene을 대조했다. 내부 경로와 JSON 배열 위치는 사용자용 Chapter 번호로 추정하지 않았다. 실행 SQL도 문서·Chapter·Scene 제목, ID, 사전 Reader Scene 전체와 작업 매핑의 동일성을 다시 검사했다.

반영 전 관계형 서사 원문은 292개 블록·1,998단어·13,309 bytes였으며 전달서의 비교 원문 SHA-256과 일치했다.

```text
9a419b63ae7ddb1bf076a4896c7dea895f0c629b3f5110bde898b4668749414c
```

Reader에는 배열 항목이 정확히 2개 있었다. 첫 항목의 본문에 끝 LF 1개를 붙이면 관계형 서사 원문과 바이트 단위로 같았다. 둘째 항목은 아래의 입력 안내문이었다.

```text
Reader paragraph ID: p-65b91635-ea71-481e-b1be-96b0c5ed0815
Exact content: (새로운 단락 내용을 입력하세요)
```

입력 안내문까지 포함한 기존 Reader 재구성 원문은 293개 블록·2,002단어·13,355 bytes였고 다음 SHA-256과 일치했다.

```text
65517f546a4e21187c45997b2a125a8fede1cf57b5a0debfdf62e22ab9773613
```

사용자 지시에 따라 이 정확한 Reader 전용 안내문 1개만 새 현행 본문에서 제외했다. 안내문에는 관계형 paragraph 매핑이 없었으며, 아래 166개 제외 매핑에 포함되는 항목이 아니다. 다른 한글·공백·문장부호를 자동 제거하는 규칙은 적용하지 않았다. 기존 Reader Scene 전체는 안내문을 포함한 그대로 `publicationHistory`에 보존했다.

## 3. 승인 원문 동일성

| 검사 | 승인본 및 재조회 결과 |
|---|---|
| 인코딩 | UTF-8, BOM 없음 |
| 개행 | LF, 블록 사이 LF LF, 파일 끝 LF 1개 |
| 전체 콘텐츠 블록 | 126개 |
| 산문·대화·상태 표시 블록 | 125개 |
| 독립 `$$ ... $$` 수식 | 1개 — 승인 순서 94번 |
| 단어 수 | 1,519 — 공백 구분, 수식 내용 포함, 독립 `$$` 토큰 제외 |
| 본문 크기 | 9,999 bytes |
| 문자형 `\n\n` 구분자 | 0개 |
| 작업본 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader 재조회 원문 | 승인본과 바이트 단위 일치 |
| Reader와 관계형 version 연결 불일치 | 0개 |
| 현행 Reader 안내문 | 없음 — 기존 전체 Scene 이력에는 보존 |

[전달 파일 사본](source-handoff.txt)의 마커 사이 원고, [승인 본문](approved.md), [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)의 SHA-256은 모두 같다. 아래 해시는 지시문을 포함한 전달 파일 전체 해시가 아니라 영문 본문 해시다.

```text
736bde54debb1d88844e8b43282d361d6fced3b8baed582b40e631e547dec72b
```

지시문을 포함한 원본 전달 TXT와 `source-handoff.txt` 사본도 동일함을 재확인했다. 두 전달 파일 전체의 SHA-256은 `86b14478f57291408bbb7ab9d7f61670d38e1d60fe484ce9d1895cea42901c8a`이며 위 본문 전용 해시와 구분한다.

저장된 포함 블록을 위치 순서대로 읽어 `LF LF`로 연결하고 마지막 LF 1개를 붙여 원문을 재구성했다. 대조 전에 철자·공백·따옴표·문장부호·LaTeX를 정규화하지 않았다. 수식과 대문자 상태 표시도 각각 승인된 블록으로 유지했다. 승인 94번 수식은 기존 226번 수식과 정확히 같아 기존 Version을 재사용했다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 기존 paragraph version 재사용 | 53개 |
| 새 paragraph version | 73개 — rewrite 27개, merge 46개 |
| 새 lineage 관계 | 168개 |
| 신규 content unit | 0개 |
| 적용 전 관계형 Scene 매핑 | 292개 |
| 적용 후 포함 매핑 | 126개 |
| 적용 후 제외 매핑 | 166개 — 기존 행·버전 보존 |
| 승인본에서 재사용되거나 변경 계보의 부모로 연결되지 않은 기존 단위 | 71개 |
| 작업본 전체 매핑 수 | 45,647개 유지 |
| Reader 전용 안내문 처리 | 현행 본문에서 1개 제외, 기존 Scene 이력에 보존 |
| 기존 Version·lineage·잠긴 기준본·scene_matrices | 보존 |

제외된 166개 관계형 매핑은 삭제하지 않았고 `is_included=false`, 위치 `100000 + 기존 위치`로 보존했다. 71개는 재사용 또는 변경 계보 연결이 없는 기존 단위 수로서 제외 매핑 수와 다르다. 126개 승인 블록이라는 이유로 신규 Version 126개를 만들지 않았다.

[적용 계획](plan.json)에 병합·교체 위치·순서 이동을 기록했다. 승인 위치 31·34·54·65·99의 관계는 해당 기존 위치를 대체했다는 저장 계보이며 문구의 직접 유래를 단정하는 편집 판단이 아니다. 기존 단위 순서와 달라진 승인 위치 42·51·52·99도 승인본 순서대로 저장했다. 이전 Scene의 문구나 부모 Version을 끌어오지 않았고 모든 재사용·변경 계보 참조는 대상 Scene 안에서 확인했다.

반영 전 작업본 전체 `revision_content_map` 45,647개를 다음 잠긴 체크포인트에 복사했다.

```text
Checkpoint code: PRE_PRO_CH3_SC2_RESTART_D1
Checkpoint ID: 53fcd213-db2d-4de1-b7cc-7831d89eee46
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

이는 작업본 매핑 보존본이며 전체 DB·시스템 백업이나 별도 `scene_matrices` 복제본이 아니다. 기존 Reader Scene 전체 JSON은 대상 Scene의 `publicationHistory` 마지막 항목의 `scene`에 보존했다. 커밋 후 원문·안내문·기존 메타데이터를 포함한 전체 JSON이 사전 Reader Scene과 같음을 확인했다.

작업 Snapshot의 `word_count`는 포함 매핑의 단어 수 합계로 갱신했다. `manifest_hash`는 제외 행까지 포함한 전체 작업 매핑을 parent(`NULLS FIRST`)·position·unit 순서로 정렬하고 `unit_id:body_hash:position` 항목을 `|`로 연결한 문자열의 SHA-256으로 갱신했다. 이전 값은 체크포인트에 보존했고 canonical·release 등 기존 Snapshot 지정은 유지했다.

작업 Snapshot 단어 수는 216,770에서 216,291로 갱신됐으며 새 manifest SHA-256은 `f7f04754dbd5e249fa00d6ebf630a9c99f813ef881a4ce7901a0dcc8b08a450b`이다.

## 5. 트랜잭션과 검증 과정

Supabase 및 PostgreSQL 스킬의 안전한 변경 절차를 적용했다. 이에 따라 읽기 전용 사전검증으로 대상과 원문을 확정하고, 제한된 잠금·원자적 트랜잭션·실패 시 중단하는 사전조건·기존본 보존·커밋 후 독립 재조회를 사용했다. 이 절차는 원고 변경 권한을 확대하지 않고 정확한 저장과 범위 보존을 검증하는 데 사용했다.

1. 첫 ROLLBACK 시험에서는 SQL 생성 과정의 문자열 치환이 payload 내부 `$$`를 `$`로 처리했다. 최초 본문 SHA·바이트 사전검사가 쓰기 전에 이를 차단했다. 승인 원고 파일은 변경되거나 손상되지 않았다.
2. 독립 조회에서 전체 사전 기준값 동일, 체크포인트 0개, 신규 Version 0개를 확인했다.
3. SQL 생성의 치환을 callback 방식으로 고쳐 payload 전체를 다시 구성했다. 승인 본문·계획·모든 사전조건이 원본 파일과 정확히 같음을 로컬 검사와 독립 검토로 확인했다.
4. 수정된 SQL의 ROLLBACK 시험은 모든 불변조건을 통과했다. 시험 후 별도 조회에서 사전 기준값 유지와 미반영 상태를 다시 확인했다.
5. 같은 적용 SQL을 COMMIT한 뒤 작업본·Reader·보존본·대상 밖 데이터를 독립 조회했다.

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
placeholderNotInCurrent: true
placeholderPreservedInHistory: true
backupState: locked
backupMapCount: 45647
newVersions: 73
newLineages: 168
reader_version_mapping_mismatches: 0
outside_target_within_document_unchanged: true
```

갱신한 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 해시가 사전 해시 `2a85465374d4b9dbc8ff5fbf1638cea2`와 일치했다. 이 작업은 검증을 위한 재구성 계산이며 실제 DB를 되돌린 변경이 아니다. 앞선 Scene 1과 같은 문서의 다른 Chapter·Scene 내용이 유지됐음을 추가 확인했다.

읽기 전용 [verify-local.cjs](verify-local.cjs)는 사전검증 모드와 커밋 후 검증 모드 모두 `PASS`를 반환했다. 승인 구간 추출, 본문 해시·개행·블록·수식 위치, 기존 서사와 Reader 안내문 구분, 계획·사전조건과 실제 SQL payload의 동일성, 계보 범위, DB 블록·매핑·Version ID·개수, 양쪽 재조회 원문의 바이트 일치와 보존 상태를 검사했다.

`outside_scene_changes: 0`은 다른 Scene 본문·매핑·Reader 내용 변경이 없다는 의미다. 명시된 체크포인트 추가, 대상 Scene 메타데이터와 작업 Snapshot 집계값 갱신은 수행했다. Chapter·Scene 제목, 에피그래프와 다른 원고는 보존했다.

신규 키, 보안·Gateway·일반 Migration·P0 SQL, 권한·RLS, n8n·Creatomate, 애플리케이션 코드 변경은 수행하지 않았다. 이번 Scene 반영 작업에서는 Git 커밋·푸시, main 병합 및 배포도 수행하지 않았다.

## 6. 화면 표시와 외부 접근

반영 후 기존 로그인 Chrome에서 `http://localhost:3000/novel/quantum-vibration-novel/en`을 새로고침하고 접근성 트리와 실제 화면을 확인했다. 관찰 기록은 [ui-check.json](ui-check.json)에 있다.

- Scene 1 마지막 `Access to its meaning did not.` 이후 Scene 2 제목과 첫 문장 표시.
- 승인 94번 독립 수식의 Q/C·q/c 아래첨자, 캘리그래피 O, r의 위첨자 2 렌더링 확인. 원시 `$$` 구분자 미노출.
- 마지막 승인 문장 표시와 이후 ACT 0 / Chapter 1 / The Silver Compass 경계 확인.
- 다음 Scene 첫 문장 `The compass had belonged to Ian's grandfather before it belonged to his father.` 표시.
- 확인 구간의 개별 문단 간격 유지, 문자형 `\n\n` 및 현행 입력 안내문 미표시.

화면의 **3,486단어는 Chapter 3 전체 카운터**다. Scene 1 기준 1,961단어와 이번 Scene 2 기준 1,519단어에 독립 `$$` 토큰 6개가 더해진 표시다. 이번 승인 범위의 단어 수는 **1,519**이며 카운터에 맞춰 본문을 수정하지 않았다.

화면 캡처는 도구 응답으로 직접 관찰했으며 별도 이미지 파일은 저장하지 않았다. 화면 검사는 모든 문자의 동일성 대조를 대신하지 않는다. 126개 블록의 정확한 원문·순서·경계는 독립 DB 재조회와 바이트 비교로 검증했다.

외부 비로그인 검증은 커밋 후 **2026-09-06 19:34:08.981 KST**에 별도 클린 브라우저 세션으로 수행했다. `https://khanyong-portfolio.vercel.app/novel/quantum-vibration-novel/en`은 `/auth`로 이동했으며 제목 `로그인 - Cover Battle Arena 100`과 로그인·이메일·비밀번호 입력란이 표시됐다. 원고는 표시되지 않았다. 검증 세션은 종료했다.

이는 확인한 시점의 외부 비로그인 경로 결과다. **외부 도메인에 로그인한 독자의 현행 원고·수식·캐시 상태, 다른 API·토큰 경로의 접근 통제는 검증하지 않았다.** 기존 Reader 데이터가 갱신됐으므로 별도 배포를 하지 않았다는 사실만으로 비공개라고 판정하지 않는다. 로그인·인증 상태 복사·토큰 Reader 방문·접근 권한 확대는 수행하지 않았다.

## 7. 증적과 인계

- [사용자 최종 전달 파일 사본](source-handoff.txt)
- [추출한 승인 본문](approved.md)
- [반영 전 대상·서사·Reader 안내문·매핑](preflight.json)
- [읽기 전용 사전검증 SQL](preflight.sql)
- [직전 Scene 및 다음 구간 식별 증적](boundaries-preflight.json)
- [Version 재사용·변경·계보 계획](plan.json)
- [실행한 적용 SQL — 재실행 금지](apply.sql)
- [독립 재조회용 SQL](readback.sql)
- [시험 중단·ROLLBACK·COMMIT·독립 재조회 증적](db-readback.json)
- [같은 문서의 대상 밖 보존·버전 연결 추가 검사](post-commit-scope-check.json)
- [추가 범위 검사용 SELECT](post-commit-scope-check.sql)
- [작업본 재조회 원문](db-working-readback.md)
- [Reader 재조회 원문](db-reader-readback.md)
- [반영 후 로그인 localhost 화면 관찰](ui-check.json)
- [반영 후 외부 비로그인 접근 검사](external-check.json)
- [읽기 전용 로컬 검증 스크립트](verify-local.cjs)

`apply.sql`은 이미 성공한 실행의 증적이므로 **재실행하지 않는다.** `readback.sql`과 `verify-local.cjs`는 읽기 전용 검증 자료다. 복원이 필요하면 체크포인트와 전체 Reader 보존 이력을 기준으로 별도 절차를 수립해야 하며 이 보고서는 자동 복원이나 공개 범위 확대를 승인하지 않는다.

현행 대상 Scene은 `PRO-CH3-SC2-RESTART-D1`이다. 승인된 작업본 저장과 기존 Reader DB 반영은 완료됐으며 다음 원고의 편집은 기술 작업과 독립적으로 계속할 수 있다.
