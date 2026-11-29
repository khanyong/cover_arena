// Touch-capable Windows PCs can report coarse pointers and no hover.
// Automatic cinema layout is reserved for handheld devices; desktops opt in.
export function usesAutomaticCinema({userAgent = '', platform = '', userAgentData, maxTouchPoints = 0} = {}, landscapeTouch = false) {
  if (!landscapeTouch) return false
  if (/Windows/i.test(`${userAgent} ${platform} ${userAgentData?.platform || ''}`)) return false
  const handheld = /Android|iPhone|iPad|iPod/i.test(userAgent)
  const desktopModeIPad = /MacIntel|Macintosh/i.test(`${platform} ${userAgent}`) && maxTouchPoints > 1
  return handheld || desktopModeIPad
}
