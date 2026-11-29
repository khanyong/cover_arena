// Display clock only. Vote eligibility is always enforced independently in Postgres.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({message: 'Method not allowed'})
  }
  return res.status(200).json({now: Date.now()})
}
