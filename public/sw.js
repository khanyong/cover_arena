/* The Resonance of Space — Security-Preserving Reader Service Worker
 *
 * Security invariant:
 * - Manuscript bodies, illustrations, auth sessions, and invite-gated endpoints (/api/*)
 *   are STRICTLY NetworkOnly and are NEVER written to Cache Storage.
 * - Only immutable static UI shell bundles (/_next/static/*), KaTeX math fonts,
 *   and public PWA icons/manifest are cached for instant mobile startup.
 */
const SHELL_CACHE = 'ros-shell-v55';
const PRECACHE_URLS = [
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/favicon-32.png',
];

const OFFLINE_HTML = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <meta name="theme-color" content="#264f47" />
  <title>공간의 공명 · 오프라인 안내</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f7f8fa;color:#1d2939;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
    @media(prefers-color-scheme:dark){body{background:#11131a;color:#e5e7eb}.card{background:#1b2029!important;border-color:#343d4b!important}}
    .card{max-width:420px;width:100%;background:#fff;border:1px solid #dce2e7;border-radius:18px;padding:28px 24px;box-sizing:border-box}
    .eyebrow{font-size:11px;font-weight:700;letter-spacing:.14em;color:#4b7669;margin:0 0 10px}
    h1{font-size:22px;margin:0 0 12px;line-height:1.35}
    p{font-size:14px;line-height:1.75;opacity:.85;margin:0 0 20px;word-break:keep-all}
    button{width:100%;min-height:44px;border:0;border-radius:10px;background:#264f47;color:#fff;font-size:14px;font-weight:700;cursor:pointer}
  </style>
</head>
<body>
  <main class="card">
    <p class="eyebrow">THE RESONANCE OF SPACE</p>
    <h1>네트워크 연결을 확인해 주세요</h1>
    <p>『공간의 공명』 서재는 독자별 열람 권한과 초대 유효기간 보호를 위해 원고 본문을 기기에 오프라인 저장하지 않습니다. 인터넷 연결 후 다시 시도해 주세요.</p>
    <button type="button" onclick="location.reload()">다시 시도</button>
  </main>
</body>
</html>`;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SHELL_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'ROS_CLEAR_PWA_CACHE') {
    event.waitUntil(caches.delete(SHELL_CACHE));
  }
});

function isSensitiveOrDynamic(request, url) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith('/api/')) return true;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return true;
  if (url.pathname.startsWith('/_next/data/')) return true;
  if (url.searchParams.has('invite')) return true;
  if (request.headers.has('authorization') || request.headers.has('x-ros-invite')) return true;
  return false;
}

function isImmutableShellAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  );
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept or cache manuscript APIs, auth/invite requests, dev HMR, or cross-origin calls
  if (isSensitiveOrDynamic(request, url)) {
    return;
  }

  // Immutable UI shell bundles, KaTeX fonts, and app icons: Cache-First
  if (isImmutableShellAsset(url)) {
    // Do not cache dev-mode unhashed bundles on localhost/127.0.0.1 so hot reload is always live
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return;
    }
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then(cache => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // HTML document navigations: Network-Only with branded offline fallback (no HTML body caching)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(OFFLINE_HTML, {
          status: 503,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
        })
      )
    );
  }
});
