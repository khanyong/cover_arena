import { useState } from 'react'
import Link from 'next/link'
import { PROJECTS } from '../../data/projects'
import styles from './styles/ProjectHome.module.css'

const filters = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '운영 중' },
  { value: 'development', label: '개발 중' },
  { value: 'archived', label: '보관됨' },
] as const
const statusLabels = { active: '운영 중', development: '개발 중', archived: '보관됨' }

export default function LandingPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const search = query.trim().toLocaleLowerCase()
  const projects = PROJECTS.filter(project =>
    (filter === 'all' || project.status === filter) &&
    (!search || [project.title, project.subtitle, project.category, project.executiveSummary, project.overview, ...project.tech].join(' ').toLocaleLowerCase().includes(search))
  )

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#projects">프로젝트 목록으로 건너뛰기</a>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="주 메뉴">
          <Link href="/" className={styles.brand}><span aria-hidden="true">✳</span> PROJECTS <small>프로젝트 모음</small></Link>
          <div className={styles.navLinks}>
            <a href="#projects" className={styles.projectNav}>프로젝트</a>
            <Link href="/tools/ppt-converter" className={styles.toolNav}>PPT 변환</Link>
            <Link href="/auth" className={styles.login}>로그인 <span aria-hidden="true">↗</span></Link>
          </div>
        </nav>
      </header>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-heading">
          <div>
            <p className={styles.eyebrow}>PROJECT DIRECTORY</p>
            <h1 id="home-heading">프로젝트를 만나는<br />가장 간결한 시작<span>.</span></h1>
            <p className={styles.description}>진행 중인 작업부터 운영 중인 서비스까지.<br />프로젝트를 살펴보고 원하는 곳으로 이동하세요.</p>
            <a href="#projects" className={styles.primary}>프로젝트 둘러보기 <span aria-hidden="true">↓</span></a>
          </div>
          <aside className={styles.summary} aria-label="프로젝트 현황">
            <div className={styles.summaryTop}><span>프로젝트 현황</span><span aria-hidden="true">↗</span></div>
            <div className={styles.total}>{PROJECTS.length.toString().padStart(2, '0')}<span>개의 프로젝트</span></div>
            <div className={styles.summaryBottom}><span><i />운영 중 <strong>{PROJECTS.filter(p => p.status === 'active').length}</strong></span><span>개발 중 <strong>{PROJECTS.filter(p => p.status === 'development').length}</strong></span></div>
            <p>각 프로젝트의 소개와 바로가기를 한곳에서.</p>
          </aside>
        </section>
        <section id="projects" className={styles.projects} aria-labelledby="projects-heading">
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>EXPLORE</p><h2 id="projects-heading">모든 프로젝트 <span>{PROJECTS.length}</span></h2></div><p>소개를 읽거나 프로젝트로 바로 이동하세요.</p></div>
          <div className={styles.toolbar}>
            <div className={styles.filters} aria-label="프로젝트 상태 필터">{filters.filter(item => item.value === 'all' || PROJECTS.some(p => p.status === item.value)).map(item => <button type="button" key={item.value} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>{item.label}</button>)}</div>
            <div className={styles.search}><label htmlFor="project-search" className={styles.srOnly}>프로젝트 검색</label><span aria-hidden="true">⌕</span><input id="project-search" type="search" placeholder="이름, 설명, 기술로 검색" value={query} onChange={e => setQuery(e.target.value)} /></div>
          </div>
          <p className={styles.result} role="status">{projects.length}개의 프로젝트</p>
          <div className={styles.grid}>{projects.map((project, index) => (
            <article className={styles.card} key={project.id}>
              <div className={styles.cardTop}><span className={styles.number}>{(index + 1).toString().padStart(2, '0')}</span><span className={`${styles.status} ${project.status === 'active' ? styles.active : ''}`}>{statusLabels[project.status]}</span></div>
              <p className={styles.category}>{project.category}</p>
              <h3>{project.title}</h3>
              <p className={styles.subtitle}>{project.subtitle}</p>
              <p className={styles.overview}>{project.executiveSummary || project.overview}</p>
              <div className={styles.tech} aria-label="사용 기술">{project.tech.slice(0, 3).map(tech => <span key={tech}>{tech}</span>)}{project.tech.length > 3 && <span>+{project.tech.length - 3}</span>}</div>
              <div className={styles.actions}>
                <Link href={project.slug === 'ppt-converter' ? (project.path || '/tools/ppt-converter') : `/projects/${project.slug}`} aria-label={`${project.title} 자세히 보기`}>자세히 보기 <span aria-hidden="true">→</span></Link>
                <div>{project.id === 'spatial-vibration-1' && <a href="https://doi.org/10.5281/zenodo.21206843" target="_blank" rel="noopener noreferrer" aria-label="연구 DOI 새 탭에서 열기">DOI ↗</a>}{project.path && <Link href={project.path} target={project.path.startsWith('http') ? '_blank' : undefined} rel={project.path.startsWith('http') ? 'noopener noreferrer' : undefined} className={styles.open} aria-label={`${project.title} 바로가기${project.path.startsWith('http') ? ' (새 탭)' : ''}`}>바로가기 <span aria-hidden="true">↗</span></Link>}</div>
              </div>
            </article>
          ))}</div>
          {projects.length === 0 && <div className={styles.empty}><h3>일치하는 프로젝트가 없습니다.</h3><p>다른 검색어를 입력하거나 필터를 변경해주세요.</p><button type="button" onClick={() => { setQuery(''); setFilter('all') }}>전체 프로젝트 보기</button></div>}
        </section>
        <section className={styles.contact} aria-label="연락처"><div><h2>프로젝트에 대해 이야기 나누고 싶으신가요?</h2><p>문의와 협업 제안을 이메일로 보내주세요.</p></div><a href="mailto:bll-pro@bll-pro.com">이메일로 문의하기 <span aria-hidden="true">↗</span></a></section>
      </main>
      <footer className={styles.footer}><span>✳ PROJECTS</span><p>프로젝트 모음</p><a href="#home-heading">맨 위로 ↑</a></footer>
    </div>
  )
}
