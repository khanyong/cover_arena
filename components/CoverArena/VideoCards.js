const number = value => new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0)
export default function VideoCards({ videos, onVideoClick }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-9">
    {videos.map(video => <button key={video.id} onClick={() => onVideoClick(video)} className="group text-left rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-gray-800">
        <img src={video.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/75 px-3 py-1 text-xs text-white">▶ 감상하기</span>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-relaxed text-white line-clamp-2 group-hover:text-violet-300">{video.title}</h3>
      <p className="mt-1 text-sm text-gray-400 truncate">{video.channel}</p>
      <p className="mt-2 text-xs text-gray-400">조회 {number(video.views)} · YouTube 좋아요 {number(video.likes)}{video.competition_id != null && ` · 응원 ${number((video.arena_likes || 0) + (video.guest_likes || 0))}`}</p>
    </button>)}
  </div>
}
