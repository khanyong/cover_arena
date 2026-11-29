// Metadata screening assists curation; it cannot prove how a recording was made.
export function humanCoverExclusionReason(item, searchTitle) {
  const title = item.snippet?.title || ''
  const description = item.snippet?.description || ''
  if (/(?:^|[^a-z])ai(?:[^a-z]|$)|a\.i\.|인공지능|음성\s*(?:합성|복제)|rvc|suno/i.test(`${title}\n${description}`)) return 'ai-metadata'
  if (/lyrics|가사\s*(?:영상|해석)?|노래\s*강의|부르는\s*법|보컬\s*(?:레슨|강의)|원곡자|메인\s*보컬을\s*찾|망하는\s*이유|(?:^|\W)(?:mr|instrumental|karaoke)(?:\W|$)/i.test(title)) return 'lyrics-or-instruction'
  const terms = searchTitle.split(',').map(term => term.trim()).filter(Boolean)
  const generic = terms.every(term => /cover|커버/i.test(term))
  const normalize = text => text.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const song = normalize(searchTitle.replace(/\bcover\b|커버(?:곡|송)?/gi, ''))
  if (!generic && song && !normalize(title).includes(song)) return 'different-song'
  return /cover|커버|불러|불렀|불러봤|노래해|버스킹|라이브|live|노래방|보컬|어쿠스틱|acoustic|piano|피아노|guitar|기타/i.test(title) ? null : 'no-cover-label'
}

export function isHumanCover(item, searchTitle) { return humanCoverExclusionReason(item, searchTitle) === null }
