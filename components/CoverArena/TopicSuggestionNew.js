import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { communityRequest } from '../../shared/lib/coverArenaCommunity'
const statuses={reviewing:'검토 중',planned:'반영 예정',done:'반영 완료',selected:'다음 곡 선정'}
export default function TopicSuggestionNew({user}) {
 const cache=useQueryClient()
 const [tab,setTab]=useState('song'),[form,setForm]=useState(false),[title,setTitle]=useState(''),[artist,setArtist]=useState(''),[body,setBody]=useState(''),[nickname,setNickname]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[expanded,setExpanded]=useState(null),[comment,setComment]=useState(''),[all,setAll]=useState(false)
 const {data,error,isLoading,refetch}=useQuery({queryKey:['arenaCommunityFeed',user?.id],queryFn:()=>communityRequest('feed'),refetchInterval:60000})
 const replies=useQuery({queryKey:['arenaCommunityComments',expanded],enabled:Boolean(expanded),queryFn:()=>communityRequest('comments',{postId:expanded})})
 useEffect(()=>{try{setNickname(localStorage.getItem('cover-arena-nickname')||'')}catch{}},[])
 const allowed=data?.guestEnabled||Boolean(user)
 const posts=(data?.posts||[]).filter(post=>post.kind===tab).sort((a,b)=>tab==='song'?(b.likes-a.likes||Date.parse(b.created_at)-Date.parse(a.created_at)):Date.parse(b.created_at)-Date.parse(a.created_at))
 const run=async(action,payload)=>{
  setBusy(true);setMessage('')
  try{await communityRequest(action,payload);await cache.invalidateQueries({queryKey:['arenaCommunityFeed']});await cache.invalidateQueries({queryKey:['arenaCommunityComments']});return true}
  catch(e){setMessage(e.message);return false}finally{setBusy(false)}
 }
 const save=async event=>{
  event.preventDefault()
  const ok=await run('post',{kind:tab,title:tab==='song'?title.trim():body.trim().split('\n')[0].slice(0,120),artist:tab==='song'?artist.trim():'',body:body.trim(),nickname:nickname.trim()})
  if(ok){setTitle('');setArtist('');setBody('');setForm(false);setMessage('등록했습니다. 함께 이야기해 주세요.');try{localStorage.setItem('cover-arena-nickname',nickname.trim())}catch{}}
 }
 return <section className="rounded-3xl border border-white/10 bg-gray-900/60 p-5 sm:p-8" aria-labelledby="community-title">
  <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold tracking-widest text-violet-300">YOUR VOICE, NEXT STAGE</p><h2 id="community-title" className="mt-2 text-2xl font-bold text-white">함께 만드는 Cover Arena</h2><p className="mt-3 text-sm leading-relaxed text-gray-400">다음에 듣고 싶은 노래와 더 나은 감상을 위한 의견을 남겨주세요.</p></div><button disabled={!allowed||isLoading} onClick={()=>{setForm(!form);setMessage('')}} className="rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">{form?'작성 닫기':tab==='song'?'+ 노래 추천하기':'+ 의견 남기기'}</button></div>
  <div className="my-5 flex gap-2" role="group" aria-label="참여 종류">{[['song','다음에 듣고 싶은 노래'],['opinion','의견 나누기']].map(([kind,label])=><button key={kind} aria-pressed={tab===kind} onClick={()=>{setTab(kind);setForm(false);setBody('');setTitle('');setArtist('');setExpanded(null);setAll(false);setMessage('')}} className={`rounded-full px-4 py-3 text-sm ${tab===kind?'bg-violet-500/20 text-violet-200 border border-violet-400/40':'border border-gray-700 text-gray-400'}`}>{label}</button>)}</div>
  <p className="mb-4 text-xs text-gray-400">{isLoading?'참여 설정을 불러오는 중…':data?.guestEnabled?'지금은 로그인 없이 작성·공감·댓글에 참여할 수 있어요.':<>참여하려면 <a href="/auth" className="text-violet-300 underline">로그인</a>해주세요.</>}</p>
  {form&&<form onSubmit={save} className="mb-6 space-y-3 rounded-2xl border border-violet-400/20 bg-gray-950/60 p-4">
   {tab==='song'&&<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm text-gray-300">곡 제목<input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={120} placeholder="함께 듣고 싶은 노래" className="mt-1 w-full rounded-xl border border-gray-700 bg-gray-900 p-3 text-white"/></label><label className="text-sm text-gray-300">아티스트 · 선택<input value={artist} onChange={e=>setArtist(e.target.value)} maxLength={80} placeholder="원곡 가수" className="mt-1 w-full rounded-xl border border-gray-700 bg-gray-900 p-3 text-white"/></label></div>}
   <label className="block text-sm text-gray-300">{tab==='song'?'추천 이유 · 선택':'어떤 의견인가요?'}<textarea value={body} onChange={e=>setBody(e.target.value)} required={tab==='opinion'} maxLength={1000} rows={3} placeholder={tab==='song'?'이 노래의 어떤 커버를 듣고 싶나요?':'기능 제안, 불편한 점, 자유로운 의견을 남겨주세요.'} className="mt-1 w-full rounded-xl border border-gray-700 bg-gray-900 p-3 text-white"/></label>
   <label className="block text-sm text-gray-300">별명 · 선택<input value={nickname} onChange={e=>setNickname(e.target.value)} maxLength={24} placeholder="입력하지 않으면 ‘방문자’" className="mt-1 w-full sm:max-w-xs rounded-xl border border-gray-700 bg-gray-900 p-3 text-white"/></label>
   <button disabled={busy||!allowed} className="rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">{busy?'등록 중…':'등록하기'}</button>
  </form>}
  {error&&<div role="alert" className="mb-4 text-sm text-amber-200">{error.message} <button onClick={()=>refetch()} className="underline">다시 불러오기</button></div>}
  {message&&<p role="status" className="mb-4 text-sm text-violet-200">{message}</p>}
  {isLoading?<p className="py-8 text-sm text-gray-400">함께 나눈 이야기를 불러오는 중…</p>:!posts.length&&!error?<div className="rounded-2xl border border-dashed border-gray-700 px-5 py-10 text-center"><p className="text-gray-200">{tab==='song'?'다음 무대의 첫 곡을 추천해 주세요.':'첫 의견을 기다리고 있어요.'}</p><p className="mt-2 text-sm text-gray-500">{tab==='song'?'좋아하는 곡과 이유 한 줄이면 충분해요.':'작은 불편이나 새로운 아이디어도 좋아요.'}</p></div>:<div className="space-y-3">{posts.slice(0,all?100:5).map(post=><article key={post.id} className="rounded-2xl border border-gray-800 bg-gray-950/50 p-4 sm:p-5">
   <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500"><span>{post.nickname} · {new Date(post.created_at).toLocaleDateString('ko-KR')}{post.mine?' · 내가 쓴 글':''}</span>{statuses[post.status]&&<span className="rounded-full bg-violet-500/15 px-3 py-1 text-violet-200">{statuses[post.status]}</span>}</div>
   {post.kind==='song'&&<h3 className="mt-3 font-semibold text-white">{post.title}{post.artist&&<span className="ml-2 text-sm font-normal text-gray-400">{post.artist}</span>}</h3>}
   {post.body&&<p className={`mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-300 ${expanded===post.id?'':'line-clamp-3'}`}>{post.body}</p>}
   {post.admin_reply&&<p className="mt-3 rounded-xl border border-violet-500/20 p-3 text-sm leading-relaxed text-violet-200">운영자 답변 · {post.admin_reply}</p>}
   <div className="mt-4 flex flex-wrap gap-3 text-xs"><button disabled={busy||!allowed||post.liked} aria-pressed={post.liked} onClick={()=>run('react',{postId:post.id})} className={`rounded-full border px-4 py-2 disabled:opacity-60 ${post.liked?'border-violet-400 text-violet-200':'border-gray-700 text-gray-300'}`}>{post.liked?'♥ 공감했어요':'♡ 공감'} {post.likes}</button><button onClick={()=>{setExpanded(expanded===post.id?null:post.id);setComment('')}} aria-expanded={expanded===post.id} className="rounded-full border border-gray-700 px-4 py-2 text-gray-300">{expanded===post.id?'접기':'댓글·전체보기'} {post.comments}</button>{post.mine&&<button disabled={busy||!allowed} onClick={()=>{if(window.confirm('이 글을 삭제할까요?'))run('remove',{postId:post.id})}} className="ml-auto px-2 text-gray-500">삭제</button>}</div>
   {expanded===post.id&&<div className="mt-4 space-y-3 border-t border-gray-800 pt-4">{replies.isLoading?<p className="text-xs text-gray-400">댓글을 불러오는 중…</p>:replies.error?<p role="alert" className="text-xs text-amber-200">{replies.error.message}</p>:(replies.data?.comments||[]).map(c=><div key={c.id} className="rounded-xl bg-gray-900 p-3"><p className="text-xs text-gray-500">{c.nickname} · {new Date(c.created_at).toLocaleDateString('ko-KR')}</p><p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-200">{c.body}</p></div>)}
    <form onSubmit={async e=>{e.preventDefault();if(await run('comment',{postId:post.id,body:comment.trim(),nickname:nickname.trim()}))setComment('')}} className="flex flex-col gap-2 sm:flex-row"><label className="flex-1"><span className="sr-only">댓글 내용</span><input value={comment} onChange={e=>setComment(e.target.value)} maxLength={500} required placeholder={allowed?'댓글을 남겨주세요':'로그인 후 댓글을 남겨주세요'} disabled={!allowed} className="w-full rounded-xl border border-gray-700 bg-gray-900 p-3 text-sm text-white"/></label><button disabled={busy||!allowed||!comment.trim()} className="rounded-xl bg-violet-600 px-4 py-3 text-sm text-white disabled:opacity-40">댓글 등록</button></form>
   </div>}
  </article>)}</div>}
  {posts.length>5&&<button onClick={()=>setAll(!all)} className="mt-5 text-sm text-violet-300">{all?'간단히 보기':`더 보기 (${posts.length}개)`}</button>}
  <p className="mt-5 text-xs leading-relaxed text-gray-500">공감 수와 커버 영상 수를 참고해 다음 곡을 선정합니다. 공개 게시판이므로 연락처 등 개인정보는 적지 마세요.</p>
 </section>
}
