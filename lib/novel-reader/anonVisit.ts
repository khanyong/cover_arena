const VISITOR_ID_KEY = 'ros_anon_vid_v1';
const IGNORE_DEVICE_KEY = 'ros_ignore_analytics_v1';

export function isDeviceExcludedFromAnalytics(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(IGNORE_DEVICE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setDeviceExcludedFromAnalytics(excluded: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (excluded) {
      window.localStorage.setItem(IGNORE_DEVICE_KEY, '1');
    } else {
      window.localStorage.removeItem(IGNORE_DEVICE_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. restricted private mode).
  }
}

function getOrCreateVisitorId(): string | null {
  try {
    let vid = window.localStorage.getItem(VISITOR_ID_KEY);
    if (vid && /^[a-f0-9-]{16,64}$/i.test(vid)) return vid;
    const raw = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
    vid = raw.toLowerCase().replace(/[^a-f0-9-]/g, '').slice(0, 64);
    if (vid.length < 16) return null;
    window.localStorage.setItem(VISITOR_ID_KEY, vid);
    return vid;
  } catch {
    return null;
  }
}

export function trackAnonVisit(params: {
  pageKind: 'home' | 'reader' | 'scene';
  sceneId?: string | null;
  lang?: 'ko' | 'en' | 'both' | null;
}): void {
  if (typeof window === 'undefined') return;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return;
  if (isDeviceExcludedFromAnalytics()) return;
  const visitorId = getOrCreateVisitorId();
  if (!visitorId) return;

  const payload = JSON.stringify({
    visitorId,
    pageKind: params.pageKind,
    sceneId: params.sceneId || null,
    lang: params.lang || null,
    referrer: document.referrer || '',
  });

  try {
    void fetch('/api/novel-visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
      credentials: 'omit',
      cache: 'no-store',
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt reading.
  }
}
