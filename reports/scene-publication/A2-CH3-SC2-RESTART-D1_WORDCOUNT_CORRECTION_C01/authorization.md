# A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01 실행 승인

사용자는 2026-09-12 대화에서 「The Current-Sharing Boundary」의 확인된 word_count 오류에 대한 한정된 실제 DB 기술교정을 최종 승인하고 즉시 실행하도록 명시적으로 지시했다.

승인 범위는 첨부 `A2-CH3-SC2-RESTART-D1_WORDCOUNT_CORRECTION_C01_APPROVED.txt`와 사용자 메시지의 합집합이며, 핵심 범위는 다음과 같다.

- 기존 D1/H02 승인 본문은 변경하거나 재반영하지 않는다.
- 오류가 확인된 활성 Version 142개에 대해서만 동일 본문·동일 body_hash·정확한 word_count의 새 교정 Version을 생성한다.
- 현행 작업본 매핑 142개와 영어 Reader의 대응 `revisionVersionId` 142개만 새 Version으로 바꾼다.
- 기존 Version을 UPDATE/DELETE하지 않고, 정상 88개 연결·제외 585개 매핑·대상 밖 데이터는 유지한다.
- 교정 직전 상태를 새 audit checkpoint와 Reader 이력에 보존한다.
- 제한적 ROLLBACK 시험, 시험 후 독립 무변경 확인, 실제 COMMIT, 커밋 후 독립 재조회 순서를 따른다.
- Snapshot word_count는 활성 Version의 저장값 합계로 재계산하며 숫자 상수를 직접 기록하지 않는다.
- 대상 밖 기존 7개 Version의 46 차이는 교정하지 않는다.
- localhost는 가능한 범위만 읽기 전용 확인하고, 불가능한 항목은 PARTIAL로 남긴다.

원문·제목·다른 Scene·기존 잠긴 이력·스키마·보호 trigger·권한·인증정보·애플리케이션·공용 코드·Git·배포·Notion 변경은 승인되지 않았다.
