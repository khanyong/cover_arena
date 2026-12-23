export const READING_SCROLL_STORAGE_KEY = 'ros-reader-scroll-v1';

export function buildReadingScopeKey({ inviteToken = null, userId = '', email = '' } = {}) {
  if (typeof inviteToken === 'string' && inviteToken.trim()) {
    return 'inv:' + inviteToken.trim().slice(0, 16);
  }
  if (typeof userId === 'string' && userId.trim()) {
    return 'usr:' + userId.trim();
  }
  if (typeof email === 'string' && email.trim()) {
    return 'eml:' + email.trim().toLowerCase();
  }
  return 'guest';
}

export function isSameAuthIdentity(prev, next) {
  if (!prev || !prev.ready) return false;
  const prevHas = Boolean(prev.hasSession);
  const nextHas = Boolean(next?.hasSession);
  if (prevHas !== nextHas) return false;
  if (!nextHas) return true;
  return (prev.userId || '') === (next?.userId || '') && (prev.email || '') === (next?.email || '');
}

export function parseReadingProgressMap(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function readSceneAnchor(storage, scopeKey, sceneId) {
  if (!storage || !scopeKey || !sceneId) return null;
  try {
    const map = parseReadingProgressMap(storage.getItem(READING_SCROLL_STORAGE_KEY));
    const entry = map?.[scopeKey]?.[sceneId];
    if (!entry || typeof entry !== 'object') return null;
    const p = Number(entry.p);
    const r = Number(entry.r);
    const y = Number(entry.y ?? 0);
    const t = Number(entry.t ?? 0);
    if (!Number.isFinite(p) || p < -1 || !Number.isFinite(r) || !Number.isFinite(y) || y < 0) {
      return null;
    }
    return {
      p: Math.trunc(p),
      r: Math.min(1, Math.max(0, r)),
      y: Math.round(y),
      t: Number.isFinite(t) ? t : 0,
    };
  } catch {
    return null;
  }
}

export function writeSceneAnchor(storage, scopeKey, sceneId, anchor, maxScenes = 80) {
  if (!storage || !scopeKey || !sceneId || !anchor) return false;
  const p = Number(anchor.p);
  const r = Number(anchor.r ?? 0);
  const y = Number(anchor.y ?? 0);
  if (!Number.isFinite(p) || p < -1 || !Number.isFinite(r) || !Number.isFinite(y)) return false;
  try {
    const map = parseReadingProgressMap(storage.getItem(READING_SCROLL_STORAGE_KEY));
    const bucket = map[scopeKey] && typeof map[scopeKey] === 'object' && !Array.isArray(map[scopeKey])
      ? { ...map[scopeKey] }
      : {};
    bucket[sceneId] = {
      p: Math.trunc(p),
      r: Math.round(Math.min(1, Math.max(0, r)) * 10000) / 10000,
      y: Math.max(0, Math.round(y)),
      t: Number.isFinite(anchor.t) ? anchor.t : Date.now(),
    };
    const keys = Object.keys(bucket);
    if (keys.length > maxScenes) {
      keys
        .sort((a, b) => (bucket[b]?.t || 0) - (bucket[a]?.t || 0))
        .slice(maxScenes)
        .forEach((k) => { delete bucket[k]; });
    }
    map[scopeKey] = bucket;
    storage.setItem(READING_SCROLL_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export function computeAnchorFromBlocks({ scrollY = 0, anchorY = 72, blocks = [] } = {}) {
  const safeScrollY = Math.max(0, Number(scrollY) || 0);
  if (safeScrollY <= 16 || !Array.isArray(blocks) || blocks.length === 0) {
    return { p: 0, r: 0, y: Math.round(safeScrollY) };
  }
  const first = blocks[0];
  if (first.top > anchorY) {
    return { p: -1, r: 0, y: Math.round(safeScrollY) };
  }
  let target = blocks[blocks.length - 1];
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].bottom > anchorY) {
      target = blocks[i];
      break;
    }
  }
  const height = Math.max(Number(target.height) || 0, 1);
  const ratio = Math.min(1, Math.max(0, (anchorY - target.top) / height));
  return {
    p: Math.trunc(target.paraIdx),
    r: Math.round(ratio * 10000) / 10000,
    y: Math.round(safeScrollY),
  };
}

export function computeTargetScrollY({ scrollY = 0, anchorY = 72, anchor = null, blockRect = null } = {}) {
  if (!anchor) return 0;
  if (anchor.p < 0 || !blockRect) {
    return Math.max(0, Math.round(Number(anchor.y) || 0));
  }
  if (anchor.p === 0 && (Number(anchor.r) || 0) === 0 && (Number(anchor.y) || 0) <= 16) {
    return 0;
  }
  const ratio = Math.min(1, Math.max(0, Number(anchor.r) || 0));
  const height = Math.max(Number(blockRect.height) || 0, 0);
  return Math.max(0, Math.round(scrollY + blockRect.top - anchorY + ratio * height));
}

export function getViewportAnchorY(doc) {
  if (!doc) return 72;
  let bottom = 0;
  const header = doc.querySelector('header');
  if (header && typeof header.getBoundingClientRect === 'function') {
    const r = header.getBoundingClientRect();
    if (r.bottom > 0 && r.bottom < 220) bottom = Math.max(bottom, r.bottom);
  }
  return Math.round((bottom || 56) + 14);
}

function extractBlockParaIdx(el) {
  const direct = el.getAttribute('data-para-idx');
  if (direct !== null && direct !== '') {
    const n = Number(direct);
    if (Number.isFinite(n)) return Math.trunc(n);
  }
  const koRange = el.getAttribute('data-ko-range');
  if (koRange) {
    const first = Number(koRange.split('-')[0]);
    if (Number.isFinite(first)) return Math.trunc(first);
  }
  const biRow = el.getAttribute('data-bilingual-row');
  if (biRow !== null && biRow !== '') {
    const n = Number(biRow);
    if (Number.isFinite(n)) return Math.trunc(n);
  }
  return -1;
}

export function findParagraphBlockElement(articleEl, paraIdx) {
  if (!articleEl || !Number.isFinite(paraIdx) || paraIdx < 0) return null;
  const direct = articleEl.querySelector(`[data-para-idx="${paraIdx}"]`);
  if (direct) return direct;
  const rows = articleEl.querySelectorAll('[data-bilingual-row]');
  let fallback = null;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const kr = row.getAttribute('data-ko-range');
    if (kr) {
      const [a, b] = kr.split('-').map(Number);
      if (paraIdx >= a && paraIdx <= b) return row;
      if (a <= paraIdx) fallback = row;
    }
  }
  return fallback;
}

export function captureArticleAnchor(articleEl, win) {
  if (!articleEl || !win) return null;
  const nodes = articleEl.querySelectorAll('[data-para-idx], [data-bilingual-row]');
  if (!nodes.length) return null;
  const blocks = [];
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const paraIdx = extractBlockParaIdx(el);
    if (paraIdx < 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0 && rect.width <= 0) continue;
    blocks.push({ paraIdx, top: rect.top, bottom: rect.bottom, height: rect.height });
  }
  if (!blocks.length) return null;
  const anchorY = getViewportAnchorY(win.document);
  return computeAnchorFromBlocks({ scrollY: win.scrollY || 0, anchorY, blocks });
}

export function resolveAnchorScrollY(articleEl, anchor, win) {
  if (!articleEl || !anchor || !win) return null;
  const anchorY = getViewportAnchorY(win.document);
  if (anchor.p < 0) {
    return computeTargetScrollY({ scrollY: win.scrollY || 0, anchorY, anchor, blockRect: null });
  }
  const el = findParagraphBlockElement(articleEl, anchor.p);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return computeTargetScrollY({
    scrollY: win.scrollY || 0,
    anchorY,
    anchor,
    blockRect: { top: rect.top, height: rect.height },
  });
}
