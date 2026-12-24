import { Context, Session } from 'koishi'
import { Config } from './config'
import { TvApiClient } from './api/client'
import { setupBindingModel } from './database'
import { applyAccount, applyBind } from './commands/account'
import { applyPlayer } from './commands/player'
import { applyPlatform } from './commands/platform'
import { applyVtc } from './commands/vtc'
import { applyContent } from './commands/content'
import { applyExtended } from './commands/extended'

export { Config }

export const name = 'truckversemp-bot'

export const inject = {
  optional: ['database', 'puppeteer'],
}

export const usage = `
TruckverseMP 公共信息查询插件。所有指令以 **tv** 结尾，例如：\`菜单tv\`、\`查询tv 21\`。

- 首次使用：\`绑定tv 用户ID\`；绑定后查询类指令可省略 ID。
- 除 \`定位tv\` 固定仅图片输出外，列表与详情默认输出由「输出设置」逐项配置，也可在指令后加 \`-i\`（图片）或 \`-t\`（文字）临时覆盖。
- 文本和图片共用同一套查询、筛选与分页逻辑；未启用 puppeteer 或渲染失败时会自动回退为文字。
- OneBot 与 QQ 官方适配器均可使用；QQ 官方可在配置项中开启 Markdown、快捷按钮和图片内嵌上传。
`.trim()

const ONEBOT_PLATFORM = 'onebot'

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

function isOwnCommand(ctx: Context, session: Session, ownCommands: Set<string>): boolean {
  const content = String((session.stripped as any)?.content ?? session.content ?? '').trim()
  const name = content.split(/[\s\u3000]/, 1)[0]
  if (!name) return false
  try {
    const command = (ctx as any).$commander?.get(name)
    return !!command && ownCommands.has(command.name)
  } catch {
    return false
  }
}

/**
 * OneBot 群里：
 * - @ 自己：允许触发
 * - @ 其他账号：忽略
 * - 不 @：允许触发
 * 只作用于本插件注册的指令，不影响其他插件。
 */
export function shouldIgnoreOneBotMention(
  ctx: Context,
  session: Session,
  ownCommands: Set<string>,
): boolean {
  if (session.platform !== ONEBOT_PLATFORM || !session.guildId) return false
  if (!isOwnCommand(ctx, session, ownCommands)) return false

  const selfId = String(session.selfId || (session as any).bot?.selfId || '')
  const ids = getMentionIds(session)
  if (ids.some((id) => id !== selfId)) return true

  if (!ids.length) {
    // elements 里没有可读的 at 目标，但 Koishi 仍判定有 @，保守忽略。
    if ((session.stripped as any)?.hasAt) return true
    // 纯文本形式的前置 @，无法确认是 @ 自己，也按 @ 别人处理。
    if (hasPlainAt(session)) return true
  }

  return false
}

export function apply(ctx: Context, config: Config) {
  const logger = ctx.logger('tvmp')
  const api = new TvApiClient(config.apiBase, config.apiTimeout, config.apiRetries, logger)
  setupBindingModel(ctx)

  // 记录本插件注册的指令，后续 OneBot @ 过滤只作用于这些指令。
  const ownCommands = new Set<string>()
  const originalCommand = ctx.command
  ctx.command = ((def: any, ...args: any[]) => {
    const command = originalCommand.call(ctx, def, ...args)
    ownCommands.add(command.name)
    return command
  }) as typeof ctx.command
  try {
    applyAccount(ctx, config, api)
    applyBind(ctx, config, api)
    applyPlayer(ctx, config, api)
    applyPlatform(ctx, config, api)
    applyVtc(ctx, config, api)
    applyContent(ctx, config, api)
    applyExtended(ctx, config, api)
  } finally {
    ctx.command = originalCommand
  }

  ctx.middleware((session, next) => {
    if (shouldIgnoreOneBotMention(ctx, session, ownCommands)) return
    return next()
  }, true)

  logger.info('TruckverseMP 查询插件已加载：%s', api.baseUrl)
}
