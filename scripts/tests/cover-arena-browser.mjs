import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.COVER_ARENA_PLAYWRIGHT_PATH || 'playwright')
const base=process.env.COVER_ARENA_BROWSER_BASE_URL || 'http://127.0.0.1:3107'
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname),'Only isolated local apps are allowed')
const fixture='http://127.0.0.1:54329'
const browser=await chromium.launch({channel:'chrome',headless:true})
const pageErrors=[]
async function newPage(role){
 const context=await browser.newContext({timezoneId:'Asia/Seoul',viewport:{width:1440,height:1000}})
 if(role){const session=await (await fetch(`${fixture}/__test/session/${role}`)).json();await context.addInitScript(session=>localStorage.setItem('sb-127-auth-token',JSON.stringify(session)),session)}
 // Peripheral counters and external embeds are outside these mutation tests.
 await context.route('**/api/track-visitor',route=>route.fulfill({json:{success:true}}))
 await context.route('**/api/visitor-stats',route=>route.fulfill({json:{totalVisitors:0,todayVisitors:0,yesterdayVisitors:0,weeklyVisitors:0,monthlyVisitors:0}}))
 const page=await context.newPage();page.on('pageerror',error=>pageErrors.push(error.message));page.on('dialog',dialog=>dialog.accept())
 return {page,context}
}
const waitFor=async(check,label)=>{for(let i=0;i<100;i++){if(await check())return;await new Promise(r=>setTimeout(r,100))}throw new Error(label)}
try{
 const {page:guest}=await newPage()
 await guest.goto(`${base}/app`)
 await guest.getByText('참가 영상 목록 (1)',{exact:true}).waitFor()
 await guest.getByRole('button',{name:'田',exact:true}).click()
 await guest.locator('.hide-scrollbar img').first().click()
 let like=guest.getByRole('button',{name:'❤️ 좋아요 (0)',exact:true})
 await like.waitFor()
 const voteResponse=guest.waitForResponse(r=>r.url().endsWith('/api/vote-video')&&r.request().method()==='POST')
 await like.click();assert.equal((await voteResponse).status(),200)
 await guest.getByRole('button',{name:'❤️ 좋아요 (1)',exact:true}).waitFor()
 console.log('PASS: grid opens details; guest vote reaches API/DB and refreshes open modal')

 const {page:member}=await newPage('member')
 await member.goto(`${base}/app`)
 await member.getByText('참가 영상 목록 (1)',{exact:true}).waitFor()
 const memberVote=member.waitForResponse(r=>r.url().endsWith('/api/vote-video')&&r.request().method()==='POST')
 await member.getByRole('button',{name:'👍 1위에게 투표하기',exact:true}).click()
 assert.equal((await memberVote).status(),200)
 const state=await(await fetch(`${fixture}/__test/state`)).json()
 assert.equal(state.videos[0].arena_likes,1);assert.equal(state.videos[0].guest_likes,1)
 const duplicate=member.waitForResponse(r=>r.url().endsWith('/api/vote-video')&&r.request().method()==='POST')
 await member.getByRole('button',{name:'👍 1위에게 투표하기',exact:true}).click();assert.equal((await duplicate).status(),409)
 console.log('PASS: member session is verified; duplicate voting is rejected')

 const {page:admin}=await newPage('admin')
 await admin.goto(`${base}/admin`)
 await admin.getByRole('heading',{name:'Admin Panel',exact:true}).waitFor()
 const times=admin.locator('input[type="datetime-local"]')
 const initial=await times.first().inputValue();assert.equal(initial.slice(0,13),new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hour12:false}).format(new Date()).replace(' ','T').slice(0,13))
 await times.nth(0).fill('2099-01-01T12:00');await times.nth(1).fill('2099-01-02T12:00')
 await admin.getByLabel(/next song/).check()
 let captured
 await admin.route('**/api/execute-competition',async route=>{captured=route.request().postDataJSON();await route.fulfill({status:422,json:{message:'Isolated test: no external collection'}})})
 await admin.getByRole('button',{name:/주제 실행 및 Competition 시작/}).click()
 await waitFor(()=>Boolean(captured),'competition request was not sent')
 assert.equal(captured.votingPeriod.startTime,'2099-01-01T03:00:00.000Z');assert.equal(captured.votingPeriod.endTime,'2099-01-02T03:00:00.000Z')
 console.log('PASS: administrator local dates are submitted with the correct UTC offset')

 await fetch(`${fixture}/__test/end-soon`)
 await guest.reload()
 const podiumVote=guest.getByRole('button',{name:'👍 1위에게 투표하기',exact:true})
 await podiumVote.waitFor();assert.equal(await podiumVote.isEnabled(),true)
 await waitFor(()=>podiumVote.isDisabled(),'vote button did not disable at the scheduled end')
 await guest.getByText('투표 종료',{exact:true}).first().waitFor()
 console.log('PASS: scheduled end disables voting without a reload or database status change')
 await admin.getByLabel('검색 타이틀',{exact:true}).fill('Golden')
 assert.equal(await admin.getByLabel('조사 주기',{exact:true}).inputValue(),'24')
 await admin.getByRole('button',{name:'저장하고 지금 조사',exact:true}).click()
 await admin.getByRole('status').filter({hasText:'조사 완료: 1개 영상, 새 영상 1개'}).waitFor()
 await guest.reload()
 await guest.getByText('자동 검색 영상 (1)',{exact:true}).waitFor()
 assert.equal(await guest.getByRole('button',{name:'👍 1위에게 투표하기',exact:true}).isDisabled(),true)
 const finalState=await(await fetch(`${fixture}/__test/state`)).json()
 assert.equal(finalState.videos[0].arena_likes,1);assert.equal(finalState.videos[0].guest_likes,1)
 console.log('PASS: daily search settings, immediate research and an independent public discovery list work end to end')
 assert.deepEqual(pageErrors,[],'Unexpected browser runtime errors')
 console.log('PASS: no browser runtime exceptions in the checked flows')
}finally{await browser.close()}
