// Historical snapshots are immutable. Legacy competitions fall back to the same
// filtered view used by the active leaderboard.
export async function loadArenaResults(db, competitionId) {
  const { data: snapshot, error: snapshotError } = await db.from('coversong_final_results')
    .select('results').eq('competition_id', competitionId).maybeSingle()
  if (snapshotError) throw snapshotError
  if (snapshot) return snapshot.results
  const { data, error } = await db.from('coversong_videos_filtered').select('*')
    .eq('competition_id', competitionId).order('site_score', { ascending: false, nullsFirst: false })
    .order('id', { ascending: true })
  if (error) throw error
  return (data || []).map((video, index) => ({ ...video, final_rank: index + 1 }))
}
