import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { VtcItem } from '../api/types'
import { formatDate, formatDateTime, formatNum, normalizeId, statusLabel } from '../util/format'
import { vtcDetailCard, vtcListCard } from '../render/cards'
import { deliver } from '../render/deliver'
import { apiErrorText, btn, imageExpected, paginate, pagerText, withOutputOptions } from './helpers'

function vtcText(vtc: VtcItem, tz: string) {
  const detail: any = vtc
  const memberCount = Array.isArray(vtc.members) ? vtc.members.length : vtc.members
  const lines = [
    `VTC 车队档案 · ${vtc.name || '—'}`,
    '━━━━━━━━━━━━━━━━',
    `VTC ID：#${vtc.id}`,
    `标签：${vtc.tag || '—'}`,
    `状态：${statusLabel(vtc.status)}`,
    `招募：${vtc.recruiting ? '招募中' : '未招募'}`,
    `成员数：${formatNum(memberCount)}`,
    `创建时间：${formatDateTime(vtc.created, tz)}`,
    `语言：${vtc.language || '—'}`,
    `口号：${vtc.slogan || '—'}`,
  ]
  if (detail.about) lines.push(`简介：${detail.about}`)
  if (detail.owner?.name) lines.push(`负责人：${detail.owner.name}`)
  if (detail.website) lines.push(`官网：${detail.website}`)
  if (detail.requirements) lines.push(`加入要求：${detail.requirements}`)
  if (detail.stats) lines.push(`累计运输：${Number(detail.stats.deliveries || 0)} 次 · ${detail.stats.distance_km || 0} km · 本月 ${detail.stats.month_km || 0} km`)
  const top = Array.isArray(detail.top_drivers) ? detail.top_drivers.slice(0, 3) : []
  if (top.length) {
    lines.push('【里程榜前列】')
    top.forEach((driver: any, i: number) => lines.push(`#${i + 1} ${driver.name || '—'} (#${driver.id}) — ${driver.n || 0} 次 · ${driver.km || 0} km`))
  }
  lines.push(`成员名单请发送「车队成员tv ${vtc.id}」查看。`)
  return lines.join('\n')
}

function vtcListText(items: VtcItem[], page: number, pageCount: number, total: number, note: string, tz: string) {
  const lines = [
    'VTC 车队列表',
    '━━━━━━━━━━━━━━━━',
    `${note} · ${pagerText(page, pageCount, total, '个')}`,
    '【车队】',
  ]
  for (const vtc of items) {
    lines.push(`#${vtc.id} ${vtc.tag ? `[${vtc.tag}] ` : ''}${vtc.name || '—'} — ${formatNum(vtc.members)} 人 · ${statusLabel(vtc.status)} · ${vtc.recruiting ? '招募中' : '未招募'}`)
    if (vtc.slogan) lines.push(`  口号：${vtc.slogan}`)
    if (vtc.created) lines.push(`  创建：${formatDate(vtc.created, tz)}`)
  }
  lines.push('使用「车队查询tv #ID」查看详情。')
  return lines.join('\n')
}

export function applyVtc(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('车队tv [page:string]', '查看 VTC 车队列表'))
    .option('recruiting', '-r, --recruiting 只显示招募中的车队')
    .option('official', '-o, --official 只显示官方团队')
    .usage('示例：车队tv；车队tv 2；车队tv -r；车队tv -o')
    .action(async ({ session, options }: any, pageArg?: string) => {
      if (!session) return
      let all: VtcItem[]
      try {
        all = await api.getVtcAll()
      } catch (e) {
        return apiErrorText(e)
      }
      let filtered = all
      const notes: string[] = []
      if (options.recruiting) {
        filtered = filtered.filter((v) => v.recruiting)
        notes.push('招募中')
      }
      if (options.official) {
        filtered = filtered.filter((v) => v.status === 2)
        notes.push('官方团队')
      }
      const note = notes.length ? notes.join(' · ') : '全部车队'
      if (!filtered.length) return `当前没有符合条件的车队（${note}）。`
      const slice = paginate(filtered, pageArg, config.pageSize)
      if (slice.error) return slice.error
      return deliver(ctx, config, session, {
        kind: 'vtc',
        options,
        text: vtcListText(slice.items, slice.page, slice.pageCount, slice.total, note, tz),
        image: () => vtcListCard({
          items: slice.items,
          total: slice.total,
          page: slice.page,
          pageCount: slice.pageCount,
          filterNote: `筛选：${note}`,
          timeZone: tz,
        }),
        caption: `车队tv · ${note} · 第 ${slice.page}/${slice.pageCount} 页`,
        buttons: [[
          btn('全部车队', '车队tv'),
          btn('招募中', '车队tv -r'),
          btn('官方团队', '车队tv -o'),
          btn('刷新', `车队tv ${slice.page}${options.recruiting ? ' -r' : ''}${options.official ? ' -o' : ''}`),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('车队查询tv <...keyword:string>', '按 ID / 名称 / 标签查询 VTC'))
    .usage('示例：车队查询tv #1；车队查询tv TruckverseMP；车队查询tv TVMP')
    .action(async ({ session, options }: any, ...keywords: string[]) => {
      if (!session) return
      const query = keywords.join(' ').trim()
      if (!query) return '请提供 VTC ID 或关键词，例如：车队查询tv #1 或 车队查询tv TVMP'
      let all: VtcItem[]
      try {
        all = await api.getVtcAll()
      } catch (e) {
        return apiErrorText(e)
      }
      let matches: VtcItem[]
      if (/^#?\d+$/.test(query)) {
        const id = normalizeId(query)
        const exact = all.find((v) => Number(v.id) === id)
        if (exact) matches = [exact]
        else {
          const lower = query.toLowerCase()
          matches = all.filter((v) => String(v.tag || '').toLowerCase().includes(lower) || String(v.name || '').toLowerCase().includes(lower))
        }
      } else {
        const lower = query.toLowerCase()
        matches = all.filter((v) => String(v.tag || '').toLowerCase().includes(lower) || String(v.name || '').toLowerCase().includes(lower))
      }
      if (!matches.length) return `没有找到匹配「${query}」的 VTC 车队。可发送「车队tv」查看全部车队。`

      if (matches.length > 1) {
        const pageSize = config.pageSize
        const items = matches.slice(0, pageSize)
        const pageCount = Math.max(1, Math.ceil(matches.length / pageSize))
        const textLines = [
          `VTC 搜索 · ${query}`,
          '━━━━━━━━━━━━━━━━',
          `匹配 ${matches.length} 个车队${matches.length > items.length ? `，仅显示前 ${items.length} 个` : ''}`,
          '【匹配结果】',
          ...items.map((v) => `#${v.id} ${v.tag ? `[${v.tag}] ` : ''}${v.name || '—'} — ${formatNum(v.members)} 人 · ${v.recruiting ? '招募中' : '未招募'}`),
          '找到目标后使用「车队查询tv #ID」查看详情。',
        ]
        return deliver(ctx, config, session, {
          kind: 'vtcQuery',
          options,
          text: textLines.join('\n'),
          image: () => vtcListCard({
            items,
            total: matches.length,
            page: 1,
            pageCount,
            filterNote: `搜索：${query} · 只显示前 ${items.length} 个`,
            timeZone: tz,
          }),
          caption: `车队查询tv · ${query} · 匹配 ${matches.length} 个`,
          buttons: [[btn('全部车队', '车队tv', true), btn('菜单tv', '菜单tv')]],
        })
      }

      let vtc: any = matches[0]
      try {
        const detail = await api.getVtcOne(vtc.id)
        if (detail?.id) vtc = { ...vtc, ...detail }
      } catch {}
      const [logo, cover] = imageExpected(config, options, 'vtcQuery')
        ? await Promise.all([api.getImage(vtc.logo), api.getImage(vtc.cover)])
        : ['', '']
      return deliver(ctx, config, session, {
        kind: 'vtcQuery',
        options,
        text: vtcText(vtc, tz),
        image: () => vtcDetailCard(vtc, logo, cover, tz),
        caption: `车队查询tv · ${vtc.name || 'VTC'} (#${vtc.id})`,
        buttons: [[
          btn('全部车队', '车队tv', true),
          btn('招募tv', '招募tv'),
          btn('刷新', `车队查询tv #${vtc.id}`),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })
}
