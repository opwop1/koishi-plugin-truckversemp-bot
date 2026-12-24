import test from 'node:test'
import assert from 'node:assert/strict'
import { findNearestCity, normalizeTileBase, planPositionMap } from '../src/util/mapTiles'

const info = {
  x1: -113177.313,
  x2: 97925.625,
  y1: -122648.086,
  y2: 88454.85,
  minZoom: 0,
  maxZoom: 8,
}

test('tile base normalization accepts directory or tile template', () => {
  assert.equal(
    normalizeTileBase('https://ets_tiles.114512.xyz/20260903/ets/'),
    'https://ets_tiles.114512.xyz/20260903/ets/',
  )
  assert.equal(
    normalizeTileBase('https://ets_tiles.114512.xyz/20260903/ets/Tiles/{z}/{x}/{y}.png'),
    'https://ets_tiles.114512.xyz/20260903/ets/',
  )
  assert.equal(normalizeTileBase(''), '')
})

test('Nürnberg city coordinates land on the city tile (alignment check)', () => {
  // Nürnberg: X=853.4857, Y=5416.1333；z=7 时应落在 69/77 瓦片内，局部像素约 (72.37, 332.99)
  const plan = planPositionMap(
    info, 853.4857, 5416.1333, 0, 7, 850, 420,
    'https://ets_tiles.114512.xyz/20260903/ets/',
  )
  assert.equal(plan.zoom, 7)
  const tile = plan.tiles.find((t) => t.tx === 69 && t.ty === 77)
  assert.ok(tile, 'tile 7/69/77 should be included')
  assert.ok(Math.abs((plan.markerX - tile!.left) - 72.37) < 0.1)
  assert.ok(Math.abs((plan.markerY - tile!.top) - 332.99) < 0.1)
  assert.ok(tile!.url.endsWith('/Tiles/7/69/77.png'))
})

test('player 401 coordinates land on the road tile 7/82/68', () => {
  // 401 的接口坐标 X=22551, Z=-9135；z=7 时落在 82/68，局部约 (152.27, 423.65)
  const plan = planPositionMap(info, 22551, -9135, 5.763, 7, 850, 420, '')
  assert.equal(plan.inside, true)
  const tile = plan.tiles.find((t) => t.tx === 82 && t.ty === 68)
  assert.ok(tile)
  assert.ok(Math.abs((plan.markerX - tile!.left) - 152.27) < 0.1)
  assert.ok(Math.abs((plan.markerY - tile!.top) - 423.65) < 0.1)
})

test('heading 0 is north and positive heading rotates counter-clockwise', () => {
  // CSS 箭头默认朝上：heading=0 → 0°；heading=π/2（西）→ -90°
  assert.ok(Math.abs(planPositionMap(info, 0, 0, 0, 7).rotation) < 1e-9)
  assert.ok(Math.abs(planPositionMap(info, 0, 0, Math.PI / 2, 7).rotation + 90) < 1e-9)
  assert.ok(Math.abs(planPositionMap(info, 0, 0, 5.763, 7).rotation + 330.19) < 0.1)
})

test('zoom is clamped and low zoom is raised to fill the crop', () => {
  assert.equal(planPositionMap(info, 0, 0, 0, 99).zoom, 8)
  const low = planPositionMap(info, 0, 0, 0, 0, 850, 420)
  assert.ok(Math.pow(2, low.zoom) * low.tileSize >= 850)
  const outside = planPositionMap(info, 999999, 999999, 0, 7)
  assert.equal(outside.inside, false)
})

test('nearest city selection uses the map Cities.json coordinates', () => {
  const cities = [
    { Name: 'Nürnberg', X: 853.4857, Y: 5416.1333, LocalizedNames: { zh_cn: '纽伦堡' } },
    { Name: 'Kunda', X: 49435.1641, Y: -52624.81, LocalizedNames: { zh_cn: '昆达' } },
    { Name: 'Hannover', X: -3001.80322, Y: -10199.2979, LocalizedNames: { zh_cn: '汉诺威' } },
  ]
  const center = findNearestCity(cities, 853.4857, 5416.1333)
  assert.ok(center)
  assert.equal(center!.name, '纽伦堡')
  assert.equal(center!.near, true)
  assert.ok(center!.km < 0.01)
  const far = findNearestCity(cities, 46767, -49467)
  assert.ok(far)
  assert.equal(far!.name, '昆达')
  assert.equal(far!.near, false)
  assert.ok(Math.abs(far!.km - 82.68) < 0.2)
  assert.equal(findNearestCity([], 0, 0), null)
})
