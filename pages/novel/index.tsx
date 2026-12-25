import { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import styles from '../../styles/NovelHome.module.css';
import { useNovelReaderAccount } from '../../components/NovelPlatform/useNovelReaderAccount';
import { PwaInstallButton } from '../../components/NovelPlatform/PwaReaderSupport';
import { trackAnonVisit } from '../../lib/novel-reader/anonVisit';

const standalone = process.env.NEXT_PUBLIC_ROS_STANDALONE === '1';

const upcoming = [
  { number: '02', title: 'The Resonance of Space · Book II', subtitle: 'Geometry of Power' },
  { number: '03', title: 'The Resonance of Space · Book III', subtitle: 'The Severed World' },
  { number: '04', title: 'The Resonance of Space · Book IV', subtitle: 'Architects of Genesis' },
];

export default function NovelHome() {
  const account = useNovelReaderAccount();
  useEffect(() => {
    if (!account.ready || account.token) return;
    trackAnonVisit({ pageKind: 'home' });
  }, [account.ready, account.token]);
  return (
    <div className={styles.page}>
      <Head>
        <title>The Resonance of Space · 공간의 공명</title>
        <meta name="description" content="공간의 공명 (The Resonance of Space: Architects of Spacetime) — 유광용 · Kwang Yong Yoo" />
        <meta name="theme-color" content="#264f47" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="공간의 공명" />
      </Head>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="소설 서재 메뉴">
          <Link href={standalone ? '/' : '/novel'} className={styles.brand}>
            <span aria-hidden="true">✳</span> THE RESONANCE OF SPACE <small>공간의 공명</small>
          </Link>
          <div className={styles.links}>
            {!standalone && <Link href="/">전체 프로젝트</Link>}
            <Link href="/read/quantum-vibration-novel?lang=both">영한 비교 읽기</Link>
            <Link href="/novel/reader-access">열람·초대 관리</Link>
            {!standalone && <Link href="/novel/quantum-vibration-novel?tab=queries">에이전트 쿼리</Link>}
            <Link href="/novel/quantum-vibration-novel?compare=b48a4f04#scene-b48a4f04">작업실 영한 검수 <span aria-hidden="true">↗</span></Link>
            {account.ready && account.token ? (
              <Link href="/novel/reader-access" className={styles.login}>관리실 열기 ({account.email.split('@')[0]})</Link>
            ) : (
              <Link href="/auth?next=%2Fnovel%2Freader-access" className={styles.login}>로그인</Link>
            )}
          </div>
        </nav>
      </header>
      <main className={styles.main}>
        <section className={styles.intro} aria-labelledby="library-title">
          <p className={styles.eyebrow}>THE RESONANCE OF SPACE</p>
          <h1 id="library-title">공간의 공명<span>.</span></h1>
          <p>유광용 · Kwang Yong Yoo</p>
        </section>
        <section className={styles.feature} aria-labelledby="featured-title">
          <div className={styles.cover} aria-label="공간의 공명 제1권 표지">
            <span>THE RESONANCE OF SPACE · 01</span>
            <div>
              <p>공간의<br />공명</p>
              <span>ARCHITECTS<br />OF SPACETIME</span>
            </div>
            <footer>
              <span>유광용</span>
              <span>KWANG YONG YOO</span>
            </footer>
          </div>
          <div className={styles.detail}>
            <div className={styles.meta}>
              <span>BOOK I</span>
              <span className={styles.badge}>English · 한국어</span>
            </div>
            <h2 id="featured-title">공간의 공명</h2>
            <p className={styles.subtitle}>The Resonance of Space:<br />Architects of Spacetime</p>
            <p className={styles.description}>우주의 신호를 읽는 사람들.<br />그들이 발견한 세계와 선택의 이야기.</p>
            <div className={styles.readActions}>
              <Link href="/read/quantum-vibration-novel?lang=ko" className={styles.primary}>한국어로 읽기 <span aria-hidden="true">→</span></Link>
              <Link href="/read/quantum-vibration-novel?lang=en" className={styles.secondary}>Read in English <span aria-hidden="true">↗</span></Link>
              <Link href="/read/quantum-vibration-novel?lang=both" className={styles.secondary}>영한 비교로 읽기 <span aria-hidden="true">⇄</span></Link>
              <Link href="/read/quantum-vibration-novel?openSearch=1" className={styles.secondary}>🔍 단어·문장 검색</Link>
              <PwaInstallButton lang="ko" variant="home" />
            </div>
            <p className={styles.access}>
              공개 지정 구간은 로그인 없이 바로 읽을 수 있으며,<br />
              비공개 초대를 받으신 독자께서는 메일 내 전용 링크로 접속해 주세요.
            </p>
          </div>
        </section>
        <section className={styles.series} aria-labelledby="series-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>CONTINUING THE SERIES</p>
              <h2 id="series-title">이어지는 이야기</h2>
            </div>
            <p>집필 중인 연작 시리즈입니다.</p>
          </div>
          <div className={styles.grid}>
            {upcoming.map(book => (
              <article key={book.number} className={styles.card}>
                <div className={styles.cardTop}>
                  <span>BOOK {book.number}</span>
                  <span className={styles.pending}>집필 중</span>
                </div>
                <h3>{book.title}</h3>
                <p>{book.subtitle}</p>
                <footer>독자 공개 준비 중</footer>
              </article>
            ))}
          </div>
        </section>
        <aside className={styles.studio}>
          <div>
            <h2>작가 전용 스튜디오 &amp; 초대 관리</h2>
            <p>원고 검수, 독자 제공본 지정 및 특정 독자 맞춤형 기간제 초대 링크를 발송합니다.</p>
          </div>
          <Link href="/novel/reader-access">초대·권한 관리로 <span aria-hidden="true">↗</span></Link>
        </aside>
      </main>
      <footer className={styles.footer}>
        <Link href={standalone ? '/' : '/novel'}>✳ THE RESONANCE OF SPACE</Link>
        <span>공간의 공명</span>
        <p>유광용 · Kwang Yong Yoo</p>
      </footer>
    </div>
  );
}
