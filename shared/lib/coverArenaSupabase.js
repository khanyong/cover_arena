import { supabase } from './supabaseClient'
import { createArenaFetch } from './coverArenaRequest'
export { supabase }
export const arenaFetch = createArenaFetch(supabase, {voteEndpoint: process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1/cover-arena-vote'})

// 사용자 인증 관련 함수들
export const auth = {
  // 회원 가입
  async signUp(email, password, username) {
    let redirectTo = 'https://cover-arena.vercel.app/auth';
    if (typeof window !== 'undefined') {
      redirectTo = window.location.origin + '/auth';
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username
        },
        emailRedirectTo: redirectTo
      }
    })
    return { data, error }
  },

  // 로그인
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  },

  // 로그아웃
  async signOut() {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // 현재 사용자 가져오기
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },

  // 인증 상태 변경 감지
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback)
  }
}

// 주제 관련 함수들
export const topics = {
  // 주제 목록 가져오기
  async getTopics() {
    const { data, error } = await supabase
      .from('coversong_topics')
      .select('*')
      .order('votes_count', { ascending: false })
    return { data, error }
  },

  // 새 주제 추가
  async addTopic(topic) {
    const { data, error } = await supabase
      .from('coversong_topics')
      .insert([{ topic, votes_count: 0 }])
      .select()
    return { data, error }
  },

  // 주제 투표
  async voteTopic(topicId) {
    try {
      const response = await arenaFetch('/api/vote-topic', {
        method: 'POST', body: JSON.stringify({ topicId })
      })
      const data = await response.json()
      return response.ok ? { data, error: null } : { error: new Error(data.message) }
    } catch (error) { return { error } }
  }
}

// Competition 관련 함수들
export const competitions = {
  // Competition 생성
  async createCompetition(topic, startTime, endTime) {
    const { data, error } = await supabase
      .from('coversong_competitions')
      .insert([
        {
          topic,
          start_time: startTime,
          end_time: endTime,
          status: 'preparing'
        }
      ])
      .select()
    return { data, error }
  },

  // Competition 상태 업데이트
  async updateCompetitionStatus(competitionId, status) {
    const { data, error } = await supabase
      .from('coversong_competitions')
      .update({ status })
      .eq('id', competitionId)
    return { data, error }
  },

  // 현재 활성 Competition 가져오기
  async getActiveCompetition() {
    const { data, error } = await supabase
      .from('coversong_competitions')
      .select('*')
      .eq('status', 'active')
      .single()
    return { data, error }
  }
}
