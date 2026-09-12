# A0-CH2-SC2-RESTART-D3 — H02 실제 반영 결과

## 1. 최종 상태

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시에 따라 H02의 마커 사이 승인 영문 전체를 지정 Supabase 작업본과 기존 Reader DB에 실제 COMMIT했다. 커밋 후 독립 재조회한 두 저장본은 승인 본문과 바이트 단위로 같다. 본문 교정·제목 변경은 하지 않았다.

| 항목 | 결과 |
|---|---|
| SUPABASE_WORKING_APPLIED | COMPLETE — B1_v1.1_STRUCT_DRAFT |
| READER_APPLIED | COMPLETE — 기존 Reader의 해당 Scene |
| DB_TEXT_IDENTITY | PASS — 360블록·28,100 bytes·본문 SHA-256 일치 |
| LOCALHOST_TECHNICAL_CHECK | PARTIAL — 실제 로그인 Reader 경로 확인, 화면 도구의 새로고침 차단 |
| USER_LOCALHOST_REVIEW | PENDING |
| SCENE_FINAL_ACCEPTANCE | PENDING |
| Git·배포·권한·스키마 변경 | 수행하지 않음 |

적용 트랜잭션 시작은 **2026-09-08 10:55:40.458845 KST**이다. 정확한 커밋 완료 시각을 뜻하지 않는다. 커밋 후 **10:56:48.519830 KST**에 독립 재조회하고 **10:58:09.185707 KST**에 동일 Reader 문서의 대상 밖 보존과 Version 연결을 추가 검사했다.

## 2. 적용 대상과 사전 차이

| 항목 | 값 |
|---|---|
| 승인 문안·전달서 | A0-CH2-SC2-RESTART-D3 / HANDOFF_H02 |
| 서사 위치 | ACT 0 / Chapter 2 — The Shadow Quarantine / Scene 2 — The Official Verdict |
| 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 관계형 Scene | ba701488-a4da-52c1-9ac8-33f60adccdb9 |
| source_path | act-3/ch-2/sc-2 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서·Scene | quantum-vibration-novel-en-act-3 / 605986cc |
| Reader JSON 경로 | {chapters,1,scenes,1} |

제목·계층·ID·저장 원문과 기존 적용 기록을 직접 대조했다. D3 체크포인트와 D3 신규 Version은 사전 조회에서 각각 0개였다. D1/D2가 적용됐다고 가정하지 않았고 편집용 D2 해시를 DB 사전조건으로 사용하지 않았다.

기존 작업본과 Reader는 각각 895개 블록·4,751단어였다. 서로 다른 원문 SHA-256은 다음과 같다.

- 작업본: `17f66bf292bee389f34faa93a7436476a9e3b844f08340d9f550df3aa69f0688`
- Reader: `81a6c1e78f4f060f0a6d6f2bcef5fb5d06b957b6e88539af1b5186b914cff3fb`

차이는 기존 1·79·85·88·91·105·109·120·139·144·149·246·251·261·483·517·749번의 가족 이름 Canon 17곳뿐이다. 해당 작업본의 canon_normalization 이력과 CANON_DECISION_FAMILY_NAMES_001 기록을 확인했고, 각 base Version을 독립 조회하여 역사적 Reader 문구와 같음을 확인했다. 설명되지 않는 차이는 0개다. 두 이전 원문은 각각 그대로 보존했으며 다른 Scene이나 역사적 Reader를 자동 정규화하지 않았다.

Reader의 기존 Chapter 제목은 `Chapter 1: The Architectural Flaw`로 중복되어 있다. H02에 명시된 기존 문제이며 변경하지 않았다. 직전 The Raid의 마지막 `The causation was not.`와 승인 버전 A0-CH2-SC1-RESTART-D1은 유지된다. 다음 The Thermal Timeline의 ID는 dd5e34a3이며 기존 첫 문장과 제목도 보존됐다.

## 3. 원문 동일성

원본 전달 TXT와 [전달서 사본](source-handoff.txt)의 바이트가 같다. 전체 전달서 SHA-256은 `b6951c92479f1adb979b71c399ce26fff82ecaea8dabf67286935d43e96571e6`이다. 지시문·승인문·작가용 배후 설정은 Reader 본문에 넣지 않았다.

독립된 BEGIN MANUSCRIPT 다음부터 END MANUSCRIPT 직전까지 추출한 [승인 본문](approved.md), [작업본 재조회 본문](db-working-readback.md), [Reader 재조회 본문](db-reader-readback.md)은 모두 다음 기준과 일치한다.

| 검사 | 결과 |
|---|---|
| UTF-8·BOM·개행 | UTF-8, BOM 없음, LF |
| 블록 구분·끝 | LF LF, 마지막 LF 1개 |
| 전체 블록 | 360개, 순서·경계 일치 |
| 공백 구분 단어 | 4,376개 — 독립 ↓ 토큰 포함 |
| 독립 화살표 | 4개 |
| 독립 수식 | 0개 |
| 본문 크기 | 28,100 bytes |
| Reader–Version 연결 불일치 | 0개 |

```text
732b333cce7554d36188ddb85c83a0cf3918d78710196b3e4b6d3d21778eaf57
```

첫 문장은 `At 16:09, the police briefing stopped describing Yoo Ji-man as a material witness.`이며 마지막 두 블록은 `The ledger had not answered anything yet.` / `She kept it.`이다. 비교 전에 철자·공백·따옴표·문장부호·화살표·시각을 정규화하지 않았다.

## 4. 버전 및 기존본 보존

| 항목 | 결과 |
|---|---|
| 기존 Version 재사용 | 143개 |
| 새 Version | 217개 — rewrite 127, merge 90 |
| 새 lineage | 461개 |
| 신규 content unit | 0개 |
| 현행 포함 매핑 | 360개 |
| 제외 매핑 | 535개 — 삭제하지 않음 |
| 재사용·부모 연결이 없는 이전 단위 | 292개 |
| 작업본 전체 매핑 | 45,647개 유지 |

제외 행은 is_included=false, 위치 100000 + 기존 위치로 보존하고 기존 Version 및 나머지 매핑 필드를 유지했다. 모든 선택 단위·부모 Version은 대상 Scene 안에 한정된다.

[plan.json](plan.json)은 정확한 본문 일치와 문맥을 기준으로 검토한 실제 적용 계획이다. 의료실·기록 요청처럼 크게 개정된 구간의 낮은 문구 유사도 연결은 **기존 위치를 대체한 저장 이력**이며 새 문구의 직접 유래를 단정하지 않는다. 승인 21·22번의 발언/한정 문구와 354–358번의 마지막 동작·반복 대사는 별도 문맥 검토 후 연결했다. 356·357번은 같은 대화 위치의 기존 Version을 재사용했다. 원문 순서는 승인본을 따른다.

prepare-plan.py는 읽기 전용 **초기 후보 제안기**이고, 검토 후 plan.json을 자동 덮어쓰거나 실행하는 도구가 아니다. 실제 SQL payload가 최종 plan.json과 같은지는 별도 검증했다.

전체 작업 매핑을 다음 체크포인트로 복사하고 동일성을 검사한 뒤 체크포인트만 잠갔다.

```text
code: PRE_A0_CH2_SC2_RESTART_D3
id: 062a1e39-6739-4ada-a4b5-98c808acad68
state: locked
kind: audit
map_count: 45647
canonical/current-release/primary-working: false
```

이는 revision_content_map 보존본이며 전체 DB 백업이나 scene_matrices 복제본이 아니다. 기존 Reader 전체 Scene JSON은 해당 Scene publicationHistory 마지막 항목의 scene에 보존했다. 커밋 후 기존 Version·체크포인트 매핑·Reader 이전 JSON의 동일성을 독립 재조회로 확인했다.

작업 Snapshot 단어 수는 214,302 → 213,927로 갱신했다. manifest_hash는 전체 매핑을 parent(NULLS FIRST)·position·unit 순으로 정렬한 unit_id:body_hash:position 항목을 |로 연결하여 SHA-256으로 계산했다. 새 값은 `f9f49566f0a75c0ebc77a01cf8d3ef392d569088090a55013ef09e0eb7aedb8f`이다. 기존 집계는 체크포인트에 보존했고 작업 Snapshot의 draft/canonical/release/primary-working 지정은 유지했다.

## 5. 적용 시험과 독립 검증

Supabase·PostgreSQL 스킬의 사전조건, 짧은 잠금 대기, 원자적 적용 및 독립 재조회 원칙을 사용했다. 승인 범위를 확대하는 근거로 사용하지 않았다.

1. REPEATABLE READ 트랜잭션, 3초 lock timeout, 60초 statement timeout을 사용했다.
2. 원문 SHA·바이트·블록·화살표·단어 수, 대상·Snapshot·Reader·매핑·Version·중복 적용 여부를 쓰기 전에 검사했다.
3. 첫 ROLLBACK 시험이 모든 검사를 통과했다.
4. 10:55:03.584324 KST의 별도 조회에서 모든 사전값 유지와 D3 체크포인트·신규 Version 0개를 확인했다.
5. 같은 적용 SQL을 COMMIT하고 양쪽 원문·Version·계보·보존본을 별도 재조회했다.

실제 적용 시험·COMMIT에서 오류는 없었다. 화면 새로고침 오류는 DB 트랜잭션 오류가 아니다. ROLLBACK 응답에 있는 임시 UUID는 최종 보존본이 아니다.

읽기 전용 [verify-local.cjs](verify-local.cjs)는 PASS다. 승인 구간·실제 SQL payload·최종 계획·블록 순서·양쪽 원문·Version 연결·부모 계보·제외 행·역사적 Canon 차이·보존 해시를 검사한다. [검증 결과](local-verification.json)에 기록했다.

같은 Reader 문서에서 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 문서 MD5는 사전값 `a79513278af334107f8b01f871d56d6e`와 같았다. 이는 메모리상 검증 계산이며 DB 복원 작업이 아니다. 다른 Reader 문서·대상 밖 작업 매핑·content_units도 보존됐다. 기존 전체 Version·lineage·잠긴 Snapshot·scene_matrices는 트랜잭션 내부 전후 검사를 통과했다.

대상 밖 Scene 본문·매핑·Reader 변경은 0건이다. 이 보고서에 명시한 체크포인트 추가, 대상 Scene 메타데이터 및 작업 Snapshot 집계 갱신은 수행했다.

## 6. localhost 확인 경로와 화면 도구 장애

확인 경로:

http://localhost:3000/novel/quantum-vibration-novel/en#scene-605986cc

로그인된 Chrome의 실제 전체 정독 Reader와 목차의 The Official Verdict 링크를 확인했다. 애플리케이션의 pages/novel/[...slug].tsx는 novels.getNovelBySlug를 호출하며 shared/lib/supabase.js는 novel_documents의 Act 분할 행을 읽어 합친다. 이번에 갱신한 것은 이 기존 Reader 데이터이며 로컬 TXT 미리보기나 별도 모형이 아니다.

그러나 커밋 후 키보드 새로고침 2회와 Reload 버튼 1회가 모두 다음 화면 도구 메시지로 차단됐다.

> The user changed '/Applications/Google Chrome.app'. Re-query the latest state with get_app_state before sending more actions.

사이마다 최신 AX 상태를 다시 조회하고 전체 트리도 재확인했으나 동일했다. 마지막 읽힌 화면에는 새로고침 전 v_en 원고가 남아 있었다. 따라서 **D3의 실제 화면 표시·의료실 대면·노트·네 화살표·마지막 경계는 확인 완료로 보고하지 않는다.** 편집 버튼, 원고 입력, 접근 권한 제어는 사용하지 않았다.

사용자는 위 경로에서 새로고침하고 전체 정독 화면의 **[Scene 2: The Official Verdict]**를 확인하면 된다. 중복 Chapter 제목이 아닌 Scene 제목/링크로 찾는다. 첫 문장과 마지막 She kept it., 의료실 대면, 노트·시각, 네 개 독립 화살표와 문단 간격을 정독 검수한다.

화면 장애만으로 정확히 반영된 DB를 자동 복원하거나 재적용하지 않았다. 외부 로그인·비로그인 화면은 이번 작업에서 확인하지 않았다. 기존 Reader를 공유하는 외부 화면에도 갱신이 보일 수 있으며 별도 배포가 없다는 이유로 비공개라고 판정하지 않는다.

## 7. 범위·인계

이번 로컬 작성 범위는 이 보고 디렉터리뿐이다. 기존 next-env.d.ts 수정, Scene 보고서, schema-baseline 및 migrations 파일은 보존했다. 원고 원본·애플리케이션 코드·제목·다른 Scene·스키마·권한·RLS·키·보안·Gateway·마이그레이션을 변경하지 않았다. Git 커밋·푸시·배포도 수행하지 않았다.

- [사전 원문·매핑](preflight.json), [조회 SQL](preflight.sql), [대상 식별](identity-preflight.json)
- [Canon 차이·계보 검토](source-comparison.json), [최종 적용 계획](plan.json)
- [실행한 SQL — 재실행 금지](apply.sql), [ROLLBACK 후 독립 검사](rollback-check.json)
- [COMMIT·독립 재조회](db-readback.json), [재조회 SQL](readback.sql)
- [추가 범위 검사](post-commit-scope-check.json), [추가 SELECT](post-commit-scope-check.sql)
- [화면 도구 장애와 남은 검수](ui-check.json)

apply.sql은 이미 성공한 실행의 증적이므로 **재실행하지 않는다.** 사용자 localhost 검수와 Scene 최종 수용은 PENDING이다. 사용자 확인이 오기 전 완료로 승격하지 않고, 확인 후에도 미승인 Snapshot 잠금·공개 범위 확대·배포를 자동 실행하지 않는다.
