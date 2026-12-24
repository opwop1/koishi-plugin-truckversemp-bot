import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { EventDetail, KbItem, RecruitmentDetail, VtcDetail } from '../api/types'
import {
  displayRole, formatDate, formatDateTime, formatDateTimeShort, formatDistance, formatNum,
  normalizeId, normalizePage, truncate,
} from '../util/format'
import { chunkTextByLines } from '../util/text'
import {
  eventDetailCard, kbDetailCard, kbListCard, newsDetailCard, recruitmentDetailCard,
  searchCard, serverHistoryCard, vtcMembersCard, VtcMemberRow,
} from '../render/cards'
import { deliver } from '../render/deliver'
import {
  apiErrorText, btn, imageExpected, paginate, withOutputOptions,
} from './helpers'

function pageButtons(id: number, page: number, pageCount: number, command: string, extra: any[] = []) {
  const buttons: any[] = []
  if (page > 1) buttons.push(btn('上一页', `${command} ${id} ${page - 1}`))
  if (page < pageCount) buttons.push(btn('下一页', `${command} ${id} ${page + 1}`))
  buttons.push(...extra)
  buttons.push(btn('菜单tv', '菜单tv'))
  return [buttons.slice(0, 5)]
}

function sparkline(values: number[], width = 40): string {
  if (!values.length) return ''
  const chars = '▁▂▃▄▅▆▇█'
  const step = Math.max(1, Math.floor(values.length / width))
  const sampled: number[] = []
  for (let i = 0; i < values.length; i += step) sampled.push(values[i])
  if (sampled[sampled.length - 1] !== values[values.length - 1]) sampled.push(values[values.length - 1])
  const max = Math.max(1, ...sampled)
  const min = Math.min(...sampled)
  const span = Math.max(1, max - min)
  return sampled.map((v) => chars[Math.min(chars.length - 1, Math.max(0, Math.round(((v - min) / span) * (chars.length - 1))))]).join('')
}

export function applyExtended(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('搜索tv <...keyword:string>', '搜索 TruckverseMP 注册用户与 VTC'))
    .usage('示例：搜索tv Lure；搜索tv 迟遇；搜索tv TruckverseMP')
    .action(async ({ session, options }: any, ...words: string[]) => {
      if (!session) return
      const query = words.join(' ').trim().slice(0, 50)
      if (!query) return '请提供搜索关键词，例如：搜索tv Lure'
      let result: any
      try {
        result = await api.search(query)
      } catch (e) {
        return apiErrorText(e)
      }
      const users = result.users || []
      const vtcs = result.vtcs || []
      if (!users.length && !vtcs.length) {
        return `没有找到匹配「${query}」的注册用户或 VTC。搜索接口只搜索公开用户与车队；在线玩家也可以使用「找玩家tv」。`
      }
      const lines = [
        `搜索结果 · ${query}`,
        '━━━━━━━━━━━━━━━━',
        `玩家 ${users.length} 个 · VTC ${vtcs.length} 个`,
        '【玩家】',
      ]
      if (!users.length) lines.push('没有匹配的玩家。')
      users.slice(0, 12).forEach((u: any) => lines.push(`· ${u.name || '—'} (#${u.id}) — ${displayRole(u)}${u.tag ? ` · ${u.tag}` : ''}`))
      if (users.length > 12) lines.push(`…… 共 ${users.length} 个玩家，仅显示前 12 个`)
      lines.push('【VTC 车队】')
      if (!vtcs.length) lines.push('没有匹配的 VTC。')
      vtcs.slice(0, 12).forEach((v: any) => lines.push(`· ${v.tag ? `[${v.tag}] ` : ''}${v.name || '—'} (#${v.id}) — ${v.status === 2 ? '官方 VTC' : 'VTC 车队'}`))
      if (vtcs.length > 12) lines.push(`…… 共 ${vtcs.length} 个车队，仅显示前 12 个`)
      lines.push('查询玩家用「查询tv 用户ID」，查询车队用「车队查询tv #VTCID」。')

      const actions: any[] = []
      if (users[0]) actions.push(btn(`查询 ${truncate(users[0].name || '玩家', 6)}`, `查询tv ${users[0].id}`, true))
      if (vtcs[0]) actions.push(btn(`查看 ${truncate(vtcs[0].tag || vtcs[0].name || 'VTC', 6)}`, `车队查询tv #${vtcs[0].id}`))
      if (users[1]) actions.push(btn(`查询 ${truncate(users[1].name || '玩家', 6)}`, `查询tv ${users[1].id}`))
      if (users[2]) actions.push(btn(`查询 ${truncate(users[2].name || '玩家', 6)}`, `查询tv ${users[2].id}`))
      actions.push(btn('菜单tv', '菜单tv'))
      return deliver(ctx, config, session, {
        kind: 'search',
        options,
        text: lines.join('\n'),
        image: () => searchCard(query, result, tz),
        caption: `搜索tv · ${query} · 玩家 ${users.length} · VTC ${vtcs.length}`,
        buttons: [actions.slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('新闻详情tv <newsId:string> [page:string]', '查看新闻正文'))
    .usage('示例：新闻详情tv 10；新闻详情tv 10 2')
    .action(async ({ session, options }: any, newsId: string, pageArg?: string) => {
      if (!session) return
      const id = normalizeId(newsId)
      if (!id) return '请提供有效的新闻 ID，例如：新闻详情tv 10'
      let news: any
      try {
        news = await api.getNewsOne(id)
      } catch (e) {
        return apiErrorText(e, `没有找到新闻 #${id}。`)
      }
      const body = String(news?.body || news?.summary || '')
      if (!body.trim()) return `新闻 #${id} 暂无正文内容。`
      const pages = chunkTextByLines(body, config.rulesPageChars)
      const page = normalizePage(pageArg, 1)
      if (page > pages.length) return `页码超出范围：该新闻共 ${pages.length} 页。`
      const chunk = pages[page - 1]
      const cover = imageExpected(config, options, 'newsDetail') ? await api.getImage(news.cover) : ''
      const text = [
        `新闻详情 · ${news.title || '新闻'}`,
        '━━━━━━━━━━━━━━━━',
        `新闻 #${id} · ${news.author?.name || '—'} · ${formatDateTime(news.created, tz)}`,
        `第 ${page} / ${pages.length} 页`,
        '【正文】',
        chunk,
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'newsDetail',
        options,
        text,
        image: () => newsDetailCard(news, chunk, page, pages.length, cover, tz),
        caption: `新闻详情tv · ${truncate(news.title || '新闻', 30)} · 第 ${page}/${pages.length} 页`,
        buttons: pageButtons(id, page, pages.length, '新闻详情tv', [btn('新闻tv', '新闻tv')]),
      })
    })

  withOutputOptions(ctx.command('知识库tv [...keyword:string]', '查看 / 搜索知识库'))
    .usage('示例：知识库tv；知识库tv 团队；知识库tv 申请')
    .action(async ({ session, options }: any, ...words: string[]) => {
      if (!session) return
      const query = words.join(' ').trim()
      let all: KbItem[]
      try {
        all = await api.getKbList()
      } catch (e) {
        return apiErrorText(e)
      }
      let items = all
      if (query) {
        const lower = query.toLowerCase()
        items = all.filter((item) => [item.title, item.category].filter(Boolean).join(' ').toLowerCase().includes(lower))
      }
      if (!items.length) return `知识库中没有找到匹配「${query}」的文章。发送「知识库tv」查看全部文章。`
      const groups = new Map<string, KbItem[]>()
      for (const item of items) {
        const category = item.category || '其他'
        if (!groups.has(category)) groups.set(category, [])
        groups.get(category)!.push(item)
      }
      const lines = ['TruckverseMP 知识库', '━━━━━━━━━━━━━━━━']
      lines.push(query ? `搜索「${query}」：共 ${items.length} 篇` : `共 ${items.length} 篇公开帮助文档`)
      for (const [category, entries] of groups) {
        lines.push(`【${category}】`)
        for (const item of entries) lines.push(`#${item.id} ${item.title || '—'} · ${formatDate(item.updated, tz)}`)
      }
      lines.push('使用「知识库查询tv 文章ID」查看正文，例如：知识库查询tv #22')
      const actions: any[] = []
      items.slice(0, 2).forEach((item) => actions.push(btn(`查看 #${item.id}`, `知识库查询tv #${item.id}`, actions.length === 0)))
      actions.push(btn('刷新', query ? `知识库tv ${query}` : '知识库tv'))
      actions.push(btn('菜单tv', '菜单tv'))
      return deliver(ctx, config, session, {
        kind: 'kb',
        options,
        text: lines.join('\n'),
        image: () => kbListCard(items, query, tz),
        caption: `知识库tv · ${query ? `${query} · ` : ''}${items.length} 篇`,
        buttons: [actions.slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('知识库查询tv <kbId:string> [page:string]', '查看知识库文章'))
    .usage('示例：知识库查询tv #22；知识库查询tv 22 2')
    .action(async ({ session, options }: any, kbId: string, pageArg?: string) => {
      if (!session) return
      const id = normalizeId(kbId)
      if (!id) return '请提供有效的知识库文章 ID，例如：知识库查询tv #22'
      let article: any
      try {
        article = await api.getKbOne(id)
      } catch (e) {
        return apiErrorText(e, `没有找到知识库文章 #${id}。`)
      }
      const body = String(article?.body || '')
      if (!body.trim()) return `知识库文章 #${id} 暂无正文。`
      const pages = chunkTextByLines(body, config.rulesPageChars)
      const page = normalizePage(pageArg, 1)
      if (page > pages.length) return `页码超出范围：该文章共 ${pages.length} 页。`
      const chunk = pages[page - 1]
      const text = [
        `知识库 · ${article.title || '文章'}`,
        '━━━━━━━━━━━━━━━━',
        `文章 #${id} · ${article.category || '未分类'} · 更新于 ${formatDateTime(article.updated, tz)}`,
        `第 ${page} / ${pages.length} 页`,
        '【正文】',
        chunk,
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'kbDetail',
        options,
        text,
        image: () => kbDetailCard(article, chunk, page, pages.length, tz),
        caption: `知识库查询tv · ${truncate(article.title || '文章', 30)} · 第 ${page}/${pages.length} 页`,
        buttons: pageButtons(id, page, pages.length, '知识库查询tv', [btn('知识库tv', '知识库tv')]),
      })
    })

  withOutputOptions(ctx.command('车队成员tv <vtcId:string> [page:string]', '查看 VTC 成员名单'))
    .usage('示例：车队成员tv 1；车队成员tv 1 2')
    .action(async ({ session, options }: any, vtcId: string, pageArg?: string) => {
      if (!session) return
      const id = normalizeId(vtcId)
      if (!id) return '请提供有效的 VTC ID，例如：车队成员tv 1'
      let vtc: VtcDetail
      try {
        vtc = await api.getVtcOne(id)
      } catch (e) {
        return apiErrorText(e, `没有找到 VTC 车队 #${id}。`)
      }
      const members = Array.isArray(vtc.members) ? vtc.members : []
      if (!members.length) return `${vtc.name || `VTC #${id}`} 当前没有公开成员。`
      const roleMap = new Map<number, string>()
      for (const role of vtc.roles || []) {
        if (role.id != null) roleMap.set(Number(role.id), role.name || '')
      }
      const rows: VtcMemberRow[] = members.map((member) => ({
        id: Number(member.id),
        name: member.name || '—',
        roleName: member.role_id != null ? (roleMap.get(Number(member.role_id)) || '—') : '—',
        position: displayRole(member),
        tag: member.tag || '—',
        joined: member.joined,
      }))
      const slice = paginate(rows, pageArg, config.pageSize)
      if (slice.error) return slice.error
      const lines = [
        `VTC 成员 · ${vtc.name || `VTC #${id}`}`,
        '━━━━━━━━━━━━━━━━',
        `VTC #${id} · 第 ${slice.page} / ${slice.pageCount} 页 · 共 ${rows.length} 名成员`,
        '【成员】',
      ]
      for (const row of slice.items) {
        lines.push(`· ${row.name} (#${row.id}) — ${row.roleName} · ${row.position}${row.tag && row.tag !== '—' ? ` · ${row.tag}` : ''} · 加入 ${formatDate(row.joined, tz)}`)
      }
      return deliver(ctx, config, session, {
        kind: 'vtcMembers',
        options,
        text: lines.join('\n'),
        image: () => vtcMembersCard(vtc, slice.items, slice.page, slice.pageCount, slice.total, tz),
        caption: `车队成员tv · ${truncate(vtc.name || 'VTC', 24)} · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: pageButtons(id, slice.page, slice.pageCount, '车队成员tv', [btn('车队详情', `车队查询tv #${id}`)]),
      })
    })

  withOutputOptions(ctx.command('活动详情tv <eventId:string> [page:string]', '查看活动详情'))
    .usage('示例：活动详情tv 11；活动详情tv 11 2')
    .action(async ({ session, options }: any, eventId: string, pageArg?: string) => {
      if (!session) return
      const id = normalizeId(eventId)
      if (!id) return '请提供有效的活动 ID，例如：活动详情tv 11'
      let event: EventDetail
      try {
        event = await api.getEventOne(id)
      } catch (e) {
        return apiErrorText(e, `没有找到活动 #${id}。`)
      }
      const content = [event.description, event.rules, event.dlcs].filter((v) => v && String(v).trim()).join('\n\n---\n\n') || '暂无活动说明。'
      const pages = chunkTextByLines(content, config.rulesPageChars)
      const page = normalizePage(pageArg, 1)
      if (page > pages.length) return `页码超出范围：该活动共 ${pages.length} 页说明。`
      const chunk = pages[page - 1]
      const banners: Record<number, string> = {}
      if (imageExpected(config, options, 'eventDetail')) {
        const data = await api.getImage(event.banner)
        if (data) banners[event.id] = data
      }
      const times: string[] = []
      if (event.meetup_at) times.push(`集合 ${formatDateTimeShort(event.meetup_at, tz)}`)
      if (event.start_at) times.push(`开始 ${formatDateTimeShort(event.start_at, tz)}`)
      if (event.end_at) times.push(`结束 ${formatDateTimeShort(event.end_at, tz)}`)
      const lines = [
        `活动详情 · ${event.title || '活动'}`,
        '━━━━━━━━━━━━━━━━',
        `活动 #${id}${event.cancelled ? ' · 已取消' : ''}${event.official ? ' · 官方' : ''}${event.featured ? ' · 精选' : ''}`,
        `时间：${times.join(' · ') || '待定'}`,
        `路线：${[event.depart_city, event.depart_place].filter(Boolean).join(' · ') || '待定'} → ${[event.arrive_city, event.arrive_place].filter(Boolean).join(' · ') || '待定'}${event.distance_km ? ` · ${formatDistance(event.distance_km)}` : ''}`,
        `报名：${formatNum(event.going)} 人（可能 ${formatNum(event.maybe)}）· 参与 VTC ${formatNum(event.vtcs)} · 组织者 ${event.organizer?.name || '—'}`,
        event.voice ? `语音：${event.voice}` : '',
        `说明第 ${page} / ${pages.length} 页`,
        '【活动说明】',
        chunk,
      ].filter(Boolean)
      return deliver(ctx, config, session, {
        kind: 'eventDetail',
        options,
        text: lines.join('\n'),
        image: () => eventDetailCard(event, chunk, page, pages.length, banners[event.id] || '', tz),
        caption: `活动详情tv · ${truncate(event.title || '活动', 26)} · 第 ${page}/${pages.length} 页`,
        buttons: pageButtons(id, page, pages.length, '活动详情tv', [btn('活动tv', '活动tv')]),
      })
    })

  withOutputOptions(ctx.command('招募详情tv <recruitmentId:string> [page:string]', '查看招募岗位详情'))
    .usage('示例：招募详情tv 8；招募详情tv 8 2')
    .action(async ({ session, options }: any, rawId: string, pageArg?: string) => {
      if (!session) return
      const id = normalizeId(rawId)
      if (!id) return '请提供有效的招募岗位 ID，例如：招募详情tv 8'
      let item: RecruitmentDetail
      try {
        item = await api.getRecruitmentOne(id)
      } catch (e) {
        return apiErrorText(e, `没有找到招募岗位 #${id}。`)
      }
      const content = [item.body, item.requirements ? `**任职要求**\n\n${item.requirements}` : '']
        .filter((v) => v && String(v).trim()).join('\n\n---\n\n') || '暂无招募说明。'
      const pages = chunkTextByLines(content, config.rulesPageChars)
      const page = normalizePage(pageArg, 1)
      if (page > pages.length) return `页码超出范围：该招募说明共 ${pages.length} 页。`
      const chunk = pages[page - 1]
      const reqs: string[] = []
      if (item.min_age) reqs.push(`年龄 ≥ ${item.min_age}`)
      if (item.min_days) reqs.push(`注册 ≥ ${item.min_days} 天`)
      if (item.no_active_ban) reqs.push('当前无封禁')
      if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`近期封禁 ≤ ${item.max_recent_bans}`)
      const lines = [
        `招募详情 · ${item.title || '招募岗位'}`,
        '━━━━━━━━━━━━━━━━',
        `岗位 #${id}${item.position?.name ? ` · ${item.position.name}` : ''} · ${item.open ? '开放招募' : '已关闭'}`,
        `名额：${item.slots ? item.slots : '不限'} · 截止：${item.closes_at ? formatDateTime(item.closes_at, tz) : '无截止'} · 申请人数：${formatNum(item.applicants)}`,
        reqs.length ? `基本要求：${reqs.join(' · ')}` : '',
        `说明第 ${page} / ${pages.length} 页`,
        '【招募说明】',
        chunk,
      ].filter(Boolean)
      return deliver(ctx, config, session, {
        kind: 'recruitmentDetail',
        options,
        text: lines.join('\n'),
        image: () => recruitmentDetailCard(item, chunk, page, pages.length, tz),
        caption: `招募详情tv · ${truncate(item.title || '招募岗位', 26)} · 第 ${page}/${pages.length} 页`,
        buttons: pageButtons(id, page, pages.length, '招募详情tv', [btn('招募tv', '招募tv')]),
      })
    })

  withOutputOptions(ctx.command('服务器历史tv [code:string] [hours:string]', '查看服务器在线人数历史'))
    .usage('示例：服务器历史tv；服务器历史tv TV 168；服务器历史tv 24')
    .action(async ({ session, options }: any, codeArg?: string, hoursArg?: string) => {
      if (!session) return
      let code = (codeArg || '').trim()
      let rawHours = hoursArg
      if (code && !rawHours && /^\d+$/.test(code)) {
        rawHours = code
        code = ''
      }
      let hours = 24
      if (rawHours != null && rawHours !== '') {
        if (!/^\d+$/.test(String(rawHours).trim())) return '小时数必须是 1–720 之间的整数，例如：服务器历史tv TV 168。'
        hours = Number(rawHours)
        if (hours < 1 || hours > 720) return '小时数必须在 1–720 之间，例如：服务器历史tv TV 168。'
      }
      let servers: any[]
      try {
        servers = await api.getServers()
      } catch (e) {
        return apiErrorText(e)
      }
      const list = Array.isArray(servers) ? servers : []
      if (!list.length) return '当前没有可用的服务器数据。'
      let server: any
      if (!code) {
        server = list[0]
        code = server.code
      } else {
        const lower = code.toLowerCase()
        server = list.find((s) => String(s.code || '').toLowerCase() === lower)
          || list.find((s) => String(s.code || '').toLowerCase().includes(lower) || String(s.name || '').toLowerCase().includes(lower))
        if (!server) return `没有找到服务器「${code}」。可用代码：${list.map((s) => s.code).join('、')}`
        code = server.code
      }
      let points: any[]
      try {
        points = await api.getServerHistory(code, hours)
      } catch (e) {
        return apiErrorText(e, `没有找到服务器 ${code} 的历史数据。`)
      }
      const sorted = (Array.isArray(points) ? points : []).filter((p) => p && Number.isFinite(Number(p.t))).sort((a, b) => Number(a.t) - Number(b.t))
      if (!sorted.length) return `服务器 ${code} 最近 ${hours} 小时没有历史采样数据。`
      const values = sorted.map((p) => Number(p.online) || 0)
      const max = Math.max(...values)
      const min = Math.min(...values)
      const avg = values.reduce((a, b) => a + b, 0) / values.length
      const latest = values[values.length - 1]
      const text = [
        `服务器人数历史 · ${server.name || code}`,
        '━━━━━━━━━━━━━━━━',
        `代码：${code} · 最近 ${hours} 小时 · ${sorted.length} 个采样点`,
        '【统计】',
        `最新在线：${formatNum(latest)}`,
        `峰值：${formatNum(max)} · 最低：${formatNum(min)} · 平均：${avg.toFixed(1)}`,
        `起始：${formatDateTime(sorted[0].t, tz)}`,
        `结束：${formatDateTime(sorted[sorted.length - 1].t, tz)}`,
        '【趋势】',
        sparkline(values),
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'serverHistory',
        options,
        text,
        image: () => serverHistoryCard(server, code, sorted, hours, tz),
        caption: `服务器历史tv · ${code} · 最近 ${hours} 小时 · 峰值 ${max}`,
        buttons: [[
          btn('24 小时', `服务器历史tv ${code} 24`, hours === 24),
          btn('7 天', `服务器历史tv ${code} 168`, hours === 168),
          btn('30 天', `服务器历史tv ${code} 720`, hours === 720),
          btn('刷新', `服务器历史tv ${code} ${hours}`),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })
}
