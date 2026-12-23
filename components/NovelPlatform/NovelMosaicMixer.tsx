import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../shared/lib/supabase';
import { NovelDetails, getParagraphText, getSceneTitle } from './novelData';

interface NovelMosaicMixerProps {
  novel: NovelDetails;
  language?: string;
  customVersionMap: Record<string, string>; // paragraphId -> selected version
}

interface ReaderSceneMeta {
  id: string;
  act: string;
  title: { ko: string; en: string };
  policy: string;
  ready: boolean;
  canRead: boolean;
}

interface ReaderIndexPayload {
  slug: string;
  title: { ko: string; en: string };
  revision: number;
  signedIn: boolean;
  owner: boolean;
  scenes: ReaderSceneMeta[];
}

const ACT_LABELS: Record<string, string> = {
  PRO: '프롤로그 · 노드',
  A0: '제0막 · 부서진 변수',
  A1: '제1막 · 되돌아온 신호',
  A2: '제2막 · 닫힌 공간, 열린 장부',
  A3: '제3막 · 하늘이 법칙을 잃을 때',
  A4: '제4막 · 상쇄의 지평',
  EPI: '에필로그 · 경계의 주인',
};

const ACT_ORDER = ['PRO', 'A0', 'A1', 'A2', 'A3', 'A4', 'EPI'];

function sanitizeFilename(raw: string): string {
  return raw.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
}

export const NovelMosaicMixer: React.FC<NovelMosaicMixerProps> = ({
  novel,
  customVersionMap,
  language = 'ko',
}) => {
  const [readerIndex, setReaderIndex] = useState<ReaderIndexPayload | null>(null);
  const [readerLoadError, setReaderLoadError] = useState('');
  const [latestScope, setLatestScope] = useState<string>('all');
  const [latestLang, setLatestLang] = useState<'ko' | 'en'>(language === 'en' ? 'en' : 'ko');
  const [latestBusy, setLatestBusy] = useState(false);
  const [latestStatus, setLatestStatus] = useState('');

  const [copied, setCopied] = useState(false);
  const [selectedDownloadAct, setSelectedDownloadAct] = useState<string>('all');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const headers: Record<string, string> = {};
        if (data.session?.access_token) {
          headers.Authorization = `Bearer ${data.session.access_token}`;
        }
        const res = await fetch('/api/novel-reader', { headers, cache: 'no-store' });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.error || '최신 정본 목차를 불러오지 못했습니다.');
        if (active) {
          setReaderIndex(payload);
          setReaderLoadError('');
        }
      } catch (err) {
        if (active) {
          setReaderLoadError(err instanceof Error ? err.message : '최신 정본 목차를 불러오지 못했습니다.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const actGroups = useMemo(() => {
    const scenes = readerIndex?.scenes || [];
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const act of ACT_ORDER) {
      if (scenes.some((s) => s.act === act)) {
        ordered.push(act);
        seen.add(act);
      }
    }
    for (const s of scenes) {
      if (!seen.has(s.act)) {
        ordered.push(s.act);
        seen.add(s.act);
      }
    }
    return ordered.map((act) => ({
      act,
      label: ACT_LABELS[act] || act,
      scenes: scenes.filter((s) => s.act === act),
    }));
  }, [readerIndex]);

  const targetScenes = useMemo(() => {
    const scenes = readerIndex?.scenes || [];
    if (latestScope === 'all') return scenes;
    if (latestScope.startsWith('act:')) {
      const act = latestScope.slice(4);
      return scenes.filter((s) => s.act === act);
    }
    if (latestScope.startsWith('scene:')) {
      const id = latestScope.slice(6);
      return scenes.filter((s) => s.id === id);
    }
    return scenes;
  }, [readerIndex, latestScope]);

  const handleDownloadLatest = async () => {
    if (!readerIndex || !targetScenes.length || latestBusy) return;
    setLatestBusy(true);
    setLatestStatus(`rev ${readerIndex.revision} 최신본 확인 중…`);
    try {
      const { data } = await supabase.auth.getSession();
      const headers: Record<string, string> = {};
      if (data.session?.access_token) {
        headers.Authorization = `Bearer ${data.session.access_token}`;
      }

      const chunks: string[] = [];
      const revLabel = `rev ${readerIndex.revision}`;
      const langLabel = latestLang === 'en' ? 'EN' : 'KO';
      const scopeTitle =
        latestScope === 'all'
          ? `전체 ${targetScenes.length}장면`
          : latestScope.startsWith('act:')
            ? `${ACT_LABELS[latestScope.slice(4)] || latestScope.slice(4)} (${targetScenes.length}장면)`
            : `${targetScenes[0].id} · ${targetScenes[0].title[latestLang]}`;

      chunks.push(
        latestLang === 'en'
          ? `# The Resonance of Space: Architects of Spacetime (Book I)\nRevision: ${revLabel} · Scope: ${scopeTitle} · Language: EN\n\n---`
          : `# 공간의 공명: 시공간의 설계자들 (제1권)\n리비전: ${revLabel} · 범위: ${scopeTitle} · 언어: KO\n\n---`,
      );

      for (let i = 0; i < targetScenes.length; i++) {
        const sc = targetScenes[i];
        if (!sc.ready) {
          throw new Error(`${sc.id} 장면이 아직 정본에 준비되지 않았습니다.`);
        }
        if (!sc.canRead) {
          throw new Error(`${sc.id} 장면을 내려받으려면 작가 계정 로그인이 필요합니다.`);
        }
        setLatestStatus(`${revLabel} 내려받는 중… (${i + 1} / ${targetScenes.length}) ${sc.id}`);
        const res = await fetch(
          `/api/novel-reader?scene=${encodeURIComponent(sc.id)}&lang=${latestLang}`,
          { headers, cache: 'no-store' },
        );
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(`${sc.id} 조회 실패 (${payload?.error || res.status})`);
        }
        const heading = `## ${sc.id} — ${payload.title || sc.title[latestLang]}`;
        chunks.push(`${heading}\n\n${payload.text}`);
      }

      const scopeFilePart =
        latestScope === 'all'
          ? 'Full_68scenes'
          : latestScope.startsWith('act:')
            ? sanitizeFilename(latestScope.slice(4))
            : sanitizeFilename(targetScenes[0].id);
      const filename = `The_Resonance_of_Space_BookI_${langLabel}_rev${readerIndex.revision}_${scopeFilePart}.txt`;
      const blob = new Blob([chunks.join('\n\n') + '\n'], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setLatestStatus(`✓ ${revLabel} · ${langLabel} · ${targetScenes.length}장면 저장 완료 (${filename})`);
    } catch (err) {
      setLatestStatus(err instanceof Error ? err.message : '최신본 다운로드에 실패했습니다.');
    } finally {
      setLatestBusy(false);
    }
  };

  // 선택된 버전들의 조합으로 완성된 편집본(novel_documents) 텍스트 빌드
  const buildFullNovelText = () => {
    let fullText = `# ${novel.title}\n`;
    if (novel.subtitle) fullText += `## ${novel.subtitle}\n`;
    fullText += `저자: ${novel.author}\n\n`;
    fullText += `---\n\n`;

    for (const act of novel.acts) {
      fullText += `# ${act.title}\n\n`;
      if (act.summary) {
        fullText += `${act.summary}\n\n`;
      }
      for (const ch of act.chapters) {
        fullText += `## ${ch.title}\n\n`;
        if (ch.synopsis) {
          fullText += `${ch.synopsis}\n\n`;
        }
        for (const scene of ch.scenes || []) {
          const sceneTitle = getSceneTitle(scene, customVersionMap);
          if (sceneTitle) {
            fullText += `### ${sceneTitle}\n\n`;
          }
          for (const p of scene.paragraphs || []) {
            const versionKey = customVersionMap[p.id] || p.activeVersion;
            const pText = getParagraphText(p, versionKey);
            fullText += `${pText}\n\n`;
          }
        }
      }
    }
    return fullText;
  };

  const masterText = buildFullNovelText();

  const handleCopy = () => {
    navigator.clipboard.writeText(masterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([masterText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    element.href = url;
    element.download = `${novel.title}_편집조합본.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const buildActText = (act: any) => {
    let actText = `# ${act.title}\n\n`;
    if (act.summary) {
      actText += `${act.summary}\n\n`;
    }
    for (const ch of act.chapters) {
      actText += `## ${ch.title}\n\n`;
      if (ch.synopsis) {
        actText += `${ch.synopsis}\n\n`;
      }
      for (const scene of ch.scenes || []) {
        const sceneTitle = getSceneTitle(scene, customVersionMap);
        if (sceneTitle) {
          actText += `### ${sceneTitle}\n\n`;
        }
        for (const p of scene.paragraphs || []) {
          const versionKey = customVersionMap[p.id] || p.activeVersion;
          const pText = getParagraphText(p, versionKey);
          actText += `${pText}\n\n`;
        }
      }
    }
    return actText;
  };

  const handleDownloadAct = (act: any) => {
    const actText = buildActText(act);
    const element = document.createElement('a');
    const file = new Blob([actText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    element.href = url;
    element.download = `${novel.title}_${act.title}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="bg-zinc-950 border border-amber-500/30 rounded-2xl p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-bold text-amber-400 flex items-center gap-2">
            <span>✨</span> 소설 단락 조합 & 최종본 스튜디오 (Master Draft)
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            최신 정본(<code>/api/novel-reader</code>)을 전권·막·장면별로 바로 내려받거나, 아래에서 편집본 조합을 확인할 수 있습니다.
          </p>
        </div>
      </div>

      {/* 최신 정본 다운로드 (rev 113 등 /api/novel-reader 실시간 연동) */}
      <section
        aria-label="최신 정본 다운로드"
        className="mb-6 rounded-xl border border-amber-500/40 bg-zinc-900 p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-100">
              최신 정본 다운로드
              {readerIndex ? ` · rev ${readerIndex.revision} (${readerIndex.scenes.length}장면)` : ''}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              독자 서재 저장소(ros-reader-store)의 최신 영·한 정본을 전체·막별·장면별로 <code>.txt</code> 저장합니다.
            </p>
          </div>
          {readerIndex && (
            <span className="text-xs font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full">
              {`rev ${readerIndex.revision} · ${readerIndex.owner ? '작가 권한' : readerIndex.signedIn ? '로그인됨' : '공개 장면만'}`}
            </span>
          )}
        </div>

        {readerLoadError ? (
          <p role="alert" className="text-xs text-rose-400 font-medium">
            {readerLoadError}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="다운로드 범위 선택"
              value={latestScope}
              onChange={(e) => setLatestScope(e.target.value)}
              disabled={!readerIndex || latestBusy}
              className="bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs px-3 py-2 rounded-lg font-medium outline-none cursor-pointer focus:border-amber-500 min-w-[240px]"
            >
              <option value="all">
                {`전체 (${readerIndex?.scenes.length ?? 0}장면)`}
              </option>
              <optgroup label="막별 다운로드">
                {actGroups.map((g) => (
                  <option key={`act:${g.act}`} value={`act:${g.act}`}>
                    {`${g.label} (${g.scenes.length}장면)`}
                  </option>
                ))}
              </optgroup>
              {actGroups.map((g) => (
                <optgroup key={`scenes:${g.act}`} label={`장면 · ${g.label}`}>
                  {g.scenes.map((sc) => (
                    <option key={sc.id} value={`scene:${sc.id}`}>
                      {`${sc.id} — ${sc.title[latestLang] || sc.title.ko}${!sc.canRead ? ' (로그인 필요)' : ''}`}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <select
              aria-label="언어 선택"
              value={latestLang}
              onChange={(e) => setLatestLang(e.target.value === 'en' ? 'en' : 'ko')}
              disabled={latestBusy}
              className="bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs px-3 py-2 rounded-lg font-medium outline-none cursor-pointer focus:border-amber-500"
            >
              <option value="ko">한국어 (KO)</option>
              <option value="en">English (EN)</option>
            </select>

            <button
              type="button"
              disabled={!readerIndex || !targetScenes.length || latestBusy}
              onClick={() => void handleDownloadLatest()}
              className="bg-emerald-600 text-white text-xs px-4 py-2 rounded-lg font-bold transition-colors disabled:opacity-50 shrink-0"
            >
              {latestBusy ? '다운로드 준비 중…' : `📥 최신본 저장 (${targetScenes.length}장면 .txt)`}
            </button>
          </div>
        )}

        {latestStatus && (
          <p role="status" className="text-xs text-zinc-300 mt-3 font-medium">
            {latestStatus}
          </p>
        )}
      </section>

      {/* 기존 편집본(novel_documents) 조합 백업 */}
      <div className="mb-6 bg-zinc-900 rounded-xl p-4 border border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-xs font-semibold text-zinc-100 flex items-center gap-1">
              <span>🧩</span> 편집본(novel_documents) 단락 조합 미리보기 & 백업
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              작업실 DB에 저장된 단락별 선택 버전 기준입니다. (최신 rev {readerIndex?.revision ?? 113} 정본은 위 박스에서 받으세요.)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors border border-zinc-700 shrink-0"
            >
              {copied ? '✅ 복사 완료!' : '📋 편집본 전체 복사'}
            </button>
            <select
              aria-label="편집본 막 선택"
              className="bg-zinc-950 border border-zinc-700 text-zinc-200 text-xs px-2.5 py-1.5 rounded-lg font-medium outline-none cursor-pointer focus:border-amber-500"
              value={selectedDownloadAct}
              onChange={(e) => setSelectedDownloadAct(e.target.value)}
            >
              <option value="all">전체 편집본</option>
              {novel.acts.map((act) => (
                <option key={act.number} value={act.number.toString()}>
                  {act.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (selectedDownloadAct === 'all') {
                  handleDownload();
                } else {
                  const act = novel.acts.find((a) => a.number === parseInt(selectedDownloadAct, 10));
                  if (act) handleDownloadAct(act);
                }
              }}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 text-xs px-3 py-1.5 rounded-lg font-bold transition-colors shrink-0"
            >
              편집본 저장 (.txt)
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
          {novel.acts.flatMap((a) => a.chapters.flatMap((c) => (c.scenes || []).flatMap((s) => s.paragraphs || []))).map((p) => {
            const ver = customVersionMap[p.id] || p.activeVersion;
            return (
              <div key={p.id} className="bg-zinc-950 px-3 py-2 rounded border border-zinc-800 flex justify-between items-center">
                <span className="font-mono text-zinc-400">{p.id}</span>
                <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold">
                  {ver}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 편집본 텍스트 뷰어 */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-h-[500px] overflow-y-auto font-sans leading-relaxed text-zinc-200 space-y-4">
        {novel.acts.map((act) => (
          <div key={act.number} className="space-y-4 mb-8">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h3 className="text-lg font-bold text-amber-400">
                {act.title}
              </h3>
            </div>
            {act.chapters.map((ch) => (
              <div key={ch.number} className="space-y-3 pl-2">
                <h4 className="text-base font-semibold text-zinc-300 flex items-center gap-2">
                  {ch.title}
                  <span className="text-xs font-normal bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                    {(() => {
                      const chText = (ch.scenes || []).flatMap((s) => s.paragraphs || []).map((p) => getParagraphText(p, customVersionMap[p.id] || p.activeVersion)).join(' ');
                      const charCount = chText.replace(/\s/g, '').length;
                      const wordCount = chText.trim() === '' ? 0 : chText.trim().split(/\s+/).length;
                      return `${wordCount}단어 / 공백제외 ${charCount}자`;
                    })()}
                  </span>
                </h4>
                {(ch.scenes || []).map((scene) => {
                  const sTitle = getSceneTitle(scene, customVersionMap);
                  return (
                    <div key={scene.id} className="space-y-3 pt-2">
                      {sTitle && (
                        <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 pt-2 pb-1 border-t border-zinc-800/80">
                          <span className="text-[10px] text-zinc-500 font-mono">SCENE</span>
                          {sTitle}
                        </h5>
                      )}
                      {(scene.paragraphs || []).map((p) => {
                        const verKey = customVersionMap[p.id] || p.activeVersion;
                        const text = getParagraphText(p, verKey);
                        return (
                          <p key={p.id} className="text-zinc-100 text-sm leading-relaxed whitespace-pre-wrap pl-2 border-l-2 border-amber-500/30">
                            {text}
                          </p>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
