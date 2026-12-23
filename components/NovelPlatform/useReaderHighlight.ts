import { useCallback, useEffect, useState } from 'react';

function foldChar(ch: string): string {
  if (ch === '“' || ch === '”' || ch === '„' || ch === '≪' || ch === '≫') return '"';
  if (ch === '‘' || ch === '’' || ch === '‚') return "'";
  if (ch === '—' || ch === '–' || ch === '−') return '-';
  return ch.toLowerCase();
}

function normalizeQuery(q: string): string {
  const out: string[] = [];
  let prevSpace = true;
  for (let i = 0; i < q.length; i++) {
    const ch = q[i];
    if (ch === '*') continue;
    if (/\s/.test(ch)) {
      if (!prevSpace) {
        out.push(' ');
        prevSpace = true;
      }
      continue;
    }
    prevSpace = false;
    out.push(foldChar(ch));
  }
  if (out.length && out[out.length - 1] === ' ') out.pop();
  return out.join('');
}

function unwrapExistingMarks(root: HTMLElement) {
  const marks = root.querySelectorAll('mark[data-ros-mark]');
  marks.forEach(mark => {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
  });
}

function collectTextNodes(block: HTMLElement): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parentEl = node.parentElement;
      if (!parentEl) return NodeFilter.FILTER_REJECT;
      if (parentEl.closest('.katex, script, style, mark[data-ros-mark], [data-para-num]')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let cur = walker.nextNode();
  while (cur) {
    nodes.push(cur as Text);
    cur = walker.nextNode();
  }
  return nodes;
}

function highlightBlock(block: HTMLElement, qNorm: string, startMarkIndex: number): number {
  const textNodes = collectTextNodes(block);
  if (!textNodes.length) return startMarkIndex;

  // Build combined raw string + node offset table
  const nodeRanges: Array<{ node: Text; start: number; end: number }> = [];
  let fullRaw = '';
  for (const node of textNodes) {
    const val = node.nodeValue || '';
    const s = fullRaw.length;
    fullRaw += val;
    nodeRanges.push({ node, start: s, end: fullRaw.length });
  }
  if (!fullRaw.trim()) return startMarkIndex;

  // Build normalized string -> raw [start, end] index map
  const normChars: string[] = [];
  const rawStarts: number[] = [];
  const rawEnds: number[] = [];
  let prevSpace = true;

  for (let i = 0; i < fullRaw.length; i++) {
    const ch = fullRaw[i];
    if (/\s/.test(ch)) {
      if (!prevSpace) {
        normChars.push(' ');
        rawStarts.push(i);
        rawEnds.push(i + 1);
        prevSpace = true;
      } else if (rawEnds.length > 0) {
        rawEnds[rawEnds.length - 1] = i + 1;
      }
      continue;
    }
    prevSpace = false;
    const f = foldChar(ch);
    for (let k = 0; k < f.length; k++) {
      normChars.push(f[k]);
      rawStarts.push(i);
      rawEnds.push(i + 1);
    }
  }
  if (normChars.length && normChars[normChars.length - 1] === ' ') {
    normChars.pop();
    rawStarts.pop();
    rawEnds.pop();
  }

  const normStr = normChars.join('');
  if (normStr.length < qNorm.length) return startMarkIndex;

  const rawSpans: Array<[number, number]> = [];
  let from = 0;
  while (from <= normStr.length - qNorm.length) {
    const idx = normStr.indexOf(qNorm, from);
    if (idx === -1) break;
    rawSpans.push([rawStarts[idx], rawEnds[idx + qNorm.length - 1]]);
    from = idx + Math.max(1, qNorm.length);
  }
  if (!rawSpans.length) return startMarkIndex;

  // Wrap spans in reverse order so earlier text node offsets remain valid
  const totalAdded = rawSpans.length;
  for (let sIdx = rawSpans.length - 1; sIdx >= 0; sIdx--) {
    const [mStart, mEnd] = rawSpans[sIdx];
    const markNumber = startMarkIndex + sIdx;

    for (let nIdx = nodeRanges.length - 1; nIdx >= 0; nIdx--) {
      const nr = nodeRanges[nIdx];
      const segStart = Math.max(mStart, nr.start);
      const segEnd = Math.min(mEnd, nr.end);
      if (segEnd <= segStart) continue;

      const localStart = segStart - nr.start;
      const localEnd = segEnd - nr.start;
      let targetNode = nr.node;
      if (localEnd < (targetNode.nodeValue?.length || 0)) {
        targetNode.splitText(localEnd);
      }
      if (localStart > 0) {
        targetNode = targetNode.splitText(localStart);
      }
      const mark = document.createElement('mark');
      mark.setAttribute('data-ros-mark', String(markNumber));
      mark.className = 'ros-search-mark';
      targetNode.parentNode?.insertBefore(mark, targetNode);
      mark.appendChild(targetNode);
    }
  }

  return startMarkIndex + totalAdded;
}

export interface JumpTarget {
  sceneId: string;
  paragraphIndex: number;
  lang: 'ko' | 'en';
  nonce: number;
}

export function useReaderHighlight({
  containerRef,
  activeQuery,
  bodyReadyKey,
  jumpTarget,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  activeQuery: string;
  bodyReadyKey: string;
  jumpTarget: JumpTarget | null;
}) {
  const [markCount, setMarkCount] = useState(0);
  const [activeMarkIdx, setActiveMarkIdx] = useState(0);

  const focusMark = useCallback((root: HTMLElement, targetIdx: number, scroll = true) => {
    const allMarks = root.querySelectorAll('mark[data-ros-mark]');
    allMarks.forEach(el => {
      if (el.getAttribute('data-ros-mark') === String(targetIdx)) {
        el.setAttribute('data-ros-mark-active', 'true');
      } else {
        el.removeAttribute('data-ros-mark-active');
      }
    });
    const firstPart = root.querySelector(`mark[data-ros-mark="${targetIdx}"]`) as HTMLElement | null;
    if (firstPart && scroll) {
      firstPart.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    unwrapExistingMarks(root);

    const qNorm = normalizeQuery(activeQuery);
    if (!qNorm || !bodyReadyKey) {
      setMarkCount(0);
      setActiveMarkIdx(0);
      return;
    }

    const blocks = root.querySelectorAll('h1, h2, blockquote, p, li');
    let nextIdx = 0;
    blocks.forEach(b => {
      nextIdx = highlightBlock(b as HTMLElement, qNorm, nextIdx);
    });

    setMarkCount(nextIdx);
    if (nextIdx === 0) {
      setActiveMarkIdx(0);
      return;
    }

    // Choose best initial mark based on jumpTarget paragraphIndex & lang
    let chosenIdx = 0;
    if (jumpTarget) {
      let targetContainer: HTMLElement | null = null;
      if (jumpTarget.paragraphIndex === -2) {
        targetContainer = root.querySelector(`[data-title-lang="${jumpTarget.lang}"]`) || root.querySelector('h1');
      } else if (jumpTarget.paragraphIndex === -1) {
        targetContainer = root.querySelector('[data-prologue-epigraph]');
      } else {
        targetContainer =
          root.querySelector(`[data-lang-col="${jumpTarget.lang}"][data-para-idx="${jumpTarget.paragraphIndex}"]`) ||
          root.querySelector(`[data-para-idx="${jumpTarget.paragraphIndex}"]`) ||
          (() => {
            const rows = root.querySelectorAll(`[data-bilingual-row]`);
            for (let i = 0; i < rows.length; i++) {
              const r = rows[i] as HTMLElement;
              const rangeAttr = r.getAttribute(
                jumpTarget.lang === 'en' ? 'data-en-range' : 'data-ko-range'
              );
              if (rangeAttr) {
                const [a, b] = rangeAttr.split('-').map(Number);
                if (jumpTarget.paragraphIndex >= a && jumpTarget.paragraphIndex <= b) {
                  return (r.querySelector(`[lang="${jumpTarget.lang}"]`) as HTMLElement) || r;
                }
              }
            }
            return null;
          })();
      }

      if (targetContainer) {
        const m = targetContainer.querySelector('mark[data-ros-mark]');
        if (m) {
          chosenIdx = Number(m.getAttribute('data-ros-mark')) || 0;
        } else {
          targetContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }

    setActiveMarkIdx(chosenIdx);
    focusMark(root, chosenIdx, true);

    return () => {
      unwrapExistingMarks(root);
    };
  }, [containerRef, activeQuery, bodyReadyKey, jumpTarget, focusMark]);

  const stepMark = useCallback(
    (delta: 1 | -1) => {
      if (markCount <= 0 || !containerRef.current) return;
      const next = (activeMarkIdx + delta + markCount) % markCount;
      setActiveMarkIdx(next);
      focusMark(containerRef.current, next, true);
    },
    [markCount, activeMarkIdx, containerRef, focusMark]
  );

  return { markCount, activeMarkIdx, stepMark };
}
