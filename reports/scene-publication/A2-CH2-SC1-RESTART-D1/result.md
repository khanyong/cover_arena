# A2-CH2-SC1-RESTART-D1 — The Sealed Kilometer 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

수행 유형은 **실제 신규 반영**이다. 사용자의 명시적 최종 승인·사이트 반영 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 변경 없이 작업본과 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다. 이번 승인을 다른 Scene이나 새 편집안의 승인으로 확대하지 않았다.

| 단계 | 실제 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 별도 읽기 전용 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| 기존본·Version 연결·대상 밖 검증 | 검토 범위 내 PASS |
| localhost 기술 확인 | **PARTIAL** — 제목·시작 경계·두 수식 확인, 후속 화면 확인 중 GoFullPage 캡처 팝업 활성화 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한·애플리케이션 변경 | 수행하지 않음 |

정확히 저장된 원고를 화면 확인의 제한 때문에 복원하거나 중복 적용하지 않았다. DB 반영 완료와 화면 전체 검수 완료를 구분한다.

## 승인 원문과 실제 대상

| 항목 | 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc — 실제 프로젝트 조회 |
| 작품 content project ID | 707e3ae1-0817-467a-bb42-5401c646151e |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Act ID | 97ada920-0018-5af7-8b60-c0228f0c7ff4 |
| Chapter | Chapter 2: The Optical Delay Line |
| Chapter ID | 9490bc34-fa07-5715-94f8-633dee1d677e |
| Scene | Scene 1: The Sealed Kilometer |
| 관계형 Scene ID | 73a67014-cd4a-5b6b-a04d-b871dd914f24 |
| 관계형 경로 | act-5/ch-2/sc-1 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 / B1_v1.1_STRUCT_DRAFT |
| Reader document / slug | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | e9c8ba2a / {chapters,1,scenes,0} |
| 승인 블록 | 230개 — 산문·대화·목록·표시 228개, 독립 수식 2개 |
| 독립 수식 위치 | 44·46번 — 각 display 전체가 한 블록 |
| 단어 수 | **2,836** — 수식 블록 전체 제외 |
| 전체 공백 토큰 | **2,847** — 수식과 $$ 포함 |
| 본문 크기 | **19,375 bytes** |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

원본 APPROVED H02와 [보존 사본](source-handoff.txt)은 바이트 단위로 같다. 전체 파일은 **79,399 bytes**, SHA-256은 다음과 같다.

```text
ca07104b75d3841fae876a006208417748368e1a087c6e489935d84cd897d5aa
```

원본 마커 사이 본문·[approved.md](approved.md)·[작업본 재조회](db-working-readback.md)·[Reader 재조회](db-reader-readback.md)의 SHA-256은 모두 같다.

```text
eab6063f30b70bf22fb905a85e07117cdba34070fdfa163ab66a2935bec5457a
```

H01과 H02의 전체 D1 본문도 동일했다. H02의 최종 승인·실행 효력을 적용했고, 과거 검토에서 언급한 선택적 문구 명료화 제안은 승인 원문에 삽입하지 않았다. 따옴표·공백·대시·LaTeX·문장부호·문단 경계를 정규화하지 않았다.

첫 문장은 `The kilometer of glass arrived looking disappointingly small.`이며 마지막 두 문장은 `This time the machine had acted first.` / `And light had answered.`다. 첫·마지막 문장만이 아니라 전체 230개 포함 블록을 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 대조했다.

영어 경로의 lang=en이 dbSlug를 quantum-vibration-novel-en으로 만들고, 기존 조회 코드가 Act number 5의 영어 문서를 조립하는 것을 확인했다. 실제 main 문서의 Act 목록과 영어 Act 문서 slug도 별도 조회했다. **같은 Scene ID가 기본 언어 문서에도 있으므로 ID 하나만으로 쓰지 않았다.** quantum-vibration-novel-act-5는 변경 대상이 아니며 다른 문서 해시 검사에 포함했다.

직전 Apocalypse and Latency(Reader 7795c33b)의 전체 본문 해시는 H02의 `31ef02bab5df8f4ad37c745dc4a8ff90b1eef9d27f0b5df3fb0ff9be54eb9b09`와 일치했다. 직전 마지막 문장과 새 Scene 시작 경계를 DB와 화면에서 확인했다. 직후는 The Phase Fold(Reader 2571b97a / {chapters,1,scenes,1}), 첫 문장은 `The delay grew by four picoseconds.`로 DB에서 확인했다. 다음 Scene과 제목은 수정하지 않았다.

## 사전 상태·실행 시각·기존본 보존

아래 시각은 모두 **2026-09-12 KST**다. 트랜잭션 시작 기록을 정확한 커밋 완료 시각으로 표시하지 않는다.

| 관찰·실행 | 시각 |
|---|---|
| 최초 실제 대상 식별 조회 | 14:25:14.246205 |
| 전체 원문·매핑 사전 조회 | 14:26:32.695667 |
| 계층·앞뒤·범위·trigger 조회 | 14:27:20.949562 |
| 영어 Reader 실제 연결 문서 재확인 | 14:32:07.375185 |
| ROLLBACK 시험 트랜잭션 시작 | 14:36:19.240861 |
| 시험 후 독립 범위 조회 | 14:36:55.934507 |
| 시험 후 독립 전체 사전조건 조회 | 14:37:02.900679 |
| 실제 COMMIT 트랜잭션 시작 | **14:37:21.705330** |
| 커밋 후 독립 재조회 | **14:37:48.449205** |
| 화면 확인·한계 기록 | 14:43:40까지 |

사전 작업본과 Reader는 **725개 논리 콘텐츠 블록·23,799 bytes·3,410개 전체 공백 토큰**으로 정확히 같았다. Reader에서는 기존 paragraph 레코드 1개의 content 안에 이 725개 블록이 저장돼 있었다. PDF 추출 블록 수를 실제 DB 기준값으로 사용하지 않았다. Canon 차이·설명되지 않는 최신 원문 차이는 없었으며 이번 D1의 기존 Version·체크포인트·publication은 없었다.

양쪽 기존 본문 SHA-256:

```text
211c9d68be59f099d887fbf15b0b0cf1ff0372a7916eec2f8f52da101d810bfe
```

작업본은 변경 전 전체 매핑 45,647개를 다음 audit checkpoint에 보존했다. 보존 매핑의 snapshot_id만 원래 값으로 바꾸어 계산한 해시가 사전 전체 매핑 해시와 일치했다. 이전 word_count와 manifest도 보존됐다.

```text
Checkpoint: PRE_A2_CH2_SC1_RESTART_D1
ID: f270e160-06b9-4bd9-bfcb-ad824ad9d971
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

이는 **작업본 매핑 보존본**이며 전체 DB·시스템·scene_matrices 백업이 아니다. 기존 Reader Scene의 전체 JSON은 해당 Scene의 publicationHistory에 변경 없이 보존했다. 이력 항목은 0→1이며 보존 항목의 checkpoint_id도 위 실제 커밋 ID와 같다. 시험에서 일시 생성됐다가 롤백된 ID를 실제 보존 ID로 사용하지 않았다.

## 저장 변화와 Version·계보

| 항목 | 실제 결과 |
|---|---:|
| 기존 Version 재사용 | 60개 |
| 새 Version | 170개 — rewrite 65, merge 105 |
| 새 lineage | 490개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 230개 |
| 제외 매핑 | 495개 — 삭제 없음 |
| 재사용·부모 연결 없는 기존 단위 | 175개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 새 audit checkpoint / Reader 보존 항목 | 각 1개 |

담당자와 별도 에이전트가 230개 승인 블록 및 재사용 후보의 문맥을 검토했다. 초기 후보에서 32개 매핑을 조정했다. 특히 승인 217번 `"Ten."`은 Aris의 앞선 발화(기존 677번)가 아니라 Ian의 마지막 동의(기존 693번)를 재사용했다. 이동된 실험 장치 설명·14:06 ramp·Trial 9 허용오차·마지막 증폭 논쟁도 대응 위치를 확인했다.

승인 36·106번 등 낮은 어휘 유사성의 연결은 **저장 위치 대체 기록이며 문학적 직접 유래의 주장이 아님**을 명시했다. 모든 Unit과 부모 Version은 대상 Scene 안에 있다. 두 수식은 기존 본문과 바이트/개행이 달라 새 Version으로 처리했다.

[plan.json](plan.json)이 확정 계획이다. [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기이므로 재실행 결과를 확정 계획으로 대체하지 않는다. [mapping-review.json](mapping-review.json)에 조정을 기록했다.

제외 매핑은 is_included=false, position=100000+기존 position으로 보존하며 기존 Version과 나머지 필드를 유지했다. 기존 725개 Version의 전체 행을 재조회해 사전 값과 대조했다. 기존 Version·lineage·잠긴 매핑을 수정·삭제하는 SQL은 실행하지 않았다. 새 보존본만 잠갔으며 현행 Scene·작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **204,123→203,560**이다. 포함 매핑을 Version과 INNER JOIN한 기존 저장 word_count 합계이며 null-Version 매핑은 제외된다. 새 Version의 word_count는 $$를 포함하는 공백 토큰 기준이므로 수식 블록 전체를 제외한 승인 통계 2,836과 다르다.

manifest는 제외 매핑도 포함하고 Version은 LEFT JOIN한다. null-Version body_hash는 none, 정렬은 parent(NULLS FIRST)·position·unit이며 unit_id:body_hash:position 항목을 |로 연결한 SHA-256이다. 독립 재계산도 일치했다.

```text
f432f55f721befe68d425d8c3a49dc685a78b41436f0ff7cef76c8ecfa6e6581
```

작업 Snapshot의 draft, canonical/primary-working=true, current-release=false 지정은 유지했다.

## 시험·커밋·독립 검증

Supabase·PostgreSQL 스킬의 독립 재조회·짧은 트랜잭션·범위 제한 원칙을 적용했다. [PostgreSQL 15 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 읽었다고 보고하지 않는다.

1. 현재 쓰기 대상의 사용자 trigger와 함수 정의를 읽었다. 기존 Version 변경·잠긴 매핑 변경·잠금 해제를 차단하는 보호 함수들이며 관찰된 정의에 외부 호출은 없었다.
2. 이번 실제 ID·현재 원문·매핑·부모 계층·Reader 문서 해시·기존 승인 부재를 사전조건으로 둔 새 실행 SQL을 구성했다. 다른 Scene의 성공 SQL을 그대로 실행하지 않았다. lock_timeout 5초, statement_timeout 45초와 쓰기 테이블의 제한된 트랜잭션 잠금을 사용했다.
3. 승인 원문→추출 파일→계획→실제 SQL payload의 바이트·블록·수식 동일성 검증을 통과했다. 별도 에이전트의 로컬 SQL 검토도 통과했다.
4. 제한적 ROLLBACK 시험이 PASS였다. 그 뒤 별도 읽기에서 조회 시각을 제외한 전체 preflight와 scope가 동일하고 이번 신규 Version·체크포인트가 0개임을 확인했다.
5. 시험한 동일 SQL의 종결만 COMMIT으로 하여 실제 반영했다. 시험·COMMIT 오류는 없었다. 그 후 별도 읽기 전용 SQL로 재조회했다.
6. 로컬 사후 검증기 및 별도 에이전트의 저장 증적 검토가 PASS였다. 별도 에이전트가 원격 DB를 직접 다시 조회하거나 화면을 검수했다고 주장하지 않는다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
aggregatesVerified: true
```

검사 범위는 양쪽 전체 본문, 230개 실제 Version/Reader 연결, base_version_id·순서 있는 부모·relation_type, 포함/제외 매핑, 기존 대상 Version, checkpoint 매핑, 기존 Reader 전체 Scene이다. 같은 Reader 문서에서 대상 Scene을 계산상 이전 Scene으로 바꾸어 구한 해시가 사전 전체 문서 해시와 같았다. 이는 **계산만 수행한 것이며 실제 복원이 아니다**.

다른 Reader 문서·대상 밖 작업 매핑·다른 Snapshot 메타데이터·content_units·scene_matrices 해시도 보존됐다. 대상 Scene 매핑의 publication 외 metadata와 필드도 대조했다. **기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 수행하지 않았다.** 명시된 checkpoint 추가·대상 publication·작업 집계 외의 변경을 승인하거나 전역 이력 무결성 PASS로 확대하지 않는다.

## localhost 기술 확인과 사용자 인계

[localhost — The Sealed Kilometer](http://localhost:3000/novel/quantum-vibration-novel/en#scene-e9c8ba2a)

브라우저 스킬의 확인 절차를 적용했다. agent-browser 실행 파일과 브라우저 연결 세션이 없어 기존 로그인 Google Chrome을 native CUA로 사용했다. 초기 접근성 정보가 비어 있어 연결을 재초기화했고 Reader를 새로고침한 뒤 영어 대상 경로를 열었다. 인증정보 복사·신규 로그인·토큰·권한 조작은 없었다.

실제 화면과 접근성 응답으로 확인한 항목:

- ACT 2 / Chapter 2와 사이드 메뉴·본문의 **[v1] Scene 1: The Sealed Kilometer**.
- 직전 마지막 문장 → Chapter 2 제목 → 새 Scene 제목 → 승인 첫 문장·06:43 도입부 경계.
- 수식 44·46번의 독립 렌더링: t_fiber=n_g L/c의 분수·아래첨자와 t_fiber≈4.8974 μs. 관찰 구간에 원시 $$는 노출되지 않았다.
- 08:10 문단은 접근성 응답에서 확인했다. 관찰한 본문 구간의 개별 문단 간격이 유지됐다.
- Chapter 카운터 **5,569단어**. 이는 이번 raw 토큰 2,847과 다음 Scene 2,722의 합이며 대상 승인 통계 2,836과 다르다.

이후 baseline 표제 위치를 확인하려던 중 **GoFullPage의 Screen capture in progress 팝업**이 활성화됐다. 페이지가 너무 커 **111개 이미지로 분할**하며 완료되지 않을 수 있다는 경고가 표시됐다. 활성화 경위는 확정하지 않았다. 진행 중인 캡처를 임의 취소하지 않고 추가 화면 조작을 중단했다.

따라서 **여섯 표제 전체, Trial 수치·FIELD ON 경계, 05:30·14:06, 마지막 노트·마지막 두 문장, 다음 The Phase Fold로 이어지는 화면 경계는 미확인**이다. 이 항목들의 저장 원문은 전체 DB 바이트 대조로 검증됐지만 화면 검수 완료로 대신 표시하지 않는다. 여섯 표제의 저장 위치 68·69·115·117·191·220과 두 수식의 정확한 원문은 로컬 검증기에서도 검사했다.

화면 캡처는 도구 응답에서 직접 관찰했으며 이번 작업이 별도 이미지 파일을 저장한 것은 아니다. 캡처 팝업 때문에 Chrome을 Scene 시작 위치에 두었다고 주장하지 않는다. 캡처가 끝난 뒤 기존 로그인 Chrome에서 위 링크를 열거나 ACT 2 → Chapter 2 → **[v1] Scene 1**로 이동해 정독할 수 있다. [v1]은 반영 표시이며 사용자 최종 수용 표시가 아니다.

공유 원격 Reader DB를 갱신했으므로 localhost 전용 저장이라고 부르지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 본문 교정·다른 Scene·제목·스키마·권한·RLS·credential·보안·Gateway·Recovery·Migration·Notion·Git·배포는 변경하지 않았다. 기존 로컬 변경을 보존하고 이번 보고 디렉터리에만 자료를 추가했다.

## 증적

- [실행 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [사전 조회 SQL](preflight.sql), [사전 원문·매핑](preflight.json), [계층·범위·trigger 조회](identity-scope.sql), [해당 증적](scope-preflight.json), [영어 Reader 연결 확인](reader-identity.json)
- [확정 계획](plan.json), [문맥 매핑 검토](mapping-review.json), [독립 검토 범위](independent-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json), [실제 COMMIT 결과](commit.json)
- [독립 조회 SQL](readback.sql), [재조회 결과](readback.json), [작업본 본문](db-working-readback.md), [Reader 본문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json), [화면 확인·한계](ui-check.json), [산출물 검사](artifact-checks.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 사용자 최종 정독은 대기다. 자동 복원·중복 반영·Scene 자동 잠금은 하지 않았다.
