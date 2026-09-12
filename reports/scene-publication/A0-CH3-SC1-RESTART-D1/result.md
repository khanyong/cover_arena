# A0-CH3-SC1-RESTART-D1 반영 결과

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

사용자의 이번 명시적 실행 지시를 [authorization.md](authorization.md)에 기록했다. 전달서의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문 본문만 작업본과 기존 Reader 원격 DB에 반영했다. 승인문·마커·제목·편집 해설은 본문에 저장하지 않았다.

| 단계 | 결과 |
|---|---|
| 작업본 B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 Reader 원격 DB | 반영 완료 |
| 커밋 후 독립 재조회 | 양쪽 승인 본문과 바이트 단위 일치 |
| localhost 기술 화면 검수 | PARTIAL — 검증용 브라우저에 로그인 세션이 없어 /auth로 이동 |
| 사용자 최종 화면 검수 | 대기 |
| Git·배포·접근 권한 변경 | 수행하지 않음 |

실제 트랜잭션 시작 기록은 **2026-09-08 13:37:18.803419 KST**이며 정확한 커밋 완료 시각과 구분한다. 커밋 후 독립 조회는 **13:38:32.429097 KST**에 수행했다.

## 대상과 원문 동일성

| 항목 | 값 |
|---|---|
| 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 구간 | ACT 0: THE BROKEN VARIABLE |
| Chapter | Chapter 3: The Contradictions of the Ledger |
| Scene | Scene 1: The Thermal Timeline |
| 관계형 Scene | 897cef16-f551-501c-858d-4c74e5add72c |
| 관계형 경로 | act-3/ch-3/sc-1 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader 문서 | quantum-vibration-novel-en-act-3 |
| Reader Scene / 경로 | dd5e34a3 / {chapters,2,scenes,0} |
| 콘텐츠 블록 | 261개 |
| 공백 구분 단어 수 | 2,866개 |
| 본문 크기 | 18,150 bytes |
| 독립 수식 | 0개 |
| 인코딩·경계 | UTF-8, BOM 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 SHA-256:

```text
049eb40ff20319a1cb96abe3eeb39f5bc30d82cda5ca1da31ce2fbe79b53119b
```

문자·따옴표·시각·문서 표제·문단 경계를 정규화하지 않았다. 저장된 포함 블록을 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 승인 파일과 대조했다.

직전 Scene은 The Official Verdict이며 현행 D3 해시가 전달서 값과 일치했다. 다음 Scene은 The Inverted Logistics, 첫 문장은 `The second clock was not a clock.`으로 확인했다. 현재 Chapter 제목은 이미 올바른 값이었다. 제목과 앞뒤 Scene은 변경하지 않았다.

## 기존본 차이와 보존

반영 전 작업본과 Reader는 각각 687개 블록이었다. 설명되는 차이는 기존 위치 1·12·129·425의 네 Canon 정규화 블록뿐이었다. 실제 기존 Version의 `canon_normalization`, `CANON_DECISION_FAMILY_NAMES_001` 이력과 이전 Version을 조회하여 확인했다. 129번은 `Mrs. Yoo`와 `Ms. Jeon`의 역사적 차이다. 이를 이번 담당자의 교정으로 처리하지 않았다.

- 기존 작업본 SHA-256: `3785e874b7473b12a72e34bf538218b70f3e3d582a3eb6d6376596c6875a608b`
- 기존 Reader SHA-256: `4a9c152adbb72070745983fd0f5c318415be548e44b398b220130dc7e84808d0`

작업본은 정규화된 기존 상태로 체크포인트에, Reader는 역사적 표현을 포함한 전체 Scene JSON 그대로 publicationHistory에 각각 보존했다. PDF 추출 해시를 DB 기준값으로 쓰지 않았다.

| 버전관리 | 결과 |
|---|---:|
| 기존 Version 재사용 | 33개 |
| 새 Version | 228개 — rewrite 142, merge 86 |
| 새 lineage | 443개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 261개 |
| 제외 매핑 | 426개 — 삭제하지 않고 기존 Version 유지 |
| 재사용·부모 연결 없는 기존 단위 | 211개 |
| 작업본 전체 매핑 | 45,647개 유지 |

정확히 일치하는 재사용 후보는 기존 문맥 위치와 대조했다. 변경 블록의 연결은 저장 위치 교체·병합 이력이며 직접적인 문학적 유래를 단정하지 않는다. 어휘 유사성이 낮은 교체에도 해당 한계를 plan.json에 명시했다. 261개 승인 블록을 임의 재분할하거나 다른 Scene의 Unit을 사용하지 않았다.

```text
Checkpoint: PRE_A0_CH3_SC1_RESTART_D1
ID: ac03f2fd-8112-455a-a794-2111c383968f
State: locked / Kind: audit / Maps: 45647
Canonical/current-release/primary-working: false
```

이는 작업본 매핑 보존본이며 전체 시스템 백업이 아니다. 기존 잠긴 기준본·Version·lineage·content_units·scene_matrices는 유지했다. 작업 Snapshot 단어 수는 213,927 → 213,331로 갱신했고 manifest는 `f9f08f9761f2fddfe03d105eda421cae0bff7a1015a53b043ba17ee0c68fd28d`다. 기존 Snapshot 지정은 변경하지 않았다.

## 실행 및 검증

Supabase 스킬의 독립 재조회 원칙과 PostgreSQL 스킬의 짧은 트랜잭션·제한된 잠금 지침을 적용했다. [PostgreSQL 잠금 문서](https://www.postgresql.org/docs/15/explicit-locking.html)를 확인했다. Supabase changelog Markdown은 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 대상·전체 Reader 문서·작업 매핑·원문·기존 적용 여부를 사전조건으로 검사했다.
2. ROLLBACK 시험의 모든 불변조건이 통과했다.
3. 13:36:18.867558 KST의 별도 조회에서 전체 사전 기준값 유지와 해당 체크포인트·신규 Version 0개를 확인했다.
4. 같은 SQL을 COMMIT하고 독립 재조회했다. 시험과 실제 반영에서 DB 오류는 없었다.
5. 로컬 검증기의 사전·사후 검사 모두 PASS다. SQL payload와 승인 파일·계획의 의미적 동일성도 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

독립 재조회에서 전체 Reader 문서의 대상 Scene을 보존 이력의 이전 Scene으로 대체해 계산한 해시가 사전 문서 해시와 일치했다. 이는 계산만 수행한 것으로 실제 복원이 아니다. 같은 문서의 다른 Scene·제목과 다른 문서, 대상 밖 작업 매핑, 기존 Version이 그대로임을 확인했다. 체크포인트 추가와 대상 Scene 메타데이터·작업 Snapshot 집계 갱신은 명시된 변경이다.

로컬 SQL 준비 중 macOS sed 문법 차이로 생성이 한 차례 실패했으나 원격 실행 전에 발견했다. Node로 원래 템플릿을 읽어 재구성한 뒤 payload 동일성 검사와 ROLLBACK 시험을 통과한 SQL만 실행했다.

## localhost 확인과 인계

검증용 In-app Browser에서 localhost Reader를 열었으나 해당 세션에 로그인이 없어 `/auth`와 로그인 폼이 표시됐다. 따라서 본문의 첫/마지막 문장·서류 표제·초 단위 네 로그·KNOWN 노트·화면상 앞뒤 경계 확인은 **미완료(PARTIAL)**다. 기존 Chrome 인증을 복사하거나 새로운 로그인·토큰·접근 권한 조작은 하지 않았다. 임시 검증 탭은 닫았다.

사용자 확인 경로:

[localhost — The Thermal Timeline](http://localhost:3000/novel/quantum-vibration-novel/en#scene-dd5e34a3)

기존 로그인 브라우저에서 새로고침한 뒤 전체 정독 화면의 ACT 0 → Chapter 3 → Scene 1로 이동한다. 첫 문장은 `At 08:07 the morning after the funeral, Jeon Seo-yeon placed three documents side by side on the hotel conference table.`, 마지막 문장은 `Find another clock.`이다. 다음 Scene은 The Inverted Logistics다. 기존 배지 코드는 publication 메타데이터에 따라 [v1]을 표시하도록 되어 있으나 이번 화면에서 직접 확인하지는 못했다.

기존 원격 Reader가 갱신됐으므로 localhost에만 저장됐다고 주장하지 않는다. 외부 로그인 독자 화면은 검증하지 않았다. 사용자 확인 전까지 최종 검수 대기 상태를 유지한다. 자동 복원·중복 반영·Scene 자동 잠금은 하지 않는다.

이번에는 애플리케이션 코드·제목·다른 원고·스키마·권한·RLS·보안·Gateway·Migration·Notion·Git·배포를 변경하지 않았다. 이전 배지 코드와 다른 로컬 작업은 보존했다.

## 증적

- [승인 원본 사본](source-handoff.txt), [승인 본문](approved.md), [착수 지시](authorization.md)
- [사전 조회](preflight.sql), [사전 원문·매핑](preflight.json), [적용 계획과 Canon 차이](plan.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 미반영 확인](rollback-check.json)
- [독립 조회 SQL](readback.sql), [커밋·독립 재조회](db-readback.json)
- [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [읽기 전용 검증기](verify-local.cjs), [PASS 결과](local-verification.json)

apply.sql은 이미 성공한 실행의 증적이며 재실행하지 않는다.
