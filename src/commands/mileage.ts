import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { MileagePlayer, MileageRankingItem, UserProfile } from '../api/types'
import { buildFootprint, FootprintRange, FOOTPRINT_RANGES, getFootprintTimeRange, parseFootprintRange } from '../util/footprint'
import { loadTrackMapView, TrackMapView } from '../util/mapTiles'
import { formatDateTime, formatMeters, formatNum } from '../util/format'
import { footprintCard, mileageRankingCard } from '../render/cards'
import { deliver } from '../render/deliver'
import {
  apiErrorText, btn, deliverTargets, imageExpected, resolveMentionTarget, resolveTargets, withOutputOptions,
} from './helpers'

const FOOTPRINT_LIMIT = 200_000
const RANKING_SHOW_COUNT = 10

function rangeHint() {
  return '今日 / 昨日 / 近七日 / 近一月 / 近一年'
}

function footprintText(opts: {
  id: number
  name: string
  rangeLabel: string
  summary: ReturnType<typeof buildFootprint>
  totalKm?: number
  timeZone: string
}) {
  const { summary } = opts
  const lines = [
    `${opts.rangeLabel}足迹 · ${opts.name || `用户 #${opts.id}`}`,
    '━━━━━━━━━━━━━━━━',
    `用户 ID：#${opts.id}`,
    `时间范围：${formatDateTime(summary.firstTime, opts.timeZone)} → ${formatDateTime(summary.lastTime, opts.timeZone)}`,
    `区间里程：${formatMeters(summary.distanceMeters)}`,
    `累计里程：${opts.totalKm != null ? `${formatNum(opts.totalKm)} km` : '—'}`,
    `有效轨迹点：${formatNum(summary.validCount)}`,
    `服务器：${summary.servers.join(' · ') || '—'}`,
    '【轨迹】',
  ]
  for (const segment of summary.segments.slice(0, 5)) {
    if (!segment.length) continue
    const first = segment[0]
    const last = segment[segment.length - 1]
    lines.push(`· ${segment.length} 点 · (${Math.round(first.x)}, ${Math.round(first.y)}) → (${Math.round(last.x)}, ${Math.round(last.y)})`)
  }
  if (summary.segments.length > 5) lines.push(`…… 共 ${summary.segments.length} 段轨迹`)
  return lines.join('\n')
}

function rankingText(opts: {
  rankingType: 1 | 2
  items: MileageRankingItem[]
  target: MileagePlayer | null
  targetLabel: string
  hasTarget: boolean
}) {
  const typeText = opts.rankingType === 2 ? '今日' : '总'
  const lines = [`${typeText}里程排行`, '━━━━━━━━━━━━━━━━']
  if (!opts.items.length) lines.push('暂无数据。')
  opts.items.slice(0, RANKING_SHOW_COUNT).forEach((item, index) => {
    lines.push(`${String(item.ranking ?? index + 1).padStart(2, ' ')}. ${item.playerName || '未知'} (#${item.accountId}) · ${item.serverCode || '—'} · ${formatMeters(item.distance)}`)
  })
  if (opts.target) {
    lines.push('━━━━━━━━━━━━━━━━')
    lines.push(`${opts.targetLabel}：第 ${opts.target.ranking} 名 · ${formatMeters(opts.target.distance)}`)
  } else if (opts.hasTarget) {
    lines.push('━━━━━━━━━━━━━━━━')
    lines.push('该玩家暂无该榜单里程记录。')
  } else {
    lines.push('━━━━━━━━━━━━━━━━')
    lines.push('绑定 TruckverseMP 用户后可显示自己的排名。')
  }
  return lines.join('\n')
}

async function loadFootprintMap(
  ctx: Context,
  config: Config,
  api: TvApiClient,
  summary: ReturnType<typeof buildFootprint>,
): Promise<TrackMapView | null> {
  if (!summary.bounds || !summary.segments.length) return null
  try {
    return await loadTrackMapView(api, config, summary.bounds, summary.segments)
  } catch (error: any) {
    ctx.logger('tvmp').warn('足迹地图瓦片加载失败：%s', error?.message || error)
    return null
  }
}

export function applyMileage(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('足迹tv [userId:string] [range:string]', '查询玩家行驶足迹'))
    .usage(`示例：足迹tv；足迹tv 21；足迹tv 21 近七日；足迹tv 近一月。范围：${rangeHint()}`)
    .action(async ({ session, options }: any, userIdArg?: string, rangeArg?: string) => {
      if (!session) return
      let rawTarget = userIdArg
      let rawRange = rangeArg
      const firstRange = parseFootprintRange(rawTarget)
      if (firstRange && !rawRange) {
        rawRange = rawTarget
        rawTarget = undefined
      } else if (firstRange && rawRange) {
        const target = rawRange
        rawRange = rawTarget
        rawTarget = target
      }
      const range: FootprintRange = parseFootprintRange(rawRange) || 'today'
      if (rawRange && !parseFootprintRange(rawRange)) {
        return `范围无效，请使用：${rangeHint()}。`
      }
      const target = await resolveTargets(ctx, session, rawTarget)
      if (target.error) return target.error
      if (!target.ids?.length) return
      const { start, end } = getFootprintTimeRange(range, tz)
      const rangeLabel = FOOTPRINT_RANGES[range].label

      return await deliverTargets(session, target.ids, async (id) => {
        let history: any[]
        let user: UserProfile | null = null
        try {
          const [rows, profile] = await Promise.all([
            api.getPlayerHistory({ accountId: id, startTime: start, endTime: end, limit: FOOTPRINT_LIMIT }),
            api.getUser(id).catch(() => null),
          ])
          history = rows
          user = profile
        } catch (error) {
          return apiErrorText(error, '查询足迹数据失败，请稍后再试。')
        }
        const summary = buildFootprint(history)
        if (!summary.validCount) {
          return `${rangeLabel}暂无足迹数据${user?.name ? `（${user.name}）` : ''}。`
        }
        const name = user?.name || String(history.find((item) => item?.playerName)?.playerName || `用户 #${id}`)
        const totalKm = Number(user?.totals?.distance_km)
        const total = Number.isFinite(totalKm) ? totalKm : undefined
        const wantsImage = imageExpected(config, options, 'footprint')
        let map: TrackMapView | null = null
        let avatar = ''
        if (wantsImage) {
          const core = loadFootprintMap(ctx, config, api, summary)
          const avatarJob = (async () => {
            if (!config.showAvatars) return ''
            const primary = user?.avatar ? await api.getImage(user.avatar) : ''
            return primary || await api.getImage('/truckverse-icon.png')
          })()
          ;[map, avatar] = await Promise.all([core, avatarJob])
        }
        const mapUnavailable = wantsImage && config.map?.enabled !== false && !map
        const targetCmd = `足迹tv ${id} ${rangeLabel}`
        return deliver(ctx, config, session, {
          kind: 'footprint',
          options,
          text: footprintText({ id, name, rangeLabel, summary, totalKm: total, timeZone: tz }),
          image: () => footprintCard({
            id,
            name,
            rangeLabel,
            mileageMeters: summary.distanceMeters,
            totalKm: total,
            validCount: summary.validCount,
            firstTime: summary.firstTime,
            lastTime: summary.lastTime,
            servers: summary.servers,
            map,
            mapUnavailable,
            avatar,
          }, tz),
          caption: `足迹tv · ${name} (#${id}) · ${rangeLabel}`,
          buttons: [[
            btn('刷新', targetCmd, true),
            btn('今日里程排行tv', '今日里程排行tv'),
            btn('查询tv', `查询tv ${id}`),
            btn('菜单tv', '菜单tv'),
          ]],
        })
      })
    })

  const rankingHandler = (rankingType: 1 | 2) => async ({ session, options }: any, targetArg?: string) => {
    if (!session) return
    const target = await resolveMentionTarget(ctx, session, targetArg)
    if (target.error) return target.error
    let items: MileageRankingItem[]
    try {
      items = await api.getMileageRanking(rankingType, 100)
    } catch (error) {
      return apiErrorText(error, '查询里程排行榜失败，请稍后再试。')
    }
    items = items
      .filter((item) => item && item.accountId != null)
      .sort((a, b) => Number(a.ranking) - Number(b.ranking))
    let me: MileagePlayer | null = null
    if (target.id) {
      try {
        me = await api.getPlayerMileage({ accountId: target.id, rankingType })
      } catch (error: any) {
        ctx.logger('tvmp').warn('玩家个人里程查询失败：%s', error?.message || error)
      }
    }
    if (!items.length && !me) return `${rankingType === 2 ? '今日' : '总'}里程暂无数据。`
    const typeText = rankingType === 2 ? '今日' : '总'
    const targetLabel = target.atName ? `${target.atName} 的排名` : targetArg ? '对方排名' : '我的排名'
    const myId = target.id
    return deliver(ctx, config, session, {
      kind: 'mileageRanking',
      options,
      text: rankingText({ rankingType, items, target: me, targetLabel, hasTarget: !!target.id }),
      image: () => mileageRankingCard({
        rankingType,
        items,
        target: me,
        targetLabel,
        page: 1,
        pageCount: 1,
        timeZone: tz,
      }, tz),
      caption: `${typeText}里程排行tv${myId && me ? ` · 第 ${me.ranking} 名` : ''}`,
      buttons: [[
        btn(rankingType === 2 ? '总里程排行tv' : '今日里程排行tv', rankingType === 2 ? '总里程排行tv' : '今日里程排行tv', true),
        btn('刷新', rankingType === 2 ? '今日里程排行tv' : '总里程排行tv'),
        btn('我的绑定tv', '我的绑定tv'),
        btn('菜单tv', '菜单tv'),
      ]],
    })
  }

  withOutputOptions(ctx.command('今日里程排行tv [target:string]', '查看今日里程排行榜'))
    .usage('示例：今日里程排行tv；今日里程排行tv 21；今日里程排行tv @已绑定用户')
    .action(rankingHandler(2))

  withOutputOptions(ctx.command('总里程排行tv [target:string]', '查看总里程排行榜'))
    .usage('示例：总里程排行tv；总里程排行tv 21；总里程排行tv @已绑定用户')
    .action(rankingHandler(1))
}
