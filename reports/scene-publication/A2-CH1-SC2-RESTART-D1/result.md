# A2-CH1-SC2-RESTART-D1 — Apocalypse and Latency 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

실제 신규 반영이다. 사용자의 “실제 반영을 진행해줘” 지시와 첨부 APPROVED H02에 따라 승인 영문만 작업본과 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다. 커밋 후 독립 재조회에서 양쪽 전체 본문이 승인본과 바이트 단위로 일치했다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | PASS |
| 기존본 보존 | 작업본 체크포인트·Reader 전체 Scene JSON 보존 및 대조 PASS |
| localhost 기술 화면 확인 | PARTIAL — 새로고침 후 Reader 화면 표시, 대상 본문·경계 검수 미완료 |
| 사용자 최종 정독 | 대기 |

## 승인·대상

사용한 H02는 73,752 bytes, SHA-256 `9618e0ed3113c9e78fde859c329038f27ae020aa5d739185cea8229833177f02`다. 원본과 [사본](source-handoff.txt)은 바이트 단위로 같다. 앞서 받은 H01과 마커 사이 본문은 동일하며 문안 D1을 유지한다. 다른 과거 H02 바이너리는 확보하지 않아 전달서 전체 동일성을 주장하지 않는다. 이번 사전 조회에서 해당 D1의 기존 Version·체크포인트는 0개였고 Reader publication 이력도 없었다.

| 항목 | 실제 확인값 |
|---|---|
| Supabase 프로젝트 | iklsghevdtqqkjuaympc |
| 작품 프로젝트 UUID | 707e3ae1-0817-467a-bb42-5401c646151e |
| Act | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Chapter | Chapter 1: The Predator of Logistics |
| Scene | Scene 2: Apocalypse and Latency |
| 관계형 Scene | f53d41ed-51ad-5d2e-b76c-f7e6d7aff1a7 |
| source_path | act-5/ch-1/sc-2 |
| Chapter UUID | 03b8809b-e1e6-5a7d-9324-bc918c27fe30 |
| Act UUID | 97ada920-0018-5af7-8b60-c0228f0c7ff4 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document ID·slug | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | 7795c33b / {chapters,0,scenes,1} |

실제 부모 계층·제목·현재 원문·Reader 배열 위치를 조회했다. 직전 The Man Who Owns Delay(b7c0daf4)의 전체 승인 해시 `addabfaf2a895d03cd9f9b6d3867db6cc53a09f06c4e4ebd6a2e209c5ab82e36` 및 마지막 문장 The sample held the page flat.이 일치했다. 직후 The Sealed Kilometer(e9c8ba2a), Chapter 2: The Optical Delay Line의 첫 문장은 The kilometer of glass arrived looking disappointingly small.이다. 인접 Scene은 변경하지 않았다.

## 승인 본문·사후 대조

양쪽 재조회 모두 **242블록 / 2,627단어 / 17,226 bytes / 독립 수식 0개**다. 31개 독립 대문자 표제의 위치도 승인 파일 명세와 일치했다.

```text
31ef02bab5df8f4ad37c745dc4a8ff90b1eef9d27f0b5df3fb0ff9be54eb9b09
```

첫 문장: At 08:00 the next morning, Marcus Vance wrote one word on the conference-room wall.

마지막 문장: And somewhere beneath that discipline, deeper and less respectable, another part of him was already calculating what came after success.

UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개다. 포함 블록을 실제 position 순서로 연결하여 비교했다. 첫·마지막만으로 전체 동일성을 대신하지 않았다. 본문·따옴표·문장부호·목록·시각·문단 경계는 변경하지 않았고 제목·마커·해설은 본문에 넣지 않았다.

## 기존본 보존·Version

기존 작업본과 Reader는 정확히 같은 **698블록 / 3,194단어 / 22,484 bytes**였다. PDF 전사본의 699블록·3,195단어를 DB 사전값으로 사용하지 않았다. Canon 차이는 없었다.

양쪽 기존 본문 SHA-256:

```text
7dd58d11face4740c5f8d593ef600f470b8ca961046a67cefebcf3ba668333f9
```

| 처리 | 실제 수 |
|---|---:|
| 기존 Version 재사용 | 70 |
| 새 Version | 172 — rewrite 96 / merge 76 |
| 새 lineage | 397 |
| 신규 content unit | 0 |
| 포함 / 제외 매핑 | 242 / 456 |
| 재사용·부모 연결 없는 기존 단위 | 231 |
| 전체 작업 매핑 | 45,647 유지 |

전체 승인 블록을 기존 문맥과 대조했다. 초기 후보의 두 번째 조달 목록, IF RIGHT, thermal 질문과 funding 질문의 How much 등 잘못된 위치 연결을 수정했다. 확정 [plan.json](plan.json)만 사용했다. 낮은 유사성의 계보는 기술적 위치 대체 기록이며 직접적인 문학적 유래를 단정하지 않는다. 모든 Unit·부모 Version은 대상 Scene 안에 한정했다.

제외 매핑은 is_included=false, position=100000+기존 위치로 보존했고 기존 Version 및 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A2_CH1_SC2_RESTART_D1
ID: 623e22d3-50a0-446a-8344-fb0c7c65bfeb
State: locked / Kind: audit / Mappings: 45,647
canonical / current-release / primary-working: false
```

체크포인트는 전체 작업본 매핑 보존본이지 전체 DB 백업이 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 기존 잠긴 이력·Version·lineage를 수정하거나 Scene·작업 Snapshot을 자동 잠그지 않았다.

## 실행 시각·독립 검증

모두 2026-09-12 KST다.

| 단계 | 시각 |
|---|---|
| 사전 본문·매핑 조회 | 13:29:37.001463 |
| ROLLBACK 시험 트랜잭션 시작 | 13:32:48.298306 |
| 시험 후 독립 조회 | 13:33:15.273390 |
| 실제 COMMIT 트랜잭션 시작 | 13:34:13.758635 |
| 커밋 후 독립 재조회 | 13:34:42.067210 |

트랜잭션 시작을 정확한 커밋 완료 시각으로 부르지 않는다. 현재 사용자 trigger·함수 정의를 읽었으며 기존 Version 변경 차단·잠긴 매핑 보호·Snapshot 잠금 해제 방지 함수에 외부 호출은 관찰되지 않았다. 제한된 lock_timeout·statement_timeout을 둔 동일 SQL의 시험과 COMMIT이 통과했다. 시험 후 조회 시각을 제외한 사전값이 정확히 같았다.

로컬 사후 검증기는 PASS이며 다음을 검사했다.

- 양쪽 전체 본문·블록 순서와 승인 payload의 동일성.
- Reader 실제 revisionVersionId, base_version_id, lineage 부모 순서·relation_type.
- Reader 이전 Scene 전체 JSON과 체크포인트 매핑 보존.
- 대상 밖 작업 매핑, 다른 Reader 문서, 기존 대상 Version, 다른 Snapshot 메타데이터, content_units·scene_matrices.
- 같은 Reader 문서에 이전 Scene을 계산상 넣은 해시와 사전 문서 해시 일치. 실제 복원하지 않음.
- 제외 매핑 필드와 작업 Snapshot 지정 유지.

기존 lineage 전체·모든 잠긴 Snapshot 매핑에 대한 전역 이력 감사는 별도로 수행하지 않았다.

Snapshot word_count는 **204,690 → 204,123**이다. 포함 매핑을 Version과 INNER JOIN하여 저장 word_count를 합산하며 null-Version은 제외한다. manifest는 제외 매핑까지 LEFT JOIN하고 null-Version hash를 none으로 표시한다. parent(NULLS FIRST)·position·unit 순서의 unit:hash:position을 |로 연결한 SHA-256:

```text
3beefd0259885331d34f5be2e5aa22cd41afe5824b697ce7f31e9af31fc68be9
```

작업 Snapshot은 draft, canonical/primary-working=true, current-release=false를 유지했다.

준비 중 로컬 사본 끝에 LF가 하나 추가되어 후보 검증기가 차단했다. 원격 쓰기 전에 추가 LF만 제거해 원본 바이트 동일성을 확인했다. 초기 문맥 후보도 검토·수정한 뒤 검증했다. ROLLBACK 시험과 실제 COMMIT의 오류는 없었다.

Supabase·PostgreSQL 스킬의 독립 검증·짧은 트랜잭션·제한된 잠금 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

## localhost 기술 확인·인계

[localhost — Apocalypse and Latency](http://localhost:3000/novel/quantum-vibration-novel/en#scene-7795c33b)

agent-browser 실행 파일이 없어 브라우저 스킬의 확인 절차를 기존 로그인 Chrome native CUA로 시도했다. 새 로그인·인증 복사·토큰 발급은 하지 않았다. 새로고침 후 실제 영어 Reader 화면은 표시됐으나 접근성 트리가 대부분의 요소를 제거한 상태로 남아 최신 대상 Scene 이동·본문 검수를 안전하게 완료하지 못했다.

따라서 이번 Scene의 새 [v1], 첫·마지막 문장과 인접 경계, 08:00·11:26, 31개 표제, 목록 및 LATENCY 노트의 **화면 검수는 미완료(PARTIAL)**다. 새로고침 전의 옛 본문을 사후 화면 증거로 사용하지 않았다. 화면 이미지 파일은 저장하지 않았다.

사용자는 기존 로그인 브라우저에서 ACT 2 → Chapter 1 → Scene 2로 이동해 정독할 수 있다. 전체 문자·순서·문단 동일성은 독립 DB 대조로 검증했다. 화면 문제 때문에 정확히 저장된 본문을 복원하거나 중복 반영하지 않았다. 시작 위치에 열어두었다고 주장하지 않는다.

이번 반영은 기존 공유 원격 Reader DB 변경이며 localhost 전용 저장이 아니다. 외부 페이지·다른 API·캐시는 미검증이다. 애플리케이션 코드·제목·다른 원고·스키마·권한·Git·배포·Notion은 변경하지 않았고 기존 로컬 변경을 보존했다.

## 증적

- [실행 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [사전 SQL](preflight.sql), [사전 조회](preflight.json), [계층·범위 SQL](identity-scope.sql), [범위 결과](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 생성기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 확인](rollback-check.json), [커밋](commit.json)
- [독립 SQL](readback.sql), [독립 결과](readback.json), [작업본](db-working-readback.md), [Reader](db-reader-readback.md)
- [검증기](verify-local.cjs), [PASS 결과](local-verification.json)

**apply.sql은 이미 성공한 실행 증적이므로 재실행하지 않는다.**
