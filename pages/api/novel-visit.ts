import type { NextApiRequest, NextApiResponse } from 'next';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { authenticateBookRequest } from '../../lib/novel-book/loadBookSnapshot.mjs';

const BOT_UA_RE = /bot|crawler|spider|slurp|lighthouse|headless|phantom|playwright|puppeteer|curl|wget|python-urllib|python-requests|go-http-client|facebookexternalhit|twitterbot|slackbot|discordbot|bytespider|uptime|pingdom|vercel-screenshot/i;

function normalizeSourceHost(referrer: unknown, currentHost: string): string {
  if (typeof referrer !== 'string' || !referrer.trim()) return 'direct';
  try {
    const parsed = new URL(referrer.trim());
    let host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === currentHost.toLowerCase().replace(/^www\./, '')) return 'direct';
    if (host === 'youtu.be' || host.endsWith('.youtube.com') || host === 'youtube.com') return 'youtube.com';
    if (host.endsWith('.instagram.com') || host === 'instagram.com') return 'instagram.com';
    if (host.endsWith('.tiktok.com') || host === 'tiktok.com') return 'tiktok.com';
    if (host === 't.co' || host.endsWith('.x.com') || host === 'x.com' || host.endsWith('.twitter.com') || host === 'twitter.com') return 'x.com';
    if (host.includes('google.')) return 'google';
    if (host.includes('naver.')) return 'naver.com';
    if (host.includes('reddit.com')) return 'reddit.com';
    if (host.includes('brunch.co.kr')) return 'brunch.co.kr';
    host = host.replace(/[^a-z0-9.-]/g, '').slice(0, 64);
    return /^[a-z0-9.-]{1,64}$/.test(host) ? host : 'other';
  } catch {
    return 'direct';
  }
}

function getAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('PUBLIC_CLIENT_UNAVAILABLE');
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (u, init) => fetch(u, { ...init, cache: 'no-store', signal: AbortSignal.timeout(10000) }) },
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'GET') {
    const authorization = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    if (!authorization.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'READER_LOGIN_REQUIRED' });
    }
    try {
      const { client, userId } = await authenticateBookRequest(authorization);
      const { data: userData, error: userErr } = await client.auth.getUser(authorization.slice(7));
      if (userErr || userData?.user?.id !== userId) {
        return res.status(401).json({ error: 'READER_LOGIN_REQUIRED' });
      }
      const { data, error } = await client.rpc('ros_reader_visit_stats');
      if (error) {
        const status = /AUTHOR_ONLY/.test(error.message || '') ? 403 : 503;
        return res.status(status).json({ error: status === 403 ? 'READER_AUTHOR_ONLY' : 'STATS_UNAVAILABLE' });
      }
      return res.status(200).json(data);
    } catch {
      return res.status(401).json({ error: 'READER_LOGIN_REQUIRED' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  // Never track logged-in requests, prefetches, or obvious crawlers/bots
  if (req.headers.authorization) return res.status(200).json({ ok: false, skipped: 'auth' });
  const purpose = String(req.headers.purpose || req.headers['sec-purpose'] || '');
  if (/prefetch/i.test(purpose) || req.headers['x-middleware-prefetch']) {
    return res.status(200).json({ ok: false, skipped: 'prefetch' });
  }
  const ua = String(req.headers['user-agent'] || '');
  if (!ua || BOT_UA_RE.test(ua)) return res.status(200).json({ ok: false, skipped: 'bot' });

  let body: any = req.body;
  if (typeof body === 'string') {
    if (body.length > 1024) return res.status(400).json({ error: 'INVALID_PAYLOAD' });
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'INVALID_PAYLOAD' }); }
  }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'INVALID_PAYLOAD' });

  const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim().toLowerCase() : '';
  if (!/^[a-f0-9-]{16,64}$/.test(visitorId)) {
    return res.status(400).json({ error: 'INVALID_VISITOR_ID' });
  }

  const pageKind = body.pageKind === 'home' || body.pageKind === 'reader' || body.pageKind === 'scene'
    ? body.pageKind
    : null;
  if (!pageKind) return res.status(400).json({ error: 'INVALID_PAGE_KIND' });

  const sceneId = typeof body.sceneId === 'string' && /^[A-Z0-9-]{2,24}$/.test(body.sceneId.trim())
    ? body.sceneId.trim()
    : null;
  const lang = body.lang === 'ko' || body.lang === 'en' || body.lang === 'both' ? body.lang : null;
  const currentHost = String(req.headers.host || '').split(':')[0];
  const sourceHost = normalizeSourceHost(body.referrer, currentHost);

  const visitorHash = createHash('sha256').update(`ros-vid-v1:${visitorId}`).digest('hex');

  try {
    const client = getAnonClient();
    const { error } = await client.rpc('ros_reader_track_visit', {
      p_visitor_hash: visitorHash,
      p_page_kind: pageKind,
      p_scene_id: sceneId,
      p_lang: lang,
      p_source_host: sourceHost,
    });
    if (error) return res.status(503).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(503).json({ ok: false });
  }
}
