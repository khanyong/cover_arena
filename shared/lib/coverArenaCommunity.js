import { supabase } from './supabaseClient'
let browserId, visitInFlight, lastVisit = 0
export function communityBrowserId() {
  if (browserId) return browserId
  try { browserId = localStorage.getItem('cover-arena-community-id') } catch {}
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(browserId || '')) {
    browserId = crypto.randomUUID()
    try { localStorage.setItem('cover-arena-community-id', browserId) } catch {}
  }
  return browserId
}
export async function communityRequest(action, payload = {}) {
  const {data,error} = await supabase.auth.getSession()
  if (error) throw error
  const headers = {'Content-Type':'application/json'}
  if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/cover-arena-community`, {method:'POST',headers,body:JSON.stringify({action,payload,clientId:communityBrowserId()}),signal:AbortSignal.timeout(15000)})
  const result = await response.json().catch(()=>({}))
  if (!response.ok) throw new Error(result.message || '참여 정보를 불러오지 못했습니다.')
  return result
}
export function trackCommunityVisit(competitionId) {
  try { lastVisit = Math.max(lastVisit, Number(sessionStorage.getItem('cover-arena-last-visit')) || 0) } catch {}
  if (Date.now()-lastVisit>=0 && Date.now()-lastVisit<30*60*1000) return Promise.resolve()
  if (visitInFlight) return visitInFlight
  visitInFlight = communityRequest('visit',{competitionId}).then(()=>{
    lastVisit = Date.now()
    try { sessionStorage.setItem('cover-arena-last-visit',String(lastVisit)) } catch {}
  }).finally(()=>{visitInFlight=null})
  return visitInFlight
}
