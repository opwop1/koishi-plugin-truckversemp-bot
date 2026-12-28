export type FootprintRange = 'today' | 'yesterday' | 'sevenday' | 'month' | 'year'

export interface FootprintPoint {
  x: number
  y: number
}

export interface FootprintBounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export interface FootprintSummary {
  segments: FootprintPoint[][]
  bounds: FootprintBounds | null
  distanceMeters: number
  validCount: number
  servers: string[]
  firstTime: number
  lastTime: number
}

export const FOOTPRINT_RANGES: Record<FootprintRange, { label: string; days: number; yesterday?: boolean }> = {
  today: { label: '今日', days: 0 },
  yesterday: { label: '昨日', days: 0, yesterday: true },
  sevenday: { label: '近七日', days: 7 },
  month: { label: '近一月', days: 30 },
  year: { label: '近一年', days: 365 },
}

const MAX_TRACK_POINTS = 8000
const BREAK_DISTANCE_METERS = 30_000
const BREAK_TIME_SECONDS = 90

export function parseFootprintRange(value: any): FootprintRange | null {
  const s = String(value == null ? '' : value).trim().toLowerCase()
  if (!s) return null
  if (['today', '今日', '今天'].includes(s)) return 'today'
  if (['yesterday', '昨日', '昨天'].includes(s)) return 'yesterday'
  if (['sevenday', '7d', 'week', '近七日', '近七天', '一周'].includes(s)) return 'sevenday'
  if (['month', '30d', '近一月', '近一个月', '近30天'].includes(s)) return 'month'
  if (['year', '1y', '近一年', '一年'].includes(s)) return 'year'
  return null
}

function timeParts(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const out: Record<string, string> = {}
  for (const part of parts) {
    if (part.type !== 'literal') out[part.type] = part.value
  }
  return out
}

function shiftDate(timeZone: string, days: number) {
  const p = timeParts(timeZone, new Date())
  const base = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) - days)
  const d = new Date(base)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

export function getFootprintTimeRange(range: FootprintRange, timeZone: string) {
  const config = FOOTPRINT_RANGES[range]
  if (range === 'today') {
    const day = shiftDate(timeZone, 0)
    return { start: `${day} 00:00:00`, end: `${day} 23:59:59` }
  }
  if (range === 'yesterday') {
    const day = shiftDate(timeZone, 1)
    return { start: `${day} 00:00:00`, end: `${day} 23:59:59` }
  }
  const day = shiftDate(timeZone, 0)
  return { start: `${shiftDate(timeZone, config.days)} 00:00:00`, end: `${day} 23:59:59` }
}

function parsePointTime(value: any) {
  const text = String(value == null ? '' : value).trim()
  if (!text) return NaN
  const ts = Date.parse(text.replace(/-/g, '/'))
  return Number.isFinite(ts) ? Math.floor(ts / 1000) : NaN
}

export function buildFootprint(history: any[], options: { maxPoints?: number } = {}): FootprintSummary {
  const valid: Array<{
    x: number
    y: number
    server: string
    time: number
    distance: number
  }> = []
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const servers = new Set<string>()
  let firstTime = NaN
  let lastTime = NaN
  let distanceMeters = 0

  for (const item of Array.isArray(history) ? history : []) {
    if (!item || typeof item !== 'object') continue
    const x = Number(item.axisX ?? item.x)
    const y = Number(item.axisZ ?? item.axisY ?? item.z)
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    const heading = Number(item.heading)
    if (x === 0 && y === 0 && (heading === 0 || !Number.isFinite(heading))) continue
    const time = parsePointTime(item.updateTime ?? item.time)
    if (time < firstTime || Number.isNaN(firstTime)) firstTime = time
    if (time > lastTime || Number.isNaN(lastTime)) lastTime = time
    const distance = Number(item.distance)
    if (Number.isFinite(distance) && distance > 0) distanceMeters += distance
    const server = String(item.serverCode ?? item.server ?? '')
    if (server) servers.add(server)
    valid.push({ x, y, server, time, distance: Number.isFinite(distance) ? distance : 0 })
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }

  if (!valid.length) {
    return {
      segments: [],
      bounds: null,
      distanceMeters: 0,
      validCount: 0,
      servers: [],
      firstTime: NaN,
      lastTime: NaN,
    }
  }

  const diagonal = Math.sqrt(Math.pow(maxX - minX, 2) + Math.pow(maxY - minY, 2))
  // 地图单位约 19 米。抽稀阈值按轨迹对角线计算，避免百万级点位直接塞进 SVG。
  const minGap = Math.max(5, diagonal / 350)
  const segments: FootprintPoint[][] = []
  let current: FootprintPoint[] = []
  let lastKept: FootprintPoint | null = null
  let prev: (typeof valid)[number] | null = null

  const flush = () => {
    if (!current.length) return
    if (prev && lastKept && (lastKept.x !== prev.x || lastKept.y !== prev.y)) {
      current.push({ x: prev.x, y: prev.y })
    }
    segments.push(current)
    current = []
    lastKept = null
  }

  for (const p of valid) {
    if (!prev) {
      current.push({ x: p.x, y: p.y })
      lastKept = { x: p.x, y: p.y }
      prev = p
      continue
    }
    const dx = p.x - prev.x
    const dy = p.y - prev.y
    const movedMeters = Math.sqrt(dx * dx + dy * dy) * 19
    const timeGap = Number.isFinite(p.time) && Number.isFinite(prev.time)
      ? p.time - prev.time
      : 0
    const serverChanged = !!p.server && !!prev.server && p.server !== prev.server
    const breakTrack = movedMeters > BREAK_DISTANCE_METERS || timeGap > BREAK_TIME_SECONDS || serverChanged

    if (breakTrack) {
      flush()
      current.push({ x: p.x, y: p.y })
      lastKept = { x: p.x, y: p.y }
    } else if (lastKept && Math.hypot(p.x - lastKept.x, p.y - lastKept.y) >= minGap) {
      current.push({ x: p.x, y: p.y })
      lastKept = { x: p.x, y: p.y }
    }
    prev = p
  }
  flush()

  const total = segments.reduce((sum, segment) => sum + segment.length, 0)
  const maxPoints = Math.max(100, options.maxPoints ?? MAX_TRACK_POINTS)
  const thinned = total > maxPoints
    ? segments.map((segment) => {
      if (segment.length <= 2) return segment
      const keep = Math.max(2, Math.floor(segment.length * maxPoints / total))
      const step = Math.max(1, Math.ceil(segment.length / keep))
      const out: FootprintPoint[] = []
      for (let i = 0; i < segment.length; i += step) out.push(segment[i])
      if (out[out.length - 1] !== segment[segment.length - 1]) out.push(segment[segment.length - 1])
      return out
    })
    : segments

  return {
    segments: thinned,
    bounds: { minX, minY, maxX, maxY },
    distanceMeters,
    validCount: valid.length,
    servers: [...servers],
    firstTime,
    lastTime,
  }
}
