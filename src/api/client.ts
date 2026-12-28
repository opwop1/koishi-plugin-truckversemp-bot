import { Logger } from 'koishi'
import {
  Announcement, EventDetail, EventItem, HistoryPoint, KbItem, MapCity, MapSnapshot, NewsDetail, NewsItem,
  Paged, RankingItem, RankingResponse, RecruitmentDetail, RecruitmentResponse, RulesPage,
  SearchResult, Server, SpringResponse, Stats, StreamsResponse, TeamResponse, UserProfile,
  TileMapInfo, VersionInfo, VtcDetail, VtcItem,
  MileagePlayer, MileageRankingItem, PlayerHistoryPoint,
} from './types'

export class TvApiError extends Error {
  status?: number
  code: string
  retryAfter?: number

  constructor(message: string, code = 'API_ERROR', status?: number, retryAfter?: number) {
    super(message)
    this.name = 'TvApiError'
    this.code = code
    this.status = status
    this.retryAfter = retryAfter
  }
}

interface CacheEntry {
  data: any
  expires: number
  staleUntil: number
}

export const DEFAULT_EVM_API_BASE = 'https://evmapi.cxnnn.cn'

const USER_AGENT = 'koishi-plugin-truckversemp-bot/1.0.0'
const MAX_PAGES = 60

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

interface EvmRequestOptions {
  ttl?: number
  timeout?: number
}

function trimBase(raw: string) {
  return String(raw || '').trim().replace(/\/+$/, '')
}

function toNumberOrNull(value: any): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export class TvApiClient {
  readonly baseUrl: string
  readonly evmBaseUrl: string
  private cache = new Map<string, CacheEntry>()
  private inflight = new Map<string, Promise<any>>()
  private imageCache = new Map<string, { data: string; expires: number }>()

  constructor(
    baseUrl: string,
    private timeout = 12000,
    private retries = 1,
    private logger?: Logger,
    evmBaseUrl = DEFAULT_EVM_API_BASE,
  ) {
    this.baseUrl = trimBase(baseUrl)
    this.evmBaseUrl = trimBase(evmBaseUrl) || DEFAULT_EVM_API_BASE
  }

  private buildUrl(path: string, params?: Record<string, any>) {
    const url = new URL(this.baseUrl + path)
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value == null || value === '') continue
        url.searchParams.set(key, String(value))
      }
    }
    return url.toString()
  }

  private async requestRaw<T>(url: string, timeout = this.timeout): Promise<T> {
    let lastError: any
    const attempts = Math.max(0, this.retries) + 1
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'User-Agent': USER_AGENT,
          },
          signal: AbortSignal.timeout(timeout),
        })
        if (!res.ok) {
          let detail = ''
          try {
            const body: any = await res.json()
            detail = body?.error?.message || body?.message || body?.error || ''
            if (typeof detail !== 'string') detail = ''
          } catch {}
          const retryAfter = toNumberOrNull(res.headers.get('retry-after')) ?? undefined
          const retryable = res.status === 429 || res.status >= 500
          const err = new TvApiError(
            detail ? `HTTP ${res.status}: ${detail}` : `HTTP ${res.status}`,
            res.status === 404 ? 'NOT_FOUND' : res.status === 429 ? 'RATE_LIMITED' : 'API_ERROR',
            res.status,
            retryAfter,
          )
          if (!retryable || attempt === attempts - 1) throw err
          lastError = err
        } else {
          const text = await res.text()
          try {
            return JSON.parse(text) as T
          } catch {
            throw new TvApiError('上游返回了无法解析的数据', 'BAD_RESPONSE')
          }
        }
      } catch (error: any) {
        if (error instanceof TvApiError) {
          if (!(error.status === 429 || (error.status || 0) >= 500)) throw error
          lastError = error
        } else {
          lastError = new TvApiError(
            error?.name === 'TimeoutError' || error?.name === 'AbortError'
              ? '请求上游超时'
              : `网络请求失败：${error?.message || error}`,
            error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK',
          )
        }
      }
      if (attempt < attempts - 1) {
        const delay = lastError?.status === 429 && lastError?.retryAfter
          ? Math.min(lastError.retryAfter * 1000, 5000)
          : 350 * (attempt + 1)
        await sleep(delay)
      }
    }
    throw lastError || new TvApiError('请求上游失败', 'NETWORK')
  }

  private async evmCached<T>(path: string, params: Record<string, any>, ttl: number, timeout = this.timeout): Promise<T> {
    const target = new URL(this.evmBaseUrl + path)
    for (const [key, value] of Object.entries(params)) {
      if (value == null || value === '') continue
      target.searchParams.set(key, String(value))
    }
    return this.cachedUrl<T>(target.toString(), ttl, timeout)
  }

  private async evmData<T>(path: string, params: Record<string, any>, opts: EvmRequestOptions = {}): Promise<T> {
    const body = await this.evmCached<any>(path, params, opts.ttl ?? 60_000, opts.timeout ?? this.timeout)
    if (!body || typeof body !== 'object') throw new TvApiError('历史数据接口返回为空', 'BAD_RESPONSE')
    if (body.code != null && Number(body.code) !== 200) {
      throw new TvApiError(String(body.msg || `接口错误 ${body.code}`), Number(body.code) === 10001 ? 'NOT_FOUND' : 'API_ERROR')
    }
    return body.data as T
  }

  private async cached<T>(path: string, params: Record<string, any> | undefined, ttl: number): Promise<T> {
    return this.cachedUrl<T>(this.buildUrl(path, params), ttl)
  }

  private async cachedUrl<T>(url: string, ttl: number, timeout = this.timeout): Promise<T> {
    const now = Date.now()
    const hit = this.cache.get(url)
    if (hit && hit.expires > now) return hit.data
    const running = this.inflight.get(url)
    if (running) return running
    const job = (async () => {
      try {
        const data = await this.requestRaw<T>(url, timeout)
        this.cache.set(url, { data, expires: now + ttl, staleUntil: now + ttl * 6 })
        return data
      } catch (error) {
        const stale = this.cache.get(url)
        if (stale && stale.staleUntil > Date.now()) {
          this.logger?.warn('接口暂时不可用，返回缓存数据：%s', error instanceof Error ? error.message : error)
          return stale.data as T
        }
        throw error
      } finally {
        this.inflight.delete(url)
      }
    })()
    this.inflight.set(url, job)
    return job
  }

  private async collectPages<T>(
    path: string,
    params: Record<string, any>,
    ttl: number,
    maxPages = MAX_PAGES,
  ): Promise<T[]> {
    const all: T[] = []
    let total: number | undefined
    for (let page = 1; page <= maxPages; page++) {
      const data = await this.cached<Paged<T>>(path, { ...params, page }, ttl)
      const items = Array.isArray(data?.items) ? data.items : []
      if (total == null && typeof data?.total === 'number') total = data.total
      all.push(...items)
      if (!items.length) break
      if (total != null && all.length >= total) break
      if (total == null && items.length < 10) break
    }
    return all
  }

  getStats() {
    return this.cached<Stats>('/api/stats', undefined, 30_000)
  }

  getVersion() {
    return this.cached<VersionInfo>('/api/version', undefined, 10 * 60_000)
  }

  getServers() {
    return this.cached<Server[]>('/api/servers', undefined, 30_000)
  }

  getMap() {
    return this.cached<MapSnapshot>('/api/map', undefined, 15_000)
  }

  getUser(id: number) {
    return this.cached<UserProfile>(`/api/users/${id}`, undefined, 120_000)
  }

  getVtcAll() {
    return this.collectPages<VtcItem>('/api/vtc', {}, 5 * 60_000)
  }

  getRankingAll(kind: 'players' | 'vtcs', period: 'month' | 'all') {
    return this.collectPages<RankingItem>('/api/rankings', { kind, period }, 5 * 60_000)
  }

  async getEventsAll() {
    // API 文档注明 tab=featured / today 可能返回空，因此拉取全量后在本地分类。
    const items = await this.collectPages<EventItem>('/api/events', {}, 2 * 60_000)
    const seen = new Set<number>()
    return items.filter((item) => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }

  getAnnouncements() {
    return this.cached<Announcement[]>('/api/announcements', undefined, 5 * 60_000)
  }

  getStreams() {
    return this.cached<StreamsResponse>('/api/streams', undefined, 10 * 60_000)
  }

  getSpring() {
    return this.cached<SpringResponse>('/api/spring27', undefined, 60_000)
  }

  getTeam() {
    return this.cached<TeamResponse>('/api/team', undefined, 30 * 60_000)
  }

  getRecruitment() {
    return this.cached<RecruitmentResponse>('/api/recruitment', undefined, 5 * 60_000)
  }

  getRules() {
    return this.cached<RulesPage>('/api/pages/rules', undefined, 60 * 60_000)
  }

  getNewsAll() {
    return this.collectPages<NewsItem>('/api/news', { per: 50 }, 10 * 60_000)
  }

  async search(keyword: string): Promise<SearchResult> {
    const data = await this.cached<SearchResult>('/api/search', { q: keyword }, 60_000)
    return {
      users: Array.isArray(data?.users) ? data.users : [],
      vtcs: Array.isArray(data?.vtcs) ? data.vtcs : [],
    }
  }

  getNewsOne(id: number) {
    return this.cached<NewsDetail>(`/api/news/${id}`, undefined, 10 * 60_000)
  }

  async getKbList(): Promise<KbItem[]> {
    const data = await this.cached<KbItem[]>('/api/kb', undefined, 30 * 60_000)
    return Array.isArray(data) ? data : []
  }

  getKbOne(id: number) {
    return this.cached<KbItem>(`/api/kb/${id}`, undefined, 60 * 60_000)
  }

  getVtcOne(id: number) {
    return this.cached<VtcDetail>(`/api/vtc/${id}`, undefined, 5 * 60_000)
  }

  getEventOne(id: number) {
    return this.cached<EventDetail>(`/api/events/${id}`, undefined, 2 * 60_000)
  }

  getRecruitmentOne(id: number) {
    return this.cached<RecruitmentDetail>(`/api/recruitment/${id}`, undefined, 5 * 60_000)
  }

  async getServerHistory(code: string, hours: number): Promise<HistoryPoint[]> {
    const data = await this.cached<HistoryPoint[]>(
      `/api/servers/${encodeURIComponent(code)}/history`,
      { hours },
      60_000,
    )
    return Array.isArray(data) ? data : []
  }

  async getTileMapInfo(tileBaseUrl: string): Promise<TileMapInfo> {
    const base = String(tileBaseUrl || '').trim().replace(/\/+$/, '')
    const cut = base.indexOf('/Tiles/')
    const root = cut === -1 ? base : base.slice(0, cut)
    if (!/^https?:\/\//i.test(root)) throw new TvApiError('瓦片地图地址无效', 'BAD_CONFIG')
    const info = await this.cachedUrl<TileMapInfo>(`${root}/TileMapInfo.json`, 30 * 60_000)
    const x1 = Number(info?.x1)
    const x2 = Number(info?.x2)
    const y1 = Number(info?.y1)
    const y2 = Number(info?.y2)
    if (![x1, x2, y1, y2].every(Number.isFinite) || x2 <= x1 || y2 <= y1) {
      throw new TvApiError('TileMapInfo.json 内容无效', 'BAD_RESPONSE')
    }
    return info
  }

  async getMapCities(tileBaseUrl: string): Promise<MapCity[]> {
    const base = String(tileBaseUrl || '').trim().replace(/\/+$/, '')
    const cut = base.indexOf('/Tiles/')
    const root = cut === -1 ? base : base.slice(0, cut)
    if (!/^https?:\/\//i.test(root)) return []
    const data = await this.cachedUrl<MapCity[]>(`${root}/Cities.json`, 24 * 60 * 60_000)
    return Array.isArray(data) ? data : []
  }

  async getRankingPage(kind: 'players' | 'vtcs', period: 'month' | 'all'): Promise<RankingResponse> {
    const items = await this.getRankingAll(kind, period)
    return {
      kind,
      period,
      items,
      total: items.length,
      page: 1,
      page_size: items.length,
    }
  }

  async getImage(url: string | undefined | null): Promise<string> {
    if (!url) return ''
    const raw = String(url).trim()
    if (!raw) return ''
    let abs: string
    try {
      abs = raw.startsWith('//') ? `https:${raw}` : raw.startsWith('/') ? this.baseUrl + raw : raw
      const parsed = new URL(abs)
      if (!['http:', 'https:'].includes(parsed.protocol)) return ''
      abs = parsed.toString()
    } catch {
      return ''
    }
    const hit = this.imageCache.get(abs)
    if (hit && hit.expires > Date.now()) return hit.data
    try {
      const res = await fetch(abs, {
        headers: { Accept: 'image/*', 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(6000),
      })
      if (!res.ok) return ''
      const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
      if (!type.startsWith('image/')) return ''
      const length = Number(res.headers.get('content-length') || 0)
      if (length > 4 * 1024 * 1024) return ''
      const buffer = Buffer.from(await res.arrayBuffer())
      if (!buffer.length || buffer.length > 4 * 1024 * 1024) return ''
      const data = `data:${type};base64,${buffer.toString('base64')}`
      this.imageCache.set(abs, { data, expires: Date.now() + 6 * 3600_000 })
      if (this.imageCache.size > 120) {
        const oldest = this.imageCache.keys().next().value
        if (oldest) this.imageCache.delete(oldest)
      }
      return data
    } catch {
      return ''
    }
  }

  async getMileageRanking(rankingType: 1 | 2, rankingCount = 100): Promise<MileageRankingItem[]> {
    const count = Math.max(1, Math.min(500, Math.round(Number(rankingCount) || 100)))
    const data = await this.evmData<MileageRankingItem[]>(
      '/truckversemp/mileageRanking',
      { rankingType, rankingCount: count },
      { ttl: 60_000, timeout: Math.max(this.timeout, 20_000) },
    )
    return Array.isArray(data) ? data : []
  }

  async getPlayerMileage(options: {
    accountId?: number | string
    playerName?: string
    rankingType: 1 | 2
  }): Promise<MileagePlayer | null> {
    const params: Record<string, any> = { rankingType: options.rankingType }
    if (options.accountId != null && options.accountId !== '') params.accountId = options.accountId
    if (options.playerName) params.playerName = options.playerName
    if (!params.accountId && !params.playerName) return null
    const data = await this.evmData<MileagePlayer | null>(
      '/truckversemp/playerMileage',
      params,
      { ttl: 60_000, timeout: Math.max(this.timeout, 20_000) },
    )
    return data && typeof data === 'object' ? data : null
  }

  async getPlayerHistory(options: {
    accountId?: number | string
    playerName?: string
    serverCode?: string
    startTime?: string
    endTime?: string
    limit?: number
  }): Promise<PlayerHistoryPoint[]> {
    const params: Record<string, any> = {}
    if (options.accountId != null && options.accountId !== '') params.accountId = options.accountId
    if (options.playerName) params.playerName = options.playerName
    if (options.serverCode) params.serverCode = options.serverCode
    if (options.startTime) params.startTime = options.startTime
    if (options.endTime) params.endTime = options.endTime
    if (options.limit != null) params.limit = options.limit
    if (!params.accountId && !params.playerName) return []
    const data = await this.evmData<PlayerHistoryPoint[]>(
      '/truckversemp/playerHistory',
      params,
      { ttl: 60_000, timeout: Math.max(this.timeout, 30_000) },
    )
    return Array.isArray(data) ? data : []
  }
}
