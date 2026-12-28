import { Context, Session } from 'koishi'
import { Config } from '../config'
import { getBinding, getBindingByUser, listBindings, listBindingsByUser } from '../database'
import { TvApiError } from '../api/client'
import { normalizeId, normalizePage } from '../util/format'
import { BINDING_PICK_MAX, isAllBindingArg, pickBindings } from '../util/bindingPicker'

export const USAGE = {
  id: '请提供有效的用户 ID（正整数），例如：查询tv 21。',
  db: '当前未启用数据库服务，无法使用绑定功能。请直接带上用户 ID 查询。',
  noBinding: '你还没有绑定 TruckverseMP 用户。请先发送「绑定tv 用户ID」，或在指令后带上用户 ID。',
}

export interface TargetResult {
  id?: number
  error?: string
}

export interface TargetsResult {
  ids?: number[]
  error?: string
  /** 已发送选择列表，正在等待用户回复。 */
  pending?: boolean
}

export async function resolveTarget(
  ctx: Context,
  session: Session,
  raw: string | undefined,
  options: { allowBinding?: boolean } = {},
): Promise<TargetResult> {
  if (raw != null && String(raw).trim() !== '') {
    const id = normalizeId(raw)
    return id ? { id } : { error: USAGE.id }
  }
  if (options.allowBinding === false) return { error: USAGE.id }
  const binding = await getBinding(ctx, session)
  if (binding?.tvUserId) return { id: Number(binding.tvUserId) }
  return { error: USAGE.noBinding }
}

function parseAtArgument(text: string): { id: string; name: string } | null {
  const match = /<at\s+([^>]*)>/i.exec(text)
  if (!match) return null
  const attrs = match[1]
  const idMatch = /\bid\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)
  if (!idMatch || !idMatch[1]) return { id: '', name: '' }
  const nameMatch = /\bname\s*=\s*["']([^"']*)["']/i.exec(attrs)
  return { id: idMatch[1], name: nameMatch?.[1] || '' }
}

function bindingIds(rows: Array<{ tvUserId: number }>) {
  return rows.slice(0, BINDING_PICK_MAX).map((row) => Number(row.tvUserId))
}

async function safeSend(session: Session, content: string) {
  try {
    if (typeof (session as any).send === 'function') await (session as any).send(content)
  } catch {}
}

/**
 * 解析查询目标，支持：
 * - 显式数字用户 ID；
 * - @某个已绑定用户（可以选对方多个绑定中的一个或多个）；
 * - 不传参数：使用自己的绑定，有多条时回复序号选择；
 * - all / 全部：一次查询自己的前 5 个绑定。
 */
export async function resolveTargets(
  ctx: Context,
  session: Session,
  raw: any,
  options: { allowBinding?: boolean } = {},
): Promise<TargetsResult> {
  const text = raw == null ? '' : String(raw).trim()
  if (text) {
    if (isAllBindingArg(text)) {
      const rows = await listBindings(ctx, session)
      if (!rows.length) return { error: USAGE.noBinding }
      if (rows.length > BINDING_PICK_MAX) {
        await safeSend(session, `共 ${rows.length} 个绑定，本次查询前 ${BINDING_PICK_MAX} 个。`)
      }
      return { ids: bindingIds(rows) }
    }
    const at = parseAtArgument(text)
    if (at) {
      if (!at.id) return { error: '无法识别 @ 的用户，请改用用户 ID 查询。' }
      const rows = await listBindingsByUser(ctx, String(session.platform || ''), at.id)
      if (!rows.length) return { error: '该用户还没有绑定 TruckverseMP 用户，无法通过 @ 查询。' }
      const picked = await pickBindings(session, rows, { ownerName: at.name || undefined })
      if (picked === null) return { pending: true }
      return { ids: picked }
    }
    const id = normalizeId(text)
    return id ? { ids: [id] } : { error: USAGE.id }
  }
  if (options.allowBinding === false) return { error: USAGE.id }
  const rows = await listBindings(ctx, session)
  if (!rows.length) return { error: USAGE.noBinding }
  const picked = await pickBindings(session, rows)
  if (picked === null) return { pending: true }
  return { ids: picked }
}

/**
 * 对多个已选 ID 依次执行查询。单个结果直接返回给 Koishi 发送；
 * 多个结果逐个 send，避免 QQ 官方 Markdown 元素数组嵌套在同一条消息里。
 */
export async function deliverTargets(
  session: Session,
  ids: number[],
  run: (id: number) => Promise<any>,
): Promise<any> {
  if (ids.length === 1) return await run(ids[0])
  const results: any[] = []
  const send = async (content: any) => {
    if (typeof (session as any).send !== 'function') return false
    try {
      await (session as any).send(content)
      return true
    } catch {
      return false
    }
  }
  const canSend = typeof (session as any).send === 'function'
  for (const id of ids) {
    try {
      const result = await run(id)
      if (result == null) continue
      results.push(result)
      if (canSend) await send(result)
    } catch (error: any) {
      const text = `查询 #${id} 失败，请稍后再试。`
      if (canSend) await send(text)
      else results.push(text)
    }
  }
  return canSend ? undefined : results
}

export interface MentionTarget {
  id?: number
  atName?: string
  error?: string
}

/**
 * 解析 `@某人` 或数字用户 ID；不传参数时使用当前平台身份绑定。
 * 排行榜允许未绑定用户只查看榜单，因此由调用方决定是否要求必须有 id。
 */
export async function resolveMentionTarget(
  ctx: Context,
  session: Session,
  raw: any,
): Promise<MentionTarget> {
  if (raw == null || String(raw).trim() === '') {
    const binding = await getBinding(ctx, session)
    return binding?.tvUserId ? { id: Number(binding.tvUserId) } : {}
  }
  const text = String(raw).trim()
  const at = /<at\s+([^>]*)>/i.exec(text)
  if (at) {
    const attrs = at[1]
    const idMatch = /\bid\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)
    const nameMatch = /\bname\s*=\s*["']([^"']*)["']/i.exec(attrs)
    if (!idMatch || !idMatch[1]) return { error: '无法识别 @ 的用户，请改用用户 ID 查询。' }
    const userId = idMatch[1]
    const binding = await getBindingByUser(ctx, String(session.platform || ''), userId)
    if (!binding) return { error: '该用户还没有绑定 TruckverseMP 用户，无法通过 @ 查询。' }
    return { id: Number(binding.tvUserId), atName: nameMatch?.[1] || '' }
  }
  const id = normalizeId(text)
  if (!id) return { error: '请提供有效的用户 ID（正整数），或 @ 已绑定的用户。' }
  return { id }
}

export function apiErrorText(error: any, fallback = '查询失败，请稍后再试。'): string {
  if (!(error instanceof TvApiError)) return fallback
  switch (error.code) {
    case 'NOT_FOUND': return '没有找到对应的数据，请检查 ID 是否正确。'
    case 'RATE_LIMITED': return '请求过于频繁，请稍后再试。'
    case 'TIMEOUT': return '请求 TruckverseMP 超时，请稍后再试。'
    case 'NETWORK': return '无法连接 TruckverseMP，请稍后再试。'
    case 'BAD_RESPONSE': return '上游返回的数据无法解析，请稍后再试。'
    default: return error.status && error.status >= 500
      ? 'TruckverseMP 服务暂时不可用，请稍后再试。'
      : fallback
  }
}

export function parsePage(raw: any, fallback = 1) {
  return normalizePage(raw, fallback)
}

export interface PageSlice<T> {
  items: T[]
  total: number
  page: number
  pageCount: number
  pageSize: number
  offset: number
  error?: string
}

export function paginate<T>(all: T[], rawPage: any, pageSize: number): PageSlice<T> {
  const total = all.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = parsePage(rawPage, 1)
  if (page > pageCount) {
    return { items: [], total, page, pageCount, pageSize, offset: 0, error: `页码超出范围：当前共 ${pageCount} 页。` }
  }
  const offset = (page - 1) * pageSize
  return { items: all.slice(offset, offset + pageSize), total, page, pageCount, pageSize, offset }
}

export function pagerText(page: number, pageCount: number, total: number, unit = '条') {
  return `第 ${page} / ${pageCount} 页 · 共 ${total} ${unit}`
}

export function optionsOf(argv: any) {
  return argv?.options || {}
}

export function pageOptions(argv: any, config: Config) {
  const options = optionsOf(argv)
  return {
    image: !!options.image,
    text: !!options.text,
    pageSize: config.pageSize,
  }
}

export function imageExpected(config: Config, options: any, kind: string) {
  if (options?.text) return false
  if (options?.image) return true
  return (config.output as any)?.[kind] === 'image'
}

export function textModeNote() {
  return '（可在指令后加 -i 查看图片版，加 -t 强制文字版）'
}

export function listLimit<T>(items: T[], limit: number) {
  return { items: items.slice(0, limit), truncated: items.length > limit, total: items.length }
}

export function yesNo(value: any) {
  return value ? '是' : '否'
}

export function withOutputOptions(cmd: any) {
  return cmd
    .option('image', '-i 输出图片版本')
    .option('text', '-t 强制输出文字版本')
}

export const btn = (label: string, command: string, primary = false) => ({ label, command, primary })
export const linkBtn = (label: string, href: string, primary = false) => ({ label, href, primary })
