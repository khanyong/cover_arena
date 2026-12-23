import Head from 'next/head';
import Link from 'next/link';
import styles from '../../styles/NovelHome.module.css';
import { PwaInstallButton } from '../../components/NovelPlatform/PwaReaderSupport';

const upcoming = [
  { number: '02', title: 'Vibrations of Space Vol 2', subtitle: 'Geometry of Power' },
  { number: '03', title: 'Vibrations of Space Vol 3', subtitle: 'The Severed World' },
  { number: '04', title: 'Vibrations of Space Vol 4', subtitle: 'Architects of Genesis' },
];

export default function NovelHome() {
  return (
    <div className={styles.page}>
      <Head><title>공간의 공명 · 소설 서재</title><meta name="description" content="유광용의 공간의 공명. 공개된 이야기를 읽고, 시리즈의 다음 권을 만나보세요." /><meta name="theme-color" content="#264f47" /><link rel="manifest" href="/manifest.webmanifest" /><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" /><link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" /></Head>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="소설 서재 메뉴">
          <Link href="/" className={styles.brand}><span aria-hidden="true">✳</span> PROJECTS <small>소설 서재</small></Link>
          <div className={styles.links}><Link href="/">전체 프로젝트</Link><Link href="/read/quantum-vibration-novel?lang=both">영한 비교 읽기</Link><Link href="/novel/quantum-vibration-novel?compare=b48a4f04#scene-b48a4f04">작업실 영한 검수 <span aria-hidden="true">↗</span></Link><Link href="/novel/quantum-vibration-novel?tab=queries">에이전트 쿼리 <span aria-hidden="true">↗</span></Link><Link href="/novel/reader-access">초대·권한 관리 <span aria-hidden="true">↗</span></Link><Link href="/novel/studio">작가 작업실 <span aria-hidden="true">↗</span></Link><Link href="/auth?next=%2Fnovel" className={styles.login}>로그인</Link></div>
        </nav>
      </header>
      <main className={styles.main}>
        <section className={styles.intro} aria-labelledby="library-title"><p className={styles.eyebrow}>THE NOVEL LIBRARY</p><h1 id="library-title">이야기가 시작되는 서재<span>.</span></h1><p>유광용 · Kwang Yong Yoo</p></section>
        <section className={styles.feature} aria-labelledby="featured-title">
          <div className={styles.cover} aria-label="공간의 공명 제1권 표지"><span>VIBRATIONS OF SPACE · 01</span><div><p>공간의<br />공명</p><span>THE RESONANCE<br />OF SPACE</span></div><footer><span>유광용</span><span>KWANG YONG YOO</span></footer></div>
          <div className={styles.detail}>
            <div className={styles.meta}><span>제1권</span><span className={styles.badge}>프롤로그·제0막 공개</span></div>
            <h2 id="featured-title">공간의 공명</h2><p className={styles.subtitle}>The Resonance of Space:<br />Architects of Spacetime</p>
            <p className={styles.description}>우주의 신호를 읽는 사람들.<br />그들이 발견한 세계와 선택의 이야기.</p>
            <div className={styles.readActions}><Link href="/read/quantum-vibration-novel?lang=ko" className={styles.primary}>한국어로 읽기 <span aria-hidden="true">→</span></Link><Link href="/read/quantum-vibration-novel?lang=en" className={styles.secondary}>Read in English <span aria-hidden="true">↗</span></Link><Link href="/read/quantum-vibration-novel?lang=both" className={styles.secondary}>영한 비교로 읽기 <span aria-hidden="true">⇄</span></Link><Link href="/read/quantum-vibration-novel?openSearch=1" className={styles.secondary}>🔍 단어·문장 검색</Link><PwaInstallButton lang="ko" variant="home" /></div>
            <p className={styles.access}>프롤로그와 제0막은 로그인 없이 읽을 수 있습니다.<br />이후 장면은 열람 권한을 받은 계정으로 이용해주세요.</p>
          </div>
        </section>
        <section className={styles.series} aria-labelledby="series-title">
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>CONTINUING THE STORY</p><h2 id="series-title">다음 이야기</h2></div><p>집필 중인 시리즈입니다.</p></div>
          <div className={styles.grid}>{upcoming.map(book => <article key={book.number} className={styles.card}><div className={styles.cardTop}><span>BOOK {book.number}</span><span className={styles.pending}>집필 중</span></div><h3>{book.title}</h3><p>{book.subtitle}</p><footer>독자 공개 준비 중</footer></article>)}</div>
        </section>
        <aside className={styles.studio}><div><h2>이야기를 만드는 작업실</h2><p>작품과 원고를 관리하는 작가 전용 공간입니다.</p></div><div className="flex flex-wrap gap-3"><Link href="/novel/reader-access">초대·권한 관리 <span aria-hidden="true">↗</span></Link><Link href="/novel/quantum-vibration-novel?tab=queries">에이전트 쿼리 <span aria-hidden="true">↗</span></Link><Link href="/novel/studio">작가 작업실로 <span aria-hidden="true">↗</span></Link></div></aside>
      </main>
      <footer className={styles.footer}><Link href="/">✳ PROJECTS</Link><span>소설 서재</span><p>유광용 · Kwang Yong Yoo</p></footer>
    </div>
  );
}
