import { useState, useEffect } from 'react'
import Head from 'next/head'
import styles from '../styles/Auth.module.css'
import Link from 'next/link'
import { auth, supabase } from '../shared/lib/supabase'
import { getSafeAuthReturnPath } from '../shared/lib/authReturnPath'
import { useRouter } from 'next/router'

const standalone = process.env.NEXT_PUBLIC_ROS_STANDALONE === '1'

function resolveReturnPath(routerNext) {
  if (typeof routerNext === 'string' && routerNext.length > 0) {
    return getSafeAuthReturnPath(routerNext)
  }
  if (typeof window !== 'undefined') {
    const rawNext = new URLSearchParams(window.location.search).get('next')
    if (rawNext) return getSafeAuthReturnPath(rawNext)
  }
  return '/read/quantum-vibration-novel'
}

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [activeUserEmail, setActiveUserEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  useEffect(() => {
    if (router.query.mode === 'signup') {
      setIsLogin(false)
    }
  }, [router.query.mode])

  useEffect(() => {
    let cancelled = false
    const checkUser = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession()
        if (!sessionData?.session) {
          if (!cancelled) {
            setActiveUserEmail('')
            setCheckingSession(false)
          }
          return
        }
        const { data, error } = await supabase.auth.getUser()
        if (error || !data?.user?.id || data.user.is_anonymous) {
          // Stale or invalid local token: clean up locally so login form never bounces
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
          if (!cancelled) {
            setActiveUserEmail('')
            setCheckingSession(false)
          }
          return
        }
        if (!cancelled) {
          setActiveUserEmail(data.user.email || '로그인된 계정')
          setCheckingSession(false)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('로그인 상태 확인 에러:', error)
          setActiveUserEmail('')
          setCheckingSession(false)
        }
      }
    }
    checkUser()
    return () => { cancelled = true }
  }, [])

  const handleSignOutToSwitch = async () => {
    setLoading(true)
    setMessage('')
    try {
      await supabase.auth.signOut({ scope: 'local' })
      setActiveUserEmail('')
    } catch (err) {
      console.error('로그아웃 에러:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setMessage('')

    const destination = resolveReturnPath(router.query.next)

    try {
      if (isLogin) {
        const { data, error } = await auth.signIn(email.trim(), password)
        if (error) {
          setMessage(error.message)
          console.error('로그인 에러:', error)
        } else if (data?.user?.id && !data.user.is_anonymous) {
          await router.replace(destination)
        } else {
          setMessage('이메일과 비밀번호로 로그인해주세요.')
        }
      } else {
        const { data, error } = await auth.signUp(email.trim(), password, username)
        if (error) {
          setMessage(error.message)
          console.error('회원가입 에러:', error)
        } else {
          const user = data.user
          if (user) {
            try {
              await supabase
                .from('profiles')
                .upsert({
                  id: user.id,
                  username: username,
                  email: email.trim(),
                  site_id: standalone ? 'the_resonance_of_space' : 'cover_arena'
                })
            } catch (upsertError) {
              console.error('profiles upsert 에러:', upsertError)
            }
          }
          setMessage('회원 가입이 완료되었습니다! 이메일을 확인해주세요.')
          setIsLogin(true)
        }
      }
    } catch (error) {
      setMessage('오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
      console.error('인증 처리 중 예외:', error)
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (login) => {
    if (loading || login === isLogin) return
    setIsLogin(login)
    setMessage('')
    setPassword('')
    setShowPassword(false)
  }

  const destination = resolveReturnPath(router.query.next)

  return (
    <main className={styles.page}>
      <Head>
        <title>{isLogin ? '로그인' : '회원가입'} - {standalone ? 'The Resonance of Space' : '공간의 공명 · 공통 계정'}</title>
      </Head>
      <header className={styles.header}>
        <Link href="/read/quantum-vibration-novel" className={styles.brand}>
          <span className={styles.brandIcon} aria-hidden="true">✳</span>{' '}
          {standalone ? 'THE RESONANCE OF SPACE' : 'PROJECTS'}{' '}
          <span className={styles.brandLabel}>{standalone ? '공간의 공명' : '공통 계정'}</span>
        </Link>
        <Link href="/read/quantum-vibration-novel" className={styles.back}>소설 서재로 <span aria-hidden="true">↗</span></Link>
      </header>
      <div className={styles.layout}>
        <section className={styles.intro} aria-label="계정 안내">
          <span className={styles.eyebrow}>{standalone ? 'READER & AUTHOR ACCESS' : 'READER & SHARED ACCOUNT'}</span>
          <h1>{standalone ? <>공간의 공명<br />작가 · 독자 서재<span>.</span></> : <>공간의 공명<br />로그인 서재<span>.</span></>}</h1>
          <p>
            작가 계정 또는 권한을 부여받은 계정으로 로그인하세요.<br />
            초대 메일 링크를 받으신 독자는 로그인 없이 메일 내 링크로 바로 열람하실 수 있습니다.
          </p>
        </section>
        <section className={styles.card} aria-labelledby="auth-heading">
          {activeUserEmail ? (
            <div className={styles.form}>
              <div className={styles.cardHeading}>
                <h2 id="auth-heading">현재 로그인되어 있습니다</h2>
                <p><strong>{activeUserEmail}</strong> 계정 세션이 활성화되어 있습니다.</p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => router.push(destination)}
                className={styles.submit}
              >
                소설 서재 계속 읽기 <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSignOutToSwitch}
                style={{
                  marginTop: '10px',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: '1px solid rgba(120,130,145,0.35)',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                로그아웃 후 다른 계정으로 새로 로그인
              </button>
            </div>
          ) : (
            <>
              <div className={styles.tabs} aria-label="계정 메뉴">
                <button type="button" aria-pressed={isLogin} disabled={loading} onClick={() => switchMode(true)}>로그인</button>
                <button type="button" aria-pressed={!isLogin} disabled={loading} onClick={() => switchMode(false)}>회원가입</button>
              </div>
              <div className={styles.cardHeading}>
                <h2 id="auth-heading">{isLogin ? '다시 만나 반가워요' : '새로운 시작을 함께해요'}</h2>
                <p>{checkingSession ? '세션 상태를 확인하는 중입니다…' : isLogin ? '이메일과 비밀번호를 입력해주세요.' : '서재에서 사용할 계정을 만드세요.'}</p>
              </div>
              <form onSubmit={handleSubmit} className={styles.form} aria-busy={loading}>
                {!isLogin && <div className={styles.field}>
                  <label htmlFor="auth-username">사용자명</label>
                  <input id="auth-username" name="username" autoComplete="nickname" value={username} onChange={e => setUsername(e.target.value)} placeholder="사용할 이름을 입력하세요" required disabled={loading} />
                </div>}
                <div className={styles.field}>
                  <label htmlFor="auth-email">이메일</label>
                  <input id="auth-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" required disabled={loading} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="auth-password">비밀번호</label>
                  <div className={styles.password}>
                    <input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={isLogin ? '비밀번호를 입력하세요' : '6자 이상 입력하세요'} required minLength={isLogin ? undefined : 6} disabled={loading} aria-describedby={!isLogin ? 'password-hint' : undefined} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={showPassword}>{showPassword ? '숨기기' : '보기'}</button>
                  </div>
                  {!isLogin && <span id="password-hint" className={styles.hint}>비밀번호는 6자 이상으로 설정해주세요.</span>}
                </div>
                {message && <div role={message.includes('완료') ? 'status' : 'alert'} className={`${styles.message} ${message.includes('완료') ? styles.success : styles.error}`}>{message}</div>}
                <button type="submit" disabled={loading} className={styles.submit}>{loading ? '처리 중…' : isLogin ? '로그인' : '계정 만들기'}{!loading && <span aria-hidden="true">→</span>}</button>
              </form>
              <p className={styles.switch}>{isLogin ? '아직 계정이 없으신가요?' : '이미 계정이 있으신가요?'} <button type="button" disabled={loading} onClick={() => switchMode(!isLogin)}>{isLogin ? '회원가입' : '로그인'}</button></p>
            </>
          )}
          <div className={styles.cardFooter}><span aria-hidden="true">◇</span> {standalone ? 'The Resonance of Space · 공간의 공명 전용 서재' : '공간의 공명 · 공통 계정 서재'}</div>
        </section>
      </div>
      <footer className={styles.footer}>{standalone ? 'The Resonance of Space · 공간의 공명' : '공간의 공명 · 로그인 및 회원가입'}</footer>
    </main>
  )
}
