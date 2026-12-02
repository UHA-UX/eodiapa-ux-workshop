const MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini'
const MAX_SYSTEM = 6000
const MAX_USER = 2000
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 150
const MAX_KEYS = 5000
// 클라이언트 타임아웃(20초)보다 먼저 끊어요.
const TIMEOUT_MS = 15_000

const hits = new Map()

function limited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  // 거절된 요청은 세지 않아요.
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(ip, list)
    return true
  }
  list.push(now)
  hits.delete(ip)
  hits.set(ip, list)
  if (hits.size > MAX_KEYS) prune(now)
  return false
}

// 만료된 키부터 지우고, 그래도 많으면 오래된 키부터 지워요.
function prune(now) {
  for (const [k, list] of hits) {
    if (now - list[list.length - 1] >= WINDOW_MS) hits.delete(k)
  }
  for (const k of hits.keys()) {
    if (hits.size <= MAX_KEYS) break
    hits.delete(k)
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' })

  const key = process.env.OPENAI_API_KEY
  if (!key) return res.status(503).json({ error: 'AI_NOT_CONFIGURED' })

  const h = req.headers
  const ip = String(h['x-real-ip'] || h['x-vercel-forwarded-for'] || h['x-forwarded-for'] || 'unknown')
    .split(',')[0]
    .trim()
  if (limited(ip)) return res.status(429).json({ error: 'RATE_LIMITED' })

  const { system, user } = req.body || {}
  if (typeof system !== 'string' || typeof user !== 'string' || !user.trim()) {
    return res.status(400).json({ error: 'BAD_REQUEST' })
  }
  if (system.length > MAX_SYSTEM || user.length > MAX_USER) {
    return res.status(413).json({ error: 'TOO_LONG' })
  }

  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        max_completion_tokens: 700,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const data = await r.json()
    if (!r.ok) {
      console.error('openai error', data?.error?.code || data?.error?.type || r.status)
      return res.status(502).json({ error: 'AI_ERROR' })
    }
    return res.status(200).json({ text: data.choices?.[0]?.message?.content ?? '' })
  } catch {
    return res.status(502).json({ error: 'AI_UNREACHABLE' })
  }
}
