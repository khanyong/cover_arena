// Novel Platform Data Schema & Versioning Store
import type { SceneRevisionMetadata } from './sceneRevision';

export interface NovelParagraphVersion {
  version: string;
  content: string;
  versionNo?: number;
  revisionVersionId?: string;
  note?: string;
  createdAt: string;
  author?: string;
}

export interface AiComment {
  id: string;
  targetVersion: string;
  prompt: string;
  createdAt: string;
}

export interface NovelParagraph {
  id: string;
  activeVersion: string;
  versions: Record<string, NovelParagraphVersion>;
  commentary?: string;
  aiPrompt?: string; // (Legacy) 
  aiPrompts?: AiComment[];
  unitId?: string;
  sourceKey?: string;
  revisionVersionId?: string;
  storageModel?: 'ros-ko-block-v1';
  compositionRevisionId?: string;
  generation?: number;
  separatorAfter?: '' | '\n\n';
}

export interface NovelScene extends SceneRevisionMetadata {
  id: string;
  number: number;
  title?: string;
  paragraphs: NovelParagraph[];
  storageModel?: 'ros-ko-block-v1';
  managedSceneId?: string;
  managedSourceKey?: string;
  managedDocumentId?: string;
  managedDocumentSlug?: string;
  compositionRevisionId?: string;
  generation?: number;
  canonicalBodySha256?: string;
  projectionSha256?: string;
  manifestSha256?: string;
  terminalLf?: 0 | 1;
  managedReadOnly?: boolean;
  managedReviewCompositionId?: string;
  managedViewKey?: string;
  managedHistory?: Array<{
    compositionId: string;
    revisionNo: number;
    manuscriptVersion: string;
    bodySha256: string;
    createdAt: string;
    isReview: boolean;
  }>;
  managedLegacyAvailable?: boolean;
}

export interface NovelChapter {
  number: number;
  title: string;
  synopsis?: string;
  scenes: NovelScene[];
}

export interface NovelAct {
  number: number;
  title: string;
  summary?: string;
  theory?: string;
  story?: string;
  chapters: NovelChapter[];
}

export interface CharacterDetails {
  id: string;
  name: string;
  role: string;
  tagline: string;
  description: string;
}

export interface LocationDetails {
  id: string;
  name: string;
  description: string;
  visualTraits: string;
  importance: string;
}

export interface SceneDetails {
  id: string;
  title: string;
  position: string;
  background: string;
  relationship: string;
  narrative: string;
}

export interface AgentQuery {
  id: string;
  agentName: string;
  agency?: string;
  targetNotes?: string;
  customIntro?: string;
  status?: 'Draft' | 'Sent' | 'Rejected' | 'Full Request';
  isOverride?: boolean;
  fullQueryOverride?: string;
}

export interface NovelDetails {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  author: string;
  logline: string;
  synopsis: string;
  characters: CharacterDetails[];
  scenes?: SceneDetails[];
  locations?: LocationDetails[];
  acts: NovelAct[];
  versionHistory: string[];
  updatedAt: string;
  defaultQuery?: string;
  agentQueries?: AgentQuery[];
}

export const initialNovelData: NovelDetails = {
  id: "quantum-vibration-novel",
  slug: "quantum-vibration-novel",
  title: "[EN] The Resonance of Space: Architects of Spacetime",
  subtitle: "A Hard SF Novel based on [Mechanics of Spatial Vibration I~IV]",
  author: "Kwang Yong Yoo",
  logline: '',
  synopsis: '',
  versionHistory: ["v1.0", "v1.1", "v2.0", "v3.0", "v3.1", "v6.1", "v6.2", "v6.3"],
  updatedAt: "2026-07-24",
  locations: [
    {
      id: "loc-geneva-ngc",
      name: "제네바 NGC (거대 양자 가속기) 중앙 통제실",
      description: "사건의 발단이 되는 곳. 고도의 최첨단 설비가 가득하지만, 붕괴 사고 당시에는 통제 불능의 공포가 지배하는 아수라장.",
      visualTraits: "지하 200미터 알프스 화강암 암반 내. 둘레 100km의 거대한 초전도 진공 파이프와 30m 높이의 메인 코어가 방탄 차폐 유리 너머로 뿜어내는 푸른빛.",
      importance: "이안이 처음으로 공간 진동 이론(MSV)의 기적을 현실에서 증명한 곳이자, 주류 학계로부터 추방당하는 실존적 죽음의 장소."
    },
    {
      id: "loc-scotland-obs",
      name: "스코틀랜드 하일랜드 전파 천문대",
      description: "이안의 3년간의 은둔지. 세상과 단절된 고독한 공간이자 폭우가 쏟아지는 음침한 바깥 풍경과 대조적으로, 내부에서는 우주의 진리를 파헤치는 치열한 연구가 진행 중.",
      visualTraits: "낡고 녹슨 철문, 벽면 전체를 빼곡하게 채운 텐서 방정식들, 중앙에 놓인 오래된 콘솔과 허공에 심우주의 홀로그램을 띄우는 프로젝터.",
      importance: "세라와의 3년 만의 재회가 이루어지고, 우주 지진(Space Quake)의 붉은 전조를 처음으로 확인하게 되는 제1막의 핵심 무대."
    },
    {
      id: "loc-edinburgh-pub",
      name: "에든버러 맥팔레인의 펍",
      description: "에든버러 대학 근처의 낡고 허름한 펍. 대학가의 활기와 스코틀랜드 특유의 스산한 날씨가 공존하는 일상적 공간.",
      visualTraits: "어두운 목재 인테리어, 구석의 조용한 테이블, 유리창 너머로 내리는 짙은 안개와 비, 김이 서린 맥주잔.",
      importance: "이안이 겪은 과거의 상처와 내면의 결핍이 드러나는 공간. 맥팔레인 교수와의 대화를 통해 이안의 차가운 방어막에 감정적인 균열이 생기는 장소."
    },
    {
      id: "loc-nasa-server",
      name: "워싱턴 NASA 지하 데이터 서버실",
      description: "차갑고 건조한 서버실의 공기. 진실을 은폐하려는 거대 권력과 그것을 폭로하려는 개인의 치열한 심리적 대치가 일어나는 숨 막히는 공간.",
      visualTraits: "새벽 3시의 푸르스름한 서버 랙 불빛, 수많은 케이블, 차가운 금속성 냄새, 방화벽을 우회하는 깜빡이는 콘솔 화면.",
      importance: "세라가 수동적인 방관자에서 벗어나 자신의 모든 것을 걸고 진실을 세상에 알리는 주체적인 전사로 각성하는 터닝포인트."
    },
    {
      id: "loc-pentagon-control",
      name: "펜타곤 지하 통제실",
      description: "전 지구적 위기 상황 속에서 국가 최고 권력자들이 모이는 곳. 그러나 완벽해 보였던 통제가 붕괴하면서 극한의 혼돈이 몰아치는 무대.",
      visualTraits: "벽면을 가득 채운 대형 텐서 맵 스크린, 붉게 울리는 경보등, 고급 정장을 입은 관료들의 패닉, 무장한 보안 요원들.",
      importance: "스털링 교수의 메시아 콤플렉스가 산산조각 나고, 기득권의 상징이던 그가 가장 비참하게 몰락하는 제2막 후반부의 하이라이트 장소."
    }
  ],
  characters: [
    {
      id: "ian",
      name: "이안 (Ian)",
      role: "주인공 / MSV 이론의 창시자",
      tagline: "공간은 비어있지 않은 유체다",
      description: "공간은 비어있지 않은 유체라고 주장하다 학계에서 쫓겨난 고독한 천재. 수학적 진리를 통해 다가올 우주적 재난을 예측하고 '시공간의 건축가'로 각성한다."
    },
    {
      id: "sterling",
      name: "스털링 교수 (Sterling)",
      role: "주류 기득권의 상징 / 이안의 옛 스승",
      tagline: "낡은 코펜하겐 확률론과 우주상수 땜질",
      description: "이안의 옛 스승이자 낡은 확률론(코펜하겐)과 우주상수 땜질에 집착하는 인물. 실제 학자들이 작가의 논문에 던질 깐깐한 비판을 소설 속에서 대신 던져주고 이안에게 논파당하는 역할."
    },
    {
      id: "sarah",
      name: "세라 (Sarah)",
      role: "천재 공학자 / 독자의 대변인",
      tagline: "이안의 텐서 수학을 현실의 엔진으로 구현",
      description: "이안의 난해한 텐서 수학을 직관적으로 이해하고, 이를 '카멜레온 반중력 엔진'이나 '위상 방어막' 같은 현실의 기계 장치로 구현해 내는 든든한 조력자."
    },
    {
      id: "marcus",
      name: "마커스 밴스 (Marcus Vance)",
      role: "아틀라스 코퍼레이션 회장 / 거대 자본 총수",
      tagline: "오디세우스 방주의 백지수표 후원자",
      description: "글로벌 우주항공 및 퀀텀 바이오 그룹 아틀라스의 냉혹한 총수. 이안이 딸 클로이의 불가능한 뇌종양을 기하학적 메스로 완치시키자, 3천억 달러와 10만 엔지니어를 전폭 양도한다."
    }
  ],
  scenes: [
    {
      id: "scene-1",
      title: "1씬: 맥팔레인의 펍 (The Pub at Edinburgh)",
      position: "제 1막 후반부 (과거 회상 혹은 사건 직전의 숨 고르기)",
      background: "2장~3장 사이, 에든버러 대학교 근처의 낡고 허름한 펍. 밖에는 스코틀랜드 특유의 짙은 안개와 비가 내리고 있습니다.\n\n이안은 특강이 끝난 뒤에도 학생들의 찬사나 펍의 활기를 즐기지 못하고 구석 테이블에 홀로 앉아 노트에 수식을 빽빽이 적어 내려가고 있습니다.",
      relationship: "노교수 맥팔레인이 맥주잔을 들고 와 이안의 맞은편에 툭 앉습니다. 맥팔레인은 이안이 과거 아버지의 죽음(건축 붕괴 사고)과 주류 학계의 배신 때문에 '사람과 사회를 철저히 불신하고 오직 차가운 수식(기하학) 뒤에 숨어 있다'는 것을 정확히 꿰뚫고 있습니다.\n\n맥팔레인은 맥주를 한 모금 마시며 가라앉은 목소리로 충고합니다.\n\"이안, 자네는 우주의 뼈대가 잘못되었다며 세상을 고치려 들지만, 정작 네 옆에서 자네를 걱정하는 사람들의 눈물은 기하학에 포함되어 있지 않더군. 완벽한 수식으로 우주를 구한들, 그 안에 자네가 사랑하는 사람이 하나도 없다면 그게 무슨 의미가 있나?\"\n\n이안은 냉소적으로 대답하며 자리를 피하려 하지만, 맥팔레인의 이 따뜻하고 묵직한 꾸짖음은 이안의 방어막에 첫 번째 금을 냅니다.",
      narrative: "이안이 단순한 '괴짜 천재'나 '복수귀'가 아니라, 마음속에 깊은 결핍을 품은 인간임을 보여줍니다. 이 장면은 훗날 후반부에 맥팔레인이 재난 속에서 이안을 구하기 위해 희생할 때, 이안이 단순한 동료의 죽음이 아닌 '인생의 아버지'를 잃은 오열을 터뜨리게 만드는 감정적 닻(Anchor) 역할을 합니다."
    },
    {
      id: "scene-2",
      title: "2씬: NASA 랩실의 대치 (The NASA Server Room Confrontation)",
      position: "제 2막 중반부 (위기가 고조되고 세라가 각성하는 터닝포인트)",
      background: "워싱턴 NASA 본부의 지하 데이터 서버실. 새벽 3시.\n\n세라는 JWST가 포착한 우주 지진의 전조(테란 텐서 노이즈)를 분석해 스털링과 국방부가 이를 은폐하려 한다는 증거를 확보했습니다. 이제 이 데이터를 외부에 고발(또는 이안에게 전송)하기만 하면 됩니다.",
      relationship: "그때 서버실 문이 열리고, 세라의 직속 상사이자 멘토인 엘레나 로스토바가 들어옵니다. 엘레나는 국방부의 압박을 이미 알고 있었습니다. 그녀의 손에는 연방보안관들의 출동 명령서가 들려 있습니다.\n\n엘레나는 세라를 원망스럽고 안타까운 눈으로 바라보며 경고합니다.\n\"세라, 정신 차려. 네가 그 데이터를 보내는 순간, 네 남동생 리오의 병원비 지원금은 그 즉시 끊길 거야. 국방부는 네 삶을 완전히 도려낼 수 있어. 진실 따위가 네 동생의 숨소리보다 중요해?\"\n\n세라는 극심한 공포와 죄책감 속에서 오열합니다. 3년 전 제네바에서 침묵했던 이유(가족을 지키기 위해)가 다시 한번 그녀의 목을 조릅니다. 하지만 그 순간, 동생 리오가 전화로 남겼던 목소리를 떠올린 세라는 눈물을 닦아냅니다.\n\n세라는 엘레나를 향해 정면으로 돌아섭니다. \"박사님은 저를 톱니바퀴로 키우셨지만... 저는 사람으로 살아야겠어요.\"\n\n세라가 전송을 강행하려 하자, 엘레나는 잠시 주춤하더니... 돌연 자신의 사원증을 뽑아 방화벽을 우회해 줍니다.\n\"가서 네 우주를 고쳐. 나처럼 늙어 죽지 말고.\" (엘레나가 자신의 커리어와 남은 여생을 던져 세라의 탈출을 돕고 연방 요원들의 길목을 가로막음)",
      narrative: "세라가 '가족이라는 핑계 뒤에 숨던 방관자'에서, '모든 리스크를 짊어지고 진실을 향해 돌진하는 주체적인 전사'로 완벽하게 탈바꿈하는 각성의 씬입니다."
    },
    {
      id: "scene-3",
      title: "3씬: 펜타곤 브리핑룸의 배신 (The Pentagon's Briefing Room Collapse)",
      position: "제 2막 후반부 ~ 제 3막 진입 (스털링의 실존적 몰락)",
      background: "우주 지진의 전조가 전 지구적 재앙(통신 장애, 기상 이변)으로 가시화되면서, 워싱턴 펜타곤의 지하 통제실.\n\n스털링 교수는 백악관 고위 관료들과 국방부 장관들 앞에서 자신이 설계한 '양자 방위망 컷오프(확률적 통제 시스템)'가 완벽하다고 허세를 떨며 브리핑을 주도하고 있습니다. 그의 뒤에는 언제나처럼 충견 같은 제자이자 국방부 실세인 데이비드 첸이 서 있습니다.",
      relationship: "하지만 통제실 대형 스크린에 띄워진 우주 텐서 맵이 스털링의 예상과 완전히 다르게 찢어지며 경보음이 울립니다. 스털링의 수식(확률적 통제)이 완전히 붕괴한 것입니다. 방안이 아수라장이 됩니다.\n\n당황한 스털링이 데이비드 첸에게 \"빨리 방어 플랜 B를 가동해!\"라고 소리치지만, 데이비드는 꿈쩍도 하지 않습니다.\n데이비드는 차가운 눈빛으로 스털링을 내려다보며 백악관 장관들에게 서류 가방을 건냅니다. 그 안에는 스털링이 지난 3년간 자신의 노벨상을 위해 가속기를 무차별적으로 난폭하게 돌려 우주 지진을 유발했다는 '진짜 로그 기록과 은폐 공작 증거'가 고스란히 담겨 있습니다.\n\n스털링이 경악하며 첸의 멱살을 잡자, 데이비드는 스털링의 손을 냉정하게 쳐내며 소름 돋는 조롱을 내뱉습니다.\n\"교수님, 인류의 구원자라도 되시는 줄 아셨습니까? 당신이나 나나, 밥그릇 지키려 남의 피를 빤 역겨운 도둑놈일 뿐입니다. 이 프로젝트의 모든 독박은 교수님이 지시는 겁니다.\"\n\n데이비드는 백악관의 승인을 받아 스털링을 그 자리에서 연방 반역죄 및 과실치사 혐의로 체포(구금)하도록 보안 요원들에게 지시합니다.",
      narrative: "자신을 구원자라 믿던 스털링의 가면(메시아 콤플렉스)이 완벽하게 산산조각 나는 순간입니다. 자신과 똑 닮은 괴물(데이비드)에게 뒤통수를 맞으며, 자신이 쫓던 것이 '진리'도 '인류의 대의'도 아닌 얄팍한 허영심과 기득권욕에 불과했음을 뼈저리게 깨닫는 스털링의 추락을 극적으로 그립니다."
    }
  ],
  acts: [

    {
      number: 0,
      title: "프롤로그",
      summary: "3년 전 제네바 NGC 가속기 붕괴 사고 (과거 회상)",
      chapters: [
        {
          number: 1,
          title: "마디(Node) 구역 진입",
          synopsis: '',
          scenes: [
            {
              id: "scene-1a21ce5f",
              number: 1,
              paragraphs: [
            {
              id: "act0-ch1-p1",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "프롤로그 도입",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch1-p2",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "붕괴 현상 수식화",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch1-p3",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "스털링 교수의 대처",
                  createdAt: "2026-07-24 08:14"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 2,
          title: "Exact Cancellation (상쇄의 수식)",
          synopsis: '',
          scenes: [
            {
              id: "scene-a25ba50b",
              number: 1,
              paragraphs: [
            {
              id: "act0-ch2-p1",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "이안의 난입",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch2-p2",
              activeVersion: "v7.0",
              versions: {
                "v7.0": {
                  version: "v7.0",
                  content: '',
                  note: "v7.0: 수식 입력에서 위상 제어 자기장 코일의 물리적 재조정으로 변경하여 하드 SF 개연성 강화",
                  createdAt: "2026-08-01 15:44"
                },
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "상쇄의 수식 발동",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch2-p3",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "세라의 경악과 기적의 회피",
                  createdAt: "2026-07-24 08:14"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "은폐와 추방",
          synopsis: '',
          scenes: [
            {
              id: "scene-d2adcc0e",
              number: 1,
              paragraphs: [
            {
              id: "act0-ch3-p1",
              activeVersion: "v7.0",
              versions: {
                "v7.0": {
                  version: "v7.0",
                  content: '',
                  note: "v7.0: 스털링 교수를 학문적 신념과 공포를 가진 입체적 인물로 변경",
                  createdAt: "2026-08-01 15:44"
                },
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "스털링의 은폐 지시",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch3-p2",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "이안의 덤덤한 반응",
                  createdAt: "2026-07-24 08:14"
                }
              }
            },
            {
              id: "act0-ch3-p3",
              activeVersion: "v6.2",
              versions: {
                "v6.2": {
                  version: "v6.2",
                  content: '',
                  note: "추방과 새로운 시작",
                  createdAt: "2026-07-24 08:14"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    },
    {
      number: 1,
      title: "제 1 막: 다가오는 우주 지진",
      summary: "제네바 사건 3년 후 스코틀랜드 은둔지에서 세라와의 재회. 관측 데이터를 분석하여 다가오는 우주 지진(Space Quake)의 핏빛 전조를 발견함.",
      theory: "우주상수 Λ 파기 및 카멜레온 메커니즘을 통한 텐서 유체 상전이 현상. 무색채 광학 흐림(Achromatic Blurring) 해석.",
      story: "은둔하던 이안에게 세라가 1급 기밀 관측 데이터를 들고 찾아온다. 이안은 카멜레온 메커니즘으로 고대 문명의 미스터리부터 초공간 통신망까지 인류의 새로운 진화 청사진을 제시하지만, 3광년 밖의 텐서 지문(PTA)이 과거 제네바 특이점과 완벽히 얽혀 있음을 확인하고 거대한 우주 지진이 다가오고 있음을 깨닫는다.",
      chapters: [
        {
          number: 1,
          title: "제 1 장: 스코틀랜드의 은둔자와 3년 만의 재회",
          synopsis: '',
          scenes: [
            {
              id: "scene-250d311e",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch1-p1",
              activeVersion: "v2.0",
              commentary: "스코틀랜드 하일랜드 전파 천문대와 3년 만에 찾아온 세라",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "스코틀랜드 재회 장면",
                  createdAt: "2026-07-24 12:57"
                }
              }
            },
            {
              id: "act2-ch1-p2",
              activeVersion: "v3.0",
              commentary: "시뮬레이션 가동을 통한 무색채 광학 흐림(Achromatic Blurring)의 시각적 발견",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: JWST 데이터 분석을 시뮬레이션을 통한 시각적 발견 과정으로 역동성 강화",
                  createdAt: "2026-08-01 15:44"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "무색채 광학 흐림(Achromatic Blurring) 현상 해석",
                  createdAt: "2026-07-24 12:57"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 2,
          title: "제 2 장: 암흑 유체의 상전이 수식 (Chameleon Mechanism)",
          synopsis: '',
          scenes: [
            {
              id: "scene-23a206d9",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch2-p1",
              activeVersion: "v2.0",
              commentary: "우주상수 Λ 지우기 & 아이작슨 평균화 진동 텐서 화이트보드 전개",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "암흑 유체 상전이 수식 및 카멜레온 메커니즘 전개",
                  createdAt: "2026-07-24 12:57"
                }
              }
            },
            {
              id: "act2-ch2-p2",
              activeVersion: "v2.0",
              commentary: "카멜레온 메커니즘과 공간 단층선(Geometrical Path-Shortening) 설명",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "상전이 현상 및 공간 단층선 경로 단축 해석",
                  createdAt: "2026-07-24 12:57"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "제 3 장: 공간 유체 역학이 해명하는 잃어버린 역사와 미스터리",
          synopsis: '',
          scenes: [
            {
              id: "scene-43982ac1",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch3-p1",
              activeVersion: "v2.0",
              commentary: "카멜레온 반중력 엔진과 고대 거석 문명(피라미드/푸마푼쿠)의 공간 음압(w → -1)",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "고대 거석 문명의 공간 음압 척력 부유 해명",
                  createdAt: "2026-07-24 12:57"
                }
              }
            },
            {
              id: "act2-ch3-p2",
              activeVersion: "v2.0",
              commentary: "UFO 비행체의 위상 거품(Topological Bubble)과 버뮤다 삼각지대 위상 튜브 해명",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "UFO 비행 원리 및 위상 거품 공간 서핑 해명",
                  createdAt: "2026-07-24 12:57"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 4,
          title: "제 4 장: 초공간 문명으로의 진화 청사진과 붉은 전조",
          synopsis: '',
          scenes: [
            {
              id: "scene-63657059",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch4-p1",
              activeVersion: "v2.0",
              commentary: "초공간 통신망, 게르첸슈타인 트랜시버, t=0 워프 항법 및 진공 영구기관 청사진",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "초공간 문명 진화의 청사진 제시",
                  createdAt: "2026-07-24 12:57"
                }
              }
            },
            {
              id: "act2-ch4-p2",
              activeVersion: "v2.0",
              commentary: "희열 끝에 닥쳐온 붉은 긴장감: PTA 모니터의 불길한 점멸",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "PTA 전파 기록 모니터의 붉은 점멸과 긴장감 고조",
                  createdAt: "2026-07-24 12:57"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 5,
          title: "제 5 장: 3광년 밖의 텐서 지문과 데칼코마니 (Phase-locking)",
          synopsis: '',
          scenes: [
            {
              id: "scene-19e4b148",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch5-p1",
              activeVersion: "v3.0",
              commentary: "양자 얽힘과 중력파 광속 이동의 인과관계 해명 및 위상 동기화 증명",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 3광년 밖 PTA 노이즈의 타임 파라독스를 얽힘(즉각적 찢어짐)과 중력파(광속 이동)로 명확히 해명",
                  createdAt: "2026-08-01 15:44"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "텐서 지문 100% 일치(Phase-locking)와 FR 4π 위상 지문 증명",
                  createdAt: "2026-07-24 12:58"
                }
              }
            },
            {
              id: "act2-ch5-p2",
              activeVersion: "v2.0",
              commentary: "비앙키 항등식 에너지 보존과 다중 연결 위상 튜브(Multiply-connected Topological Tube) 형성의 충격",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "비앙키 항등식 및 위상 튜브 얽힘의 인과율 파악",
                  createdAt: "2026-07-24 12:58"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 7,
          title: "제 7 장: 18개월의 카운트다운과 게르첸슈타인 FRB 불바다 예언",
          synopsis: '',
          scenes: [
            {
              id: "scene-e90b33e1",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch6-p1",
              activeVersion: "v2.0",
              commentary: "18개월의 카운트다운과 게르첸슈타인 효과 전자기 방사선(FRB) 불바다 파멸 예언",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "18개월 카운트다운 및 게르첸슈타인 FRB 불바다 예언",
                  createdAt: "2026-07-24 12:58"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 8,
          title: "제 8 장: 다자간 얽힘(GHZ)과 거미줄 텐서 네트워크의 심연",
          synopsis: '',
          scenes: [
            {
              id: "scene-11d759ad",
              number: 1,
              paragraphs: [
            {
              id: "act2-ch7-p1",
              activeVersion: "v2.0",
              commentary: "GHZ 다자간 얽힘(Multi-partite Entanglement) 텐서 네트워크의 공포",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "GHZ 다자간 얽힘 텐서 네트워크 발견",
                  createdAt: "2026-07-24 12:58"
                }
              }
            },
            {
              id: "act2-ch7-p2",
              activeVersion: "v2.0",
              commentary: "지구 전역 산발적 이상 현상 예고와 거대 자본을 향한 빗속의 질주",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "2막 피날레: 쏟아지는 빗속으로의 질주",
                  createdAt: "2026-07-24 12:58"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    },
    {
      number: 2,
      title: "제 2 막: 오디세우스의 투자자",
      summary: "방주 오디세우스(Ark Odysseus) 세일즈와 거절, 마커스 밴스 회장 딸 클로이의 불가능한 뇌종양 수술을 위상 제어 펜(Phase Modulator) 메스로 완벽 성공하여 3천억 달러 백지수표 획득",
      theory: "위상 소용돌이 방어막(Topological Vortex)에 의한 미세 궤적 회피(Bypass), 마디 특이점 위상 원심력의 분자 절단 및 거시적 위상 방어막으로의 스케일 업.",
      story: "학계의 낙인 속 전 세계 자본가들에게 문전박대당하던 이안과 세라. 아틀라스 그룹 총수 마커스의 10살 딸 클로이의 수술 불가능한 뇌종양을 '위상 제어 펜'으로 정상 신경을 100% 우회 소각하는 기적을 입증하여, 3천억 달러와 10만 엔지니어를 전폭 지원받음.",
      chapters: [
        {
          number: 1,
          title: "제 1 장: 닫힌 문과 처절한 세일즈",
          synopsis: '',
          scenes: [
            {
              id: "scene-2c53ba92",
              number: 1,
              paragraphs: [
            {
              id: "act2_1-ch1-p1",
              activeVersion: "v2.0",
              commentary: "방주 오디세우스(Ark Odysseus) 세일즈와 자본가들의 비웃음",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "오디세우스 방주 세일즈와 냉혹한 현실",
                  createdAt: "2026-07-24 13:00"
                }
              }
            },
            {
              id: "act2_1-ch1-p2",
              activeVersion: "v2.0",
              commentary: "아틀라스 코퍼레이션 마커스 밴스 회장과의 프레젠테이션 파탄",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "아틀라스 그룹 마커스 회장과의 만남과 딸 클로이의 위기",
                  createdAt: "2026-07-24 13:00"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 2,
          title: "제 2 장: 10살 클로이의 뇌종양과 의학적 한계",
          synopsis: '',
          scenes: [
            {
              id: "scene-285cdc06",
              number: 1,
              paragraphs: [
            {
              id: "act2_1-ch2-p1",
              activeVersion: "v2.0",
              commentary: "현대 의학의 확률론적 한계와 마커스 회장의 무력함",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "현대 의학의 직진 레이저 확률 오차 한계",
                  createdAt: "2026-07-24 13:00"
                }
              }
            },
            {
              id: "act2_1-ch2-p2",
              activeVersion: "v3.1",
              commentary: "이안의 위상 제어 펜(Phase Modulator) 및 기하학적 절대 회피 메스 제안",
              versions: {
                "v3.1": {
                  version: "v3.1",
                  content: '',
                  note: "사용자 수정: 이안의 즉각적인 태블릿 시뮬레이션 시연 및 설득",
                  createdAt: "2026-07-24 05:16"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "이안의 위상 소용돌이 방어막(Topological Vortex) 제안",
                  createdAt: "2026-07-24 13:00"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "제 3 장: 지하 수술실의 기하학적 기적 (Bypass 레이저 수술)",
          synopsis: '',
          scenes: [
            {
              id: "scene-0beb0e1d",
              number: 1,
              paragraphs: [
            {
              id: "act2_1-ch3-p1",
              activeVersion: "v4.0",
              commentary: "소프트웨어 결핍 해결로 기계적 개연성을 확보한 이안과 마커스의 초거대 자본 투자 승인",
              versions: {
                "v4.0": {
                  version: "v4.0",
                  content: '',
                  note: "v4.0: 하드웨어 결함이 아닌 소프트웨어(위상 알고리즘) 결핍 해결로 기계적 개연성 강화 및 카운트다운 통일",
                  createdAt: "2026-08-01 15:44"
                },
                "v3.1": {
                  version: "v3.1",
                  content: '',
                  note: "사용자 수정: 3일 뒤 수술 과정 대신 즉각적인 회장의 수락과 투자 승인으로 대체",
                  createdAt: "2026-07-24 05:16"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "클로이 뇌종양 기하학적 Bypass 소각 수술 성공",
                  createdAt: "2026-07-24 13:00"
                }
              }
            },
            {
              id: "act2_1-ch3-p2",
              activeVersion: "v3.1",
              commentary: "마커스 밴스의 무릎 꿇음과 3천억 달러 백지수표 & 10만 엔지니어 지휘권 양도",
              versions: {
                "v3.1": {
                  version: "v3.1",
                  content: '',
                  note: "단락 내용이 앞 단락으로 병합됨",
                  createdAt: "2026-07-24 05:16"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "마커스 밴스 회장의 3천억 달러 전폭 지원 체결",
                  createdAt: "2026-07-24 13:00"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    },
    {
      number: 3,
      title: "제 3 막: 찢어지는 하늘 (텐서 응축 폭주)",
      summary: "태평양 마리아나 해구 바다 역류(사건 로그 1), 서울 롯데월드타워 허공 함몰(사건 로그 2), 런던발 뉴욕행 보잉 777 여객기 0초 텔레포트(사건 로그 3) 및 UN 글로벌 과학 정상회의에서 이안의 POINTING 프로토콜 텐서 재난 통합 수식 선언과 오디세우스 프로젝트 개막",
      theory: "텐서 응축(Tensor Condensation, V~μν), 마디 정상파 응축, 거시적 양자 도약(Macroscopic Quantum Leap, t ≈ 0), 우주적 압축 유입(Compressive Influx), 공간 진동 스트레스 S_μν 기반 POINTING 프로토콜 수식 및 거시적 위상 상쇄 방어막.",
      story: "마리아나 해구 역류, 서울 롯데타워 붕괴, 보잉 777 텔레포트 사건 후 제네바 UN 본부 과학 정상회의에 이안과 세라가 미 국방부 장관 호위 속에 난입. 이안이 전혀 무관해 보이던 재난들을 단 하나의 공간 스트레스 텐서 S_μν 수식으로 통합 입증하고 18개월 멸망 예언 및 흑연색 원반형 방주 오디세우스(Odysseus) 프로젝트의 웅장한 개막을 선언함.",
      chapters: [
        {
          number: 1,
          title: "제 1 장: 역류하는 바다와 비틀린 마천루 (텐서 응축 폭주)",
          synopsis: '',
          scenes: [
            {
              id: "scene-fcc6c289",
              number: 1,
              paragraphs: [
            {
              id: "act2_5-ch1-p1",
              activeVersion: "v2.0",
              commentary: "사건 로그 1: 태평양 마리아나 해구의 수십만 톤 바다 허공 역류",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "사건 로그 1: 마리아나 해구 바다 허공 역류",
                  createdAt: "2026-07-24 13:02"
                }
              }
            },
            {
              id: "act2_5-ch1-p2",
              activeVersion: "v2.0",
              commentary: "사건 로그 2: 대한민국 서울 123층 롯데월드타워 허공 함몰(Implosion)",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "사건 로그 2: 서울 123층 롯데월드타워 허공 함몰",
                  createdAt: "2026-07-24 13:02"
                }
              }
            },
            {
              id: "act2_5-ch1-p3",
              activeVersion: "v3.0",
              commentary: "기존 물리학의 붕괴를 입증하는 여객기 텔레포트 데이터와 스털링 논파",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 스털링의 합리적 지구물리학 방어와 이안의 여객기 텔레포트 데이터를 통한 쾌감 넘치는 논파",
                  createdAt: "2026-08-01 15:44"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "UN 대책 회의 정상들의 표준 물리학 비판 폭발",
                  createdAt: "2026-07-24 13:02"
                }
              }
            },
            {
              id: "act2_5-ch1-p4",
              activeVersion: "v2.0",
              commentary: "이안의 텐서 응축(Tensor Condensation) 진단과 세상 앞 구원자로의 출사표",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "이안의 텐서 응축 진단과 전 세계 구원자로의 출사표",
                  createdAt: "2026-07-24 13:02"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "제 3 장: 사라진 여객기와 0초의 횡단 (거시적 양자 도약)",
          synopsis: '',
          scenes: [
            {
              id: "scene-1d6077ca",
              number: 1,
              paragraphs: [
            {
              id: "act2_5-ch3-p1",
              activeVersion: "v2.0",
              commentary: "사건 로그 3: 북대서양 보잉 777 여객기의 6,000km 밖 알프스 몽블랑 0초 순간 이동",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "사건 로그 3: 보잉 777 여객기 6,000km 0초 양자 도약",
                  createdAt: "2026-07-24 13:03"
                }
              }
            },
            {
              id: "act2_5-ch3-p2",
              activeVersion: "v2.0",
              commentary: "주류 학계의 대응 실패: 스털링의 핑계와 항공 조사국장의 분노",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "프랑스 조사국장의 복사 붙여넣기 반박",
                  createdAt: "2026-07-24 13:03"
                }
              }
            },
            {
              id: "act2_5-ch3-p3",
              activeVersion: "v2.0",
              commentary: "이안의 거시적 양자 도약(Macroscopic Quantum Leap)과 위상 안장점(Saddle Point) 겹침 해석",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "거시적 양자 도약 및 위상 안장점 Phase-locking 해명",
                  createdAt: "2026-07-24 13:03"
                }
              }
            },
            {
              id: "act2_5-ch3-p4",
              activeVersion: "v4.0",
              commentary: "거시적 양자 도약의 공포와 열역학적 위상 난류를 통한 생존 해명",
              versions: {
                "v4.0": {
                  version: "v4.0",
                  content: '',
                  note: "v4.0: 양자 압력솥의 공포감 고조 및 열역학적 결어긋남(Decoherence)을 통한 생존 개연성 추가",
                  createdAt: "2026-08-02 05:20"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "우주적 압축 유입(Compressive Influx)과 공간 밀도 임계 초과 상전이 명시",
                  createdAt: "2026-07-24 13:03"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 4,
          title: "제 4 장: 거대 진실의 강림과 오디세우스 프로젝트",
          synopsis: '',
          scenes: [
            {
              id: "scene-dcb6d762",
              number: 1,
              paragraphs: [
            {
              id: "act2_5-ch4-p1",
              activeVersion: "v2.0",
              commentary: "UN 정상회의장 아비규환과 이안/세라의 호위 당당 난입",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "이안과 세라의 UN 정상회의장 당당 난입",
                  createdAt: "2026-07-24 13:04"
                }
              }
            },
            {
              id: "act2_5-ch4-p2",
              activeVersion: "v2.0",
              commentary: "POINTING 프로토콜 재난 분석 통합 수식 공개",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "POINTING 프로토콜 재난 통합 수식 제시",
                  createdAt: "2026-07-24 13:04"
                }
              }
            },
            {
              id: "act2_5-ch4-p3",
              activeVersion: "v2.0",
              commentary: "18개월 후 본진(Main Quake) 파열과 게르첸슈타인 전자기 방사선 불바다 멸망 경고",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "18개월 본진 파열 및 인류 멸망 카운트다운",
                  createdAt: "2026-07-24 13:04"
                }
              }
            },
            {
              id: "act2_5-ch4-p4",
              activeVersion: "v2.0",
              commentary: "초거대 흑연색 원반형 방주 '오디세우스' 공개와 프로젝트 오디세우스의 개막",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "방주 오디세우스 공개 및 시공간 건축 프로젝트 개막",
                  createdAt: "2026-07-24 13:04"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    },
    {
      number: 4,
      title: "제 4 막: 시공간의 건축가들",
      summary: "원작 논문 Part III 반영 - 게르첸슈타인 효과(Gertsenshtein Effect), 거시적 위상 상쇄 방어막(-∞ + ∞ = 0), 거시적 위상 절단(Macroscopic Topological Pinch-off) 및 새로운 다중 우주(Multiverse)로의 도약 피날레",
      theory: "게르첸슈타인 공명 효과(중력파 HFGW → 자기장 매개 100% 광자/FRB 불바다 변환), 카멜레온 반중력 드라이브(w → -1), 거시적 위상 상쇄 방어막 lim_{\\Delta\\theta \\to \\pi} (V~_μν^(1) + V~_μν^(2)) ⇒ \\nabla_\\lambda (\\rho_{vib} u_{drift}^\\lambda) = 0 (-∞ + ∞ = 0), 공간 파도 서핑(Surfing), 거시적 위상 절단(Macroscopic Topological Pinch-off) 및 닫힌 우주 자가 팽창(Multiverse).",
      story: "18개월 후 우주 단층 파열로 초고주파 중력파(HFGW)가 게르첸슈타인 효과를 일으켜 지구가 핏빛 FRB 불바다가 됨. 직경 5km 원반형 방주 오디세우스가 카멜레온 반중력 드라이브(w → -1)로 이륙하여, 이륙을 포기하고 지상에서 특이점 무한대 인력(-∞)을 역위상 원심력(+∞)으로 튕겨내는 전지구적 상쇄 간섭(-∞ + ∞ = 0) 방어막을 전개함. 후방 공간 탯줄이 완전히 끊어지는 거시적 위상 절단(Topological Pinch-off)을 거쳐 낯선 별빛 아래 새로운 다중 우주(Multiverse)를 개척함.",
      chapters: [
        {
          number: 1,
          title: "제 1 장: 18개월 후 카운트다운과 방주 '오디세우스'",
          synopsis: '',
          scenes: [
            {
              id: "scene-8b2b8d5d",
              number: 1,
              paragraphs: [
            {
              id: "act3-ch1-p1",
              activeVersion: "v3.0",
              commentary: "18개월 후 직경 5km 원반형 방주 오디세우스 건조와 PTA 노이즈 임계점 Scrit 돌파",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "18개월 카운트다운 및 방주 오디세우스 완성",
                  createdAt: "2026-07-24 13:05"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 2,
          title: "제 2 장: 게르첸슈타인 핏빛 불바다와 종말",
          synopsis: '',
          scenes: [
            {
              id: "scene-33fee0fd",
              number: 1,
              paragraphs: [
            {
              id: "act3-ch2-p1",
              activeVersion: "v3.0",
              commentary: "게르첸슈타인 공명 효과로 대기권 전체가 수백만 개 태양의 핏빛 FRB 불바다로 변환",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "게르첸슈타인 효과 대기권 FRB 불바다 종말",
                  createdAt: "2026-07-24 13:05"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "제 3 장: 오디세우스 엔진 실패와 지구 방어막(Shield) 전환",
          synopsis: '',
          scenes: [
            {
              id: "scene-7f936348",
              number: 1,
              paragraphs: [
            {
              id: "act3-ch3-p1",
              activeVersion: "v3.0",
              commentary: "오디세우스 엔진 미완성과 이안의 거시적 상쇄 방어막 제안",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 오디세우스 엔진 실패와 지구 단위 위상 방어막(Shield)으로의 발상 전환",
                  createdAt: "2026-08-01 14:44"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "카멜레온 반중력 드라이브 이륙 및 전방 마디 특이점 직면",
                  createdAt: "2026-07-24 13:05"
                }
              }
            },
            {
              id: "act3-ch3-p2",
              activeVersion: "v5.0",
              commentary: "광학 펄스를 통한 결함 극복과 고요한 대수적 상쇄(Algebraic Cancellation)의 기적",
              versions: {
                "v5.0": {
                  version: "v5.0",
                  content: '',
                  note: "v5.0: 위상 미끄러짐 결함 위기와 광학 펄스 극복, 그리고 소름 끼치도록 고요한 대수적 상쇄(지퍼) 묘사 추가",
                  createdAt: "2026-08-02 05:20"
                },
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 지구를 감싸는 거대 인공 우주 지진과 상쇄 간섭의 기하학적 승리",
                  createdAt: "2026-08-01 14:44"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "-∞ + ∞ = 0 위상 방어막 가동과 완벽한 공간 파도 서핑",
                  createdAt: "2026-07-24 13:05"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 4,
          title: "제 4 장: 떨어진 위성과 텐서의 닻 (인공 암흑 물질)",
          synopsis: '',
          scenes: [
            {
              id: "scene-e1074906",
              number: 1,
              paragraphs: [
            {
              id: "act3-ch4-p1",
              activeVersion: "v5.0",
              commentary: "다중 우주 분리의 경외감과 곧바로 닥쳐오는 물리적 질량(달) 추락의 공포",
              versions: {
                "v5.0": {
                  version: "v5.0",
                  content: '',
                  note: "v5.0: 다중 우주가 탄생하는 위상 꼬집기의 경외감과 직후 달이 추락하는 극단적 공포의 대비 추가",
                  createdAt: "2026-08-02 05:20"
                },
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 우주 지진의 여파로 궤도를 이탈해 지구로 추락하는 달",
                  createdAt: "2026-08-01 14:45"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "거시적 위상 절단(Topological Pinch-off) 발생",
                  createdAt: "2026-07-24 13:05"
                }
              }
            },
            {
              id: "act3-ch4-p2",
              activeVersion: "v4.0",
              commentary: "달을 주차시킨 인공 암흑 물질 닻과 그 대가로 발생한 극단적 조석력의 해일",
              versions: {
                "v4.0": {
                  version: "v4.0",
                  content: '',
                  note: "v4.0: 달 주차 과정에서 발생한 처절한 부작용(극단적 조석력과 메가 쓰나미) 묘사 추가",
                  createdAt: "2026-08-01 15:44"
                },
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 인공 암흑 물질 중력 닻(Gravity Anchor)을 통한 달의 강제 주차 선언",
                  createdAt: "2026-08-01 14:45"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "소설 피날레: 새로운 다중 우주(Multiverse)의 탄생과 항해",
                  createdAt: "2026-07-24 13:05"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    },
    {
      number: 5,
      title: "에필로그: 텐서의 창세기 (Genesis of Tensors)",
      summary: "원작 논문 Part IV 반영 - 4번째 논문: 강입자(Baryon) 구조의 기하학적 매듭(Skyrme 감김 수 n) 위상 유추 모델, 720도(4π) 핑켈스타인-루빈스타인 제약 공간 비틀림으로 허공에서 첫 수소 원자 창조 및 학술 논문 4부작 아카이브 연동 완결",
      theory: "스카름 위상 감김 B = (1 / 24π²) ∫ d³x ε_ijk Tr(L_i L_j L_k) = n (n ∈ ℤ), SU(3) 맛깔 집단-모드 (3_topo ⊗ 3_topo ⊗ 3_topo → 10 ⊕ 8 ⊕ 1), 핑켈스타인-루빈스타인 720도(4π) 위상 비틀림 매듭(Knot) 및 텅 빈 진공에서 바리온(강입자) 질량 창조.",
      story: "우주 지진과 달의 추락을 막아내고 살아남은 인류. 그러나 파괴된 생태계와 자원 고갈이라는 현실적 절망이 찾아옴. 이안이 4번째 논문의 스카름 감김 수 수식을 가동해, 방주 위상 제어기로 텅 빈 공간 유체를 720도(4π)로 비틀어 꼬아 허공에서 깨끗한 물과 산소를 창조함. 인류가 상처 입은 지구를 직접 치유하는 진정한 시공간의 건축가(창조주)로 거듭나며 대단원의 막을 내림.",
      chapters: [
        {
          number: 1,
          title: "제 1 장: 상처 입은 지구와 세라의 절망",
          synopsis: '',
          scenes: [
            {
              id: "scene-0119f799",
              number: 1,
              paragraphs: [
            {
              id: "epilogue-ch1-p1",
              activeVersion: "v3.0",
              commentary: "상처 입은 지구와 문명 재건의 막막함, 세라의 절망",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 재난 이후 파괴된 지구의 생태계와 자원 고갈 위기",
                  createdAt: "2026-08-01 15:14"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "에필로그: 텅 빈 아기 우주와 세라의 질문",
                  createdAt: "2026-07-24 13:06"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 2,
          title: "제 2 장: 스카름 위상 감김과 강입자 창조 수식",
          synopsis: '',
          scenes: [
            {
              id: "scene-ce8b9ead",
              number: 1,
              paragraphs: [
            {
              id: "epilogue-ch2-p1",
              activeVersion: "v3.0",
              commentary: "채굴이 아닌 '창조'의 선언, 이안의 4번째 논문 위상 감김 수식",
              versions: {
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 물질은 공간의 매듭이라는 깨달음과 4부 논문 수식을 통한 질량 창조 선언",
                  createdAt: "2026-08-01 15:14"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "스카름 감김 수(Winding Number n) 수식 및 공간 매듭 질량 창조 원리",
                  createdAt: "2026-07-24 13:06"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 3,
          title: "제 3 장: 생명의 비 창조와 시공간의 건축가들",
          synopsis: '',
          scenes: [
            {
              id: "scene-69b01c1a",
              number: 1,
              paragraphs: [
            {
              id: "epilogue-ch3-p1",
              activeVersion: "v4.0",
              commentary: "축적된 우주 지진 에너지를 활용한 무에서의 물질(물, 산소) 창조와 진정한 시공간의 건축가 탄생",
              versions: {
                "v4.0": {
                  version: "v4.0",
                  content: '',
                  note: "v4.0: E=mc² 원리를 기반으로 우주 지진 방어 시 축적된 에너지를 질량 창조에 사용하여 하드 SF 핍진성 완성",
                  createdAt: "2026-08-01 15:44"
                },
                "v3.0": {
                  version: "v3.0",
                  content: '',
                  note: "v3.0: 허공에서 물과 산소를 창조하여 지구를 치유하는 시공간의 건축가들",
                  createdAt: "2026-08-01 15:14"
                },
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "720도 공간 매듭으로 첫 수소 원자 창조 성취",
                  createdAt: "2026-07-24 13:06"
                }
              }
            }
          ]
            }
          ]
        },
        {
          number: 4,
          title: "제 4 장: 원작 논문 4부작 학술 아카이브 연동 [완결]",
          synopsis: '',
          scenes: [
            {
              id: "scene-3b7ef97a",
              number: 1,
              paragraphs: [
            {
              id: "epilogue-ch4-p1",
              activeVersion: "v2.0",
              commentary: "소설 완결 및 원작 논문 4부작(Part I~IV) [DOI: 10.5281/zenodo.21438016] 연동 피날레",
              versions: {
                "v2.0": {
                  version: "v2.0",
                  content: '',
                  note: "소설 완결 및 원작 4부작 논문 아카이브 매핑",
                  createdAt: "2026-07-24 13:06"
                }
              }
            }
          ]
            }
          ]
        }
      ]
    }
  ]
};

export const novelsMap: Record<string, NovelDetails> = {
  [initialNovelData.slug]: initialNovelData
};


export function getParagraphText(
  paragraph: NovelParagraph,
  versionKey: string
): string {
  if (paragraph.versions[versionKey]) {
    return paragraph.versions[versionKey].content;
  }
  if (paragraph.versions[paragraph.activeVersion]) {
    return paragraph.versions[paragraph.activeVersion].content;
  }
  const keys = Object.keys(paragraph.versions);
  return keys.length > 0 ? paragraph.versions[keys[keys.length - 1]].content : "";
}

export function getSceneTitle(
  scene: NovelScene,
  customVersionMap?: Record<string, string>
): string {
  // 사용자가 명시적으로 지은 진짜 제목인지 확인 (플레이스홀더성 제목 제외)
  const isPlaceholderTitle = !scene.title || scene.title === '새 장면' || scene.title.startsWith('SCENE ');
  if (!isPlaceholderTitle) return scene.title;
  
  if (scene.paragraphs && scene.paragraphs.length > 0) {
    const firstParagraph = scene.paragraphs[0];
    const versionKey = customVersionMap ? customVersionMap[firstParagraph.id] : undefined;
    const text = getParagraphText(firstParagraph, versionKey || firstParagraph.activeVersion).trim();
    
    if (text) {
      // 1. 첫 번째 줄(Line break 기준)만 가져오기
      let firstLine = text.split('\n')[0].trim();
      
      // 2. 마크다운 헤더(### 등) 기호 제거
      firstLine = firstLine.replace(/^#+\s*/, '').trim();
      
      // 3. 만약 줄 전체가 대괄호 [ ] 로 감싸져 있다면 제거 (예: [Scene 1: Title])
      firstLine = firstLine.replace(/^\[(.*?)\]$/, '$1').trim();
      
      // 4. 문장 부호 분리 로직 (첫 줄이 너무 길 경우에만 마침표 등으로 자르기)
      const sentenceMatch = firstLine.match(/^.*?[.?!](?:\s|$)/);
      let title = firstLine;
      
      if (title.length > 50 && sentenceMatch) {
         title = sentenceMatch[0].trim();
      }
      
      if (title.length > 40) {
        title = title.substring(0, 40) + '...';
      }
      
      if (title) return title;
    }
  }
  
  return `SCENE ${scene.number}`;
}


export function addParagraphVersion(
  novel: NovelDetails,
  paragraphId: string,
  newVersionKey: string,
  content: string,
  note?: string,
  author?: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  for (const act of updatedNovel.acts) {
    for (const ch of act.chapters) {
      for (const scene of ch.scenes || []) {
        for (const p of scene.paragraphs || []) {
          if (p.id === paragraphId) {
            p.versions[newVersionKey] = {
              version: newVersionKey,
              content,
              note: note || "새 버전 업데이트",
              createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
              author: author || updatedNovel.author
            };
            p.activeVersion = newVersionKey;
          }
        }
      }
    }
  }

  if (!updatedNovel.versionHistory.includes(newVersionKey)) {
    updatedNovel.versionHistory.push(newVersionKey);
    updatedNovel.versionHistory.sort();
  }

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function addParagraphAiComment(
  novel: NovelDetails,
  paragraphId: string,
  targetVersion: string,
  prompt: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  for (const act of updatedNovel.acts) {
    for (const ch of act.chapters) {
      for (const scene of ch.scenes || []) {
        for (const p of scene.paragraphs || []) {
          if (p.id === paragraphId) {
            if (!p.aiPrompts) {
              p.aiPrompts = [];
              if (p.aiPrompt) {
                p.aiPrompts.push({
                  id: crypto.randomUUID(),
                  targetVersion: 'v1.0 (Legacy)',
                  prompt: p.aiPrompt,
                  createdAt: new Date().toISOString()
                });
              }
            }
            p.aiPrompts.push({
              id: crypto.randomUUID(),
              targetVersion,
              prompt,
              createdAt: new Date().toISOString()
            });
            p.aiPrompt = prompt; 
          }
        }
      }
    }
  }

  return updatedNovel;
}

export function deleteParagraph(
  novel: NovelDetails,
  paragraphId: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  for (const act of updatedNovel.acts) {
    for (const ch of act.chapters) {
      for (const scene of ch.scenes || []) {
        if (!scene.paragraphs) continue;
        const initialLength = scene.paragraphs.length;
        scene.paragraphs = scene.paragraphs.filter(p => p.id !== paragraphId);
        if (scene.paragraphs.length !== initialLength) {
          updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
          return updatedNovel;
        }
      }
    }
  }

  return updatedNovel;
}

export function insertParagraphAfter(
  novel: NovelDetails,
  targetParagraphId: string,
  initialContent: string = '(새로운 단락 내용을 입력하세요)'
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  for (const act of updatedNovel.acts) {
    for (const ch of act.chapters) {
      for (const scene of ch.scenes || []) {
        if (!scene.paragraphs) continue;
        const targetIndex = scene.paragraphs.findIndex(p => p.id === targetParagraphId);
        if (targetIndex !== -1) {
          const isEnglish = updatedNovel.slug.endsWith('-en');
          const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
          
          const newParagraphId = `p-${crypto.randomUUID()}`;
          const newParagraph: NovelParagraph = {
            id: newParagraphId,
            activeVersion: defaultVer,
            versions: {
              [defaultVer]: {
                version: defaultVer,
                content: initialContent,
                note: '단락 분리/추가',
                createdAt: new Date().toISOString().substring(0, 16)
              }
            },
            aiPrompts: []
          };
          
          scene.paragraphs.splice(targetIndex + 1, 0, newParagraph);
          updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
          return updatedNovel;
        }
      }
    }
  }

  return updatedNovel;
}

export function insertParagraphBefore(
  novel: NovelDetails,
  targetParagraphId: string,
  initialContent: string = '(새로운 단락 내용을 입력하세요)'
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  for (const act of updatedNovel.acts) {
    for (const ch of act.chapters) {
      for (const scene of ch.scenes || []) {
        if (!scene.paragraphs) continue;
        const targetIndex = scene.paragraphs.findIndex(p => p.id === targetParagraphId);
        if (targetIndex !== -1) {
          const isEnglish = updatedNovel.slug.endsWith('-en');
          const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
          
          const newParagraphId = `p-${crypto.randomUUID()}`;
          const newParagraph: NovelParagraph = {
            id: newParagraphId,
            activeVersion: defaultVer,
            versions: {
              [defaultVer]: {
                version: defaultVer,
                content: initialContent,
                note: '단락 분리/추가 (이전)',
                createdAt: new Date().toISOString().substring(0, 16)
              }
            },
            aiPrompts: []
          };
          
          scene.paragraphs.splice(targetIndex, 0, newParagraph);
          updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
          return updatedNovel;
        }
      }
    }
  }

  return updatedNovel;
}

export function insertChapterAfter(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const actIndex = updatedNovel.acts.findIndex(a => a.number === targetActNumber);
  if (actIndex === -1) return updatedNovel;

  const act = updatedNovel.acts[actIndex];
  const chapterIndex = act.chapters.findIndex(c => c.number === targetChapterNumber);
  if (chapterIndex === -1) return updatedNovel;

  const isEnglish = updatedNovel.slug.endsWith('-en');
  const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
  const newParagraphId = `p-${crypto.randomUUID()}`;
  
  const newChapter: NovelChapter = {
    number: -1,
    title: `새 챕터 (수정해 주세요)`,
    synopsis: '',
    scenes: [
      {
        id: `scene-${crypto.randomUUID()}`,
        number: 1,
        paragraphs: [
          {
            id: newParagraphId,
            activeVersion: defaultVer,
            versions: {
              [defaultVer]: {
                version: defaultVer,
                content: '',
                note: '챕터 생성',
                createdAt: new Date().toISOString().substring(0, 16)
              }
            },
            aiPrompts: []
          }
        ]
      }
    ]
  };

  act.chapters.splice(chapterIndex + 1, 0, newChapter);
  act.chapters.forEach((c, idx) => {
    c.number = idx + 1;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function insertChapterBefore(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const actIndex = updatedNovel.acts.findIndex(a => a.number === targetActNumber);
  if (actIndex === -1) return updatedNovel;

  const act = updatedNovel.acts[actIndex];
  const chapterIndex = act.chapters.findIndex(c => c.number === targetChapterNumber);
  if (chapterIndex === -1) return updatedNovel;

  const isEnglish = updatedNovel.slug.endsWith('-en');
  const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
  const newParagraphId = `p-${crypto.randomUUID()}`;

  const newChapter: NovelChapter = {
    number: -1,
    title: `새 챕터 (수정해 주세요)`,
    synopsis: '',
    scenes: [
      {
        id: `scene-${crypto.randomUUID()}`,
        number: 1,
        paragraphs: [
          {
            id: newParagraphId,
            activeVersion: defaultVer,
            versions: {
              [defaultVer]: {
                version: defaultVer,
                content: '',
                note: '챕터 생성',
                createdAt: new Date().toISOString().substring(0, 16)
              }
            },
            aiPrompts: []
          }
        ]
      }
    ]
  };

  act.chapters.splice(chapterIndex, 0, newChapter);
  act.chapters.forEach((c, idx) => {
    c.number = idx + 1;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function deleteChapter(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const actIndex = updatedNovel.acts.findIndex(a => a.number === targetActNumber);
  if (actIndex === -1) return updatedNovel;

  const act = updatedNovel.acts[actIndex];
  act.chapters = act.chapters.filter(c => c.number !== targetChapterNumber);
  act.chapters.forEach((c, idx) => {
    c.number = idx + 1;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function insertActAfter(
  novel: NovelDetails,
  targetActNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  const actIndex = updatedNovel.acts.findIndex(a => a.number === targetActNumber);
  if (actIndex === -1) return updatedNovel;

  const isEnglish = updatedNovel.slug.endsWith('-en');
  const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
  const newParagraphId = `p-${crypto.randomUUID()}`;

  const newAct: NovelAct = {
    number: -1,
    title: `새로운 막 (수정해 주세요)`,
    summary: '',
    chapters: [
      {
        number: 1,
        title: `제 1 장`,
        synopsis: '',
        scenes: [
          {
            id: `scene-${crypto.randomUUID()}`,
            number: 1,
            paragraphs: [
              {
                id: newParagraphId,
                activeVersion: defaultVer,
                versions: {
                  [defaultVer]: {
                    version: defaultVer,
                    content: '',
                    note: '막 생성',
                    createdAt: new Date().toISOString().substring(0, 16)
                  }
                },
                aiPrompts: []
              }
            ]
          }
        ]
      }
    ]
  };

  updatedNovel.acts.splice(actIndex + 1, 0, newAct);
  updatedNovel.acts.forEach((a, idx) => {
    a.number = idx;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function insertActBefore(
  novel: NovelDetails,
  targetActNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  const actIndex = updatedNovel.acts.findIndex(a => a.number === targetActNumber);
  if (actIndex === -1) return updatedNovel;

  const isEnglish = updatedNovel.slug.endsWith('-en');
  const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';
  const newParagraphId = `p-${crypto.randomUUID()}`;

  const newAct: NovelAct = {
    number: -1,
    title: `새로운 막 (수정해 주세요)`,
    summary: '',
    chapters: [
      {
        number: 1,
        title: `제 1 장`,
        synopsis: '',
        scenes: [
          {
            id: `scene-${crypto.randomUUID()}`,
            number: 1,
            paragraphs: [
              {
                id: newParagraphId,
                activeVersion: defaultVer,
                versions: {
                  [defaultVer]: {
                    version: defaultVer,
                    content: '',
                    note: '막 생성',
                    createdAt: new Date().toISOString().substring(0, 16)
                  }
                },
                aiPrompts: []
              }
            ]
          }
        ]
      }
    ]
  };

  updatedNovel.acts.splice(actIndex, 0, newAct);
  updatedNovel.acts.forEach((a, idx) => {
    a.number = idx;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function deleteAct(
  novel: NovelDetails,
  targetActNumber: number
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  updatedNovel.acts = updatedNovel.acts.filter(a => a.number !== targetActNumber);
  updatedNovel.acts.forEach((a, idx) => {
    a.number = idx;
  });

  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function updateActMetadata(
  novel: NovelDetails,
  targetActNumber: number,
  title: string,
  summary?: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  const act = updatedNovel.acts.find(a => a.number === targetActNumber);
  if (act) {
    act.title = title;
    if (summary !== undefined) act.summary = summary;
    updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  }
  return updatedNovel;
}

export function updateChapterMetadata(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number,
  title: string,
  synopsis?: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  const act = updatedNovel.acts.find(a => a.number === targetActNumber);
  if (act) {
    const ch = act.chapters.find(c => c.number === targetChapterNumber);
    if (ch) {
      ch.title = title;
      if (synopsis !== undefined) ch.synopsis = synopsis;
      updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
    }
  }
  return updatedNovel;
}

export function addCharacter(novel: NovelDetails): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.characters) updatedNovel.characters = [];
  updatedNovel.characters.push({
    id: `char-${crypto.randomUUID()}`,
    name: "새 캐릭터",
    role: "역할",
    tagline: "태그라인",
    description: "설명"
  });
  return updatedNovel;
}

export function updateCharacter(
  novel: NovelDetails,
  id: string,
  updates: Partial<CharacterDetails>
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  const idx = updatedNovel.characters.findIndex(c => c.id === id);
  if (idx !== -1) {
    updatedNovel.characters[idx] = { ...updatedNovel.characters[idx], ...updates };
  }
  return updatedNovel;
}

export function deleteCharacter(novel: NovelDetails, id: string): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  updatedNovel.characters = updatedNovel.characters.filter(c => c.id !== id);
  return updatedNovel;
}

export function addScene(novel: NovelDetails): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.scenes) updatedNovel.scenes = [];
  updatedNovel.scenes.push({
    id: `scene-${crypto.randomUUID()}`,
    title: "새로운 장면",
    position: "위치/시점",
    background: "배경",
    relationship: "관계/상황",
    narrative: "서사적 의미"
  });
  return updatedNovel;
}

export function updateScene(
  novel: NovelDetails,
  id: string,
  updates: Partial<SceneDetails>
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.scenes) return updatedNovel;
  const idx = updatedNovel.scenes.findIndex(s => s.id === id);
  if (idx !== -1) {
    updatedNovel.scenes[idx] = { ...updatedNovel.scenes[idx], ...updates };
  }
  return updatedNovel;
}

export function deleteScene(novel: NovelDetails, id: string): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.scenes) return updatedNovel;
  updatedNovel.scenes = updatedNovel.scenes.filter(s => s.id !== id);
  return updatedNovel;
}

export function addLocation(novel: NovelDetails): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.locations) updatedNovel.locations = [];
  updatedNovel.locations.push({
    id: `loc-${crypto.randomUUID()}`,
    name: "새 장소",
    description: "장소 설명",
    visualTraits: "시각적 특징",
    importance: "중요도"
  });
  return updatedNovel;
}

export function updateLocation(
  novel: NovelDetails,
  id: string,
  updates: Partial<LocationDetails>
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.locations) return updatedNovel;
  const idx = updatedNovel.locations.findIndex(s => s.id === id);
  if (idx !== -1) {
    updatedNovel.locations[idx] = { ...updatedNovel.locations[idx], ...updates };
  }
  return updatedNovel;
}

export function deleteLocation(novel: NovelDetails, id: string): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));
  if (!updatedNovel.locations) return updatedNovel;
  updatedNovel.locations = updatedNovel.locations.filter(s => s.id !== id);
  return updatedNovel;
}

// NovelScene CRUD functions
export function insertNovelSceneAfter(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number,
  targetSceneId: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const act = updatedNovel.acts.find(a => a.number === targetActNumber);
  if (!act) return updatedNovel;
  
  const ch = act.chapters.find(c => c.number === targetChapterNumber);
  if (!ch || !ch.scenes) return updatedNovel;

  const isEnglish = updatedNovel.slug.endsWith('-en');
  const defaultVer = isEnglish ? 'v_en-0.0.1' : 'v1.0';

  const sceneIndex = ch.scenes.findIndex(s => s.id === targetSceneId);
  const newScene: NovelScene = {
    id: `scene-${crypto.randomUUID()}`,
    number: -1, // will renumber
    title: `새 장면`,
    paragraphs: [
      {
        id: `p-${crypto.randomUUID()}`,
        activeVersion: defaultVer,
        versions: {
          [defaultVer]: {
            version: defaultVer,
            content: '',
            note: '씬 생성',
            createdAt: new Date().toISOString().substring(0, 16)
          }
        },
        aiPrompts: []
      }
    ]
  };

  if (sceneIndex === -1) {
    ch.scenes.push(newScene);
  } else {
    ch.scenes.splice(sceneIndex + 1, 0, newScene);
  }
  
  ch.scenes.forEach((s, idx) => s.number = idx + 1);
  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function deleteNovelScene(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number,
  sceneId: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const act = updatedNovel.acts.find(a => a.number === targetActNumber);
  if (!act) return updatedNovel;
  
  const ch = act.chapters.find(c => c.number === targetChapterNumber);
  if (!ch || !ch.scenes) return updatedNovel;

  ch.scenes = ch.scenes.filter(s => s.id !== sceneId);
  ch.scenes.forEach((s, idx) => s.number = idx + 1);
  
  updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  return updatedNovel;
}

export function updateNovelSceneMetadata(
  novel: NovelDetails,
  targetActNumber: number,
  targetChapterNumber: number,
  sceneId: string,
  title: string
): NovelDetails {
  const updatedNovel: NovelDetails = JSON.parse(JSON.stringify(novel));

  const act = updatedNovel.acts.find(a => a.number === targetActNumber);
  if (!act) return updatedNovel;
  
  const ch = act.chapters.find(c => c.number === targetChapterNumber);
  if (!ch || !ch.scenes) return updatedNovel;

  const scene = ch.scenes.find(s => s.id === sceneId);
  if (scene) {
    scene.title = title;
    updatedNovel.updatedAt = new Date().toISOString().substring(0, 10);
  }
  
  return updatedNovel;
}
