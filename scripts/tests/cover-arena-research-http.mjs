// HTTP end-to-end test against the disposable local app + Supabase fixture.
import assert from 'node:assert/strict'
const base=process.env.COVER_ARENA_BROWSER_BASE_URL || 'http://127.0.0.1:3107'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname))
const fixture='http://127.0.0.1:54329'
let response=await fetch(base+'/api/research-settings');assert.equal(response.status,401)
const member=await(await fetch(fixture+'/__test/session/member')).json()
response=await fetch(base+'/api/research-settings',{headers:{Authorization:'Bearer '+member.access_token}});assert.equal(response.status,403)
const admin=await(await fetch(fixture+'/__test/session/admin')).json()
const headers={Authorization:'Bearer '+admin.access_token,'Content-Type':'application/json'}
response=await fetch(base+'/api/research-settings',{method:'PUT',headers,body:JSON.stringify({searchTitle:'Golden',enabled:true,intervalHours:24})})
assert.equal(response.status,200);assert.equal((await response.json()).settings.interval_hours,24)
response=await fetch(base+'/api/research-now',{method:'POST',headers,body:'{}'})
assert.equal(response.status,200);const result=await response.json();assert.equal(result.count,1);assert.equal(result.added,1)
const videos=await(await fetch(fixture+'/rest/v1/coversong_discovery_videos_public?select=*')).json()
assert.equal(videos.length,1);assert.equal(videos[0].title,'Golden New automatic cover');assert.equal(videos[0].competition_id,null)
response=await fetch(base+'/api/research-settings',{headers});const {settings}=await response.json()
assert.equal(settings.last_result_count,1);assert.equal(settings.last_error,null)
assert.equal(Date.parse(settings.next_run_at)-Date.parse(settings.last_success_at),86400000)
response=await fetch(base+'/app');assert.equal(response.status,200);const html=await response.text();assert.ok(html.includes('커버 둘러보기'))
console.log('PASS: anonymous/non-admin access denied; admin session → HTTP API → research worker → SQL publication → public catalog → daily status verified')
