import { Context, Session } from 'koishi'
import { Config, DEFAULT_OFFICIAL_BOT_IDS } from './config'
import { TvApiClient } from './api/client'
import { setupBindingModel } from './database'
import { applyAccount, applyBind } from './commands/account'
import { applyPlayer } from './commands/player'
import { applyPlatform } from './commands/platform'
import { applyVtc } from './commands/vtc'
import { applyContent } from './commands/content'
import { applyExtended } from './commands/extended'
import { applyMileage } from './commands/mileage'
import { registerBindingPicker } from './util/bindingPicker'

export { Config }

export const name = 'truckversemp-bot'

export const inject = {
  optional: ['database', 'puppeteer'],
}

export const usage = `
TruckverseMP 公共信息查询插件。所有指令以 **tv** 结尾，例如：\`菜单tv\`、\`查询tv 21\`。

- 首次使用：\`绑定tv 用户ID\`；可绑定多个 ID，绑定后查询类指令可省略 ID，多个绑定时回复序号选择，回复 all 单次最多查询 5 个。
- 行驶足迹：\`足迹tv [用户ID] [今日|昨日|近七日|近一月|近一年]\`；今日 / 总里程榜：\`今日里程排行tv\`、\`总里程排行tv\`。
- 除 \`定位tv\` 固定仅图片输出外，列表与详情默认输出由「输出设置」逐项配置，也可在指令后加 \`-i\`（图片）或 \`-t\`（文字）临时覆盖。
- 文本和图片共用同一套查询、筛选与分页逻辑；未启用 puppeteer 或渲染失败时会自动回退为文字。
- OneBot 与 QQ 官方适配器均可使用；QQ 官方可在配置项中开启 Markdown、快捷按钮和图片内嵌上传。
`.trim()

const ONEBOT_PLATFORM = 'onebot'
const OWNER_MARK = Symbol.for('tvmp.command.owner')

function addAtId(ids: Set<string>, value: unknown) {
  if (value === undefined || value === null || value === '') return
  ids.add(String(value))
}

function collectCQAtIds(text: string, ids: Set<string>) {
  for (const match of text.matchAll(/\[CQ:at,[^\]]*?\bqq=([^,\]]+)/g)) {
    addAtId(ids, match[1])
  }
  for (const match of text.matchAll(/<at\b[^>]*\bid=["']?([^"'\s>]+)/gi)) {
    addAtId(ids, match[1])
  }
}

function getMentionIds(session: Session): string[] {
  const ids = new Set<string>()
  for (const element of (session.elements || []) as any[]) {
    if (element?.type === 'at') addAtId(ids, element.attrs?.id)
  }

  // 优先读取 OneBot 原始消息，避免某些实现把 @ 从 elements 里丢掉后无法判断。
  const raw = (session as any).onebot?.message
  if (Array.isArray(raw)) {
    for (const segment of raw) {
      if (segment?.type === 'at') {
        addAtId(ids, segment.data?.qq ?? segment.data?.user_id ?? segment.data?.id)
      }
    }
  } else if (typeof raw === 'string') {
    collectCQAtIds(raw, ids)
  }
  const rawMessage = (session as any).onebot?.raw_message
  if (typeof rawMessage === 'string') collectCQAtIds(rawMessage, ids)

  return [...ids]
}

function hasPlainAt(session: Session): boolean {
  const raw = (session as any).onebot?.message
  const sources = [
    session.content,
    (session as any).onebot?.raw_message,
    typeof raw === 'string' ? raw : '',
  ]
  return sources.some((source) => /^\s*(?:@|<at\b)/i.test(String(source || '')))
}

function isOwnCommand(ctx: Context, session: Session): boolean {
  const content = String((session.stripped as any)?.content ?? session.content ?? '').trim()
  const name = content.split(/[\s\u3000]/, 1)[0]
  if (!name) return false
  try {
    const command = (ctx as any).$commander?.get(name)
    return !!command && !!(command as any).ctx?.[OWNER_MARK]
  } catch {
    return false
  }
}

/**
 * OneBot 群里：
 * - @ 自己：允许触发
 * - @ 普通群友：允许触发（会被指令解析为查询目标）
 * - 只 @ 官机：忽略，交给 QQ 官方机器人回复
 * - 不 @：允许触发
 * 只作用于本插件注册的指令，不影响其他插件。
 */
export function shouldIgnoreOneBotMention(
  ctx: Context,
  session: Session,
  config?: { onebot?: { officialBotIds?: string[] } },
): boolean {
  if (session.platform !== ONEBOT_PLATFORM || !session.guildId) return false
  if (!isOwnCommand(ctx, session)) return false

  const selfId = String(session.selfId || (session as any).bot?.selfId || '')
  const ids = getMentionIds(session)
  const configured = config?.onebot?.officialBotIds?.length
    ? config.onebot.officialBotIds
    : DEFAULT_OFFICIAL_BOT_IDS
  const officialIds = new Set(configured.map((id) => String(id)))
  const hasSelf = ids.includes(selfId)
  const hasOfficial = ids.some((id) => officialIds.has(id))
  if (hasOfficial && !hasSelf) return true
  if (ids.some((id) => /^all$/i.test(id))) return true

  if (!ids.length) {
    // elements 里没有可读的 at 目标，但 Koishi 仍判定有 @，保守忽略。
    if ((session.stripped as any)?.hasAt) return true
    // 纯文本形式的前置 @，无法确认是 @ 自己或普通群友，保守忽略。
    if (hasPlainAt(session)) return true
  }

  return false
}

function parseRobotUin(value: any): string {
  const text = String(value == null ? '' : value)
  if (!text) return ''
  try {
    const url = new URL(text)
    const uin = url.searchParams.get('robot_uin')
    if (uin) return uin
  } catch {}
  const match = /[?&]robot_uin=([^&#]+)/i.exec(text)
  return match ? decodeURIComponent(match[1]) : ''
}

/**
 * 从 Koishi 中的 QQ 官方机器人自动获取“官机 QQ 号”（OneBot 消息里的 @ 目标 ID）。
 * QQBot 适配器的 guildBot.internal.getMe() 返回原始 /users/@me 数据，其中 share_url 带 robot_uin。
 */
export async function discoverOfficialBotIds(
  ctx: Context,
  config?: { onebot?: { officialBotIds?: string[] } },
): Promise<string[]> {
  const ids = new Set<string>()
  const configured = config?.onebot?.officialBotIds
  const base = configured?.length ? configured : DEFAULT_OFFICIAL_BOT_IDS
  for (const id of base) ids.add(String(id))

  const bots = typeof (ctx as any).bots?.forEach === 'function'
    ? Array.from((ctx as any).bots as any[])
    : []
  for (const bot of bots) {
    if (!bot || bot.platform !== 'qq') continue
    try {
      const internal = bot.guildBot?.internal
      if (!internal || typeof internal.getMe !== 'function') continue
      const me = await internal.getMe()
      if (!me) continue
      if (me.robot_uin) ids.add(String(me.robot_uin))
      const uin = parseRobotUin(me.share_url)
      if (uin) ids.add(uin)
    } catch {
      // 官方机器人未连接、未拿到 token 或接口暂时失败时保留已有列表
    }
  }
  return [...ids]
}

function createOfficialBotIdResolver(
  ctx: Context,
  config?: { onebot?: { officialBotIds?: string[] } },
) {
  let cache: { ids: string[]; expires: number } | null = null
  let job: Promise<string[]> | null = null
  return async () => {
    if (cache && cache.expires > Date.now()) return cache.ids
    if (job) return job
    job = discoverOfficialBotIds(ctx, config)
      .then((ids) => {
        cache = { ids, expires: Date.now() + 5 * 60_000 }
        return ids
      })
      .catch(() => [...(config?.onebot?.officialBotIds?.length ? config.onebot.officialBotIds : DEFAULT_OFFICIAL_BOT_IDS)])
      .finally(() => { job = null })
    return job
  }
}

export function apply(ctx: Context, config: Config) {
  const logger = ctx.logger('tvmp')
  const api = new TvApiClient(config.apiBase, config.apiTimeout, config.apiRetries, logger, config.evmApiBase)
  setupBindingModel(ctx)

  // 只给本插件作用域打标记，后续 OneBot @ 过滤据此区分本插件指令与其他插件指令。
  ;(ctx as any)[OWNER_MARK] = true
  registerBindingPicker(ctx)

  applyAccount(ctx, config, api)
  applyBind(ctx, config, api)
  applyPlayer(ctx, config, api)
  applyMileage(ctx, config, api)
  applyPlatform(ctx, config, api)
  applyVtc(ctx, config, api)
  applyContent(ctx, config, api)
  applyExtended(ctx, config, api)

  const resolveOfficialIds = createOfficialBotIdResolver(ctx, config)
  ctx.middleware(async (session, next) => {
    if (session.platform === ONEBOT_PLATFORM) {
      const officialIds = await resolveOfficialIds()
      if (shouldIgnoreOneBotMention(ctx, session, { onebot: { officialBotIds: officialIds } })) return
    } else if (shouldIgnoreOneBotMention(ctx, session, config)) {
      return
    }
    return next()
  }, true)

  logger.info('TruckverseMP 查询插件已加载：%s', api.baseUrl)
}
