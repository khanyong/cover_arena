# PRO-CH2-SC1-RESTART-D1 반영 결과

## 1. 최종 판정

사용자가 최종 승인한 `PRO-CH2-SC1-RESTART-D1_DRAFT.md`의 전체 영문 본문을 문안 교정 없이 Prologue Chapter 2, Scene 1에 반영했다. 커밋 후 작업본과 Reader를 별도로 재조회하고 승인 원파일과 바이트 단위로 대조하여 일치를 확인했다.

| 단계 | 결과 |
|---|---|
| 문안 확정 | `PRO-CH2-SC1-RESTART-D1` — 사용자 승인 |
| 작업본 저장 | 완료 — `B1_v1.1_STRUCT_DRAFT` |
| 원격 DB 반영 | 완료 — 대상 Scene의 버전·매핑 및 기존 Reader 데이터 |
| localhost 표시 | 확인 완료 — 로그인된 Chrome의 영문 전체 정독 화면 |
| 외부 운영 도메인·비로그인 공개 | 이번 작업에서 검증하지 않음 |
| 배포·접근 권한·main 병합 | 수행하지 않음 |

적용 트랜잭션 기록 시각은 **2026-09-06 01:53:37.962708 KST**이다. 이는 PostgreSQL 트랜잭션 시작 시각이며 정확한 커밋 완료 시각과 구분한다.

## 2. 반영 대상과 경계

| 항목 | 값 |
|---|---|
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | `PROLOGUE: THE NODE` / Chapter 2 |
| Chapter 제목 | The Feedback and the Quench |
| Scene 제목 | The Accumulating Residual |
| 적용 범위 | 승인본 첫 문장부터 `Beside the machinery they could no longer reliably reach.`까지 |
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 관계형 Scene ID | `d08d2485-7457-522e-b928-e4067b535080` |
| 관계형 경로 | `act-2/ch-3/sc-1` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-2` |
| Reader Scene ID | `3b301af5` |
| Reader JSON 경로 | `{chapters,2,scenes,0}` |

관계형 경로의 Chapter 번호는 전체 문서 내부 구조 인덱스다. 사용자용 Chapter 표기, 제목, 계층, Reader ID와 현행 원문을 함께 대조해 동일 Scene으로 확인했다. Chapter·Scene 제목, Scene 2와 다른 원고는 변경하지 않았다.

## 3. 승인 원문 동일성

| 검사 | 결과 |
|---|---|
| UTF-8 / BOM 없음 / LF | 일치 |
| 파일 끝 LF | 1개 — 일치 |
| 콘텐츠 블록 사이 | 빈 줄 1개 — 일치 |
| 콘텐츠 블록 | 139개 |
| 단어 수 | 1,248 |
| 독립 `$$ ... $$` 수식 | 0개 |
| 문자형 `\n\n` | 0개 |
| 원문 크기 | 8,968 bytes |
| 작업본 재조회 | 승인 원파일과 바이트 단위 일치 |
| Reader 재조회 | 승인 원파일과 바이트 단위 일치 |

승인 원파일과 다음 세 증적 파일의 SHA-256은 모두 같다.

```text
938981045391f26bc4fcdad392346f650a87799e883bbd9c38f77ca0941a8dac
```

- [승인 파일 사본](approved.md)
- [작업본 DB 재조회 원문](db-working-readback.md)
- [Reader DB 재조회 원문](db-reader-readback.md)

저장된 139개 블록을 위치 순서대로 `LF LF`로 연결하고 파일 끝에 LF 1개를 붙여 재구성했다. 비교 전 철자·공백·문장부호를 정규화하지 않았다. 증적 사본 생성 중 파일 끝에 추가된 빈 줄 1개는 최종 검사에서 발견해 사본에서만 제거했으며, 원격 DB 데이터에는 해당 불일치가 없었다.

## 4. 버전관리와 기존본 보존

| 항목 | 처리 결과 |
|---|---|
| 변경 없는 기존 paragraph version 재사용 | 70개 |
| 새 paragraph version 생성 | 69개 |
| 새 lineage 관계 | 123개 |
| 신규 content unit | 없음 |
| 적용 전 Scene 매핑 | 207개 |
| 적용 후 포함 매핑 | 139개 |
| 적용 후 제외 매핑 | 68개 — 기존 행·버전 보존 |
| 계보 부모로도 사용되지 않은 기존 단위 | 14개 |
| 기존 paragraph version·lineage | 변경 없음 |
| 기존 잠긴 기준본·보관 Snapshot | 변경 없음 |

제외된 68개 매핑은 삭제하지 않았다. 새 승인본에서의 포함 여부를 기록하고 정렬 충돌을 피하도록 제외 위치만 보존 영역으로 옮겼다. 승인본 내부 문단 경계는 바꾸지 않았다. 신규 버전에는 이전 버전 참조와 필요한 분할·병합 계보를 기록했다.

반영 전 작업본 전체 매핑 45,647개는 별도 잠긴 체크포인트에 복사했다.

```text
Checkpoint code: PRE_PRO_CH2_SC1_RESTART_D1
Checkpoint ID: 2c195b0d-79e4-4093-a2e1-835b5b515870
State: locked
Kind: audit
Map count: 45,647
Canonical/current-release/primary-working flags: false
```

이 체크포인트는 `revision_content_map` 보존본이며 전체 시스템 백업을 뜻하지 않는다. 기존 Reader Scene 전체 JSON은 대상 Scene의 `publicationHistory[0].scene`에 보존했고, 체크포인트 원문과 Reader 보존본의 SHA-256이 모두 적용 전 원문 해시와 일치함을 확인했다.

```text
80abccb48640d26ee4c1e22d843e326c2fcc06af36796d6a3575ae8f4584ba79
```

작업 Snapshot의 집계값과 manifest hash는 새 포함 매핑을 기준으로 갱신했다. 작품 전체의 canonical·release 지정은 변경하지 않았다.

## 5. 트랜잭션과 범위 검증

1. 승인 파일 SHA, 대상 원문, 매핑 수, 전체 객체 수, 다른 Reader 문서와 잠긴 기준본을 사전조건으로 검사했다.
2. 첫 번째 ROLLBACK 시험은 Reader 문서 해시의 검사 범위가 달라 중단됐으며 변경은 없었다.
3. 두 번째 ROLLBACK 시험은 제외 매핑 수와 계보 미참조 단위 수를 혼동한 검사가 중단시켰으며 변경은 없었다.
4. 검사식을 정정한 세 번째 ROLLBACK 시험은 모든 불변조건을 통과했고 의도대로 롤백했다.
5. 독립 조회로 체크포인트·신규 버전이 생성되지 않았고 기존 해시가 유지됨을 확인한 뒤 동일 적용 SQL을 COMMIT했다.
6. 커밋 후 별도 SELECT와 로컬 바이트 비교로 원문·보존본·범위 밖 데이터의 무결성을 검증했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
workingReaderEqual: true
workingBytes: 8968
readerBytes: 8968
workingBlocks: 139
readerBlocks: 139
backupEqualsHistory: true
backupState: locked
backupMapCount: 45647
otherDocumentsUnchanged: true
outsideWorkingMapUnchanged: true
contentUnitsUnchanged: true
newVersions: 69
newLineageEdges: 123
lockedBaselinesPreserved: true
existingVersionsPreserved: true
outsideSceneChanges: 0
```

`outsideSceneChanges: 0`은 다른 Scene 본문·매핑·Reader 데이터가 변경되지 않았다는 의미다. 명시한 체크포인트 추가와 작업 Snapshot 집계 메타데이터 갱신은 수행했다.

신규 키, 권한·RLS 변경, 일반 Migration, P0 SQL, n8n, Creatomate, 애플리케이션 코드 수정 또는 배포는 수행하지 않았다.

## 6. 화면 확인과 한계

로그인된 Chrome에서 `http://localhost:3000/novel/quantum-vibration-novel/en`을 새로고침하고 ENG 화면을 명시적으로 선택해 확인했다.

- `[Scene 1: The Accumulating Residual]` 아래에 139개 본문 블록이 개별 단위로 표시됨.
- 첫 문장과 마지막 `Beside the machinery they could no longer reliably reach.` 표시 확인.
- 각 대상 블록의 버전 라벨 `PRO-CH2-SC1-RESTART-D1` 확인.
- 문자형 `\n\n` 노출 없이 문단 간격이 유지됨.
- 다음 TOC 경계 `[Scene 2: Local Execution]` 및 해당 앵커 보존 확인.

화면 확인은 DB 원문 동일성 검증을 대신하지 않는다. 원문 동일성은 3절의 별도 바이트 비교로 확정했다. 외부 운영 도메인의 캐시·배포 상태, 비로그인 독자 접근과 공개 상태는 검증하지 않았고 인증·공개 범위를 확대하지 않았다.

## 7. 증적과 인계

- [승인 전 읽기 전용 기록](preflight-pending-approval.md)
- [반영 전 원문·매핑·적용 계획](preflight.json)
- [실행한 트랜잭션 SQL — 재실행 금지](apply.sql)
- [커밋 결과와 독립 DB 재조회 증적](db-readback.json)

`apply.sql`은 이미 성공한 실행의 증적이므로 재실행하지 않는다. 체크포인트가 존재하면 중단하도록 작성되어 있다. 되돌리기는 보존 자료를 기준으로 별도 승인된 절차를 수립해야 하며, 이 보고서는 자동 복원을 승인하지 않는다.

현행 대상 Scene 본문은 `PRO-CH2-SC1-RESTART-D1`이다. 독자용 공개 배포나 `main` 병합은 별도 승인 대상이며, 다음 Scene의 문안 편집은 이 기술 작업과 독립적으로 계속할 수 있다.
