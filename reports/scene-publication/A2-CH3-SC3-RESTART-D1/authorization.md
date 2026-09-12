# A2-CH3-SC3-RESTART-D1 실행 지시

사용자는 2026-09-13 이 대화에서 「Test Forty-Two」의 `A2-CH3-SC3-RESTART-D1` 전체 영문을 최종 승인하고, 첨부 `A2-CH3-SC3-RESTART-D1_APPROVED_COPY_ALL.txt`의 APPROVED H02를 이번 작업 요구사항으로 채택하여 실제 DB 반영을 명시적으로 지시했다.

허용 범위는 Supabase의 `B1_v1.1_STRUCT_DRAFT` 작업본과 localhost가 사용하는 기존 영어 Reader 원격 DB의 ACT 2 / Chapter 3 — Math vs Metal / Scene 3 — Test Forty-Two에 독립 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 승인 영문 전체를 변경 없이 같은 트랜잭션으로 반영하고, 반영 직전 상태 보존, 제한적 ROLLBACK 시험, 시험 후 독립 무변경 확인, 실제 COMMIT, 커밋 후 독립 재조회, 개별 Version `word_count`·집계·대상 밖 불변성 검증 및 localhost 기술 확인을 수행하는 것이다.

제외 범위는 이전 C01과 과거 실행 SQL 재실행, 대상 밖 기존 7개 Version의 46 차이 교정, 제목·다른 Scene·기존 불변 Version/lineage·잠긴 이력·스키마·보호 trigger·권한·인증정보·애플리케이션·공용 코드·Git·배포·Notion 변경, 현행 Scene 자동 잠금이다.

