import React, { useEffect, useRef, useState } from 'react';

export interface SearchHit {
  sceneId: string;
  act: string;
  title: { ko?: string; en?: string };
  lang: 'ko' | 'en';
  kind: 'title' | 'epigraph' | 'paragraph';
  paragraphIndex: number;
  before: string;
  match: string;
  after: string;
}

interface SearchResponse {
  query: string;
  totalMatches: number;
  sceneCount: number;
  truncated: boolean;
  results: SearchHit[];
}

function formatBadge(id: string): string {
  const m = id.match(/-C(\d+)-S(\d+)$/i);
  if (m) return `${Number(m[1])}-${Number(m[2])}`;
  if (/^EPI/i.test(id)) return 'EPI';
  return id;
}

export function BookSearchModal({
  open,
  onClose,
  uiLanguage,
  allowedLanguages,
  token,
  inviteToken,
  acts,
  initialQuery = '',
  onSelectHit,
}: {
  open: boolean;
  onClose: () => void;
  uiLanguage: 'ko' | 'en';
  allowedLanguages: Array<'ko' | 'en'>;
  token: string | null;
  inviteToken: string | null;
  acts: Record<string, { ko: string; en: string }>;
  initialQuery?: string;
  onSelectHit: (hit: SearchHit, query: string, openBilingual?: boolean) => void;
}) {
  const isEn = uiLanguage === 'en';
  const bothAllowed = allowedLanguages.includes('ko') && allowedLanguages.includes('en');
  const [query, setQuery] = useState(initialQuery);
  const [langScope, setLangScope] = useState<'all' | 'ko' | 'en'>(
    bothAllowed ? 'all' : allowedLanguages[0] || 'ko'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<SearchResponse | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!bothAllowed && allowedLanguages.length === 1) {
      setLangScope(allowedLanguages[0]);
    }
  }, [bothAllowed, allowedLanguages]);

  useEffect(() => {
    if (open) {
      if (initialQuery && !query) setQuery(initialQuery);
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setData(null);
      setError('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = 'Bearer ' + token;
        if (inviteToken) headers['X-Ros-Invite'] = inviteToken;
        const r = await fetch(
          `/api/novel-reader?search=${encodeURIComponent(trimmed)}&searchLang=${langScope}`,
          { headers, cache: 'no-store', signal: controller.signal }
        );
        const val = await r.json();
        if (!r.ok) {
          throw new Error(
            isEn ? 'Unable to complete search.' : '검색을 완료하지 못했습니다.'
          );
        }
        if (!controller.signal.aborted) {
          setData(val);
        }
      } catch (e: any) {
        if (!controller.signal.aborted) {
          setError(e instanceof Error ? e.message : '검색 오류');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, langScope, token, inviteToken, isEn]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Search manuscript' : '본문 단어·문장 검색'}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-[2px] px-3 pt-4 pb-6 sm:pt-14 font-sans"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[80vh]"
        style={{
          background: 'var(--surface, #ffffff)',
          color: 'var(--toc-text-strong, #1d2939)',
          borderColor: 'var(--line, #dce2e7)',
        }}
      >
        {/* Search Input Header */}
        <div className="p-3.5 sm:p-4 border-b" style={{ borderColor: 'var(--line, #dce2e7)' }}>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-base opacity-70 pl-1">
              🔍
            </span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search words or sentences (Korean / English)…'
                  : '단어 또는 문장 입력 (한국어 · English 모두 검색)…'
              }
              style={{ fontSize: '16px' }}
              className="flex-1 min-w-0 bg-transparent py-1.5 px-1 outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={isEn ? 'Clear search' : '검색어 지우기'}
                className="text-xs px-2 py-1 rounded border border-stone-500/30 opacity-75 hover:opacity-100"
              >
                {isEn ? 'Clear' : '지우기'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close search' : '검색 닫기'}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-stone-500/35 opacity-85 hover:opacity-100"
            >
              ✕
            </button>
          </div>

          {/* Language Scope Filter & Result Summary */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-1 rounded-lg p-1 border border-stone-500/25">
              {bothAllowed && (
                <button
                  type="button"
                  onClick={() => setLangScope('all')}
                  className={
                    'px-2.5 py-1 rounded-md font-semibold transition-colors ' +
                    (langScope === 'all'
                      ? 'bg-[#264f47] text-white'
                      : 'opacity-75 hover:opacity-100')
                  }
                >
                  {isEn ? 'All (KO + EN)' : '전체 (국·영)'}
                </button>
              )}
              {allowedLanguages.includes('ko') && (
                <button
                  type="button"
                  onClick={() => setLangScope('ko')}
                  className={
                    'px-2.5 py-1 rounded-md font-semibold transition-colors ' +
                    (langScope === 'ko'
                      ? 'bg-[#264f47] text-white'
                      : 'opacity-75 hover:opacity-100')
                  }
                >
                  한국어
                </button>
              )}
              {allowedLanguages.includes('en') && (
                <button
                  type="button"
                  onClick={() => setLangScope('en')}
                  className={
                    'px-2.5 py-1 rounded-md font-semibold transition-colors ' +
                    (langScope === 'en'
                      ? 'bg-[#264f47] text-white'
                      : 'opacity-75 hover:opacity-100')
                  }
                >
                  English
                </button>
              )}
            </div>

            <div className="opacity-75 font-medium">
              {loading
                ? isEn
                  ? 'Searching…'
                  : '검색 중…'
                : data
                  ? isEn
                    ? `${data.totalMatches} match(es) across ${data.sceneCount} scene(s)${data.truncated ? ' (showing first 150)' : ''}`
                    : `총 ${data.totalMatches}건 일치 · ${data.sceneCount}개 장면${data.truncated ? ' (상위 150건 표시)' : ''}`
                  : isEn
                    ? 'Enter a word or phrase'
                    : '찾으실 단어·문장을 입력하세요'}
            </div>
          </div>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {error && (
            <p role="alert" className="text-sm text-rose-500 p-3">
              {error}
            </p>
          )}

          {!loading && data && data.results.length === 0 && (
            <div className="py-12 text-center text-sm opacity-70">
              {isEn
                ? `No matches found for “${data.query}”.`
                : `“${data.query}”에 대한 검색 결과가 없습니다.`}
            </div>
          )}

          {data?.results.map((hit, idx) => {
            const actLabel = acts[hit.act]?.[uiLanguage] || hit.act;
            const sceneTitle =
              hit.lang === 'en'
                ? hit.title.en || hit.title.ko
                : hit.title.ko || hit.title.en;
            const badge = formatBadge(hit.sceneId);
            const locText =
              hit.kind === 'title'
                ? isEn
                  ? 'Title'
                  : '장면 제목'
                : hit.kind === 'epigraph'
                  ? isEn
                    ? 'Epigraph'
                    : '도입 경구'
                  : isEn
                    ? `¶ ${hit.paragraphIndex + 1}`
                    : `¶ ${hit.paragraphIndex + 1}단락`;

            return (
              <div
                key={`${hit.sceneId}:${hit.lang}:${hit.paragraphIndex}:${idx}`}
                className="rounded-xl border p-3 transition-colors hover:border-[#264f47]/60"
                style={{
                  borderColor: 'var(--line, #dce2e7)',
                  background: 'var(--toc-group-bg, #fbfcfd)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span
                      className={
                        'px-1.5 py-0.5 rounded font-bold text-[10.5px] ' +
                        (hit.lang === 'ko'
                          ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-sky-600/15 text-sky-700 dark:text-sky-300')
                      }
                    >
                      {hit.lang === 'ko' ? '국문' : 'ENG'}
                    </span>
                    <span className="font-semibold opacity-75">{actLabel}</span>
                    <span className="opacity-45">·</span>
                    <span className="font-bold">
                      [{badge}] {sceneTitle}
                    </span>
                    <span className="opacity-60">({locText})</span>
                  </div>

                  {bothAllowed && (
                    <button
                      type="button"
                      onClick={() => onSelectHit(hit, data.query, true)}
                      className="text-[11px] font-semibold underline opacity-80 hover:opacity-100"
                    >
                      {isEn ? 'Open Bilingual ⇄' : '영한 비교로 보기 ⇄'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectHit(hit, data.query, false)}
                  lang={hit.lang}
                  className="block w-full text-left text-sm leading-relaxed break-keep"
                >
                  <span className="opacity-80">{hit.before}</span>
                  <mark className="rounded px-1 py-0.5 font-semibold bg-amber-300/75 text-stone-950">
                    {hit.match}
                  </mark>
                  <span className="opacity-80">{hit.after}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
