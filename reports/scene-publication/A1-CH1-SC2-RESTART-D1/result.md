# A1-CH1-SC2-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록하고 APPROVED H02의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 작업본과 기존 Reader 원격 DB에 반영했다. 본문·문장부호·수식·공백·블록 경계를 변경하지 않았으며 제목·마커·해설은 본문에 넣지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| localhost가 읽는 기존 Reader DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 본문과 바이트 단위 일치 |
| localhost 기술 확인 | PARTIAL — 새로고침·사이드 메뉴 [v1] 확인, 본문·수식·앞뒤 화면 경계 미확인 |
| 사용자 최종 정독 | 대기 |

실제 적용 트랜잭션 시작 기록은 **2026-09-09 18:02:17.889239 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **18:02:51.272513 KST**다.

## 대상과 원문 동일성

| 항목 | 값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| Act | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 1: Atmospheric Exile |
| Scene | Scene 2: The Six-Month Correlation |
| 관계형 Scene | 981c9fd1-0e36-539b-b48c-078f16870729 |
| 관계형 경로 | act-4/ch-1/sc-2 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | e1ea29cd / {chapters,0,scenes,1} |
| 승인 블록 | 175개 — 산문·표시 169개, 독립 수식 6개 |
| 수식 위치 | 14·57·70·71·117·118 |
| 공백 구분 단어 수 | 2,352 — 독립 $$ 토큰 12개 제외 |
| 전체 공백 토큰 수 | 2,364 |
| 본문 크기 | 15,838 bytes |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본·Reader 전체 재조회 원문 SHA-256:

```text
0e2fa40afbe9646f9685a12c1dc8203dcf019c19fa6758c9df3abd1bf987df2b
```

첫 문장은 `Ian waited until morning before opening the Sector Four cartridge.`, 마지막 문장은 `The second clock had entered the observatory.`다. 첫·마지막 문장만으로 동일성을 판정하지 않았다. 포함 매핑을 실제 위치 순서로 읽고 LF LF로 연결해 끝 LF 1개를 붙인 전체를 승인 파일과 비교했다. 수식·이메일·상태 표시도 승인 블록 경계를 유지했다. 원본 전달서와 source-handoff.txt의 바이트 동일성도 검증했다.

제목·부모 계층·ID·현재 본문으로 실제 대상을 식별했다. 직전 Scene은 The Calculus of Isolation / Reader 74eb2b3c이며 publication의 승인 해시가 전달서 값 `0d4ff84977f54e56ccc1eda7f86ae24ea886b3ea67ee1d3a86bbdfa876e888f3`와 일치했다. 직전 마지막 문장은 `He signed the page, dated it, and left the cartridge disconnected.`다.

다음 Scene은 Chapter 2: The Epistemological Wall / Bureaucratic Suppression / 관계형 ae93c354-6b25-5549-a266-51d7cd9da5cd / Reader 039dff61이며 첫 문장은 `Sarah Hayes did not open the equipment case.`다. 전달서가 지적한 다음 Scene의 PTA 연대 문제는 범위 밖으로 남겼으며 수정하지 않았다.

## 기존본 보존과 Version 처리

반영 전 실제 작업본과 Reader 전체 본문은 **533개 블록**으로 바이트 단위로 같았다. Canon 차이나 설명되지 않는 차이는 없었다. 기존 Reader는 문단 배열 항목 1개 안에 전체 Scene이 들어 있었다. PDF 전사본 해시를 DB 기준값으로 대신 사용하지 않았다.

양쪽 기존 본문 SHA-256:

```text
155ac9436c60a1fb2a5ebafd49a3cc48d11eec934049fe22f44be5ddfb00e45d
```

| 항목 | 결과 |
|---|---:|
| 기존 Version 재사용 | 69개 |
| 새 Version | 106개 — rewrite 40, merge 66 |
| 새 lineage | 370개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 175개 |
| 제외 매핑 | 358개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 94개 |
| 작업본 전체 매핑 | 45,647개 유지 |

후보 산출 뒤 기존 발화·내용 위치와 문맥을 검토하고 이동된 대화·관측 기록·후반 노트의 계보를 조정했다. 동일 문구만으로 다른 발화를 재사용하지 않았다. 낮은 어휘 유사성의 교체 계보는 저장 위치 대체 기록이며 직접적인 문학적 유래를 단정하지 않는다. 확정 계획은 plan.json, 검토 근거는 mapping-review.json이다. prepare-plan.py는 초기 후보용이며 재실행 결과를 확정 계획으로 대신 사용하지 않는다. 별도 에이전트의 독립 계획 검토를 수행했다고 주장하지 않는다.

제외 매핑은 is_included=false, position=100000+기존 위치로 보존하고 기존 Version과 나머지 필드를 유지했다.

```text
Checkpoint: PRE_A1_CH1_SC2_RESTART_D1
ID: adb10b07-de0f-47bc-8a98-aaac927d6917
State: locked / Kind: audit / Maps: 45647
Canonical/current-release/primary-working: false
```

체크포인트에는 변경 전 작업본 전체 매핑을 복사했고, Reader publicationHistory에는 기존 Scene 전체 JSON을 그대로 보존했다. 이는 전체 DB·시스템 백업이 아니다. 기존 Version·잠긴 Snapshot·content_units·scene_matrices를 유지했고 승인 Scene이나 작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **210,749 → 210,392**로 갱신했다. 이 집계는 포함 Version의 공백 토큰 수를 사용하므로 이번 수식의 독립 $$ 토큰도 포함한다. 승인 단어 수 2,352와 구분한다. manifest는 제외 행도 포함해 parent(NULLS FIRST)·position·unit 순으로 정렬한 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다.

```text
717865bf18bd09aea87f81e8f32ca4c4a3cbef799ce8af46df06aa21e0523fc0
```

이전 집계·manifest는 체크포인트에 보존하고 작업 Snapshot의 기존 지정은 유지했다.

## 시험·커밋·독립 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 제한된 잠금·짧은 트랜잭션 원칙을 적용했다. 현재 대상 전용 SQL을 작성했으며 이전 Scene 실행 SQL을 재실행하지 않았다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 승인 원본·본문·계획과 SQL payload의 동일성, 실제 대상·현행 본문·미적용 상태·전체 Reader 사전값을 검사했다.
2. **18:01:23.878148 KST** 시작 ROLLBACK 시험이 모든 조건을 통과했다.
3. **18:01:54.768917 KST** 독립 재조회에서 조회 시각 외 사전값 모두 동일, 해당 체크포인트 0개·신규 Version 0개를 확인했다. 시험의 임시 체크포인트는 최종 저장본이 아니다.
4. 같은 SQL을 COMMIT하고 별도 읽기 전용 조회를 실행했다.
5. 로컬 검증기의 사전·사후 검증 모두 PASS였다. 승인 본문과 두 재조회 원문 파일의 SHA-256도 다시 확인했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
oldTargetVersionsUnchanged: true
outsideWorkingMapUnchanged: true
otherDocumentsUnchanged: true
contentUnitsUnchanged: true
otherSnapshotMetadataUnchanged: true
sceneMatricesUnchanged: true
readerVersionLinksVerified: true
```

Reader 문서에서 대상 Scene을 보존된 이전 Scene으로 대체해 계산한 해시가 사전 문서 해시와 같았다. 실제 복원이 아닌 검증 계산이다. 새 Version의 base_version_id·변경 유형·순서 있는 부모 관계, 전체 175개 Reader Version 연결과 제외 매핑 보존을 재조회로 검증했다. 기존 모든 lineage를 전수 해시 대조했다고 주장하지 않는다. 이 작업은 기존 lineage를 수정·삭제하지 않았다.

준비 과정에서 초기 후보 산출기의 블록 범위 단언이 이전 범위를 사용해 로컬에서 한 차례 실패했으며 175개 기준으로 수정했다. 원격 쓰기 이전의 로컬 준비 오류다. ROLLBACK 시험·실제 COMMIT에는 오류가 없었다.

## localhost 확인과 사용자 인계

기존 로그인 Google Chrome의 소설 탭을 선택해 새로고침했다. 접근성 트리에서 localhost 전체 정독 화면, ACT 1 / Chapter 1: Atmospheric Exile과 사이드 메뉴 **[v1] [Scene 2: The Six-Month Correlation]**을 확인했다. Chapter 전체 카운터는 5,087로 표시됐다. [v1]은 수정본 반영 표시이지 사용자 검수 완료 표시가 아니다.

그러나 대상 Scene 링크 이동을 두 차례 시도할 때 도구가 사용자 Chrome 상태 변경을 감지해 조작을 거부했다. 사이에 최신 접근성 상태를 재조회했으나 두 번째 시도도 거부돼 추가 조작을 멈췄다. 따라서 **대상 본문 실제 화면·여섯 수식 렌더링·첫/마지막 문단·앞뒤 화면 경계는 미확인(PARTIAL)**이다. 실제 수식 화면이나 캡처를 확인했다고 기록하지 않는다. 인증정보 복사·새 로그인·권한 변경·본문 편집 제어는 사용하지 않았다.

전체 175개 블록의 정확성은 화면 확인과 별도로 DB 바이트 비교에서 확인했다. 화면 제한 때문에 자동 복원하거나 중복 적용하지 않았다.

[localhost — The Six-Month Correlation](http://localhost:3000/novel/quantum-vibration-novel/en#scene-e1ea29cd)

기존 로그인 브라우저에서 ACT 1 → Chapter 1: Atmospheric Exile → **[v1] Scene 2: The Six-Month Correlation**으로 이동해 정독할 수 있다. 사용자 최종 검수는 대기다.

기존 공유 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 화면·API 경로의 접근 통제는 이번 작업에서 검증하지 않았다.

애플리케이션 코드·제목·다른 Scene·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git 커밋/푸시·배포는 변경하지 않았다. 기존 로컬 변경을 보존했다.

## 증적

- [착수 지시](authorization.md), [전달서 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 조회](preflight.sql), [사전 결과](preflight.json), [범위·앞뒤 Scene](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json), [실제 커밋](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회](readback.json)
- [작업본 재조회 원문](db-working-readback.md), [Reader 재조회 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 기록](local-verification.json), [화면 확인·한계](ui-check.json)

**apply.sql은 이미 성공한 실행의 증적이며 재실행하지 않는다.** 복원은 별도 절차가 필요하며 이 보고서는 자동 복원·중복 적용·Scene 자동 잠금을 승인하지 않는다.
