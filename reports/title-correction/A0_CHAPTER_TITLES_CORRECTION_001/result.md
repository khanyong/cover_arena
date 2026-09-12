# ACT 0 Chapter 제목 정정 결과

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

승인 ID: A0_CHAPTER_TITLES_CORRECTION_001.
사용자가 제공한 제목 정정 전달서에 따라 현행 제목 두 건을 실제 COMMIT했다. 원고 본문은 다시 가져오거나 변경하지 않았다.

## 변경한 제목

| 논리적 위치 | 이전 | 확정 제목 |
|---|---|---|
| ACT 0 두 번째 Chapter | Chapter 1: The Architectural Flaw | Chapter 2: The Shadow Quarantine |
| ACT 0 세 번째 Chapter | Chapter 2: The Shadow Quarantine | Chapter 3: The Contradictions of the Ledger |

첫 번째 Chapter 1과 네 번째 Chapter 4는 그대로다.

## 실제 변경 필드와 대상

프로젝트: khanyong_projects / iklsghevdtqqkjuaympc.

| 계층 | 행/대상 | 변경 필드 |
|---|---|---|
| novel_documents | quantum-vibration-novel-en-act-3 | data의 {chapters,1,title}, {chapters,2,title}; updated_at |
| revision_content_map | Snapshot 66cda81f-6a3a-4c8b-a226-c7169ffd2710 / unit 9f8b0f62-8374-53e6-80bc-83bdd13d8ca9 | title_override: null → Chapter 2: The Shadow Quarantine |
| revision_content_map | 같은 Snapshot / unit 9ac87f38-b75d-5357-b9c0-674dc3ba1b2b | title_override: null → Chapter 3: The Contradictions of the Ledger |

논리적 제목 2건이며 실제 변경은 Reader 1행과 작업본 매핑 2행이다. 공유 content_units.title은 역사적 제목 공급원이므로 변경하지 않았다. 새 Snapshot, Version, lineage 또는 스키마를 만들지 않았다. 작업본의 기존 title_override 저장 계층을 사용했다. 별도 관계형 편집 화면에서 override 소비 여부까지 검수한 것은 아니며, localhost Reader는 novel_documents의 제목을 읽는다.

Reader Chapter JSON에는 독립 id 값이 없었다. ID를 임의 생성하거나 배열 위치만으로 선택하지 않고, 관계형 Chapter ID·source_path·부모·하위 Scene ID/순서와 Reader의 하위 Scene ID를 대조하여 위치를 확정했다.

- act-3/ch-2: The Raid (관계형 9da3ac4e-d7ab-5fae-94d2-5a4713b59b6e / Reader f53f1704), The Official Verdict (ba701488-a4da-52c1-9ac8-33f60adccdb9 / 605986cc).
- act-3/ch-3: The Thermal Timeline (897cef16-f551-501c-858d-4c74e5add72c / dd5e34a3), The Inverted Logistics (4d4f7754-aff7-5887-ac2f-36ceb02921c8 / 6e1f0f9c).

## 보존·실행·독립 검증

변경 전 Reader 제목·관련 행 메타데이터·작업본 매핑 두 행·공유 단위·Snapshot은 preflight.json과 plan.json에 보존했다. 제목 복원에 필요한 이전 값은 모두 들어 있으며 전체 원고 Snapshot을 복제하지 않았다.

제한된 행 잠금과 사전조건을 둔 REPEATABLE READ 트랜잭션에서 최신 Reader JSON의 제목 경로만 jsonb_set으로 갱신했다. 잠금 후 이전 문서 해시와 매핑 전체를 다시 대조했고, 오래된 JSON을 그대로 덮어쓰지 않았다. [PostgreSQL JSON 함수](https://www.postgresql.org/docs/15/functions-json.html)를 참고했다.

최초 넓은 읽기 전용 조회 응답은 해석하지 못했고, 후속 시도에서 HTTP 504가 확인됐다. 조회 범위를 나누고 행별 해시 집계로 바꾸어 읽기 전용 사전검증을 완료했다. 첫 ROLLBACK SQL 시험은 CASE 표현식 괄호 구문 오류로 실행 전에 실패했다. 수정 후 ROLLBACK 시험이 통과했고, 독립 조회에서 모든 사전 상태가 그대로임을 확인한 뒤 같은 SQL을 COMMIT했다.

- 실제 트랜잭션 시작: **2026-09-08 11:23:30.999207 KST**. 정확한 커밋 완료 시각과 구분한다.
- 커밋 후 독립 재조회: **11:24:21.264932 KST**.
- 제목 외 Reader JSON MD5: 전후 모두 f83817f621f0019594eacd7eb53adc2f.
- 전체 매핑에서 지정 두 행의 title_override만 제외한 불변 해시: 전후 모두 f6e10f8ce210abded8d56a1d532dbec7.
- paragraph_versions, lineage, content_units, revision_snapshots, 다른 Reader 문서의 전체 행 해시: 각각 전후 일치.

이에 따라 모든 Scene 본문·문단 경계·배열 순서·Version 연결·publicationHistory는 그대로다. 두 title_override 외의 전체 작업/역사 매핑, 잠긴 기준본, Snapshot flags·word_count·manifest도 그대로다. 신규 paragraph Version/lineage는 0건이다. 제목이 포함된 문서 전체 해시는 변경되며 본문 변경으로 해석하지 않는다.

읽기 전용 verify-local.cjs는 PASS다. Supabase·PostgreSQL 스킬의 제한된 잠금·독립 재조회 원칙을 적용했다. Supabase changelog 인덱스는 content-type 제한으로 가져오지 못했으며, 이번에는 Supabase 기능·권한·스키마 변경을 하지 않았다.

## localhost 확인

경로: http://localhost:3000/novel/quantum-vibration-novel/en

커밋 후 기존 로그인 Chrome에 새 Reader 탭을 열어 페이지를 새로 로드했다. 신선한 접근성 트리에서 다음을 확인했다.

- 목차: ACT 0 Chapter 1 → Chapter 2 → Chapter 3 → Chapter 4 순서.
- 실제 본문 heading: Chapter 2: The Shadow Quarantine / Chapter 3: The Contradictions of the Ledger.
- Chapter 3 아래 The Thermal Timeline과 The Inverted Logistics 제목.
- Chapter 2 전체 카운터 7,424단어, Chapter 3 전체 카운터 8,171단어. 제목 정정으로 본문 단어 수를 바꾸지 않았다.

Chrome 사용자 변경 감지/활성 탭 전환으로 탐색이 반복 중단되어, 각 Chapter의 앞뒤 Scene 경계를 화면에서 모두 검수하거나 스크린샷을 확보하지 못했다. **제목과 목차 표시는 확인, 전체 경계의 시각 검수는 PARTIAL**이다. DB의 모든 Scene 구성·순서·본문 보존은 별도 해시 검사로 PASS다. 편집 제어는 사용하지 않았다.

사용자 localhost 최종 검수는 PENDING이며, 기술적 확인으로 이를 완료 처리하지 않는다. 화면 도구 문제로 성공한 DB 갱신을 복원·중복 적용하지 않았다. 외부 화면 검수·배포·권한 확대는 하지 않았다. 같은 Reader를 쓰는 외부 화면에도 제목이 표시될 수 있다.

## 증적과 범위

- [사전 상태](preflight.json), [정확한 적용 대상·이전 값·새 값](plan.json)
- [실행 SQL — 재실행 금지](apply.sql), [시험 기록](trial.json)
- [독립 재조회](db-readback.json), [조회 SQL](readback.sql), [매핑 불변 검사 SQL](map-invariants.sql)
- [화면 관찰과 한계](ui-check.json), [검증기](verify-local.cjs), [PASS 결과](local-verification.json)

승인 원본 TXT SHA-256: 1d25fb87a094d80627e0991776743929de53a5d9a8546e94a3eb64e73895ec97.
로컬 작성 범위는 이 보고 디렉터리뿐이다. 기존 next-env.d.ts 변경과 모든 기존 보고·원고·baseline 파일을 유지했다. 코드·다른 제목·원고·스키마·권한·RLS·보안·Gateway·Git·배포 작업은 수행하지 않았다.
