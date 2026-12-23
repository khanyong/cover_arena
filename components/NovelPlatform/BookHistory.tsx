import Link from 'next/link';
import {
  BOOK2_LESSONS,
  HISTORY_METRICS,
  HISTORY_PHASES,
  HISTORY_REVISION,
  HISTORY_SNAPSHOT_DATE,
  SCENE_GROWTH_SERIES,
  TOP_REVISED_SCENES,
} from '../../lib/novel-reader/book1-history';
import styles from './BookHistory.module.css';

interface BookHistoryProps {
  language: 'ko' | 'en';
  buildSceneHref: (sceneId: string) => string;
  readableSceneIds?: Set<string>;
}

const CHART_W = 620;
const CHART_H = 210;
const PAD_L = 42;
const PAD_R = 24;
const PAD_T = 24;
const PAD_B = 42;

export default function BookHistory({ language, buildSceneHref, readableSceneIds }: BookHistoryProps) {
  const isEn = language === 'en';
  const maxScenes = 72;
  const minScenes = 16;
  const maxReleases = Math.max(...TOP_REVISED_SCENES.map((s) => s.releases));

  const plotW = CHART_W - PAD_L - PAD_R;
  const plotH = CHART_H - PAD_T - PAD_B;
  const xAt = (idx: number) => PAD_L + (idx / (SCENE_GROWTH_SERIES.length - 1)) * plotW;
  const yAt = (val: number) => PAD_T + plotH - ((val - minScenes) / (maxScenes - minScenes)) * plotH;

  const stepLinePath = SCENE_GROWTH_SERIES.map((pt, i) => {
    const x = xAt(i).toFixed(1);
    const y = yAt(pt.scenes).toFixed(1);
    if (i === 0) return `M ${x} ${y}`;
    const prevY = yAt(SCENE_GROWTH_SERIES[i - 1].scenes).toFixed(1);
    return `L ${x} ${prevY} L ${x} ${y}`;
  }).join(' ');

  const areaPath =
    `${stepLinePath} L ${xAt(SCENE_GROWTH_SERIES.length - 1).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} ` +
    `L ${xAt(0).toFixed(1)} ${(PAD_T + plotH).toFixed(1)} Z`;

  return (
    <section className={styles.wrap} aria-label={isEn ? 'Book I Revision History' : '제1권 개정 히스토리'}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          {isEn
            ? `Appendix · Production Log (rev ${HISTORY_REVISION} · ${HISTORY_SNAPSHOT_DATE})`
            : `부록 · 집필 및 개정 히스토리 (rev ${HISTORY_REVISION} · ${HISTORY_SNAPSHOT_DATE} 기준)`}
        </p>
        <h1 className={styles.title}>
          {isEn ? 'Book I Revision History & Book II Notes' : '제1권 완성 히스토리 — 편집·수정·대개편 기록'}
        </h1>
        <p className={styles.subtitle}>
          {isEn
            ? 'Verified production milestones reconstructed from Git history, ros-reader-store revisions, immutable release blobs, Notion backups, and revision logs — archived as a working reference for Book II.'
            : 'Git 이력, ros-reader-store 공식 리비전, 불변 스냅샷, 노션 백업 및 감사 기록에서 실측한 제1권 완성 과정입니다. 제2권 집필 시 기준선·검증 루틴·미해결 복선 관리에 바로 참고할 수 있도록 정리했습니다.'}
        </p>
      </header>

      <div className={styles.kpiGrid}>
        {HISTORY_METRICS.map((m) => (
          <div key={m.label.en} className={styles.kpiCard}>
            <p className={styles.kpiValue}>{m.value[language]}</p>
            <p className={styles.kpiLabel}>{m.label[language]}</p>
            <p className={styles.kpiNote}>{m.note[language]}</p>
          </div>
        ))}
      </div>

      <div className={styles.twoCol}>
        <div className={styles.sectionCard} style={{ marginBottom: 0 }}>
          <h2 className={styles.sectionTitle}>
            {isEn ? 'Scene Expansion Curve (23 → 68)' : '장면 수 확장 추이 (23 → 68장면)'}
          </h2>
          <p className={styles.sectionSub}>
            {isEn
              ? `Each step corresponds to a verified ros-reader-store milestone (rev 001–${HISTORY_REVISION}).`
              : `ros-reader-store 리비전별 실제 장면 확장 및 출판 정본화 단계 (rev 001 → rev ${HISTORY_REVISION}).`}
          </p>
          <div className={styles.chartScroll}>
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              width="100%"
              style={{ minWidth: 460, display: 'block' }}
              role="img"
              aria-label={isEn ? 'Step chart of scene growth from 23 to 68' : '23장면에서 68장면으로의 확장 그래프'}
            >
              <defs>
                <linearGradient id="rosHistFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[20, 35, 50, 65].map((tick) => (
                <g key={tick}>
                  <line
                    x1={PAD_L}
                    y1={yAt(tick)}
                    x2={CHART_W - PAD_R}
                    y2={yAt(tick)}
                    stroke="currentColor"
                    strokeOpacity={0.1}
                    strokeDasharray="3 4"
                  />
                  <text
                    x={PAD_L - 8}
                    y={yAt(tick) + 4}
                    textAnchor="end"
                    fontSize={10}
                    fill="currentColor"
                    opacity={0.55}
                  >
                    {tick}
                  </text>
                </g>
              ))}

              <path d={areaPath} fill="url(#rosHistFill)" />
              <path d={stepLinePath} fill="none" stroke="#7c3aed" strokeWidth={2.6} strokeLinejoin="round" />

              {SCENE_GROWTH_SERIES.map((pt, i) => {
                const cx = xAt(i);
                const cy = yAt(pt.scenes);
                const showLabel = i === 0 || i === 1 || i === 5 || i === 9 || i === SCENE_GROWTH_SERIES.length - 1;
                return (
                  <g key={pt.rev}>
                    <circle cx={cx} cy={cy} r={4.2} fill="#2563eb" stroke="var(--surface)" strokeWidth={1.6}>
                      <title>{`rev ${pt.rev} (${pt.date}): ${pt.scenes} · ${pt.note[language]}`}</title>
                    </circle>
                    {showLabel && (
                      <text
                        x={cx}
                        y={cy - 10}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={700}
                        fill="currentColor"
                      >
                        {pt.scenes}
                      </text>
                    )}
                    {showLabel && (
                      <text
                        x={cx}
                        y={CHART_H - 18}
                        textAnchor="middle"
                        fontSize={9.2}
                        fill="currentColor"
                        opacity={0.65}
                      >
                        {`r${pt.rev}`}
                      </text>
                    )}
                    {showLabel && (
                      <text
                        x={cx}
                        y={CHART_H - 6}
                        textAnchor="middle"
                        fontSize={8.4}
                        fill="currentColor"
                        opacity={0.45}
                      >
                        {pt.date}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className={styles.sectionCard} style={{ marginBottom: 0 }}>
          <h2 className={styles.sectionTitle}>
            {isEn ? 'Most-Revised Scenes (Snapshots)' : '최다 개정 장면 TOP 6'}
          </h2>
          <p className={styles.sectionSub}>
            {isEn
              ? 'Ranked by immutable scene-release blobs inside ros-reader-store/releases.'
              : '불변 릴리스 스냅샷(releases/*.json) 누적 횟수 기준.'}
          </p>
          <ul className={styles.barList}>
            {TOP_REVISED_SCENES.map((sc) => {
              const pct = Math.round((sc.releases / maxReleases) * 100);
              const canJump = !readableSceneIds || readableSceneIds.has(sc.id);
              return (
                <li key={sc.id} className={styles.barItem}>
                  <div className={styles.barHeader}>
                    {canJump ? (
                      <Link href={buildSceneHref(sc.id)} className={styles.barLink}>
                        <span className={styles.barCode}>{sc.id}</span>
                        <span className={styles.barName}>{sc.title[language]}</span>
                      </Link>
                    ) : (
                      <>
                        <span className={styles.barCode}>{sc.id}</span>
                        <span className={styles.barName}>{sc.title[language]}</span>
                      </>
                    )}
                  </div>
                  <span className={styles.barCount}>{sc.releases}{isEn ? '' : '회'}</span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>
          {isEn
            ? `Editorial Phases (${HISTORY_PHASES.length} Stages)`
            : `시기별 대대적 업데이트 ${HISTORY_PHASES.length}단계`}
        </h2>
        <p className={styles.sectionSub}>
          {isEn
            ? 'How Book I evolved from early structural scripts to a 68-scene bilingual edition.'
            : '초기 일괄 개편 스크립트에서 전 68장면 영·한 정본 및 연대기 완성까지.'}
        </p>
        <ol className={styles.phaseList}>
          {HISTORY_PHASES.map((ph) => (
            <li key={ph.id} className={styles.phaseCard}>
              <div className={styles.phaseMeta}>
                <span className={styles.phaseBadge}>{ph.badge}</span>
                <span className={styles.phasePeriod}>{ph.period}</span>
              </div>
              <h3 className={styles.phaseTitle}>{ph.title[language]}</h3>
              <p className={styles.phaseSummary}>{ph.summary[language]}</p>
              <ul className={styles.phaseBullets}>
                {ph.bullets.map((b, i) => (
                  <li key={i}>{b[language]}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <aside className={styles.handoffBox} aria-label={isEn ? 'Reference notes for Book II' : '제2권 집필 참고 노트'}>
        <h2 className={styles.sectionTitle}>
          {isEn ? 'Carry-Forward Checklist for Book II' : '제2권 집필 시 챙길 기준 메모'}
        </h2>
        <ul className={styles.handoffList}>
          {BOOK2_LESSONS.map((item, i) => (
            <li key={i}>{item[language]}</li>
          ))}
        </ul>
      </aside>

      <aside className={styles.footerNote}>
        {isEn
          ? 'Note: Release-blob counts (3,591) reflect ros-reader-store snapshots through rev 115 (including early full-book sync passes). Main-session edit/write calls (1,198/311) and Vercel deployments (145, through rev 115 deploy dpl_yftD57Xw1HcK4pXdcMzzR61o1rei) span 2026-12-05 through 2026-12-23 KST; rev 113 wave edits ran across 15 dedicated subagents, rev 114 applied 65 verified edits across 26 scenes, and rev 115 polished 2 Act 2 EN sentences (read-only rev 112 backup preserved). Earlier sessions before Dec 5 are reconstructed from Git commits, Notion backups, and legacy scripts.'
          : '안내: 불변 스냅샷 총수(3,591개)는 rev 115까지 ros-reader-store에 누적된 수치이며, 초기 동기화 시 변경되지 않은 씬도 포함됩니다. 직접 편집/생성 호출(1,198/311)과 Vercel 배포(145회, rev 115 배포 dpl_yftD57Xw1HcK4pXdcMzzR61o1rei 포함)는 2026-12-05 ~ 12-23 KST 메인 세션 실측치이며, rev 113 배치 서브에이전트 15개 편집, rev 114 검증 교정(26장면·65건), rev 115 2막 영문 미세 정돈(2건 · rev 112 읽기 전용 백업 보존)은 별도 수행되었습니다. 12월 5일 이전 작업은 Git 커밋·노션 보관본·루트 개편 스크립트 기준입니다.'}
      </aside>
    </section>
  );
}
