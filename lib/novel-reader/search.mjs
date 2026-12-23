const searchError = (code, status = 400) => Object.assign(Error(code), { status });

export function splitPrologueEpigraph(sceneId, text) {
  if (sceneId !== 'PRO-C01-S01' || typeof text !== 'string') {
    return { epigraph: null, mainBody: text || '' };
  }
  const trimmed = text.trimStart();
  const m = trimmed.match(/^(?:>\s*)?\*([“"][\s\S]+?[”"])\*\s*\n\n([\s\S]*)$/);
  if (m) return { epigraph: m[1], mainBody: m[2] };
  return { epigraph: null, mainBody: text };
}

export function splitMarkdownParagraphs(body) {
  if (!body || typeof body !== 'string') return [];
  const mathRanges = [...body.matchAll(/\$\$[\s\S]*?(?:\$\$|$)/g)].map(m => [
    m.index ?? 0,
    (m.index ?? 0) + m[0].length,
  ]);
  const out = [];
  let start = 0;
  for (const m of body.matchAll(/(?:\r\n|\n)[\t ]*(?:\r\n|\n)+/g)) {
    const idx = m.index ?? 0;
    if (mathRanges.some(([a, b]) => idx >= a && idx < b)) continue;
    const chunk = body.slice(start, idx).trim();
    if (chunk) out.push(chunk);
    start = idx + m[0].length;
  }
  const tail = body.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function foldChar(ch) {
  if (ch === '“' || ch === '”' || ch === '„' || ch === '≪' || ch === '≫') return '"';
  if (ch === '‘' || ch === '’' || ch === '‚') return "'";
  if (ch === '—' || ch === '–' || ch === '−') return '-';
  return ch.toLowerCase();
}

/**
 * Normalizes text for resilient word & sentence search (collapsing whitespace,
 * unifying curly/straight quotes & dashes, ignoring markdown * and leading > markers)
 * while maintaining an index map back to raw substring positions.
 */
export function normalizeWithMap(raw, { stripMarkdown = true } = {}) {
  const chars = [];
  const starts = [];
  const ends = [];
  let prevSpace = true; // trim leading whitespace

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (stripMarkdown) {
      // Skip markdown bold/italic asterisks outside math-like Context
      if (ch === '*') continue;
      // Skip blockquote '>' marker at line start
      if (ch === '>' && (i === 0 || raw[i - 1] === '\n')) continue;
    }

    if (/\s/.test(ch)) {
      if (!prevSpace) {
        chars.push(' ');
        starts.push(i);
        ends.push(i + 1);
        prevSpace = true;
      } else if (ends.length > 0) {
        ends[ends.length - 1] = i + 1;
      }
      continue;
    }

    prevSpace = false;
    const folded = foldChar(ch);
    for (let k = 0; k < folded.length; k++) {
      chars.push(folded[k]);
      starts.push(i);
      ends.push(i + 1);
    }
  }

  // Trim trailing space
  if (chars.length > 0 && chars[chars.length - 1] === ' ') {
    chars.pop();
    starts.pop();
    ends.pop();
  }

  return { norm: chars.join(''), starts, ends };
}

function cleanDisplayText(raw) {
  return raw
    .replace(/^>\s*/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSnippet(rawText, matchStart, matchEnd, contextRadius = 56) {
  // Clean markdown markers around raw slices for crisp display
  const rawBefore = rawText.slice(0, matchStart);
  const rawMatch = rawText.slice(matchStart, matchEnd);
  const rawAfter = rawText.slice(matchEnd);

  const beforeClean = cleanDisplayText(rawBefore);
  const matchClean = cleanDisplayText(rawMatch) || rawMatch.trim();
  const afterClean = cleanDisplayText(rawAfter);

  const clippedBefore =
    beforeClean.length > contextRadius
      ? '…' + beforeClean.slice(beforeClean.length - contextRadius).trimStart()
      : beforeClean;
  const clippedAfter =
    afterClean.length > contextRadius
      ? afterClean.slice(0, contextRadius).trimEnd() + '…'
      : afterClean;

  // Add space preservation hints if original had spaces at boundaries
  const padBefore = clippedBefore && /\s$/.test(rawBefore) ? ' ' : '';
  const padAfter = clippedAfter && /^\s/.test(rawAfter) ? ' ' : '';

  return {
    before: clippedBefore + padBefore,
    match: matchClean,
    after: padAfter + clippedAfter,
  };
}

export function validateSearchParams(rawQuery, rawLang = 'all') {
  if (typeof rawQuery !== 'string') throw searchError('INVALID_SEARCH_QUERY', 400);
  const trimmed = rawQuery.trim();
  if (!trimmed || trimmed.length > 300) throw searchError('INVALID_SEARCH_QUERY', 400);
  const langFilter = rawLang || 'all';
  if (!['all', 'ko', 'en'].includes(langFilter)) throw searchError('INVALID_LANGUAGE', 400);
  return { query: trimmed, langFilter };
}

/**
 * Executes word/sentence search across authorized scenes & languages only.
 * @param {{
 *   query: string,
 *   languages: Array<'ko'|'en'>,
 *   scenes: Array<{ id: string, act: string, title: { ko?: string, en?: string } }>,
 *   loadText: (sceneId: string, lang: 'ko'|'en') => Promise<string|null>,
 *   maxResults?: number
 * }} options
 */
export async function searchAuthorizedScenes({
  query,
  languages,
  scenes,
  loadText,
  maxResults = 150,
}) {
  const { norm: qNorm } = normalizeWithMap(query, { stripMarkdown: true });
  if (!qNorm) return { query, totalMatches: 0, sceneCount: 0, truncated: false, results: [] };

  const results = [];
  const matchedScenes = new Set();
  let totalMatches = 0;
  let truncated = false;

  // Preload authorized scene texts in bounded parallel batches of 16
  const tasks = [];
  for (const sc of scenes) {
    for (const lang of languages) {
      tasks.push({ sc, lang });
    }
  }

  const loaded = new Array(tasks.length).fill(null);
  const BATCH = 16;
  for (let i = 0; i < tasks.length; i += BATCH) {
    const slice = tasks.slice(i, i + BATCH);
    const vals = await Promise.all(
      slice.map(t => loadText(t.sc.id, t.lang).catch(() => null))
    );
    for (let k = 0; k < vals.length; k++) {
      loaded[i + k] = vals[k];
    }
  }

  const scanSegment = (sc, lang, rawSegment, kind, paragraphIndex) => {
    if (!rawSegment) return;
    const { norm, starts, ends } = normalizeWithMap(rawSegment, { stripMarkdown: true });
    if (!norm) return;
    let from = 0;
    while (from <= norm.length - qNorm.length) {
      const hit = norm.indexOf(qNorm, from);
      if (hit === -1) break;
      totalMatches += 1;
      matchedScenes.add(sc.id);
      if (results.length < maxResults) {
        const origStart = starts[hit];
        const origEnd = ends[hit + qNorm.length - 1];
        const snippet = buildSnippet(rawSegment, origStart, origEnd);
        results.push({
          sceneId: sc.id,
          act: sc.act,
          title: sc.title,
          lang,
          kind,
          paragraphIndex,
          before: snippet.before,
          match: snippet.match,
          after: snippet.after,
        });
      } else {
        truncated = true;
      }
      from = hit + Math.max(1, qNorm.length);
    }
  };

  for (let tIdx = 0; tIdx < tasks.length; tIdx++) {
    const { sc, lang } = tasks[tIdx];
    const body = loaded[tIdx];
    if (typeof body !== 'string' || !body) continue;

    // 1. Search scene title in that language
    const titleStr = sc.title?.[lang] || '';
    if (titleStr) {
      scanSegment(sc, lang, titleStr, 'title', -2);
    }

    // 2. Search Prologue epigraph (if PRO-C01-S01) and body paragraphs
    const { epigraph, mainBody } = splitPrologueEpigraph(sc.id, body);
    if (epigraph) {
      scanSegment(sc, lang, epigraph, 'epigraph', -1);
    }
    const paragraphs = splitMarkdownParagraphs(mainBody);
    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      scanSegment(sc, lang, paragraphs[pIdx], 'paragraph', pIdx);
    }
  }

  return {
    query,
    totalMatches,
    sceneCount: matchedScenes.size,
    truncated,
    results,
  };
}
