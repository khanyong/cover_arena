# A2-CH3-SC2-RESTART-D1 — The Current-Sharing Boundary 반영 결과

## 후속 word_count 기술교정 C01 — 2026-09-12

**word_count 기술교정 완료 / 승인 본문 불변 / 대상 밖 기존 46 차이 별도 미해결 / localhost 기술 확인 PARTIAL / 사용자 최종 정독 대기**

후속 감사에서 확인된 활성 Version 142개의 `word_count` 오류를 별도 승인된 C01 범위로 실제 교정했다. 기존 본문·Version·원래 lineage는 변경하지 않고, 동일 본문·정확한 `word_count`의 새 calibration Version 142개를 만들어 작업본과 영어 Reader의 대응 연결만 교체했다. Snapshot `word_count`는 활성 Version 합에서 **200,000 → 201,892**로 재계산됐고, 작업본·Reader 승인 본문 SHA-256 `759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77`는 불변이다. 대상 밖 기존 7개 Version의 46 차이는 승인 범위 밖이라 유지했다.

교정 checkpoint는 `PRE_A2_CH3_SC2_RESTART_D1_WORDCOUNT_C01` / `0b8df80e-9bfb-4fdd-8e58-76e27f9c204e`다. ROLLBACK 시험·시험 후 무변경 확인·실제 COMMIT·독립 재조회가 모두 통과했다. localhost는 서버와 Chrome 입력 제한으로 여전히 PARTIAL이며 사용자 최종 정독은 대기다.

[C01 전체 수행결과 및 증적](../A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01/result.md)

아래 최초 반영 및 후속 집계 감사 기록은 삭제하거나 소급 변경하지 않는다.

## 후속 보완 집계 감사 — 2026-09-12

**집계 오류 확인 / 본문·Version 본문·Reader 원문·계보는 변경하지 않음 / 수정 승인 대기**

사용자의 보완 요청에 따라 기존 preflight, 실제 checkpoint, 커밋 후 readback과 새 읽기 전용 SQL만 사용해 Snapshot `word_count`를 분해했다. 승인 본문 재반영, `apply.sql` 재실행, 자동 복원 및 DB 쓰기는 수행하지 않았다. 아래 결과는 최초 실행·재시험·COMMIT·독립 재조회의 기존 기록을 대체하지 않고 집계 해석을 보완한다.

### 결론

2,505와 613의 차이 **1,892**는 기존 Scene의 과대계상이 아니라, 이번 실행에서 생성한 **신규 Version 147개의 `word_count`가 2,857 대신 965로 저장된 데서 발생**했다. 147개 중 142개가 올바른 공백 토큰 수와 다르고 5개만 우연히 같다. 재사용 Version 83개는 저장 합계와 실제 토큰이 모두 326으로 정확하다.

원인은 [실행 SQL](apply.sql)의 신규 Version 계산식에 출력된 `E'\s+'`이다. PostgreSQL escape string에서 이 값은 정규식 `\s+`가 아니라 문자열 `s+`로 평가됐다. 독립 원인 조회에서 신규 147개 Version의 저장값이 모두 이 잘못된 `s+` 분할 결과와 일치했다.

| 신규 D1 Version 원인 대조 | 값 |
|---|---:|
| 신규 Version 행 | 147 |
| 저장 `word_count` 합계 | 965 |
| 잘못된 `s+` 패턴 재계산 합계 | 965 |
| 올바른 공백 `\s+` 재계산 합계 | 2,857 |
| 잘못된 패턴과 저장값이 일치한 행 | 147 |
| 올바른 공백 수와 불일치한 행 | 142 |
| 누락 합계 | **1,892** |

본문 저장에는 이 정규식을 사용하지 않았으므로 승인 본문, 수식, 문단 경계와 양쪽 SHA-256은 영향을 받지 않았다.

### 사전·사후 값과 독립 재계산

| 계층 | 사전 checkpoint | 사후 current | 사전−사후 |
|---|---:|---:|---:|
| Snapshot 저장 `word_count` | 202,505 | 200,000 | 2,505 |
| 저장 Version `word_count` 독립 합계 | 202,505 | 200,000 | 2,505 |
| 포함 본문 전체의 올바른 공백 토큰 재계산 | 202,551 | 201,938 | 613 |
| 대상 Scene 저장 Version 기여분 | 3,796 | 1,291 | 2,505 |
| 대상 Scene 실제 공백 토큰 | 3,796 | 3,183 | 613 |
| 대상 밖 저장 Version 기여분 | 198,709 | 198,709 | 0 |
| 대상 밖 실제 공백 토큰 | 198,755 | 198,755 | 0 |

따라서 저장 집계 변화는 다음 식으로 정확히 재현된다.

```text
사전: 198,709(대상 밖 저장 기여) + 3,796(기존 대상) = 202,505
사후: 198,709(대상 밖 저장 기여) + 1,291(신규 대상 저장 기여) = 200,000
차이: 3,796 - 1,291 = 2,505
```

본문 자체의 조건부 비교는 다음과 같다.

```text
기존 대상 실제 토큰 - 신규 대상 실제 토큰
= 3,796 - 3,183
= 613

저장 감소량과 본문 감소량의 차이
= 2,505 - 613
= 1,892
```

사용자가 제시한 **201,892**는 현재 대상 Scene의 Version `word_count`만 올바른 공백 토큰으로 계산했다고 가정할 때의 값이다.

```text
198,709(현재 대상 밖 저장 기여) + 3,183(신규 대상 실제 토큰) = 201,892
```

이는 현재 저장값도, 이번 보완 요청에서 수정할 목표값도 아니다. 전체 포함 본문을 공백 토큰으로 다시 센 값은 **201,938**이다. 두 값의 차이 46은 이번 작업 전부터 대상 밖에 존재한 7개 Version 행의 저장 합계 8과 실제 토큰 54의 차이다. 7개 모두 `act-2/ch-2/sc-1` / The Architecture of Consensus에 있고 이번 작업에서 변경되지 않았다.

### 대상 Version 기여분

| 구분 | 집계 행 | 서로 다른 매핑 | 서로 다른 Version | 저장 기여 | 실제 토큰 | 저장−실제 | 불일치 행 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 사전 기존 활성 Version | 815 | 815 | 815 | 3,796 | 3,796 | 0 | 0 |
| 사후 재사용 Version | 83 | 83 | 83 | 326 | 326 | 0 | 0 |
| 사후 신규 D1 Version | 147 | 147 | 147 | 965 | 2,857 | **−1,892** | 142 |
| 사후 대상 합계 | 230 | 230 | 230 | 1,291 | 3,183 | **−1,892** | 142 |

### 포함·제외·null·JOIN 감사

Snapshot 저장식은 `revision_content_map`의 `is_included=true` 행을 `paragraph_versions`와 **INNER JOIN**하고 `sum(v.word_count)`를 계산한다. 동일 식과 올바른 본문 토큰 계산을 나란히 실행했다.

| 항목 | 사전 checkpoint | 사후 current |
|---|---:|---:|
| 전체 매핑 | 45,647 | 45,647 |
| 포함 매핑 | 34,459 | 33,874 |
| 제외 매핑 | 11,188 | 11,773 |
| 포함 + null Version ID | 98 | 98 |
| 포함 + non-null Version ID | 34,361 | 33,776 |
| 실제 INNER JOIN 행 | 34,361 | 33,776 |
| JOIN된 서로 다른 매핑 | 34,361 | 33,776 |
| JOIN된 서로 다른 Version | 34,361 | 33,776 |
| 누락된 Version 참조 | 0 | 0 |
| JOIN 중복 행 | 0 | 0 |
| 동일 Version 반복 JOIN 행 | 0 | 0 |
| JOIN 후 null `word_count` | 0 | 0 |

대상 Scene은 사전 815개 매핑이 모두 포함돼 815개가 JOIN됐다. 사후에는 같은 815개 매핑 중 230개만 포함되고 585개는 `is_included=false`로 보존돼 230개만 JOIN됐다. 대상 Scene에는 사전·사후 모두 null Version ID가 없다. 제외된 585개 행은 Version ID를 유지하지만 `is_included=false` 조건 때문에 집계에서 제외된다.

98개의 포함 null-Version 매핑은 모두 대상 밖에 있으며 INNER JOIN에서 제외된다. 이 수는 전후 동일하다. non-null Version ID인데 Version 행이 없는 누락, JOIN 중복, 반복 Version JOIN, null `word_count`는 모두 0개다. 따라서 1,892는 JOIN 중복·누락이나 null 처리에서 생긴 값이 아니다.

대상 밖은 전후 **33,644개 포함 매핑, 33,546개 JOIN 행, 98개 포함 null-Version 매핑**으로 동일하다. 저장 기여 198,709와 실제 토큰 198,755도 전후 불변이다.

기존 보고의 `aggregatesVerified: true`는 “Snapshot 저장값이 저장된 Version `word_count` 합계와 같다”는 구조적 검증이었다. 이번 감사 결과, 그것은 각 Version의 `word_count`가 실제 본문 토큰과 일치한다는 의미로 확대할 수 없다. 원보고서의 “독립 재계산과 저장값 일치”도 이 제한된 의미로 정정한다.

### 실제 영향과 수정안

확인된 영향은 다음과 같다.

- 승인 본문·수식·문단·작업본 및 Reader SHA-256: 영향 없음.
- 신규 147개 Version의 본문·body_hash·base_version_id·lineage: 영향 없음.
- 신규 147개 Version의 `word_count`: 142개 행에서 오류, 총 1,892 부족.
- 작업 Snapshot `word_count`: 저장 Version 합계로는 200,000이 맞지만, 이번 D1의 올바른 공백 토큰을 적용한 조건부 값보다 1,892 부족.
- manifest: `unit_id:body_hash:position` 기반이어서 `word_count` 오류의 영향 없음.
- 대상 밖 기존 7개 행의 별도 46 부족: 이번 반영 전부터 존재했고 전후 불변.

이번 보완 요청은 수정 권한을 포함하지 않으므로 아무 값도 변경하지 않았다. 수정 승인이 별도로 주어지면 다음 순서가 안전하다.

1. 향후 생성기의 공백 계산을 escape 모호성이 없는 `[[:space:]]+`로 바꾸고, ROLLBACK 시험에서 각 신규 Version의 저장 `word_count`와 본문 재계산을 직접 대조한다.
2. 기존 `paragraph_versions`는 불변 trigger가 있으므로 이를 직접 UPDATE하거나 보호 trigger를 우회하지 않는다.
3. 이번 Scene의 잘못된 142개 Version에 대해 동일 본문·정확한 `word_count`를 가진 교정 Version을 새로 만들고, 사전 checkpoint를 추가한 뒤 현행 142개 매핑과 Reader `revisionVersionId`만 교정 Version으로 연결한다. 본문 바이트는 바꾸지 않는다.
4. 대상 Scene만 교정하면 예상 Snapshot 저장값은 **201,892**다. 대상 밖 7개 행의 46은 별도 감사·승인 범위로 분리한다.
5. 교정 전 ROLLBACK 시험, 교정 후 독립 재조회와 대상 밖 불변성 검증을 다시 수행한다.

Snapshot 숫자만 201,892로 직접 바꾸는 방법은 Version 합계와 불일치하고 다음 재계산에서 되돌아가므로 수정안으로 권고하지 않는다.

### localhost 보완 확인

`agent-browser` 실행 파일은 여전히 없고, 실행 환경의 `curl`은 localhost:3000에 연결되지 않았다. native CUA는 기존 Chrome Reader 창을 식별했지만 새로고침 입력이 다시 `noWindowsAvailable`로 실패했고 제어 가능한 브라우저 표면은 0개였다.

따라서 H02 제9.5절의 미확인 항목은 여전히 **PARTIAL**이다. [v1] 제목, 승인 첫·마지막 블록, 세 수식, 세 제어 계층 표제, GREEN/AMBER/RED와 CURRENT-SHARING BOUNDARY, 앞뒤 Scene 화면 경계는 이번에도 커밋 후 화면으로 확인하지 못했다. DB 바이트 검증 결과와 구분한다. 사용자 최종 정독·수용은 계속 대기다.

이번 보완 증적:

- [집계 감사 SQL](word-count-audit.sql), [집계 감사 결과](word-count-audit.json)
- [정규식 원인 확인 SQL](word-count-cause.sql), [정규식 원인 결과](word-count-cause.json)
- [대상 밖 7개 불일치 SQL](word-count-outside-mismatches.sql), [대상 밖 결과](word-count-outside-mismatches.json)
- [localhost 보완 확인](supplemental-ui-check.json)

보완 감사 SQL의 최초 실행은 CTE에 `change_note`를 투영하지 않아 읽기 전용 오류로 종료됐다. 열을 명시한 재조회가 성공했으며 두 실행 모두 DB 쓰기는 0건이다. Supabase changelog Markdown은 이번에도 content-type 제한으로 취득하지 못해 검토 완료로 기록하지 않는다.

## 최종 판정

**기술 반영 완료 / 사용자 localhost 최종 검수 대기**

수행 유형은 **실제 신규 반영**이다. 사용자의 명시적 최종 승인·사이트 반영 지시를 [authorization.md](authorization.md)에 기록했다. APPROVED H02의 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문만 변경 없이 Supabase 작업본과 기존 영어 Reader 원격 DB에 같은 트랜잭션으로 반영했다. 승인문·마커·제목·편집 해설은 본문에 넣지 않았다.

| 단계 | 실제 결과 |
|---|---|
| B1_v1.1_STRUCT_DRAFT | 반영 완료 |
| localhost가 사용하는 기존 영어 Reader DB | 반영 완료 |
| 커밋 후 별도 읽기 전용 재조회 | 양쪽 전체 본문이 승인본과 바이트 단위 일치 |
| 기존본·Version 연결·대상 밖 불변성·집계 | 검토 범위 내 PASS |
| localhost 기술 확인 | **PARTIAL** — 기존 Chrome에서 Reader와 대상 메뉴는 확인했으나, 화면 입력과 localhost 연결 제한으로 커밋 후 본문 화면은 미확인 |
| 사용자 최종 정독 | 대기 |
| Git·배포·스키마·권한·인증·애플리케이션 변경 | 수행하지 않음 |

DB 저장과 독립 검증은 완료됐다. 화면 도구 제한을 이유로 정확히 저장된 원고를 복원하거나 중복 적용하지 않았다.

## 승인 원문과 실제 대상

| 항목 | 확인값 |
|---|---|
| Supabase 프로젝트 | khanyong_projects / iklsghevdtqqkjuaympc |
| 작품 content project ID | 707e3ae1-0817-467a-bb42-5401c646151e |
| 구간 | ACT 2: THE IMPOSSIBLE INVESTMENT |
| Act ID | 97ada920-0018-5af7-8b60-c0228f0c7ff4 |
| Chapter | Chapter 3: Math vs Metal |
| Chapter ID | 793afd2f-abf2-5f36-94b3-ccc52bff9edd |
| Scene | Scene 2: The Current-Sharing Boundary |
| 관계형 Scene ID | f69327d2-29d5-5118-aa1a-32ceac117618 |
| 관계형 경로 | act-5/ch-3/sc-2 |
| 작업 Snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 / B1_v1.1_STRUCT_DRAFT |
| Reader document | quantum-vibration-novel-en-act-5 |
| Reader Scene / JSON 경로 | ec639075 / {chapters,2,scenes,1} |
| 승인 블록 | 230개 — 산문·대화·표시 227개, 독립 수식 3개 |
| 독립 수식 위치 | 22·86·137번 |
| 단어 수 | 3,163 — 수식 블록 전체 제외 |
| 전체 공백 토큰 | 3,183 |
| 본문 크기 | 21,404 bytes |
| 인코딩·경계 | UTF-8, BOM·CR 없음, LF LF 블록 구분, 끝 LF 1개 |

승인 본문·작업본 재조회·Reader 재조회 SHA-256은 모두 다음과 같다.

```text
759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77
```

첫 문장은 `Aris erased Ian's field map.`이다. 마지막 세 블록은 `The next question was heavier.` / `Literally.` / `First, they would measure what it took to hold the cylinder still.`이다. 첫·마지막 문장만으로 동일성을 대신하지 않고, 전체 230개 블록을 순서대로 LF LF로 연결하고 끝 LF 1개를 붙여 대조했다. 영문·수식·수치·따옴표·대시·공백·문단 경계를 정규화하지 않았다.

원본 H02와 [보존 사본](source-handoff.txt)은 각각 103,754 bytes이며 바이트 단위로 같다. 전체 전달 파일 SHA-256은 다음과 같고, 본문 전용 해시와 구분한다.

```text
427bbdc62ab6aee6a13408957f9c29db955d6711269b48876d21a89793911d83
```

실제 제목·부모 계층·ID·현재 본문·Reader 배열 위치로 대상을 식별했다. 같은 Reader Scene ID가 기본 언어 문서에도 있으므로 ID 하나만으로 쓰지 않고 영어 문서 `quantum-vibration-novel-en-act-5`와 JSON 경로를 함께 사전조건으로 사용했다.

직전 Scene은 Test Fourteen(Reader `f7cf08b2`)이며 전체 본문 해시는 H02 기준 `2b1f154f45127a8d68b15ec56929e4046185a64046228f2957ef0dc4e0a9e1b1`, 마지막 문장은 `The conductor had not.`이다. 직후 Scene은 Test Forty-Two(Reader `7b33b295`)이며 첫 문장은 `The tungsten cylinder weighed 19.61 kilonewtons.`이다. 앞뒤 Scene과 제목은 변경하지 않았다.

## 사전 상태와 기존본 보존

아래 시각은 모두 **2026-09-12 KST**다. 트랜잭션 시작 기록은 정확한 커밋 완료 시각과 구분한다.

| 관찰·실행 | 시각 |
|---|---|
| 최초 실제 대상 식별 | 20:18:19.909289 |
| 전체 원문·매핑 사전 조회 | 20:20:24.097892 |
| 계층·경계·범위·trigger 조회 | 20:20:50.221717 |
| 성공한 ROLLBACK 시험 시작 | 20:28:00.878161 |
| 시험 후 독립 무변경 재조회 | 20:29:33.759262 |
| 실제 COMMIT 트랜잭션 시작 | **20:30:12.358334** |
| 커밋 후 독립 재조회 | **20:31:31.824322** |
| 화면 도구 제한 최종 기록 | 20:36:47까지 |

반영 전 작업본과 영어 Reader는 **815개 논리 블록·26,694 bytes·3,796개 공백 토큰**으로 바이트 단위로 같았다. Reader의 기존 본문은 paragraph 레코드 1개의 content 안에 815개 논리 블록으로 저장돼 있었다. Canon 차이와 설명되지 않는 최신 원문 차이는 없었고, 이번 D1의 기존 Version·체크포인트·publication도 없었다.

양쪽 기존 본문 SHA-256:

```text
fa80face25b0acbbfeb5eb9b07d16b56ed55a73d42bec1548f9fab173dd2d6fe
```

작업본의 변경 전 전체 45,647개 매핑은 다음 audit checkpoint에 보존했다.

```text
Checkpoint: PRE_A2_CH3_SC2_RESTART_D1
ID: 4ca3882a-2d13-4232-b26f-e91014ae2a03
State: locked / Kind: audit / Mappings: 45,647
Canonical/current-release/primary-working: false
```

보존 매핑의 snapshot_id만 원래 작업본 ID로 바꾸어 계산한 해시가 사전 전체 매핑 해시 `88b7568ff453135d559853a7acd62df9`와 일치했다. 체크포인트에는 이전 word_count 202,505와 manifest도 보존했다. 이는 **작업본 매핑 보존본**이며 전체 DB·시스템·scene_matrices 백업이 아니다.

Reader의 기존 Scene 전체 JSON은 대상 Scene의 publicationHistory에 그대로 보존했다. 커밋 후 보존 Scene이 사전 Scene과 동일하고, 보존 항목의 checkpoint_id가 위 실제 커밋 체크포인트와 같음을 확인했다.

## 저장 변화와 Version·계보

| 항목 | 실제 결과 |
|---|---:|
| 기존 Version 재사용 | 83개 |
| 새 Version | 147개 — rewrite 48, merge 99 |
| 새 lineage | 514개 |
| 신규 content unit | 0개 |
| 포함 매핑 | 230개 |
| 제외 매핑 | 585개 — 삭제 없음 |
| 재사용·계보 부모 연결 없는 기존 단위 | 218개 |
| 작업본 전체 매핑 | 45,647개 유지 |
| 새 audit checkpoint / Reader 보존 항목 | 각 1개 |

230개 승인 블록과 기존 815개 블록의 문맥을 검토했다. `"Exactly."` 두 위치는 Test Fifteen 직후의 대화와 main field timing 확인 대화의 서로 다른 대응 위치를 각각 재사용했다. 07:12 field-map 제거, 네 미터 CICC sample, Tests Fifteen–Forty, 세 제어 계층, 18/38 microsecond 구분, nominal two-ton tungsten 도입과 마지막 notebook 경계를 확인했다.

[plan.json](plan.json)은 확정 계획이고 [prepare-plan.py](prepare-plan.py)는 초기 후보 산출기다. [mapping-review.json](mapping-review.json)에 검토 범위를 기록했다. 낮은 어휘 유사성의 연결은 저장 위치 대체 이력이며 문학적 직접 유래의 단정이 아니다. 모든 Unit과 부모 Version은 대상 Scene 안에 있다.

제외 매핑은 `is_included=false`, `position=100000+기존 position`으로 보존했고 기존 Version과 나머지 필드를 유지했다. 기존 Version·lineage·잠긴 매핑은 수정·삭제하지 않았다. 새 보존 체크포인트만 잠갔으며 현행 Scene과 작업 Snapshot은 자동 잠그지 않았다.

작업 Snapshot word_count는 **202,505 → 200,000**으로 갱신됐다. manifest는 제외 매핑까지 포함하고 Version을 LEFT JOIN하며, null-Version의 body_hash는 `none`으로 표시한다. parent(NULLS FIRST)·position·unit 순서의 `unit_id:body_hash:position` 항목을 `|`로 연결한 SHA-256은 다음과 같다.

```text
d86d8410a720a3d275aae469f256998e34a308f390d2c388ba8f2c89a1e0de4f
```

독립 재계산과 저장값이 일치했다. 작업 Snapshot의 draft, canonical/primary-working=true, current-release=false 지정은 유지했다.

## 시험·커밋·독립 검증

Supabase·PostgreSQL 절차의 독립 재조회, 제한된 잠금, 짧은 트랜잭션 원칙을 적용했다. Supabase changelog Markdown은 도구의 content-type 제한으로 취득하지 못했으며 검토 완료로 기록하지 않는다.

1. 실제 대상·현재 원문·전체 Reader 문서·매핑·이전 적용 부재와 쓰기 대상의 사용자 trigger·함수 정의를 읽었다. 관찰된 함수는 기존 Version 변경, 잠긴 매핑 변경, Snapshot 잠금 해제를 차단하는 내부 보호 함수이며 외부 호출은 없었다.
2. 승인 원문→추출 파일→계획→실제 SQL payload의 바이트·블록·수식 동일성 검증이 PASS했다.
3. 첫 ROLLBACK 호출은 도구 출력 한도로 1,221,123-byte SQL 중간이 잘려 전송되면서 첫 JSON 캐스팅에서 실패했다. 쓰기문에 도달하기 전 트랜잭션이 중단됐고 DB 변경은 없었다. SQL을 손대지 않고 전 바이트를 안전하게 전송한 재시험이 PASS했다.
4. 시험 후 별도 읽기에서 작업본·Reader 기존 원문, 45,647개 매핑, Snapshot 집계, 다른 Reader 문서가 모두 사전값과 같고 신규 Version·체크포인트가 0개임을 확인했다.
5. 시험본과 종결문만 다른 동일 SQL을 한 번 COMMIT했다. 성공한 시험과 실제 COMMIT에는 DB 오류가 없었다.
6. 커밋 후 별도 읽기 전용 SQL과 로컬 검증기로 양쪽 전체 원문, 보존본, Version 연결, 대상 밖 범위와 집계를 검사했다.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
aggregatesVerified: true
```

Reader 문서에서 대상 Scene을 publicationHistory의 이전 Scene으로 계산상 되돌려 구한 문서 MD5가 사전값 `13222b6159335647bface9aaedbe648a`와 같았다. 이는 검증 계산이며 실제 복원이 아니다. 다른 Reader 문서, 대상 밖 작업 매핑, content_units, 다른 Snapshot, scene_matrices 해시도 사전값과 같았다.

검사 범위는 양쪽 전체 본문, 230개 실제 Version/Reader 연결, base_version_id·순서 있는 부모·relation_type, 포함·제외 매핑, 기존 815개 Version, audit checkpoint 전체 매핑, 기존 Reader Scene 전체 JSON이다. 기존 lineage 전체와 모든 잠긴 Snapshot 매핑의 전역 해시 감사는 별도로 수행하지 않았으며 이를 전역 이력 무결성 PASS로 확대하지 않는다.

## localhost 기술 확인과 사용자 인계

[localhost — The Current-Sharing Boundary](http://localhost:3000/novel/quantum-vibration-novel/en#scene-ec639075)

브라우저 절차를 적용했으나 `agent-browser` 실행 파일이 없었다. native CUA로 기존 Google Chrome을 읽어 Reader 애플리케이션, ACT 2 / Chapter 3 메뉴와 대상 Scene 메뉴가 존재하는 것은 확인했다. 그러나 기존 창의 새로고침·클릭 입력이 `noWindowsAvailable`로 실패했고, 제어 가능한 Chrome/IAB 브라우저 표면도 제공되지 않았다. 실행 환경의 읽기 전용 `curl`은 localhost:3000에 연결되지 않았다.

따라서 다음 항목은 **커밋 후 화면에서 미확인**이다.

- 새로고침된 **[v1] Scene 2: The Current-Sharing Boundary** 제목과 승인 첫·마지막 블록
- 22·86·137번 독립 수식 렌더링과 원시 `$$` 미노출
- SUPERVISORY REQUEST / LOCAL PHASE CONTROL / LOCAL PROTECTION ENVELOPE
- GREEN / AMBER / RED 표시 블록과 CURRENT-SHARING BOUNDARY
- 직전 Test Fourteen 및 다음 Test Forty-Two와의 화면 경계

이 항목들의 저장 원문·순서·문단 경계는 독립 DB 바이트 대조와 로컬 검증기로 확인됐다. 화면 확인으로 대신 표시하지 않는다. localhost 서버와 Chrome 제어가 가능해진 뒤 위 링크에서 ACT 2 → Chapter 3 → Scene 2를 새로고침해 정독할 수 있다. [v1]은 반영 표시이며 사용자 최종 수용 표시는 아니다.

공유 원격 영어 Reader DB를 갱신했으므로 localhost 전용 저장이라고 부르지 않는다. 외부 로그인·비로그인 화면·캐시·다른 API 경로는 검증하지 않았다. 제목·다른 Scene·기존 잠긴 이력·스키마·권한·RLS·인증정보·보안·Gateway·Recovery·Migration·Notion·Git·배포는 변경하지 않았다.

## 증적

- [실행 지시](authorization.md), [H02 사본](source-handoff.txt), [승인 본문](approved.md)
- [사전 조회 SQL](preflight.sql), [사전 원문·매핑](preflight.json), [계층·경계·범위·trigger 조회](identity-scope.sql), [해당 증적](scope-preflight.json)
- [확정 계획](plan.json), [문맥 검토](mapping-review.json)
- [실행 SQL — 재실행 금지](apply.sql), [ROLLBACK 시험](trial.json), [시험 후 무변경 조회 SQL](rollback-check.sql), [시험 후 결과](rollback-check.json), [COMMIT 결과](commit.json)
- [독립 재조회 SQL](readback.sql), [독립 재조회 결과](readback.json), [작업본 원문](db-working-readback.md), [Reader 원문](db-reader-readback.md)
- [사전 검증](local-verification-precommit.json), [읽기 전용 검증기](verify-local.cjs), [사후 PASS](local-verification.json), [화면 확인·한계](ui-check.json), [산출물 검사](artifact-checks.json)

**apply.sql은 이미 성공한 실행의 증적이므로 재실행하지 않는다.** 자동 복원·중복 반영·현행 Scene 자동 잠금은 하지 않았다. 최종 상태는 사용자 localhost 최종 검수 대기다.
