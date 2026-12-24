import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { RankingItem, Server } from '../api/types'
import { formatDistance, formatDuration, formatNum, normalizeId } from '../util/format'
import { rankingCard, serverCard, statsCard, versionCard } from '../render/cards'
import { deliver } from '../render/deliver'
import { apiErrorText, btn, linkBtn, paginate, pagerText, resolveTarget, withOutputOptions } from './helpers'

function serverFlagsText(server: Server) {
  return [
    `碰撞：${server.collisions ? '开启' : '关闭'}`,
    `限速：${server.speed_limit ? String(server.speed_limit) : '不限'}`,
    `城市限速：${server.speed_limit_city || '—'}`,
    `挂机踢出：${server.afk_kick ? '是' : '否'}`,
    `小车：${server.cars_for_players ? '可用' : '不可用'}`,
    `警察：${server.police_for_players ? '可用' : '不可用'}`,
    `活动服：${server.event ? '是' : '否'}`,
    `ProMods：${server.promods ? '是' : '否'}`,
  ].join(' · ')
}

function serverText(servers: Server[], query: string) {
  const lines = ['服务器状态', '━━━━━━━━━━━━━━━━']
  lines.push(query ? `匹配「${query}」：${servers.length} 个服务器` : `共 ${servers.length} 个服务器`)
  lines.push('【服务器】')
  for (const s of servers) {
    lines.push(`${s.online ? '● 在线' : '○ 离线'} ${s.code || '—'} · ${s.name || '—'}`)
    lines.push(`  人数：${formatNum(s.players)} / ${formatNum(s.max_players)} · 排队：${formatNum(s.queue)} · 峰值：${formatNum(s.peak)} · 游戏内时间：${s.game_time || '—'} · 运行：${formatDuration(s.uptime_s)}`)
    lines.push(`  ${serverFlagsText(s)}`)
    if (s.desc) lines.push(`  描述：${s.desc}`)
  }
  return lines.join('\n')
}

function statsText(stats: any) {
  return [
    'TruckverseMP 站点统计',
    '━━━━━━━━━━━━━━━━',
    `当前在线玩家：${formatNum(stats.players_online)}`,
    `今日峰值在线：${formatNum(stats.peak_today)}`,
    `在线服务器：${formatNum(stats.servers_online)} / ${formatNum(stats.servers)}`,
    `注册用户：${formatNum(stats.users)}`,
    `VTC 车队：${formatNum(stats.vtcs)}`,
    `待开始活动：${formatNum(stats.events_upcoming)}`,
    `累计运输：${formatNum(stats.deliveries)} 次`,
    `累计里程：${formatDistance(stats.distance_km)}`,
  ].join('\n')
}

function versionText(version: any) {
  const ets2 = Array.isArray(version.ets2) ? version.ets2.join(' / ') : '—'
  const lines = [
    `TruckverseMP ${version.tvmp || ''} 版本信息`.trim(),
    '━━━━━━━━━━━━━━━━',
    `客户端版本：${version.tvmp || '—'}`,
    `启动器版本：${version.launcher || '—'}`,
    `发布日期：${version.released || '—'}`,
    `支持 ETS2 版本：${ets2}`,
    `下载地址：${version.download || '暂未提供'}`,
  ]
  const notes = Array.isArray(version.notes) ? version.notes : []
  if (notes.length) {
    lines.push('【更新日志】')
    notes.slice(0, 10).forEach((n: string) => lines.push(`· ${n}`))
  }
  return lines.join('\n')
}

function rankingText(kindLabel: string, periodLabel: string, items: RankingItem[], page: number, pageCount: number, total: number) {
  const lines = [
    `${kindLabel}${periodLabel}排行`,
    '━━━━━━━━━━━━━━━━',
    pagerText(page, pageCount, total, '条'),
    '【排行榜】',
  ]
  for (const item of items) {
    const p = item.profile || {} as any
    const tag = p.tag ? ` [${p.tag}]` : ''
    const pos = p.position?.name ? ` · ${p.position.name}` : ''
    lines.push(`#${item.rank} ${p.name || '—'}${tag}${pos} — ${formatNum(item.deliveries)} 次 · ${formatDistance(item.distance_km)}`)
  }
  return lines.join('\n')
}

function rankingHighlightText(kindLabel: string, periodLabel: string, label: string, item: RankingItem) {
  const p = item.profile || {} as any
  return [
    `${label} · ${kindLabel}${periodLabel}`,
    '━━━━━━━━━━━━━━━━',
    `名称：${p.name || '—'}${p.tag ? ` [${p.tag}]` : ''}`,
    `ID：#${p.id}`,
    `排名：#${item.rank}`,
    `运输次数：${formatNum(item.deliveries)}`,
    `里程：${formatDistance(item.distance_km)}`,
    p.position?.name ? `职位：${p.position.name}` : '',
  ].filter(Boolean).join('\n')
}

function rankingButtons(kind: 'players' | 'vtcs', period: 'month' | 'all', page: number, pageCount: number) {
  const pageCmd = `排行tv ${kind === 'players' ? '玩家' : '车队'} ${period === 'month' ? '本月' : '总榜'} ${page}`
  const buttons: any[] = []
  if (page < pageCount) buttons.push(btn('下一页', `排行tv ${kind === 'players' ? '玩家' : '车队'} ${period === 'month' ? '本月' : '总榜'} ${page + 1}`))
  if (kind === 'players' && period === 'month') buttons.push(btn('玩家总榜', '排行tv 玩家 总榜'))
  else if (kind === 'players') buttons.push(btn('玩家本月', '排行tv 玩家 本月'))
  else if (period === 'month') buttons.push(btn('车队总榜', '排行tv 车队 总榜'))
  else buttons.push(btn('车队本月', '排行tv 车队 本月'))
  if (kind === 'players') buttons.push(btn('车队月榜', '排行tv 车队 本月'))
  else buttons.push(btn('玩家月榜', '排行tv 玩家 本月'))
  buttons.push(btn('刷新', pageCmd), btn('菜单tv', '菜单tv'))
  return [buttons.slice(0, 5)]
}

export function applyPlatform(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('服务器tv [query:string]', '查询服务器实时状态'))
    .usage('示例：服务器tv；服务器tv TV')
    .action(async ({ session, options }: any, query?: string) => {
      if (!session) return
      let all: Server[]
      try {
        all = await api.getServers()
      } catch (e) {
        return apiErrorText(e)
      }
      const servers = Array.isArray(all) ? all : []
      const q = (query || '').trim()
      let matched = servers
      if (q) {
        const lower = q.toLowerCase()
        const exact = servers.filter((s) => String(s.code || '').toLowerCase() === lower)
        matched = exact.length ? exact : servers.filter((s) => String(s.code || '').toLowerCase().includes(lower) || String(s.name || '').toLowerCase().includes(lower))
        if (!matched.length) {
          return `没有找到匹配「${q}」的服务器。可用代码：${servers.map((s) => s.code).join('、') || '—'}`
        }
      }
      const label = q ? `「${q}」` : ''
      return deliver(ctx, config, session, {
        kind: 'server',
        options,
        text: serverText(matched, q),
        image: () => serverCard(matched, q, tz),
        caption: `服务器tv · ${matched.length} 个服务器${label}`,
        buttons: [[
          btn('刷新', q ? `服务器tv ${q}` : '服务器tv', true),
          btn('统计tv', '统计tv'),
          btn('版本tv', '版本tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('统计tv', '查看 TruckverseMP 站点统计'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      let stats: any
      try {
        stats = await api.getStats()
      } catch (e) {
        return apiErrorText(e)
      }
      return deliver(ctx, config, session, {
        kind: 'stats',
        options,
        text: statsText(stats),
        image: () => statsCard(stats, tz),
        caption: '统计tv · TruckverseMP 站点总体统计',
        buttons: [[
          btn('服务器tv', '服务器tv', true),
          btn('排行tv', '排行tv'),
          btn('刷新', '统计tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('版本tv', '查看客户端与启动器版本'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      let version: any
      try {
        version = await api.getVersion()
      } catch (e) {
        return apiErrorText(e)
      }
      const buttons: any[] = []
      if (version.download && /^https?:\/\//i.test(version.download)) {
        buttons.push(linkBtn('打开下载地址', version.download, true))
      }
      buttons.push(btn('刷新', '版本tv'), btn('统计tv', '统计tv'), btn('菜单tv', '菜单tv'))
      return deliver(ctx, config, session, {
        kind: 'version',
        options,
        text: versionText(version),
        image: () => versionCard(version, tz),
        caption: `版本tv · TruckverseMP ${version.tvmp || ''}`.trim(),
        buttons: [buttons],
      })
    })

  withOutputOptions(ctx.command('排行tv [kind:string] [period:string] [page:string]', '查看玩家 / 车队排行榜'))
    .option('me', '-m, --me 查询已绑定玩家在榜单中的名次')
    .option('id', '--id <id> 查询指定玩家或车队在榜单中的名次')
    .usage('示例：排行tv；排行tv 玩家 总榜；排行tv 车队 本月 2；排行tv 玩家 本月 -m；排行tv 玩家 总榜 --id 21')
    .action(async ({ session, options }: any, kindArg?: string, periodArg?: string, pageArg?: string) => {
      if (!session) return
      const kindRaw = (kindArg || '玩家').trim().toLowerCase()
      const periodRaw = (periodArg || '本月').trim().toLowerCase()
      const kind: 'players' | 'vtcs' = ['玩家', 'player', 'players', '用户'].includes(kindRaw)
        ? 'players'
        : ['车队', 'vtc', 'vtcs'].includes(kindRaw)
          ? 'vtcs'
          : null as any
      const period: 'month' | 'all' = ['本月', '月', '月榜', 'month', 'monthly'].includes(periodRaw)
        ? 'month'
        : ['总榜', '总', '全部', 'all'].includes(periodRaw)
          ? 'all'
          : null as any
      if (!kind) return '榜单类型只能是「玩家」或「车队」，例如：排行tv 玩家 本月。'
      if (!period) return '榜单周期只能是「本月」或「总榜」，例如：排行tv 玩家 总榜。'
      if (options.me && options.id) return '不能同时使用 -m 和 --id。'
      const kindLabel = kind === 'players' ? '玩家' : '车队'
      const periodLabel = period === 'month' ? '本月' : '总榜'
      let all: RankingItem[]
      try {
        all = await api.getRankingAll(kind, period)
      } catch (e) {
        return apiErrorText(e)
      }
      if (!all.length) return `${kindLabel}${periodLabel}榜单暂无数据。`

      let highlight: { item: RankingItem; label: string } | undefined
      if (options.me) {
        if (kind !== 'players') return '-m 仅适用于玩家榜；车队榜请使用 --id <VTC ID>。'
        const target = await resolveTarget(ctx, session, undefined)
        if (target.error) return target.error
        const item = all.find((it) => Number(it.profile?.id) === target.id)
        highlight = item ? { item, label: '我的排名' } : undefined
        if (!item) return `你绑定的玩家（#${target.id}）未在${kindLabel}${periodLabel}榜单中上榜。`
      } else if (options.id != null && String(options.id).trim() !== '') {
        const id = normalizeId(options.id)
        if (!id) return '--id 需要提供正整数 ID，例如：排行tv 玩家 总榜 --id 21。'
        const item = all.find((it) => Number(it.profile?.id) === id)
        if (!item) return `ID #${id} 未在${kindLabel}${periodLabel}榜单中上榜。`
        highlight = { item, label: `指定${kindLabel}` }
      }

      if (highlight) {
        const item = highlight.item
        return deliver(ctx, config, session, {
          kind: 'ranking',
          options,
          text: rankingHighlightText(kindLabel, periodLabel, highlight.label, item),
          image: () => rankingCard({
            kind, period, items: [item], total: all.length, page: 1, pageCount: 1,
            highlight, timeZone: tz,
          }),
          caption: `${highlight.label} · ${kindLabel}${periodLabel} #${item.rank}`,
          buttons: [rankingButtons(kind, period, 1, 1)[0].slice(0, 4)],
        })
      }

      const slice = paginate(all, pageArg, config.pageSize)
      if (slice.error) return slice.error
      return deliver(ctx, config, session, {
        kind: 'ranking',
        options,
        text: rankingText(kindLabel, periodLabel, slice.items as RankingItem[], slice.page, slice.pageCount, slice.total),
        image: () => rankingCard({
          kind, period, items: slice.items as RankingItem[], total: slice.total, page: slice.page,
          pageCount: slice.pageCount, timeZone: tz,
        }),
        caption: `${kindLabel}${periodLabel}排行 · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: rankingButtons(kind, period, slice.page, slice.pageCount),
      })
    })
}
