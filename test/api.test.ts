import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { TvApiClient, TvApiError } from '../src/api/client'

async function withServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse) => void,
  run: (base: string) => Promise<void>,
) {
  const server = http.createServer(handler)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('server address unavailable')
  try {
    await run(`http://127.0.0.1:${address.port}`)
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}

function json(res: http.ServerResponse, data: any, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}

test('stats are cached and requests are deduplicated', async () => {
  let hits = 0
  await withServer((req, res) => {
    if (req.url === '/api/stats') {
      hits++
      json(res, { players_online: 1, servers_online: 1, servers: 1, users: 2, vtcs: 3, events_upcoming: 4, deliveries: 5, distance_km: 6, peak_today: 7 })
      return
    }
    json(res, { error: 'not found' }, 404)
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 0)
    const [a, b] = await Promise.all([client.getStats(), client.getStats()])
    assert.equal(a.users, 2)
    assert.deepEqual(a, b)
    await client.getStats()
    assert.equal(hits, 1)
  })
})

test('pagination collects all pages and respects kind / period / page params', async () => {
  const requested: string[] = []
  const all = [
    { rank: 1, profile: { id: 1, name: 'A' }, deliveries: 3, distance_km: 30 },
    { rank: 2, profile: { id: 2, name: 'B' }, deliveries: 2, distance_km: 20 },
    { rank: 3, profile: { id: 3, name: 'C' }, deliveries: 1, distance_km: 10 },
  ]
  await withServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    if (url.pathname === '/api/rankings') {
      requested.push(url.search)
      const page = Number(url.searchParams.get('page') || 1)
      const pageSize = 2
      json(res, {
        kind: url.searchParams.get('kind'),
        period: url.searchParams.get('period'),
        items: all.slice((page - 1) * pageSize, page * pageSize),
        total: all.length,
        page,
        page_size: pageSize,
      })
      return
    }
    json(res, { error: 'not found' }, 404)
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 0)
    const items = await client.getRankingAll('vtcs', 'all')
    assert.deepEqual(items.map((item: any) => item.profile.id), [1, 2, 3])
    assert.ok(requested[0].includes('kind=vtcs'))
    assert.ok(requested[0].includes('period=all'))
    assert.ok(requested[1].includes('page=2'))
  })
})

test('5xx responses are retried, 404 is not', async () => {
  let hits = 0
  await withServer((req, res) => {
    if (req.url === '/api/stats') {
      hits++
      if (hits === 1) {
        json(res, { message: 'temporary' }, 500)
        return
      }
      json(res, { players_online: 9 })
      return
    }
    if (req.url === '/api/users/999') {
      hits++
      json(res, { error: { message: 'not found' } }, 404)
      return
    }
    json(res, { error: 'not found' }, 404)
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 1)
    const stats = await client.getStats()
    assert.equal(stats.players_online, 9)
    assert.equal(hits, 2)
    await assert.rejects(
      () => client.getUser(999),
      (error: any) => error instanceof TvApiError && error.code === 'NOT_FOUND' && error.status === 404,
    )
    assert.equal(hits, 3)
    await assert.rejects(() => client.getUser(999), (error: any) => error.code === 'NOT_FOUND')
    // 404 结果不会被重试
    assert.equal(hits, 4)
  })
})

test('timeouts are classified as TIMEOUT', async () => {
  await withServer((req, res) => {
    setTimeout(() => json(res, {}), 150)
  }, async (base) => {
    const client = new TvApiClient(base, 30, 0)
    await assert.rejects(
      () => client.getStats(),
      (error: any) => error instanceof TvApiError && error.code === 'TIMEOUT',
    )
  })
})

test('relative images are fetched as data URIs and non-images are rejected', async () => {
  const png = Buffer.from('89504e470d0a1a0a', 'hex')
  await withServer((req, res) => {
    if (req.url === '/uploads/a.png') {
      res.writeHead(200, { 'Content-Type': 'image/png' })
      res.end(png)
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end('not an image')
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 0)
    const data = await client.getImage('/uploads/a.png')
    assert.ok(data.startsWith('data:image/png;base64,'))
    assert.equal(await client.getImage('/not-image'), '')
    assert.equal(await client.getImage('javascript:alert(1)'), '')
    assert.equal(await client.getImage(''), '')
  })
})
