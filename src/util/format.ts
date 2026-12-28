const formatterCache = new Map<string, Intl.DateTimeFormat>()

function getFormatter(timeZone: string) {
  let fmt = formatterCache.get(timeZone)
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
    } catch {
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
    }
    formatterCache.set(timeZone, fmt)
  }
  return fmt
}

function partsOf(ts: number, timeZone: string) {
  const d = new Date(ts * 1000)
  if (!Number.isFinite(d.getTime())) return null
  const parts = getFormatter(timeZone).formatToParts(d)
  const out: Record<string, string> = {}
  for (const part of parts) {
    if (part.type !== 'literal') out[part.type] = part.value
  }
  if (out.hour === '24') out.hour = '00'
  return out
}

export function formatDateTime(ts: number | undefined | null, timeZone: string) {
  if (!ts) return '—'
  const p = partsOf(Number(ts), timeZone)
  if (!p) return '—'
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`
}

export function formatDate(ts: number | undefined | null, timeZone: string) {
  if (!ts) return '—'
  const p = partsOf(Number(ts), timeZone)
  if (!p) return '—'
  return `${p.year}-${p.month}-${p.day}`
}

export function dateKey(ts: number | undefined | null, timeZone: string) {
  if (!ts) return ''
  const p = partsOf(Number(ts), timeZone)
  if (!p) return ''
  return `${p.year}-${p.month}-${p.day}`
}

export function formatDateTimeShort(ts: number | undefined | null, timeZone: string) {
  if (!ts) return '—'
  const p = partsOf(Number(ts), timeZone)
  if (!p) return '—'
  return `${p.month}-${p.day} ${p.hour}:${p.minute}`
}

export function formatClock(ts: number | undefined | null, timeZone: string) {
  if (!ts) return '—'
  const p = partsOf(Number(ts), timeZone)
  if (!p) return '—'
  return `${p.hour}:${p.minute}`
}

export function formatNum(value: any, digits = 0) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—'
  const n = Number(value)
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatDistance(value: any) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—'
  return `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 1 })} km`
}

/** 接口历史里程字段单位是米，展示时换算为 km。 */
export function formatMeters(value: any, digits = 1) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—'
  const km = Number(value) / 1000
  return `${km.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })} km`
}

export function formatMass(value: any) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—'
  return `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 1 })} t`
}

export function formatDuration(seconds: any) {
  const s = Number(seconds)
  if (!Number.isFinite(s) || s <= 0) return '0 分'
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const parts: string[] = []
  if (days) parts.push(`${days} 天`)
  if (hours) parts.push(`${hours} 小时`)
  if (!days && mins) parts.push(`${mins} 分`)
  return parts.join(' ') || '不足 1 分'
}

export function formatHeading(radians: any) {
  const r = Number(radians)
  if (!Number.isFinite(r)) return '—'
  const raw = ((r * 180) / Math.PI % 360 + 360) % 360
  // 接口 heading：0=北，增大为逆时针；转换成导航常用的“从北顺时针”方位角
  const deg = (360 - raw) % 360
  const names = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  const name = names[Math.round(deg / 45) % 8]
  return `${name} ${Math.round(deg)}°`
}

export function headingDegrees(radians: any) {
  const r = Number(radians)
  if (!Number.isFinite(r)) return 0
  const raw = ((r * 180) / Math.PI % 360 + 360) % 360
  return (360 - raw) % 360
}

export function truncate(text: any, max: number) {
  const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  return s.slice(0, Math.max(0, max - 1)).trimEnd() + '…'
}

export function normalizeId(raw: any): number | null {
  if (raw == null) return null
  const s = String(raw).trim().replace(/^#/, '').replace(/^＃/, '')
  if (!/^\d+$/.test(s)) return null
  const id = Number(s)
  if (!Number.isSafeInteger(id) || id <= 0) return null
  return id
}

export function normalizePage(raw: any, fallback = 1): number {
  const s = String(raw == null ? '' : raw).trim()
  if (!/^\d+$/.test(s)) return fallback
  const page = Number(s)
  return page >= 1 && Number.isSafeInteger(page) ? page : fallback
}

export function safeColor(value: any, fallback = '#B85C1E') {
  const s = String(value == null ? '' : value).trim()
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback
}

export function slashes(text: any) {
  return String(text == null ? '' : text).replace(/\n/g, ' / ')
}

export function formatBanValue(value: any, timeZone: string): string {
  if (value == null || value === '') return '—'
  if (typeof value === 'number' && value > 1e9) return formatDateTime(value, timeZone)
  if (typeof value === 'boolean') return value ? '是' : '否'
  if (typeof value === 'string') return truncate(value, 120)
  if (Array.isArray(value)) return value.map((v) => formatBanValue(v, timeZone)).join('、')
  if (typeof value === 'object') {
    const parts: string[] = []
    for (const [k, v] of Object.entries(value).slice(0, 6)) {
      if (v == null || v === '') continue
      parts.push(`${k}: ${formatBanValue(v, timeZone)}`)
    }
    return truncate(parts.join('；') || '—', 180)
  }
  return String(value)
}

export function levelLabel(level: string) {
  switch (level) {
    case 'critical': return '严重'
    case 'warning': return '警告'
    default: return '通知'
  }
}

export function statusLabel(code: number | undefined) {
  return code === 2 ? '官方团队' : '普通车队'
}

/**
 * TruckverseMP 公开接口给所有用户都返回了默认的 honor_level（通常是 contributor），
 * 因此不能仅凭 honor_level 判断“社区贡献者”。官网的展示条件是：
 *   patron === true && honor_level != null
 * 同时满足时才显示“荣誉会员：<honor_level.name>”。
 * name_color 只是用户名颜色，可能是职位颜色或自定义颜色，不能作为身份依据。
 */
export function displayHonor(user: any): { key?: string; name?: string; color?: string } | null {
  if (!user || !user.patron) return null
  const level = user.honor_level
  if (!level || !level.name) return null
  return level
}

/**
 * 展示用户身份：优先使用公开职位 / 员工头衔；普通玩家在接口里
 * position 为 null、role 为 "player"，不应显示成空白的 "—"。
 */
export function displayRole(user: any): string {
  if (!user) return '玩家'
  const named = user.position?.name || user.staff_title
  if (named) return String(named)
  const role = String(user.role || '').trim()
  if (!role || role === 'player') return '玩家'
  return role
}
