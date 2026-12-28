import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { MapPlayer } from '../api/types'
import { displayHonor, displayRole, formatBanValue, formatDate, formatDateTime, formatDistance, formatMass, formatNum, normalizeId } from '../util/format'
import { PlayerTableRow, PositionView, banCard, compareCard, deliveryCard, playerCard, playerTableCard, positionCard } from '../render/cards'
import { deliver } from '../render/deliver'
import { findNearestCity, loadPositionMapView, NearestCity, PositionMapView } from '../util/mapTiles'
import {
  apiErrorText, btn, deliverTargets, imageExpected, paginate, pagerText, resolveTargets, withOutputOptions,
} from './helpers'

function playerText(user: any, tz: string) {
  const totals = user.totals || {}
  const online = user.online
  const lines: string[] = [
    `玩家档案 · ${user.name || `用户 #${user.id}`}`,
    '━━━━━━━━━━━━━━━━',
    `用户 ID：#${user.id}`,
    `昵称：${user.name || '—'}`,
    `身份：${displayRole(user)}`,
    `标签：${user.tag || '—'}`,
    `VTC：${user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ''}${user.vtc.name}${user.vtc.role ? ` · ${user.vtc.role}` : ''}` : '未加入'}`,
    `在线状态：${online ? '在线' : '离线'}`,
    ...(online ? [`在线服务器：${online.name || '—'}${online.code ? ` (${online.code})` : ''}`] : []),
    `注册时间：${formatDateTime(user.created, tz)}`,
    `最近在线：${formatDateTime(user.last_seen, tz)}`,
    `Steam：${user.steam_hidden ? '未公开' : ([user.steam_name, user.steam_id].filter(Boolean).join(' · ') || '—')}`,
    `荣誉会员：${displayHonor(user)?.name || '无'}`,
    `封禁状态：${user.banned ? '封禁中' : '正常'}`,
    `国家 / 语言：${[user.country, user.languages].filter(Boolean).join(' · ') || '—'}`,
    '【累计数据】',
    `运输次数：${formatNum(totals.deliveries)}`,
    `累计里程：${formatDistance(totals.distance_km)}`,
    `累计收入：${formatNum(totals.revenue)}`,
    `累计吨位：${formatMass(totals.mass_t)}`,
  ]
  const deliveries = Array.isArray(user.deliveries) ? user.deliveries.slice(0, 3) : []
  if (deliveries.length) {
    lines.push('【最近运输】')
    for (const d of deliveries) {
      lines.push(`· ${d.cargo || '货物'}：${d.src || '?'} → ${d.dst || '?'} · ${formatDistance(d.distance_km)} · ${formatDateTime(d.at, tz)}`)
    }
  }
  const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : []
  if (badges.length) {
    lines.push('【徽章】')
    lines.push(badges.map((b: any) => b.name || b.name_en || '徽章').join(' · ') + (user.badges.length > badges.length ? ` 等 ${user.badges.length} 枚` : ''))
  }
  if (user.banned) {
    lines.push(user.bans_public === false ? '封禁详情未公开。' : `可发送「封禁tv ${user.id}」查看公开封禁记录。`)
  }
  return lines.join('\n')
}

function onlineText(opts: {
  label: string
  counts: Array<{ code: string; name: string; players: number }>
  rows: Array<{ id: number; name: string; server: string; speed?: number }>
  total: number
  page: number
  pageCount: number
  snapshot?: number
  tz: string
}) {
  const lines: string[] = [
    `在线玩家 · ${opts.label}`,
    '━━━━━━━━━━━━━━━━',
    `快照时间：${formatDateTime(opts.snapshot, opts.tz)}`,
  ]
  for (const s of opts.counts) lines.push(`· ${s.code} ${s.name}：${s.players} 人`)
  lines.push('【在线列表】')
  for (const row of opts.rows) {
    lines.push(`#${row.id} ${row.name} — ${row.server}${row.speed != null ? ` · ${formatNum(row.speed, 0)} km/h` : ''}`)
  }
  if (!opts.rows.length) lines.push('当前没有匹配的在线玩家。')
  lines.push('━━━━━━━━━━━━━━━━')
  lines.push(pagerText(opts.page, opts.pageCount, opts.total, '人'))
  return lines.join('\n')
}

function compareText(a: any, b: any, tz: string) {
  const ta = a.totals || {}
  const tb = b.totals || {}
  const vtc = (u: any) => u.vtc ? `${u.vtc.tag ? `[${u.vtc.tag}] ` : ''}${u.vtc.name}` : '未加入'
  const rows: Array<[string, string, string]> = [
    ['用户 ID', `#${a.id}`, `#${b.id}`],
    ['昵称', a.name || '—', b.name || '—'],
    ['身份', displayRole(a), displayRole(b)],
    ['VTC', vtc(a), vtc(b)],
    ['在线状态', a.online ? `在线 ${a.online.code || ''}`.trim() : '离线', b.online ? `在线 ${b.online.code || ''}`.trim() : '离线'],
    ['运输次数', formatNum(ta.deliveries), formatNum(tb.deliveries)],
    ['累计里程', formatDistance(ta.distance_km), formatDistance(tb.distance_km)],
    ['累计收入', formatNum(ta.revenue), formatNum(tb.revenue)],
    ['累计吨位', formatMass(ta.mass_t), formatMass(tb.mass_t)],
    ['荣誉会员', displayHonor(a)?.name || '无', displayHonor(b)?.name || '无'],
    ['注册时间', formatDate(a.created, tz), formatDate(b.created, tz)],
    ['封禁状态', a.banned ? '封禁中' : '正常', b.banned ? '封禁中' : '正常'],
  ]
  const lines = ['玩家对比', '━━━━━━━━━━━━━━━━']
  for (const [label, av, bv] of rows) lines.push(`${label}：${av} ｜ ${bv}`)
  return lines.join('\n')
}

function banText(user: any, tz: string) {
  if (user.bans_public === false) {
    return [
      `封禁记录 · ${user.name || `用户 #${user.id}`}`,
      '━━━━━━━━━━━━━━━━',
      `用户 ID：#${user.id}`,
      '该用户未公开封禁信息，无法查询封禁记录。',
    ].join('\n')
  }
  const hasCurrent = user.ban != null && user.ban !== false && user.ban !== ''
  const lines = [
    `封禁记录 · ${user.name || `用户 #${user.id}`}`,
    '━━━━━━━━━━━━━━━━',
    `用户 ID：#${user.id}`,
    `当前状态：${user.banned ? '封禁中' : '正常'}`,
    '【当前封禁】',
    hasCurrent ? `· ${formatBanValue(user.ban, tz)}` : '没有当前封禁记录。',
  ]
  const history = Array.isArray(user.bans) ? user.bans.slice(0, 6) : []
  lines.push('【历史记录】')
  if (!history.length) lines.push('暂无公开历史封禁记录。')
  history.forEach((item, i) => lines.push(`${i + 1}. ${formatBanValue(item, tz)}`))
  return lines.join('\n')
}

export function applyPlayer(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('查询tv [userId:string]', '查询 TruckverseMP 玩家档案'))
    .usage('示例：查询tv 21；已绑定时可省略 ID：查询tv')
    .action(async ({ session, options }: any, userId?: string) => {
      if (!session) return
      const target = await resolveTargets(ctx, session, userId)
      if (target.error) return target.error
      if (!target.ids?.length) return
      return await deliverTargets(session, target.ids, async (id) => {
        let user: any
        try {
          user = await api.getUser(id)
        } catch (e) {
          return apiErrorText(e, `没有找到用户 #${id}，请检查 ID 是否正确。`)
        }
        if (!user?.id) return `没有找到用户 #${id}，请检查 ID 是否正确。`
        const wantsImage = imageExpected(config, options, 'query')
        let avatar = ''
        let badgeIcons: string[] = []
        if (wantsImage) {
          const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : []
          const [avatarData, icons] = await Promise.all([
            (async () => {
              if (!config.showAvatars) return ''
              const primary = user.avatar ? await api.getImage(user.avatar) : ''
              return primary || await api.getImage('/truckverse-icon.png')
            })(),
            Promise.all(badges.map((badge: any) => badge.icon ? api.getImage(badge.icon) : Promise.resolve(''))),
          ])
          avatar = avatarData
          badgeIcons = icons
        }
        return deliver(ctx, config, session, {
          kind: 'query',
          options,
          text: playerText(user, tz),
          image: () => playerCard(user, tz, avatar, badgeIcons),
          caption: `查询tv · ${user.name || '用户'} (#${id})`,
          buttons: [[
            btn('定位tv', `定位tv ${id}`, true),
            btn('运输tv', `运输tv ${id}`),
            btn('封禁tv', `封禁tv ${id}`),
            btn('刷新', `查询tv ${id}`),
            btn('菜单tv', '菜单tv'),
          ]],
        })
      })
    })

  ctx.command('定位tv [userId:string]', '查询玩家实时位置（仅图片输出）')
    .action(async ({ session }: any, userId?: string) => {
      if (!session) return
      const target = await resolveTargets(ctx, session, userId)
      if (target.error) return target.error
      if (!target.ids?.length) return
      return await deliverTargets(session, target.ids, async (id) => {
        let map: any
        let user: any
        try {
          const [m, u] = await Promise.all([api.getMap(), api.getUser(id)])
          map = m
          user = u
        } catch (e) {
          return apiErrorText(e, `定位失败：没有找到用户 #${id}。`)
        }
        if (!user?.id) return `没有找到用户 #${id}，请检查 ID 是否正确。`
        let found: { server: any; player: MapPlayer } | null = null
        for (const server of map?.servers || []) {
          const player = (server.players || []).find((p: any) => Number(p.account) === id)
          if (player) {
            found = { server, player }
            break
          }
        }
        let mapView: PositionMapView | null = null
        let city: NearestCity | null = null
        const wantsMap = !!found && config.map?.enabled !== false
        if (found) {
          const tileBase = config.map?.tileBaseUrl
          const [loadedMap, cities] = await Promise.all([
            wantsMap
              ? loadPositionMapView(api, config, found.player.x, found.player.z, found.player.heading)
                .catch((error: any) => {
                  ctx.logger('tvmp').warn('定位地图瓦片加载失败：%s', error?.message || error)
                  return null
                })
              : Promise.resolve(null),
            tileBase
              ? api.getMapCities(tileBase).catch((error: any) => {
                  ctx.logger('tvmp').warn('定位城市数据加载失败：%s', error?.message || error)
                  return []
                })
              : Promise.resolve([]),
          ])
          mapView = loadedMap
          city = findNearestCity(cities, found.player.x, found.player.z)
        }
        const view: PositionView = found
          ? {
              id,
              name: found.player.name || user.name,
              online: true,
              serverCode: found.server.code,
              serverName: found.server.name,
              speed: found.player.speed,
              heading: found.player.heading,
              x: found.player.x,
              z: found.player.z,
              snapshot: map.t,
              lastSeen: user.last_seen,
              map: mapView,
              mapUnavailable: wantsMap && !mapView,
              city,
            }
          : { id, name: user.name, online: false, snapshot: map?.t, lastSeen: user.last_seen }
        const result = await deliver(ctx, config, session, {
          kind: 'position',
          imageOnly: true,
          text: '',
          image: () => positionCard(view, tz),
          caption: `定位tv · ${view.name || '用户'} (#${id})${city ? ` · ${city.name}` : ''}`,
          buttons: [[
            btn('查询tv', `查询tv ${id}`, true),
            btn('在线tv', '在线tv'),
            btn('刷新', `定位tv ${id}`),
            btn('菜单tv', '菜单tv'),
          ]],
        })
        if (result === false) {
          return '定位tv 仅支持图片输出，但图片渲染失败。请确认已启用 puppeteer 服务，并查看插件日志。'
        }
        return result
      })
    })

  withOutputOptions(ctx.command('在线tv [server:string] [page:string]', '查看当前在线玩家'))
    .usage('示例：在线tv；在线tv TV；在线tv TV 2')
    .action(async ({ session, options }: any, serverArg?: string, pageArg?: string) => {
      if (!session) return
      let filter = (serverArg || '').trim()
      let rawPage = pageArg
      if (filter && !rawPage && /^\d+$/.test(filter)) {
        rawPage = filter
        filter = ''
      }
      let map: any
      try {
        map = await api.getMap()
      } catch (e) {
        return apiErrorText(e)
      }
      const allServers = Array.isArray(map?.servers) ? map.servers : []
      const matched = filter
        ? allServers.filter((s: any) => {
            const q = filter.toLowerCase()
            return String(s.code || '').toLowerCase() === q
              || String(s.code || '').toLowerCase().includes(q)
              || String(s.name || '').toLowerCase().includes(q)
          })
        : allServers
      if (filter && !matched.length) {
        return `没有找到服务器「${filter}」。当前可用代码：${allServers.map((s: any) => s.code).join('、') || '—'}`
      }
      const allRows: PlayerTableRow[] = []
      for (const server of matched) {
        for (const p of server.players || []) {
          allRows.push({ id: Number(p.account), name: p.name || '—', server: server.code || server.name || '—', speed: Number(p.speed) || 0 })
        }
      }
      allRows.sort((a, b) => String(a.server).localeCompare(String(b.server)) || String(a.name).localeCompare(String(b.name)))
      const slice = paginate(allRows, rawPage, config.pageSize)
      if (slice.error) return slice.error
      const label = !filter ? '全部服务器' : matched.length === 1 ? (matched[0].name || matched[0].code) : filter
      const counts = matched.map((s: any) => ({ code: s.code || '—', name: s.name || '—', players: (s.players || []).length }))
      const text = onlineText({
        label, counts, rows: slice.items, total: slice.total, page: slice.page, pageCount: slice.pageCount,
        snapshot: map.t, tz,
      })
      return deliver(ctx, config, session, {
        kind: 'online',
        options,
        text,
        image: () => playerTableCard({
          title: `在线玩家 · ${label}`,
          subtitle: `地图快照 ${formatDateTime(map.t, tz)} · ${slice.total} 人在线${matched.length > 1 ? ' · 全部服务器' : ''}`,
          rows: slice.items,
          total: slice.total,
          page: slice.page,
          pageCount: slice.pageCount,
          stamp: `${slice.total} ONLINE`,
          snapshot: map.t,
          timeZone: tz,
        }),
        caption: `在线tv · ${slice.total} 人在线`,
        buttons: [[
          btn('刷新', filter ? `在线tv ${filter} ${slice.page}` : `在线tv ${slice.page}`, true),
          btn('统计tv', '统计tv'),
          btn('服务器tv', '服务器tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('找玩家tv <...keyword:string>', '按名称搜索在线玩家'))
    .usage('示例：找玩家tv hcc；支持包含空格的名称')
    .action(async ({ session, options }: any, ...keywords: string[]) => {
      if (!session) return
      const keyword = keywords.join(' ').trim()
      if (!keyword) return '请提供要搜索的在线玩家名称关键词，例如：找玩家tv hcc'
      let map: any
      try {
        map = await api.getMap()
      } catch (e) {
        return apiErrorText(e)
      }
      const q = keyword.toLowerCase()
      const matches: PlayerTableRow[] = []
      for (const server of map?.servers || []) {
        for (const p of server.players || []) {
          if (String(p.name || '').toLowerCase().includes(q) || String(p.account) === keyword) {
            matches.push({ id: Number(p.account), name: p.name || '—', server: server.code || server.name || '—', speed: Number(p.speed) || 0 })
          }
        }
      }
      matches.sort((a, b) => String(a.name).localeCompare(String(b.name)))
      if (!matches.length) {
        return `当前没有在线玩家匹配「${keyword}」。API 不支持搜索离线注册用户，只能按在线地图筛选。`
      }
      const shown = matches.slice(0, 20)
      const textLines = [
        `在线玩家搜索 · ${keyword}`,
        '━━━━━━━━━━━━━━━━',
        `快照时间：${formatDateTime(map.t, tz)}`,
        `匹配 ${matches.length} 人${matches.length > shown.length ? `，仅显示前 ${shown.length} 人` : ''}`,
        '【匹配结果】',
        ...shown.map((r) => `#${r.id} ${r.name} — ${r.server} · ${formatNum(r.speed, 0)} km/h`),
      ]
      if (shown.length === 1) textLines.push(`可发送「查询tv ${shown[0].id}」查看完整资料。`)
      return deliver(ctx, config, session, {
        kind: 'find',
        options,
        text: textLines.join('\n'),
        image: () => playerTableCard({
          title: `在线搜索 · ${keyword}`,
          subtitle: `匹配 ${matches.length} 人${matches.length > shown.length ? ` · 仅显示前 ${shown.length} 人` : ''}`,
          rows: shown,
          total: matches.length,
          page: 1,
          pageCount: 1,
          stamp: `${matches.length} FOUND`,
          snapshot: map.t,
          timeZone: tz,
        }),
        caption: `找玩家tv · ${keyword}`,
        buttons: shown.length === 1
          ? [[btn('查询tv', `查询tv ${shown[0].id}`, true), btn('定位tv', `定位tv ${shown[0].id}`), btn('菜单tv', '菜单tv')]]
          : [[btn('在线tv', '在线tv', true), btn('菜单tv', '菜单tv')]],
      })
    })

  withOutputOptions(ctx.command('对比tv <userA:string> <userB:string>', '对比两位玩家'))
    .usage('示例：对比tv 21 94')
    .action(async ({ session, options }: any, rawA: string, rawB: string) => {
      if (!session) return
      const a = normalizeId(rawA)
      const b = normalizeId(rawB)
      if (!a || !b) return '请提供两个有效的用户 ID，例如：对比tv 21 94。'
      let ua: any
      let ub: any
      try {
        ;[ua, ub] = await Promise.all([api.getUser(a), api.getUser(b)])
      } catch (e) {
        return apiErrorText(e, `没有找到用户 #${a} 或 #${b}，请检查 ID。`)
      }
      if (!ua?.id || !ub?.id) return `没有找到用户 #${a} 或 #${b}，请检查 ID。`
      return deliver(ctx, config, session, {
        kind: 'compare',
        options,
        text: compareText(ua, ub, tz),
        image: () => compareCard(ua, ub, tz),
        caption: `对比tv · ${ua.name || '#' + a} vs ${ub.name || '#' + b}`,
        buttons: [[
          btn('查询 A', `查询tv ${a}`, true),
          btn('查询 B', `查询tv ${b}`),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('运输tv [userId:string] [page:string]', '查询最近运输记录'))
    .usage('示例：运输tv 21；运输tv 21 2')
    .action(async ({ session, options }: any, userId?: string, pageArg?: string) => {
      if (!session) return
      const target = await resolveTargets(ctx, session, userId)
      if (target.error) return target.error
      if (!target.ids?.length) return
      return await deliverTargets(session, target.ids, async (id) => {
        let user: any
        try {
          user = await api.getUser(id)
        } catch (e) {
          return apiErrorText(e, `没有找到用户 #${id}。`)
        }
        const all = Array.isArray(user?.deliveries) ? user.deliveries : []
        if (!all.length) {
          return `${user.name || `用户 #${id}`} 当前没有公开的最近运输记录。`
        }
        const slice = paginate(all, pageArg, config.pageSize)
        if (slice.error) return slice.error
        const lines = [
          `运输记录 · ${user.name || `用户 #${id}`}`,
          '━━━━━━━━━━━━━━━━',
          `用户 ID：#${id}`,
          `最近运输：共 ${all.length} 条`,
          pagerText(slice.page, slice.pageCount, slice.total, '条'),
          '【最近运输】',
        ]
        slice.items.forEach((d: any, i: number) => {
          lines.push(`${String(slice.offset + i + 1).padStart(2, '0')}. ${formatDateTime(d.at, tz)} · ${d.cargo || '货物'}`)
          lines.push(`    ${d.src || '?'} → ${d.dst || '?'} · ${formatDistance(d.distance_km)} · 收入 ${formatNum(d.revenue)} · ${formatMass(d.mass_t)} · ${d.server || '—'}`)
        })
        return deliver(ctx, config, session, {
          kind: 'delivery',
          options,
          text: lines.join('\n'),
          image: () => deliveryCard(user, slice.items, slice.page, slice.pageCount, slice.total, slice.pageSize, tz),
          caption: `运输tv · ${user.name || '用户'} (#${id}) 第 ${slice.page}/${slice.pageCount} 页`,
          buttons: [[
            btn('查询tv', `查询tv ${id}`, true),
            btn('刷新', `运输tv ${id} ${slice.page}`),
            ...(slice.page < slice.pageCount ? [btn('下一页', `运输tv ${id} ${slice.page + 1}`)] : []),
            btn('菜单tv', '菜单tv'),
          ]],
        })
      })
    })

  withOutputOptions(ctx.command('封禁tv [userId:string]', '查询公开封禁记录'))
    .action(async ({ session, options }: any, userId?: string) => {
      if (!session) return
      const target = await resolveTargets(ctx, session, userId)
      if (target.error) return target.error
      if (!target.ids?.length) return
      return await deliverTargets(session, target.ids, async (id) => {
        let user: any
        try {
          user = await api.getUser(id)
        } catch (e) {
          return apiErrorText(e, `没有找到用户 #${id}。`)
        }
        return deliver(ctx, config, session, {
          kind: 'ban',
          options,
          text: banText(user, tz),
          image: () => banCard(user, tz),
          caption: `封禁tv · ${user.name || '用户'} (#${id})`,
          buttons: [[
            btn('查询tv', `查询tv ${id}`, true),
            btn('刷新', `封禁tv ${id}`),
            btn('菜单tv', '菜单tv'),
          ]],
        })
      })
    })
}
