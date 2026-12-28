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

test('EVM mileage ranking and player history endpoints are queried and unwrapped', async () => {
  const seen: string[] = []
  await withServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    seen.push(url.pathname + url.search)
    if (url.pathname === '/truckversemp/mileageRanking') {
      json(res, {
        code: 200,
        msg: 'ok',
        data: [{
          accountId: '214',
          playerName: 'Minako、Aino',
          serverCode: 'TV',
          distance: '90132',
          ranking: 1,
        }],
      })
      return
    }
    if (url.pathname === '/truckversemp/playerMileage') {
      json(res, {
        code: 200,
        msg: 'ok',
        data: { accountId: '214', playerName: 'Minako、Aino', serverCode: 'TV', distance: '90132', ranking: 1 },
      })
      return
    }
    if (url.pathname === '/truckversemp/playerHistory') {
      json(res, {
        code: 200,
        msg: 'ok',
        data: [{
          accountId: '214',
          playerName: 'Minako、Aino',
          serverCode: 'TV',
          axisX: 14120,
          axisZ: 3560,
          heading: 0.061,
          distance: 11,
          updateTime: '2026-12-24 16:29:52',
        }],
      })
      return
    }
    json(res, { error: 'not found' }, 404)
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 0, undefined, base)
    const ranking = await client.getMileageRanking(2, 5)
    assert.equal(ranking[0].playerName, 'Minako、Aino')
    assert.ok(seen[0].includes('rankingType=2'))
    assert.ok(seen[0].includes('rankingCount=5'))

    const me = await client.getPlayerMileage({ accountId: 214, rankingType: 2 })
    assert.equal(me?.ranking, 1)
    assert.ok(seen[1].includes('accountId=214'))
    assert.ok(seen[1].includes('rankingType=2'))

    const history = await client.getPlayerHistory({
      accountId: 214,
      startTime: '2026-12-24 00:00:00',
      endTime: '2026-12-24 23:59:59',
      limit: 1000,
    })
    assert.equal(history[0].axisX, 14120)
    assert.ok(seen[2].includes('accountId=214'))
    assert.ok(seen[2].includes('startTime=2026-12-24+00%3A00%3A00'))
    assert.ok(seen[2].includes('limit=1000'))
  })
})

test('EVM non-200 business codes become API errors', async () => {
  await withServer((req, res) => {
    json(res, { code: 10001, msg: '玩家不存在', data: null })
  }, async (base) => {
    const client = new TvApiClient(base, 2000, 0, undefined, base)
    await assert.rejects(
      () => client.getPlayerHistory({ accountId: 999 }),
      (error: any) => error instanceof TvApiError && error.code === 'NOT_FOUND',
    )
  })
})
