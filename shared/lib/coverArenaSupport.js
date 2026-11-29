// Discovery IDs differ from round entry IDs. Resolve votes to the current
// round entry without replacing the playback ID (which would break the queue).
export function findArenaSupportVideo(video, competition, entries = []) {
  if (!video?.youtube_id || competition?.id == null) return null
  return entries.find(entry => entry.youtube_id === video.youtube_id && entry.competition_id === competition.id) || null
}
