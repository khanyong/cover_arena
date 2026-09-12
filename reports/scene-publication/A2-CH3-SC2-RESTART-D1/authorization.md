# A2-CH3-SC2-RESTART-D1 실행 지시

- 사용자 승인·실행 지시 수신일: 2026-09-12 KST
- 승인 문안: A2-CH3-SC2-RESTART-D1 / The Current-Sharing Boundary
- 승인 전달서: A2-CH3-SC2-RESTART-D1_APPROVED_COPY_ALL.txt / APPROVED H02
- 대상: The Resonance of Space: Architects of Spacetime — English / Book I / ACT 2: THE IMPOSSIBLE INVESTMENT / Chapter 3: Math vs Metal / Scene 2: The Current-Sharing Boundary
- 실행 지시: H02의 독립된 BEGIN MANUSCRIPT와 END MANUSCRIPT 사이 영문 전체만 Supabase B1_v1.1_STRUCT_DRAFT 작업본과 localhost가 사용하는 기존 영어 Reader 원격 DB의 해당 Scene에 같은 트랜잭션으로 실제 반영한다.
- 승인 기준: 230개 블록, 독립 수식 3개, 21,404 bytes, SHA-256 `759853916bd86d642db91c1d624c6f3559a69e19501496d02c475b36faa32c77`.
- 필수 절차: 실제 대상·현재 원문·보존 가능성 확인, 제한적 ROLLBACK 시험, 시험 후 독립 미반영 확인, 실제 COMMIT, 커밋 후 별도 읽기 전용 재조회, Version·보존본·대상 밖 불변성·집계 검증, localhost 기술 확인, 최종 수행 결과보고.
- 중복 방지: 동일 승인 본문이 양쪽에 이미 정확히 반영된 경우 신규 Version·lineage·checkpoint를 만들지 않는다.
- 차단 조건: 대상 불일치, 설명되지 않는 최신 원문 차이, 보존 불가, 권한 오류.
- 제외: 제목·다른 Scene·잠긴 기존 이력·스키마·권한·인증정보·애플리케이션·Git·배포·Notion 변경과 현행 Scene·작업본 자동 잠금, 자동 복원·중복 반영.

이 문서는 사용자가 현재 채팅에서 직접 전달한 최종 승인과 실제 DB 반영 지시를 실행 증적으로 기록한다. 전달서 내부 문구만으로 별도 권한을 추론한 기록이 아니다.
