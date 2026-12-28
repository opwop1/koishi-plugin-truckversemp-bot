import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { MapCity, TileMapInfo } from '../api/types'

export const MAP_VIEW_WIDTH = 850
export const MAP_VIEW_HEIGHT = 420
/** ETS2 地图坐标到现实距离的粗略换算；只用于展示“直线约 X km” */
export const MAP_UNITS_PER_KM = 50
/** 距离城市中心多少地图单位内算“附近城市” */
export const CITY_NEAR_RADIUS = 800

export interface NearestCity {
  name: string
  englishName: string
  distance: number
  km: number
  near: boolean
}

/**
 * 根据坐标在瓦片导出的 Cities.json 中找最近城市。
 * 注意：只有城市中心点，没有道路/行政区边界；城市之间只能给出“最近城市”。
 */
export function findNearestCity(cities: MapCity[], x: number, y: number): NearestCity | null {
  if (!Array.isArray(cities) || !cities.length) return null
  const gx = Number(x)
  const gy = Number(y)
  if (!Number.isFinite(gx) || !Number.isFinite(gy)) return null
  let best: { city: MapCity; distance: number } | null = null
  for (const city of cities) {
    const cx = Number(city?.X)
    const cy = Number(city?.Y)
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) continue
    const distance = Math.hypot(cx - gx, cy - gy)
    if (!best || distance < best.distance) best = { city, distance }
  }
  if (!best) return null
  const city = best.city
  const name = String(city.LocalizedNames?.zh_cn || city.LocalizedNames?.zh_tw || city.Name || '—')
  return {
    name,
    englishName: String(city.Name || name),
    distance: best.distance,
    km: best.distance / MAP_UNITS_PER_KM,
    near: best.distance <= CITY_NEAR_RADIUS,
  }
}

export interface MapPlanTile {
  tx: number
  ty: number
  left: number
  top: number
  size: number
  url: string
}

export interface PositionMapPlan {
  zoom: number
  width: number
  height: number
  markerX: number
  markerY: number
  rotation: number
  tileSize: number
  totalPx: number
  inside: boolean
  tiles: MapPlanTile[]
}

export interface PositionMapView {
  zoom: number
  width: number
  height: number
  markerX: number
  markerY: number
  rotation: number
  tiles: Array<{ src: string; left: number; top: number; size: number }>
}

export interface TrackMapPlan {
  zoom: number
  width: number
  height: number
  tileSize: number
  totalPx: number
  left: number
  top: number
  x1: number
  x2: number
  y1: number
  y2: number
  tiles: MapPlanTile[]
}

export interface TrackMapView {
  zoom: number
  width: number
  height: number
  tiles: Array<{ src: string; left: number; top: number; size: number }>
  segments: Array<Array<{ x: number; y: number }>>
}

function finite(value: any, fallback: number) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** 接受 .../ets/ 或 .../ets/Tiles/{z}/{x}/{y}.png，统一成 .../ets/ */
export function normalizeTileBase(input: string): string {
  let base = String(input || '').trim()
  const cut = base.indexOf('/Tiles/')
  if (cut !== -1) base = base.slice(0, cut)
  base = base.replace(/\/+$/, '')
  return base ? `${base}/` : ''
}

/**
 * 由 TileMapInfo.json 计算定位图上的玩家像素位置、裁剪窗口和需要加载的瓦片。
 *
 * 坐标约定（已用真实 Nürnberg 坐标与瓦片画面核对）：
 *   世界 X 增大 = 屏幕向右；世界 Y（地图接口里的 z）增大 = 屏幕向下。
 *   x1 / y1 是整张地图左上角（zoom=0 时 0 号瓦片的左上角）。
 *   totalPx = 2^zoom * tileSize；
 *   px = (x - x1) / (x2 - x1) * totalPx；
 *   py = (y - y1) / (y2 - y1) * totalPx。
 * 瓦片索引为 tileX = floor(px / tileSize)，tileY = floor(py / tileSize)。
 *
 * heading 方向（实测由车辆位移反推）：
 *   heading=0 指向地图上方（北），增大时逆时针旋转。
 *   CSS 箭头默认朝上，所以旋转角度 = -heading（转为角度）。
 */
export function planPositionMap(
  info: TileMapInfo,
  x: number,
  y: number,
  headingRad: number,
  requestedZoom: number,
  width = MAP_VIEW_WIDTH,
  height = MAP_VIEW_HEIGHT,
  baseUrl = '',
): PositionMapPlan {
  const x1 = finite(info.x1, 0)
  const x2 = finite(info.x2, 1)
  const y1 = finite(info.y1, 0)
  const y2 = finite(info.y2, 1)
  if (x2 <= x1 || y2 <= y1) throw new Error('TileMapInfo 坐标范围无效')
  const tileSize = Math.max(1, finite(info.tileSize, 512))
  const minZoom = Math.max(0, Math.floor(finite(info.minZoom, 0)))
  const maxZoom = Math.max(minZoom, Math.floor(finite(info.maxZoom, 8)))
  let zoom = Math.round(finite(requestedZoom, 7))
  zoom = clamp(zoom, minZoom, maxZoom)
  // 低缩放级别下整张地图都可能比裁剪窗口小；自动升到能铺满的级别
  while (zoom < maxZoom && Math.pow(2, zoom) * tileSize < Math.max(width, height)) zoom++
  const totalPx = Math.pow(2, zoom) * tileSize
  const px = ((Number(x) - x1) / (x2 - x1)) * totalPx
  const py = ((Number(y) - y1) / (y2 - y1)) * totalPx
  const inside = Number.isFinite(px) && Number.isFinite(py)
    && Number(x) >= x1 && Number(x) <= x2 && Number(y) >= y1 && Number(y) <= y2
  const safePx = Number.isFinite(px) ? clamp(px, 0, totalPx) : 0
  const safePy = Number.isFinite(py) ? clamp(py, 0, totalPx) : 0
  const left = clamp(safePx - width / 2, 0, Math.max(0, totalPx - width))
  const top = clamp(safePy - height / 2, 0, Math.max(0, totalPx - height))
  const markerX = safePx - left
  const markerY = safePy - top
  const rotation = -finite(headingRad, 0) * 180 / Math.PI
  const tilesX = Math.max(1, Math.ceil(width / tileSize) + 1)
  const tilesY = Math.max(1, Math.ceil(height / tileSize) + 1)
  const firstX = Math.floor(left / tileSize)
  const firstY = Math.floor(top / tileSize)
  const maxIndex = Math.pow(2, zoom) - 1
  const tiles: MapPlanTile[] = []
  for (let i = 0; i < tilesX; i++) {
    for (let j = 0; j < tilesY; j++) {
      const tx = firstX + i
      const ty = firstY + j
      if (tx < 0 || ty < 0 || tx > maxIndex || ty > maxIndex) continue
      tiles.push({
        tx,
        ty,
        left: tx * tileSize - left,
        top: ty * tileSize - top,
        size: tileSize,
        url: `${baseUrl}Tiles/${zoom}/${tx}/${ty}.png`,
      })
    }
  }
  return { zoom, width, height, markerX, markerY, rotation, tileSize, totalPx, inside, tiles }
}

export async function loadPositionMapView(
  api: TvApiClient,
  config: Config,
  x: number,
  y: number,
  headingRad: number,
): Promise<PositionMapView | null> {
  const mapConfig = config.map
  if (!mapConfig || mapConfig.enabled === false) return null
  const base = normalizeTileBase(mapConfig.tileBaseUrl)
  if (!base) return null
  const info = await api.getTileMapInfo(base)
  const plan = planPositionMap(info, x, y, headingRad, mapConfig.zoom, MAP_VIEW_WIDTH, MAP_VIEW_HEIGHT, base)
  if (!plan.inside) return null
  const loaded = await Promise.all(plan.tiles.map(async (tile) => ({
    src: await api.getImage(tile.url),
    left: tile.left,
    top: tile.top,
    size: tile.size,
  })))
  const tiles = loaded.filter((tile) => tile.src)
  if (!tiles.length) return null
  return {
    zoom: plan.zoom,
    width: plan.width,
    height: plan.height,
    markerX: plan.markerX,
    markerY: plan.markerY,
    rotation: plan.rotation,
    tiles,
  }
}

/**
 * 为整条行驶轨迹选择缩放级别与裁剪窗口。与定位图共用同一套坐标换算：
 *   世界 X 增大 = 屏幕向右；世界 Z 增大 = 屏幕向下。
 * 返回按当前视图换算后的轨迹点，可直接画 SVG 折线。
 */
export function planTrackMap(
  info: TileMapInfo,
  bounds: { minX: number; minY: number; maxX: number; maxY: number },
  width = MAP_VIEW_WIDTH,
  height = MAP_VIEW_HEIGHT,
  baseUrl = '',
  requestedZoom?: number,
): TrackMapPlan {
  const x1 = finite(info.x1, 0)
  const x2 = finite(info.x2, 1)
  const y1 = finite(info.y1, 0)
  const y2 = finite(info.y2, 1)
  if (x2 <= x1 || y2 <= y1) throw new Error('TileMapInfo 坐标范围无效')
  const tileSize = Math.max(1, finite(info.tileSize, 512))
  const minZoom = Math.max(0, Math.floor(finite(info.minZoom, 0)))
  const maxZoom = Math.max(minZoom, Math.floor(finite(info.maxZoom, 8)))
  const spanX = Math.max(0, Number(bounds.maxX) - Number(bounds.minX))
  const spanY = Math.max(0, Number(bounds.maxY) - Number(bounds.minY))
  if (![spanX, spanY].every(Number.isFinite)) throw new Error('轨迹范围无效')

  const paddingW = width * 0.86
  const paddingH = height * 0.76
  const requested = requestedZoom == null ? maxZoom : clamp(Math.round(finite(requestedZoom, maxZoom)), minZoom, maxZoom)
  let zoom = minZoom
  for (let z = requested; z >= minZoom; z--) {
    const total = Math.pow(2, z) * tileSize
    const sx = (spanX / (x2 - x1)) * total
    const sy = (spanY / (y2 - y1)) * total
    zoom = z
    if (sx <= paddingW && sy <= paddingH && total >= Math.max(width, height)) break
  }
  const totalPx = Math.pow(2, zoom) * tileSize
  const centerX = ((Number(bounds.minX) + Number(bounds.maxX)) / 2 - x1) / (x2 - x1) * totalPx
  const centerY = ((Number(bounds.minY) + Number(bounds.maxY)) / 2 - y1) / (y2 - y1) * totalPx
  const left = clamp(centerX - width / 2, 0, Math.max(0, totalPx - width))
  const top = clamp(centerY - height / 2, 0, Math.max(0, totalPx - height))
  const tilesX = Math.max(1, Math.ceil(width / tileSize) + 1)
  const tilesY = Math.max(1, Math.ceil(height / tileSize) + 1)
  const firstX = Math.floor(left / tileSize)
  const firstY = Math.floor(top / tileSize)
  const maxIndex = Math.pow(2, zoom) - 1
  const tiles: MapPlanTile[] = []
  for (let i = 0; i < tilesX; i++) {
    for (let j = 0; j < tilesY; j++) {
      const tx = firstX + i
      const ty = firstY + j
      if (tx < 0 || ty < 0 || tx > maxIndex || ty > maxIndex) continue
      tiles.push({
        tx,
        ty,
        left: tx * tileSize - left,
        top: ty * tileSize - top,
        size: tileSize,
        url: `${baseUrl}Tiles/${zoom}/${tx}/${ty}.png`,
      })
    }
  }
  return { zoom, width, height, tileSize, totalPx, left, top, x1, x2, y1, y2, tiles }
}

export function projectTrackPoint(plan: TrackMapPlan, x: number, y: number) {
  const totalPx = plan.totalPx
  const px = ((Number(x) - plan.x1) / (plan.x2 - plan.x1)) * totalPx - plan.left
  const py = ((Number(y) - plan.y1) / (plan.y2 - plan.y1)) * totalPx - plan.top
  return { x: px, y: py }
}

export async function loadTrackMapView(
  api: TvApiClient,
  config: Config,
  bounds: { minX: number; minY: number; maxX: number; maxY: number } | null,
  segments: Array<Array<{ x: number; y: number }>>,
): Promise<TrackMapView | null> {
  const mapConfig = config.map
  if (!mapConfig || mapConfig.enabled === false || !bounds) return null
  const base = normalizeTileBase(mapConfig.tileBaseUrl)
  if (!base) return null
  const info = await api.getTileMapInfo(base)
  const plan = planTrackMap(info, bounds, MAP_VIEW_WIDTH, MAP_VIEW_HEIGHT, base, mapConfig.zoom)
  const loaded = await Promise.all(plan.tiles.map(async (tile) => ({
    src: await api.getImage(tile.url),
    left: tile.left,
    top: tile.top,
    size: tile.size,
  })))
  const tiles = loaded.filter((tile) => tile.src)
  if (!tiles.length) return null
  return {
    zoom: plan.zoom,
    width: plan.width,
    height: plan.height,
    tiles,
    segments: segments.map((segment) => segment.map((point) => projectTrackPoint(plan, point.x, point.y))),
  }
}
