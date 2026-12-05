import { useState, useEffect } from 'react'
import Head from 'next/head'
import styles from '../styles/Auth.module.css'
import Link from 'next/link'
import { auth, supabase } from '../shared/lib/supabase'
import { getSafeAuthReturnPath } from '../shared/lib/authReturnPath'
import { useRouter } from 'next/router'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const returnPath = getSafeAuthReturnPath(router.query.next)

  useEffect(() => {
    if (router.query.mode === 'signup') {
      setIsLogin(false);
    }
  }, [router.query.mode]);

  useEffect(() => {
    if (!router.isReady) return

    let cancelled = false
    // 이미 로그인된 사용자는 검증된 원래 경로로 돌아갑니다.
    const checkUser = async () => {
      try {
        const user = await auth.getCurrentUser()
        if (!cancelled && user?.id && !user.is_anonymous) {
          await router.replace(returnPath)
        }
      } catch (error) {
        if (!cancelled) console.error('로그인 상태 확인 에러:', error)
      }
    }
    checkUser()
    return () => { cancelled = true }
  }, [router, router.isReady, returnPath])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!router.isReady) return
    setLoading(true)
    setMessage('')

    try {
      if (isLogin) {
        // 로그인
        const { data, error } = await auth.signIn(email, password)
        if (error) {
          setMessage(error.message)
          console.error('로그인 에러:', error)
        } else if (data?.user?.id && !data.user.is_anonymous) {
          await router.replace(returnPath)
        } else {
          setMessage('이메일과 비밀번호로 로그인해주세요.')
        }
      } else {
        // 회원 가입
        const { data, error } = await auth.signUp(email, password, username)
        console.log('회원가입 응답:', { data, error });
        if (error) {
          setMessage(error.message)
          console.error('회원가입 에러:', error)
        } else {
          // 회원가입 성공 시 profiles 테이블에 row 생성/업데이트
          const user = data.user;
          if (user) {
            try {
              await supabase
                .from('profiles')
                .upsert({
                  id: user.id,         // PK
                  username: username,
                  email: email,
                  site_id: "cover_arena"
                });
            } catch (upsertError) {
              console.error('profiles upsert 에러:', upsertError);
            }
          }
          setMessage('회원 가입이 완료되었습니다! 이메일을 확인해주세요.')
          setIsLogin(true)
        }
      }
    } catch (error) {
      setMessage('오류가 발생했습니다.')
      console.error('회원가입 처리 중 예외:', error);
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

  return (
    <main className={styles.page}>
      <Head><title>{isLogin ? '로그인' : '회원가입'} - 공통 계정</title></Head>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}><span className={styles.brandIcon} aria-hidden="true">✳</span> PROJECTS <span className={styles.brandLabel}>공통 계정</span></Link>
        <Link href="/" className={styles.back}>홈으로 <span aria-hidden="true">↗</span></Link>
      </header>
      <div className={styles.layout}>
        <section className={styles.intro} aria-label="공통 계정 안내">
          <span className={styles.eyebrow}>SHARED ACCOUNT</span>
          <h1>모든 프로젝트를<br />하나의 계정으로<span>.</span></h1>
          <p>하나의 계정으로 로그인하고<br />이용하던 페이지로 돌아가세요.</p>
        </section>
        <section className={styles.card} aria-labelledby="auth-heading">
          <div className={styles.tabs} aria-label="계정 메뉴">
            <button type="button" aria-pressed={isLogin} disabled={loading} onClick={() => switchMode(true)}>로그인</button>
            <button type="button" aria-pressed={!isLogin} disabled={loading} onClick={() => switchMode(false)}>회원가입</button>
          </div>
          <div className={styles.cardHeading}>
            <h2 id="auth-heading">{isLogin ? '다시 만나 반가워요' : '새로운 시작을 함께해요'}</h2>
            <p>{isLogin ? '공통 계정의 이메일과 비밀번호를 입력해주세요.' : '모든 프로젝트에서 사용할 계정을 만드세요.'}</p>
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
            <button type="submit" disabled={loading || !router.isReady} className={styles.submit}>{loading ? '처리 중…' : isLogin ? '로그인' : '계정 만들기'}{!loading && <span aria-hidden="true">→</span>}</button>
          </form>
          <p className={styles.switch}>{isLogin ? '아직 계정이 없으신가요?' : '이미 계정이 있으신가요?'} <button type="button" disabled={loading} onClick={() => switchMode(!isLogin)}>{isLogin ? '회원가입' : '로그인'}</button></p>
          <div className={styles.cardFooter}><span aria-hidden="true">◇</span> 모든 프로젝트에 함께 사용하는 공통 계정입니다.</div>
        </section>
      </div>
      <footer className={styles.footer}>공통 계정 · 로그인 및 회원가입</footer>
    </main>
  )
}
