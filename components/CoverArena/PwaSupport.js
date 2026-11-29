import Head from 'next/head'
import { useEffect, useState } from 'react'
export default function PwaSupport({ showInstall = false }) {
  const [prompt, setPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [help, setHelp] = useState(false)
  const [ios, setIos] = useState(false)
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)')
    const update = () => setInstalled(standalone.matches || window.navigator.standalone === true)
    update()
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    const available = event => {event.preventDefault();setPrompt(event)}
    const done = () => {setInstalled(true);setPrompt(null);setHelp(false)}
    window.addEventListener('beforeinstallprompt', available)
    window.addEventListener('appinstalled', done)
    standalone.addEventListener('change', update)
    if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/cover-arena-sw.js', {scope:'/app'}).catch(() => {})
    return () => {window.removeEventListener('beforeinstallprompt', available);window.removeEventListener('appinstalled', done);standalone.removeEventListener('change', update)}
  }, [])
  const install = async () => {
    if (!prompt) {setHelp(!help);return}
    try { await prompt.prompt();await prompt.userChoice } finally {setPrompt(null)}
  }
  return <>
    <Head>
      <link rel="manifest" href="/cover-arena/manifest.webmanifest" />
      <link rel="apple-touch-icon" href="/cover-arena/icon-180.png" />
      <link rel="icon" type="image/png" href="/cover-arena/icon-192.png" />
      <meta name="theme-color" content="#111827" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="Cover Arena" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" key="viewport" />
    </Head>
    {showInstall && !installed && <div className="relative"><button onClick={install} aria-expanded={help} className="rounded-full border border-violet-400/40 px-3 py-2 text-sm text-violet-200">앱 설치</button>{help && <div className="absolute right-0 top-full z-40 mt-3 w-64 rounded-2xl border border-gray-700 bg-gray-900 p-4 text-sm leading-relaxed text-gray-200 shadow-xl"><p>{ios ? 'Safari에서 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하세요.' : '브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요. 메뉴가 없으면 Chrome 또는 Safari에서 열어주세요.'}</p><button onClick={()=>setHelp(false)} className="mt-3 text-violet-300">안내 닫기</button></div>}</div>}
  </>
}
