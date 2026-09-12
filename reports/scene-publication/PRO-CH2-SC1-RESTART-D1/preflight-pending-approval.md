# PRO-CH2-SC1-RESTART-D1 반영 전 승인 대기 기록

> **상태 갱신 — 2026-09-06:** 사용자가 지정한 DRAFT 파일을 최종 승인본으로 확정하고 작업본 및 기존 Reader 원격 DB 반영을 승인하여 적용을 완료했다. 이 문서는 승인 전 읽기 전용 사전검증 기록으로 보존한다. 현행 결과는 [result.md](result.md)를 따른다.

## 판정

`PRO-CH2-SC1-RESTART-D1`의 대상 Scene과 현재 저장 상태는 식별했으나, 발견된 유일한 원고 파일명이 `PRO-CH2-SC1-RESTART-D1_DRAFT.md`이다. 승인본 또는 사이트 전달서가 없으므로 문안 확정·작업본 저장·원격 DB 반영·독자 공개 중 어느 단계도 승인된 것으로 해석하지 않는다.

이 파일은 2026-09-06 01:23:41 KST의 읽기 전용 사전검증 기록이다. 원고 파일을 복사하거나 수정하지 않았고, SQL을 실행해 데이터를 변경하지 않았다.

## 후보 원고 식별

| 항목 | 값 |
|---|---|
| 발견 경로 | `/Users/M2proMini/Downloads/PRO-CH2-SC1-RESTART-D1_DRAFT.md` |
| 파일 크기 | 8,968 bytes |
| SHA-256 | `938981045391f26bc4fcdad392346f650a87799e883bbd9c38f77ca0941a8dac` |
| 인코딩·개행 | UTF-8, BOM 없음, LF, 파일 끝 LF 1개 |
| 콘텐츠 블록 | 139개 |
| 공백 구분 단어 수 | 1,248 |
| 문자형 `\n\n` | 0개 |
| 첫 문장 | `For the first four hundred milliseconds, the available data stayed within Arthur Sterling's predicted operating envelope.` |
| 마지막 문장 | `Beside the machinery they could no longer reliably reach.` |

후보 파일에는 독립 `$$ ... $$` 수식 블록이 없다. 대문자 상태 표시 문단은 일반 산문 문단과 동일한 단위로 보존해야 한다. 자동 교정·문장부호 변경·문단 병합은 허용되지 않는다.

## 대상 저장 위치

| 계층 | 값 |
|---|---|
| Supabase 프로젝트 | `khanyong_projects` / `iklsghevdtqqkjuaympc` |
| 작품 | The Resonance of Space: Architects of Spacetime — English |
| 구간 | `PROLOGUE: THE NODE` |
| Chapter | `Chapter 2: The Feedback and the Quench` |
| Scene | `[Scene 1: The Accumulating Residual]` |
| 관계형 Scene ID | `d08d2485-7457-522e-b928-e4067b535080` |
| 관계형 경로 | `act-2/ch-3/sc-1` |
| 작업 Snapshot | `B1_v1.1_STRUCT_DRAFT` / `66cda81f-6a3a-4c8b-a226-c7169ffd2710` |
| Reader document | `quantum-vibration-novel-en-act-2` |
| Reader Scene ID | `3b301af5` |
| Reader JSON 경로 | `{chapters,2,scenes,0}` |

관계형 `source_path`의 Chapter 번호는 전체 문서 내부 구조 인덱스를 반영하므로 사용자용 Chapter 표기와 다르다. 제목, 계층, Reader ID와 현행 원문을 함께 대조해 동일 Scene으로 확인했다.

## 현행 원문과 비교

| 검사 | 결과 |
|---|---|
| 관계형 작업본 포함 매핑 | 207개 |
| 관계형 Scene 전체 매핑 | 207개 |
| Reader 문단 배열 | 1개 — 내부 문자열에 기존 문단 구분 저장 |
| 현행 작업본 SHA-256 | `80abccb48640d26ee4c1e22d843e326c2fcc06af36796d6a3575ae8f4584ba79` |
| 현행 Reader 재구성 SHA-256 | `80abccb48640d26ee4c1e22d843e326c2fcc06af36796d6a3575ae8f4584ba79` |
| Git 보존 기준본 Scene SHA-256 | `80abccb48640d26ee4c1e22d843e326c2fcc06af36796d6a3575ae8f4584ba79` |
| 현행 콘텐츠 블록 | 207개 |
| 현행 단어 수 | 1,623 |
| 후보 콘텐츠 블록 | 139개 |
| 후보 단어 수 | 1,248 |
| 단어 변화 | -375 |
| 순서를 보존한 정확 일치·재사용 가능 블록 | 70개 |
| 변경 또는 병합 계보 검토 대상 후보 블록 | 69개 |

현행 작업본, Reader, Git의 `exports/B1_v1.0_LOCKED.clean.md`에서 추출한 Scene 원문은 바이트 해시가 같다. 따라서 현재 저장본이 예상 원문과 다른 문제는 없다. 다만 후보 원고는 현행 원문과 다르며, 그 차이는 승인된 개정 여부가 확인되어야만 반영할 수 있다.

## 반영 전 보존 기준값

```text
working_map_count: 45647
target_scene_map_count: 207
target_scene_map_hash: 4436f8cf414d9f10929b430cba89f26d
outside_working_map_hash: ab21967a1a6b460af4ba9d7f885c1008
other_documents_hash: 59a25e9ca51c9f78baaa32988736d62d
content_units_count: 45647
content_units_hash: 8ec369ffab0b257d17d4a6f7f5d1ca43
paragraph_versions_count: 45684
lineage_count: 111
locked_snapshot_count: 3
reader_updated_at: 2026-09-06 00:02:24.883896 KST
```

예정 체크포인트 코드 `PRE_PRO_CH2_SC1_RESTART_D1`은 존재하지 않으며, `PRO-CH2-SC1-RESTART-D1`을 change note에 기록한 paragraph version도 없다. 이 결과는 중복 적용 흔적이 없다는 사전 확인일 뿐 승인 또는 적용 완료의 증거가 아니다.

## 승인 후에만 수행할 작업

1. 승인 시점에 후보 파일의 SHA-256과 현재 DB 기준값을 다시 검사한다.
2. 45,647개 작업 매핑을 별도 잠긴 체크포인트에 보존한다.
3. 정확히 같은 70개 블록은 기존 paragraph version을 재사용한다.
4. 나머지 후보 블록은 기존 단위와의 계보를 확정한 뒤 필요한 새 version만 만든다. 139개 블록이라는 수가 신규 version 139개를 뜻하지 않는다.
5. 해당 Scene의 작업본 매핑과 Reader Scene만 하나의 원자적 트랜잭션에서 갱신한다.
6. 먼저 동일 SQL을 ROLLBACK 시험하고, 모든 불변조건이 통과한 뒤에만 별도 COMMIT을 수행한다.
7. 커밋 후 독립 조회로 작업본과 Reader 원문을 후보 파일과 바이트 단위 대조한다.
8. 대상 밖 원고·기존 버전·계보·잠긴 기준본·다른 Reader 문서가 유지됐는지 확인한다.
9. 화면 표시는 DB 동일성 검증과 별도로 확인한다. 공개 배포는 별도 승인으로 구분한다.

## 현재 필요한 승인

다음 세 항목이 명시되어야 반영을 재개한다.

```text
1. 위 DRAFT 파일을 PRO-CH2-SC1-RESTART-D1의 최종 승인본으로 확정한다.
2. B1_v1.1_STRUCT_DRAFT 작업본 저장을 승인한다.
3. 기존 Reader 원격 DB에 해당 Scene 전체를 반영하는 것을 승인한다.
```

독자용 공개 배포·main 병합은 위 승인에 포함되지 않는다.
