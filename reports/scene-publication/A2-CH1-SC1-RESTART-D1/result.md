# A2-CH1-SC1-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

「The Man Who Owns Delay」의 승인 본문을 작업본과 기존 Reader 원격 DB에 실제 반영하고 독립 재조회했다. 양쪽 전체 본문은 승인본과 바이트 단위로 같다. **localhost 기술 화면 검수는 PARTIAL**이며 사용자 정독은 대기다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 전체 승인 본문과 정확히 일치 |
| 기존본 보존 | 작업본 체크포인트·Reader publicationHistory 보존 및 대조 완료 |
| localhost | [v1] 메뉴·본문 일부 확인, 앞뒤 화면 경계 등 미확인 |
| 사용자 최종 검수 | 대기 |

명시적 실행 지시는 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT / END MANUSCRIPT 사이 본문만 반영했다. 제목·지시문·편집 해설은 본문에 넣지 않았다.

## 대상·원문

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | iklsghevdtqqkjuaympc |
| Act / Chapter | ACT 2: THE IMPOSSIBLE INVESTMENT / Chapter 1: The Predator of Logistics |
| Scene | Scene 1: The Man Who Owns Delay |
| 관계형 Scene | a5e4bb6e-b810-5e9d-aac3-2f142996253a |
| 관계형 경로 | act-5/ch-1/sc-1 |
| Chapter ID | 03b8809b-e1e6-5a7d-9324-bc918c27fe30 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 ID·slug | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | b7c0daf4 / {chapters,0,scenes,0} |
| 승인 블록 / 단어 / bytes | 317 / 3,610 / 23,123 |
| 독립 수식 | 0개 |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본·Reader 재조회 SHA-256:

```text
addabfaf2a895d03cd9f9b6d3867db6cc53a09f06c4e4ebd6a2e209c5ab82e36
```

첫 문장: `Denver appeared beneath Ian as a problem in scale.`
마지막 문장: `The sample held the page flat.`

첫·마지막만 비교하지 않고 전체 포함 블록의 문자·순서·경계를 비교했다. 32개 대문자 표제·계획 항목 위치도 승인본과 대조했다. MONTH 12 등 승인 문구를 임의 교정하지 않았다.

전달서 원본과 사본은 66,386 bytes, SHA-256 `d31bea68b68a276bd6acd83274b52a494a2c57ac568ee7461cdf8170ae8cf04c`로 바이트 동일하다. 본문 전용 해시와 구분한다.

영어 경로의 DB slug 선택 코드를 확인하고 실제 문서 ID·slug도 조회했다. 비영어 문서 quantum-vibration-novel-act-5의 같은 제목 Scene은 변경하지 않았다.

직전 The Causal Limit(52902ef2)의 전체 해시 `5cecd7602d1eaf5cdb288951c8748eb48143f3afce0642eaee4b2dc124d68de5`를 H02와 대조했다. 마지막 문장은 `The second was why he was going to Denver.`다. 직후 Apocalypse and Latency(7795c33b)는 `At 08:00 the next morning, Marcus Vance wrote one word on the conference-room wall.` 및 APOCALYPSE로 시작한다. 이는 DB 경계 대조이며 화면 검수 완료를 뜻하지 않는다.

## 기존본 보존과 Version

반영 전 양쪽은 같은 951개 블록·4,500단어였고 Canon 차이나 설명되지 않는 차이는 없었다. 기존 본문 해시:

```text
89fa8fafc1a686cd58ead88a7ba5999009aaab5a8405d4163ea04908aba319ec
```

| 처리 | 수 |
|---|---:|
| 기존 Version 재사용 | 108 |
| 새 Version | 209 — rewrite 91 / merge 118 |
| 새 lineage | 567 |
| 신규 content unit | 0 |
| 포함 / 제외 매핑 | 317 / 634 |
| 작업본 전체 매핑 | 45,647 유지 |

제외 매핑은 기존 Version과 필드를 유지하고 is_included=false, position=100000+기존 위치로 보존했다. 반복된 짧은 대화를 문자열만으로 재사용하지 않고 문맥을 검토했다. 승인 74번 Yes는 기존 266번 응답을 기준으로, 279번 helium 문구는 기존 833번 재사용으로 정했다. 자세한 근거는 [mapping-review.json](mapping-review.json), 확정 계획은 [plan.json](plan.json)이다. 낮은 유사성의 계보는 문학적 직접 유래가 아니라 문맥상 저장 위치 대체 기록이다. 후보 생성기를 확정 계획 대신 재실행하지 않는다.

체크포인트:
- code: PRE_A2_CH1_SC1_RESTART_D1
- ID: 20e69499-76a6-42d1-b697-c91834c9655e
- locked / audit / 45,647 mappings
- canonical·current-release·primary-working: false

기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 체크포인트는 작업본 매핑 보존본이지 전체 시스템 백업이 아니다. 기존 잠긴 이력·Version을 수정하거나 승인 Scene을 자동 잠그지 않았다.

Snapshot word_count는 205,580 → 204,690이다. 포함 매핑의 저장 Version word_count 합계이며 null-Version은 합산에서 제외한다. 작업 Snapshot의 draft·canonical/primary-working=true·current-release=false 지정은 유지했다.

manifest는 제외 매핑도 포함한 LEFT JOIN, null-Version hash=none, parent(NULLS FIRST)·position·unit 순서의 unit:hash:position을 |로 연결한 SHA-256이다:

```text
e5fb15b47c62ec2fe4c7d81108f0ea3030f294175dfc10f1090e915ffd1f7d0e
```

## 시험·커밋·독립 검증

- ROLLBACK 시험 시작: **2026-09-12 11:10:46.570552 KST** — PASS.
- 시험 후 독립 확인: **11:11:42.293074 KST** — 조회 시각 외 사전값 동일, 해당 체크포인트·Version 0개.
- 실제 COMMIT 트랜잭션 시작: **11:12:02.201276 KST** — 정확한 커밋 완료 시각과 구분.
- 커밋 후 독립 재조회: **11:12:34.916327 KST**.
- 로컬 사후 검증기: **PASS**.

독립 조회로 양쪽 전체 본문, Reader 이전 Scene, 체크포인트 매핑, Version ID·base_version_id·순서 있는 부모 및 relation_type, 제외 매핑 보존을 확인했다. 대상 밖 작업 매핑·다른 Reader 문서·기존 대상 Version·다른 Snapshot 메타데이터·content_units·scene_matrices도 대조했다. 현재 Reader 문서에 이전 Scene을 계산상 넣은 해시가 사전 문서 해시와 같았다. 실제 복원은 하지 않았다. 기존 lineage 전체와 모든 잠긴 매핑에 대한 전역 감사로 확대하지 않는다.

준비 중 읽기 전용 조회의 잘못된 parent_id 참조와 로컬 파일 구성·중복 Unit 문제가 있었다. 원격 쓰기 전에 실제 열 확인과 검증기로 발견·수정했다. 시험과 실제 COMMIT은 오류 없이 통과했다.

Supabase·PostgreSQL 스킬의 독립 검증·짧은 트랜잭션·제한된 잠금 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 참고했다. Supabase changelog는 content-type 제한으로 취득하지 못해 검토 완료로 기록하지 않는다.

## localhost 기술 확인 — PARTIAL

[localhost — The Man Who Owns Delay](http://localhost:3000/novel/quantum-vibration-novel/en#scene-b7c0daf4)

브라우저 스킬을 확인했으나 agent-browser 실행 파일이 없어 기존 로그인 Chrome을 native CUA로 사용했다. 새 로그인·인증 복사 없이 새로고침했다. 로딩 중 임시 기본 내용 이후 영어 DB 내용이 표시됨을 구분했다.

실제 화면에서 [v1] Scene 1 메뉴, DENVER TEST OBJECTIVE와 이어지는 개별 문단, ATLAS SYSTEMS CAMPUS — EAST RANGE와 본문 일부를 확인했다. 접근성 트리에서도 해당 Scene 메뉴와 링크를 확인했다. 마지막 문장 검색은 1개 일치를 표시했으나 그것을 종료 경계 화면 확인으로 간주하지 않았다.

메뉴·검색이 의도한 위치로 안정적으로 이동하지 않아 승인 첫·마지막 문장과 앞뒤 Scene의 화면 경계 및 나머지 지정 표제는 미확인이다. 검색을 해제했고 시작 위치에 열어두었다고 주장하지 않는다. 화면 이미지는 도구 응답에서 관찰했으며 파일로 저장하지 않았다.

전체 317개 블록 동일성은 DB 바이트 대조로 검증했다. 화면 제한을 이유로 저장된 원고를 복원하거나 중복 반영하지 않았다. 사용자 정독 경로는 ACT 2 → Chapter 1 → [v1] Scene 1이다. [v1]은 반영 표시이지 최종 수용 표시가 아니다.

기존 공유 원격 Reader에 반영했으며 localhost 전용 저장이라고 주장하지 않는다. 외부 독자 경로·캐시는 검증하지 않았다. 애플리케이션 코드·제목·다른 원고·스키마·권한·Git·배포·Notion은 변경하지 않았고 기존 로컬 변경을 보존했다.

## 증적

- [실행 지시](authorization.md), [전달서](source-handoff.txt), [승인 본문](approved.md)
- [대상 조회](identity-preflight.json), [사전 조회](preflight.sql), [사전값](preflight.json), [범위 조회](identity-scope.sql), [범위 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [시험](trial.json), [시험 후 확인](rollback-check.json), [커밋](commit.json)
- [독립 조회](readback.sql), [독립 결과](readback.json), [작업본](db-working-readback.md), [Reader](db-reader-readback.md)
- [검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인·한계](ui-check.json)

**apply.sql은 이미 성공한 실행 증적이므로 재실행하지 않는다.**

