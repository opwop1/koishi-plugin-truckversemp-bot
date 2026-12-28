import {
  Announcement, EventDetail, EventItem, HistoryPoint, KbItem, NewsDetail, NewsItem,
  RankingItem, RecruitmentDetail, RecruitmentItem, SearchResult, Server, SpringResponse,
  Stats, StreamItem, TeamPosition, TeamResponse, UserProfile, VersionInfo, VtcDetail, VtcItem,
  MileagePlayer, MileageRankingItem,
} from '../api/types'
import {
  displayHonor, displayRole,
  formatBanValue, formatDate, formatDateTime, formatDateTimeShort, formatDistance,
  formatDuration, formatMass, formatNum, levelLabel, statusLabel, truncate,
  formatMeters,
} from '../util/format'
import { escapeHtml as esc, markdownToSafeHtml } from '../util/text'
import type { NearestCity, PositionMapView, TrackMapView } from '../util/mapTiles'
import {
  emptyHtml, kvHtml, meterHtml, metricsHtml, pillHtml, pillsHtml, renderSheet, sectionHtml,
} from './html'

export interface MenuSection {
  title: string
  items: Array<[string, string]>
}

export function menuCard(sections: MenuSection[], timeZone: string): string {
  const groups = sections.map((section) => {
    const rows = section.items.map(([cmd, desc]) => `<div class="menu-row"><span class="cmd">${esc(cmd)}</span><span class="desc">${esc(desc)}</span></div>`).join('')
    return `<div class="menu-group"><div class="menu-title">${esc(section.title)}</div>${rows}</div>`
  }).join('')
  const body = `<p class="lede">TruckverseMP 公共信息查询。所有指令以 <b>tv</b> 结尾；省略 ID 时使用当前绑定的用户。指令后加 <b>-i</b> 输出图片、<b>-t</b> 输出文字。</p>
  <div class="menu-grid">${groups}</div>
  <div class="notice">首次使用请发送「绑定tv 用户ID」。</div>`
  return renderSheet({
    eyebrow: 'FIELD MANUAL',
    title: '查询手册',
    subtitle: 'TruckverseMP 查询指令菜单',
    stamp: 'QUERY ONLY',
    stampTone: 'warn',
    record: 'MENU',
    body,
    timeZone,
  })
}

export interface BindingListEntry {
  tvUserId: number
  tvUserName?: string
  isDefault?: boolean
}

function bindingListHtml(rows: BindingListEntry[]): string {
  return rows.map((row, i) => `<div class="list-row"><div class="main"><span class="strong">${row.isDefault ? '★ ' : ''}${i + 1}. ${esc(row.tvUserName || '未知')}</span> <span class="mono muted">#${esc(row.tvUserId)}</span></div><div class="side">${row.isDefault ? '默认绑定' : '绑定'}</div></div>`).join('')
}

export function bindCard(
  user: UserProfile,
  boundId: number,
  state: 'linked' | 'updated' | 'current',
  timeZone: string,
  bindings: BindingListEntry[] = [],
): string {
  const totals = user.totals || {}
  const vtc = user.vtc
  const body = `
  ${metricsHtml([
    { value: `#${boundId}`, label: '绑定用户 ID' },
    { value: formatNum(totals.deliveries), label: '累计运输' },
    { value: formatDistance(totals.distance_km), label: '累计里程' },
    { value: vtc?.tag || vtc?.name || '未加入', label: 'VTC' },
  ])}
  ${sectionHtml('账号资料', `<div class="grid2">${kvHtml([
    { label: '昵称', value: user.name || '—' },
    { label: '身份', value: displayRole(user) },
    { label: '注册时间', value: formatDate(user.created, timeZone) },
    { label: 'Steam', value: user.steam_hidden ? '未公开' : (user.steam_name || '—') },
    { label: '荣誉会员', value: displayHonor(user)?.name || '无' },
  ])}</div>`)}
  ${bindings.length ? sectionHtml('我的绑定', bindingListHtml(bindings), `当前共 ${bindings.length} 个绑定 · ★ 为默认`) : ''}
  <div class="notice ${state !== 'current' ? 'ok' : ''}">${state === 'updated' ? '已更新绑定。' : state === 'linked' ? '绑定成功。' : '这是当前绑定的账号。'}之后可直接发送「查询tv」「定位tv」等指令，无需重复输入 ID；多个绑定时会询问查哪个。</div>
  `
  return renderSheet({
    eyebrow: 'ACCOUNT LINK',
    title: user.name || `用户 #${boundId}`,
    subtitle: `TruckverseMP 用户 #${boundId}${bindings.length ? ` · 当前共 ${bindings.length} 个绑定` : ''}`,
    stamp: state === 'updated' ? 'UPDATED' : state === 'current' ? 'BOUND' : 'LINKED',
    stampTone: 'ok',
    record: `LINK ${boundId}`,
    body,
    timeZone,
  })
}

export function bindingListCard(rows: BindingListEntry[], timeZone: string): string {
  const total = rows.length
  const defaultRow = rows.find((row) => row.isDefault) || rows[0]
  const body = `
  ${metricsHtml([
    { value: String(total), label: '绑定总数' },
    { value: defaultRow ? `#${defaultRow.tvUserId}` : '—', label: '默认绑定 ID' },
    { value: defaultRow?.tvUserName || '—', label: '默认绑定昵称' },
    { value: '★', label: '默认标记' },
  ])}
  ${sectionHtml('绑定列表', bindingListHtml(rows), `共 ${total} 个 · ★ 为默认绑定`)}
  <div class="notice">「设为默认tv 序号」切换默认绑定；「解绑tv 序号」删除绑定，「解绑tv all」删除全部。<br>查询时回复序号可多选（如 1,3），回复 all 最多查询前 5 个绑定。</div>
  `
  return renderSheet({
    eyebrow: 'ACCOUNT LINKS',
    title: '我的绑定',
    subtitle: `TruckverseMP 绑定列表 · 共 ${total} 个`,
    stamp: `${total} BOUND`,
    stampTone: 'ok',
    record: 'LINKS',
    body,
    timeZone,
  })
}

export function playerCard(user: UserProfile, timeZone: string, avatar?: string, badgeIcons: string[] = []): string {
  const totals = user.totals || {}
  const online = user.online
  const avatarHtml = avatar
    ? `<img class="avatar" src="${esc(avatar)}" alt="">`
    : `<div class="avatar ph">${esc((user.name || '?').slice(0, 1))}</div>`
  const pills: Array<{ text: string; tone?: string }> = []
  if (user.position?.name) pills.push({ text: user.position.name, tone: 'warn' })
  else pills.push({ text: displayRole(user), tone: 'muted' })
  if (user.tag) pills.push({ text: user.tag, tone: 'solid' })
  const honor = displayHonor(user)
  if (honor?.name) pills.push({ text: honor.name, tone: 'ok' })
  if (user.banned) pills.push({ text: '封禁中', tone: 'danger' })
  if (online) pills.push({ text: `在线 ${online.code || ''}`.trim(), tone: 'ok' })
  else pills.push({ text: '离线', tone: 'muted' })
  const steam = user.steam_hidden
    ? '未公开'
    : [user.steam_name, user.steam_id].filter(Boolean).join(' · ') || '—'
  const vtcText = user.vtc
    ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ''}${user.vtc.name}${user.vtc.role ? ` · ${user.vtc.role}` : ''}`
    : '未加入'
  const deliveries = Array.isArray(user.deliveries) ? user.deliveries.slice(0, 3) : []
  const deliveryRows = deliveries.length
    ? deliveries.map((d) => `<div class="list-row"><div class="main"><span class="strong">${esc(d.cargo || '货物')}</span><span class="muted"> · ${esc(d.src || '?')} → ${esc(d.dst || '?')}</span></div><div class="side">${esc(formatDistance(d.distance_km))}<br>${esc(formatDateTimeShort(d.at, timeZone))}</div></div>`).join('')
    : emptyHtml('暂无运输记录')
  const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : []
  const badgeHtml = badges.length
    ? `<div class="badge-list">${badges.map((b, i) => {
      const icon = badgeIcons[i]
      return `<span class="badge-chip">${icon ? `<img class="badge-icon" src="${esc(icon)}" alt="">` : '<span class="badge-fallback"></span>'}${esc(b.name || b.name_en || '徽章')}</span>`
    }).join('')}</div>`
    : emptyHtml('暂无徽章')
  const stamp = user.banned ? 'BANNED' : online ? `ONLINE ${online.code || ''}`.trim() : 'OFFLINE'
  const stampTone = user.banned ? 'danger' : online ? 'ok' : 'muted'
  const banNotice = user.banned
    ? `<div class="notice danger">该用户当前处于封禁状态${user.bans_public === false ? '（封禁详情未公开）' : '，可发送「封禁tv ' + user.id + '」查看公开记录'}。</div>`
    : ''
  const body = `
  <div class="profile-head">${avatarHtml}<div style="min-width:0"><div class="profile-name">${esc(user.name || `用户 #${user.id}`)}</div><div class="profile-sub">用户 ID #${esc(user.id)}${user.country ? ` · ${esc(user.country)}` : ''}${user.languages ? ` · ${esc(user.languages)}` : ''}</div><div style="margin-top:8px">${pillsHtml(pills)}</div></div></div>
  ${banNotice}
  ${metricsHtml([
    { value: formatNum(totals.deliveries), label: '累计运输' },
    { value: formatDistance(totals.distance_km), label: '累计里程' },
    { value: formatNum(totals.revenue), label: '累计收入' },
    { value: formatMass(totals.mass_t), label: '累计吨位' },
  ])}
  ${sectionHtml('基本档案', `<div class="grid2">${kvHtml([
    { label: '用户 ID', value: `#${user.id}`, mono: true },
    { label: '身份', value: displayRole(user) },
    { label: 'VTC', value: vtcText },
    { label: '注册时间', value: formatDateTime(user.created, timeZone) },
    { label: '最近在线', value: formatDateTime(user.last_seen, timeZone) },
    { label: 'Steam', value: steam },
    { label: '在线状态', value: online ? '在线' : '离线' },
    ...(online ? [{ label: '在线服务器', value: `${online.name || '—'}${online.code ? ` (${online.code})` : ''}` }] : []),
    { label: '荣誉会员', value: displayHonor(user)?.name || '无' },
    { label: '封禁状态', value: user.banned ? '封禁中' : '正常' },
  ])}</div>`)}
  ${sectionHtml('最近运输', deliveryRows, deliveries.length ? `显示最近 ${deliveries.length} 条` : '')}
  ${sectionHtml('徽章', badgeHtml, badges.length ? `显示前 ${badges.length} 枚` : '')}
  `
  return renderSheet({
    eyebrow: 'PLAYER DOSSIER',
    title: user.name || `用户 #${user.id}`,
    subtitle: `TruckverseMP 玩家档案 · ID #${user.id}`,
    stamp,
    stampTone,
    record: `PLAYER ${user.id}`,
    body,
    timeZone,
  })
}

export interface PositionView {
  id: number
  name: string
  online: boolean
  serverCode?: string
  serverName?: string
  speed?: number
  heading?: number
  x?: number
  z?: number
  snapshot?: number
  lastSeen?: number
  map?: PositionMapView | null
  mapUnavailable?: boolean
  city?: NearestCity | null
}

export function positionCard(view: PositionView, timeZone: string): string {
  if (!view.online) {
    const body = `<div class="notice">当前地图快照中没有找到该玩家，可能不在线。${view.lastSeen ? `最近在线：${esc(formatDateTime(view.lastSeen, timeZone))}` : ''}</div>
    ${sectionHtml('玩家', `<div class="grid2">${kvHtml([
      { label: '用户 ID', value: `#${view.id}`, mono: true },
      { label: '昵称', value: view.name || '—' },
    ])}</div>`)}`
    return renderSheet({
      eyebrow: 'TELEMETRY TICKET',
      title: view.name || `用户 #${view.id}`,
      subtitle: '实时位置 · 未在线',
      stamp: 'OFFLINE',
      stampTone: 'muted',
      record: `POS ${view.id}`,
      body,
      timeZone,
    })
  }
  const mapView = view.map
  const mapHtml = mapView && mapView.tiles?.length
    ? `<div class="map-panel">
      ${mapView.tiles.map((tile) => `<img class="map-tile" src="${esc(tile.src)}" style="left:${tile.left.toFixed(1)}px;top:${tile.top.toFixed(1)}px;width:${tile.size}px;height:${tile.size}px" alt="">`).join('')}
      <div class="map-overlay">GPS · ZOOM ${esc(mapView.zoom)}${view.city ? ` · ${esc(view.city.name)}` : ''}</div>
      <div class="map-marker" style="left:${mapView.markerX.toFixed(1)}px;top:${mapView.markerY.toFixed(1)}px">
        <svg class="map-arrow" viewBox="0 0 40 40" style="transform:rotate(${mapView.rotation.toFixed(1)}deg)" aria-label="行驶方向">
          <path d="M20 1 L37 36 L20 29 L3 36 Z" fill="#F5EFE3" stroke="#252B30" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M20 8 L31 30 L20 25.5 L9 30 Z" fill="#C46A1B"/>
        </svg>
        <span class="map-dot"></span>
      </div>
    </div>`
    : view.mapUnavailable
      ? `<div class="notice">地图暂不可用，仅显示定位信息。</div>`
      : ''
  const body = `
  ${mapHtml}
  ${metricsHtml([
    { value: `${formatNum(view.speed, 0)} km/h`, label: '当前速度' },
    {
      value: view.city?.name || '—',
      label: view.city ? (view.city.near ? '附近城市' : '最近城市') : '附近城市',
      note: view.city && view.city.km >= 1 ? `直线约 ${Math.round(view.city.km)} km` : '',
    },
    { value: view.serverCode || '—', label: '服务器代码' },
    { value: `#${view.id}`, label: '用户 ID' },
  ], 4)}
  ${sectionHtml('所在服务器', `<div class="grid2">${kvHtml([
    { label: '服务器', value: view.serverName || '—' },
    { label: '服务器代码', value: view.serverCode || '—' },
    { label: '快照时间', value: formatDateTime(view.snapshot, timeZone) },
    { label: '玩家', value: `${view.name || '—'}（#${view.id}）` },
  ])}</div>`)}
  `
  return renderSheet({
    eyebrow: 'TELEMETRY TICKET',
    title: view.name || `用户 #${view.id}`,
    subtitle: `${view.serverName || '服务器'}${view.serverCode ? ` · ${view.serverCode}` : ''}`,
    stamp: `ONLINE ${view.serverCode || ''}`.trim(),
    stampTone: 'ok',
    record: `POS ${view.id}`,
    body,
    timeZone,
  })
}

export interface PlayerTableRow {
  id: number
  name: string
  server: string
  speed?: number
}

export function playerTableCard(opts: {
  title: string
  subtitle: string
  rows: PlayerTableRow[]
  total: number
  page: number
  pageCount: number
  stamp?: string
  snapshot?: number
  timeZone: string
  emptyText?: string
}): string {
  const rows = opts.rows.length
    ? `<table><colgroup><col style="width:34%"><col style="width:17%"><col style="width:27%"><col style="width:22%"></colgroup><thead><tr><th>玩家</th><th>账号 ID</th><th>服务器</th><th>速度</th></tr></thead><tbody>${opts.rows.map((r) => `<tr><td><span class="strong">${esc(r.name || '—')}</span></td><td class="mono">#${esc(r.id)}</td><td>${esc(r.server)}</td><td class="mono">${r.speed != null ? esc(formatNum(r.speed, 0)) + ' km/h' : '—'}</td></tr>`).join('')}</tbody></table>`
    : emptyHtml(opts.emptyText || '暂无匹配的在线玩家')
  const body = `<p class="lede">按服务器与玩家名称排序；账号 ID 可用于「查询tv」。</p>
  ${sectionHtml('在线玩家', rows, opts.total ? `第 ${opts.page} / ${opts.pageCount} 页 · 共 ${opts.total} 人` : '')}
  ${opts.snapshot ? `<div class="notice">地图快照时间：${esc(formatDateTime(opts.snapshot, opts.timeZone))}，位置可能略有延迟。</div>` : ''}`
  return renderSheet({
    eyebrow: 'LIVE PLAYER BOARD',
    title: opts.title,
    subtitle: opts.subtitle,
    stamp: opts.stamp || `${opts.total} ONLINE`,
    stampTone: 'ok',
    record: `ONLINE ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone,
  })
}

function flagsHtml(server: Server): string {
  const pills: Array<{ text: string; tone?: string }> = []
  if (server.collisions) pills.push({ text: '碰撞开启', tone: 'danger' })
  else pills.push({ text: '无碰撞', tone: 'ok' })
  pills.push({ text: server.speed_limit ? `限速 ${server.speed_limit}` : '不限速', tone: 'muted' })
  if (server.speed_limit_city) pills.push({ text: `城市限速 ${server.speed_limit_city}`, tone: 'muted' })
  if (server.afk_kick) pills.push({ text: '挂机踢出', tone: 'warn' })
  if (server.cars_for_players) pills.push({ text: '可用小车', tone: 'muted' })
  if (server.police_for_players) pills.push({ text: '可当警察', tone: 'muted' })
  if (server.promods) pills.push({ text: 'ProMods', tone: 'ok' })
  if (server.event) pills.push({ text: '活动服务器', tone: 'warn' })
  return pillsHtml(pills)
}

export function serverCard(servers: Server[], query: string, timeZone: string): string {
  if (!servers.length) {
    return renderSheet({
      eyebrow: 'SERVER STATUS',
      title: '服务器状态',
      subtitle: query ? `未找到匹配「${query}」的服务器` : '暂无服务器数据',
      stamp: 'NO DATA',
      stampTone: 'muted',
      body: emptyHtml('暂无服务器数据'),
      timeZone,
    })
  }
  const tickets = servers.map((server) => {
    const pct = server.max_players > 0 ? (server.players / server.max_players) * 100 : 0
    const tone = pct >= 95 ? 'full' : pct >= 75 ? 'warn' : ''
    return `<div class="ticket">
      <div class="ticket-head"><div><div class="ticket-title">${esc(server.name || server.code || '服务器')}</div><div class="ticket-sub">${esc(server.code || '—')} · ${esc(server.region || '未知地区')} · ${esc(server.game || 'ets2')}</div></div><div>${pillHtml(server.online ? '在线' : '离线', server.online ? 'ok' : 'danger')}${server.event ? pillHtml('EVENT', 'warn') : ''}</div></div>
      ${server.desc ? `<p class="lede" style="margin-top:8px">${esc(server.desc)}</p>` : ''}
      <div class="ticket-meta"><span>人数 <b>${esc(formatNum(server.players))} / ${esc(formatNum(server.max_players))}</b></span><span>排队 <b>${esc(formatNum(server.queue))}</b></span><span>峰值 <b>${esc(formatNum(server.peak))}</b></span><span>游戏内时间 <b>${esc(server.game_time || '—')}</b></span><span>运行 <b>${esc(formatDuration(server.uptime_s))}</b></span></div>
      ${meterHtml(pct, tone)}
      <div style="margin-top:10px">${flagsHtml(server)}</div>
    </div>`
  }).join('')
  const body = `${tickets}`
  return renderSheet({
    eyebrow: 'DEPARTURE BOARD',
    title: servers.length === 1 ? (servers[0].name || '服务器状态') : '服务器状态',
    subtitle: servers.length === 1 ? `${servers[0].code} · 实时状态` : `共 ${servers.length} 个服务器 · 实时状态`,
    stamp: servers.filter((s) => s.online).length ? 'ONLINE' : 'OFFLINE',
    stampTone: servers.some((s) => s.online) ? 'ok' : 'danger',
    record: 'SERVERS',
    body,
    timeZone,
  })
}

export function statsCard(stats: Stats, timeZone: string): string {
  const body = `
  ${metricsHtml([
    { value: formatNum(stats.players_online), label: '当前在线玩家' },
    { value: formatNum(stats.peak_today), label: '今日峰值在线' },
    { value: `${formatNum(stats.servers_online)} / ${formatNum(stats.servers)}`, label: '在线服务器 / 总数' },
    { value: formatNum(stats.users), label: '注册用户' },
  ])}
  <div style="margin-top:18px">
  ${metricsHtml([
    { value: formatNum(stats.vtcs), label: 'VTC 车队' },
    { value: formatNum(stats.events_upcoming), label: '待开始活动' },
    { value: formatNum(stats.deliveries), label: '累计运输次数' },
    { value: formatDistance(stats.distance_km), label: '累计里程' },
  ])}
  </div>
  `
  return renderSheet({
    eyebrow: 'NETWORK OVERVIEW',
    title: 'TruckverseMP 站点统计',
    subtitle: '在线人数、用户与运输总量',
    stamp: 'LIVE STATS',
    stampTone: 'ok',
    record: 'STATS',
    body,
    timeZone,
  })
}

export function versionCard(version: VersionInfo, timeZone: string): string {
  const ets2 = Array.isArray(version.ets2) ? version.ets2.join(' / ') : '—'
  const notes = Array.isArray(version.notes) ? version.notes.slice(0, 8) : []
  const body = `
  ${metricsHtml([
    { value: version.tvmp || '—', label: '客户端版本' },
    { value: version.launcher || '—', label: '启动器版本' },
    { value: version.released || '—', label: '发布日期' },
    { value: ets2, label: '支持 ETS2 版本' },
  ])}
  ${sectionHtml('下载与更新', `<div class="grid2">${kvHtml([
    { label: '客户端版本', value: version.tvmp || '—', mono: true },
    { label: '启动器版本', value: version.launcher || '—', mono: true },
    { label: '发布日期', value: version.released || '—' },
    { label: '支持 ETS2 版本', value: ets2 },
    { label: '下载地址', value: version.download || '暂未提供' },
  ])}</div>${notes.length ? `<div style="margin-top:12px"><div class="small muted">更新日志</div>${notes.map((n) => `<div class="list-row"><div class="main">${esc(n)}</div></div>`).join('')}</div>` : ''}`)}
  `
  return renderSheet({
    eyebrow: 'CLIENT RELEASE',
    title: `TruckverseMP ${version.tvmp || ''}`.trim(),
    subtitle: '客户端与启动器版本信息',
    stamp: version.released || 'VERSION',
    stampTone: 'warn',
    record: 'VERSION',
    body,
    timeZone,
  })
}

export function rankingCard(opts: {
  kind: 'players' | 'vtcs'
  period: 'month' | 'all'
  items: RankingItem[]
  total: number
  page: number
  pageCount: number
  highlight?: { item: RankingItem; label: string }
  timeZone: string
}): string {
  const kindLabel = opts.kind === 'players' ? '玩家' : '车队'
  const periodLabel = opts.period === 'month' ? '本月' : '总榜'
  const title = opts.highlight ? `${opts.highlight.label} · ${kindLabel}${periodLabel}` : `${kindLabel}${periodLabel}排行`
  const subtitle = opts.highlight
    ? `指定对象在完整榜单中的位置`
    : `完整榜单共 ${opts.total} 条 · 第 ${opts.page} / ${opts.pageCount} 页`
  const rows = opts.items.map((item) => {
    const p = item.profile || {} as any
    const top = item.rank <= 3 ? ' top' : ''
    const tag = p.tag ? ` ${pillHtml(p.tag, 'muted')}` : ''
    return `<tr><td class="rank${top}">#${esc(item.rank)}</td><td><span class="strong">${esc(p.name || '—')}</span>${tag}${p.position?.name ? `<div class="small muted">${esc(p.position.name)}</div>` : ''}</td><td class="mono">${esc(formatNum(item.deliveries))}</td><td class="mono">${esc(formatDistance(item.distance_km))}</td></tr>`
  }).join('')
  const table = opts.items.length
    ? `<table><colgroup><col style="width:11%"><col style="width:49%"><col style="width:18%"><col style="width:22%"></colgroup><thead><tr><th>排名</th><th>${kindLabel}</th><th>运输次数</th><th>里程</th></tr></thead><tbody>${rows}</tbody></table>`
    : emptyHtml('暂无排行数据')
  const topItem = opts.highlight?.item
  const highlightHtml = topItem ? `<div style="margin-top:16px">${metricsHtml([
    { value: `#${topItem.rank}`, label: '排名' },
    { value: formatNum(topItem.deliveries), label: '运输次数' },
    { value: formatDistance(topItem.distance_km), label: '里程' },
    { value: topItem.profile?.tag || topItem.profile?.name || '—', label: kindLabel },
  ])}</div>` : ''
  const body = `${opts.highlight ? highlightHtml : ''}${sectionHtml(`${kindLabel}${periodLabel}`, table, opts.highlight ? '' : `第 ${opts.page} / ${opts.pageCount} 页`)}
  `
  return renderSheet({
    eyebrow: 'LEDGER OF THE ROAD',
    title,
    subtitle,
    stamp: opts.highlight ? `RANK #${opts.highlight.item.rank}` : `PAGE ${opts.page}`,
    stampTone: opts.highlight ? 'warn' : 'muted',
    record: `${opts.kind.toUpperCase()} / ${opts.period.toUpperCase()}`,
    body,
    timeZone: opts.timeZone,
  })
}

export function vtcListCard(opts: {
  items: VtcItem[]
  total: number
  page: number
  pageCount: number
  filterNote: string
  timeZone: string
}): string {
  const rows = opts.items.map((vtc) => `<tr><td class="mono">#${esc(vtc.id)}</td><td><span class="strong">${esc(vtc.name || '—')}</span>${vtc.tag ? ` ${pillHtml(vtc.tag, 'muted')}` : ''}${vtc.status === 2 ? ` ${pillHtml('官方', 'warn')}` : ''}<div class="small muted">${esc(truncate(vtc.slogan || '', 48))}</div></td><td class="mono">${esc(formatNum(vtc.members))}</td><td>${vtc.recruiting ? pillHtml('招募中', 'ok') : pillHtml('未招募', 'muted')}</td></tr>`).join('')
  const table = opts.items.length
    ? `<table><colgroup><col style="width:10%"><col style="width:56%"><col style="width:14%"><col style="width:20%"></colgroup><thead><tr><th>ID</th><th>车队</th><th>成员</th><th>招募</th></tr></thead><tbody>${rows}</tbody></table>`
    : emptyHtml('暂无匹配的车队')
  const body = `<p class="lede">${esc(opts.filterNote)}</p>
  ${sectionHtml('VTC 列表', table, opts.total ? `第 ${opts.page} / ${opts.pageCount} 页 · 共 ${opts.total} 个` : '')}
  <div class="notice">查看详情：车队查询tv #ID；成员名单：车队成员tv VTCID。</div>`
  return renderSheet({
    eyebrow: 'VTC DIRECTORY',
    title: 'VTC 车队列表',
    subtitle: `TruckverseMP 公开车队目录 · ${opts.filterNote}`,
    stamp: `VTC ${opts.total}`,
    stampTone: 'warn',
    record: `VTC LIST ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone,
  })
}

export function vtcDetailCard(vtc: VtcItem | VtcDetail, logo: string, cover: string, timeZone: string): string {
  const detail = vtc as VtcDetail
  const logoHtml = logo ? `<img class="avatar" src="${esc(logo)}" alt="">` : `<div class="avatar ph">${esc((vtc.tag || vtc.name || '?').slice(0, 2))}</div>`
  const coverHtml = cover ? `<img class="cover" src="${esc(cover)}" alt="">` : ''
  const memberCount = Array.isArray(vtc.members) ? vtc.members.length : vtc.members
  const stats = detail.stats
  const topDrivers = Array.isArray(detail.top_drivers) ? detail.top_drivers.slice(0, 3) : []
  const topDriverHtml = topDrivers.length
    ? topDrivers.map((driver, i) => `<div class="list-row"><div class="main"><span class="mono muted">#${i + 1}</span> <span class="strong">${esc(driver.name || '—')}</span> <span class="mono muted">#${esc(driver.id)}</span></div><div class="side">${esc(formatNum(driver.n))} 次 · ${esc(formatDistance(driver.km))}</div></div>`).join('')
    : ''
  const body = `${coverHtml}
  <div class="profile-head">${logoHtml}<div style="min-width:0"><div class="profile-name">${esc(vtc.name || '—')}</div><div class="profile-sub">${vtc.tag ? `[${esc(vtc.tag)}] · ` : ''}VTC ID #${esc(vtc.id)}</div><div style="margin-top:8px">${pillsHtml([
    { text: vtc.recruiting ? '招募中' : '未招募', tone: vtc.recruiting ? 'ok' : 'muted' },
    { text: vtc.status === 2 ? '官方团队' : '普通车队', tone: vtc.status === 2 ? 'warn' : 'muted' },
    ...(vtc.language ? [{ text: vtc.language, tone: 'muted' }] : []),
  ])}</div></div></div>
  ${vtc.slogan ? `<p class="lede">“${esc(vtc.slogan)}”</p>` : ''}
  ${detail.about ? `<p class="lede">${esc(truncate(detail.about, 320))}</p>` : ''}
  ${metricsHtml([
    { value: formatNum(memberCount), label: '成员数' },
    { value: stats ? formatNum(stats.deliveries) : formatDate(vtc.created, timeZone), label: stats ? '累计运输' : '创建时间' },
    { value: stats ? formatDistance(stats.distance_km) : (vtc.language || '—'), label: stats ? '累计里程' : '语言' },
    { value: stats ? formatDistance(stats.month_km) : statusLabel(vtc.status), label: stats ? '本月里程' : '状态' },
  ])}
  ${sectionHtml('车队信息', `<div class="grid2">${kvHtml([
    { label: 'VTC ID', value: `#${vtc.id}`, mono: true },
    { label: '标签', value: vtc.tag || '—' },
    { label: '主题色', value: vtc.color || '—', mono: true },
    { label: '成员数', value: formatNum(memberCount) },
    { label: '招募状态', value: vtc.recruiting ? '招募中' : '未招募' },
    { label: '创建时间', value: formatDateTime(vtc.created, timeZone) },
    { label: '负责人', value: detail.owner?.name || '—' },
    { label: '官网', value: detail.website || '—' },
  ])}</div>`)}
  ${detail.requirements ? `<div class="notice">加入要求：${esc(truncate(detail.requirements, 260))}</div>` : ''}
  ${topDriverHtml ? sectionHtml('里程榜前列', topDriverHtml, '前 3 名') : ''}
  <div class="notice">成员名单：车队成员tv ${vtc.id}</div>`
  return renderSheet({
    eyebrow: 'VTC LETTERHEAD',
    title: vtc.name || 'VTC',
    subtitle: `TruckverseMP 车队档案 · VTC #${vtc.id}`,
    stamp: vtc.recruiting ? 'RECRUITING' : 'VTC RECORD',
    stampTone: vtc.recruiting ? 'ok' : 'muted',
    record: `VTC ${vtc.id}`,
    body,
    timeZone,
  })
}

function eventDateLine(event: EventItem, timeZone: string): string {
  const meetup = event.meetup_at ? `集合 ${formatDateTimeShort(event.meetup_at, timeZone)}` : ''
  const start = event.start_at ? `开始 ${formatDateTimeShort(event.start_at, timeZone)}` : ''
  const end = event.end_at ? `结束 ${formatDateTimeShort(event.end_at, timeZone)}` : ''
  return [meetup, start, end].filter(Boolean).join(' · ') || '时间待定'
}

export function eventListCard(opts: {
  items: EventItem[]
  categoryLabel: string
  total: number
  page: number
  pageCount: number
  banners: Record<number, string>
  timeZone: string
}): string {
  const tickets = opts.items.map((event) => {
    const banner = opts.banners[event.id] ? `<img class="event-banner" src="${esc(opts.banners[event.id])}" alt="">` : ''
    const pills: Array<{ text: string; tone?: string }> = []
    if (event.cancelled) pills.push({ text: '已取消', tone: 'danger' })
    if (event.official) pills.push({ text: '官方', tone: 'warn' })
    if (event.featured) pills.push({ text: '精选', tone: 'ok' })
    if (event.kind) pills.push({ text: event.kind, tone: 'muted' })
    const depart = event.depart_city || event.depart_place || '待定'
    const arrive = event.arrive_city || event.arrive_place || '待定'
    return `<div class="ticket">${banner}
      <div class="ticket-head"><div><div class="ticket-title">${esc(event.title || '活动')}</div><div class="ticket-sub">${esc(eventDateLine(event, opts.timeZone))} · 活动 #${esc(event.id)}</div></div><div>${pills.length ? pillsHtml(pills) : ''}</div></div>
      <div class="route"><div class="end">${esc(depart)}<small>${esc(event.depart_place || '出发地')}</small></div><div class="line"></div><div class="end right">${esc(arrive)}<small>${esc(event.arrive_place || '到达地')}</small></div></div>
      <div class="ticket-meta"><span>里程 <b>${esc(event.distance_km ? formatDistance(event.distance_km) : '—')}</b></span><span>报名 <b>${esc(formatNum(event.going))}</b> 人</span><span>可能参加 <b>${esc(formatNum(event.maybe))}</b></span><span>参与 VTC <b>${esc(formatNum(event.vtcs))}</b></span><span>组织者 <b>${esc(event.organizer?.name || '—')}</b></span>${event.server_code ? `<span>服务器 <b>${esc(event.server_code)}</b></span>` : ''}</div>
    </div>`
  }).join('')
  const body = `${tickets || emptyHtml('当前分类下暂无活动')}`
  return renderSheet({
    eyebrow: 'CONVOY NOTICE',
    title: 'TruckverseMP 活动',
    subtitle: `${opts.categoryLabel} · 共 ${opts.total} 个活动`,
    stamp: opts.categoryLabel.toUpperCase(),
    stampTone: 'warn',
    record: `EVENTS ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone,
  })
}

export function announcementCard(items: Announcement[], page: number, pageCount: number, total: number, timeZone: string): string {
  const tickets = items.map((a) => {
    const tone = a.level === 'critical' ? 'danger' : a.level === 'warning' ? 'warn' : 'muted'
    return `<div class="ticket"><div class="ticket-head"><div class="ticket-title">${esc(levelLabel(a.level))}公告</div><div>${pillHtml(levelLabel(a.level), tone)}</div></div><div class="ticket-sub">${esc(formatDateTime(a.created, timeZone))}</div><p class="paragraph" style="margin-top:8px">${esc(a.body || '—')}</p>${a.url ? `<div class="small mono" style="margin-top:6px">${esc(a.url)}</div>` : ''}</div>`
  }).join('')
  const body = `<p class="lede">TruckverseMP 站内公告，按接口返回顺序展示。</p>${tickets || emptyHtml('暂无公告')}
  ${sectionHtml('分页', `<div class="muted-box">第 ${page} / ${pageCount} 页 · 共 ${total} 条公告</div>`)}`
  return renderSheet({
    eyebrow: 'BULLETIN BOARD',
    title: '站点公告',
    subtitle: 'TruckverseMP 公开公告',
    stamp: `NOTICE ${total}`,
    stampTone: 'warn',
    record: `NOTICE ${page}/${pageCount}`,
    body,
    timeZone,
  })
}

export function newsCard(opts: {
  items: NewsItem[]
  total: number
  page: number
  pageCount: number
  covers: Record<number, string>
  timeZone: string
}): string {
  const tickets = opts.items.map((n) => {
    const cover = opts.covers[n.id] ? `<img class="event-banner" src="${esc(opts.covers[n.id])}" alt="">` : ''
    return `<div class="ticket">${cover}<div class="ticket-head"><div><div class="ticket-title">${esc(n.title || '新闻')}</div><div class="ticket-sub">#${esc(n.id)} · ${esc(n.author?.name || '—')} · ${esc(formatDateTime(n.created, opts.timeZone))}</div></div><div>${n.pinned ? pillHtml('置顶', 'warn') : ''}</div></div><p class="paragraph" style="margin-top:8px">${esc(n.summary || '暂无摘要')}</p></div>`
  }).join('')
  const body = `<p class="lede">新闻列表接口只提供标题、作者、摘要和封面，未提供文章正文。</p>${tickets || emptyHtml('暂无新闻')}
  ${sectionHtml('分页', `<div class="muted-box">第 ${opts.page} / ${opts.pageCount} 页 · 共 ${opts.total} 条新闻</div>`)}`
  return renderSheet({
    eyebrow: 'PRESS CLIPPING',
    title: '新闻动态',
    subtitle: `TruckverseMP 新闻与公告文章 · 共 ${opts.total} 条`,
    stamp: `NEWS ${opts.total}`,
    stampTone: 'warn',
    record: `NEWS ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone,
  })
}

export function rulesCard(chunk: string, page: number, pageCount: number, timeZone: string): string {
  const body = `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>
  `
  return renderSheet({
    eyebrow: 'RULE BOOK',
    title: 'TruckverseMP 规则',
    subtitle: `第 ${page} / ${pageCount} 页`,
    stamp: `PAGE ${page}`,
    stampTone: 'muted',
    record: 'RULES',
    body,
    timeZone,
  })
}

export function teamOverviewCard(team: TeamResponse, timeZone: string): string {
  const positions = Array.isArray(team.positions) ? team.positions : []
  const deptMap = new Map<string, { name: string; positions: TeamPosition[] }>()
  let members = 0
  for (const pos of positions) {
    members += Array.isArray(pos.members) ? pos.members.length : 0
    const key = pos.department?.key || 'other'
    if (!deptMap.has(key)) deptMap.set(key, { name: pos.department?.name || '其他部门', positions: [] })
    deptMap.get(key)!.positions.push(pos)
  }
  const departments = [...deptMap.values()].sort((a, b) => b.positions.length - a.positions.length)
  const rows = departments.map((dept) => {
    const names = dept.positions.slice(0, 4).map((p) => p.name).join('、')
    return `<div class="list-row"><div class="main"><span class="strong">${esc(dept.name)}</span><div class="small muted" style="margin-top:2px">${esc(names)}${dept.positions.length > 4 ? ' 等' : ''}</div></div><div class="side">${dept.positions.length} 职位</div></div>`
  }).join('')
  const body = `
  ${metricsHtml([
    { value: formatNum(team.total ?? positions.length), label: '职位总数' },
    { value: formatNum(members), label: '团队成员' },
    { value: formatNum(team.recruiting), label: '招聘中职位' },
    { value: formatNum(departments.length), label: '部门' },
  ])}
  ${sectionHtml('部门概览', rows || emptyHtml('暂无部门信息'))}
  <div class="notice">查看成员：团队tv 职位名 / 部门名。</div>`
  return renderSheet({
    eyebrow: 'STAFF DIRECTORY',
    title: 'TruckverseMP 官方团队',
    subtitle: '公开职位架构与成员目录',
    stamp: 'STAFF',
    stampTone: 'warn',
    record: 'TEAM',
    body,
    timeZone,
  })
}

export function teamDetailCard(matches: TeamPosition[], query: string, timeZone: string, memberLimit = 24): string {
  let shownMembers = 0
  const tickets = matches.map((pos) => {
    const members = Array.isArray(pos.members) ? pos.members : []
    const rows: string[] = []
    for (const member of members) {
      if (shownMembers >= memberLimit) break
      shownMembers++
      const title = [member.title, member.role && member.role !== pos.key ? member.role : ''].filter(Boolean).join(' · ')
      rows.push(`<div class="list-row"><div class="main"><span class="strong">${esc(member.name || '—')}</span>${title ? `<span class="muted small"> · ${esc(title)}</span>` : ''}<div class="small muted">ID #${esc(member.id ?? '—')} · ${esc(member.tag || '')}</div></div><div class="side">${esc(member.last_seen ? formatDate(member.last_seen, timeZone) : '')}</div></div>`)
    }
    const hidden = members.length > Math.max(0, members.length - rows.length)
    return `<div class="ticket"><div class="ticket-head"><div><div class="ticket-title">${esc(pos.name || '—')}</div><div class="ticket-sub">${esc(pos.name_en || '')}${pos.department?.name ? ` · ${esc(pos.department.name)}` : ''}</div></div><div>${pillHtml(`${members.length} 人`, 'muted')}</div></div>${pos.descr ? `<p class="paragraph" style="margin-top:8px">${esc(truncate(pos.descr, 160))}</p>` : ''}<div style="margin-top:9px">${rows.join('') || emptyHtml('暂无成员')}</div>${hidden ? `<div class="small muted" style="margin-top:6px">成员过多，仅展示部分。</div>` : ''}</div>`
  }).join('')
  const body = `<p class="lede">匹配「${esc(query)}」的职位与成员。</p>${tickets}
  ${shownMembers >= memberLimit ? `<div class="notice">已达到单次展示上限 ${memberLimit} 人，请使用更精确的职位名查询。</div>` : ''}`
  return renderSheet({
    eyebrow: 'STAFF ROSTER',
    title: `团队 · ${query}`,
    subtitle: `TruckverseMP 官方团队成员 · 匹配 ${matches.length} 个职位`,
    stamp: 'ROSTER',
    stampTone: 'warn',
    record: `TEAM ${matches.length}`,
    body,
    timeZone,
  })
}

export function recruitmentCard(items: RecruitmentItem[], timeZone: string): string {
  const tickets = items.map((item) => {
    const open = !!item.open
    const pills: Array<{ text: string; tone?: string }> = [
      { text: open ? '开放招募' : '已关闭', tone: open ? 'ok' : 'muted' },
    ]
    if (item.position?.name) pills.push({ text: item.position.name, tone: 'warn' })
    const reqs: string[] = []
    if (item.min_age) reqs.push(`年龄 ≥ ${item.min_age}`)
    if (item.min_days) reqs.push(`注册 ≥ ${item.min_days} 天`)
    if (item.no_active_ban) reqs.push('当前无封禁')
    if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`近期封禁 ≤ ${item.max_recent_bans}`)
    return `<div class="ticket"><div class="ticket-head"><div><div class="ticket-title">${esc(item.title || '招募岗位')}</div><div class="ticket-sub">#${esc(item.id)} · ${esc(item.title_en || item.department_key || '')}</div></div><div>${pillsHtml(pills)}</div></div>
    <div class="ticket-meta"><span>名额 <b>${item.slots ? item.slots : '不限'}</b></span><span>截止 <b>${item.closes_at ? esc(formatDateTime(item.closes_at, timeZone)) : '无截止'}</b></span><span>申请人数 <b>${esc(formatNum(item.applicants))}</b></span></div>
    ${reqs.length ? `<div class="small muted" style="margin-top:7px">要求：${esc(reqs.join(' · '))}</div>` : ''}
    </div>`
  }).join('')
  const body = `<p class="lede">TruckverseMP 官方团队公开招募岗位。申请请前往官方网站。</p>${tickets || emptyHtml('暂无招募岗位')}`
  return renderSheet({
    eyebrow: 'JOIN THE TEAM',
    title: '官方团队招募',
    subtitle: `公开招募岗位 · 共 ${items.length} 个`,
    stamp: `${items.filter((i) => i.open).length} OPEN`,
    stampTone: 'warn',
    record: 'RECRUITMENT',
    body,
    timeZone,
  })
}

export function streamCard(items: StreamItem[], timeZone: string): string {
  const rows = items.map((item, index) => `<div class="list-row"><div class="main"><span class="mono muted">${String(index + 1).padStart(2, '0')}</span> <span class="strong">${esc(item.name || '—')}</span><div class="small mono muted" style="margin-top:2px">${esc(item.url || '未提供链接')}</div></div><div class="side">${item.url ? pillHtml('链接', 'ok') : ''}</div></div>`).join('')
  const body = `<p class="lede">TruckverseMP 官方推荐 / 关联的直播与视频账号。</p>${rows ? `<div class="ticket">${rows}</div>` : emptyHtml('暂无推荐账号')}`
  return renderSheet({
    eyebrow: 'STREAM DIRECTORY',
    title: '推荐主播与视频账号',
    subtitle: `TruckverseMP 公开推荐 · 共 ${items.length} 个`,
    stamp: `${items.length} CHANNELS`,
    stampTone: 'warn',
    record: 'STREAMS',
    body,
    timeZone,
  })
}

export function springCard(data: SpringResponse, timeZone: string): string {
  const now = Date.now() / 1000
  let state = '未开始'
  let tone: 'ok' | 'warn' | 'danger' | 'muted' = 'muted'
  if (data.test) { state = '测试模式'; tone = 'warn' }
  else if (data.active) { state = '进行中'; tone = 'ok' }
  else if (data.ends && now > data.ends) { state = '已结束'; tone = 'muted' }
  const total = data.total || {}
  const board = Array.isArray(data.board) ? data.board : []
  const shop = Array.isArray(data.shop) ? data.shop : []
  const boardRows = board.map((row, i) => `<tr><td class="rank${i < 3 ? ' top' : ''}">#${i + 1}</td><td><span class="strong">${esc(row.name || '—')}</span></td><td class="mono">${esc(formatNum(row.trips))}</td><td class="mono">${esc(formatDistance(row.km))}</td></tr>`).join('')
  const boardHtml = board.length
    ? `<table><colgroup><col style="width:11%"><col style="width:45%"><col style="width:20%"><col style="width:24%"></colgroup><thead><tr><th>排名</th><th>玩家</th><th>趟数</th><th>里程</th></tr></thead><tbody>${boardRows}</tbody></table>`
    : emptyHtml('暂无活动榜单')
  const shopRows = shop.map((item) => `<div class="list-row"><div class="main"><span class="strong">${esc(item.name || item.item || '奖励')}</span>${item.name_en ? `<span class="muted small"> · ${esc(item.name_en)}</span>` : ''}<div class="small muted">${item.enabled ? '已启用' : '未启用'}${item.remaining != null ? ` · 剩余 ${esc(formatNum(item.remaining))}` : ' · 库存不限'}</div></div><div class="side">${esc(formatNum(item.cost))} 积分</div></div>`).join('')
  const body = `
  ${metricsHtml([
    { value: state, label: '活动状态', note: data.test ? 'TEST MODE' : '' },
    { value: formatNum(total.trips), label: '累计趟数' },
    { value: formatDistance(total.km), label: '累计里程' },
    { value: formatNum(total.drivers), label: '参与司机' },
  ])}
  ${sectionHtml('活动时间', `<div class="grid2">${kvHtml([
    { label: '开始时间', value: formatDateTime(data.starts, timeZone) },
    { label: '结束时间', value: formatDateTime(data.ends, timeZone) },
    { label: '目标里程碑', value: formatNum(data.target) },
    { label: '目标等级', value: formatNum(data.goal) },
  ])}</div>`)}
  ${sectionHtml('活动排行榜', boardHtml, '前 10 名')}
  ${sectionHtml('兑换商店', shopRows || emptyHtml('暂无奖励'))}
  <div class="notice">仅展示公开活动数据，不含个人进度和兑换记录。</div>`
  return renderSheet({
    eyebrow: 'SPRING FESTIVAL 2027',
    title: '新春送福 · 万里归途',
    subtitle: 'TruckverseMP 2027 春节特别货运活动',
    stamp: state,
    stampTone: tone,
    record: 'SPRING 27',
    body,
    timeZone,
  })
}

function compareRow(label: string, a: string, b: string): string {
  return `<tr><td class="muted small">${esc(label)}</td><td>${esc(a)}</td><td>${esc(b)}</td></tr>`
}

export function compareCard(a: UserProfile, b: UserProfile, timeZone: string): string {
  const totalsA = a.totals || {}
  const totalsB = b.totals || {}
  const status = (u: UserProfile) => u.online ? `在线 ${u.online.code || ''}`.trim() : '离线'
  const vtc = (u: UserProfile) => u.vtc ? `${u.vtc.tag ? `[${u.vtc.tag}] ` : ''}${u.vtc.name}` : '未加入'
  const rows = [
    compareRow('用户 ID', `#${a.id}`, `#${b.id}`),
    compareRow('身份', displayRole(a), displayRole(b)),
    compareRow('VTC', vtc(a), vtc(b)),
    compareRow('在线状态', status(a), status(b)),
    compareRow('累计运输', formatNum(totalsA.deliveries), formatNum(totalsB.deliveries)),
    compareRow('累计里程', formatDistance(totalsA.distance_km), formatDistance(totalsB.distance_km)),
    compareRow('累计收入', formatNum(totalsA.revenue), formatNum(totalsB.revenue)),
    compareRow('累计吨位', formatMass(totalsA.mass_t), formatMass(totalsB.mass_t)),
    compareRow('荣誉会员', displayHonor(a)?.name || '无', displayHonor(b)?.name || '无'),
    compareRow('注册时间', formatDate(a.created, timeZone), formatDate(b.created, timeZone)),
    compareRow('封禁状态', a.banned ? '封禁中' : '正常', b.banned ? '封禁中' : '正常'),
  ].join('')
  const body = `<p class="lede">把两位 TruckverseMP 玩家的公开资料放在同一张对照表上；统计数据来自各自用户资料接口。</p>
  <div class="grid2" style="margin-top:16px">
    <div><div class="profile-name" style="font-size:22px">${esc(a.name || `用户 #${a.id}`)}</div><div class="profile-sub">A · #${esc(a.id)}</div></div>
    <div><div class="profile-name" style="font-size:22px">${esc(b.name || `用户 #${b.id}`)}</div><div class="profile-sub">B · #${esc(b.id)}</div></div>
  </div>
  ${sectionHtml('对照表', `<table><colgroup><col style="width:24%"><col style="width:38%"><col style="width:38%"></colgroup><thead><tr><th>指标</th><th>${esc(a.name || 'A')}</th><th>${esc(b.name || 'B')}</th></tr></thead><tbody>${rows}</tbody></table>`)}
  `
  return renderSheet({
    eyebrow: 'SIDE BY SIDE',
    title: '玩家对比',
    subtitle: `${a.name || '#' + a.id} vs ${b.name || '#' + b.id}`,
    stamp: 'COMPARE',
    stampTone: 'warn',
    record: `CMP ${a.id}:${b.id}`,
    body,
    timeZone,
  })
}

export function deliveryCard(user: UserProfile, deliveries: any[], page: number, pageCount: number, total: number, pageSize: number, timeZone: string): string {
  const rows = deliveries.map((d, i) => `<tr><td class="mono muted">${String((page - 1) * pageSize + i + 1).padStart(2, '0')}</td><td>${esc(formatDateTimeShort(d.at, timeZone))}</td><td><span class="strong">${esc(d.cargo || '货物')}</span><div class="small muted">${esc(d.src || '?')} → ${esc(d.dst || '?')}</div></td><td class="mono">${esc(formatDistance(d.distance_km))}</td><td class="mono">${esc(formatNum(d.revenue))}</td><td class="mono">${esc(formatMass(d.mass_t))}</td><td>${esc(d.server || '—')}</td></tr>`).join('')
  const table = deliveries.length
    ? `<table><colgroup><col style="width:6%"><col style="width:14%"><col style="width:34%"><col style="width:14%"><col style="width:12%"><col style="width:10%"><col style="width:10%"></colgroup><thead><tr><th>#</th><th>完成时间</th><th>货物 / 路线</th><th>里程</th><th>收入</th><th>重量</th><th>服务器</th></tr></thead><tbody>${rows}</tbody></table>`
    : emptyHtml('暂无运输记录')
  const body = `${table}
  ${sectionHtml('分页', `<div class="muted-box">第 ${page} / ${pageCount} 页 · 共 ${total} 条最近运输记录</div>`)}
  `
  return renderSheet({
    eyebrow: 'FREIGHT MANIFEST',
    title: `${user.name || `用户 #${user.id}`} 的运输记录`,
    subtitle: `用户 #${user.id} · 最近运输`,
    stamp: `${total} TRIPS`,
    stampTone: 'warn',
    record: `MANIFEST ${page}/${pageCount}`,
    body,
    timeZone,
  })
}

export function banCard(user: UserProfile, timeZone: string): string {
  const hidden = user.bans_public === false
  if (hidden) {
    const body = `<div class="notice danger">该用户未公开封禁信息，无法查询封禁记录。</div>
    ${sectionHtml('玩家', `<div class="grid2">${kvHtml([
      { label: '用户 ID', value: `#${user.id}`, mono: true },
      { label: '昵称', value: user.name || '—' },
      { label: '封禁状态', value: user.banned ? '封禁中' : '正常' },
    ])}</div>`)}`
    return renderSheet({
      eyebrow: 'BAN RECORD',
      title: user.name || `用户 #${user.id}`,
      subtitle: '封禁信息未公开',
      stamp: 'PRIVATE',
      stampTone: 'muted',
      record: `BAN ${user.id}`,
      body,
      timeZone,
    })
  }
  const current = user.ban
  const hasCurrent = current != null && current !== false && current !== ''
  const history = Array.isArray(user.bans) ? user.bans.slice(0, 6) : []
  const currentText = current != null ? formatBanValue(current, timeZone) : ''
  const currentHtml = hasCurrent
    ? (typeof current === 'object' && !Array.isArray(current))
      ? kvHtml(Object.entries(current).slice(0, 10).map(([k, v]) => ({ label: k, value: formatBanValue(v, timeZone) })))
      : `<div class="notice danger">${esc(currentText)}</div>`
    : ''
  const historyHtml = history.length
    ? history.map((item, i) => `<div class="ticket"><div class="ticket-head"><div class="ticket-title">记录 ${i + 1}</div></div>${typeof item === 'object' && item && !Array.isArray(item) ? kvHtml(Object.entries(item).slice(0, 8).map(([k, v]) => ({ label: k, value: formatBanValue(v, timeZone) }))) : `<p class="paragraph">${esc(formatBanValue(item, timeZone))}</p>`}</div>`).join('')
    : emptyHtml('暂无历史封禁记录')
  const body = `
  ${metricsHtml([
    { value: user.banned ? '封禁中' : '正常', label: '当前状态' },
    { value: hasCurrent ? '有' : '无', label: '当前封禁详情' },
    { value: String(history.length), label: '公开历史记录' },
    { value: `#${user.id}`, label: '用户 ID' },
  ])}
  ${sectionHtml('当前封禁', currentHtml || emptyHtml('没有当前封禁记录'))}
  ${sectionHtml('历史记录', historyHtml, history.length ? '最多展示 6 条' : '')}
  `
  return renderSheet({
    eyebrow: 'BAN RECORD',
    title: user.name || `用户 #${user.id}`,
    subtitle: `用户 #${user.id} · 公开封禁记录`,
    stamp: user.banned ? 'BANNED' : 'CLEAR',
    stampTone: user.banned ? 'danger' : 'ok',
    record: `BAN ${user.id}`,
    body,
    timeZone,
  })
}

export function searchCard(query: string, result: SearchResult, timeZone: string): string {
  const users = Array.isArray(result.users) ? result.users : []
  const vtcs = Array.isArray(result.vtcs) ? result.vtcs : []
  const userRows = users.slice(0, 12).map((user) => `<div class="list-row"><div class="main"><span class="strong">${esc(user.name || '—')}</span> <span class="mono muted">#${esc(user.id)}</span><div class="small muted">${esc(displayRole(user))}${user.tag ? ` · ${esc(user.tag)}` : ''}</div></div><div class="side">玩家</div></div>`).join('')
  const vtcRows = vtcs.slice(0, 12).map((vtc) => `<div class="list-row"><div class="main"><span class="strong">${esc(vtc.name || '—')}</span>${vtc.tag ? ` ${pillHtml(vtc.tag, 'muted')}` : ''}<span class="mono muted"> #${esc(vtc.id)}</span></div><div class="side">${vtc.status === 2 ? '官方 VTC' : 'VTC 车队'}</div></div>`).join('')
  const body = `<p class="lede">在 TruckverseMP 注册用户与公开 VTC 中搜索「${esc(query)}」。列表只显示前 12 条，完整结果请使用更精确的关键词。</p>
  ${sectionHtml('玩家', userRows || emptyHtml('没有匹配的玩家'), users.length > 12 ? `共 ${users.length} 个，显示前 12 个` : `共 ${users.length} 个`)}
  ${sectionHtml('VTC 车队', vtcRows || emptyHtml('没有匹配的 VTC'), vtcs.length > 12 ? `共 ${vtcs.length} 个，显示前 12 个` : `共 ${vtcs.length} 个`)}
  <div class="notice">查询玩家：查询tv 用户ID；查询车队：车队查询tv #VTCID。</div>`
  return renderSheet({
    eyebrow: 'SITE SEARCH',
    title: '搜索结果',
    subtitle: `关键词「${query}」 · 玩家 ${users.length} · VTC ${vtcs.length}`,
    stamp: 'SEARCH',
    stampTone: 'warn',
    record: 'SEARCH',
    body,
    timeZone,
  })
}

export function newsDetailCard(
  news: NewsDetail,
  chunk: string,
  page: number,
  pageCount: number,
  cover: string,
  timeZone: string,
): string {
  const coverHtml = cover ? `<img class="event-banner" src="${esc(cover)}" alt="">` : ''
  const body = `${coverHtml}
  <p class="lede">${esc(news.author?.name || '—')} · ${esc(formatDateTime(news.created, timeZone))}</p>
  ${sectionHtml('正文', `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `第 ${page} / ${pageCount} 页` : '')}`
  return renderSheet({
    eyebrow: 'PRESS CLIPPING',
    title: news.title || '新闻',
    subtitle: `新闻 #${news.id}${news.pinned ? ' · 置顶' : ''}`,
    stamp: pageCount > 1 ? `PAGE ${page}/${pageCount}` : 'NEWS',
    stampTone: 'warn',
    record: `NEWS ${news.id}`,
    body,
    timeZone,
  })
}

export function kbListCard(items: KbItem[], query: string, timeZone: string): string {
  const groups = new Map<string, KbItem[]>()
  for (const item of items) {
    const category = item.category || '其他'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category)!.push(item)
  }
  const sections = [...groups.entries()].map(([category, entries]) => {
    const rows = entries.map((item) => `<div class="list-row"><div class="main"><span class="mono muted">#${esc(item.id)}</span> <span class="strong">${esc(item.title || '—')}</span></div><div class="side">${esc(formatDate(item.updated, timeZone))}</div></div>`).join('')
    return sectionHtml(category, rows, `${entries.length} 篇`)
  }).join('')
  const body = `<p class="lede">${query ? `搜索「${esc(query)}」：共 ${items.length} 篇相关帮助文档。` : `共 ${items.length} 篇公开帮助文档。`}</p>
  ${sections || emptyHtml('暂无知识库文章')}
  <div class="notice">查看正文：知识库查询tv 文章ID。</div>`
  return renderSheet({
    eyebrow: 'KNOWLEDGE BASE',
    title: 'TruckverseMP 知识库',
    subtitle: query ? `关键词「${query}」 · 匹配 ${items.length} 篇` : `公开帮助文档 · 共 ${items.length} 篇`,
    stamp: 'KB',
    stampTone: 'warn',
    record: 'KNOWLEDGE BASE',
    body,
    timeZone,
  })
}

export function kbDetailCard(
  article: KbItem,
  chunk: string,
  page: number,
  pageCount: number,
  timeZone: string,
): string {
  const body = `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>
  ${sectionHtml('文章信息', `<div class="muted-box">知识库 #${article.id} · ${esc(article.category || '未分类')}${article.updated ? ` · 更新于 ${esc(formatDateTime(article.updated, timeZone))}` : ''}</div>`, pageCount > 1 ? `第 ${page} / ${pageCount} 页` : '')}`
  return renderSheet({
    eyebrow: 'KNOWLEDGE BASE',
    title: article.title || '知识库文章',
    subtitle: `${article.category || '未分类'} · 文章 #${article.id}`,
    stamp: pageCount > 1 ? `PAGE ${page}/${pageCount}` : 'KB',
    stampTone: 'warn',
    record: `KB ${article.id}`,
    body,
    timeZone,
  })
}

export interface VtcMemberRow {
  id: number
  name: string
  roleName: string
  position: string
  tag: string
  joined?: number
}

export function vtcMembersCard(
  vtc: VtcItem | VtcDetail,
  rows: VtcMemberRow[],
  page: number,
  pageCount: number,
  total: number,
  timeZone: string,
): string {
  const tableRows = rows.map((row) => `<tr><td><span class="strong">${esc(row.name || '—')}</span> <span class="mono muted">#${esc(row.id)}</span></td><td>${esc(row.roleName || '—')}</td><td>${esc(row.position || '—')}</td><td>${esc(row.tag || '—')}</td><td class="mono">${esc(formatDate(row.joined, timeZone))}</td></tr>`).join('')
  const table = rows.length
    ? `<table><colgroup><col style="width:27%"><col style="width:16%"><col style="width:19%"><col style="width:20%"><col style="width:18%"></colgroup><thead><tr><th>成员</th><th>VTC 角色</th><th>职位</th><th>标签</th><th>加入时间</th></tr></thead><tbody>${tableRows}</tbody></table>`
    : emptyHtml('该车队暂无公开成员')
  const body = `${table}
  ${sectionHtml('分页', `<div class="muted-box">第 ${page} / ${pageCount} 页 · 共 ${total} 名成员</div>`)}
  `
  return renderSheet({
    eyebrow: 'VTC ROSTER',
    title: `${vtc.name || 'VTC'} 成员`,
    subtitle: `VTC #${vtc.id}${vtc.tag ? ` · ${vtc.tag}` : ''} · 共 ${total} 人`,
    stamp: `${total} MEMBERS`,
    stampTone: 'warn',
    record: `VTC ${vtc.id} ROSTER`,
    body,
    timeZone,
  })
}

export function eventDetailCard(
  event: EventDetail,
  chunk: string,
  page: number,
  pageCount: number,
  banner: string,
  timeZone: string,
): string {
  const pills: Array<{ text: string; tone?: string }> = []
  if (event.cancelled) pills.push({ text: '已取消', tone: 'danger' })
  if (event.official) pills.push({ text: '官方', tone: 'warn' })
  if (event.featured) pills.push({ text: '精选', tone: 'ok' })
  if (event.kind) pills.push({ text: event.kind, tone: 'muted' })
  const depart = event.depart_city || event.depart_place || '待定'
  const arrive = event.arrive_city || event.arrive_place || '待定'
  const times: string[] = []
  if (event.meetup_at) times.push(`集合 ${formatDateTimeShort(event.meetup_at, timeZone)}`)
  if (event.start_at) times.push(`开始 ${formatDateTimeShort(event.start_at, timeZone)}`)
  if (event.end_at) times.push(`结束 ${formatDateTimeShort(event.end_at, timeZone)}`)
  const attendees = Array.isArray(event.attendees) ? event.attendees.slice(0, 12) : []
  const attendingVtcs = Array.isArray(event.attending_vtcs) ? event.attending_vtcs : []
  const attendeeHtml = attendees.length
    ? `<div class="badge-list">${attendees.map((a) => `<span class="badge-chip">${esc(a.name || '—')}</span>`).join('')}</div>`
    : emptyHtml('暂无公开报名名单')
  const vtcHtml = attendingVtcs.length
    ? `<div class="badge-list">${attendingVtcs.map((v) => `<span class="badge-chip">${esc(v.tag ? `[${v.tag}] ` : '')}${esc(v.name || '—')} · ${esc(formatNum(v.n))} 人</span>`).join('')}</div>`
    : ''
  const body = `${banner ? `<img class="event-banner" src="${esc(banner)}" alt="">` : ''}
  <div style="margin-top:4px">${pills.length ? pillsHtml(pills) : ''}</div>
  ${metricsHtml([
    { value: formatNum(event.going), label: '已报名' },
    { value: formatNum(event.maybe), label: '可能参加' },
    { value: formatNum(event.vtcs), label: '参与 VTC' },
    { value: event.distance_km ? formatDistance(event.distance_km) : '—', label: '里程' },
  ])}
  ${sectionHtml('路线与时间', `<div class="route"><div class="end">${esc(depart)}<small>${esc(event.depart_place || '出发地')}</small></div><div class="line"></div><div class="end right">${esc(arrive)}<small>${esc(event.arrive_place || '到达地')}</small></div></div><div style="margin-top:12px">${kvHtml([
    { label: '时间', value: times.join(' · ') || '待定' },
    { label: '组织者', value: event.organizer?.name || '—' },
    { label: '主办 VTC', value: event.vtc ? `${event.vtc.tag ? `[${event.vtc.tag}] ` : ''}${event.vtc.name}` : '—' },
    { label: '服务器', value: event.server_code || '未指定' },
    ...(event.voice ? [{ label: '语音频道', value: event.voice }] : []),
    ...(event.link ? [{ label: '相关链接', value: event.link }] : []),
  ])}</div>`)}
  ${sectionHtml('活动说明', `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `第 ${page} / ${pageCount} 页` : '')}
  ${sectionHtml('报名玩家', attendeeHtml, event.going > attendees.length && attendees.length ? `仅显示前 ${attendees.length} 人` : '')}
  ${attendingVtcs.length ? sectionHtml('参与车队', vtcHtml) : ''}`
  return renderSheet({
    eyebrow: 'CONVOY NOTICE',
    title: event.title || '活动详情',
    subtitle: `活动 #${event.id}${event.cancelled ? ' · 已取消' : ''}`,
    stamp: event.cancelled ? 'CANCELLED' : pageCount > 1 ? `PAGE ${page}/${pageCount}` : 'EVENT',
    stampTone: event.cancelled ? 'danger' : 'warn',
    record: `EVENT ${event.id}`,
    body,
    timeZone,
  })
}

export function recruitmentDetailCard(
  item: RecruitmentDetail,
  chunk: string,
  page: number,
  pageCount: number,
  timeZone: string,
): string {
  const reqs: string[] = []
  if (item.min_age) reqs.push(`年龄 ≥ ${item.min_age}`)
  if (item.min_days) reqs.push(`注册 ≥ ${item.min_days} 天`)
  if (item.no_active_ban) reqs.push('当前无封禁')
  if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`近期封禁 ≤ ${item.max_recent_bans}`)
  const body = `${sectionHtml('岗位信息', `<div class="grid2">${kvHtml([
    { label: '招募岗位', value: item.title || '—' },
    { label: '职位', value: item.position?.name || '—' },
    { label: '状态', value: item.open ? '开放招募' : '已关闭' },
    { label: '名额', value: item.slots ? String(item.slots) : '不限' },
    { label: '截止时间', value: item.closes_at ? formatDateTime(item.closes_at, timeZone) : '无截止' },
    { label: '申请人数', value: formatNum(item.applicants) },
    { label: '基本要求', value: reqs.join(' · ') || '未列出' },
    { label: '部门', value: item.department_key || '—' },
  ])}</div>`)}
  ${sectionHtml('招募说明', `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `第 ${page} / ${pageCount} 页` : '')}
  <div class="notice">申请请前往 TruckverseMP 官方网站。</div>`
  return renderSheet({
    eyebrow: 'JOIN THE TEAM',
    title: item.title || '招募详情',
    subtitle: `招募岗位 #${item.id}${item.position?.name ? ` · ${item.position.name}` : ''}`,
    stamp: item.open ? 'OPEN' : 'CLOSED',
    stampTone: item.open ? 'ok' : 'muted',
    record: `RECRUIT ${item.id}`,
    body,
    timeZone,
  })
}

function historyChartSvg(points: HistoryPoint[], width = 820, height = 220): string {
  if (!points.length) return ''
  const pad = { left: 42, right: 16, top: 14, bottom: 26 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const maxValue = Math.max(1, ...points.map((p) => Number(p.online) || 0))
  const maxY = maxValue * 1.1
  const x = (i: number) => pad.left + (points.length === 1 ? innerW / 2 : (i * innerW) / (points.length - 1))
  const y = (v: number) => pad.top + innerH - (v / maxY) * innerH
  const coords = points.map((p, i) => [x(i), y(Number(p.online) || 0)] as const)
  const line = coords.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} L${coords[0][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
  const grid = [0, 0.5, 1].map((ratio) => {
    const gy = (pad.top + innerH * (1 - ratio)).toFixed(1)
    return `<line x1="${pad.left}" y1="${gy}" x2="${width - pad.right}" y2="${gy}" stroke="#252B30" stroke-opacity=".2" stroke-width="1"/><text x="${pad.left - 8}" y="${(+gy + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#6B6559">${esc(formatNum(Math.round(maxY * ratio)))}</text>`
  }).join('')
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="在线人数历史曲线">${grid}<path d="${area}" fill="#B85C1E" fill-opacity=".12"/><path d="${line}" fill="none" stroke="#B85C1E" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${coords.length ? `<circle cx="${coords[coords.length - 1][0].toFixed(1)}" cy="${coords[coords.length - 1][1].toFixed(1)}" r="4" fill="#252B30"/>` : ''}</svg>`
}

export function serverHistoryCard(
  server: Server | null | undefined,
  code: string,
  rawPoints: HistoryPoint[],
  hours: number,
  timeZone: string,
): string {
  const sorted = [...rawPoints].filter((p) => Number.isFinite(Number(p.t)) && Number.isFinite(Number(p.online)))
    .sort((a, b) => Number(a.t) - Number(b.t))
  if (!sorted.length) {
    return renderSheet({
      eyebrow: 'POPULATION HISTORY',
      title: `服务器历史 · ${code}`,
      subtitle: `最近 ${hours} 小时 · 暂无采样数据`,
      stamp: 'NO DATA',
      stampTone: 'muted',
      body: emptyHtml('该服务器在所选时间段内没有历史数据'),
      timeZone,
    })
  }
  const step = Math.max(1, Math.floor(sorted.length / 160))
  const sampled = sorted.filter((_, i) => i % step === 0 || i === sorted.length - 1)
  const values = sorted.map((p) => Number(p.online) || 0)
  const max = Math.max(...values)
  const min = Math.min(...values)
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const latest = values[values.length - 1]
  const name = server?.name || code
  const body = `
  <div class="history-chart">${historyChartSvg(sampled)}</div>
  ${metricsHtml([
    { value: formatNum(latest), label: '最新在线' },
    { value: formatNum(max), label: '峰值' },
    { value: formatNum(min), label: '最低' },
    { value: avg.toFixed(1), label: '平均在线' },
  ])}
  ${sectionHtml('采样信息', `<div class="grid2">${kvHtml([
    { label: '服务器', value: name },
    { label: '代码', value: code },
    { label: '时间范围', value: `最近 ${hours} 小时` },
    { label: '采样点', value: formatNum(sorted.length) },
    { label: '起始时间', value: formatDateTime(sorted[0].t, timeZone) },
    { label: '结束时间', value: formatDateTime(sorted[sorted.length - 1].t, timeZone) },
  ])}</div>`)}
  `
  return renderSheet({
    eyebrow: 'POPULATION HISTORY',
    title: `服务器人数历史 · ${name}`,
    subtitle: `最近 ${hours} 小时 · ${sorted.length} 个采样点`,
    stamp: `PEAK ${max}`,
    stampTone: 'warn',
    record: `HISTORY ${code}`,
    body,
    timeZone,
  })
}

export interface FootprintCardOptions {
  id: number
  name: string
  rangeLabel: string
  mileageMeters: number
  totalKm?: number
  validCount: number
  firstTime?: number
  lastTime?: number
  servers: string[]
  map: TrackMapView | null
  mapUnavailable?: boolean
  avatar?: string
}

function trackPolyline(segment: Array<{ x: number; y: number }>) {
  return segment.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')
}

export function footprintCard(view: FootprintCardOptions, timeZone: string): string {
  const mapView = view.map
  const mapHtml = mapView && mapView.tiles?.length
    ? `<div class="map-panel">
      ${mapView.tiles.map((tile) => `<img class="map-tile" src="${esc(tile.src)}" style="left:${tile.left.toFixed(1)}px;top:${tile.top.toFixed(1)}px;width:${tile.size}px;height:${tile.size}px" alt="">`).join('')}
      <svg class="track-svg" width="${mapView.width}" height="${mapView.height}" viewBox="0 0 ${mapView.width} ${mapView.height}" role="img" aria-label="行驶轨迹">
        ${mapView.segments.filter((segment) => segment.length > 1).map((segment) => `<polyline points="${trackPolyline(segment)}" fill="none" stroke="#0E7490" stroke-opacity=".38" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${trackPolyline(segment)}" fill="none" stroke="#22D3EE" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
        ${(() => {
          const nonEmpty = mapView.segments.filter((segment) => segment.length)
          if (!nonEmpty.length) return ''
          const start = nonEmpty[0][0]
          const endSegment = nonEmpty[nonEmpty.length - 1]
          const end = endSegment[endSegment.length - 1]
          return `<circle cx="${start.x.toFixed(1)}" cy="${start.y.toFixed(1)}" r="5" fill="#22C55E" stroke="#F5EFE3" stroke-width="2"/><circle cx="${end.x.toFixed(1)}" cy="${end.y.toFixed(1)}" r="5" fill="#F59E0B" stroke="#F5EFE3" stroke-width="2"/>`
        })()}
      </svg>
      <div class="map-overlay">FOOTPRINT · ZOOM ${esc(mapView.zoom)}</div>
    </div>`
    : view.mapUnavailable
      ? `<div class="notice">地图暂不可用，仅显示足迹统计。</div>`
      : ''
  const totalText = view.totalKm != null && Number.isFinite(Number(view.totalKm))
    ? formatDistance(view.totalKm)
    : '—'
  const avatarHtml = view.avatar
    ? `<img class="avatar" src="${esc(view.avatar)}" alt="">`
    : `<div class="avatar ph">${esc((view.name || '?').slice(0, 1))}</div>`
  const body = `
  <div class="profile-head">${avatarHtml}<div style="min-width:0"><div class="profile-name">${esc(view.name || `用户 #${view.id}`)}</div><div class="profile-sub">用户 ID #${esc(view.id)} · ${esc(view.rangeLabel)}足迹</div></div></div>
  ${mapHtml}
  ${metricsHtml([
    { value: formatMeters(view.mileageMeters), label: `${view.rangeLabel}里程` },
    { value: totalText, label: '累计总里程' },
    { value: formatNum(view.validCount), label: '有效轨迹点' },
    { value: String(view.servers.length || '—'), label: '服务器数' },
  ])}
  ${sectionHtml('轨迹信息', `<div class="grid2">${kvHtml([
    { label: '时间范围', value: `${formatDateTime(view.firstTime, timeZone)} → ${formatDateTime(view.lastTime, timeZone)}` },
    { label: '服务器', value: view.servers.join(' · ') || '—' },
    { label: '区间里程', value: formatMeters(view.mileageMeters) },
    { label: '累计里程', value: totalText },
  ])}</div>`)}
  `
  return renderSheet({
    eyebrow: 'DRIVER LOG',
    title: `${view.rangeLabel}足迹 · ${view.name || `用户 #${view.id}`}`,
    subtitle: `TruckverseMP 行驶轨迹 · 用户 #${view.id}`,
    stamp: `${view.rangeLabel.toUpperCase()} LOG`,
    stampTone: 'warn',
    record: `TRACK ${view.id}`,
    body,
    timeZone,
  })
}

export interface MileageRankingCardOptions {
  rankingType: 1 | 2
  items: MileageRankingItem[]
  target?: MileagePlayer | null
  targetLabel?: string
  page?: number
  pageCount?: number
  timeZone: string
}

export function mileageRankingCard(opts: MileageRankingCardOptions, timeZone: string): string {
  const typeText = opts.rankingType === 2 ? '今日' : '总里程'
  const list = Array.isArray(opts.items) ? opts.items : []
  const target = opts.target
  const targetInList = !!target && list.some((item) =>
    String(item.accountId) === String(target.accountId)
    && Number(item.ranking) === Number(target.ranking))
  const rows = list.slice(0, 10).map((item, index) => {
    const isTarget = !!target && String(item.accountId) === String(target.accountId)
      && Number(item.ranking) === Number(target.ranking)
    return `<tr style="${isTarget ? 'background:rgba(184,92,30,.10)' : ''}"><td class="rank${index < 3 ? ' top' : ''}">#${esc(item.ranking)}</td><td><span class="strong">${esc(item.playerName || '—')}</span>${isTarget ? ' <span class="pill warn">我</span>' : ''}<div class="small muted">账号 #${esc(item.accountId)}</div></td><td>${esc(item.serverCode || '—')}</td><td class="mono">${esc(formatMeters(item.distance))}</td></tr>`
  }).join('')
  const targetHtml = target
    ? `<div class="notice ${targetInList ? 'ok' : ''}">${esc(opts.targetLabel || '你的排名')}：第 ${esc(target.ranking)} 名 · ${esc(formatMeters(target.distance))}${targetInList ? '' : '（未出现在当前展示范围）'}</div>`
    : ''
  const body = `
  ${metricsHtml([
    { value: String(target?.ranking ?? '—'), label: '我的名次' },
    { value: target ? formatMeters(target.distance) : '—', label: '我的里程' },
    { value: list.length ? formatMeters(list[0].distance) : '—', label: '榜首里程' },
    { value: formatNum(list.length), label: '榜单人数' },
  ])}
  ${sectionHtml(`${typeText}里程榜`, `<table><colgroup><col style="width:14%"><col style="width:42%"><col style="width:14%"><col style="width:30%"></colgroup><thead><tr><th>名次</th><th>玩家</th><th>服务器</th><th>里程</th></tr></thead><tbody>${rows || `<tr><td colspan="4"><div class="empty">暂无数据</div></td></tr>`}</tbody></table>`, '前 10 名')}
  ${targetHtml}
  <div class="notice">数据来源：TruckverseMP 里程统计接口。</div>
  `
  return renderSheet({
    eyebrow: 'MILEAGE BOARD',
    title: `${typeText}里程排行`,
    subtitle: `TruckverseMP 玩家里程榜 · 第 ${opts.page || 1} / ${opts.pageCount || 1} 页`,
    stamp: opts.rankingType === 2 ? 'TODAY' : 'ALL TIME',
    stampTone: 'warn',
    record: `MILEAGE ${opts.rankingType}`,
    body,
    timeZone,
  })
}
