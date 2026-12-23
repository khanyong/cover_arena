export type ThreadId = 'ian' | 'geneva' | 'seoul' | 'zion' | 'denver' | 'disaster';

export interface ChronicleThread {
  id: ThreadId;
  color: string;
  label: { ko: string; en: string };
  short: { ko: string; en: string };
  description: { ko: string; en: string };
}

export interface ChronicleSceneRef {
  id: string;
  label: { ko: string; en: string };
}

export interface ChronicleEvent {
  id: string;
  order: number;
  timeLabel: { ko: string; en: string };
  subTime?: { ko: string; en: string };
  place: { ko: string; en: string };
  actBadge: string;
  title: { ko: string; en: string };
  summary: { ko: string; en: string };
  /** Active lanes carrying the story forward at this moment */
  activeThreads: ThreadId[];
  /** Threads physically converging in the same place and time (visual braid overlap!) */
  convergingThreads: ThreadId[];
  /** Optional subtle link (e.g. phone/video/document echo) drawn as dashed bridge */
  dashedThreads?: ThreadId[];
  /** Mark major physical convergence hubs where multiple storylines collide */
  convergenceHub?: boolean;
  /** Optional convergence label explaining the overlap */
  convergenceNote?: { ko: string; en: string };
  scenes: ChronicleSceneRef[];
}

export const CHRONICLE_THREADS: ChronicleThread[] = [
  {
    id: 'ian',
    color: '#2563eb',
    label: { ko: '이안 · 사라 / 이론·A-173', en: 'Ian · Sarah / Theory & A-173' },
    short: { ko: '이안', en: 'Ian' },
    description: {
      ko: '유이안의 공간 진동 이론, 코츠 천문대 A-173 관측, 사라 헤이스의 검증·제어 공학 축',
      en: 'Ian Yoo’s spatial vibration theory, Coats Observatory A-173, and Sarah Hayes’s verification track',
    },
  },
  {
    id: 'geneva',
    color: '#7c3aed',
    label: { ko: '제네바 · NGC / 스털링', en: 'Geneva · NGC / Sterling' },
    short: { ko: '제네바', en: 'Geneva' },
    description: {
      ko: 'NGC-알파 충돌기, 아서 스털링 소장, 유엔 팔레 데 나시옹 및 12노드 G-DCL 지하 공동',
      en: 'NGC-Alpha collider, Arthur Sterling, Palais des Nations, and the 12-node G-DCL cavern',
    },
  },
  {
    id: 'seoul',
    color: '#dc2626',
    label: { ko: '제0막 · 헬리오스 / 전서연', en: 'Act 0 · Helios / Seo-yeon' },
    short: { ko: '전서연', en: 'Seo-yeon' },
    description: {
      ko: '유지만의 하중 경고, 22:14 기록 모순, 전서연의 런던~델라웨어 연방법원 소송 추적선',
      en: 'Yoo Ji-man’s load-path warning, the 22:14 ledger mismatch, and Seo-yeon’s legal trail',
    },
  },
  {
    id: 'zion',
    color: '#d97706',
    label: { ko: '시온그룹 · 강도윤 / 강도식', en: 'Zion Group · Do-yoon / Do-sik' },
    short: { ko: '시온', en: 'Zion' },
    description: {
      ko: '12년 전 빈소 화환·조의금, 강도식 전무의 경영 라인, 잠실 Z타워 현장 총괄 강도윤',
      en: 'The funeral wreath, Kang Do-sik’s executive line, and Jamsil Z Tower engineer Kang Do-yoon',
    },
  },
  {
    id: 'denver',
    color: '#0d9488',
    label: { ko: '덴버 · 아틀라스 / 국방부', en: 'Denver · Atlas / Pentagon' },
    short: { ko: '덴버', en: 'Denver' },
    description: {
      ko: '마커스 밴스·크로스·바스, 41개월 열처리로 해자, 달그렌 0.09° 모자이크 추적 및 무기화 검토',
      en: 'Marcus Vance, Atlas Systems, the 41-month furnace moat, and Dahlgren’s 0.09° probe',
    },
  },
  {
    id: 'disaster',
    color: '#e11d48',
    label: { ko: '거시 이상 / 3대 재앙', en: 'Anomalies / Disasters' },
    short: { ko: '재앙', en: 'Events' },
    description: {
      ko: '챌린저 해연 융기, 아스테리아 702편 분할·실종, 잠실 Z타워 177.8° 회전, 제네바 화요일 폭풍',
      en: 'Challenger Deep uplift, Flight 702 split, Jamsil Z Tower rotation, and Geneva’s Tuesday storm',
    },
  },
];

export const CHRONICLE_EVENTS: ChronicleEvent[] = [
  {
    id: 'ev-helios',
    order: 1,
    timeLabel: { ko: 'T₀ − 8년 · 시월', en: 'T₀ − 8 yr · Oct' },
    subTime: { ko: '열두 해 전 (이안 17세)', en: '12 years prior to Act 3 (Ian, 17)' },
    place: { ko: '서울 · 헬리오스 타워', en: 'Seoul · Helios Tower' },
    actBadge: '0막',
    title: { ko: '헬리오스 붕괴와 시온그룹 화환', en: 'Helios Collapse & Zion Wreath' },
    summary: {
      ko: '유지만이 은빛 컴퍼스로 중심과 정직한 하중 경로를 가르친 직후 헬리오스가 붕괴한다. 테러 용의자 누명을 쓴 채 사망·강제 화장(22:14 유골함 인계)되자, 스승의 제자 강도윤이 형 강도식의 반대를 뚫고 ‘시온그룹’ 화환과 봉투를 빈소에 남긴다.',
      en: 'Soon after Yoo Ji-man teaches Ian about fixed centers and honest load paths, Helios collapses. Branded a suspect and rushed to cremation (urn handed over at 22:14), his former student Kang Do-yoon defies his brother Do-sik to place a Zion Group wreath and envelope at the hall.',
    },
    activeThreads: ['seoul', 'zion'],
    convergingThreads: ['seoul', 'zion'],
    convergenceHub: true,
    convergenceNote: {
      ko: '같은 시월, 같은 서울 빈소에서 제0막(전서연·유지만)과 시온그룹(강도윤·강도식) 축이 처음 겹침',
      en: 'Same October, same Seoul hall: Act 0 (Seo-yeon & Ji-man) and Zion Group (Do-yoon & Do-sik) intersect',
    },
    scenes: [
      { id: 'A0-C01-S01', label: { ko: '0막 1-1 은빛 컴퍼스', en: 'A0 1-1 The Silver Compass' } },
      { id: 'A0-C01-S02', label: { ko: '0막 1-2 붕괴', en: 'A0 1-2 The Collapse' } },
      { id: 'A0-C03-S02', label: { ko: '0막 3-2 뒤집힌 물류', en: 'A0 3-2 Inverted Logistics' } },
    ],
  },
  {
    id: 'ev-exile-ledger',
    order: 2,
    timeLabel: { ko: 'T₀ − 8년 · 출국 전후', en: 'T₀ − 8 yr · Departure' },
    subTime: { ko: '부산 · 런던 이주', en: 'Busan · Move to London' },
    place: { ko: '부산항 · 런던', en: 'Busan · London' },
    actBadge: '0막',
    title: { ko: '서해 바다장과 뒤집힌 장부 사본', en: 'Yellow Sea Scattering & Inverted Ledgers' },
    summary: {
      ko: '전산 완료(18:30)와 실제 인수(21:08)가 뒤집힌 장부 및 22:14 보험 배서 사본을 품은 전서연과 이안이 한국을 떠나 영국으로 이주한다.',
      en: 'Carrying copies of inverted cremation timestamps (18:30 vs. 21:08) and the 22:14 insurance endorsement, Seo-yeon and Ian leave Korea for Britain.',
    },
    activeThreads: ['seoul', 'zion'],
    convergingThreads: ['seoul'],
    scenes: [
      { id: 'A0-C04-S01', label: { ko: '0막 4-1 출발의 지평', en: 'A0 4-1 Horizon of Departure' } },
      { id: 'A0-C04-S02', label: { ko: '0막 4-2 절대적 경계', en: 'A0 4-2 The Absolute Boundary' } },
    ],
  },
  {
    id: 'ev-ngc1',
    order: 3,
    timeLabel: { ko: 'T₀ · 기준점', en: 'T₀ · Baseline' },
    subTime: { ko: '제네바 지하 4구역', en: 'Geneva Sector Four' },
    place: { ko: '제네바 · NGC-알파', en: 'Geneva · NGC-Alpha' },
    actBadge: 'PRO',
    title: { ko: 'NGC-1 과도 현상과 이안의 축출', en: 'NGC-1 Transient & Ian’s Exile' },
    summary: {
      ko: '100 TeV 시운전 중 4구역에서 모형 밖의 위상 공명이 폭주한다. 이안의 미검증 로컬 역위상 코드가 붕괴를 멈추지만, 48시간 만에 권한을 박탈당하고 스코틀랜드로 밀려난다. 훗날 2권에서 밝혀질 최초 발화점.',
      en: 'During a 100 TeV commissioning run, Sector Four hits an unmodeled resonance transient. Ian’s unverified local code arrests it, yet within 48 hours he is stripped of credentials and exiled to Scotland—later a pivotal suspect origin in Book II.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion'],
    convergingThreads: ['ian', 'geneva'],
    convergenceHub: true,
    convergenceNote: {
      ko: '제네바 NGC-알파 4구역에서 이안과 스털링의 노선이 정면 충돌',
      en: 'Ian and Sterling collide directly inside NGC-Alpha Sector Four',
    },
    scenes: [
      { id: 'PRO-C01-S01', label: { ko: 'PRO 합의의 건축', en: 'PRO Architecture of Consensus' } },
      { id: 'PRO-C02-S02', label: { ko: 'PRO 로컬 실행', en: 'PRO Local Execution' } },
      { id: 'PRO-C03-S02', label: { ko: 'PRO 유배와 기하학적 경계', en: 'PRO Exile & Geometric Boundary' } },
    ],
  },
  {
    id: 'ev-london-audit',
    order: 4,
    timeLabel: { ko: 'T₀ + 1~3년 · 교차 추적', en: 'T₀ + 1–3 yr · Parallel Trace' },
    subTime: { ko: '런던 ↔ 페이즐리 · 코츠', en: 'London ↔ Paisley · Coats' },
    place: { ko: '런던 · 스코틀랜드 코츠', en: 'London · Coats Observatory' },
    actBadge: '0막·1막',
    title: { ko: '두 번째 장부와 A-173 장기 탐색', en: 'Second Ledger & A-173 Search' },
    summary: {
      ko: '어머니 서연이 런던에서 헬리오스 재보험·임대 중계선 기록을 좁혀 가는 동안, 이안은 페이즐리와 코츠 천문대에서 자신의 공간 진동 이론을 검증하려 심우주 방향성 천체측정 자료를 뒤진다.',
      en: 'While Seo-yeon traces Helios reinsurance records and leased relay lines from London, Ian combs directional astrometry at Paisley and Coats Observatory to test his spatial vibration theory independently.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion'],
    convergingThreads: ['ian'],
    dashedThreads: ['seoul'],
    scenes: [
      { id: 'A1-C01-S01', label: { ko: '1막 1-1 고립의 계산법', en: 'A1 1-1 The Calculus of Isolation' } },
      { id: 'A0-C05-S01', label: { ko: '0막 5-1 두 번째 장부', en: 'A0 5-1 The Second Ledger' } },
      { id: 'A0-C05-S02', label: { ko: '0막 5-2 폐기되지 않은 번호', en: 'A0 5-2 The Number Left Active' } },
    ],
  },
  {
    id: 'ev-a173-match',
    order: 5,
    timeLabel: { ko: 'T₀ + 3.04년', en: 'T₀ + 3.04 yr' },
    subTime: { ko: '약 3광년 거리 시간 우연성', en: '~3 ly timing coincidence' },
    place: { ko: '코츠 ↔ 제네바 시계 대조', en: 'Coats ↔ Geneva Clock Audit' },
    actBadge: '1막',
    title: { ko: 'A-173 위상 불변량 일치 및 사라 합류', en: 'A-173 Invariant Match & Sarah Joins' },
    summary: {
      ko: '독립 검증을 맡은 사라 헤이스와 제네바 기준 시계 세 곳을 대조해, 3년여 전 NGC-1과 위상 불변량이 겹치는 A-173 신호를 확인한다. 스털링이 이 메모를 아틀라스 대표 마커스 밴스에게 전달한다.',
      en: 'Auditing three Geneva clock records with Sarah Hayes, Ian matches A-173’s residual invariant to NGC-1 three years earlier. Sterling forwards the memo to Atlas Systems CEO Marcus Vance.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'geneva'],
    dashedThreads: ['denver'],
    convergenceHub: true,
    convergenceNote: {
      ko: '이안·사라와 제네바 시계 기록(스털링)이 재결합하고, 덴버(아틀라스·밴스) 세로줄이 처음 분기·개입됨',
      en: 'Ian & Sarah reconnect to Geneva clock data (Sterling), pulling Denver / Atlas onto the board',
    },
    scenes: [
      { id: 'A1-C03-S02', label: { ko: '1막 3-2 두 번째 시계', en: 'A1 3-2 The Second Clock' } },
      { id: 'A1-C04-S01', label: { ko: '1막 4-1 위상 불변량 일치', en: 'A1 4-1 Phase-Invariant Match' } },
      { id: 'A1-C04-S02', label: { ko: '1막 4-2 우연의 계산법', en: 'A1 4-2 Calculus of Coincidence' } },
      { id: 'A1-C04-S03', label: { ko: '1막 4-3 인과의 한계', en: 'A1 4-3 Limits of Causality' } },
    ],
  },
  {
    id: 'ev-denver-moat',
    order: 6,
    timeLabel: { ko: 'T₀ + 3년 말 ~ 4년 초', en: 'T₀ + late yr 3 – early yr 4' },
    subTime: { ko: '덴버 6동 · 41개월 해자', en: 'Denver Building Six' },
    place: { ko: '콜로라도 · 덴버 이스트 레인지', en: 'Denver · East Range' },
    actBadge: '2막·0막',
    title: { ko: '아틀라스 41개월 해자와 1km 광섬유', en: '41-Month Moat & Sealed 1 km Fiber' },
    summary: {
      ko: '이안과 사라가 덴버 6동에 합류해 반증 관문을 세우는 동안, 아틀라스 경영진(크로스·바스)은 3개 대륙 Nb₃Sn 열처리로와 PCT 특허를 선점하고 시온그룹(강도식)을 아시아 창구 후보로 엮는다. 밀봉 광섬유에서 60ps 앞당김이 검출된다.',
      en: 'As Ian and Sarah set falsification gates in Denver, Atlas executives lock down 41 months of Nb₃Sn furnace capacity and PCT filings, linking Kang Do-sik’s Zion Group line as an Asian anchor. A sealed 1 km fiber shows a 60 ps phase advance.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'denver'],
    dashedThreads: ['zion', 'seoul'],
    convergenceHub: true,
    convergenceNote: {
      ko: '이안·사라가 덴버 아틀라스 연구소로 물리적 합류(시온그룹 강도식 라인·서울 임대 회선과 간접 연결)',
      en: 'Ian & Sarah physically join Atlas in Denver, with indirect links to Zion Group and Seoul relay records',
    },
    scenes: [
      { id: 'A2-C01-S01', label: { ko: '2막 1-1 지연을 소유한 남자', en: 'A2 1-1 The Man Who Owned Delay' } },
      { id: 'A2-C01-S03', label: { ko: '2막 1-3 41개월의 해자', en: 'A2 1-3 Forty-One-Month Moat' } },
      { id: 'A0-C06-S02', label: { ko: '0막 6-2 도착한 중심', en: 'A0 6-2 The Center Arrives' } },
      { id: 'A2-C02-S01', label: { ko: '2막 2-1 밀봉된 1킬로미터', en: 'A2 2-1 One Sealed Kilometer' } },
      { id: 'A0-C06-S03', label: { ko: '0막 6-3 임대된 중계선', en: 'A0 6-3 The Leased Line' } },
    ],
  },
  {
    id: 'ev-denver-test42',
    order: 7,
    timeLabel: { ko: 'T₀ + 4년 초 (1~3월 초)', en: 'T₀ + early yr 4' },
    subTime: { ko: '시험 14 → 시험 42 → 자본배분위', en: 'Test 14 → Test 42 → Board Gate' },
    place: { ko: '덴버 ↔ 버지니아 달그렌', en: 'Denver ↔ Dahlgren' },
    actBadge: '2막',
    title: { ko: '2톤 텅스텐 시험 42와 달그렌 0.09°', en: 'Two-Ton Test 42 & Dahlgren 0.09°' },
    summary: {
      ko: '시험 14 코일 소손 뒤 Mark II 도체로 2톤 텅스텐 정적 하중 억제를 입증하고 12노드 분산 제어를 도출하지만, 자본배분위는 12노드 투자를 전면 동결한다(강도윤이 보류한 외산 모듈 검토서가 반박 카드로 제시됨). 같은 날 국방부 달그렌은 모자이크 단서로 0.09° 미세 흔들림을 확인한다.',
      en: 'After Test 14’s coil loss, Test 42 suppresses static load on two tons of tungsten and yields the 12-node control concept, yet the board freezes funding (citing Kang Do-yoon’s held sign-off). The same day, Dahlgren probes 0.09° using mosaic intelligence.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'denver'],
    dashedThreads: ['zion'],
    scenes: [
      { id: 'A2-C03-S01', label: { ko: '2막 3-1 열네 번째 시험', en: 'A2 3-1 Test Fourteen' } },
      { id: 'A2-C03-S03', label: { ko: '2막 3-3 마흔두 번째 시험', en: 'A2 3-3 Test Forty-Two' } },
      { id: 'A2-C05-S01', label: { ko: '2막 5-1 열두 노드', en: 'A2 5-1 Twelve Nodes' } },
      { id: 'A2-C05-S02', label: { ko: '2막 5-2 할인율과 청구항', en: 'A2 5-2 Discount Rates & Claims' } },
      { id: 'A2-C05-S03', label: { ko: '2막 5-3 열두 개의 청구서', en: 'A2 5-3 Twelve Invoices' } },
    ],
  },
  {
    id: 'ev-challenger',
    order: 8,
    timeLabel: { ko: 'T₀ + 4년 · 3월 17일', en: 'T₀ + yr 4 · Mar 17' },
    subTime: { ko: '괌 UTC+10 04:17 / 07:52', en: 'Guam 04:17 / 07:52 local' },
    place: { ko: '서태평양 · 챌린저 해연', en: 'Western Pacific · Challenger Deep' },
    actBadge: '3막 1장',
    title: { ko: '1차 재앙 — 음향 공백과 해수면 융기', en: 'Disaster 1 — Acoustic Void & Uplift' },
    summary: {
      ko: '하나 모리 박사의 연구선이 수중 음향 공백과 약 190 m 해수면 융기를 계측한다. 대중은 유출 영상을 AI 장난으로 넘기지만, 미 국방부(3월 18일)는 아틀라스 소환과 비공개 자료 확보에 착수한다.',
      en: 'Dr. Hana Mori’s survey vessel logs an acoustic dropout and a ~190 m ocean uplift. Public observers dismiss leaked clips as fakes, yet Washington moves on March 18 to subpoena Atlas records.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver', 'disaster'],
    convergingThreads: ['disaster', 'denver'],
    convergenceHub: true,
    convergenceNote: {
      ko: '첫 거시 재앙(챌린저 해연)이 발생하며 덴버/국방부 축과 즉각 충돌',
      en: 'First macroscopic disaster collides directly with Denver / Pentagon oversight',
    },
    scenes: [
      { id: 'A3-C01-S01', label: { ko: '3막 1-1 음향의 공백', en: 'A3 1-1 Acoustic Void' } },
      { id: 'A3-C01-S02', label: { ko: '3막 1-2 위로 떨어진 물', en: 'A3 1-2 Water Falling Upward' } },
      { id: 'A3-C01-S04', label: { ko: '3막 1-4 소환의 범위', en: 'A3 1-4 Scope of Summons' } },
    ],
  },
  {
    id: 'ev-flight702',
    order: 9,
    timeLabel: { ko: 'T₀ + 4년 · 3월 19일', en: 'T₀ + yr 4 · Mar 19' },
    subTime: { ko: '3월 19일 ~ 4월 8일 (20일간 합동조사)', en: 'Mar 19 – Apr 8 (20-day inquiry)' },
    place: { ko: '북대서양 · 몽블랑 · 제네바 NGC', en: 'North Atlantic · Mont Blanc · NGC' },
    actBadge: '3막 2장',
    title: { ko: '2차 재앙 — 아스테리아 702편 분할·실종', en: 'Disaster 2 — Flight 702 Split' },
    summary: {
      ko: '주 동체(51.4 m, 248명 생존)는 몽블랑 빙하에, 후방 객실 원통(8.3 m)과 우현 날개 끝단은 제네바 NGC 4구역 초원에 무충돌 출현하며 후미 14.2 m와 28명은 영구 실종된다. 이후 20일간 스털링 주도의 전자기 가설과 치열한 조사가 이어진다.',
      en: 'Flight 702’s main fuselage (248 alive) lands unburned on Mont Blanc, an 8.3 m cabin section and wingtip appear on NGC Sector Four’s meadow (19 alive), and 14.2 m aft with 28 souls vanish. A 20-day tri-nation inquiry debates Sterling’s electromagnetic hypothesis.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver', 'disaster'],
    convergingThreads: ['disaster', 'geneva'],
    dashedThreads: ['denver'],
    convergenceHub: true,
    convergenceNote: {
      ko: '702편 잔해가 제네바 NGC 4구역 초원에 직접 나타나며 재앙 축과 제네바·스털링 축이 물리적으로 겹침',
      en: 'Flight 702 wreckage materializes inside NGC Sector Four, physically overlapping Disasters and Geneva',
    },
    scenes: [
      { id: 'A3-C02-S01', label: { ko: '3막 2-1 사라진 1밀리초', en: 'A3 2-1 The Missing Millisecond' } },
      { id: 'A3-C02-S02', label: { ko: '3막 2-2 몽블랑', en: 'A3 2-2 Mont Blanc' } },
      { id: 'A3-C02-S03', label: { ko: '3막 2-3 원본의 봉인', en: 'A3 2-3 Sealing the Originals' } },
    ],
  },
  {
    id: 'ev-seoul-tower',
    order: 10,
    timeLabel: { ko: 'T₀ + 4년 · 4월 9일', en: 'T₀ + yr 4 · Apr 9' },
    subTime: { ko: '서울 10:42 / UTC 01:42', en: 'Seoul 10:42 KST / 01:42 UTC' },
    place: { ko: '서울 · 잠실 Z타워', en: 'Seoul · Jamsil Z Tower' },
    actBadge: '3막 3장·0막',
    title: { ko: '3차 재앙 — 잠실 Z타워 177.8° 회전', en: 'Disaster 3 — Jamsil Z Tower Rotation' },
    summary: {
      ko: '자기장 스파이크 제로(<0.02 mT) 상태로 도심 초고층 내부가 177.8° 회전하며 생중계되고, 스털링의 확장 전자기 가설이 붕괴한다. 5자 위기 브리지에서 강도윤과 밴스가 정면으로 마주하고, 런던의 전서연은 뉴스 속 강도윤을 보고 12년 전 빈소를 떠올린다.',
      en: 'With zero magnetic spike (<0.02 mT), Jamsil Z Tower undergoes a 177.8° vertical rotation live on video, collapsing Sterling’s electromagnetic hypothesis. Do-yoon meets Vance on the five-party bridge, while Seo-yeon in London recognizes Do-yoon from the funeral hall.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver', 'disaster'],
    convergingThreads: ['disaster', 'zion', 'seoul', 'ian', 'denver'],
    convergenceHub: true,
    convergenceNote: {
      ko: '재앙·시온그룹(강도윤)·제0막(전서연)·덴버(밴스)·이안·사라가 화상 브리지와 뉴스로 동시 교차',
      en: 'Disasters, Zion Group, Act 0 (Seo-yeon), Denver (Vance), and Ian/Sarah converge simultaneously',
    },
    scenes: [
      { id: 'A3-C03-S01', label: { ko: '3막 3-1 회전하는 연직', en: 'A3 3-1 The Rotating Plumb' } },
      { id: 'A3-C03-S02', label: { ko: '3막 3-2 180도', en: 'A3 3-2 180 Degrees' } },
      { id: 'A0-C07-S01', label: { ko: '0막 7-1 두 번째 타워', en: 'A0 7-1 The Second Tower' } },
    ],
  },
  {
    id: 'ev-un-geneva',
    order: 11,
    timeLabel: { ko: 'T₀ + 4년 · 4월 13일', en: 'T₀ + yr 4 · Apr 13' },
    subTime: { ko: 'CEST 08:11 공개 / 14:07 비공개', en: '08:11 Public / 14:07 Closed CEST' },
    place: { ko: '제네바 · 팔레 데 나시옹', en: 'Geneva · Palais des Nations' },
    actBadge: '3막 4장',
    title: { ko: '유엔 긴급 회기와 23개국 위임(G-DCL)', en: 'UN Emergency Session & 23-Nation Mandate' },
    summary: {
      ko: '400명 공개 회기 뒤 23개국 비공개 회의에서 ‘이상 기하 대비 프로그램’과 제네바 12노드 분산 시험대(G-DCL) 공동 로드맵이 잠정 채택된다. 회의실 출입문 앞에서 이안이 강도윤에게 12년 전 빈소 화환에 대해 처음으로 감사를 표한다.',
      en: 'After a 400-seat public briefing, 23 delegations adopt a provisional roadmap centered on the Geneva 12-node testbed (G-DCL). At the doorway, Ian quietly thanks Kang Do-yoon for the funeral wreath left twelve years earlier.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'geneva', 'zion', 'denver'],
    dashedThreads: ['seoul'],
    convergenceHub: true,
    convergenceNote: {
      ko: '주요 인물 4대 세로줄(이안·사라, 스털링, 강도윤, 밴스)이 제네바 유엔 한 방에 직접 집결',
      en: 'All four major operational threads converge in person inside the Palais des Nations',
    },
    scenes: [
      { id: 'A3-C04-S01', label: { ko: '3막 4-1 모르겠습니다', en: 'A3 4-1 I Do Not Know' } },
      { id: 'A3-C04-S02', label: { ko: '3막 4-2 위임', en: 'A3 4-2 The Mandate' } },
    ],
  },
  {
    id: 'ev-a4-commissioning',
    order: 12,
    timeLabel: { ko: 'T₀ + 5년 반 · 10월 Day 1–3', en: 'T₀ + 5.5 yr · Oct Day 1–3' },
    subTime: { ko: '18개월 뒤 · 전주 화~목 아침', en: '18 mo later · Tue–Thu morning' },
    place: { ko: '제네바 · G-DCL 지하 공동', en: 'Geneva · G-DCL Cavern' },
    actBadge: '4막 1장',
    title: { ko: 'G-DCL 시운전과 시온그룹 부속서 언급', en: 'G-DCL Commissioning & Bid Annex Reveal' },
    summary: {
      ko: '50m 구상을 28m로 압축한 12노드 격자가 가동되고, 고장 주입 시험군 A를 거쳐 7번 노드 기계식 진자가 검증된다. 첫날 오후 스털링이 ‘시온그룹 컨소시엄 초기 입찰 원안 부속서의 유지만 서명’을 언급하며, 이안은 그날 밤 공책을 덮으려다 과거의 식탁과 빈소를 겹쳐 떠올린다.',
      en: 'The compressed 28-meter 12-node lattice completes cold integration, fault-injection series A, and Node 7’s pendulum qualification. On Day 1 Sterling unexpectedly mentions Yoo Ji-man’s signature on an early Zion Group cavern bid annex, leaving Ian haunted that night.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'geneva', 'denver'],
    dashedThreads: ['seoul', 'zion'],
    convergenceHub: true,
    convergenceNote: {
      ko: '이안·사라·스털링·밴스가 제네바 공동에 모이고, 스털링의 말로 제0막·시온그룹 과거선이 현재와 연결됨',
      en: 'Ian, Sarah, Sterling, and Vance gather underground as Sterling links Act 0 and Zion Group’s past to the cavern',
    },
    scenes: [
      { id: 'A4-C01-S01', label: { ko: '4막 1-1 그들이 남겨 둔 기계', en: 'A4 1-1 The Machine They Kept' } },
      { id: 'A4-C01-S02', label: { ko: '4막 1-2 모든 노드는 이의를…', en: 'A4 1-2 Every Node Can Disagree' } },
    ],
  },
  {
    id: 'ev-a4-tuesday',
    order: 13,
    timeLabel: { ko: 'T₀ + 5년 반 · Day 8 (화요일)', en: 'T₀ + 5.5 yr · Day 8 (Tue)' },
    subTime: { ko: 'CEST 02:13 → 13:31 (약 5시간 본진)', en: '02:13 → 13:31 CEST (~5 hr storm)' },
    place: { ko: '제네바 · G-DCL 28m 구체', en: 'Geneva · 28 m Sphere' },
    actBadge: '4막 2·3장',
    title: { ko: '4차 현장 — 제네바 자연 복합 이상과 4번 트립', en: 'Geneva Multimodal Storm & Node 4 Trip' },
    summary: {
      ko: '7번 진자 검증 엿새 뒤 새벽 02:13, 시계 잔차(17 fs)에서 시작된 에피소드 1·2·3이 복합 폭풍으로 번진다. 90초 진단 펄스와 G-4B(23분) 분기 확인, 4번 노드 37 ms 트립, 이웃 노드의 자율 재분배로 경계를 지켜 낸다. 같은 시기 런던의 전서연은 델라웨어 소송을 준비한다.',
      en: 'Six days after Node 7 qualified, 17 fs clock drift escalates into a multimodal storm. Through a 90 s diagnostic pulse, the 23-minute G-4B branch, Node 4’s 37 ms trip, and autonomous neighbor redistribution, the boundary holds. In parallel, Seo-yeon prepares her Delaware filing.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver', 'disaster'],
    convergingThreads: ['ian', 'geneva', 'denver', 'disaster'],
    dashedThreads: ['seoul'],
    convergenceHub: true,
    convergenceNote: {
      ko: '시운전 직후 제네바 암반에서 실제 복합 이상 현상이 발현 — 2권 ‘촉발 반전’의 가장 날카로운 복선',
      en: 'Real multimodal anomaly strikes right after commissioning — core foreshadowing for Book II',
    },
    scenes: [
      { id: 'A4-C02-S01', label: { ko: '4막 2-1 첫 번째 경고', en: 'A4 2-1 The First Warning' } },
      { id: 'A4-C02-S02', label: { ko: '4막 2-2 23분', en: 'A4 2-2 Twenty-Three Minutes' } },
      { id: 'A0-C07-S02', label: { ko: '0막 7-2 신탁과 증인', en: 'A0 7-2 Oracle and Witness' } },
      { id: 'A4-C03-S01', label: { ko: '4막 3-1 잘못된 해법', en: 'A4 3-1 The Wrong Solution' } },
      { id: 'A4-C03-S02', label: { ko: '4막 3-2 로컬 실행', en: 'A4 3-2 Local Execution' } },
      { id: 'A4-C03-S03', label: { ko: '4막 3-3 경계는 버틴다', en: 'A4 3-3 The Boundary Holds' } },
    ],
  },
  {
    id: 'ev-a4-audit-control',
    order: 14,
    timeLabel: { ko: 'T₀ + 5년 반 · Day 8–11 (화~목·금)', en: 'T₀ + 5.5 yr · Day 8–11' },
    subTime: { ko: '19시간 검증 · 16:00 공개 · 48h 내 회의', en: '19 hr audit · 16:00 press · <48 hr demand' },
    place: { ko: '제네바 · NGC 행정동', en: 'Geneva · NGC Administration' },
    actBadge: '4막 4장',
    title: { ko: '21단어 결론 공개와 단독 제어권 요구', en: '21-Word Conclusion & Control Demands' },
    summary: {
      ko: '눈가림 감사와 적대적 검토를 거쳐 수요일 16:00 ‘국소적 개입 유의미 / 원인·장악 미확립’을 발표한다. 48시간도 지나지 않아 각국의 단독 제어권 요구와 최소 7개국 독자 조달 징후가 테이블 위에 올라온다.',
      en: 'After blind analysis and hostile review, NGC releases a restrained 21-word conclusion at 16:00 Wednesday. Within 48 hours, demands for unilateral control and evidence of at least seven sovereign programs surface.',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'geneva', 'denver'],
    scenes: [
      { id: 'A4-C04-S01', label: { ko: '4막 4-1 우리가 개입했을 때…', en: 'A4 4-1 What Changed When We Acted' } },
      { id: 'A4-C04-S02', label: { ko: '4막 4-2 첫 번째 말', en: 'A4 4-2 The First Thing We Can Say' } },
      { id: 'A4-C04-S03', label: { ko: '4막 4-3 제어의 대가', en: 'A4 4-3 The Cost of Control' } },
    ],
  },
  {
    id: 'ev-epilogue',
    order: 15,
    timeLabel: { ko: 'T₀ + 5년 9개월 (석 달 뒤)', en: 'T₀ + 5 yr 9 mo (+90 days)' },
    subTime: { ko: '제네바 · 런던 → 워싱턴 출항 전야', en: 'Geneva · London → Washington' },
    place: { ko: '제네바 · 런던 히스로', en: 'Geneva · Heathrow' },
    actBadge: '에필로그',
    title: { ko: '경계의 주인 — 제2권으로 열린 문', en: 'Owner of the Boundary — Threshold to Book II' },
    summary: {
      ko: '90일간의 침묵 속에 6개국 모듈 연구와 각국 독자 조달이 확산된다. 전서연은 델라웨어 연방법원 소송 서류철을 챙겨 워싱턴으로 향하고, 아버지의 은빛 컴퍼스를 쥔 이안은 “나는 그것을 통제해야 한다”고 결심하며 제1권이 닫힌다.',
      en: 'Through ninety quiet days, six-nation modular studies and sovereign procurement accelerate. Seo-yeon packs her Delaware court filings for Washington, and Ian closes Book I clutching his father’s silver compass: “I must control it.”',
    },
    activeThreads: ['ian', 'geneva', 'seoul', 'zion', 'denver'],
    convergingThreads: ['ian', 'denver', 'seoul'],
    dashedThreads: ['geneva', 'zion'],
    convergenceHub: true,
    convergenceNote: {
      ko: '이안의 ‘통제’ 결심과 전서연의 ‘국제소송’ 출항이 동시에 제2권(『권력의 기하학』)을 연다',
      en: 'Ian’s vow to control and Seo-yeon’s departure for court open Book II (The Geometry of Power)',
    },
    scenes: [
      { id: 'A0-C07-S03', label: { ko: '0막 7-3 출항 전야', en: 'A0 7-3 Before the Crossing' } },
      { id: 'EPI-OPENING', label: { ko: 'EPI 경계의 주인', en: 'EPI Owner of the Boundary' } },
    ],
  },
];
