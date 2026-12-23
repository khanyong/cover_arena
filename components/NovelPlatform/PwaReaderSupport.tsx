import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredInstallEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredInstallEvent = e as BeforeInstallPromptEvent;
    notifyListeners();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallEvent = null;
    notifyListeners();
  });
}

export function registerReaderServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
}

export function clearPwaShellCache() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.controller?.postMessage({ type: 'ROS_CLEAR_PWA_CACHE' });
}

export function PwaInstallButton({
  lang = 'ko',
  variant = 'toolbar',
}: {
  lang?: 'ko' | 'en';
  variant?: 'toolbar' | 'home';
}) {
  const isEn = lang === 'en';
  const [isStandalone, setIsStandalone] = useState(true); // default true during SSR to avoid flash
  const [canPromptNatively, setCanPromptNatively] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    registerReaderServiceWorker();

    const checkStandalone = () => {
      const standaloneMatch =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      setIsStandalone(standaloneMatch);
    };
    checkStandalone();

    const ua = window.navigator.userAgent || '';
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    setIsIos(iosDevice);

    const syncPrompt = () => setCanPromptNatively(Boolean(deferredInstallEvent));
    syncPrompt();
    listeners.add(syncPrompt);

    const mql = window.matchMedia('(display-mode: standalone)');
    mql.addEventListener?.('change', checkStandalone);
    return () => {
      listeners.delete(syncPrompt);
      mql.removeEventListener?.('change', checkStandalone);
    };
  }, []);

  // Hide install button when already launched inside installed standalone PWA
  if (isStandalone) return null;

  const handleClick = async () => {
    if (deferredInstallEvent) {
      try {
        await deferredInstallEvent.prompt();
        await deferredInstallEvent.userChoice;
      } catch {}
      deferredInstallEvent = null;
      setCanPromptNatively(false);
      return;
    }
    setShowGuide(v => !v);
  };

  const buttonStyle =
    variant === 'home'
      ? {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          minHeight: '48px',
          padding: '12px 16px',
          fontSize: '12px',
          fontWeight: 600,
          borderRadius: '10px',
          border: '1px solid #cfd8df',
          background: '#f2f6f4',
          color: '#264f47',
          cursor: 'pointer',
        }
      : undefined;

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleClick}
        style={buttonStyle}
        className={
          variant === 'toolbar'
            ? 'inline-flex items-center gap-1.5 border border-stone-500/40 rounded px-2.5 sm:px-3 py-1.5 sm:py-2 font-medium'
            : undefined
        }
        aria-expanded={showGuide || undefined}
      >
        <span aria-hidden="true">📱</span>
        <span>
          {canPromptNatively
            ? isEn
              ? 'Install App'
              : '앱 설치'
            : isEn
              ? 'Read as App'
              : '앱으로 읽기'}
        </span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-label={isEn ? 'Install reader app' : '전자책 앱으로 설치 안내'}
          className="fixed inset-x-4 bottom-5 sm:inset-auto sm:right-5 sm:bottom-5 sm:w-[360px] z-50 rounded-2xl border border-stone-500/35 bg-[#ffffff] text-[#1d2939] dark:bg-[#1b2029] shadow-2xl p-4 font-sans text-left"
          style={{
            background: 'var(--surface, #ffffff)',
            color: 'var(--toc-text-strong, #1d2939)',
            borderColor: 'var(--line, #dce2e7)',
          }}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <strong className="text-sm font-bold">
              {isEn ? 'Add Reader to Home Screen' : '홈 화면에 『공간의 공명』 앱 추가'}
            </strong>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label={isEn ? 'Close' : '닫기'}
              className="text-xs px-2 py-1 rounded border border-stone-500/30 opacity-75 hover:opacity-100"
            >
              ✕
            </button>
          </div>
          {isIos ? (
            <p className="text-xs leading-relaxed opacity-85">
              {isEn ? (
                <>
                  Tap Safari’s <strong>Share (↑)</strong> button, then choose{' '}
                  <strong>Add to Home Screen</strong> to read in full-screen e-book mode without browser bars.
                </>
              ) : (
                <>
                  Safari 브라우저의 <strong>공유 버튼(↑)</strong>을 누른 뒤{' '}
                  <strong>‘홈 화면에 추가’</strong>를 선택하시면 주소창 없는 전용 전자책 화면으로 읽으실 수 있습니다.
                </>
              )}
            </p>
          ) : (
            <p className="text-xs leading-relaxed opacity-85">
              {isEn ? (
                <>
                  Open your browser menu (<strong>⋮</strong> or address-bar install icon) and select{' '}
                  <strong>Install app</strong> or <strong>Add to Home screen</strong> for a full-screen reader.
                </>
              ) : (
                <>
                  브라우저 우측 상단 메뉴(<strong>⋮</strong> 또는 주소창의 설치 아이콘)에서{' '}
                  <strong>‘앱 설치’</strong> 또는 <strong>‘홈 화면에 추가’</strong>를 선택하시면 전용 리더 앱으로 열립니다.
                </>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
