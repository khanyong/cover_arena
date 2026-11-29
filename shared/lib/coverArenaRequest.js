// Session lookup refreshes expired access tokens; the server independently
// verifies the resulting token and never trusts user IDs in request bodies.
export const createArenaFetch = (client, { voteEndpoint } = {}) => async (url, options = {}) => {
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (data.session?.access_token) headers.set('Authorization', `Bearer ${data.session.access_token}`)
  return fetch(url === '/api/vote-video' && voteEndpoint ? voteEndpoint : url, { ...options, headers })
}
