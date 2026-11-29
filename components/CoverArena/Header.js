import PwaSupport from './PwaSupport'
import { useState, useEffect } from 'react'
import { auth, supabase } from '../../shared/lib/coverArenaSupabase'

export default function Header({ mainTitle, onTopicChange, user }) {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
              // Admin 권한 확인
    if (user) {
      const checkAdminStatus = async () => {
          try {
            const { data: profile, error } = await supabase
              .from('profiles')
              .select('is_admin')
            .eq('id', user.id)
              .single()
            
            if (profile && profile.is_admin) {
              setIsAdmin(true)
            } else {
              setIsAdmin(false)
            }
          } catch (error) {
            console.error('Admin 권한 확인 오류:', error)
            setIsAdmin(false)
          }
      }
      checkAdminStatus()
        } else {
          setIsAdmin(false)
        }
  }, [user])

  const handleLogout = async () => {
    await auth.signOut()
  }

  return (
    <header style={{paddingTop: 'env(safe-area-inset-top)'}} className="border-b border-white/10 bg-gray-950/90">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-5">
        <a href="/app" className="text-xl font-bold tracking-tight text-white">Cover<span className="text-violet-400">Arena</span><span className="ml-3 hidden sm:inline text-xs font-normal text-gray-400">새로운 목소리를 만나다</span></a>
        <nav aria-label="주 메뉴" className="flex items-center gap-4 text-sm text-gray-300">
          <a href="#video-section" className="hover:text-white">커버 둘러보기</a>
          {isAdmin && <a href="/admin" className="hover:text-white">운영 관리</a>}
          <PwaSupport showInstall />
          {user ? <button onClick={handleLogout} className="rounded-full border border-gray-600 px-4 py-2">로그아웃</button> : <a href="/auth" className="rounded-full bg-violet-600 px-4 py-2 font-semibold text-white">로그인</a>}
        </nav>
      </div>
    </header>
  )
}
