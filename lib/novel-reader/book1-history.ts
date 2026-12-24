export interface HistoryMetric {
  value: { ko: string; en: string };
  label: { ko: string; en: string };
  note: { ko: string; en: string };
}

export interface GrowthPoint {
  rev: number;
  date: string;
  scenes: number;
  note: { ko: string; en: string };
}

export interface TopSceneStat {
  id: string;
  title: { ko: string; en: string };
  releases: number;
}

export interface HistoryPhase {
  id: string;
  period: string;
  badge: string;
  title: { ko: string; en: string };
  summary: { ko: string; en: string };
  bullets: Array<{ ko: string; en: string }>;
}

export const HISTORY_SNAPSHOT_DATE = '2026-12-24';
export const HISTORY_REVISION = 116;

export const HISTORY_METRICS: HistoryMetric[] = [
  {
    value: { ko: '약 5개월', en: '~5 mo' },
    label: { ko: '총 집필·개정 기간', en: 'Active Span' },
    note: { ko: '2026-07-24 ~ 2026-12-24 (153일)', en: 'Jul 24 – Dec 24, 2026 (153d)' },
  },
  {
    value: { ko: '116회', en: '116' },
    label: { ko: '공식 리비전 커밋', en: 'Store Revisions' },
    note: { ko: 'ros-reader-store rev 001–116', en: 'ros-reader-store rev 001–116' },
  },
  {
    value: { ko: '68장면', en: '68' },
    label: { ko: '최종 장면 수', en: 'Final Scenes' },
    note: { ko: '7,273문단 · 209,641 영문 단어 (rev 116)', en: '7,273 paras · 209,641 EN words (rev 116)' },
  },
  {
    value: { ko: '18회+', en: '18+' },
    label: { ko: '대규모 구조 개편', en: 'Major Overhauls' },
    note: { ko: '초고·기준본·9단계 확장·비평 4차·문체·정합 교정', en: 'Scripts, baselines, 9 expansions, 4 reviews, prose & audit' },
  },
  {
    value: { ko: '3,592개', en: '3,592' },
    label: { ko: '불변 씬 스냅샷', en: 'Release Blobs' },
    note: { ko: 'releases/*.json (rev 116까지 누적)', en: 'Cumulative blobs through rev 116' },
  },
  {
    value: { ko: '147회', en: '147' },
    label: { ko: 'Vercel 프로덕션 배포', en: 'Prod Deploys' },
    note: { ko: '고유 dpl_* 기준 (12-06 ~ 12-24 KST)', en: 'Unique dpl_* IDs (Dec 6–24 KST)' },
  },
  {
    value: { ko: '1,198 / 311', en: '1,198 / 311' },
    label: { ko: '편집 / 생성 호출', en: 'Edit / Write Calls' },
    note: { ko: '메인 세션 · 416턴 · 337개 파일 (배치 별도)', en: 'Main session · 416 turns · 337 files' },
  },
  {
    value: { ko: '110회', en: '110' },
    label: { ko: '소설·리더 Git 커밋', en: 'Git Commits' },
    note: { ko: '전체 373건 중 (플랫폼 직접 40건)', en: 'Of 373 total (40 direct platform)' },
  },
];

export const SCENE_GROWTH_SERIES: GrowthPoint[] = [
  { rev: 1, date: '11-22', scenes: 23, note: { ko: '독자 저장소 공식 출범', en: 'Store baseline launched' } },
  { rev: 2, date: '12-10', scenes: 52, note: { ko: '전권 52장면 통합', en: 'Full 52-scene consolidation' } },
  { rev: 15, date: '12-11', scenes: 55, note: { ko: '제0막 교차 5-1, 5-2, 6-1', en: 'Act 0 continuum 5-1, 5-2, 6-1' } },
  { rev: 17, date: '12-11', scenes: 58, note: { ko: '제0막 교차 6-2, 7-1, 7-2', en: 'Act 0 continuum 6-2, 7-1, 7-2' } },
  { rev: 25, date: '12-12', scenes: 59, note: { ko: '2막 1-3 「41개월의 해자」', en: 'A2 1-3 Forty-One-Month Moat' } },
  { rev: 26, date: '12-12', scenes: 62, note: { ko: '0막 6-3/7-3 · 1막 3-4', en: 'A0 6-3/7-3 & A1 3-4 added' } },
  { rev: 47, date: '12-15', scenes: 64, note: { ko: '2막 2-3 · 2막 4-4 추가', en: 'A2 2-3 & A2 4-4 added' } },
  { rev: 50, date: '12-15', scenes: 65, note: { ko: '2막 4-5 (무기화·자본배분) 추가', en: 'A2 4-5 added' } },
  { rev: 57, date: '12-15', scenes: 67, note: { ko: '2막 5장·3막 1-3/2-3 재편', en: 'A2 Ch5 & A3 1-3/2-3 restructured' } },
  { rev: 58, date: '12-15', scenes: 68, note: { ko: '3막 1-4 「소환의 범위」 확정', en: 'A3 1-4 Scope of Summons' } },
  { rev: 103, date: '12-20', scenes: 68, note: { ko: '정밀 조율 완료 · 연대기 신설', en: 'Final polish & timeline live' } },
  { rev: 112, date: '12-21', scenes: 68, note: { ko: '외부 비평 4차 · 연표·증거 동결', en: '4-round critic pass & freeze' } },
  { rev: 113, date: '12-23', scenes: 68, note: { ko: '전 68장면 영·한 스타카토 호흡 복원', en: '68-scene EN/KO staccato-breathing pass' } },
  { rev: 114, date: '12-23', scenes: 68, note: { ko: '검증 보고서 반영 · 26장면 국소 교정 동결', en: 'Audit fixes & cadence pass (26 scenes)' } },
  { rev: 115, date: '12-23', scenes: 68, note: { ko: '2막 영문 미세 2곳(비교 대상·주어) 최종 정돈', en: 'Act 2 EN micro-polish (2 sentences)' } },
  { rev: 116, date: '12-24', scenes: 68, note: { ko: '전수 기계 교열 · A1 4-1 영문 잉여 따옴표 1자 보정 · PDF/EPUB/합본 갱신', en: 'Full proofread · A1 4-1 stray quote fix · PDF/EPUB/bundles rebuilt' } },
];

export const TOP_REVISED_SCENES: TopSceneStat[] = [
  { id: 'A3-C04-S02', title: { ko: '위임', en: 'The Mandate' }, releases: 77 },
  { id: 'A4-C01-S01', title: { ko: '그들이 남겨 둔 기계', en: 'The Machine They Kept' }, releases: 70 },
  { id: 'A3-C04-S01', title: { ko: '모르겠습니다', en: 'I Do Not Know' }, releases: 70 },
  { id: 'A3-C03-S02', title: { ko: '180도', en: '180 Degrees' }, releases: 67 },
  { id: 'A3-C03-S01', title: { ko: '회전하는 연직', en: 'The Rotating Plumb' }, releases: 66 },
  { id: 'A3-C02-S02', title: { ko: '몽블랑', en: 'Mont Blanc' }, releases: 65 },
];

export const HISTORY_PHASES: HistoryPhase[] = [
  {
    id: 'phase-1',
    period: '2026-07-24 ~ 08-16',
    badge: 'PHASE 1',
    title: { ko: '초고 대수술과 타임라인 3차 재구축', en: 'Structural Overhauls & Timeline Rebuilds' },
    summary: {
      ko: '루트 개편 스크립트 32개로 플롯·시퀀스·에필로그를 여러 차례 전면 재조립하며 1권의 기본 골격을 잡은 시기.',
      en: 'Early scaffolding rebuilt repeatedly through 32 batch scripts shaping acts, timeline, climax, and epilogue.',
    },
    bullets: [
      { ko: 'modify_novel → update_act1~3_v40 → hybrid_v50 → masterpiece_v60 → ultimate_rebuild', en: 'modify_novel → act v40 → hybrid v50 → masterpiece v60 → ultimate_rebuild' },
      { ko: '타임라인 3연속 전면 개편 (rebuild_timeline → perfect → final)', en: 'Three sequential timeline rebuilds (base → perfect → final)' },
      { ko: '프롤로그·클라이맥스·에필로그 재작성 및 영·한 권별 상세화 스크립트 실행', en: 'Prologue, climax & epilogue rewrites plus EN/KO volume detailing' },
    ],
  },
  {
    id: 'phase-2',
    period: '2026-08-19 ~ 11-22',
    badge: 'PHASE 2',
    title: { ko: '영한 기준본 잠금 및 리뷰 플랫폼 구축', en: 'Bilingual Baselines & Review Platform' },
    summary: {
      ko: '출판 독자 시점 리뷰 기준을 확정하고, 260개 작업 폴더·131건의 감사 기록으로 문체와 번역 정밀도를 관리한 시기.',
      en: 'Locked reader-experience standards, establishing 260 workspace folders and 131 audit reports.',
    },
    bullets: [
      { ko: '노션 기준 보관본: 0819 · 0820 · 0821 → 09-08(PRO·A0) → 10-23(1차 완성본)', en: 'Notion snapshots: 0819–0821 → Sep 8 (PRO·A0) → Oct 23 (1st complete)' },
      { ko: '10-24 출판 독자 기준 수립 · 11-01~11-17 문체·대화 개정 작업실 운영', en: 'Oct 24 reader standard · Nov 1–17 voice & dialogue revision studio' },
      { ko: '11-22 ros-reader-store rev 001 (23장면) 공식 출발', en: 'Nov 22 launch of ros-reader-store rev 001 (23 scenes)' },
    ],
  },
  {
    id: 'phase-3',
    period: '2026-12-10 ~ 12-15',
    badge: 'PHASE 3',
    title: { ko: '전 68장면 대확장 (rev 002 → 058)', en: 'Full 68-Scene Expansion (rev 002 → 058)' },
    summary: {
      ko: '제0막 교차 서사, 아틀라스 사내 역학·특허·41개월 해자, 국방부 무기화 복선, 20일 합동조사가 본문에 전면 결합된 시기.',
      en: 'Interleaved Act 0 continuum, Atlas moat/finance tracks, Pentagon foreshadowing, and the 20-day inquiry locked in.',
    },
    bullets: [
      { ko: '12-10 rev 002: 23 → 52장면 통합', en: 'Dec 10 rev 002: consolidated 23 → 52 scenes' },
      { ko: '12-11~12-12 rev 015–026: 52 → 55 → 58 → 59 → 62장면 (0막 교차·41개월 해자)', en: 'Dec 11–12 rev 015–026: 52 → 62 scenes (Act 0 continuum & 41-mo moat)' },
      { ko: '12-15 rev 047–058: 62 → 64 → 65 → 67 → 68장면 확정', en: 'Dec 15 rev 047–058: finalized 68-scene structure' },
    ],
  },
  {
    id: 'phase-4',
    period: '2026-12-16 ~ 12-20',
    badge: 'PHASE 4',
    title: { ko: '정밀 조율·인과 분리·연대기 완성 (rev 059 → 103)', en: 'Fine Calibration, Timeline & Polish (rev 059 → 103)' },
    summary: {
      ko: '45회의 집중 개정으로 캐릭터·시간선·정보 격리·1권↔2권 경계를 칼같이 다듬고 부록 연대기와 합본을 완성한 시기.',
      en: '45 precision revisions locking character arcs, timelines, secrecy discipline, and Book I→II boundaries.',
    },
    bullets: [
      { ko: '강도윤·시온그룹·잠실 Z타워·강도식 서사 신설 및 2·3·4막 연계', en: 'Kang Do-yoon, Zion Group, Jamsil Z Tower & Do-sik arc integrated' },
      { ko: '모자이크 이론·정보 격리·무기화 규율 점검, 4막 18개월·CEST 통일(57쌍)', en: 'Mosaic secrecy discipline & Act 4 18-mo / CEST alignment (57 pairs)' },
      { ko: '1권↔2권 양자–우주 인과 분리(10씬 42곳), 「우연의 계산법」 개명, GFM ~ 버그 제거', en: 'Book I/II causality split (42 edits), title update & tilde bug fixes' },
      { ko: '시온그룹 NGC 입찰 부속서(rev 99), 회상 3문단(rev 102), 4막 명분·복선(rev 103), 연대기 신설', en: 'Zion bid annex (rev 99), flashback ending (rev 102), Act 4 gate (rev 103) & timeline' },
    ],
  },
  {
    id: 'phase-5',
    period: '2026-12-20 ~ 12-21',
    badge: 'PHASE 5',
    title: { ko: '외부 비평 4차 반영 및 최종 동결 (rev 104 → 112)', en: '4-Round Critical Review & Freeze (rev 104 → 112)' },
    summary: {
      ko: '9회의 집중 개정(rev 104–112)으로 외부 비평가의 4차 검증 지적·장기 연표·증거 입증 범위를 전권 동기화하고 동결 준비를 마친 시기.',
      en: '9 surgical revisions aligning evidence boundaries, legal/patent rules, character voices, and long-term chronology for Book I freeze.',
    },
    bullets: [
      { ko: 'rev 104–107: 사실·단위 오류 교정, 「열두 장의 청구서」 옵션 게이트 정합, 인물 말투 차별화', en: 'rev 104–107: factual fixes, Twelve Invoices option gate & voice differentiation' },
      { ko: 'rev 108–109: 2·3차 비평 반영(사라 감사 기록, 일본 1년 예외, PCT 12/30개월, Keene 통일)', en: 'rev 108–109: audit attribution, Japan 1-yr grace, PCT 12/30 mo & Keene unification' },
      { ko: 'rev 110–112: 4차 비평·최종 연표 동결(11년·7년·25세·29세·약 6년·14년+ 전수 정리, LOG-sp-36H 일치)', en: 'rev 110–112: full chronology sync (11/7/25/29/~6/14+ yrs) & LOG-sp-36H scope lock' },
      { ko: '동결 기준본: 68장면 · 7,273문단 · 207,947단어 · 수식 106개 · Equation note 57개', en: 'Freeze edition: 68 scenes · 7,273 paras · 207,947 words · 106 math · 57 eq notes' },
    ],
  },
  {
    id: 'phase-6',
    period: '2026-12-22 ~ 12-24',
    badge: 'PHASE 6',
    title: { ko: '영·한 문체 개편 및 최종 검증·교열 (rev 113 → 116)', en: 'Bilingual Prose Pass, Audit & Print Proofread (rev 113 → 116)' },
    summary: {
      ko: '전 68장면(136파일) 스타카토 호흡 복원(rev 113), 독립 검증 교정 26장면·65건(rev 114), 2막 영문 미세 정돈 2건(rev 115), 인쇄 직전 전수 기계 교열 및 A1 4-1 잉여 작은따옴표 1자 보정(rev 116)까지 마친 최종 정본.',
      en: 'Full 68-scene EN/KO staccato-breathing pass (rev 113), 65 surgical audit fixes across 26 scenes (rev 114), 2 Act 2 EN polish edits (rev 115), and final pre-print mechanical proofread fixing 1 stray quote in A1-C04-S01 (rev 116).',
    },
    bullets: [
      { ko: 'rev 113: EN em-dash 2,544 → 166 (-93.5%) · KO 1,289 → 141 (-89.1%) · 장문 96~98% 축소', en: 'rev 113: EN em-dashes 2,544 → 166 (-93.5%) · KO 1,289 → 141 (-89.1%) · long sentences cut 96–98%' },
      { ko: 'rev 114: EN 분할 오류 6건·F-HSTA 복원, 계수 지칭 불일치 EN 14·KO 4곳, KO 쉼표·시간대·시험 용어 교정', en: 'rev 114: 6 EN split fixes + F-HSTA restore, 14 EN / 4 KO count-label fixes, KO punctuation & timeframe fixes' },
      { ko: 'rev 114 문체·여운: 인접 종결 비유 분산, 메타 판정·중복 부사·냉기/침착함 반복 완화, EPI P122 완화(P133·P140–141 보존)', en: 'rev 114 cadence: varied closing motifs, trimmed meta-judgments/adverbs/coldness repeats, softened EPI P122 (kept P133 & P140–141)' },
      { ko: '무손실 검증: 문단 7,273/7,273 동결 · 수식 109/주석 60 바이트 일치 · 오타 6건 보정 · 합본/샘플/킨들 EPUB 3 갱신', en: 'Lossless: 7,273/7,273 paras · 109 math / 60 notes byte-exact · 6 typos fixed · EN/KO bundles, samples & Kindle EPUB 3 rebuilt' },
    ],
  },
];

export const BOOK2_LESSONS: Array<{ ko: string; en: string }> = [
  {
    ko: '1권의 ‘정직한 미확정’(원인 미상 · A-173 시간 우연성 · 시온그룹 입찰 부속서 누락 · 4막 시운전 직후 발현)이 2권 대반전의 가장 단단한 발판이므로 절대 미리 해소하지 않기.',
    en: 'Preserve Book I’s honest unknowns (unresolved cause, A-173 coincidence, dropped bid annex, post-commissioning onset) as launchpads for Book II reversals.',
  },
  {
    ko: '현실 논문 5부작(Physics 폴더: I_v08.4 · II_v09.3 · III_v06.2 · IV_v12 · V_v09)의 학술적 유보를 소설에서는 현실화·증폭해 사용하되, 노션 마스터 설계서(2.1절)의 격상 기준을 기준으로 일관성 유지.',
    en: 'Escalate the cautious concessions of Papers I–V (Drive Physics final PDFs, incl. IV_v12) into active physical laws in Books II–IV per the Notion master doc §2.1.',
  },
  {
    ko: '수정 시 반드시 한·영 1:1 문단 정합(7,273/7,273 기준)과 단일 ASCII ~ 취소선 금지, 시간대(CEST/UTC/KST) 및 상대 연도(T₀ = NGC-1) 검증을 매 배포마다 함께 수행.',
    en: 'Keep strict 1:1 KO/EN paragraph parity, zero bare single-tilde pairs, and consistent timezones (CEST/UTC/KST) and T₀-relative chronology on every release.',
  },
];
