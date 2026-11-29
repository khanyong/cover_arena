export const ARENA_SHARE_URL = 'https://cover-arena.vercel.app/app'
export const ARENA_SHARE_IMAGE = 'https://cover-arena.vercel.app/cover-arena/share-card-v1.png'
export function arenaShareMetadata(title) {
  const song = typeof title === 'string' ? title.trim().slice(0, 200) : ''
  return {
    title: song ? `${song} — Cover Arena 커버 대회` : 'Cover Arena — 같은 곡, 새로운 목소리',
    description: '같은 노래, 서로 다른 목소리. 커버를 연속으로 듣고 마음에 드는 영상에 응원해주세요.',
    url: ARENA_SHARE_URL,
    image: ARENA_SHARE_IMAGE
  }
}
