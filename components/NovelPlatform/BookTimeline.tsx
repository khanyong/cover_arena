import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  CHRONICLE_EVENTS,
  CHRONICLE_THREADS,
  ChronicleEvent,
  ThreadId,
} from '../../lib/novel-reader/book1-chronicle';
import styles from './BookTimeline.module.css';

interface BookTimelineProps {
  language: 'ko' | 'en';
  buildSceneHref: (sceneId: string) => string;
  readableSceneIds?: Set<string>;
}

const LANE_COUNT = CHRONICLE_THREADS.length;
const HEADER_H = 30;
const ROW_H = 152;
const TOP_PAD = 24;

function threadIndex(id: ThreadId): number {
  return CHRONICLE_THREADS.findIndex((t) => t.id === id);
}

function threadColor(id: ThreadId): string {
  return CHRONICLE_THREADS.find((t) => t.id === id)?.color || '#64748b';
}

function eventY(index: number): number {
  return TOP_PAD + index * ROW_H + ROW_H / 2;
}

export default function BookTimeline({ language, buildSceneHref, readableSceneIds }: BookTimelineProps) {
  const isEn = language === 'en';
  const [selectedThread, setSelectedThread] = useState<ThreadId | null>(null);
  const [activeId, setActiveId] = useState<string>('ev-seoul-tower');
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [isNarrow, setIsNarrow] = useState<boolean>(false);
  const [isCompact, setIsCompact] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqNarrow = window.matchMedia('(max-width: 720px)');
    const mqCompact = window.matchMedia('(max-width: 1024px)');
    const apply = () => {
      setIsNarrow(mqNarrow.matches);
      setIsCompact(mqCompact.matches);
    };
    apply();
    mqNarrow.addEventListener?.('change', apply);
    mqCompact.addEventListener?.('change', apply);
    return () => {
      mqNarrow.removeEventListener?.('change', apply);
      mqCompact.removeEventListener?.('change', apply);
    };
  }, []);

  const svgW = isNarrow ? 108 : 204;
  const padX = isNarrow ? 10 : 20;
  const laneGap = (svgW - padX * 2) / (LANE_COUNT - 1);
  const totalH = TOP_PAD * 2 + CHRONICLE_EVENTS.length * ROW_H;

  const baseLaneX = (idx: number) => padX + idx * laneGap;

  const hubCenterX = (ev: ChronicleEvent) => {
    const indices = ev.convergingThreads.map(threadIndex).sort((a, b) => a - b);
    if (!indices.length) return svgW / 2;
    return indices.reduce((acc, n) => acc + baseLaneX(n), 0) / indices.length;
  };

  const laneXAt = (ev: ChronicleEvent, id: ThreadId) => {
    const home = baseLaneX(threadIndex(id));
    if (ev.convergingThreads.length >= 2 && ev.convergingThreads.includes(id)) {
      const cx = hubCenterX(ev);
      const pos = ev.convergingThreads.indexOf(id);
      const mid = (ev.convergingThreads.length - 1) / 2;
      return cx + (pos - mid) * (isNarrow ? 1.9 : 3.2);
    }
    return home;
  };

  const threadSegments = useMemo(() => {
    return CHRONICLE_THREADS.map((thread) => {
      const solidPaths: string[] = [];
      const activeIndices = CHRONICLE_EVENTS.map((ev, i) =>
        ev.activeThreads.includes(thread.id) ? i : -1
      ).filter((i) => i >= 0);

      for (let k = 0; k < activeIndices.length - 1; k++) {
        const i0 = activeIndices[k];
        const i1 = activeIndices[k + 1];
        const ev0 = CHRONICLE_EVENTS[i0];
        const ev1 = CHRONICLE_EVENTS[i1];
        const x0 = laneXAt(ev0, thread.id);
        const y0 = eventY(i0);
        const x1 = laneXAt(ev1, thread.id);
        const y1 = eventY(i1);
        const homeX = baseLaneX(threadIndex(thread.id));

        if (i1 - i0 > 1) {
          const yA = y0 + ROW_H * 0.45;
          const yB = y1 - ROW_H * 0.45;
          solidPaths.push(
            `M ${x0.toFixed(1)} ${y0.toFixed(1)} ` +
              `C ${x0.toFixed(1)} ${(y0 + ROW_H * 0.22).toFixed(1)}, ${homeX.toFixed(1)} ${(y0 + ROW_H * 0.22).toFixed(1)}, ${homeX.toFixed(1)} ${yA.toFixed(1)} ` +
              `L ${homeX.toFixed(1)} ${yB.toFixed(1)} ` +
              `C ${homeX.toFixed(1)} ${(y1 - ROW_H * 0.22).toFixed(1)}, ${x1.toFixed(1)} ${(y1 - ROW_H * 0.22).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
          );
        } else {
          const midY = (y0 + y1) / 2;
          solidPaths.push(
            `M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${x0.toFixed(1)} ${midY.toFixed(1)}, ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
          );
        }
      }

      return { thread, solidPaths };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgW, padX, laneGap]);

  const activeEvent = useMemo(
    () => CHRONICLE_EVENTS.find((ev) => ev.id === activeId) || CHRONICLE_EVENTS[0],
    [activeId]
  );

  const isEventHighlighted = (ev: ChronicleEvent) => {
    if (!selectedThread) return true;
    return (
      ev.convergingThreads.includes(selectedThread) ||
      Boolean(ev.dashedThreads?.includes(selectedThread))
    );
  };

  const selectEvent = (evId: string) => {
    setActiveId(evId);
    setSheetOpen(true);
  };

  return (
    <section className={styles.wrap} aria-label={isEn ? 'Book I Chronicle' : '제1권 연대기'}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          {isEn ? 'Appendix · Book I Chronology' : '부록 · 제1권 연대기 (Timeline)'}
        </p>
        <h1 className={styles.title}>
          {isEn ? 'Braided Timeline of Book I' : '시공간의 교차 연대기 — 제1권 전체 흐름'}
        </h1>
        <p className={styles.subtitle}>
          {isEn
            ? 'Six major story threads descend downward from T₀ − 8 years (Helios) to T₀ + 5 years 9 months (Epilogue). Where time and place collide, their vertical lines physically bend and overlap into a multi-ring hub. Click any thread pill to isolate it, or select any node/card to inspect details and jump straight into that scene.'
            : '여섯 개의 주요 서사 축을 세로줄로 세워 T₀ − 8년(헬리오스)부터 T₀ + 5년 9개월(에필로그)까지 시간순으로 내려다봅니다. 시간과 장소가 실제로 겹치는 지점에서는 해당 세로줄들이 한 중심으로 휘어 들어와 서로 겹쳐집니다. 위쪽 색상을 누르면 해당 축만 강조되고, 각 노드나 카드를 선택하면 상세 설명과 장면 바로가기 링크가 열립니다.'}
        </p>

        <div className={styles.legendBar} role="group" aria-label={isEn ? 'Filter timeline threads' : '서사 축 필터'}>
          <button
            type="button"
            className={styles.legendReset}
            aria-pressed={selectedThread === null}
            onClick={() => setSelectedThread(null)}
          >
            {isEn ? 'All 6 Threads' : '전체 6개 축 보기'}
          </button>
          {CHRONICLE_THREADS.map((t) => {
            const active = selectedThread === t.id;
            const dim = selectedThread !== null && !active;
            return (
              <button
                key={t.id}
                type="button"
                className={`${styles.legendChip} ${dim ? styles.legendChipDim : ''}`}
                style={{ color: t.color }}
                aria-pressed={active}
                title={t.description[language]}
                onClick={() => setSelectedThread(active ? null : t.id)}
              >
                <span className={styles.swatch} style={{ background: t.color }} />
                <span>{t.label[language]}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className={styles.axisNotice}>
        <span>↓ {isEn ? 'Time flows downward (T₀ = NGC-1)' : '시간은 위에서 아래로 흐릅니다 (기준점: T₀ = NGC-1)'}</span>
        <span>{isEn ? 'Overlapping rings = same place & time · Dashed = remote link' : '동심원 겹침 = 시공간 동시 합류 · 점선 = 원격 연결·복선'}</span>
      </div>

      <div className={styles.layoutShell}>
        <div className={styles.timelineGrid}>
          <div className={styles.railCol}>
            <div className={styles.railHeaderSticky} aria-hidden="true">
              {CHRONICLE_THREADS.map((t) => (
                <span
                  key={t.id}
                  style={{
                    color: t.color,
                    opacity: selectedThread && selectedThread !== t.id ? 0.24 : 1,
                  }}
                >
                  {t.short[language]}
                </span>
              ))}
            </div>

            <svg
              className={styles.railSvg}
              viewBox={`0 0 ${svgW} ${totalH}`}
              width={svgW}
              height={totalH}
              role="img"
              aria-label={isEn ? 'Vertical braided timeline graphic' : '세로줄 교차 연대기 그래픽'}
            >
              {/* Faint horizontal time alignment lines */}
              {CHRONICLE_EVENTS.map((ev, i) => {
                const y = eventY(i);
                const lit = isEventHighlighted(ev);
                return (
                  <line
                    key={`guide-${ev.id}`}
                    x1={4}
                    y1={y}
                    x2={svgW}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={lit ? (ev.convergenceHub ? 0.24 : 0.09) : 0.03}
                    strokeDasharray={ev.convergenceHub ? 'none' : '3 5'}
                    strokeWidth={ev.convergenceHub ? 1.25 : 1}
                  />
                );
              })}

              {/* Continuous faint home rails */}
              {CHRONICLE_THREADS.map((t, idx) => {
                const x = baseLaneX(idx);
                return (
                  <line
                    key={`bg-rail-${t.id}`}
                    x1={x}
                    y1={TOP_PAD - 8}
                    x2={x}
                    y2={totalH - TOP_PAD + 8}
                    stroke={t.color}
                    strokeOpacity={0.12}
                    strokeWidth={1.3}
                    strokeDasharray="4 6"
                  />
                );
              })}

              {/* Dashed indirect / remote connection bridges */}
              {CHRONICLE_EVENTS.map((ev, i) => {
                if (!ev.dashedThreads?.length || !ev.convergingThreads.length) return null;
                const y = eventY(i);
                const cx = hubCenterX(ev);
                return ev.dashedThreads.map((tid) => {
                  const xFrom = baseLaneX(threadIndex(tid));
                  const dim =
                    selectedThread !== null &&
                    selectedThread !== tid &&
                    !ev.convergingThreads.includes(selectedThread);
                  return (
                    <line
                      key={`dash-${ev.id}-${tid}`}
                      x1={xFrom}
                      y1={y}
                      x2={cx}
                      y2={y}
                      stroke={threadColor(tid)}
                      strokeWidth={isNarrow ? 1.5 : 2}
                      strokeDasharray="4 4"
                      strokeOpacity={dim ? 0.1 : 0.72}
                    />
                  );
                });
              })}

              {/* Braided vertical Bezier thread paths */}
              {threadSegments.map(({ thread, solidPaths }) => {
                const dim = selectedThread !== null && selectedThread !== thread.id;
                return (
                  <g key={thread.id} opacity={dim ? 0.13 : 0.92}>
                    {solidPaths.map((d, idx) => (
                      <path
                        key={`${thread.id}-${idx}`}
                        d={d}
                        fill="none"
                        stroke={thread.color}
                        strokeWidth={
                          selectedThread === thread.id
                            ? isNarrow ? 3.8 : 5
                            : isNarrow ? 2.5 : 3.5
                        }
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                );
              })}

              {/* Convergence hubs and single-thread nodes */}
              {CHRONICLE_EVENTS.map((ev, i) => {
                const y = eventY(i);
                const isSelected = activeId === ev.id;
                const lit = isEventHighlighted(ev);
                const multi = ev.convergingThreads.length >= 2;
                const cx = hubCenterX(ev);

                return (
                  <g
                    key={`node-${ev.id}`}
                    className={styles.hubPath}
                    opacity={lit ? 1 : 0.22}
                    onClick={() => selectEvent(ev.id)}
                  >
                    {multi ? (
                      <>
                        <circle
                          cx={cx}
                          cy={y}
                          r={isNarrow ? (isSelected ? 13 : 10.5) : (isSelected ? 18.5 : ev.convergenceHub ? 15.5 : 12)}
                          fill="var(--surface)"
                          stroke="#e11d48"
                          strokeOpacity={isSelected ? 0.9 : ev.convergenceHub ? 0.5 : 0.28}
                          strokeWidth={isSelected ? 2.4 : 1.5}
                        />
                        {ev.convergingThreads.map((tid, k) => {
                          const r = isNarrow
                            ? Math.max(2.6, 8.8 - k * 1.55)
                            : Math.max(3.8, 12.2 - k * 2.15);
                          return (
                            <circle
                              key={`${ev.id}-ring-${tid}`}
                              cx={cx}
                              cy={y}
                              r={r}
                              fill={k === ev.convergingThreads.length - 1 ? threadColor(tid) : 'none'}
                              stroke={threadColor(tid)}
                              strokeWidth={isNarrow ? 1.55 : 2.1}
                            />
                          );
                        })}
                        <circle cx={cx + (isNarrow ? 9 : 12)} cy={y - (isNarrow ? 8 : 11)} r={isNarrow ? 5.6 : 7.2} fill="#0f172a" />
                        <text
                          x={cx + (isNarrow ? 9 : 12)}
                          y={y - (isNarrow ? 5.9 : 8.2)}
                          textAnchor="middle"
                          fontSize={isNarrow ? 6.8 : 8.5}
                          fontWeight={700}
                          fill="#ffffff"
                        >
                          {ev.convergingThreads.length}
                        </text>
                      </>
                    ) : (
                      ev.convergingThreads.map((tid) => {
                        const x = laneXAt(ev, tid);
                        return (
                          <circle
                            key={`${ev.id}-solo-${tid}`}
                            cx={x}
                            cy={y}
                            r={isSelected ? (isNarrow ? 6.5 : 9) : (isNarrow ? 4.8 : 6.4)}
                            fill={threadColor(tid)}
                            stroke="var(--surface)"
                            strokeWidth={isNarrow ? 1.8 : 2.3}
                          />
                        );
                      })
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <ol className={styles.eventsList} style={{ paddingTop: HEADER_H + TOP_PAD }}>
            {CHRONICLE_EVENTS.map((ev) => {
              const isSelected = activeId === ev.id;
              const lit = isEventHighlighted(ev);
              const primaryColor = threadColor(ev.convergingThreads[0] || 'ian');
              return (
                <li
                  key={ev.id}
                  className={styles.eventRow}
                  style={{ height: ROW_H }}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    className={`${styles.eventCard} ${ev.convergenceHub ? styles.eventCardHub : ''} ${isSelected ? styles.eventCardActive : ''} ${!lit ? styles.eventCardDim : ''}`}
                    style={{ borderLeftColor: ev.convergenceHub ? primaryColor : undefined }}
                    onClick={() => selectEvent(ev.id)}
                  >
                    <div className={styles.metaRow}>
                      <span className={styles.timeBadge}>{ev.timeLabel[language]}</span>
                      <span className={styles.actPill}>{ev.actBadge}</span>
                      {ev.convergenceHub && (
                        <span className={styles.hubTag}>
                          {isEn ? `${ev.convergingThreads.length} Merge` : `${ev.convergingThreads.length}개 교차`}
                        </span>
                      )}
                      <span className={styles.placeText}>📍 {ev.place[language]}</span>
                    </div>
                    <h2 className={styles.cardTitle}>{ev.title[language]}</h2>
                    <p className={styles.cardSummary}>{ev.summary[language]}</p>
                    <div className={styles.threadDots}>
                      {ev.convergingThreads.map((tid) => {
                        const t = CHRONICLE_THREADS.find((x) => x.id === tid);
                        if (!t) return null;
                        return (
                          <span key={`${ev.id}-dot-${tid}`} className={styles.miniPill} style={{ borderColor: t.color }}>
                            <span className={styles.swatch} style={{ background: t.color, width: 6, height: 6 }} />
                            <span>{t.short[language]}</span>
                          </span>
                        );
                      })}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Sticky detail panel (always visible on desktop, shown when tapped on tablet/mobile) */}
        {(sheetOpen || !isCompact) && activeEvent && (
          <aside className={styles.inspector} aria-live="polite" aria-label={isEn ? 'Selected event details' : '선택한 사건 상세'}>
            <div className={styles.inspectorHeader}>
              <div>
                <div className={styles.metaRow} style={{ marginBottom: 0 }}>
                  <span className={styles.timeBadge}>{activeEvent.timeLabel[language]}</span>
                  <span className={styles.actPill}>{activeEvent.actBadge}</span>
                </div>
                <h2 className={styles.inspectorTitle}>{activeEvent.title[language]}</h2>
              </div>
              <button
                type="button"
                className={styles.inspectorClose}
                aria-label={isEn ? 'Close details' : '상세 닫기'}
                onClick={() => setSheetOpen(false)}
              >
                ✕
              </button>
            </div>

            <p className={styles.inspectorMeta}>
              📍 {activeEvent.place[language]}
              {activeEvent.subTime ? ` · ${activeEvent.subTime[language]}` : ''}
            </p>

            <p className={styles.inspectorSummary}>{activeEvent.summary[language]}</p>

            {activeEvent.convergenceNote && (
              <p className={styles.convergenceNote}>
                <strong>{isEn ? 'Overlap: ' : '교차 포인트: '}</strong>
                {activeEvent.convergenceNote[language]}
              </p>
            )}

            <p className={styles.sceneSectionLabel}>{isEn ? 'Jump to Scenes' : '관련 장면 바로가기'}</p>
            <div className={styles.sceneLinks}>
              {activeEvent.scenes.map((sc) => {
                const canJump = !readableSceneIds || readableSceneIds.has(sc.id);
                return canJump ? (
                  <Link key={sc.id} href={buildSceneHref(sc.id)} className={styles.sceneJump}>
                    <span>{sc.label[language]}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <span key={sc.id} className={styles.sceneJump} style={{ opacity: 0.45 }}>
                    <span>🔒 {sc.label[language]}</span>
                  </span>
                );
              })}
            </div>
          </aside>
        )}
      </div>

      <aside className={styles.footerNote}>
        {isEn
          ? 'Relative years (T₀ = NGC-1) follow the canonical Book I chronology (Act 3: Mar 17–Apr 13 of T₀ + 4 yr; Act 4: ~10–11 days in Oct CEST, 18 months later; Epilogue: 90 days after Geneva’s Tuesday storm). Specific calendar years are omitted to stay faithful to the manuscript.'
          : '모든 상대 연도는 제1권 정본 연대기(기준점 T₀ = NGC-1, 제3막 3월 17일~4월 13일, 제4막 18개월 뒤 CEST 10월 초·중순 약 10~11일, 에필로그 화요일 폭풍 90일 뒤)에 맞추어 표기했으며, 원고에 없는 서기 연도는 임의로 기입하지 않았습니다.'}
      </aside>
    </section>
  );
}
