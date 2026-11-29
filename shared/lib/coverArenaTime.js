const pad = value => String(value).padStart(2, '0')

// datetime-local fields display browser-local time; API payloads always use UTC.
export function arenaLocalDateTime(instant) {
  const date = new Date(instant)
  if (!instant || !Number.isFinite(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
export function arenaDateTimeInstant(localValue) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localValue || '')) return ''
  const date = new Date(localValue)
  return Number.isFinite(date.getTime()) && arenaLocalDateTime(date.toISOString()) === localValue ? date.toISOString() : ''
}
export function arenaVotingOpen(competition, now = Date.now()) {
  return Boolean(competition && competition.status === 'active'
    && now >= Date.parse(competition.start_time) && now < Date.parse(competition.end_time))
}

// Anchor server time to the monotonic browser clock, never the device wall clock.
export function createArenaServerClock(serverNow, receivedAt) {
  if (!Number.isFinite(serverNow) || !Number.isFinite(receivedAt)) throw new Error('Invalid server clock')
  return elapsedNow => serverNow + Math.max(0, elapsedNow - receivedAt)
}
