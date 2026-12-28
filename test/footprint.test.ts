import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildFootprint, getFootprintTimeRange, parseFootprintRange,
} from '../src/util/footprint'
import { planTrackMap, projectTrackPoint } from '../src/util/mapTiles'

const info = {
  x1: -113177.313,
  x2: 97925.625,
  y1: -122648.086,
  y2: 88454.85,
  minZoom: 0,
  maxZoom: 8,
}

function point(x: number, y: number, second: number, distance = 100, serverCode = 'TV', heading = 1) {
  const d = new Date(2026, 11, 24, 12, 0, second)
  const pad = (n: number) => String(n).padStart(2, '0')
  const time = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  return { accountId: '1', playerName: '玩家', serverCode, axisX: x, axisZ: y, heading, distance, updateTime: time }
}

test('footprint ranges accept aliases and produce local day bounds', () => {
  assert.equal(parseFootprintRange('今日'), 'today')
  assert.equal(parseFootprintRange('7d'), 'sevenday')
  assert.equal(parseFootprintRange('近一年'), 'year')
  assert.equal(parseFootprintRange('bad'), null)
  const today = getFootprintTimeRange('today', 'Asia/Shanghai')
  assert.match(today.start, /^\d{4}-\d{2}-\d{2} 00:00:00$/)
  assert.match(today.end, /^\d{4}-\d{2}-\d{2} 23:59:59$/)
  const yesterday = getFootprintTimeRange('yesterday', 'Asia/Shanghai')
  assert.ok(yesterday.start < today.start)
})

test('footprint breaks segments on server change, time gap and distance, and sums distance', () => {
  const history = [
    point(0, 0, 0, 0),
    point(100, 0, 10, 100),
    point(200, 0, 20, 100),
    // 跨服
    point(300, 0, 30, 100, 'TV2'),
    // 时间间隔超过 90 秒
    point(400, 0, 200, 100, 'TV2'),
    // 无效坐标（全 0）
    point(0, 0, 210, 100, 'TV2', 0),
    point(500, 0, 220, 100, 'TV2'),
  ]
  const summary = buildFootprint(history)
  assert.equal(summary.validCount, 6)
  assert.equal(summary.distanceMeters, 500)
  assert.deepEqual(summary.servers, ['TV', 'TV2'])
  assert.equal(summary.segments.length, 3)
  assert.ok(summary.bounds)
  assert.equal(summary.bounds!.maxX, 500)
})

test('footprint drops invalid points and handles empty history', () => {
  const empty = buildFootprint([])
  assert.equal(empty.validCount, 0)
  assert.equal(empty.bounds, null)
  assert.deepEqual(empty.segments, [])
  const onlyInvalid = buildFootprint([point(0, 0, 0, 0, 'TV', 0)])
  assert.equal(onlyInvalid.validCount, 0)
})

test('track map fits route bounds and projects points into viewport', () => {
  const bounds = { minX: 0, minY: 0, maxX: 2000, maxY: 1200 }
  const plan = planTrackMap(info, bounds, 850, 420, 'https://example.com/ets/')
  assert.ok(plan.zoom >= 0 && plan.zoom <= 8)
  assert.ok(plan.tiles.length > 0)
  assert.ok(plan.tiles.every((tile) => tile.url.includes(`/Tiles/${plan.zoom}/`)))
  const center = projectTrackPoint(plan, 1000, 600)
  assert.ok(center.x >= 0 && center.x <= 850)
  assert.ok(center.y >= 0 && center.y <= 420)
})
