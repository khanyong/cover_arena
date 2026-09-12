# A1-CH1-SC1-RESTART-D1 반영 결과

## 최종 판정

**A1-CH1-SC1-RESTART-D1 — 기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 Supabase 작업본과 기존 Reader DB에 실제 반영했다. 본문 교정·문단 재분할·제목 변경·승인문과 마커 삽입은 하지 않았다.

| 단계 | 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT 작업본 | 반영 완료 |
| localhost가 사용하는 기존 Reader 원격 DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 전체 원문이 승인본과 바이트 단위 일치 |
| localhost 기술 확인 | 완료 — 기존 로그인 Chrome 새로고침, 네 수식·메시지·앞뒤 경계 확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한 변경 | 수행하지 않음 |

실제 적용 트랜잭션 시작 기록은 **2026-09-09 15:20:01.874149 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 재조회는 **15:21:03.133646 KST**, 화면 확인 완료는 **15:24:59.643 KST**다.

## 대상 식별과 승인 본문

| 항목 | 실제 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 1: Atmospheric Exile |
| Scene | Scene 1: The Calculus of Isolation |
| 관계형 Scene UUID | a0e5b198-48d4-5b0c-95aa-1c5f746379d0 |
| 관계형 경로 | act-4/ch-1/sc-1 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-4 |
| Reader Scene / JSON 경로 | 74eb2b3c / {chapters,0,scenes,0} |
| 승인 콘텐츠 블록 | 136개 — 산문·표시 132개, 독립 수식 4개 |
| 단어 수 | 2,715 — 공백 구분, 독립 $$ 토큰 8개만 제외 |
| 본문 크기 | 18,168 bytes |
| 수식 위치 | 19·80·116·118번 |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문과 양쪽 독립 재조회 본문의 SHA-256:

```text
0d4ff84977f54e56ccc1eda7f86ae24ea886b3ea67ee1d3a86bbdfa876e888f3
```

첫 문장은 `Three years after Geneva, Ian Yoo had reduced his life to systems that could fail independently.`, 마지막 문장은 `He signed the page, dated it, and left the cartridge disconnected.`다. 전체 포함 블록을 실제 위치 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 대조했다. 따옴표·대시·수식·공백을 정규화하지 않았다. 원본 전달 파일과 source-handoff.txt의 전체 바이트 동일성도 확인했다.

제목·부모 계층·ID·현행 원문을 새로 조회했다. 이전 Act 0의 Scene ID나 실행 SQL을 적용하지 않았다. 직전 읽기 경계는 The Absolute Boundary의 `And because the choice felt like relief, he mistook it for a conclusion.`, 다음 Scene은 The Six-Month Correlation(Reader e1ea29cd)의 `Ian waited until morning before opening the Sector Four cartridge.`다. 앞뒤 본문·제목은 변경하지 않았다.

## 기존본 보존과 Version 처리

15:08:04.701764 KST 사전 조회에서 양쪽 기존 원문은 **581개 블록**, 정확히 같은 본문이었다. Canon 차이 또는 설명되지 않는 작업본/Reader 차이는 없었다. 기존 Reader 배열에는 1개 항목 안에 전체 본문이 있었다.

기존 양쪽 본문 SHA-256:

```text
969bb488c19aa73cf68f6d3aa87f528a84d1c44ecde08bd2fbca4dd06ecc1c0f
```

실제 DB 기존 본문은 독립 $$ 토큰을 제외하면 **3,306단어**, 포함하면 **3,314토큰**이다. 전달서의 PDF 독해용 3,300단어·해시와 다른 계수 기준을 DB 기준값으로 대신 쓰지 않았다.

| 처리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 42개 |
| 새 Version | 94개 — rewrite 25, merge 69 |
| 새 lineage | 443개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 136개 |
| 제외 매핑 | 445개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 96개 |
| 작업본 전체 매핑 | 45,647개 유지 |

후보 계획의 연결을 승인문과 기존 문맥으로 검토하고, 이동된 전파 관측 설명·기관 의존 구간·기기 기억 설명·마지막 내면과 서명 구간 등을 수동 조정했다. 확정 계획은 [plan.json](plan.json)이며 prepare-plan.py 재실행 결과로 대체하지 않는다. 낮은 문구 유사성의 계보는 저장 위치 교체 기록이지 직접적인 문학적 유래를 단정하지 않는다. 별도 에이전트 독립 검토는 수행하지 않았다.

네 수식은 승인된 변경 본문으로 새 Version에 저장했다. Sarah 메시지의 후반 인용을 앞부분의 같은 문자열로 임의 재사용하지 않았다. 모든 선택 Unit·부모 Version은 대상 Scene 안에 있고, 새 Version의 base_version_id·부모 순서·관계 유형과 Reader의 revisionVersionId를 독립 재조회에서 대조했다.

제외 매핑은 is_included=false, 위치 100000 + 기존 위치로 보존하고 기존 Version 및 나머지 필드는 유지했다.

```text
Checkpoint code: PRE_A1_CH1_SC1_RESTART_D1
Checkpoint ID: a4e1f9c3-26e7-4d09-b96f-35d3bc88a85f
State: locked / Kind: audit / Maps: 45,647
Canonical/current-release/primary-working: false
```

이는 전체 작업본 매핑 보존본이며 전체 DB·시스템 백업이 아니다. 기존 Reader Scene 전체 JSON은 publicationHistory에 그대로 보존했다. 양쪽 보존본 동일성을 독립 재조회로 검증했다. 기존 잠긴 Snapshot 메타데이터·대상 기존 Version·content_units·scene_matrices의 보존도 대조했다. 과거 전체 Snapshot 매핑의 전역 바이트 해시는 취득하지 못했으며, 해당 매핑을 갱신하는 SQL은 수행하지 않았다. 기존 lineage를 UPDATE/DELETE하지 않았다. 승인 Scene이나 작업 Snapshot을 자동 잠그지 않았다.

작업 Snapshot 집계는 저장된 Version의 공백 토큰 합계로 **211,340 → 210,749**로 갱신했다. 이 Scene의 집계는 3,314 → 2,723이며 독립 $$ 토큰 8개를 포함한다. 승인 단어 수 2,715와 구분하며 계수에 맞춰 본문을 수정하지 않았다. 기존 canonical/current-release/primary-working 지정은 유지했다.

새 manifest SHA-256:

```text
9e6b103cda27b4b91ef9c371921931604164cf4d625ff77dc61eda68ce9d63b5
```

제외 행을 포함한 매핑을 parent(NULLS FIRST)·position·unit으로 정렬하고 unit_id:body_hash:position을 |로 연결해 계산했다. Version 없는 매핑은 'none'을 사용했다. 이전 집계·manifest는 체크포인트에 보존했다.

## 실행과 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 짧은 트랜잭션·제한된 잠금 원칙을 적용했다. 이번 대상용 SQL을 새로 작성하고 실제 payload를 승인 파일 및 확정 계획과 로컬 대조했다. 이전 apply.sql은 실행하지 않았다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 읽기 전용 대상·원문·기존 적용 여부 검사에서 같은 승인본의 체크포인트·새 Version은 없었다.
2. 첫 ROLLBACK 시험은 code 변수와 열 이름의 모호성을 쓰기 전에 발견해 중단했다. 열 참조를 명시해 수정했다.
3. **15:18:50.094704 KST**에 시작한 두 번째 ROLLBACK 시험은 본문·범위·보존 검사를 통과했다. 시험 체크포인트는 최종 저장본이 아니다.
4. **15:19:40.761242 KST**의 별도 사전 조회에서 조회 시각을 제외한 모든 사전값 동일, 해당 체크포인트·새 Version 0개를 확인했다.
5. 같은 수정 SQL을 COMMIT하고 별도 읽기 전용 조회로 본문·보존본·Version 연결·대상 밖 데이터를 대조했다. 실제 COMMIT 오류는 없었다.
6. 읽기 전용 verify-local.cjs의 사전·사후 검사는 모두 PASS다.

준비용 추가 범위 조회에서는 scene_matrices의 없는 id 참조를 수정했다. 확장된 전체 과거 매핑·Version·lineage 해시 조회는 결과 취득에 실패했고, 60초 제한 시험에서는 statement timeout을 확인했다. 이후 조회 범위를 작업본 매핑·다른 Snapshot 메타데이터·scene_matrices 및 앞뒤 Scene으로 나누어 성공했다. 이 준비 조회들은 DB 쓰기를 수행하지 않았으며, 전역 과거 매핑 해시 검증 완료로 보고하지 않는다.

커밋 후 검증 결과:

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupEqualsOld: true
oldTargetVersionsUnchanged: true
outsideWorkingMapUnchanged: true
outsideTargetReaderContentUnchanged: true
otherDocumentsUnchanged: true
contentUnitsUnchanged: true
otherSnapshotMetadataUnchanged: true
sceneMatricesUnchanged: true
versionLinksVerified: true
snapshotFlagsUnchanged: true
```

갱신 문서에서 대상 Scene만 보존 이력의 이전 Scene으로 대체해 계산한 해시가 사전 전체 Reader 문서 해시와 일치했다. 이는 검증 계산이며 실제 복원이 아니다. 445개 제외 매핑의 기존 필드·Version도 대조했다. 다른 Scene 본문·제목·매핑 변경은 없으며 체크포인트 추가, 대상 Scene publication 메타데이터 및 작업 Snapshot 집계 갱신은 승인된 부수 변경이다.

## localhost 기술 확인과 사용자 인계

기존 로그인 Google Chrome을 새로고침하고 접근성 트리와 실제 화면을 확인했다. agent-browser 스킬의 이동 후 재관찰 원칙을 따르되, UI 조작은 CUA로 수행했다. 새 로그인·인증 복사·토큰·권한 조작이나 편집 제어는 사용하지 않았다.

- 사이드 메뉴와 본문 제목의 **[v1] Scene 1: The Calculus of Isolation**.
- 직전 마지막 문장 → ACT 1 → Chapter 1 → 대상 첫 문장·둘째 블록.
- Sarah의 두 메시지, CANDIDATE RESIDUALS: 18,441 및 후속 선별 설명.
- CONTROL REALIZATIONS: 100,000 / ALIGNMENTS >= CANDIDATE A-173: 417.
- 19번 잔차 수식, 80번 null 수식, 116번 Hz 수식, 118번 days 수식의 아래첨자·위첨자 렌더링. 원시 $$ 미노출.
- NOT DISCOVERY., Marovic 메시지와 응답, FIRST EXTERNAL REDUCTION.
- PREDICTION BEFORE COMPARISON 및 개별 예측 규칙.
- 마지막 승인 문장 → The Six-Month Correlation 제목·첫 문장.

관찰 구간의 문단 간격이 유지되고 문자형 \n\n·전달서 마커·승인 해설이 본문에 노출되지 않았다. 캡처는 도구 응답에서 관찰했으며 별도 이미지 파일은 저장하지 않았다. 전체 문자·순서·경계의 동일성은 화면 관찰이 아닌 독립 DB 바이트 비교로 증명했다.

화면의 **5,444단어는 Chapter 1 전체 카운터**다. 이번 Scene의 2,723 공백 토큰(승인 단어 2,715 + $$ 토큰 8)과 다음 Scene의 2,721을 합한 값이다. [v1]은 수정본 반영 표시이며 사용자 최종 검수 완료 표시는 아니다.

[localhost — The Calculus of Isolation](http://localhost:3000/novel/quantum-vibration-novel/en#scene-74eb2b3c)

기존 Chrome을 대상 시작에 두었다. ACT 1 → Chapter 1: Atmospheric Exile → **[v1] Scene 1**로 이동해 정독할 수 있다. 사용자 최종 검수 전까지 검수 대기 상태를 유지한다.

기존 공유 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인·비로그인 화면과 다른 API 경로는 검증하지 않았다. 애플리케이션 코드·다른 원고·제목·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git·배포를 변경하지 않았고 기존 로컬 작업을 보존했다.

## 증적

- [착수 지시](authorization.md), [전달 파일 사본](source-handoff.txt), [승인 본문](approved.md)
- [대상 식별](identity-preflight.json), [사전 조회 SQL](preflight.sql), [사전 원문·매핑](preflight.json), [추가 보존 기준과 경계](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json), [초기 후보 산출기](prepare-plan.py)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회 결과](readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인](ui-check.json)

**apply.sql은 이미 성공한 실행 증적이며 재실행하지 않는다.** 자동 복원·중복 적용·Scene 자동 잠금은 수행하지 않는다.
