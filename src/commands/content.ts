import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { EventItem, RecruitmentItem, TeamPosition } from '../api/types'
import {
  dateKey, formatDateTime, formatDateTimeShort, formatDistance, formatNum, levelLabel, normalizePage, truncate,
} from '../util/format'
import { chunkTextByLines } from '../util/text'
import {
  announcementCard, eventListCard, newsCard, recruitmentCard, rulesCard, springCard, streamCard,
  teamDetailCard, teamOverviewCard,
} from '../render/cards'
import { deliver } from '../render/deliver'
import { apiErrorText, btn, imageExpected, linkBtn, paginate, pagerText, withOutputOptions } from './helpers'

const EVENT_CATEGORIES: Record<string, { key: string; label: string }> = {
  '全部': { key: 'all', label: '全部活动' },
  'all': { key: 'all', label: '全部活动' },
  '进行中': { key: 'active', label: '进行中' },
  'active': { key: 'active', label: '进行中' },
  '即将': { key: 'upcoming', label: '即将开始' },
  'upcoming': { key: 'upcoming', label: '即将开始' },
  '今日': { key: 'today', label: '今日活动' },
  'today': { key: 'today', label: '今日活动' },
  '精选': { key: 'featured', label: '精选活动' },
  'featured': { key: 'featured', label: '精选活动' },
  '已结束': { key: 'past', label: '已结束' },
  'past': { key: 'past', label: '已结束' },
}

function filterEvents(all: EventItem[], category: string, tz: string) {
  const now = Date.now() / 1000
  const today = dateKey(now, tz)
  const start = (event: EventItem) => Number(event.start_at) || 0
  const end = (event: EventItem) => Number(event.end_at) || 0
  let items = all
  switch (category) {
    case 'active':
      items = all.filter((e) => !e.cancelled && start(e) > 0 && start(e) <= now && (!end(e) || end(e) >= now))
      break
    case 'upcoming':
      items = all.filter((e) => !e.cancelled && start(e) > now)
      break
    case 'today':
      items = all.filter((e) => !e.cancelled && (dateKey(start(e), tz) === today || (end(e) > 0 && dateKey(end(e), tz) === today)))
      break
    case 'featured':
      items = all.filter((e) => !e.cancelled && e.featured)
      break
    case 'past':
      items = all.filter((e) => !e.cancelled && end(e) > 0 && end(e) < now)
      break
    default:
      items = all
  }
  const asc = ['active', 'upcoming', 'today', 'featured'].includes(category)
  return [...items].sort((a, b) => asc ? start(a) - start(b) : start(b) - start(a))
}

function eventText(event: EventItem, index: number, tz: string) {
  const times: string[] = []
  if (event.meetup_at) times.push(`集合 ${formatDateTimeShort(event.meetup_at, tz)}`)
  if (event.start_at) times.push(`开始 ${formatDateTimeShort(event.start_at, tz)}`)
  if (event.end_at) times.push(`结束 ${formatDateTimeShort(event.end_at, tz)}`)
  const depart = [event.depart_city, event.depart_place].filter(Boolean).join(' · ') || '待定'
  const arrive = [event.arrive_city, event.arrive_place].filter(Boolean).join(' · ') || '待定'
  const flags = [
    event.official ? '官方' : '',
    event.featured ? '精选' : '',
    event.cancelled ? '已取消' : '',
    event.kind ? event.kind : '',
  ].filter(Boolean).join(' · ')
  const lines = [
    `${String(index + 1).padStart(2, '0')}. #${event.id} ${event.title || '活动'}${flags ? ` [${flags}]` : ''}`,
    `    时间：${times.join(' · ') || '待定'}`,
    `    路线：${depart} → ${arrive}${event.distance_km ? ` · ${formatDistance(event.distance_km)}` : ''}`,
    `    报名：${formatNum(event.going)} 人（可能 ${formatNum(event.maybe)}）· VTC ${formatNum(event.vtcs)} · 组织者 ${event.organizer?.name || '—'}`,
  ]
  if (event.cancelled) lines.push('    该活动已取消。')
  return lines.join('\n')
}

function eventListText(items: EventItem[], categoryLabel: string, page: number, pageCount: number, total: number, tz: string) {
  const lines = [
    `TruckverseMP 活动 · ${categoryLabel}`,
    '━━━━━━━━━━━━━━━━',
    pagerText(page, pageCount, total, '个'),
    '【活动】',
  ]
  if (!items.length) lines.push('当前分类下暂无活动。')
  items.forEach((event, i) => lines.push(eventText(event, i, tz)))
  return lines.join('\n')
}

function announcementText(items: any[], page: number, pageCount: number, total: number, tz: string) {
  const lines = [
    '站点公告',
    '━━━━━━━━━━━━━━━━',
    pagerText(page, pageCount, total, '条'),
    '【公告】',
  ]
  if (!items.length) lines.push('暂无公告。')
  for (const a of items) {
    lines.push(`[${levelLabel(a.level)}] ${formatDateTime(a.created, tz)}`)
    lines.push(a.body || '—')
    if (a.url) lines.push(`链接：${a.url}`)
    lines.push('')
  }
  return lines.join('\n').trim()
}

function newsText(items: any[], page: number, pageCount: number, total: number, tz: string) {
  const lines = [
    '新闻动态',
    '━━━━━━━━━━━━━━━━',
    pagerText(page, pageCount, total, '条'),
    '【新闻】',
  ]
  if (!items.length) lines.push('暂无新闻。')
  for (const n of items) {
    lines.push(`${n.pinned ? '置顶 · ' : ''}#${n.id} ${n.title || '新闻'}`)
    lines.push(`  ${n.author?.name || '—'} · ${formatDateTime(n.created, tz)}`)
    lines.push(`  ${truncate(n.summary || '暂无摘要', 76)}`)
  }
  return lines.join('\n')
}

function teamOverviewText(team: any) {
  const positions: TeamPosition[] = Array.isArray(team.positions) ? team.positions : []
  const deptMap = new Map<string, { name: string; positions: TeamPosition[] }>()
  let members = 0
  for (const pos of positions) {
    members += Array.isArray(pos.members) ? pos.members.length : 0
    const key = pos.department?.key || 'other'
    if (!deptMap.has(key)) deptMap.set(key, { name: pos.department?.name || '其他部门', positions: [] })
    deptMap.get(key)!.positions.push(pos)
  }
  const lines = [
    'TruckverseMP 官方团队',
    '━━━━━━━━━━━━━━━━',
    `职位总数：${formatNum(team.total ?? positions.length)} · 团队成员：${formatNum(members)} · 招聘中职位：${formatNum(team.recruiting)}`,
    '【部门概览】',
  ]
  for (const dept of [...deptMap.values()].sort((a, b) => b.positions.length - a.positions.length)) {
    const names = dept.positions.map((p) => p.name).join('、')
    lines.push(`· ${dept.name}（${dept.positions.length} 职位）：${names}`)
  }
  lines.push('发送「团队tv 职位名 / 部门名」查看成员。')
  return lines.join('\n')
}

function teamDetailText(matches: TeamPosition[], query: string, limit = 24) {
  const lines = [
    `团队名册 · ${query}`,
    '━━━━━━━━━━━━━━━━',
    `匹配 ${matches.length} 个职位`,
    '【职位与成员】',
  ]
  let shown = 0
  for (const pos of matches) {
    lines.push(`${pos.name || '—'}${pos.department?.name ? ` · ${pos.department.name}` : ''}（${(pos.members || []).length} 人）`)
    if (pos.descr) lines.push(`  ${truncate(pos.descr, 120)}`)
    for (const member of pos.members || []) {
      if (shown >= limit) break
      shown++
      lines.push(`  · ${member.name || '—'}（#${member.id ?? '—'}）${member.title ? ` · ${member.title}` : ''}${member.tag ? ` · ${member.tag}` : ''}`)
    }
    if (shown >= limit) break
  }
  if (shown >= limit) lines.push(`已达到单次展示上限 ${limit} 人，请使用更精确的职位名查询。`)
  return lines.join('\n')
}

function recruitmentText(items: RecruitmentItem[], tz: string) {
  const lines = [
    '官方团队招募',
    '━━━━━━━━━━━━━━━━',
    `共 ${items.length} 个岗位 · 开放 ${items.filter((i) => i.open).length} 个`,
    '【岗位】',
  ]
  if (!items.length) lines.push('暂无招募岗位。')
  items.forEach((item, i) => {
    const reqs: string[] = []
    if (item.min_age) reqs.push(`年龄 ≥ ${item.min_age}`)
    if (item.min_days) reqs.push(`注册 ≥ ${item.min_days} 天`)
    if (item.no_active_ban) reqs.push('当前无封禁')
    if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`近期封禁 ≤ ${item.max_recent_bans}`)
    lines.push(`${String(i + 1).padStart(2, '0')}. #${item.id} ${item.title || '招募岗位'} [${item.open ? '开放' : '已关闭'}]${item.position?.name ? ` · ${item.position.name}` : ''}`)
    lines.push(`    名额：${item.slots ? item.slots : '不限'} · 截止：${item.closes_at ? formatDateTime(item.closes_at, tz) : '无截止'} · 申请：${formatNum(item.applicants)} 人`)
    if (reqs.length) lines.push(`    要求：${reqs.join(' · ')}`)
  })
  lines.push('申请请前往 TruckverseMP 官方网站。')
  return lines.join('\n')
}

function springText(data: any, tz: string) {
  const now = Date.now() / 1000
  const state = data.test ? '测试模式' : data.active ? '进行中' : data.ends && now > data.ends ? '已结束' : '未开始'
  const total = data.total || {}
  const lines = [
    'TruckverseMP 2027 春节特别活动 · 新春送福 · 万里归途',
    '━━━━━━━━━━━━━━━━',
    `活动状态：${state}`,
    `时间：${formatDateTime(data.starts, tz)} ~ ${formatDateTime(data.ends, tz)}`,
    `累计：${formatNum(total.trips)} 趟 · ${formatDistance(total.km)} · ${formatNum(total.drivers)} 位司机`,
    `目标里程碑：${formatNum(data.target)} · 目标等级：${formatNum(data.goal)}`,
    '【活动排行榜】',
  ]
  const board = Array.isArray(data.board) ? data.board : []
  if (!board.length) lines.push('暂无榜单数据。')
  board.forEach((row: any, i: number) => lines.push(`#${i + 1} ${row.name || '—'} — ${formatNum(row.trips)} 趟 · ${formatDistance(row.km)}`))
  lines.push('【兑换商店】')
  const shop = Array.isArray(data.shop) ? data.shop : []
  if (!shop.length) lines.push('暂无奖励。')
  for (const item of shop) {
    lines.push(`· ${item.name || item.item || '奖励'} — ${formatNum(item.cost)} 积分 · ${item.enabled ? '启用' : '未启用'}${item.remaining != null ? ` · 剩余 ${formatNum(item.remaining)}` : ' · 库存不限'}`)
  }
  return lines.join('\n')
}

export function applyContent(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('活动tv [category:string] [page:string]', '查看 TruckverseMP 活动'))
    .usage('示例：活动tv；活动tv 即将；活动tv 今日 1；活动tv 精选；活动tv 已结束')
    .action(async ({ session, options }: any, categoryArg?: string, pageArg?: string) => {
      if (!session) return
      let categoryRaw = (categoryArg || '全部').trim()
      let rawPage = pageArg
      if (/^\d+$/.test(categoryRaw) && !rawPage) {
        rawPage = categoryRaw
        categoryRaw = '全部'
      }
      const meta = EVENT_CATEGORIES[categoryRaw] || EVENT_CATEGORIES[categoryRaw.toLowerCase()]
      if (!meta) return `未知活动分类「${categoryRaw}」。可用分类：全部、进行中、即将、今日、精选、已结束。`
      let all: EventItem[]
      try {
        all = await api.getEventsAll()
      } catch (e) {
        return apiErrorText(e)
      }
      const filtered = filterEvents(all, meta.key, tz)
      if (!filtered.length) return `${meta.label}：当前没有活动。`
      const slice = paginate(filtered, rawPage, config.pageSize)
      if (slice.error) return slice.error
      const banners: Record<number, string> = {}
      if (imageExpected(config, options, 'event')) {
        await Promise.all(slice.items.slice(0, 3).map(async (event) => {
          const data = await api.getImage(event.banner)
          if (data) banners[event.id] = data
        }))
      }
      return deliver(ctx, config, session, {
        kind: 'event',
        options,
        text: eventListText(slice.items, meta.label, slice.page, slice.pageCount, slice.total, tz),
        image: () => eventListCard({
          items: slice.items,
          categoryLabel: meta.label,
          total: slice.total,
          page: slice.page,
          pageCount: slice.pageCount,
          banners,
          timeZone: tz,
        }),
        caption: `活动tv · ${meta.label} · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: [[
          ...(slice.page < slice.pageCount ? [btn('下一页', `活动tv ${categoryRaw} ${slice.page + 1}`)] : []),
          btn('即将', '活动tv 即将'),
          btn('今日', '活动tv 今日'),
          btn('精选', '活动tv 精选'),
          btn('菜单tv', '菜单tv'),
        ].slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('公告tv [page:string]', '查看站点公告'))
    .action(async ({ session, options }: any, pageArg?: string) => {
      if (!session) return
      let all: any[]
      try {
        all = await api.getAnnouncements()
      } catch (e) {
        return apiErrorText(e)
      }
      const list = (Array.isArray(all) ? [...all] : []).sort((a, b) => (Number(b.created) || 0) - (Number(a.created) || 0))
      if (!list.length) return 'TruckverseMP 当前没有站点公告。'
      const slice = paginate(list, pageArg, config.pageSize)
      if (slice.error) return slice.error
      return deliver(ctx, config, session, {
        kind: 'announcement',
        options,
        text: announcementText(slice.items, slice.page, slice.pageCount, slice.total, tz),
        image: () => announcementCard(slice.items, slice.page, slice.pageCount, slice.total, tz),
        caption: `公告tv · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: [[
          ...(slice.page < slice.pageCount ? [btn('下一页', `公告tv ${slice.page + 1}`)] : []),
          btn('新闻tv', '新闻tv'),
          btn('刷新', `公告tv ${slice.page}`),
          btn('菜单tv', '菜单tv'),
        ].slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('新闻tv [page:string]', '查看新闻摘要'))
    .action(async ({ session, options }: any, pageArg?: string) => {
      if (!session) return
      let all: any[]
      try {
        all = await api.getNewsAll()
      } catch (e) {
        return apiErrorText(e)
      }
      const list = (Array.isArray(all) ? [...all] : []).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (Number(b.created) || 0) - (Number(a.created) || 0))
      if (!list.length) return 'TruckverseMP 当前没有新闻文章。'
      const slice = paginate(list, pageArg, config.pageSize)
      if (slice.error) return slice.error
      const covers: Record<number, string> = {}
      if (imageExpected(config, options, 'news')) {
        await Promise.all(slice.items.slice(0, 3).map(async (n) => {
          const data = await api.getImage(n.cover)
          if (data) covers[n.id] = data
        }))
      }
      return deliver(ctx, config, session, {
        kind: 'news',
        options,
        text: newsText(slice.items, slice.page, slice.pageCount, slice.total, tz),
        image: () => newsCard({
          items: slice.items,
          total: slice.total,
          page: slice.page,
          pageCount: slice.pageCount,
          covers,
          timeZone: tz,
        }),
        caption: `新闻tv · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: [[
          ...(slice.page < slice.pageCount ? [btn('下一页', `新闻tv ${slice.page + 1}`)] : []),
          btn('公告tv', '公告tv'),
          btn('刷新', `新闻tv ${slice.page}`),
          btn('菜单tv', '菜单tv'),
        ].slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('规则tv [page:string]', '查看 TruckverseMP 规则'))
    .action(async ({ session, options }: any, pageArg?: string) => {
      if (!session) return
      let rules: any
      try {
        rules = await api.getRules()
      } catch (e) {
        return apiErrorText(e)
      }
      const body = String(rules?.body || '')
      if (!body.trim()) return 'TruckverseMP 规则页面暂无正文。'
      const pages = chunkTextByLines(body, config.rulesPageChars)
      const page = normalizePage(pageArg, 1)
      if (page > pages.length) return `页码超出范围：规则共 ${pages.length} 页。`
      const chunk = pages[page - 1]
      const text = [
        'TruckverseMP 规则',
        '━━━━━━━━━━━━━━━━',
        `第 ${page} / ${pages.length} 页${rules.updated ? ` · 更新于 ${formatDateTime(rules.updated, tz)}` : ''}`,
        '【正文】',
        chunk,
        '━━━━━━━━━━━━━━━━',
        '发送「规则tv 页码」翻页。',
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'rules',
        options,
        text,
        image: () => rulesCard(chunk, page, pages.length, tz),
        caption: `规则tv · 第 ${page}/${pages.length} 页`,
        buttons: [[
          ...(page > 1 ? [btn('上一页', `规则tv ${page - 1}`)] : []),
          ...(page < pages.length ? [btn('下一页', `规则tv ${page + 1}`)] : []),
          btn('刷新', `规则tv ${page}`),
          btn('菜单tv', '菜单tv'),
        ].slice(0, 4)],
      })
    })

  withOutputOptions(ctx.command('团队tv [...query:string]', '查看官方团队架构与成员'))
    .usage('示例：团队tv；团队tv 社区管理员；团队tv 项目管理')
    .action(async ({ session, options }: any, ...words: string[]) => {
      if (!session) return
      let team: any
      try {
        team = await api.getTeam()
      } catch (e) {
        return apiErrorText(e)
      }
      const query = words.join(' ').trim()
      if (!query) {
        return deliver(ctx, config, session, {
          kind: 'team',
          options,
          text: teamOverviewText(team),
          image: () => teamOverviewCard(team, tz),
          caption: '团队tv · TruckverseMP 官方团队概览',
          buttons: [[btn('招募tv', '招募tv', true), btn('刷新', '团队tv'), btn('菜单tv', '菜单tv')]],
        })
      }
      const lower = query.toLowerCase()
      const compact = lower.replace(/\s+/g, '')
      const positions: TeamPosition[] = Array.isArray(team.positions) ? team.positions : []
      const matches = positions.filter((pos) => {
        const hay = [pos.name, pos.name_en, pos.key, pos.department?.name, pos.department?.name_en, pos.department?.key]
          .filter(Boolean).join(' ').toLowerCase()
        return hay.includes(lower) || hay.replace(/\s+/g, '').includes(compact)
      })
      if (!matches.length) {
        const names = positions.slice(0, 12).map((p) => p.name).join('、')
        return `没有找到匹配「${query}」的职位或部门。可尝试：${names} 等。`
      }
      const shownMatches = matches.slice(0, 8)
      return deliver(ctx, config, session, {
        kind: 'team',
        options,
        text: teamDetailText(shownMatches, query, 24),
        image: () => teamDetailCard(shownMatches, query, tz, 24),
        caption: `团队tv · ${query} · 匹配 ${matches.length} 个职位`,
        buttons: [[
          btn('团队概览', '团队tv', true),
          btn('招募tv', '招募tv'),
          btn('刷新', `团队tv ${query}`),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('招募tv', '查看官方团队招募岗位'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      let data: any
      try {
        data = await api.getRecruitment()
      } catch (e) {
        return apiErrorText(e)
      }
      const items = (Array.isArray(data?.items) ? [...data.items] : []).sort((a, b) => {
        return Number(!!b.open) - Number(!!a.open) || (Number(a.sort) || 0) - (Number(b.sort) || 0) || Number(a.id) - Number(b.id)
      })
      if (!items.length) return 'TruckverseMP 当前没有公开招募岗位。'
      return deliver(ctx, config, session, {
        kind: 'recruitment',
        options,
        text: recruitmentText(items, tz),
        image: () => recruitmentCard(items, tz),
        caption: `招募tv · ${items.length} 个岗位 · ${items.filter((i: any) => i.open).length} 个开放`,
        buttons: [[btn('团队tv', '团队tv', true), btn('刷新', '招募tv'), btn('菜单tv', '菜单tv')]],
      })
    })

  withOutputOptions(ctx.command('主播tv', '查看推荐主播与视频账号'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      let data: any
      try {
        data = await api.getStreams()
      } catch (e) {
        return apiErrorText(e)
      }
      const items = Array.isArray(data?.items) ? data.items : []
      if (!items.length) return 'TruckverseMP 当前没有公开推荐账号。'
      const lines = ['推荐主播与视频账号', '━━━━━━━━━━━━━━━━', `共 ${items.length} 个公开推荐`, '【账号】']
      items.forEach((item: any, i: number) => {
        lines.push(`${String(i + 1).padStart(2, '0')}. ${item.name || '—'}`)
        lines.push(`    ${item.url || '未提供链接'}`)
      })
      const buttons: any[] = []
      for (const item of items.slice(0, 3)) {
        if (item.url && /^https?:\/\//i.test(item.url)) buttons.push(linkBtn(`打开 ${truncate(item.name || '账号', 8)}`, item.url))
      }
      buttons.push(btn('刷新', '主播tv'), btn('菜单tv', '菜单tv'))
      return deliver(ctx, config, session, {
        kind: 'stream',
        options,
        text: lines.join('\n'),
        image: () => streamCard(items, tz),
        caption: `主播tv · ${items.length} 个推荐账号`,
        buttons: [buttons.slice(0, 5)],
      })
    })

  withOutputOptions(ctx.command('新春tv', '查看 2027 春节特别活动'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      let data: any
      try {
        data = await api.getSpring()
      } catch (e) {
        return apiErrorText(e)
      }
      return deliver(ctx, config, session, {
        kind: 'spring',
        options,
        text: springText(data, tz),
        image: () => springCard(data, tz),
        caption: '新春tv · TruckverseMP 2027 春节特别活动',
        buttons: [[
          btn('刷新', '新春tv', true),
          btn('玩家总榜', '排行tv 玩家 总榜'),
          btn('活动tv', '活动tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })
}
